---
name: cooked
description: Run Cooked — a 100% local, ~2-second Spotify Wrapped for your AI coding agents (Claude Code, Codex, Antigravity, Gemini CLI, OpenCode, Cursor). Trigger when the user runs /cooked or asks for their coding agent wrapped / token stats.
---

# 🍳 Cooked (`/cooked`)

Run the fast local Cooked scanner and open the interactive Wrapped UI in the user's browser:

```bash
"{{NODE}}" "{{COOKED_ROOT}}/bin/cooked.js"
```

- To scope to a single agent only, pass `--agent claude`, `--agent codex`, `--agent antigravity`, `--agent gemini`, `--agent opencode`, or `--agent cursor`.
- Everything runs 100% locally in ~2 seconds (cached runs take <100ms) and uploads 0 bytes.
