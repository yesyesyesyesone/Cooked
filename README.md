# 🍳 Cooked

**Spotify Wrapped, but for your AI coding agents.**

Cooked scans the local chat logs your coding agents already save on your computer, crunches your entire year, and pops open an interactive Wrapped experience on `localhost`. Zero login, zero accounts, zero cloud uploads—everything stays 100% on your machine.

> **Status:** Concept & spec. UI and backend coming soon—this README lays out the full feature set and slide rotation.

---

## How It Works

1. Run **one command** in your terminal (or inside a single agent).
2. Cooked scans the local log folders already on your computer.
3. It spins up a tiny local server on `localhost` and automatically pops open your browser (Safari, Chrome, Arc, etc.).
4. Swipe left/right through your Wrapped.

```bash
npx cooked
```

### Run Individually Inside Any Agent
Most people don't pay for every subscription, so each agent gets its own slash command. Run `/cooked` inside one agent to see your Wrapped for **that agent alone**, or run `npx cooked` in your terminal to combine **all** of your agents together.

| Agent / Harness | In-Agent Command | Local Logs Scanned |
| --- | --- | --- |
| **Claude Code** | `/cooked` | `~/.claude/projects` |
| **Codex** | `/cooked` | `~/.codex/sessions` |
| **Antigravity** | `/cooked` | `~/.gemini/antigravity` |
| **Gemini CLI** | `/cooked` | `~/.gemini` |
| **OpenCode** | `/cooked` | `~/.local/share/opencode` |
| **Cursor** | `/cooked` | Cursor local workspace storage |

*(If an agent isn't installed on your machine, Cooked automatically skips it.)*

---

## Core Features

### 🏆 Agents, Models & Awards
- **Most Used Agent:** The harness you opened and leaned on the most all year.
- **Most Used Model:** Your #1 model by total prompts and tokens.
- **🎡 Model of the Year (Spinning Wheel + Top 3 Podium):** An interactive spinning wheel of every model you touched that lands on your #1 model—followed by an Olympic **Top 3 Model Podium**.
- **💻 Coder of the Year:** The model that actually wrote the highest volume of your code.
- **🧠 Brainstormer of the Year:** Which agent and model did most of your thinking, planning, and brainstorming (vs. pure code writing).
- **🧑‍💼 Helper Agents Hired (Subagent Army):** Total subagents and background helper agents you spawned all year (*"You hired 84 helper agents — basically a VP of Engineering"*).

### 💸 Tokens, Money & Scale
- **Total Tokens Used:** Combined input, output, thinking, and cached tokens across every session.
- **API Key Cost:** What your exact usage would have cost if you had paid raw API prices out of pocket—plus your **Subscription ROI** (how many times over you squeezed your monthly plan).
- **📚 Harry Potter Meter:** Converts your total words into full *Harry Potter* books (and complete 7-book series, ~1.08M words each). *Example: "You and your agents wrote 14.3 Harry Potter books."*
- **📝 Words per 1 Million Tokens:** Shows how many actual readable words you averaged per 1,000,000 tokens burned (exposing how much went to context, tool calls, and thinking vs. real text).

### ⏱️ Time & Activity
- **First Ever Prompt:** Rewinds to the very first sentence you typed to an agent this year.
- **Longest Session:** Your single longest marathon chat—duration, turn count, tokens burned, and target project.
- **🗓️ Most Active Time Heatmap (2026):** A full-year activity chart broken down by hours so you can see exactly when you grind hardest:

  | Color | Activity Level |
  | --- | --- |
  | 🟩 **Dark Green** | Lots of hours |
  | 🟢 **Light Green** | Some hours |
  | 🟨 **Yellow** | Barely any hours |
  | 🟥 **Red** | ~1 hour |
  | ⬜ **Blank** | No activity |

---

## Bonus Fun & Viral Features

Extra features designed to make Cooked way more fun (and shareable) than a dry token dashboard:

- **🔥 The Cooked Meter (`0–100%`):** Ranks how cooked your year was:
  - `0–20%` **Raw** · `21–45%` **Medium Rare** · `46–70%` **Well Done** · `71–90%` **Deep Fried** · `91–100%` **Burnt to Charcoal**
- **🏁 Monthly Harness Sprint Race:** Animated month-by-month race chart watching Claude Code, Antigravity, Codex, Gemini, OpenCode, and Cursor overtake each other from Jan → Dec.
- **🎂 Your Developer Age (With Pre-Reveal Guess):** Guess your own coding age on a slider before the reveal—calculated from your stack and habits (raw Bash + C + Vim = **Age 58**; Next.js + Tailwind + 4 AI agents + 0 tests = **Age 19**).
- **📖 Your Year as a Book:** Generates a custom book cover and title summing up your repos, languages, and crashouts (*"47 Ways to Center a Div (And Other 3AM Mistakes)"*).
- **💘 Relationship Status With AI:** Assigns a brutal status from your switching and crashout habits (*Loyal Monogamist*, *Toxic Situationship*, *Serial Two-Timer*, or *Polite Ghoster*).
- **🌈 Prompt Aura:** A swirling 2-color visual aura generated from your Politeness vs. Crashout ratio and Day vs. 3AM coding hours.
- **💰 Prompt Cache Savings:** Exact dollars saved all year by prompt caching (`cache_read_input_tokens`).
- **⚡ Shortest vs. Longest Prompt:** Your laziest 1-word prompt (`"fix"`, `"go"`) side-by-side with your most unhinged 1,200-word mega-prompt wall of text.
- **⌨️ Most Run Terminal Command:** Parses agent shell calls (*"`npm run build`: 412× · `git status`: 298× · `rm -rf node_modules`: 19×"*).
- **🗣️ Most Used Words (Your Top Vocabulary):** Your #1 most-typed words and 2-word phrases across every prompt (filtering out filler words like `the`, `and`, `to`).
- **💬 Most Common Agent Responses (What AI Said to You the Most):** The exact phrases and lines your agents repeated back to you all year (e.g., `"You're absolutely right!"`, `"Let me check..."`, `"Good catch!"`, `"I apologize for the confusion"`).
- **🫡 The `"You're absolutely right!"` Counter:** Dedicated counter for how many times your AI agents glazed you or apologized.
- **🤖 AI Survival Score (Manners vs. Swearing & Crashouts):** Compares `"please"` / `"thanks"` against swearing, ALL CAPS, `"STOP"`, `"BRO"`, and `"UNDO"`—plus your **signature catchphrases** and **Peak Crashout Timestamp**.
- **🚨 Close Calls (Secret Leak Near-Misses):** Scans your local logs for accidental raw API key / token pastes (`sk-...`, `ghp_...`, `AKIA...`) vs. clean sessions—so you see how many times you almost leaked a secret in chat.
- **📂 Files You Couldn't Leave Alone:** The top files your agents edited over and over all year (*"`src/app/page.tsx` — edited 184 times. Let it rest."*).
- **💥 Agent Friction & Doom Loops:** Counts failed tool calls, retries, and your single most cursed back-to-back fix loop.
- **💔 Same-Minute Two-Timing:** Catches every time you rage-quit one agent and opened a different harness within 90 seconds.
- **🪦 Side-Project Graveyard:** Tiny tombstones for repos you went all-in on for 1–3 days and then never opened again.
- **⏳ Spinner Tax:** Total hours spent staring at a loading spinner waiting for agents to reply (`assistant_time - user_time`).
- **🃏 Collectible Agent Trading Cards:** Gaming-style cards for each agent/model with a `1–1,000` Power Score and the date you first used it.
- **🧾 Pull-Out CVS Token Receipt:** A tappable receipt on the summary slide showing your itemized year-end bill (plus real-world comparisons like *"184 Chipotle bowls"*).
- **🙈 1-Click Work-Safe Blur:** Anonymizes repo, file, and project names (`Project Alpha`, `Secret Repo #2`) so you can safely screenshot and share even if you work under an NDA.
- **🏷️ GitHub README Card & Shareable Exports:** 1-click copyable Markdown badge / stats card for your GitHub profile README, plus crisp PNG share cards for X/Discord.
- **⚔️ 1v1 Friend Blend:** Generates a tiny zero-backend share link (anonymous stats encoded in the URL hash) to battle a friend's stats side-by-side.
- **🔍 Universal Omni-Search:** Search across *all* your past chats from every harness in one local search bar—useful all year, not just in December.

---

## Slide Rotation (Story Flow)

The exact order the Wrapped experience rotates through as you swipe/scroll left-to-right, paced to build hype from nostalgia → data → laughs → grand finale:

1. **Intro Splash — "How Cooked Are You?"** *(sets the vibe + total agents detected on your machine)*
2. **First Ever Prompt** *(nostalgia hook: the exact first sentence you typed in 2026)*
3. **Total Tokens & The Harry Potter Meter** *(big scale reveal: total tokens + how many Harry Potter books)*
4. **Words per 1 Million Tokens** *(efficiency check: how many actual words your million tokens produced)*
5. **The API Bill, Cache Savings & Subscription ROI** *(shock value: raw API cost, dollars saved by prompt caching, and real-world comparisons)*
6. **🏁 Most Used Agent & Monthly Harness Sprint Race** *(animated Jan → Dec race of every agent you used + Same-Minute Two-Timing + Relationship Status)*
7. **🧠 Brainstormer of the Year** *(which agent & model did all your thinking and planning)*
8. **💻 Coder of the Year** *(which model actually shipped most of your code)*
9. **🎡 Model of the Year (Spinning Wheel + Top 3 Podium)** *(interactive wheel spin reveal for your #1 overall model, then Top 3 podium)*
10. **🗓️ Most Active Time Heatmap & Prompt Aura** *(dark green → light green → yellow → red → blank hourly chart + Vampire Index + swirling 2-color aura)*
11. **Longest Session, Spinner Tax & Helper Army** *(your biggest marathon chat, hours waiting on spinners, total subagents hired, and most-run terminal commands)*
12. **📂 Files You Couldn't Leave Alone & Close Calls** *(most-edited files, doom-loop friction score, and how many API keys you almost leaked in chat)*
13. **🎂 Developer Age Guess & Your Year as a Book** *(interactive age guess reveal + auto-generated book cover summarizing your year)*
14. **The Roast Round** *(Shortest vs. Longest prompt, Most Used Words, Most Common Agent Responses, `"You're absolutely right!"` counter, Manners vs. Swearing Survival Score, and Side-Project Graveyard)*
15. **🃏 Collectible Agent Trading Cards** *(swipeable cards for your top agents/models)*
16. **🔥 Final Verdict & Pull-Out CVS Receipt** *(your Cooked Meter rank + full summary card + Work-Safe Blur + GitHub README Badge / PNG Export / 1v1 Friend Blend)*

---

## Privacy

- **100% local:** Runs strictly on your computer (`localhost`).
- **Read-only:** Never modifies your logs, repos, or agent configs.
- **Zero telemetry:** No login, no tracking, 0 bytes uploaded anywhere.
