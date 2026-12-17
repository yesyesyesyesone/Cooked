#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildWrappedData } from '../scanner/engine.js';
import { scanAllHarnesses } from '../scanner/scan.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const APP_DIR = path.join(ROOT, 'app');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

function installAllAgentSkills() {
  const skillSrc = path.join(ROOT, 'skills', 'cooked', 'SKILL.md');
  const content = fs.readFileSync(skillSrc, 'utf8').replaceAll('{{COOKED_ROOT}}', ROOT).replaceAll('{{NODE}}', process.execPath);
  const home = os.homedir();
  const targets = [
    { name: 'Claude Code', dest: path.join(home, '.claude', 'skills', 'cooked', 'SKILL.md') },
    { name: 'Codex', dest: path.join(home, '.codex', 'skills', 'cooked', 'SKILL.md') },
    { name: 'Antigravity', dest: path.join(home, '.gemini', 'antigravity', 'skills', 'cooked', 'SKILL.md') },
    { name: 'Gemini CLI & OpenCode', dest: path.join(home, '.agents', 'skills', 'cooked', 'SKILL.md') },
    { name: 'Cursor', dest: path.join(home, '.cursor', 'skills', 'cooked', 'SKILL.md') },
  ];

  console.log('\n🍳 Installing /cooked skill across your coding agents:\n');
  for (const t of targets) {
    try {
      fs.mkdirSync(path.dirname(t.dest), { recursive: true });
      fs.writeFileSync(t.dest, content, 'utf8');
      console.log(`  ✓ ${t.name} -> ${t.dest}`);
    } catch (err) {
      console.log(`  - ${t.name} skipped (${err.code || err.message})`);
    }
  }
  console.log('\nDone! Type /cooked inside any agent or run the Cooked command in your terminal again.\n');
}

function openBrowser(url) {
  const cmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'cmd' : 'xdg-open';
  const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
  try {
    spawn(cmd, args, { detached: true, stdio: 'ignore' }).unref();
  } catch {}
}

const args = process.argv.slice(2);
if (args[0] === 'install') {
  installAllAgentSkills();
  process.exit(0);
}

const scanOnly = args.includes('--scan-only');
const noOpen = args.includes('--no-open');
const noCache = args.includes('--no-cache');
const agentIdx = args.indexOf('--agent');
const harnessFilter = agentIdx >= 0 ? args[agentIdx + 1] : null;
const portIdx = args.indexOf('--port');
let port = portIdx >= 0 ? Number(args[portIdx + 1]) || 4387 : 4387;
const portFixed = portIdx >= 0;

const scanResult = await scanAllHarnesses({ harnessFilter, useCache: !noCache });
const wrapped = buildWrappedData(scanResult);

// Write app/data.json so even static dev servers (like .claude/serve.py on :4387) serve live data!
fs.writeFileSync(path.join(APP_DIR, 'data.json'), JSON.stringify(wrapped), 'utf8');

console.log(
  `🍳 Cooked scanned ${wrapped.meta.sessionCount} sessions across ${wrapped.meta.harnessCount} harness(es) in ${wrapped.meta.scanMs}ms (cache hits: ${wrapped.meta.cacheHits}, fresh: ${wrapped.meta.parsedFresh})`
);
console.log(
  `   Tokens: ${(wrapped.totals.tokens / 1e6).toFixed(1)}M | Est. API Cost: $${wrapped.totals.apiCostUsd} | Cooked: ${wrapped.cookedMeter.score}% (${wrapped.cookedMeter.tier})`
);
const webVisits = wrapped.meta.browserSources.reduce((a, x) => a + x.visits, 0);
console.log(`   Browsers & apps: ${wrapped.meta.webSessions} AI chats/app days from ${wrapped.meta.browserSources.length} browser profile(s), ${webVisits} history rows checked`);
if (wrapped.meta.blockedSources.length) {
  console.log(`   Locked by macOS: ${wrapped.meta.blockedSources.join(', ')}. To include them, give your terminal Full Disk Access`);
  console.log('   (System Settings > Privacy & Security > Full Disk Access), then run Cooked again.');
}

if (scanOnly) process.exit(0);

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url || '/', `http://127.0.0.1:${port}`);
  if (urlObj.pathname === '/api/cooked') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(wrapped));
    return;
  }

  let rel = decodeURIComponent(urlObj.pathname === '/' ? '/index.html' : urlObj.pathname);
  const fullPath = path.join(APP_DIR, rel);
  if (!fullPath.startsWith(APP_DIR) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(fullPath);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(fullPath).pipe(res);
});

// If the port is taken (another Cooked, a dev server), try the next few instead of crashing
server.on('error', err => {
  if (err.code === 'EADDRINUSE' && !portFixed && port < 4387 + 20) { port += 1; server.listen(port, '127.0.0.1'); return; }
  console.error(`Could not start Cooked on port ${port}: ${err.message}`);
  process.exit(1);
});

server.listen(port, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${port}/`;
  console.log(`🚀 Serving Cooked at ${url}`);
  // Open on the intro animation; it hands off to the slides (index.html) when it ends
  if (!noOpen) openBrowser(`${url}intro.html`);
});
