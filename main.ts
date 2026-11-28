// Turkey Run — Barn Breakout: the hand-in program for turkey-run-game-01.
//
// What an entry is, for this bounty: the folder game/ holds a complete
// static browser game (game/index.html plus its ES modules — no build
// step, no library, no network), and screenshots/ holds three staged
// frames of it. This program copies both folders into the output
// directory and then writes dossier.json there with buildDossier from
// vendor/makefun-game.ts, the library the scorer also uses, so the
// dossier in the output is exactly the one the scorer recomputes.
//
// Run it the way the grader does, or locally with an override:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play the game itself with:  node serve.ts   (then http://localhost:8080)
// The three screenshots are staged by the game, not painted by hand:
// open game/index.html?shot=start|play|end&seed=N and it renders the
// scene, then flags window.__shotReady for the camera. (v2 stages the
// play frame at difficulty level 2, mid-combo, banner on screen.)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// Caps copied from the scorer's gate for this competition: the dossier
// text is capped at 160 KiB, screenshots at 4 files of 256 KiB each, and
// the game tree at 993 entries / 48 MiB / 1000-byte paths. Passing them
// here means a local run fails on exactly the entries the scorer refuses.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
