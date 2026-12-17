import { estimateUsageCost } from './pricing.js';

const NOISE_RE = /^\s*(<[a-z_-]+[\s>]|\[Request interrupted|Caveat: |This session is being continued|The following is the \w+ agent history|Base directory for this skill|# \w+ skill|<command-|Stop hook feedback|\{")/i;
const isSystemNoise = (t, len) => !t || NOISE_RE.test(t) || /^\s*(\[Image: original|Another Claude session sent a message|\[Subagent hand-back\])/.test(t) || (/^\s*(# |You are )/.test(t) && (len || t.length) > 600) || /<\/?(task-notification|system-reminder|tool-use-id|command-name|local-command)/.test(t);

// "cd ~/x && FOO=1 git status -s" -> "git status"; plain tools -> just the program name
const SUBCMD_TOOLS = new Set(['git', 'npm', 'npx', 'gh', 'pnpm', 'yarn', 'docker', 'cargo', 'bun', 'brew', 'go', 'pip', 'pip3', 'uv']);
function baseCommand(cmd) {
  let c = String(cmd).trim();
  for (let i = 0; i < 4; i++) {
    const n = c.replace(/^cd\s+("[^"]*"|'[^']*'|\S+)\s*(&&|;)\s*/, '').replace(/^([A-Z_][A-Z0-9_]*=("[^"]*"|\S*)\s+)+/, '');
    if (n === c) break; c = n;
  }
  const parts = c.split(/\s+/).filter(Boolean);
  if (!parts.length || /^(cd|[A-Z_]+=)/.test(parts[0])) return null;
  const prog = parts[0].split('/').pop();
  if (SUBCMD_TOOLS.has(prog) && parts[1] && /^[a-z][\w:-]*$/.test(parts[1])) return `${prog} ${parts[1]}`;
  return prog;
}

const STOP_WORDS = new Set([
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with',
  'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her',
  'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up',
  'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time',
  'no', 'just', 'him', 'know', 'take', 'into', 'year', 'your', 'good', 'some', 'could', 'them',
  'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also',
  'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even', 'new',
  'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'is', 'are', 'was', 'were',
  'been', 'being', 'has', 'had', 'did', 'does', 'doing', 'am', 'im', "i'm", 'dont', "don't",
  'cant', "can't", 'it\'s', 'thats', "that's", 'youre', "you're", 'here', 'should', 'need',
  'file', 'code', 'please', 'thanks', 'thank', 'okay', 'ok', 'yes', 'yeah', 'still', 'more',
  'right', 'let', 'using', 'used', 'very', 'much', 'too', 'really', 'thing', 'things', 'something',
]);

const POLITE_RE = /\b(please|pls|plz|thanks|thank you|thx|sorry|appreciate|kindly)\b/gi;
const CRASHOUT_RE = /\b(fuck|fucking|shit|bullshit|wtf|bro|stop|undo|idiot|stupid|broken|trash|hell|damn|crap)\b/gi;
const AGENT_OPENERS = [
  { label: "You're absolutely right!", re: /you'?re absolutely right/i },
  { label: 'Good catch!', re: /good catch/i },
  { label: 'I apologize', re: /i apologize|my apologies|sorry about that/i },
  { label: 'Let me check...', re: /let me (check|look|inspect|read)/i },
  { label: 'Done! Here is what changed', re: /^(done|updated|fixed|created|added)\b/i },
  { label: 'Great question!', re: /great (question|idea|point)/i },
  { label: 'Sure! / Of course!', re: /^(sure|of course|certainly|absolutely)\b/i },
];

function sumModelTokens(m) {
  return (m.inputTokens || 0) + (m.outputTokens || 0) + (m.cacheReadTokens || 0) + (m.cacheWriteTokens || 0);
}

function cleanFirstSentence(text) {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  const match = cleaned.match(/^(.{8,180}?[.!?])(?:\s|$)/);
  if (match) return match[1];
  return cleaned.slice(0, 140) + (cleaned.length > 140 ? '…' : '');
}

function formatHourLabel(h) {
  const hr = ((h % 24) + 24) % 24;
  if (hr === 0) return '12:00 AM';
  if (hr < 12) return `${hr}:00 AM`;
  if (hr === 12) return '12:00 PM';
  return `${hr - 12}:00 PM`;
}

function dateKey(ms) {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function monthKey(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// Active time: consecutive logged events (prompts, replies, tool calls, tool results) no more than
// this far apart count as active; a longer gap is idle and counts as zero.
export const ACTIVE_GAP_CAP_MS = 10 * 60 * 1000;

// Sorted event timestamps -> [start, end] intervals of active time
function activeIntervals(events) {
  const out = [];
  let a = null;
  let b = null;
  for (const t of events) {
    if (!t) continue;
    if (a === null) {
      a = b = t;
    } else if (t - b <= ACTIVE_GAP_CAP_MS) {
      if (t > b) b = t;
    } else {
      if (b > a) out.push([a, b]);
      a = b = t;
    }
  }
  if (a !== null && b > a) out.push([a, b]);
  return out;
}

// Union of intervals, so parallel sessions / subagents are not counted twice
function unionIntervals(list) {
  const sorted = [...list].sort((x, y) => x[0] - y[0]);
  const out = [];
  for (const [a, b] of sorted) {
    const last = out[out.length - 1];
    if (last && a <= last[1]) {
      if (b > last[1]) last[1] = b;
    } else {
      out.push([a, b]);
    }
  }
  return out;
}

const intervalsMs = (list) => list.reduce((acc, [a, b]) => acc + (b - a), 0);

// Split [a, b] at local-time hour boundaries: cb(sliceStartMs, sliceMs)
function forEachHourSlice(a, b, cb) {
  let t = a;
  while (t < b) {
    const d = new Date(t);
    const next = new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours() + 1).getTime();
    const end = Math.min(b, next > t ? next : t + 3_600_000);
    cb(t, end - t);
    t = end;
  }
}

export function buildWrappedData(scanResult) {
  const { sessions, scanMs, cacheHits, parsedFresh, browserSources = [], blockedSources = [] } = scanResult;
  const sorted = [...sessions].sort((a, b) => a.startedAt - b.startedAt);

  let totalInput = 0;
  let totalOutput = 0;
  let totalCacheRead = 0;
  let totalCacheWrite = 0;
  let totalThinking = 0;
  let totalCost = 0;
  let totalCacheSavings = 0;
  let totalUserWords = 0;
  let totalAsstWords = 0;
  let totalPrompts = 0;
  let totalToolCalls = 0;
  let totalFailedToolCalls = 0;
  let totalSubagents = 0;
  let totalSecretPastes = 0;
  let totalSpinnerMs = 0;

  const harnessStats = {};
  const modelStats = {};
  const projectStats = {};
  const monthHarness = {}; // 'YYYY-MM' -> { harness: tokens }
  const dayStats = {}; // 'YYYY-MM-DD' (local) -> { date, hours, tokens, prompts }
  const hourBuckets = Array.from({ length: 24 }, () => ({ hours: 0, tokens: 0, prompts: 0 }));
  const dayOfWeekHour = Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => 0));
  const dayBucket = (ms) => {
    const dk = dateKey(ms);
    if (!dayStats[dk]) dayStats[dk] = { date: dk, hours: 0, tokens: 0, prompts: 0 };
    return dayStats[dk];
  };
  // Active intervals, kept per scope and unioned at the end
  const allIntervals = [];
  const harnessIntervals = {};
  const projectIntervals = {};
  // Per model, over human-prompted chats where it was the main model: how many wrote no files
  const chatRoles = {}; // model -> { chats, planChats, planPrompts, prompts }
  const wordCounts = {};
  const fileCounts = {};
  const fileProjects = {};
  const harnessMonths = {}; // harness -> months with at least one prompt (some old months have prompts but no token logs) // file name -> { project: edits }, so "index.html" can say which index.html
  const cmdCounts = {};
  const siteCounts = {};
  const openerCounts = {};
  for (const op of AGENT_OPENERS) openerCounts[op.label] = 0;

  let githubPushes = 0;
  let githubMerges = 0;
  let politeCount = 0;
  let crashoutCount = 0;
  let allCapsCount = 0;
  let peakCrashout = null;

  let firstPrompt = null;
  let firstPromptTs = Infinity;
  let shortestPrompt = null;
  let longestPrompt = null;
  let biggestChat = null;
  let longestSession = null;
  let worstDoomLoop = null;

  // For same-minute two-timing detection
  const promptTimeline = [];
  // For Omni-Search (compact index of recent/key messages)
  const searchItems = [];

  for (const s of sorted) {
    const h = s.harness;
    if (!harnessStats[h]) {
      harnessStats[h] = {
        harness: h,
        sessions: 0,
        tokens: 0,
        hours: 0,
        prompts: 0,
        cost: 0,
        thinkingTokens: 0,
        codeWrites: 0,
        firstSeen: s.startedAt,
      };
    }
    harnessStats[h].sessions++;
    if (s.startedAt < harnessStats[h].firstSeen) harnessStats[h].firstSeen = s.startedAt;
    const proj = s.project || 'unknown';

    // Active session time: sum of gaps <= ACTIVE_GAP_CAP_MS between consecutive logged events
    // (not the wall-clock span from first to last message)
    const eventTs = Array.isArray(s.events) && s.events.length
      ? s.events
      : [...s.userMsgs.map((m) => m.ts), ...s.asstMsgs.map((m) => m.ts)].filter(Boolean).sort((a, b) => a - b);
    const intervals = activeIntervals(eventTs);
    const activeMs = intervalsMs(intervals);
    const activeHours = activeMs / 3_600_000;
    for (const iv of intervals) {
      allIntervals.push(iv);
      (harnessIntervals[h] ||= []).push(iv);
      (projectIntervals[proj] ||= []).push(iv);
    }
    // Every day with any logged event counts as an active day
    for (const t of eventTs) dayBucket(t);

    // Real prompts only (harness-injected text excluded), bucketed by their own timestamp
    const prompts = s.userMsgs.filter((m) => !isSystemNoise(m.text, m.fullLen));
    for (const m of prompts) {
      const t = m.ts || s.startedAt;
      dayBucket(t).prompts++;
      hourBuckets[new Date(t).getHours()].prompts++;
    }

    // Spinner tax: user prompt -> next assistant reply (capped at 5 min)
    let uIdx = 0;
    let aIdx = 0;
    while (uIdx < s.userMsgs.length && aIdx < s.asstMsgs.length) {
      const ut = s.userMsgs[uIdx].ts;
      const at = s.asstMsgs[aIdx].ts;
      if (at >= ut) {
        const dt = at - ut;
        if (dt > 200 && dt < 5 * 60 * 1000) totalSpinnerMs += dt;
        uIdx++;
        aIdx++;
      } else {
        aIdx++;
      }
    }

    // Tokens per API call, bucketed by the call's own timestamp (day, hour, month)
    const modelFirstTs = {};
    if (Array.isArray(s.usage)) {
      for (const [ts, mName, inp, out, cr, cw] of s.usage) {
        const t = ts || s.startedAt;
        const tok = (inp || 0) + (out || 0) + (cr || 0) + (cw || 0);
        dayBucket(t).tokens += tok;
        hourBuckets[new Date(t).getHours()].tokens += tok;
        const mk = monthKey(t);
        if (!monthHarness[mk]) monthHarness[mk] = {};
        monthHarness[mk][h] = (monthHarness[mk][h] || 0) + tok;
        if (!(mName in modelFirstTs) || t < modelFirstTs[mName]) modelFirstTs[mName] = t;
      }
    }

    // Tokens & cost per session
    let sessTokens = 0;
    let sessCost = 0;
    for (const [mName, u] of Object.entries(s.models || {})) {
      const tok = sumModelTokens(u);
      const { cost, cacheSavings } = estimateUsageCost(mName, u);
      sessTokens += tok;
      sessCost += cost;

      totalInput += u.inputTokens || 0;
      totalOutput += u.outputTokens || 0;
      totalCacheRead += u.cacheReadTokens || 0;
      totalCacheWrite += u.cacheWriteTokens || 0;
      totalThinking += u.thinkingTokens || 0;
      totalCost += cost;
      totalCacheSavings += cacheSavings;

      const mFirst = modelFirstTs[mName] || s.startedAt;
      if (!modelStats[mName]) {
        modelStats[mName] = {
          model: mName,
          tokens: 0,
          outputTokens: 0,
          thinkingTokens: 0,
          codeWrites: 0,
          cost: 0,
          sessions: 0,
          firstSeen: mFirst,
          harness: h,
        };
      }
      modelStats[mName].tokens += tok;
      modelStats[mName].outputTokens += u.outputTokens || 0;
      modelStats[mName].thinkingTokens += u.thinkingTokens || 0;
      modelStats[mName].codeWrites += (s.codeWrites && s.codeWrites[mName]) || 0;
      modelStats[mName].cost += cost;
      modelStats[mName].sessions++;
      if (mFirst < modelStats[mName].firstSeen) modelStats[mName].firstSeen = mFirst;

      harnessStats[h].thinkingTokens += u.thinkingTokens || 0;
      harnessStats[h].codeWrites += (s.codeWrites && s.codeWrites[mName]) || 0;
    }

    harnessStats[h].tokens += sessTokens;
    harnessStats[h].cost += sessCost;
    harnessStats[h].prompts += prompts.length;

    // Which model answered each prompt (the next API call after it), and did the chat write files?
    if (prompts.length && Array.isArray(s.usage) && s.usage.length) {
      const calls = s.usage.filter((u) => u[1] && u[1] !== '<synthetic>');
      const answered = {};
      let j = 0;
      for (const m of prompts) {
        while (j < calls.length && calls[j][0] < m.ts) j++;
        const model = (calls[j] || calls[calls.length - 1] || [])[1];
        if (model) answered[model] = (answered[model] || 0) + 1;
      }
      const main = Object.entries(answered).sort((a, b) => b[1] - a[1])[0]?.[0];
      if (main) {
        const writes = Object.values(s.codeWrites || {}).reduce((a, b) => a + b, 0);
        const r = (chatRoles[main] ||= { chats: 0, planChats: 0, planPrompts: 0 });
        r.chats++;
        if (writes === 0) {
          r.planChats++;
          r.planPrompts += prompts.length;
        }
      }
    }

    // Project stats
    if (!projectStats[proj]) {
      projectStats[proj] = {
        project: proj,
        tokens: 0,
        cost: 0,
        sessions: 0,
        prompts: 0,
        hours: 0,
        firstSeen: s.startedAt,
        lastSeen: s.endedAt,
      };
    }
    projectStats[proj].tokens += sessTokens;
    projectStats[proj].cost += sessCost;
    projectStats[proj].sessions++;
    projectStats[proj].prompts += prompts.length;
    if (s.startedAt < projectStats[proj].firstSeen) projectStats[proj].firstSeen = s.startedAt;
    if (s.endedAt > projectStats[proj].lastSeen) projectStats[proj].lastSeen = s.endedAt;

    // Session-level picks are labelled with the session's start date
    const dk = dateKey(s.startedAt);

    // Biggest chat & longest session
    if (!biggestChat || sessTokens > biggestChat.tokens) {
      biggestChat = {
        id: s.id,
        harness: h,
        project: proj,
        tokens: sessTokens,
        cost: sessCost,
        prompts: prompts.length,
        date: dk,
        endDate: dateKey(s.endedAt),
      };
    }
    if (!longestSession || activeHours > longestSession.hours) {
      longestSession = {
        id: s.id,
        harness: h,
        project: proj,
        hours: Number(activeHours.toFixed(2)),
        minutes: Math.round(activeMs / 60000),
        turns: prompts.length,
        tokens: sessTokens,
        date: dk,
        endDate: dateKey(s.endedAt),
      };
    }

    // Worst doom loop (most user turns + failed tool calls in a single session)
    const frictionScore = prompts.length + (s.failedToolCalls || 0) * 2;
    if (!worstDoomLoop || frictionScore > worstDoomLoop.score) {
      const topFile = Object.entries(s.editedFiles || {}).sort((a, b) => b[1] - a[1])[0];
      worstDoomLoop = {
        score: frictionScore,
        turns: prompts.length,
        failedTools: s.failedToolCalls || 0,
        project: proj,
        harness: h,
        file: topFile ? topFile[0] : null,
        cost: sessCost,
        date: dk,
      };
    }

    // Tool, file, command, site tallies
    totalToolCalls += s.toolCalls || 0;
    totalFailedToolCalls += s.failedToolCalls || 0;
    totalSubagents += s.subagents || 0;
    totalSecretPastes += s.secretPastes || 0;

    for (const [f, c] of Object.entries(s.editedFiles || {})) {
      fileCounts[f] = (fileCounts[f] || 0) + c;
      const fp = (fileProjects[f] ||= {});
      fp[proj] = (fp[proj] || 0) + c;
    }
    for (const [cmd, c] of Object.entries(s.commands || {})) {
      const baseCmd = baseCommand(cmd);
      if (baseCmd) cmdCounts[baseCmd] = (cmdCounts[baseCmd] || 0) + c;
      if (/\bgit\s+push\b/i.test(cmd)) githubPushes += c;
      if (/\bgit\s+merge\b|\bgh\s+pr\s+merge\b/i.test(cmd)) githubMerges += c;
    }
    for (const [site, c] of Object.entries(s.sites || {})) {
      siteCounts[site] = (siteCounts[site] || 0) + c;
    }

    // User messages analysis
    for (const m of s.userMsgs) {
      // Skip text the harness injected (tool notifications, reviewer transcripts, resumes)
      if (isSystemNoise(m.text, m.fullLen)) continue;
      totalPrompts++;
      totalUserWords += m.words || 0;
      ((harnessMonths[h] ||= new Set())).add(monthKey(m.ts || s.startedAt));
      promptTimeline.push({ ts: m.ts, harness: h });

      if (searchItems.length < 8000 && m.text.length >= 4) {
        searchItems.push({
          h,
          p: proj,
          d: dateKey(m.ts || s.startedAt),
          t: m.text.slice(0, 280),
          s: s.id,
          ts: m.ts || s.startedAt,
        });
      }

      // Earliest prompt by its own timestamp (not by session order)
      if (m.text.length >= 3 && (!firstPrompt || (m.ts || s.startedAt) < firstPromptTs)) {
        firstPromptTs = m.ts || s.startedAt;
        firstPrompt = {
          sentence: cleanFirstSentence(m.text),
          date: dateKey(firstPromptTs),
          harness: h,
          project: proj,
        };
      }

      const trimmed = m.text.trim();
      if (trimmed.length >= 1 && (!shortestPrompt || trimmed.length < shortestPrompt.text.length)) {
        shortestPrompt = { text: trimmed, harness: h, date: dateKey(m.ts || s.startedAt) };
      }
      if (!longestPrompt || (m.fullLen || trimmed.length) > longestPrompt.length) {
        longestPrompt = {
          preview: trimmed.slice(0, 180) + (trimmed.length > 180 ? '…' : ''),
          length: m.fullLen || trimmed.length,
          words: m.words || 0,
          harness: h,
          date: dateKey(m.ts || s.startedAt),
        };
      }

      // Words
      const tokens = trimmed.replace(/(https?:\/\/|~?\/)[^\s]+/g, ' ').replace(/\[Image[^\]]*\]/gi, ' ').toLowerCase().match(/[a-z][a-z'-]{2,}/g) || [];
      for (const w of tokens) {
        if (STOP_WORDS.has(w) || w.length > 22) continue;
        wordCounts[w] = (wordCounts[w] || 0) + 1;
      }

      // Politeness vs crashout
      const pHits = (trimmed.match(POLITE_RE) || []).length;
      const cHits = (trimmed.match(CRASHOUT_RE) || []).length;
      const isAllCaps = trimmed.length >= 8 && trimmed === trimmed.toUpperCase() && /[A-Z]{4}/.test(trimmed);
      politeCount += pHits;
      crashoutCount += cHits + (isAllCaps ? 1 : 0);
      if (isAllCaps) allCapsCount++;

      const msgRage = cHits * 2 + (isAllCaps ? 2 : 0);
      if (msgRage > 0 && (!peakCrashout || msgRage > peakCrashout.score)) {
        peakCrashout = {
          score: msgRage,
          snippet: trimmed.slice(0, 100),
          date: dateKey(m.ts || s.startedAt),
          time: new Date(m.ts || s.startedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
          harness: h,
        };
      }
    }

    // Assistant messages analysis
    for (const a of s.asstMsgs) {
      totalAsstWords += a.words || 0;
      for (const op of AGENT_OPENERS) {
        if (op.re.test(a.head)) openerCounts[op.label]++;
      }
    }
  }

  // Same-minute two-timing (switched harness within 90 seconds)
  promptTimeline.sort((a, b) => a.ts - b.ts);
  let twoTimingCount = 0;
  for (let i = 1; i < promptTimeline.length; i++) {
    const prev = promptTimeline[i - 1];
    const curr = promptTimeline[i];
    if (prev.harness !== curr.harness && curr.ts - prev.ts > 0 && curr.ts - prev.ts <= 90_000) {
      twoTimingCount++;
    }
  }

  // Active hours: union of every session's active intervals, so time with several sessions or
  // subagents running at once is counted once. Split by local day / hour / weekday.
  const activeUnion = unionIntervals(allIntervals);
  for (const [a, b] of activeUnion) {
    forEachHourSlice(a, b, (t, ms) => {
      const hrs = ms / 3_600_000;
      const d = new Date(t);
      const hr = d.getHours();
      dayBucket(t).hours += hrs;
      hourBuckets[hr].hours += hrs;
      dayOfWeekHour[(d.getDay() + 6) % 7][hr] += hrs; // Mon=0 .. Sun=6
    });
  }
  for (const [h, list] of Object.entries(harnessIntervals)) harnessStats[h].hours = intervalsMs(unionIntervals(list)) / 3_600_000;
  for (const [p, list] of Object.entries(projectIntervals)) if (projectStats[p]) projectStats[p].hours = intervalsMs(unionIntervals(list)) / 3_600_000;

  // Totals & derived ratios
  const totalTokens = totalInput + totalOutput + totalCacheRead + totalCacheWrite;
  const totalWords = totalUserWords + totalAsstWords;
  const totalHours = intervalsMs(activeUnion) / 3_600_000;
  const harryPotterBooks = totalWords / 154_881; // avg HP book (~155k words)
  const harryPotterSeries = totalWords / 1_084_170; // all 7 books
  const wordsPerMillionTokens = totalTokens > 0 ? Math.round((totalWords / totalTokens) * 1_000_000) : 0;

  // Ranked lists
  const harnessesRanked = Object.values(harnessStats).sort((a, b) => b.tokens - a.tokens);
  const modelsRanked = Object.values(modelStats).sort((a, b) => b.tokens - a.tokens);
  // Chats not opened in any folder ("Claude app (no project)", "Antigravity (no project)") aren't projects
  const isRealProject = (n) => n && n !== 'unknown' && n !== 'home' && !/\(no project\)$/.test(n);
  const projectsRanked = Object.values(projectStats).filter((p) => isRealProject(p.project)).sort((a, b) => b.tokens - a.tokens);
  const noProject = Object.values(projectStats).filter((p) => !isRealProject(p.project)).sort((a, b) => b.tokens - a.tokens);

  const mostUsedAgent = harnessesRanked[0] || { harness: 'Claude Code', tokens: 0, hours: 0, sessions: 0 };
  const mostUsedModel = modelsRanked[0] || { model: 'claude-opus-5-5', tokens: 0, cost: 0 };
  const coderOfYear = [...modelsRanked].sort((a, b) => (b.codeWrites + b.outputTokens / 50000) - (a.codeWrites + a.outputTokens / 50000))[0] || mostUsedModel;
  // Brainstormer: the model whose chats most often end without a single file edit (planning /
  // brainstorm chats), as a share of the human-prompted chats it answered. Needs >= 3 chats so a
  // single chat can't win; ties go to more planning chats, then more planning prompts.
  const BRAINSTORM_MIN_CHATS = 3;
  const roleRank = Object.entries(chatRoles)
    .filter(([m, r]) => modelStats[m] && r.planChats > 0)
    .sort(([, a], [, b]) => b.planChats / b.chats - a.planChats / a.chats || b.planChats - a.planChats || b.planPrompts - a.planPrompts);
  const brainstormPick = roleRank.find(([, r]) => r.chats >= BRAINSTORM_MIN_CHATS) || roleRank[0];
  const brainstormerOfYear = brainstormPick
    ? { ...modelStats[brainstormPick[0]], why: `${brainstormPick[1].planChats} of ${brainstormPick[1].chats} chats were planning-only (0 file edits)` }
    : { ...mostUsedModel, why: 'no planning-only chats found' };

  // Top 3 models by files written/edited
  const topCoders = modelsRanked
    .filter((m) => m.codeWrites > 0)
    .sort((a, b) => b.codeWrites - a.codeWrites)
    .slice(0, 3)
    .map((m) => ({ model: m.model, harness: m.harness, codeWrites: m.codeWrites, tokens: m.tokens }));

  // Streaks & biggest day
  const activeDates = Object.keys(dayStats).sort();
  let longestStreak = activeDates.length > 0 ? 1 : 0;
  let curStreak = longestStreak;
  let streakStart = activeDates[0] || null, streakEnd = activeDates[0] || null, curStart = streakStart;
  for (let i = 1; i < activeDates.length; i++) {
    const prev = Date.parse(activeDates[i - 1]);
    const curr = Date.parse(activeDates[i]);
    if (Math.round((curr - prev) / 86_400_000) === 1) {
      curStreak++;
      if (curStreak > longestStreak) { longestStreak = curStreak; streakStart = curStart; streakEnd = activeDates[i]; }
    } else {
      curStreak = 1;
      curStart = activeDates[i];
    }
  }
  // One entry per local calendar day with any activity (for the month calendar)
  const days = activeDates.map((dk) => ({
    date: dk,
    hours: Number(dayStats[dk].hours.toFixed(2)),
    tokens: dayStats[dk].tokens,
    prompts: dayStats[dk].prompts,
  }));
  const biggestDay = [...days].sort((a, b) => b.tokens - a.tokens)[0] || {
    date: dateKey(Date.now()),
    hours: 0,
    tokens: 0,
    prompts: 0,
  };

  // Peak hour & Vampire index (00:00 - 04:00)
  let peakHourIdx = 0;
  for (let h = 1; h < 24; h++) {
    if (hourBuckets[h].prompts + hourBuckets[h].hours * 10 > hourBuckets[peakHourIdx].prompts + hourBuckets[peakHourIdx].hours * 10) {
      peakHourIdx = h;
    }
  }
  const vampireTokens = hourBuckets[0].tokens + hourBuckets[1].tokens + hourBuckets[2].tokens + hourBuckets[3].tokens;
  const vampirePct = totalTokens > 0 ? Math.round((vampireTokens / totalTokens) * 100) : 0;

  // Polite meter (0-100%)
  const politeBase = politeCount + crashoutCount === 0 ? 68 : Math.round((politeCount / (politeCount + crashoutCount * 1.4)) * 100);
  const politeScore = Math.max(4, Math.min(99, politeBase));
  const politeTier =
    politeScore >= 85 ? 'Saint' :
    politeScore >= 65 ? 'Respectful' :
    politeScore >= 45 ? 'Passive-Aggressive' :
    politeScore >= 25 ? 'Crashout' :
    "AI's #1 Target";

  // Relationship status
  const topHarnessShare = totalTokens > 0 ? mostUsedAgent.tokens / totalTokens : 1;
  const relationshipStatus =
    twoTimingCount >= 5 ? 'Serial Two-Timer' :
    topHarnessShare >= 0.85 && politeScore < 50 ? 'Toxic Situationship' :
    topHarnessShare >= 0.85 ? 'Loyal Monogamist' :
    'Polite Ghoster';

  // Side-project graveyard (projects touched <= 3 days & idle > 7 days)
  const now = Date.now();
  const graveyard = projectsRanked
    .filter((p) => {
      const spanDays = (p.lastSeen - p.firstSeen) / 86_400_000;
      const idleDays = (now - p.lastSeen) / 86_400_000;
      return spanDays <= 3.5 && idleDays >= 5 && p.prompts >= 2;
    })
    .slice(0, 6)
    .map((p) => ({
      project: p.project,
      life: `${dateKey(p.firstSeen).slice(5)} – ${dateKey(p.lastSeen).slice(5)}`,
      prompts: p.prompts,
      tokens: p.tokens,
    }));

  // Monthly sprint series (sorted YYYY-MM)
  const monthlySprint = Object.keys(monthHarness)
    .sort()
    .slice(-12)
    .map((m) => ({ month: m, harnesses: monthHarness[m] }));

  // Developer age & eras
  const devAge = Math.max(18, Math.min(58, Math.round(28 - harnessesRanked.length * 2 + (githubPushes > 20 ? 6 : 0) - (vampirePct > 20 ? 4 : 0))));
  const topProjName = projectsRanked[0]?.project || 'localhost';
  const yearAsABook =
    vampirePct >= 20
      ? `3AM Refactoring: The ${topProjName} Chronicles`
      : politeScore < 50
      ? `"Just Fix It": 100 Ways to Yell at ${mostUsedAgent.harness}`
      : `The Dev Who Promised "Just One More Feature"`;

  // Cooked Meter (0-100%)
  const cookedRaw = Math.min(
    100,
    Math.round(
      Math.min(35, (totalTokens / 150_000_000) * 35) +
      Math.min(25, (totalCost / 800) * 25) +
      Math.min(20, (totalHours / 120) * 20) +
      Math.min(10, (harnessesRanked.length / 3) * 10) +
      Math.min(10, (vampirePct / 30) * 10)
    )
  );
  const cookedScore = Math.max(12, cookedRaw);
  const cookedTier =
    cookedScore <= 20 ? 'Raw' :
    cookedScore <= 45 ? 'Medium Rare' :
    cookedScore <= 70 ? 'Well Done' :
    cookedScore <= 90 ? 'Deep Fried' :
    'Burnt to Charcoal';

  // Trading cards (top 4 models/agents with 1-1000 Power Score)
  const maxModTok = modelsRanked[0]?.tokens || 1;
  // Every card gets its own tagline: first pick by trait, then the next unused one
  const usedMoves = new Set();
  const spareMoves = ['Deep Reasoning', 'Quick-Fire Edits', 'Second Opinions', 'Side Quests', 'Fast Iteration'];
  const tradingCards = modelsRanked.slice(0, 4).map((m, idx) => {
    let move = idx === 0 ? 'Heavy Lifting & 2AM Saves' : m.thinkingTokens > 0 ? 'Deep Reasoning' : 'Fast Iteration';
    if (usedMoves.has(move)) move = spareMoves.find(x => !usedMoves.has(x)) || move;
    usedMoves.add(move);
    return {
      rank: idx + 1,
      name: m.model,
      harness: m.harness,
      powerScore: Math.max(180, Math.min(999, Math.round((m.tokens / maxModTok) * 950 + 49))),
      tokens: m.tokens,
      cost: m.cost,
      firstSeen: dateKey(m.firstSeen),
      signatureMove: move,
    };
  });

  // Subscription ROI: $20 a month (the cheapest paid plan) for each paid app, only in the months
  // you actually used it. Antigravity, OpenCode and Gemini CLI have free tiers, so they count as $0.
  const FREE_HARNESSES = new Set(['Antigravity', 'OpenCode', 'Gemini CLI']);
  const paidMonths = {};
  for (const m of monthlySprint) for (const h of Object.keys(m.harnesses || {})) (harnessMonths[h] ||= new Set()).add(m.month);
  for (const [h, months] of Object.entries(harnessMonths)) if (!FREE_HARNESSES.has(h)) paidMonths[h] = Math.min(12, months.size);
  const subPaidMonths = Object.values(paidMonths).reduce((a, b) => a + b, 0);
  const estSubPaid = Math.max(20, subPaidMonths * 20);
  const subRoi = estSubPaid > 0 ? Number((totalCost / estSubPaid).toFixed(1)) : 1;

  // Top lists
  const topWords = Object.entries(wordCounts).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([word, count]) => ({ word, count }));
  // Ranked per project, so two different index.html files are two entries, each saying where it lives
  const topFiles = Object.entries(fileProjects)
    .flatMap(([file, byProj]) => Object.entries(byProj).map(([project, count]) => ({ file, project, count })))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);
  searchItems.sort((a, b) => a.ts - b.ts);

  // Languages: every edited file's extension, weighted by how often it was edited
  const LANG = {
    ts: 'TypeScript', tsx: 'TypeScript', mts: 'TypeScript', cts: 'TypeScript', js: 'JavaScript', jsx: 'JavaScript', mjs: 'JavaScript', cjs: 'JavaScript',
    py: 'Python', ipynb: 'Python', html: 'HTML', htm: 'HTML', css: 'CSS', scss: 'CSS', sass: 'CSS', less: 'CSS', md: 'Markdown', mdx: 'Markdown',
    json: 'JSON', jsonc: 'JSON', yml: 'YAML', yaml: 'YAML', toml: 'TOML', rs: 'Rust', go: 'Go', swift: 'Swift', java: 'Java', kt: 'Kotlin', kts: 'Kotlin',
    rb: 'Ruby', php: 'PHP', c: 'C', h: 'C', cpp: 'C++', cc: 'C++', cxx: 'C++', hpp: 'C++', cs: 'C#', sh: 'Shell', bash: 'Shell', zsh: 'Shell',
    lua: 'Lua', luau: 'Luau', sql: 'SQL', vue: 'Vue', svelte: 'Svelte', astro: 'Astro', dart: 'Dart', gd: 'GDScript', zig: 'Zig', ex: 'Elixir', exs: 'Elixir',
    scala: 'Scala', r: 'R', m: 'Objective-C', mm: 'Objective-C', glsl: 'GLSL', wgsl: 'WGSL', hlsl: 'HLSL', xml: 'XML', svg: 'SVG',
  };
  const langCounts = {};
  for (const [f, c] of Object.entries(fileCounts)) {
    const ext = (f.match(/\.([a-z0-9]+)$/i) || [])[1]?.toLowerCase(), lang = ext && LANG[ext];
    if (lang) langCounts[lang] = (langCounts[lang] || 0) + c;
  }
  const langTotal = Object.values(langCounts).reduce((a, b) => a + b, 0) || 1;
  const languages = Object.entries(langCounts).sort((a, b) => b[1] - a[1]).slice(0, 6)
    .map(([lang, count]) => ({ lang, count, pct: Math.round((count / langTotal) * 1000) / 10 }));
  const topCommands = Object.entries(cmdCounts).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([command, count]) => ({ command, count }));
  const topSites = Object.entries(siteCounts).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([site, count]) => ({ site, count }));
  const topResponses = Object.entries(openerCounts)
    .filter(([, c]) => c > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([phrase, count]) => ({ phrase, count }));

  // Heatmap 7x24 matrix classified into exact README color buckets:
  // 'dark-green' (lots), 'light-green' (some), 'yellow' (barely any), 'red' (~1h), 'blank' (none)
  const allHourVals = dayOfWeekHour.flat().filter((v) => v > 0).sort((a, b) => a - b);
  const p75 = allHourVals[Math.floor(allHourVals.length * 0.75)] || 2;
  const p40 = allHourVals[Math.floor(allHourVals.length * 0.4)] || 0.8;
  const heatmapGrid = dayOfWeekHour.map((row) =>
    row.map((hrs) => {
      if (hrs <= 0.001) return { hrs: 0, level: 'blank' };
      if (hrs >= p75) return { hrs: Number(hrs.toFixed(2)), level: 'dark-green' };
      if (hrs >= p40) return { hrs: Number(hrs.toFixed(2)), level: 'light-green' };
      if (hrs >= 0.25) return { hrs: Number(hrs.toFixed(2)), level: 'yellow' };
      return { hrs: Number(hrs.toFixed(2)), level: 'red' };
    })
  );

  // Anonymous compact Friend Blend payload
  const blendPayload = {
    c: cookedScore,
    ct: cookedTier,
    t: Math.round(totalTokens / 1_000_000),
    usd: Math.round(totalCost),
    h: Math.round(totalHours),
    p: politeScore,
    a: mostUsedAgent.harness,
    m: mostUsedModel.model,
    v: vampirePct,
  };

  return {
    meta: {
      generatedAt: new Date().toISOString(),
      scanMs,
      cacheHits,
      parsedFresh,
      sessionCount: sorted.length,
      harnessCount: harnessesRanked.length,
      webSessions: sorted.filter((s) => s.web).length,
      browserSources,
      blockedSources,
    },
    totals: {
      tokens: totalTokens,
      inputTokens: totalInput,
      outputTokens: totalOutput,
      cacheReadTokens: totalCacheRead,
      cacheWriteTokens: totalCacheWrite,
      thinkingTokens: totalThinking,
      words: totalWords,
      userWords: totalUserWords,
      asstWords: totalAsstWords,
      prompts: totalPrompts,
      hours: Number(totalHours.toFixed(1)),
      spinnerHours: Number((totalSpinnerMs / 3_600_000).toFixed(1)),
      apiCostUsd: Number(totalCost.toFixed(2)),
      cacheSavingsUsd: Number(totalCacheSavings.toFixed(2)),
      estSubPaidUsd: estSubPaid,
      subPaidMonths: paidMonths,
      subscriptionRoi: subRoi,
      chipotleBowls: Math.max(1, Math.round(totalCost / 11)),
      harryPotterBooks: Number(harryPotterBooks.toFixed(1)),
      harryPotterSeries: Number(harryPotterSeries.toFixed(2)),
      wordsPerMillionTokens,
      toolCalls: totalToolCalls,
      failedToolCalls: totalFailedToolCalls,
      subagents: totalSubagents,
      secretPastes: totalSecretPastes,
      githubPushes,
      githubMerges,
    },
    firstPrompt: firstPrompt || { sentence: 'Start building something legendary.', date: dateKey(Date.now()), harness: mostUsedAgent.harness, project: topProjName },
    shortestPrompt: shortestPrompt || { text: 'fix', harness: mostUsedAgent.harness, date: dateKey(Date.now()) },
    longestPrompt: longestPrompt || { preview: 'Build the entire app...', length: 120, words: 22, harness: mostUsedAgent.harness, date: dateKey(Date.now()) },
    harnesses: harnessesRanked,
    models: modelsRanked,
    projects: projectsRanked.slice(0, 10),
    noProject,
    mostUsedAgent,
    mostUsedModel,
    coderOfYear,
    brainstormerOfYear,
    topCoders,
    top3Models: modelsRanked.slice(0, 3),
    biggestChat: biggestChat || { harness: mostUsedAgent.harness, project: topProjName, tokens: 0, cost: 0, prompts: 0, date: dateKey(Date.now()) },
    topProject: projectsRanked[0] || { project: topProjName, tokens: 0, cost: 0, sessions: 0, prompts: 0, hours: 0 },
    longestSession: longestSession || { harness: mostUsedAgent.harness, project: topProjName, hours: 0, minutes: 0, turns: 0, tokens: 0, date: dateKey(Date.now()) },
    longestStreakDays: longestStreak,
    longestStreak: { days: longestStreak, start: streakStart, end: streakEnd },
    biggestDay,
    days,
    peakHour: {
      hour: peakHourIdx,
      label: formatHourLabel(peakHourIdx),
      prompts: hourBuckets[peakHourIdx].prompts,
      hours: Number(hourBuckets[peakHourIdx].hours.toFixed(1)),
    },
    vampirePct,
    heatmapGrid,
    topWords,
    topResponses,
    absolutelyRightCount: openerCounts["You're absolutely right!"] || 0,
    topFiles,
    languages,
    topCommands,
    topSites,
    worstDoomLoop,
    politeMeter: {
      score: politeScore,
      tier: politeTier,
      politeCount,
      crashoutCount,
      allCapsCount,
      peakCrashout,
    },
    twoTimingCount,
    relationshipStatus,
    graveyard,
    monthlySprint,
    developerAge: devAge,
    codingEras: [
      { period: 'Early Year', title: 'Setup & Exploration Era' },
      { period: 'Mid Year', title: `${topProjName} Grind Era` },
      { period: 'Late Year', title: vampirePct >= 15 ? '3AM Vibe-Coding Era' : 'Multi-Agent Shipping Era' },
    ],
    yearAsABook,
    promptAura: {
      primary: politeScore >= 60 ? '#b2fef5' : '#d4148e',
      secondary: vampirePct >= 15 ? '#4e00f9' : '#d5f772',
      label: politeScore >= 60 ? 'Calm Neon Strategist' : 'High-Voltage Midnight Arsonist',
    },
    cookedMeter: {
      score: cookedScore,
      tier: cookedTier,
    },
    tradingCards,
    blendPayload,
    searchItems,
  };
}
