<p align="center">
  <img src="site/favicon.svg" width="72" alt="Cooked logo: a frying pan with a fried egg">
</p>

<h1 align="center">Cooked</h1>

<p align="center">
  <b>How cooked was your year?</b><br>
  Wrapped for your AI coding agents. Cooked reads the chat logs Claude Code, Codex, Cursor and friends already keep on your machine, then serves your whole year as a swipeable deck.
</p>

<h3 align="center">
  <a href="https://yesyesyesyesone.github.io/Cooked/">🌐 yesyesyesyesone.github.io/Cooked</a>
</h3>

<p align="center">
  <a href="https://yesyesyesyesone.github.io/Cooked/"><img src="https://img.shields.io/badge/%F0%9F%8D%B3%20Open%20the%20website-yesyesyesyesone.github.io%2FCooked-FF4D00?style=for-the-badge&labelColor=141210" height="44" alt="Open the website: yesyesyesyesone.github.io/Cooked"></a>
</p>

<p align="center">
  <a href="https://yesyesyesyesone.github.io/Cooked/">Website</a> ·
  <a href="#-get-cooked">Install</a> ·
  <a href="#-tonights-menu">The menu</a> ·
  <a href="#-closed-kitchen">Privacy</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/scan-~2s-FF4D00?style=flat-square" alt="Scans a year in about 2 seconds">
  <img src="https://img.shields.io/badge/logins-0-141210?style=flat-square" alt="No logins">
  <img src="https://img.shields.io/badge/slides-40-FFE047?style=flat-square&labelColor=141210" alt="40 slides">
  <img src="https://img.shields.io/badge/license-MIT-19C79A?style=flat-square" alt="MIT license">
</p>

<p align="center">
  <a href="https://yesyesyesyesone.github.io/Cooked/"><img src="docs/hero.jpg" alt="The Cooked homepage: 'How cooked was your year?' next to a kitchen receipt" width="100%"></a>
</p>

## 🎬 See it cook

<table>
  <tr>
    <td width="40%" align="center">
      <img src="docs/demo.gif" width="300" alt="Demo: swiping through Cooked slides for tokens, hours per agent, top agent phrases, the Model of the Year wheel and the Cooked Meter">
    </td>
    <td>
      <p><b>Swipe through your year like a Wrapped.</b></p>
      <p>Tokens burned, hours with each agent, the phrase your agent said most, a Model of the Year wheel you spin yourself, and at the end, how cooked you are.</p>
      <p><sub>The demo uses made-up sample data. Yours uses your own logs.</sub></p>
    </td>
  </tr>
</table>

<table>
  <tr>
    <td><img src="site/img/slide-responses.jpg" alt="Slide: what your agents said the most"></td>
    <td><img src="site/img/slide-peak-hour.jpg" alt="Slide: your busiest hour of the day"></td>
    <td><img src="site/img/slide-files.jpg" alt="Slide: files your agent edited the most"></td>
    <td><img src="site/img/slide-cooked-meter.jpg" alt="Slide: the Cooked Meter"></td>
  </tr>
</table>

## 🔥 Get cooked

Paste one line. Nothing to install first: if you don't have Node, it fetches its own copy the first time.

**macOS / Linux** in Terminal

```bash
curl -fsSL https://yesyesyesyesone.github.io/Cooked/run.sh | sh
```

**Windows** in Command Prompt or PowerShell

```powershell
powershell -ExecutionPolicy Bypass -c "irm https://yesyesyesyesone.github.io/Cooked/run.ps1 | iex"
```

Your browser opens on `localhost` with your slides a few seconds later. More on the website: **[yesyesyesyesone.github.io/Cooked](https://yesyesyesyesone.github.io/Cooked/)**

### The recipe

| | Step | What happens |
| --- | --- | --- |
| 🥄 | **Prep** | Paste the line above. Want `/cooked` inside your agents too? End it with `sh -s -- install` instead of `sh`. |
| 🍳 | **Cook** | It reads the log folders your agents already save and crunches the year in about two seconds. |
| 🍽️ | **Serve** | Your browser opens on localhost. Swipe through, laugh, screenshot the worst slide. |

### Inside one agent

Run `/cooked` inside an agent to see the Wrapped for **that agent alone**. The terminal command combines **all** of them.

## 🍱 Tonight's menu

Five courses, forty slides.

| Course | What's on it |
| --- | --- |
| **I · Starters** | Your first prompt of the year, most-used words, your laziest one-word prompt next to your longest rant. |
| **II · The daily grind** | Hours with each agent, longest streak, peak hour, a full-year heatmap and the 3AM Vampire Index. |
| **III · The bill** | Total tokens, what it would cost at API prices, cache savings, and a pull-out receipt in burrito bowls. |
| **IV · The awards** | Spin the Model of the Year wheel, see the podium, crown your Coder and Brainstormer of the year. |
| **V · The verdict** | The Cooked Meter. Zero to a hundred, from Raw all the way to Burnt to Charcoal. |

### Where do you land on the Cooked Meter?

| 🥩 Raw | 🍖 Rare | 🍗 Medium | 🥓 Well Done | 🍤 Deep Fried | 🔥 Burnt to Charcoal |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 0–14% | 15–34% | 35–54% | 55–74% | 75–94% | 95–100% |

<details>
<summary><b>All 40 slides, in order</b></summary>

**Starters:** First ever prompt · Most used words · Shortest vs. longest prompt · What your agents said the most · Harry Potter Meter · Words per 1M tokens · Total tokens · Hours with each agent

**The daily grind:** Most active days · Peak hour & Vampire Index · Longest streak · Biggest single day · Longest session · Time spent waiting on your agent · Sites your agent looked up · Most run terminal command · GitHub pushes & merges · Helper agents hired

**The bill:** Most tokens on one project · Most tokens in one chat · API key cost · Subscription ROI · Prompt cache savings · Files your agent edited most · Doom loops · Close calls (secret leak near-misses) · Polite Meter · Same-minute two-timing · Side-project graveyard

**The awards:** Monthly harness sprint race · Most used agent · Brainstormer of the year · Coder of the year · Model of the year wheel

**The verdict:** Agent age & eras · Your year as a book & prompt aura · The Cooked Meter · Trading cards & receipt · Your year, wrapped

</details>

## 🔒 Closed kitchen

Nothing leaves your machine.

- **No login, no account, no upload.** Cooked reads files that are already on your laptop.
- **Local only.** Your Wrapped is served from `127.0.0.1`, and the scan is cached in `~/.cooked` so the next run is instant.
- **Work-Safe mode.** One tap swaps repo and file names for aliases and blurs raw quotes before you screenshot.
- **Open source, MIT.** Read the scanner and see exactly what it opens.

### What it reads

| Source | Where |
| --- | --- |
| Claude Code | `~/.claude/projects` |
| Codex | `~/.codex/sessions` |
| Cursor | `Cursor/User/workspaceStorage` |
| Gemini CLI | `~/.gemini/tmp` |
| Antigravity | `~/.gemini/antigravity` |
| OpenCode | `~/.local/share/opencode` |
| AI in your browser | Chrome, Arc, Brave, Edge and other Chromium browsers (every profile), Firefox, Safari: only *when* you visited ChatGPT, Claude, Gemini, Perplexity and ~25 other AI sites, never what was on the page |
| Desktop AI apps | ChatGPT, Claude, Gemini and other app time from macOS Screen Time |

Not installed? Cooked skips it. Safari and Screen Time are locked by macOS until you give your terminal **Full Disk Access** (System Settings → Privacy & Security); the scan tells you when that's the case.

## 🧑‍🍳 Run from source

```bash
git clone https://github.com/yesyesyesyesone/Cooked.git && cd Cooked
node bin/cooked.js            # scan + open the slides
node bin/cooked.js --scan-only
```

Needs Node 22.13 or newer. No dependencies.

---

<p align="center"><sub>Cooked · MIT license · Made in a very messy kitchen.</sub></p>
