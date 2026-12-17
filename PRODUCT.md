# Product

<!-- impeccable:product-schema 1 -->

Inferred from README.md and the app code on 2026-12-16; not yet confirmed in an interview.

## Platform

web

## Users

Developers who code with AI agents every day (Claude Code, Codex, Antigravity, Gemini CLI, OpenCode, Cursor). They run one command at the end of the year, swipe through their own stats in the browser, and screenshot the funniest slides to share with friends and coworkers.

## Product Purpose

Cooked is Spotify Wrapped for AI coding agents. It scans the chat logs agents already save on the machine, crunches the whole year in about two seconds, and opens a swipeable story deck on localhost. Success is a user who laughs, recognises themselves, and shares a slide.

## Positioning

Fully local: no login, no accounts, no upload. It reads the user's real prompts, tool calls, tokens and costs across every agent at once, so the roasts are specific to them ("index.html, edited 112 times"), not generic.

## Operating Context

Launched from a terminal (one pasted line: `curl … | sh`, or `powershell -c "irm … | iex"` on Windows; it fetches Node if missing) or a `/cooked` slash command inside one agent. Viewed on a laptop browser, often then on a phone. Slides get screenshotted and posted.

## Capabilities and Constraints

- 40 slides in five phases: writing and origin, daily grind, money and roasts, the big awards, the verdict (Cooked Meter). Order is fixed by README.
- Intro card before the deck: "Let's see how cooked you are."
- Interactive pieces: Model of the Year wheel, developer-age guess slider, pull-out receipt, Work-Safe blur, Omni-Search (`/` or Cmd-K), 1v1 Blend link, README copy, PNG export.
- Data comes from `app/data.json` (or `/api/cooked`). Static HTML, CSS and JS, no framework.
- Doneness tiers: Raw, Rare, Medium, Well Done, Deep Fried, Burnt to Charcoal.

## Brand Commitments

- Name: Cooked. Kitchen and doneness language ("Heating the pan", tiers, receipt).
- Voice: roasting but affectionate, about the user's real behaviour.

## Evidence on Hand

Real scan output in `app/data.json`. No testimonials, user counts or press exist; do not invent any.

## Product Principles

- Every slide is about the user's own data; nothing generic.
- Private by default; Work-Safe hides repo and file names.
- Built to be shared: each slide must survive a screenshot on its own.
