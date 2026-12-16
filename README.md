# 🍳 Cooked

**Spotify Wrapped, but for your AI coding agents.**

Cooked reads the chat logs your coding agents already keep on your computer, adds everything up, and shows you your year in a browser page running on `localhost`. No login, no account, and nothing leaves your machine.

> **Status:** concept. Nothing is built yet. This README describes what Cooked will do.

---

## How it works

1. Run one command.
2. Cooked looks through the local log folders of every agent you use.
3. It starts a small server on `localhost` and opens your browser.
4. You swipe through your Wrapped.

```bash
npx cooked
```

Everything stays local. Cooked only reads files, never changes them, and uploads nothing.

---

## Run it inside your agent

Most people pay for only one or two agents, so each agent gets its own command. Run it inside the agent you use and you get the Wrapped for that agent alone. Run `npx cooked` from a terminal to get all of them together.

| Agent | Command |
| --- | --- |
| Claude Code | `/cooked` |
| Codex | `/cooked` |
| Gemini CLI | `/cooked` |
| Antigravity | `/cooked` |
| OpenCode | `/cooked` |
| Cursor | `/cooked` |

---

## What you get

### 🏆 Your favorites
- **Most used agent**: the one you opened most.
- **Most used model**: the one that answered most of your prompts.
- **🎡 Model of the Year**: a spinning wheel that lands on the model you used most.
- **💻 Coder of the Year**: the model that wrote the most of your code.
- **🧠 Head Thinker**: the agent and model that did most of your thinking and brainstorming.

### ⏱️ Your time
- **Longest session**: your single longest chat with an agent.
- **First prompt of the year**: the first thing you typed to an agent this year.
- **Most active hours**: a heatmap of the year, one square per hour:

  | Color | Meaning |
  | --- | --- |
  | 🟩 Dark green | Lots of hours |
  | 🟢 Light green | Some hours |
  | 🟨 Yellow | Barely any |
  | 🟥 Red | About 1 hour |
  | ⬜ Blank | No activity |

### 💸 Your tokens
- **Total tokens used** across all agents.
- **What it would have cost on the API**: your usage priced as if you had paid per token with API keys.
- **Harry Potter meter**: your total words compared to the whole Harry Potter series (all 7 books, about 1.08 million words). Example: "You wrote 14 Harry Potters."
- **Words per million tokens**: how many words your 1 million tokens actually came to.

---

## Supported agents

| Agent | Where Cooked looks |
| --- | --- |
| Claude Code | `~/.claude/projects` |
| Codex | `~/.codex/sessions` |
| Antigravity | `~/.gemini/antigravity` |
| Gemini CLI | `~/.gemini` |
| OpenCode | `~/.local/share/opencode` |
| Cursor | Cursor's local app data |

If an agent isn't installed, Cooked skips it.

---

## Privacy

- Runs 100% on your computer.
- No login and no account.
- 0 bytes uploaded.
- Only reads your logs and never changes them.
