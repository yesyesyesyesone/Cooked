import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { Worker } from 'node:worker_threads';
import { scanBrowsersAndApps } from './browsers.js';

const CACHE_DIR = path.join(os.homedir(), '.cooked');
// v2: the per-file cache stores per-record data (each API call, prompt, tool call, event timestamp)
// with dedupe keys instead of per-file totals, so copies of the same messages in several files
// (resumed/forked sessions, worktree copies, subagent copies) are counted once.
const CACHE_VERSION = 5;
const CACHE_FILE = path.join(CACHE_DIR, `cache-v${CACHE_VERSION}.json`);

// Secret leak patterns (never store the actual matched secret — only count!)
const SECRET_REGEX = /\b(sk-(?:ant-|proj-)?[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,}|xox[baprs]-[0-9A-Za-z-]{15,})\b/g;
const URL_REGEX = /https?:\/\/([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;

function safeStat(p) {
  try {
    return fs.statSync(p);
  } catch {
    return null;
  }
}

function walkFiles(dir, predicate, maxDepth = 5, depth = 0, out = []) {
  if (depth > maxDepth) return out;
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, predicate, maxDepth, depth + 1, out);
    } else if (entry.isFile() && predicate(full, entry.name)) {
      out.push(full);
    }
  }
  return out;
}

// Stream a file line by line without loading it into one string (V8 strings cap out around
// 512 MB, and Claude Code transcripts can grow past 1 GB). `skipHead` sees the first 48
// characters of each line and can reject it before it is decoded.
function forEachLine(file, onLine, skipHead = null) {
  let fd;
  try {
    fd = fs.openSync(file, 'r');
  } catch {
    return false;
  }
  const CHUNK = 8 * 1024 * 1024;
  const buf = Buffer.allocUnsafe(CHUNK);
  let carry = null;
  let pos = 0;
  let lineNo = 0;
  const emit = (b, start, end) => {
    lineNo++;
    if (end - start < 10) return;
    if (skipHead && skipHead(b.toString('latin1', start, Math.min(end, start + 48)))) return;
    onLine(b.toString('utf8', start, end), lineNo);
  };
  try {
    for (;;) {
      const n = fs.readSync(fd, buf, 0, CHUNK, pos);
      if (n <= 0) break;
      pos += n;
      let chunk = buf.subarray(0, n);
      if (carry) {
        chunk = Buffer.concat([carry, chunk]);
        carry = null;
      }
      let start = 0;
      for (;;) {
        const nl = chunk.indexOf(10, start);
        if (nl === -1) break;
        emit(chunk, start, nl);
        start = nl + 1;
      }
      if (start < chunk.length) carry = Buffer.from(chunk.subarray(start));
    }
    if (carry && carry.length) emit(carry, 0, carry.length);
  } catch {
    // Partial read: keep what we have
  } finally {
    try {
      fs.closeSync(fd);
    } catch {}
  }
  return true;
}

// Chats that were not opened in any project folder. The engine keeps these out of project awards.
const CLAUDE_NO_PROJECT = 'Claude app (no project)';
const AG_NO_PROJECT = 'Antigravity (no project)';

// Folders that hold projects rather than being one (~/developer/<project>, ~/Documents/<project>, ...)
const PROJECT_CONTAINERS = new Set(['developer', 'Developer', 'dev', 'code', 'Code', 'projects', 'Projects', 'src', 'repos', 'git', 'GitHub', 'github', 'Documents', 'Desktop', 'work', 'Work', 'Sites']);
const HOME_PATH_RE = /(?:\/Users\/|\/home\/|[A-Za-z]:\\\\?Users\\\\?)[^\/\\\s"']+[\/\\]+([^\s"'<>]+)/g;

// Best guess at the project a chat worked in, from the file paths it mentions
function projectFromPaths(text, counts) {
  for (const m of text.matchAll(HOME_PATH_RE)) {
    const segs = m[1].split(/[\/\\]+/).filter(Boolean);
    if (!segs.length || segs[0].startsWith('.') || segs[0] === 'Library' || segs[0] === 'Downloads' || segs[0] === 'AppData') continue;
    const name = PROJECT_CONTAINERS.has(segs[0]) ? segs[1] : segs[0];
    if (!name || name.startsWith('.') || /\.[a-z0-9]{1,5}$/i.test(name)) continue;   // skip loose files like ~/Desktop/notes.md
    counts.set(name, (counts.get(name) || 0) + 1);
  }
}

// "app/index.html" instead of a bare "index.html": the path inside the project, so two
// index.html files in different folders stay two files. Falls back to the last two folders.
function projectFile(fp, cwd) {
  const f = String(fp).replace(/\\/g, '/');
  if (!f.includes('/')) return f;
  const root = cwd ? String(cwd).replace(/\\/g, '/').replace(/\/+$/, '') + '/' : '';
  let rel = root && f.startsWith(root) ? f.slice(root.length) : null;
  if (rel) {
    const wt = rel.match(/^\.claude\/worktrees\/[^/]+\/(.+)$/);   // edits made in a worktree of this repo
    if (wt) rel = wt[1];
  }
  if (!rel) {
    const wt = f.match(/\/\.claude\/worktrees\/[^/]+\/(.+)$/);
    const parts = (wt ? wt[1] : f).split('/').filter(Boolean);
    rel = parts.slice(wt ? 0 : -3).join('/');
  }
  return rel.split('/').slice(-4).join('/');   // deep paths keep their last 4 parts
}

function cleanProjectName(cwd) {
  if (!cwd) return 'unknown';
  let normalized = String(cwd).replace(/\\/g, '/').replace(/\/+$/, '');
  if (normalized.includes('Application Support/Claude/scratch-workspaces') || normalized.includes('Application-Support-Claude-scratch-workspaces')) {
    return CLAUDE_NO_PROJECT;
  }
  // A git worktree (<repo>/.claude/worktrees/<name>) belongs to its repo
  const wt = normalized.indexOf('/.claude/worktrees/');
  if (wt > 0) normalized = normalized.slice(0, wt);
  const parts = normalized.split('/').filter(Boolean);
  return parts[parts.length - 1] || 'home';
}

function decodeClaudeDir(dirName) {
  if (!dirName) return 'unknown';
  if (dirName.includes('Application-Support-Claude-scratch-workspaces')) return CLAUDE_NO_PROJECT;
  const parts = dirName.replace(/--claude-worktrees-.*$/, '').split('-').filter(Boolean);
  return parts[parts.length - 1] || dirName;
}

function parseTs(ts) {
  if (!ts) return null;
  if (typeof ts === 'number') return ts > 1e12 ? ts : ts * 1000;
  const ms = Date.parse(ts);
  return Number.isNaN(ms) ? null : ms;
}

function extractText(content) {
  if (!content) return '';
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    const out = [];
    for (const part of content) {
      if (typeof part === 'string') out.push(part);
      else if (part?.type === 'text' || part?.type === 'input_text' || part?.type === 'output_text') {
        if (part.text) out.push(part.text);
      }
    }
    return out.join('\n');
  }
  return '';
}

// Claude Code user text without the <system-reminder> blocks the app prepends to a real prompt
function claudeUserText(content) {
  if (typeof content === 'string') {
    return content.replace(/^(\s*<system-reminder>[\s\S]*?<\/system-reminder>)+/, '').trim();
  }
  if (!Array.isArray(content)) return '';
  const out = [];
  for (const part of content) {
    if (part?.type === 'text' && part.text && !part.text.trimStart().startsWith('<system-reminder>')) out.push(part.text);
  }
  return out.join('\n').trim();
}

function extractDomains(text, bucket) {
  if (!text || text.indexOf('http') === -1) return bucket;
  URL_REGEX.lastIndex = 0;
  let m;
  while ((m = URL_REGEX.exec(text)) !== null) {
    const host = m[1].toLowerCase().replace(/^www\./, '');
    if (host.includes('localhost') || host.startsWith('127.') || host.startsWith('0.0.')) continue;
    bucket[host] = (bucket[host] || 0) + 1;
  }
  return bucket;
}

function countSecrets(text) {
  if (!text) return 0;
  SECRET_REGEX.lastIndex = 0;
  let n = 0;
  while (SECRET_REGEX.exec(text) !== null) n++;
  return n;
}

function countWords(str) {
  if (!str) return 0;
  const trimmed = str.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

const nonEmpty = (obj) => (obj && Object.keys(obj).length > 0 ? obj : undefined);

// ---------- Per-file records ----------
// A parser turns one log file into one or more "parts". A part is the slice of one session found in
// that file. Every record carries a dedupe key (or null when the source has no stable id), and
// assembleSessions() merges parts into sessions, dropping records already seen in another file.
class Part {
  constructor(id, harness) {
    this.id = id;
    this.harness = harness;
    this.project = null;
    this.cwd = '';
    this.side = false; // spawned by another agent (subagent), not typed by a human
    this.est = false; // token counts estimated from text length
    this.ev = []; // activity timestamps (every logged user/assistant/tool event)
    this.us = []; // usage: [key, ts, model, input, output, cacheRead, cacheWrite, thinking, cacheWrite1h]
    this.um = []; // prompts: { k, text, fullLen, words, ts, sec?, dom? }
    this.am = []; // assistant text: { k, head, words, ts }
    this.tl = []; // tool calls: { k, m, w?, a?, f?, c?, d? }
    this.te = []; // failed tool call keys
    this._usage = new Map();
  }

  event(ts) {
    if (ts) this.ev.push(ts);
  }

  // cacheWrite is all cache-creation tokens; cacheWrite1h is the part written with the 1-hour TTL
  usage(key, ts, model, input, output, cacheRead, cacheWrite, thinking, cacheWrite1h) {
    const row = [key, ts || 0, model, input || 0, output || 0, cacheRead || 0, cacheWrite || 0, thinking || 0, cacheWrite1h || 0];
    if (key != null) {
      // One API response is logged once per content block, each line repeating the same usage:
      // keep a single row per response (the one with the final output count).
      const idx = this._usage.get(key);
      if (idx !== undefined) {
        const prev = this.us[idx];
        if (row[4] > prev[4]) this.us[idx] = [key, prev[1] || row[1], ...row.slice(2)];
        return;
      }
      this._usage.set(key, this.us.length);
    }
    this.us.push(row);
  }

  user(key, ts, text) {
    const rec = { k: key, text: text.slice(0, 600), fullLen: text.length, words: countWords(text), ts };
    const sec = countSecrets(text);
    if (sec) rec.sec = sec;
    const dom = nonEmpty(extractDomains(text, {}));
    if (dom) rec.dom = dom;
    this.um.push(rec);
  }

  asst(key, ts, text) {
    this.am.push({ k: key, head: text.slice(0, 240), words: countWords(text), ts });
  }

  tool(key, model, info) {
    const rec = { k: key, m: model };
    if (info.write) rec.w = 1;
    if (info.agent) rec.a = 1;
    if (info.file) rec.f = info.file;
    if (info.cmd) rec.c = info.cmd;
    if (info.domains) rec.d = info.domains;
    this.tl.push(rec);
  }

  toolError(key) {
    this.te.push(key);
  }

  finish() {
    const ev = [...new Set(this.ev)].sort((a, b) => a - b);
    return {
      id: this.id,
      harness: this.harness,
      project: this.project,
      cwd: this.cwd,
      side: this.side,
      est: this.est,
      ev,
      us: this.us,
      um: this.um,
      am: this.am,
      tl: this.tl,
      te: this.te,
    };
  }
}

const hasContent = (p) => p.um.length > 0 || p.us.length > 0;

function firstLineOf(cmd) {
  return String(cmd).trim().split('\n')[0].slice(0, 120);
}

// ---------- 1b. Claude Code prompt history ----------
// Claude Code deletes full transcripts after ~30 days, but ~/.claude/history.jsonl keeps every typed
// prompt (text, time, project, session). For sessions whose transcript is gone, rebuild a prompt-only
// session from it: real prompts and their times, no tokens (those weren't kept).
function parseClaudeHistory(file, haveIds) {
  const bySid = new Map();
  forEachLine(file, (line) => {
    let o;
    try {
      o = JSON.parse(line);
    } catch {
      return;
    }
    const text = typeof o.display === 'string' ? o.display.trim() : '';
    const ts = typeof o.timestamp === 'number' ? o.timestamp : Date.parse(o.timestamp);
    if (!o.sessionId || !text || !ts || haveIds.has(`claude:${o.sessionId}`)) return;
    if (text.startsWith('/') || text.startsWith('!') || text === 'exit' || text === 'quit') return; // commands, not prompts
    let p = bySid.get(o.sessionId);
    if (!p) {
      p = new Part(`claude:${o.sessionId}`, 'Claude Code');
      p.cwd = o.project || '';
      p.project = p.cwd ? cleanProjectName(p.cwd) : 'unknown';
      bySid.set(o.sessionId, p);
    }
    p.event(ts);
    p.user(`h:${o.sessionId}:${ts}`, ts, text);
  });
  return [...bySid.values()].map((p) => p.finish());
}

// ---------- 1. Claude Code JSONL ----------
function parseClaudeFile(file, projectsRoot) {
  const rel = path.relative(projectsRoot, file).split(path.sep);
  const projDir = rel[0];
  const fileSid = path.basename(file, '.jsonl');
  const isSideFile = rel.includes('subagents');
  const parts = new Map();

  const getPart = (sid) => {
    let p = parts.get(sid);
    if (!p) {
      p = new Part(`claude:${sid}`, 'Claude Code');
      p.side = isSideFile;
      parts.set(sid, p);
    }
    return p;
  };

  // Skip non-conversation lines (api-request blobs, snapshots, queue ops) without decoding them
  const skipHead = (head) => head.startsWith('{"type":"') && !head.startsWith('{"type":"user"') && !head.startsWith('{"type":"assistant"');

  const ok = forEachLine(
    file,
    (line, lineNo) => {
      if (!line.includes('"type":"user"') && !line.includes('"type":"assistant"') && !line.includes('"type": "user"') && !line.includes('"type": "assistant"')) return;
      let obj;
      try {
        obj = JSON.parse(line);
      } catch {
        return;
      }
      if (obj.type !== 'user' && obj.type !== 'assistant') return;

      // Attribute each line to the session it was written in. A resumed/forked file starts with a
      // copy of the earlier session's lines, which keep their original sessionId.
      const p = getPart(obj.sessionId || fileSid);
      if (obj.cwd && !p.cwd) p.cwd = obj.cwd;
      const ts = parseTs(obj.timestamp);
      p.event(ts);
      const lineKey = obj.uuid || `${fileSid}:${lineNo}`;

      if (obj.type === 'user' && obj.message?.role === 'user') {
        const content = obj.message.content;
        if (Array.isArray(content)) {
          for (const blk of content) {
            if (blk?.type === 'tool_result' && blk.is_error) p.toolError(blk.tool_use_id || `${lineKey}:err`);
          }
        }
        // Prompts only: skip harness-injected (isMeta), subagent (sidechain) and compaction messages
        if (obj.isMeta || obj.isSidechain || obj.isCompactSummary || obj.isVisibleInTranscriptOnly) return;
        const text = claudeUserText(content);
        if (text && !text.startsWith('<command-name>') && !text.startsWith('<local-command') && !text.startsWith('<system-reminder>')) {
          p.user(lineKey, ts, text);
        }
      } else if (obj.type === 'assistant' && obj.message) {
        const msg = obj.message;
        const model = msg.model || 'claude-unknown';

        if (msg.usage) {
          const key = msg.id ? `${msg.id}:${obj.requestId || ''}` : lineKey;
          p.usage(
            key,
            ts,
            model,
            msg.usage.input_tokens,
            msg.usage.output_tokens,
            msg.usage.cache_read_input_tokens,
            msg.usage.cache_creation_input_tokens,
            msg.usage.output_tokens_details?.thinking_tokens,
            msg.usage.cache_creation?.ephemeral_1h_input_tokens
          );
        }

        if (Array.isArray(msg.content)) {
          const textChunks = [];
          msg.content.forEach((block, bi) => {
            if (block?.type === 'text' && block.text) {
              textChunks.push(block.text);
            } else if (block?.type === 'tool_use') {
              const name = String(block.name || '');
              const input = block.input || {};
              const info = {};
              if (/edit|write|patch|notebook/i.test(name)) {
                info.write = true;
                const fp = input.file_path || input.path;
                if (fp) info.file = String(fp);
              }
              if (/bash|command|shell/i.test(name) && input.command) info.cmd = firstLineOf(input.command);
              if (/web|fetch|search|browser/i.test(name)) info.domains = nonEmpty(extractDomains(JSON.stringify(input), {}));
              if (/agent|task/i.test(name)) info.agent = true;
              p.tool(block.id || `${lineKey}:${bi}`, model, info);
            }
          });
          if (textChunks.length > 0) {
            const joined = textChunks.join('\n').trim();
            if (joined) p.asst(lineKey, ts, joined);
          }
        }
      }
    },
    skipHead
  );
  if (!ok) return [];

  const out = [];
  for (const p of parts.values()) {
    p.project = p.cwd ? cleanProjectName(p.cwd) : decodeClaudeDir(projDir);
    if (p.ev.length || hasContent(p)) out.push(p.finish());
  }
  return out;
}

// ---------- 2. Codex JSONL ----------
function parseCodexFile(file) {
  const id = path.basename(file, '.jsonl');
  const p = new Part(`codex:${id}`, 'Codex');
  let currentModel = 'codex';
  let hasRecords = false;
  const fallback = []; // per-turn usage from token_count events when no token_usage_record exists
  let lastTotal = null;

  const codexUsage = (key, ts, modelName, u) => {
    const cached = u.cached_input_tokens || 0;
    const rawIn = u.input_tokens || 0;
    p.usage(key, ts, modelName || 'codex', Math.max(0, rawIn - cached), u.output_tokens || 0, cached, u.cache_write_input_tokens || 0, u.reasoning_output_tokens || 0);
  };

  const ok = forEachLine(file, (line, lineNo) => {
    // Every timestamped line is activity
    if (line.startsWith('{"timestamp":"')) p.event(parseTs(line.slice(14, line.indexOf('"', 14))));
    const interesting =
      line.includes('"session_meta"') ||
      line.includes('"turn_context"') ||
      line.includes('"token_usage_record"') ||
      line.includes('"token_count"') ||
      line.includes('"response_item"');
    if (!interesting) return;

    let obj;
    try {
      obj = JSON.parse(line);
    } catch {
      return;
    }
    const ts = parseTs(obj.timestamp);
    p.event(ts);

    if (obj.type === 'session_meta' && obj.payload) {
      if (obj.payload.cwd && !p.cwd) p.cwd = obj.payload.cwd;
      // Subagent rollouts (e.g. the approval "guardian") are prompted by Codex itself, not the user
      if (obj.payload.source && typeof obj.payload.source === 'object' && obj.payload.source.subagent) p.side = true;
    } else if (obj.type === 'turn_context' && obj.payload?.model) {
      currentModel = obj.payload.model;
    } else if (obj.type === 'token_usage_record' && obj.payload) {
      const u = obj.payload.usage || obj.payload.turn_token_usage;
      if (u) {
        hasRecords = true;
        codexUsage(obj.payload.response_id || `${id}:${obj.payload.turn_id}:${lineNo}`, ts, obj.payload.model || currentModel, u);
      }
    } else if (obj.type === 'event_msg' && obj.payload?.type === 'token_count') {
      const info = obj.payload?.info;
      const total = info?.total_token_usage?.total_tokens;
      // token_count repeats the running total; only a changed total is a new API call
      if (info?.last_token_usage && total != null && total !== lastTotal) {
        fallback.push([ts, currentModel, info.last_token_usage]);
        lastTotal = total;
      }
    } else if (obj.type === 'response_item' && obj.payload) {
      const pl = obj.payload;
      if (pl.type === 'message' && pl.role === 'user') {
        const text = extractText(pl.content).trim();
        if (!p.side && text && !text.startsWith('<environment_context>') && !text.startsWith('# AGENTS.md') && !text.startsWith('<permissions')) {
          p.user(null, ts, text);
        }
      } else if (pl.type === 'message' && pl.role === 'assistant') {
        const text = extractText(pl.content).trim();
        if (text) p.asst(null, ts, text);
      } else if (pl.type === 'function_call' || pl.type === 'custom_tool_call') {
        const name = String(pl.name || '');
        let args = {};
        try {
          args = typeof pl.arguments === 'string' ? JSON.parse(pl.arguments) : pl.arguments || {};
        } catch {}
        const info = {};
        if (/shell|exec|bash|command/i.test(name) && (args.command || args.cmd)) {
          info.cmd = firstLineOf(Array.isArray(args.command) ? args.command.join(' ') : String(args.command || args.cmd));
        }
        if (/patch|edit|write/i.test(name)) {
          info.write = true;
          const fp = args.path || args.file_path;
          if (fp) info.file = String(fp);
        }
        if (/web|search|fetch/i.test(name)) info.domains = nonEmpty(extractDomains(JSON.stringify(args), {}));
        if (/agent|spawn/i.test(name)) info.agent = true;
        p.tool(pl.call_id || null, currentModel, info);
      } else if (pl.type === 'function_call_output' && typeof pl.output === 'string' && /exit code [1-9]|error:/i.test(pl.output.slice(0, 200))) {
        p.toolError(pl.call_id || null);
      }
    }
  });
  if (!ok) return [];

  if (!hasRecords) {
    for (const [ts, model, u] of fallback) codexUsage(null, ts, model, u);
  }
  p.project = cleanProjectName(p.cwd);
  return hasContent(p) ? [p.finish()] : [];
}

// ---------- 3. OpenCode SQLite ----------
function parseOpenCodeDb(dbPath) {
  let db;
  try {
    db = new DatabaseSync(dbPath, { readOnly: true });
  } catch {
    return [];
  }

  const out = [];
  try {
    const sessRows = db.prepare('SELECT id, directory, time_created, time_updated FROM session').all();
    const msgRows = db.prepare('SELECT id, session_id, time_created, data FROM message').all();
    const partRows = db.prepare('SELECT message_id, session_id, data FROM part').all();

    const msgsBySess = new Map();
    for (const m of msgRows) {
      if (!msgsBySess.has(m.session_id)) msgsBySess.set(m.session_id, []);
      msgsBySess.get(m.session_id).push(m);
    }

    const partsByMsg = new Map();
    for (const pr of partRows) {
      let d;
      try {
        d = JSON.parse(pr.data);
      } catch {
        continue;
      }
      if (!partsByMsg.has(pr.message_id)) partsByMsg.set(pr.message_id, []);
      partsByMsg.get(pr.message_id).push(d);
    }

    for (const s of sessRows) {
      const p = new Part(`opencode:${s.id}`, 'OpenCode');
      p.cwd = s.directory || '';
      for (const m of msgsBySess.get(s.id) || []) {
        let d;
        try {
          d = JSON.parse(m.data);
        } catch {
          continue;
        }
        const ts = parseTs(d.time?.created || m.time_created);
        p.event(ts);
        p.event(parseTs(d.time?.completed));

        const msgParts = partsByMsg.get(m.id) || [];
        const text = msgParts
          .filter((x) => x.type === 'text' && x.text)
          .map((x) => x.text)
          .join('\n')
          .trim();

        if (d.role === 'user' && text) {
          p.user(`opencode:${m.id}`, ts, text);
        } else if (d.role === 'assistant') {
          if (text) p.asst(`opencode:${m.id}`, ts, text);
          const modelName = d.modelID || d.model?.modelID || 'opencode-model';
          if (d.tokens) {
            p.usage(`opencode:${m.id}`, ts, modelName, d.tokens.input, d.tokens.output, d.tokens.cache?.read, d.tokens.cache?.write, d.tokens.reasoning);
          }
          for (const x of msgParts) {
            if (x.type === 'tool' || x.type === 'tool-invocation') {
              const name = String(x.tool || x.toolName || '');
              const input = x.state?.input || x.args || {};
              const key = x.callID || x.id || null;
              const info = {};
              if (/edit|write|patch/i.test(name)) {
                info.write = true;
                const fp = input.filePath || input.path;
                if (fp) info.file = String(fp);
              }
              if (/bash|command|shell/i.test(name) && input.command) info.cmd = firstLineOf(input.command);
              if (/web|fetch|search/i.test(name)) info.domains = nonEmpty(extractDomains(JSON.stringify(input), {}));
              if (/task|agent/i.test(name)) info.agent = true;
              p.tool(key, modelName, info);
              if (x.state?.status === 'error') p.toolError(key);
            }
          }
        }
      }
      if (!p.ev.length) {
        p.event(parseTs(s.time_created));
        p.event(parseTs(s.time_updated));
      }
      p.project = cleanProjectName(s.directory);
      if (hasContent(p)) out.push(p.finish());
    }
  } catch {
    // Graceful skip
  } finally {
    try {
      db.close();
    } catch {}
  }
  return out;
}

// ---------- 4. Antigravity Transcripts ----------
// brain/<conversation>/.system_generated/logs/transcript.jsonl, one row per step:
// { step_index, source: USER_EXPLICIT|MODEL|SYSTEM, type: USER_INPUT|PLANNER_RESPONSE|GENERIC|...,
//   created_at, model, input_tokens, cache_read_tokens, output_tokens, content, tool_calls }
function agArg(v) {
  if (typeof v !== 'string') return v;
  if (v.startsWith('"')) {
    try {
      return JSON.parse(v);
    } catch {}
  }
  return v;
}

function agUserText(content) {
  const text = extractText(content);
  const m = text.match(/<USER_REQUEST>([\s\S]*?)<\/USER_REQUEST>/);
  return (m ? m[1] : text.replace(/<ADDITIONAL_METADATA>[\s\S]*?<\/ADDITIONAL_METADATA>/g, '')).trim();
}

function parseAntigravityFile(file, root) {
  const id = path.relative(root, file).split(path.sep)[0] || path.basename(file);
  const p = new Part(`antigravity:${id}`, 'Antigravity');
  let lastModel = 'gemini-antigravity';
  let lineIdx = 0;
  const estimate = []; // [ts, isUser, chars] for logs without token counts
  const pathHits = new Map(); // project name -> mentions, for chats with no cwd

  const ok = forEachLine(file, (line) => {
    let obj;
    try {
      obj = JSON.parse(line);
    } catch {
      return;
    }
    const first = lineIdx++ === 0;
    const ts = parseTs(obj.created_at || obj.timestamp || obj.createdAt || obj.time);
    p.event(ts);
    if (obj.cwd && !p.cwd) p.cwd = obj.cwd;
    if (!p.cwd) projectFromPaths(line, pathHits);
    // A conversation that opens with a SYSTEM_MESSAGE was spawned by another agent (subagent)
    if (first && obj.source === 'SYSTEM' && obj.type === 'SYSTEM_MESSAGE') p.side = true;

    if (obj.model) lastModel = obj.model;
    const model = obj.model || obj.message?.model || lastModel;
    const stepKey = obj.step_index != null ? `${id}:${obj.step_index}` : null;
    const role = obj.role || obj.type;
    const isUser = obj.type === 'USER_INPUT' || obj.source === 'USER_EXPLICIT' || role === 'user';
    const isModel = obj.type === 'PLANNER_RESPONSE' || role === 'assistant' || role === 'model';

    if (obj.input_tokens != null || obj.output_tokens != null || obj.cache_read_tokens != null) {
      // input_tokens excludes the cached part (cache_read_tokens is often far larger)
      p.usage(stepKey, ts, model, obj.input_tokens, obj.output_tokens, obj.cache_read_tokens, 0, 0);
    } else if (obj.usage || obj.tokenUsage) {
      const u = obj.usage || obj.tokenUsage;
      p.usage(
        stepKey,
        ts,
        model,
        u.inputTokens || u.input_tokens || u.promptTokenCount,
        u.outputTokens || u.output_tokens || u.candidatesTokenCount,
        u.cacheReadTokens || u.cachedContentTokenCount,
        0,
        0
      );
    }

    if (isUser) {
      const text = agUserText(obj.content || obj.text || obj.message?.content);
      if (text) {
        p.user(stepKey, ts, text);
        estimate.push([ts, true, text.length]);
      }
    } else if (isModel) {
      const text = extractText(obj.content || obj.text || obj.message?.content).trim();
      if (text) {
        p.asst(stepKey, ts, text);
        estimate.push([ts, false, text.length]);
      }
    }

    const calls = Array.isArray(obj.tool_calls) ? obj.tool_calls : obj.toolName || obj.name || obj.tool ? [{ name: obj.toolName || obj.name || obj.tool, args: obj.args || obj.input }] : [];
    for (const tc of calls) {
      const toolName = String(tc.name || '');
      const args = tc.args || {};
      const info = {};
      if (/edit|write/i.test(toolName)) {
        info.write = true;
        const fp = agArg(args.Path || args.path);
        if (fp) info.file = String(fp);
      }
      const cmd = agArg(args.CommandLine || args.command);
      if (/run_command|bash/i.test(toolName) && cmd) info.cmd = firstLineOf(cmd);
      if (/search_web|browser|read_url/i.test(toolName)) info.domains = nonEmpty(extractDomains(JSON.stringify(args), {}));
      if (/subagent/i.test(toolName)) info.agent = true;
      p.tool(null, model, info);
    }
    if (obj.type === 'GENERIC' && (obj.error || (obj.exit_code != null && Number(obj.exit_code) !== 0))) p.toolError(null);
  });
  if (!ok) return [];

  if (p.us.length === 0 && estimate.length > 0) {
    // Older transcripts without token counts: ~4 chars per token
    p.est = true;
    for (const [ts, isUser, chars] of estimate) {
      const approx = Math.ceil(chars / 4);
      p.usage(null, ts, lastModel, isUser ? approx : 0, isUser ? 0 : approx, 0, 0, 0);
    }
  }
  if (p.cwd) p.project = cleanProjectName(p.cwd);
  else {
    const [best, hits] = [...pathHits].sort((a, b) => b[1] - a[1])[0] || [];
    p.project = best && hits >= 2 ? best : AG_NO_PROJECT;
  }
  return hasContent(p) ? [p.finish()] : [];
}

// ---------- 5. Gemini CLI ----------
function parseGeminiFile(file) {
  let data;
  try {
    data = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return [];
  }
  const msgs = Array.isArray(data.messages) ? data.messages : Array.isArray(data) ? data : [];
  if (msgs.length === 0) return [];

  const id = data.sessionId || path.basename(file, '.json');
  const p = new Part(`gemini:${id}`, 'Gemini CLI');
  p.cwd = data.cwd || data.projectRoot || '';
  p.event(parseTs(data.startTime));

  msgs.forEach((m, i) => {
    const ts = parseTs(m.timestamp);
    p.event(ts);
    const key = m.id ? `gemini:${id}:${m.id}` : null;
    const text = extractText(m.content).trim();
    if (m.type === 'user' || m.role === 'user') {
      if (text) p.user(key, ts, text);
    } else if (m.type === 'gemini' || m.role === 'model' || m.role === 'assistant') {
      if (text) p.asst(key, ts, text);
      const model = m.model || 'gemini-cli';
      if (m.tokens) p.usage(key || `gemini:${id}:${i}`, ts, model, m.tokens.input, m.tokens.output, m.tokens.cached, 0, m.tokens.thoughts);
      if (Array.isArray(m.toolCalls)) for (const tc of m.toolCalls) p.tool(tc?.id || null, model, {});
    }
  });

  p.project = cleanProjectName(p.cwd);
  return hasContent(p) ? [p.finish()] : [];
}

// ---------- 6. Cursor ----------
function parseCursorDb(dbFile) {
  let db;
  try {
    db = new DatabaseSync(dbFile, { readOnly: true });
    const rows = db.prepare("SELECT key, value FROM ItemTable WHERE key IN ('aiService.prompts')").all();
    const p = new Part(`cursor:${path.basename(path.dirname(dbFile))}`, 'Cursor');
    p.project = path.basename(path.dirname(dbFile));
    p.est = true;
    for (const row of rows) {
      let parsed;
      try {
        parsed = JSON.parse(row.value);
      } catch {
        continue;
      }
      if (!Array.isArray(parsed)) continue;
      for (const pr of parsed) {
        const text = String(pr.text || '').trim();
        const ts = parseTs(pr.timestamp || pr.createdAt);
        if (!text || !ts) continue;
        p.event(ts);
        p.user(null, ts, text);
        // Cursor keeps no token counts: estimate ~4 chars/token in, 3x that out
        const approxIn = Math.ceil(text.length / 4);
        p.usage(null, ts, 'cursor-default', approxIn, approxIn * 3, 0, 0, 0);
      }
    }
    return hasContent(p) ? [p.finish()] : [];
  } catch {
    return [];
  } finally {
    try {
      db?.close();
    } catch {}
  }
}

// ---------- Merge parts into deduplicated sessions ----------
function assembleSessions(parts) {
  // Main transcripts before subagent files (so project/cwd come from the main session),
  // then oldest first (so an original file wins over a later copy of it).
  const ordered = parts
    .map((p, i) => ({ p, i, first: p.ev.length ? p.ev[0] : Infinity }))
    .sort((a, b) => Number(a.p.side) - Number(b.p.side) || a.first - b.first || a.i - b.i)
    .map((x) => x.p);

  const byId = new Map();
  const seenUsage = new Map();
  const seenKeys = new Set();
  const seenEvents = new Map(); // harness -> Set(ts)
  const dupes = { usageRows: 0, tokens: 0, prompts: 0, assistantMsgs: 0, toolCalls: 0 };
  const firstSeen = (ns, key) => {
    if (key == null) return true;
    const k = `${ns}|${key}`;
    if (seenKeys.has(k)) return false;
    seenKeys.add(k);
    return true;
  };

  for (const p of ordered) {
    let s = byId.get(p.id);
    if (!s) {
      s = { id: p.id, harness: p.harness, project: null, cwd: '', side: true, est: false, web: false, ev: [], us: [], um: [], am: [], tl: [], errs: 0 };
      byId.set(p.id, s);
    }
    if ((!s.project || s.project === 'unknown') && p.project) s.project = p.project;
    if (!s.cwd && p.cwd) s.cwd = p.cwd;
    if (!p.side) s.side = false;
    s.est = s.est || p.est;
    if (p.web) s.web = true;

    if (!seenEvents.has(p.harness)) seenEvents.set(p.harness, new Set());
    const evSeen = seenEvents.get(p.harness);
    for (const t of p.ev) {
      if (evSeen.has(t)) continue;
      evSeen.add(t);
      s.ev.push(t);
    }

    for (const u of p.us) {
      if (u[0] != null) {
        const k = `${p.harness}|${u[0]}`;
        const prev = seenUsage.get(k);
        if (prev) {
          dupes.usageRows++;
          dupes.tokens += u[3] + u[4] + u[5] + u[6];
          if (u[4] > prev[4]) {
            prev[3] = u[3];
            prev[4] = u[4];
            prev[5] = u[5];
            prev[6] = u[6];
            prev[7] = u[7];
            prev[8] = u[8] || 0;
          }
          continue;
        }
        const row = u.slice();
        seenUsage.set(k, row);
        s.us.push(row);
      } else {
        s.us.push(u.slice());
      }
    }
    for (const m of p.um) {
      if (firstSeen(`${p.harness}:um`, m.k)) s.um.push(m);
      else dupes.prompts++;
    }
    for (const a of p.am) {
      if (firstSeen(`${p.harness}:am`, a.k)) s.am.push(a);
      else dupes.assistantMsgs++;
    }
    for (const t of p.tl) {
      if (firstSeen(`${p.harness}:tl`, t.k)) s.tl.push(t);
      else dupes.toolCalls++;
    }
    for (const k of p.te) {
      if (firstSeen(`${p.harness}:te`, k)) s.errs++;
    }
  }

  const sessions = [];
  for (const s of byId.values()) {
    // Browser chats and app time have visit/usage times but no prompts or tokens
    if (s.um.length === 0 && s.us.length === 0 && !(s.web && s.ev.length)) continue;
    s.ev.sort((a, b) => a - b);
    s.us.sort((a, b) => a[1] - b[1]);
    s.um.sort((a, b) => (a.ts || 0) - (b.ts || 0));
    s.am.sort((a, b) => (a.ts || 0) - (b.ts || 0));

    const models = {};
    for (const u of s.us) {
      const m = u[2] || 'unknown';
      if (!models[m]) models[m] = { inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, cacheWrite1hTokens: 0, thinkingTokens: 0 };
      models[m].inputTokens += u[3];
      models[m].outputTokens += u[4];
      models[m].cacheReadTokens += u[5];
      models[m].cacheWriteTokens += u[6];
      models[m].thinkingTokens += u[7];
      models[m].cacheWrite1hTokens += u[8] || 0;
    }

    const editedFiles = {};
    const commands = {};
    const sites = {};
    const codeWrites = {};
    let subagents = 0;
    let secretPastes = 0;
    for (const t of s.tl) {
      if (t.w) {
        codeWrites[t.m] = (codeWrites[t.m] || 0) + 1;
        if (t.f) { const f = projectFile(t.f, s.cwd); editedFiles[f] = (editedFiles[f] || 0) + 1; }
      }
      if (t.c) commands[t.c] = (commands[t.c] || 0) + 1;
      if (t.d) for (const [h, c] of Object.entries(t.d)) sites[h] = (sites[h] || 0) + c;
      if (t.a) subagents++;
    }
    for (const m of s.um) {
      secretPastes += m.sec || 0;
      if (m.dom) for (const [h, c] of Object.entries(m.dom)) sites[h] = (sites[h] || 0) + c;
    }

    let lo = Infinity;
    let hi = 0;
    const see = (t) => {
      if (!(t > 0)) return;
      if (t < lo) lo = t;
      if (t > hi) hi = t;
    };
    if (s.ev.length) {
      see(s.ev[0]);
      see(s.ev[s.ev.length - 1]);
    }
    for (const u of s.us) see(u[1]);
    for (const m of s.um) see(m.ts);
    const startedAt = lo === Infinity ? Date.now() : lo;
    const endedAt = hi || startedAt;

    sessions.push({
      id: s.id,
      harness: s.harness,
      project: s.project || 'unknown',
      cwd: s.cwd,
      subagentOnly: s.side,
      startedAt,
      endedAt,
      models,
      usage: s.us.map((u) => u.slice(1)), // [ts, model, input, output, cacheRead, cacheWrite, thinking, cacheWrite1h]
      events: s.ev,
      userMsgs: s.um.map((m) => ({ text: m.text, fullLen: m.fullLen, words: m.words, ts: m.ts || startedAt })),
      asstMsgs: s.am.map((a) => ({ head: a.head, words: a.words, ts: a.ts || startedAt })),
      editedFiles,
      commands,
      sites,
      toolCalls: s.tl.length,
      failedToolCalls: s.errs,
      subagents,
      codeWrites,
      secretPastes,
      estimatedTokens: s.est,
      web: s.web,
    });
  }
  return { sessions, dupes };
}

// ---------- Fast Incremental Cache Loader ----------
function loadCache() {
  try {
    const c = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    if (c && c.v === CACHE_VERSION && c.files) return c;
  } catch {}
  return { v: CACHE_VERSION, files: {} };
}

function saveCache(cache) {
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(CACHE_FILE, JSON.stringify(cache));
  } catch {
    // Ignore if sandboxed or read-only
  }
}

// One parser per kind of log file. Workers call this too, so it only takes plain values.
export function runParser(kind, file, root) {
  switch (kind) {
    case 'claude': return parseClaudeFile(file, root);
    case 'codex': return parseCodexFile(file);
    case 'opencode': return parseOpenCodeDb(file);
    case 'antigravity': return parseAntigravityFile(file, root);
    case 'gemini': return parseGeminiFile(file);
    case 'cursor': return parseCursorDb(file);
    default: return [];
  }
}

// Every log file on this computer that Cooked can read, in a fixed order
function listJobs(home, harnessFilter) {
  const jobs = [];
  const wants = (name) => !harnessFilter || harnessFilter.toLowerCase() === name.toLowerCase();
  const add = (kind, files, root) => { for (const file of files) jobs.push({ kind, file, root }); };

  // 1. Claude Code (main transcripts, <session>/subagents/*.jsonl and subagents/workflows/*/*.jsonl)
  if (wants('claude') || wants('claude-code')) {
    const root = path.join(home, '.claude', 'projects');
    add('claude', walkFiles(root, (_f, n) => n.endsWith('.jsonl'), 5), root);
  }
  // 2. Codex
  if (wants('codex')) {
    for (const r of [path.join(home, '.codex', 'sessions'), path.join(home, '.codex', 'archived_sessions')]) add('codex', walkFiles(r, (_f, n) => n.endsWith('.jsonl'), 5));
  }
  // 3. OpenCode
  if (wants('opencode')) {
    const dbPath = path.join(home, '.local', 'share', 'opencode', 'opencode.db');
    if (safeStat(dbPath)) add('opencode', [dbPath]);
  }
  // 4. Antigravity: brain/<id>/.system_generated/logs/transcript.jsonl. Checked directly instead of
  // walking every scratch folder; chunks/ and transcript_full.jsonl repeat the same steps.
  if (wants('antigravity')) {
    const agRoot = path.join(home, '.gemini', 'antigravity', 'brain');
    let ids = [];
    try {
      ids = fs.readdirSync(agRoot);
    } catch {}
    add('antigravity', ids.map((id) => path.join(agRoot, id, '.system_generated', 'logs', 'transcript.jsonl')).filter((f) => fs.existsSync(f)), agRoot);
  }
  // 5. Gemini CLI
  if (wants('gemini') || wants('gemini-cli')) {
    add('gemini', walkFiles(path.join(home, '.gemini', 'tmp'), (full, n) => n.endsWith('.json') && full.includes('chats'), 4));
  }
  // 6. Cursor
  if (wants('cursor')) {
    for (const r of [
      path.join(home, 'Library', 'Application Support', 'Cursor', 'User', 'workspaceStorage'),
      path.join(home, '.config', 'Cursor', 'User', 'workspaceStorage'),
    ]) add('cursor', walkFiles(r, (_f, n) => n === 'state.vscdb', 2));
  }
  return { jobs, wantsClaude: wants('claude') || wants('claude-code') };
}

// Reads every file in full, on several CPU cores at once: a first scan of gigabytes of logs takes
// a few seconds instead of half a minute, and nothing is sampled or skipped. Later scans only
// re-read files that changed (the cache is keyed by size and modified time).
export async function scanAllHarnesses({ harnessFilter = null, useCache = true, threads = null } = {}) {
  const t0 = performance.now();
  const home = os.homedir();
  const cache = useCache ? loadCache() : { v: CACHE_VERSION, files: {} };
  const { jobs, wantsClaude } = listJobs(home, harnessFilter);

  const results = new Array(jobs.length);
  const nextFiles = {};
  const todo = [];
  let cacheHits = 0;
  jobs.forEach((job, i) => {
    const st = safeStat(job.file);
    if (!st) return (results[i] = []);
    job.sig = `${st.size}:${Math.floor(st.mtimeMs)}`;
    job.size = st.size;
    const cached = cache.files[job.file];
    if (cached && cached.sig === job.sig && Array.isArray(cached.parts)) {
      cacheHits++;
      nextFiles[job.file] = cached;
      results[i] = cached.parts;
    } else todo.push(i);
  });

  const done = (i, res) => {
    results[i] = res || [];
    nextFiles[jobs[i].file] = { sig: jobs[i].sig, parts: results[i] };
  };
  const totalBytes = todo.reduce((a, i) => a + jobs[i].size, 0);
  const cores = Math.max(1, (os.availableParallelism?.() || os.cpus().length || 1) - 1);
  const nThreads = threads ?? Math.min(8, cores, Math.ceil(todo.length / 4));
  if (nThreads > 1 && totalBytes > 64 * 1024 * 1024) await parseInWorkers(jobs, todo, nThreads, done);
  else for (const i of todo) done(i, runParser(jobs[i].kind, jobs[i].file, jobs[i].root));

  const parts = results.flat();
  // Older Claude Code sessions whose transcripts were cleaned up: prompts only, from the prompt history
  if (wantsClaude) {
    const hist = path.join(home, '.claude', 'history.jsonl');
    if (safeStat(hist)) parts.push(...parseClaudeHistory(hist, new Set(parts.map((x) => x.id))));
  }

  // AI websites in every browser and desktop AI app time (not cached: histories change every minute)
  let browsing = { sources: [], blocked: [] };
  if (!harnessFilter || /^(web|browser|browsers|apps)$/i.test(harnessFilter)) {
    browsing = scanBrowsersAndApps(home);
    parts.push(...browsing.parts);
  }

  // Only rewrite the cache when something changed (fresh parse or a file disappeared)
  const dropped = Object.keys(cache.files).some((k) => !(k in nextFiles));
  if (useCache && (todo.length > 0 || dropped)) saveCache({ v: CACHE_VERSION, files: nextFiles });

  const { sessions, dupes } = assembleSessions(parts);
  const scanMs = Math.round(performance.now() - t0);
  return { sessions, scanMs, cacheHits, parsedFresh: todo.length, dupes, browserSources: browsing.sources, blockedSources: browsing.blocked, threads: nThreads > 1 && totalBytes > 64 * 1024 * 1024 ? nThreads : 1 };
}

// Biggest files first, each worker takes the next file when it finishes one
function parseInWorkers(jobs, todo, n, done) {
  const queue = todo.slice().sort((a, b) => jobs[b].size - jobs[a].size);
  return new Promise((resolve) => {
    let live = n;
    const url = new URL('./worker.js', import.meta.url);
    for (let w = 0; w < n; w++) {
      const worker = new Worker(url);
      let current = -1;
      const next = () => {
        current = queue.shift() ?? -1;
        if (current < 0) {
          worker.terminate();
          if (--live === 0) resolve();
          return;
        }
        const j = jobs[current];
        worker.postMessage({ i: current, kind: j.kind, file: j.file, root: j.root });
      };
      worker.on('message', ({ i, res }) => { done(i, res); next(); });
      // A worker that fails still parses its file here, so a crash never drops data
      worker.on('error', () => {
        if (current >= 0) { const j = jobs[current]; done(current, runParser(j.kind, j.file, j.root)); }
        while (queue.length) { const i = queue.shift(); const j = jobs[i]; done(i, runParser(j.kind, j.file, j.root)); }
        if (--live === 0) resolve();
      });
      next();
    }
  });
}
