// Boot, canvas sizing and the one game loop.
// Input is polled each animation frame; the world advances in fixed
// 1/60-second steps so the game plays identically at 60 Hz and 144 Hz.
// Screens: title -> play <-> paused -> game over -> (restart) play.
//
// ?seed=N fixes the course layout. ?shot=start|play|end stages that scene
// (see shots.js), paints it, and sets window.__shotReady when it is done.

import { BEST_KEY, FIELD, STEP } from './config.js';
import { createWorld, EVENT_HIT, EVENT_OVER } from './world.js';
import { ACT_CONFIRM, ACT_JUMP, ACT_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261126;

let best = 0;
try { best = Number(localStorage.getItem(BEST_KEY)) || 0; } catch { best = 0; }

const world = createWorld(seed);
const renderer = createRenderer(canvas);
const input = createInput(canvas);

// On-screen buttons (mobile): they feed the same input queue as keys.
const jumpBtn = document.getElementById('btn-jump');
const duckBtn = document.getElementById('btn-duck');
if (jumpBtn) jumpBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); input.pressJump(); });
if (duckBtn) {
  duckBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); input.setDuck(true); });
  duckBtn.addEventListener('pointerup', () => input.setDuck(false));
  duckBtn.addEventListener('pointerleave', () => input.setDuck(false));
}

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function saveBest() {
  const score = Math.floor(world.state.score);
  if (score > best) {
    best = score;
    try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* private mode: skip */ }
  }
}

const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot, world);
  const stagedScore = Math.floor(world.state.score);
  const stagedNewBest = staged.screen === SCREEN_OVER && stagedScore > best;
  saveBest();
  renderer.draw(world.state, staged.screen, best, stagedNewBest);
  renderer.draw(world.state, staged.screen, best, stagedNewBest);
  window.__shotReady = true;
  if (status) status.textContent = `Turkey Run screenshot scene: ${staged.screen}, score ${Math.floor(world.state.score)}`;
} else {
  let screen = SCREEN_TITLE;
  let runWasNewBest = false;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) { if (status) status.textContent = message; }

  function frame(now) {
    requestAnimationFrame(frame);
    let elapsed = (now - last) / 1000;
    last = now;
    if (elapsed > 0.25) elapsed = 0.25; // a hidden tab must not teleport the turkey
    const actions = input.takeActions();

    if (screen === SCREEN_TITLE && (actions & ACT_CONFIRM)) {
      world.reset((Math.random() * 1e9) | 0);
      screen = SCREEN_PLAY;
      announce('The run started. Jump the fences, duck the branches, grab the corn.');
    } else if (screen === SCREEN_OVER && (actions & ACT_CONFIRM)) {
      world.reset((Math.random() * 1e9) | 0);
      runWasNewBest = false;
      screen = SCREEN_PLAY;
      announce('A new run started.');
    } else if (screen === SCREEN_PLAY && (actions & ACT_PAUSE)) {
      screen = SCREEN_PAUSED;
    } else if (screen === SCREEN_PAUSED && (actions & (ACT_PAUSE | ACT_CONFIRM))) {
      screen = SCREEN_PLAY;
    }

    if (screen === SCREEN_PLAY) {
      accumulator += elapsed;
      let firstStep = true;
      while (accumulator >= STEP) {
        accumulator -= STEP;
        const stepActions = firstStep ? { jump: Boolean(actions & ACT_JUMP) } : { jump: false };
        firstStep = false;
        const events = world.step(STEP, stepActions, input);
        if (events & EVENT_HIT) announce(`Stumble! ${world.state.hearts} feathers left.`);
        if (events & EVENT_OVER) {
          runWasNewBest = Math.floor(world.state.score) > best;
          saveBest();
          screen = SCREEN_OVER;
          announce(`Caught! Final score ${Math.floor(world.state.score)}. Press space to run again.`);
          break;
        }
      }
    } else {
      // Title and game-over screens idle-scroll the farm behind the panel.
      world.state.scroll += 40 * elapsed;
      world.state.time += elapsed;
      world.state.turkey.runPhase += elapsed * 5;
    }
    renderer.draw(world.state, screen, best, screen === SCREEN_OVER && runWasNewBest);
  }
  requestAnimationFrame(frame);
}
