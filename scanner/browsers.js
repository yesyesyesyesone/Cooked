// AI used outside the coding agents: AI websites in every browser on this computer (Chrome and every
// Chromium browser or app, all profiles; Firefox; Safari) and time in desktop AI apps from macOS
// Screen Time. Only visit times and chat ids are read, never page contents. Chats show up as
// sessions with events (so they count toward hours, active days, streaks and peak hour) but no
// prompts or tokens, because a browser history doesn't record what was typed.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

// host (exact or subdomain) -> product. First match wins, so put path-specific rules first.
const SITES = [
  { host: 'chatgpt.com', path: /^\/codex/, name: 'Codex' },
  { host: 'chatgpt.com', name: 'ChatGPT' },
  { host: 'chat.openai.com', name: 'ChatGPT' },
  { host: 'sora.chatgpt.com', name: 'Sora' },
  { host: 'sora.com', name: 'Sora' },
  { host: 'claude.ai', path: /^\/code/, name: 'Claude Code' },
  { host: 'claude.ai', name: 'Claude' },
  { host: 'gemini.google.com', name: 'Gemini' },
  { host: 'aistudio.google.com', name: 'Google AI Studio' },
  { host: 'notebooklm.google.com', name: 'NotebookLM' },
  { host: 'labs.google', name: 'Google Labs' },
  { host: 'perplexity.ai', name: 'Perplexity' },
  { host: 'grok.com', name: 'Grok' },
  { host: 'x.com', path: /^\/i\/grok/, name: 'Grok' },
  { host: 'chat.deepseek.com', name: 'DeepSeek' },
  { host: 'copilot.microsoft.com', name: 'Copilot' },
  { host: 'github.com', path: /^\/copilot/, name: 'Copilot' },
  { host: 'poe.com', name: 'Poe' },
  { host: 'chat.mistral.ai', name: 'Mistral' },
  { host: 'meta.ai', name: 'Meta AI' },
  { host: 'character.ai', name: 'Character.AI' },
  { host: 'huggingface.co', path: /^\/chat/, name: 'HuggingChat' },
  { host: 'chat.qwen.ai', name: 'Qwen' },
  { host: 'kimi.com', name: 'Kimi' },
  { host: 'kimi.moonshot.cn', name: 'Kimi' },
  { host: 'pi.ai', name: 'Pi' },
  { host: 'you.com', name: 'You.com' },
  { host: 'phind.com', name: 'Phind' },
  { host: 'v0.dev', name: 'v0' },
  { host: 'v0.app', name: 'v0' },
  { host: 'bolt.new', name: 'Bolt' },
  { host: 'lovable.dev', name: 'Lovable' },
  { host: 'replit.com', path: /^\/(ai|agent)/, name: 'Replit Agent' },
  { host: 'manus.im', name: 'Manus' },
  { host: 'midjourney.com', name: 'Midjourney' },
];

// Pages that are sign-in, billing or settings, not using the AI
const NOT_USE = /^\/(login|log-in|signin|sign-in|signup|auth|magic-link|logout|oauth|settings|account|billing|upgrade|pricing|customize|admin|api\/)/i;

// Chat / conversation ids in URLs, so each chat is its own session
const CHAT_ID = /\/(?:c|chat|chats|app|g\/[^/]+\/c|search|thread|share|code|codex\/tasks|project|projects)\/([A-Za-z0-9_-]{8,})/;

const MAC_EPOCH_MS = Date.UTC(2001, 0, 1); // Safari and Screen Time count seconds from 2001
const CHROME_EPOCH_US = 11644473600000000n; // Chrome counts microseconds from 1601
const TAIL_MIN_MS = 60 * 1000; // a page you opened counts as at least a minute
const TAIL_MAX_MS = 10 * 60 * 1000; // and at most ten (tabs left open aren't use)
const APP_STEP_MS = 5 * 60 * 1000;

// Desktop apps by bundle id (Screen Time). Same names as the agent logs, so the hours union.
const APPS = {
  'com.openai.chat': 'ChatGPT app',
  'com.openai.codex': 'ChatGPT app', // the ChatGPT app that includes Codex
  'com.anthropic.claudefordesktop': 'Claude app',
  'com.google.GeminiMacOS': 'Gemini',
  'com.google.antigravity': 'Antigravity',
  'com.todesktop.230313mzl4w4u92': 'Cursor',
  'com.exafunction.windsurf': 'Windsurf',
  'ai.perplexity.mac': 'Perplexity',
  'ai.perplexity.comet': 'Perplexity',
  'com.microsoft.copilot-mac': 'Copilot',
  'ai.elementlabs.lmstudio': 'LM Studio',
  'com.electron.ollama': 'Ollama',
  'com.kiro.desktop': 'Kiro',
};

export function siteFor(urlStr) {
  let u;
  try {
    u = new URL(urlStr);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const host = u.hostname.replace(/^www\./, '');
  for (const s of SITES) {
    if (host !== s.host && !host.endsWith('.' + s.host)) continue;
    if (s.path && !s.path.test(u.pathname)) continue;
    if (NOT_USE.test(u.pathname)) return null;
    const m = u.pathname.match(CHAT_ID);
    return { name: s.name, chat: m ? m[1] : null };
  }
  return null;
}

// Browsers keep their history database open; read a copy (with its WAL) so we never touch the original
function openCopy(file, tmp) {
  const dest = path.join(tmp, `${Math.random().toString(36).slice(2)}.db`);
  fs.copyFileSync(file, dest);
  for (const ext of ['-wal', '-shm']) {
    try {
      fs.copyFileSync(file + ext, dest + ext);
    } catch {}
  }
  return new DatabaseSync(dest, { readOnly: true });
}

// Every Chromium-style History database: Chrome (all profiles), Arc, Brave, Edge, Dia, Comet,
// Vivaldi, Opera, ChatGPT Atlas and the browsers inside Electron apps
function chromiumHistories(home) {
  const roots = [
    path.join(home, 'Library', 'Application Support'),
    path.join(home, '.config'),
    path.join(home, 'AppData', 'Local'),
    path.join(home, 'AppData', 'Roaming'),
  ];
  const out = [];
  const walk = (dir, depth) => {
    if (depth > 4) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (e.isDirectory()) {
        if (/^(Cache|Code Cache|GPUCache|IndexedDB|Service Worker|blob_storage|node_modules|Crashpad|CachedData|Extensions|WebStorage|Local Storage|Session Storage|File System|MobileSync|CloudDocs|Knowledge|Caches)$/.test(e.name)) continue;
        walk(path.join(dir, e.name), depth + 1);
      } else if (e.name === 'History' && e.isFile()) out.push(path.join(dir, e.name));
    }
  };
  for (const r of roots) walk(r, 0);
  return out;
}

function browserLabel(file, home) {
  const rel = path.relative(home, file).split(path.sep);
  const i = rel.findIndex((p) => p === 'Application Support' || p === 'Local' || p === 'Roaming' || p === '.config');
  return rel.slice(i + 1, -1).join('/') || 'browser';
}

// visits: [{ url, ms, durMs|null, src }]
function readChromium(file, tmp) {
  const db = openCopy(file, tmp);
  try {
    const hosts = [...new Set(SITES.map((x) => x.host))];
    const rows = db.prepare(`SELECT u.url AS url, CAST(v.visit_time AS TEXT) AS t, v.visit_duration AS d
      FROM visits v JOIN urls u ON u.id = v.url WHERE ${hosts.map(() => 'u.url LIKE ?').join(' OR ')}`).all(...hosts.map((h) => `%${h}/%`));
    return rows.map((r) => ({ url: r.url, ms: Number((BigInt(r.t) - CHROME_EPOCH_US) / 1000n), durMs: r.d > 0 ? r.d / 1000 : null }));
  } finally {
    db.close();
  }
}

function readFirefox(file, tmp) {
  const db = openCopy(file, tmp);
  try {
    return db.prepare(`SELECT p.url AS url, v.visit_date AS t FROM moz_historyvisits v JOIN moz_places p ON p.id = v.place_id WHERE p.url LIKE 'http%'`).all()
      .filter((r) => siteFor(r.url))
      .map((r) => ({ url: r.url, ms: Math.floor(Number(r.t) / 1000), durMs: null }));
  } finally {
    db.close();
  }
}

function readSafari(file, tmp) {
  const db = openCopy(file, tmp);
  try {
    return db.prepare(`SELECT i.url AS url, v.visit_time AS t FROM history_visits v JOIN history_items i ON i.id = v.history_item WHERE i.url LIKE 'http%'`).all()
      .filter((r) => siteFor(r.url))
      .map((r) => ({ url: r.url, ms: Math.round(MAC_EPOCH_MS + r.t * 1000), durMs: null }));
  } finally {
    db.close();
  }
}

// Screen Time: how long each desktop app was in front. Needs Full Disk Access on macOS.
function readScreenTime(file, tmp) {
  const db = openCopy(file, tmp);
  try {
    return db.prepare(`SELECT ZVALUESTRING AS app, ZSTARTDATE AS a, ZENDDATE AS b FROM ZOBJECT WHERE ZSTREAMNAME = '/app/usage' AND ZVALUESTRING IS NOT NULL`).all();
  } finally {
    db.close();
  }
}

const emptyPart = (id, harness, project) => ({ id, harness, project, cwd: '', side: false, est: true, web: true, ev: [], us: [], um: [], am: [], tl: [], te: [] });

// Returns { parts, sources } where sources lists what was read and what was locked
export function scanBrowsersAndApps(home = os.homedir()) {
  const sources = [];
  const blocked = [];
  const visits = [];
  let tmp;
  try {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cooked-'));
  } catch {
    return { parts: [], sources, blocked };
  }
  const tryRead = (label, file, fn) => {
    try {
      const rows = fn(file, tmp);
      sources.push({ source: label, visits: rows.length });
      return rows;
    } catch (e) {
      if (e && (e.code === 'EPERM' || e.code === 'EACCES')) blocked.push(label);
      return [];
    }
  };

  try {
    for (const f of chromiumHistories(home)) {
      for (const r of tryRead(browserLabel(f, home), f, readChromium)) visits.push(r);
    }
    const ffRoots = [path.join(home, 'Library', 'Application Support', 'Firefox', 'Profiles'), path.join(home, '.mozilla', 'firefox'), path.join(home, 'AppData', 'Roaming', 'Mozilla', 'Firefox', 'Profiles')];
    for (const r of ffRoots) {
      let profiles = [];
      try {
        profiles = fs.readdirSync(r);
      } catch {}
      for (const p of profiles) {
        const f = path.join(r, p, 'places.sqlite');
        if (fs.existsSync(f)) for (const v of tryRead(`Firefox/${p}`, f, readFirefox)) visits.push(v);
      }
    }
    const safari = path.join(home, 'Library', 'Safari', 'History.db');
    if (fs.existsSync(safari)) for (const v of tryRead('Safari', safari, readSafari)) visits.push(v);

    // One session per chat; pages that aren't a chat (home page, new chat) group by product and day
    const parts = new Map();
    const seen = new Set();
    for (const v of visits) {
      const site = siteFor(v.url);
      if (!site || !(v.ms > 0)) continue;
      const key = `${v.url}|${v.ms}`; // the same visit synced into two profiles counts once
      if (seen.has(key)) continue;
      seen.add(key);
      const day = new Date(v.ms).toDateString();
      const id = site.chat ? `web:${site.name}:${site.chat}` : `web:${site.name}:${day}`;
      let p = parts.get(id);
      if (!p) parts.set(id, (p = emptyPart(id, site.name, `${site.name} (no project)`)));
      const tail = Math.min(TAIL_MAX_MS, Math.max(TAIL_MIN_MS, v.durMs || 0));
      p.ev.push(v.ms, v.ms + tail);
    }

    // Desktop AI apps from Screen Time
    const kc = path.join(home, 'Library', 'Application Support', 'Knowledge', 'knowledgeC.db');
    if (process.platform === 'darwin') {
      const rows = tryRead('Screen Time', kc, readScreenTime);
      for (const r of rows) {
        const name = APPS[r.app];
        if (!name) continue;
        const a = MAC_EPOCH_MS + r.a * 1000;
        const b = MAC_EPOCH_MS + r.b * 1000;
        if (!(b > a) || b - a > 12 * 3600 * 1000) continue;
        const id = `app:${name}:${new Date(a).toDateString()}`;
        let p = parts.get(id);
        if (!p) parts.set(id, (p = emptyPart(id, name, `${name} (no project)`)));
        for (let t = a; t < b; t += APP_STEP_MS) p.ev.push(t);
        p.ev.push(b);
      }
    }
    for (const p of parts.values()) p.ev.sort((x, y) => x - y);
    return { parts: [...parts.values()], sources, blocked };
  } finally {
    try {
      fs.rmSync(tmp, { recursive: true, force: true });
    } catch {}
  }
}
