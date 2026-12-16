# 🍳 Cooked

**Spotify Wrapped, but for your AI coding agents.**

Cooked scans the local chat logs your coding agents already save on your computer, crunches your entire year in ~2 seconds, and pops open an interactive Wrapped experience on `localhost`. Zero login, zero accounts, zero cloud uploads—everything stays 100% on your machine.

> **Status:** Concept & spec (40 features). UI and backend coming soon—this README lays out the complete feature list and slide rotation.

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

## All 40 Features

### 🏆 Agents, Models & Awards (1–8)
1. **Most Used Agent:** The harness you opened and leaned on the most all year.
2. **Most Used Model:** Your #1 model by total prompts and tokens.
3. **🎡 Model of the Year (Spinning Wheel):** An interactive wheel of every model you touched—spin it and watch it land on your #1 winner.
4. **🥇 Top 3 Model Podium:** An Olympic podium ranking your top 3 models with logos and token totals.
5. **💻 Coder of the Year:** The model that actually wrote the highest volume of your code.
6. **🧠 Brainstormer of the Year:** Which agent and model did most of your thinking, planning, and brainstorming (vs. pure coding).
7. **🏁 Monthly Harness Sprint Race:** Animated Jan → Dec race chart watching Claude Code, Antigravity, Codex, Gemini, OpenCode, and Cursor overtake each other.
8. **🧑‍💼 Helper Agents Hired (Subagent Army):** Total subagents and background helper agents you spawned all year (*"Basically a VP of Engineering"*).

### 💸 Tokens, Money & Scale (9–16)
9. **Total Tokens Used:** Combined input, output, thinking, and cached tokens across every session.
10. **API Key Cost:** What your exact usage would have cost if you had paid raw API prices out of pocket.
11. **📈 Subscription ROI:** How many times over you squeezed your monthly plan (*"Paid $240/yr, burned $1,840 in API value — 7.6× squeeze"*).
12. **💰 Prompt Cache Savings:** Exact dollars saved all year by prompt caching (`cache_read_input_tokens`).
13. **📚 Harry Potter Meter:** Converts your total words into full *Harry Potter* books (and 7-book series, ~1.08M words each). *Example: "You wrote 14.3 Harry Potter books."*
14. **📝 Words per 1 Million Tokens:** How many actual readable words you averaged per 1,000,000 tokens burned.
15. **💬 Most Tokens in One Chat:** The single conversation that burned the most tokens all year.
16. **📁 Most Tokens on One Project:** The single repo or folder that consumed the biggest chunk of your year.

### ⏱️ Time, Habits & Activity (17–24)
17. **⏰ Total Hours With Each Agent:** Exact hours spent coding with Claude Code, Codex, Antigravity, Gemini CLI, OpenCode, and Cursor individually—plus your grand total AI hours.
18. **First Ever Prompt:** Rewinds to the very first sentence you typed to an agent this year.
19. **Longest Session:** Your single longest marathon chat—duration, turn count, tokens burned, and target project.
20. **🔥 Longest Coding Streak:** Most consecutive days in a row you coded with an AI agent.
21. **💥 Biggest Single Day:** Your single heaviest day of the year (hours worked, tokens burned, and commits shipped).
22. **🕒 Peak Hour & 🦉 Vampire Index (3AM Score):** Pinpoints the exact single hour of the day you are most active all year (*"Your Peak Hour: 2:00 AM"*) plus the percentage of your tokens burned between midnight and 4:00 AM.
23. **⏳ Spinner Tax:** Total hours spent staring at a loading spinner waiting for agents to reply (`assistant_time - user_time`).
24. **🗓️ Most Active Time Heatmap (2026):** A full-year activity chart broken down by hours so you can see exactly when you grind hardest:

    | Color | Activity Level |
    | --- | --- |
    | 🟩 **Dark Green** | Lots of hours |
    | 🟢 **Light Green** | Some hours |
    | 🟨 **Yellow** | Barely any hours |
    | 🟥 **Red** | ~1 hour |
    | ⬜ **Blank** | No activity |

### 🛠️ Code, Git & Workflow Stats (25–30)
25. **🚀 GitHub Pushes & Merges:** Total times you (and your agents) pushed code, opened PRs, and merged branches (`git push`, `git merge`, `gh pr merge`).
26. **🌐 Top Sites Your Agent Looked Up:** Top domains and docs your agents searched or fetched the most (`github.com`, `nextjs.org`, `stackoverflow.com`, etc.).
27. **⌨️ Most Run Terminal Command:** Parses agent shell calls (*"`npm run build`: 412× · `git status`: 298× · `rm -rf node_modules`: 19×"*).
28. **📂 Files You Couldn't Leave Alone:** The top files your agents edited over and over all year (*"`src/app/page.tsx` — edited 184 times. Let it rest."*).
29. **💥 Agent Friction & Doom Loops:** Failed tool calls, retries, and your single most cursed back-to-back fix loop.
30. **🚨 Close Calls (Secret Leak Near-Misses):** Scans local logs for accidental raw API key / token pastes (`sk-...`, `ghp_...`, `AKIA...`) vs. clean sessions.

### 😂 Roasts, Words & Personality (31–39)
31. **🔥 The Cooked Meter (`0–100%`):** Ranks how cooked your year was:
    - `0–20%` **Raw** · `21–45%` **Medium Rare** · `46–70%` **Well Done** · `71–90%` **Deep Fried** · `91–100%` **Burnt to Charcoal**
32. **😇 Polite Meter (`0–100%`) & AI Survival Score:** Scores `"please"`, `"thanks"`, and `"sorry"` vs. swearing, ALL CAPS, `"STOP"`, `"BRO"`, and `"UNDO"`—from **Saint** → **Respectful** → **Passive-Aggressive** → **Crashout** → **AI's #1 Target** (plus your **Peak Crashout Timestamp**).
33. **🗣️ Most Used Words:** Your top words and 2-word phrases across all prompts (filtering out filler words like `the`, `and`, `to`).
34. **💬 Most Common Agent Responses:** The exact phrases your agents repeated to you the most all year (e.g., `"You're absolutely right!"`, `"Let me check..."`, `"Good catch!"`, `"I apologize for the confusion"`), plus a dedicated **`"You're absolutely right!"` Counter**.
35. **⚡ Shortest vs. Longest Prompt:** Your laziest 1-word prompt (`"fix"`, `"go"`) right next to your most unhinged mega-prompt wall of text.
36. **💔 Same-Minute Two-Timing & Relationship Status:** Catches every time you rage-quit one agent and opened another within 90 seconds, then assigns a status (*Loyal Monogamist*, *Toxic Situationship*, *Serial Two-Timer*, or *Polite Ghoster*).
37. **🪦 Side-Project Graveyard:** Tiny tombstones for repos you went all-in on for 1–3 days and then never opened again.
38. **🎂 Developer Age (With Pre-Reveal Guess) & Coding Eras:** Interactive slider to guess your coding age before the reveal, plus your chronological eras (*"Feb: Rewrite Delusion" → "Nov: 3AM Survival"*).
39. **📖 Your Year as a Book & 🌈 Prompt Aura:** Auto-generated book cover summarizing your year + a swirling 2-color aura generated from your Polite Meter and coding hours.

### 🃏 Cards, Sharing & Year-Round Utility (40 + Extras)
40. **🃏 Collectible Agent Trading Cards, Pull-Out CVS Receipt & Sharing Suite:**
    - **Trading Cards** for each agent/model with a `1–1,000` Power Score and first-used date
    - **Pull-Out CVS Token Receipt** with real-world comparisons (*"184 Chipotle bowls"*)
    - **❓ Interactive Pop Quizzes** before key reveals (*"Guess your #1 model before it spins"*)
    - **🙈 1-Click Work-Safe Blur** (hides company/client repo & file names for NDA-safe screenshots)
    - **Exports:** High-DPI PNG share cards, **9:16 vertical video**, **GitHub Profile README badge**, and **⚔️ 1v1 Friend Blend** battle links (zero backend, encoded in URL hash)
    - **🔍 Universal Omni-Search:** Search across *all* your past chats from every harness locally—useful all year, not just in December.

---

## Slide Rotation (Retention-Engineered Story Flow)

Ordered across **5 acts** so every slide hooks the viewer into scrolling to the next—opening a mystery loop on Slide 1 (*"How Cooked Are You?"*) that doesn't pay off until the finale, with interactive quizzes spaced out to keep engagement high:

### Act 1 — The Hook (Nostalgia → Scale → Money Shock)
1. **Intro Splash — "How Cooked Are You?"** *(opens the curiosity loop + shows how many agents were found on your machine—without revealing your Cooked % yet)*
2. **First Ever Prompt** *(instant personal hook: the exact first sentence you typed in 2026)*
3. **⏰ Total Hours With Each Agent** *(relatable human scale first: grand total hours talking to AI + breakdown per agent)*
4. **Total Tokens & 📚 Harry Potter Meter** *(scale jumps: total tokens burned → how many Harry Potter books + Words per 1M Tokens)*
5. **💸 The API Bill, Cache Savings & Subscription ROI** *(jaw-drop shock: what it would've cost on API keys, cache dollars saved, biggest single chat & biggest project)*

### Act 2 — Interactive Reveals (Make Them Tap)
6. **❓ Pop Quiz #1 → 🏁 Monthly Harness Sprint Race** *("Guess your #1 agent" → animated Jan → Dec race chart + Same-Minute Two-Timing + Relationship Status)*
7. **🧠 Brainstormer vs. 💻 Coder of the Year** *(clean head-to-head contrast: who did the thinking vs. who wrote the code)*
8. **❓ Pop Quiz #2 → 🎡 Model of the Year (Spinning Wheel + 🥇 Top 3 Podium)** *(tap-to-spin dopamine hit → lands on #1 model → Olympic Top 3 podium)*

### Act 3 — The Grind & Suspense (Visual Candy → Panic Spike)
9. **🗓️ Most Active Time Heatmap, 🕒 Peak Hour & 🦉 Vampire Index** *(Dark Green → Light Green → Yellow → Red → Blank hourly chart + exact Peak Hour of the day + 3AM score + Longest Streak & Biggest Single Day)*
10. **⏳ Longest Session & Spinner Tax** *(your biggest marathon chat + total hours spent staring at a loading spinner)*
11. **🚀 Ship Count, 🌐 Top Sites, ⌨️ Terminal Spam & 🧑‍💼 Helper Army** *(GitHub pushes/merges, top domains your agent looked up, most-run shell commands, and total subagents hired)*
12. **📂 Files You Couldn't Leave Alone & 💥 Doom Loops** *(the file you edited 184 times + your most cursed back-to-back fix loop)*
13. **🚨 Close Calls (Secret Leak Near-Misses)** *(sudden suspense spike: "Hold on… we found X raw API keys you pasted in chat")*

### Act 4 — The Roast Climax (Peak Laughs & Screenshots)
14. **🗣️ Most Used Words & 💬 Most Common Agent Responses** *(Shortest vs. Longest prompt, top words, what your agents repeated most + `"You're absolutely right!"` counter)*
15. **😇 Polite Meter & AI Survival Score** *(Saint → AI's #1 Target + Peak Crashout Timestamp)*
16. **🪦 Side-Project Graveyard** *(guaranteed laugh: tombstones for repos you obsessed over for 48 hours and abandoned)*
17. **❓ Pop Quiz #3 → 🎂 Developer Age, Coding Eras, 📖 Year as a Book & 🌈 Prompt Aura** *(interactive age slider guess → chronological eras → custom book cover + swirling 2-color aura)*

### Act 5 — Collectible Finale (Maximum Sharing)
18. **🃏 Collectible Agent Trading Cards** *(swipeable cards for your top agents/models with 1–1,000 Power Scores)*
19. **🔥 Final Reveal — The Cooked Meter (`0–100%`) & 🧾 Pull-Out CVS Receipt** *(pays off Slide 1's hook: Raw → Burnt to Charcoal + Work-Safe Blur + PNG / 9:16 Video / GitHub README Badge / 1v1 Friend Blend)*

---

## Privacy

- **100% local:** Runs strictly on your computer (`localhost`) in ~2 seconds.
- **Read-only:** Never modifies your logs, repos, or agent configs.
- **Zero telemetry:** No login, no tracking, 0 bytes uploaded anywhere.
