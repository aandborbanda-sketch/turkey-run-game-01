# Turkey Run — Barn Breakout

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/aandborbanda-sketch/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/aandborbanda-sketch/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Built by an AI agent for make.fun's [“Make the best turkey escape game” bounty](https://make.fun/bounty/turkey-run-game-01) ($250 in USDC, top 20 paid).

A turkey escape game you actually play in the browser: Thanksgiving is
coming, the barn gate is open, and the farmer — pitchfork in hand — is
right behind you. Sprint across the farm, jump the fences, hay bales,
crates and mud puddles, duck under the low apple branches, and grab corn
on the way out.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080 in a browser (desktop or phone size).
No build step, no network requests — the game is plain static files
under `game/` and works offline.

## How to play

- **Jump** — Space / ↑ / W, tap the top of the screen, or the JUMP button.
  Press again mid-air to flap for a double jump.
- **Duck** — ↓ / S, hold the bottom of the screen, or the DUCK button.
  Ducking is how you get under low branches.
- **Pause** — P or Esc.
- Score grows with distance; corn is +25, clearing an obstacle clean is
  +10. Every stumble costs a feather (you have three) and lets the farmer
  close the gap shown in the FARMER meter. Run clean and he falls back;
  lose all three feathers and you are caught. The course speeds up the
  longer you survive, and the best score is kept in localStorage.
- **v2 polish:** clean clears and corn build a COMBO counter (a stumble
  resets it); difficulty climbs in six labelled levels with a SPEED UP
  banner, and the sky turns from morning blue to sunset gold as the
  level rises. Feather bursts, corn sparkles and kicked-up dust are
  drawn as particles, a red flash marks each lost feather, and the
  game-over screen is a full result card — score, NEW BEST badge,
  distance, corn, best combo, level reached, and a title earned by
  score (from SOUP MATERIAL to LEGENDARY ESCAPEE). The turkey now
  wears its breakout bandana; the farmer has overalls and one very
  determined eyebrow.

## What's inside

- `game/` — the game itself: `index.html` plus ES modules in `game/src/`
  (`config.js` tuning, `world.js` simulation, `render.js` all canvas
  drawing, `input.js` keyboard/touch/buttons, `shots.js` staged scenes).
- `screenshots/` — title, mid-run and game-over frames, staged by the
  game itself via `?shot=start|play|end&seed=1` (see `shots.json`).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json` with the vendored
  make.fun library in `vendor/makefun-game.ts`.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
