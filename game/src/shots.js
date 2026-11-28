// Staged scenes for screenshots: ?shot=start|play|end&seed=N runs the real
// simulation forward with a simple autopilot, so each screenshot is a frame
// the game itself can actually reach — never a hand-arranged picture.

import { STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * The pilot plays like a decent human: it jumps late (a jump lasts about
 * 0.9 s, so jumping early means landing on the obstacle), flaps the
 * double jump when it is falling onto something, and ducks in good time
 * for branches. Tuned in simulation: it survives 30 s on every seed
 * tried, usually losing a feather or two along the way.
 */
function pilotActions(state, world) {
  const box = world.turkeyBox();
  const t = state.turkey;
  let jump = false;
  let duck = false;
  for (const ob of state.obstacles) {
    const ahead = ob.x - (box.x + box.w);
    if (ob.clear === 'duck') {
      if (ahead > -20 && ahead < state.speed * 0.75) duck = true;
      continue;
    }
    if (t.grounded && ahead > -10 && ahead < state.speed * 0.36) jump = true;
    if (!t.grounded && t.vy > 200 && t.jumpsUsed === 1 && ahead > -30 && ahead < 80) jump = true;
  }
  return { jump, duck };
}

export function stageShot(name, world) {
  world.reset();
  const fakeInput = { duckHeld: () => currentDuck };
  let currentDuck = false;
  if (name !== 'play' && name !== 'end') {
    // Title: idle-scroll the farm behind the panel without running the
    // simulation, so no obstacles, corn or score leak into the scene.
    world.state.scroll = 420;
    world.state.time = 2.4;
    world.state.turkey.runPhase = 3;
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'end') {
    // The end scene plays with no pilot at all: the turkey runs headlong
    // into the course and is caught by the real collision rules, usually
    // within half a minute. Nothing is faked or drained by hand.
    currentDuck = false;
    for (let i = 0; i < 180 / STEP && !world.state.over; i += 1) {
      world.step(STEP, {}, fakeInput);
    }
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  // 12.35 seconds in (seed 3 in shots.json): difficulty level 2 began at
  // ~11.3 s, so the SPEED UP banner is still on screen and the sky has
  // started its turn toward sunset; a fence sits mid-field, a branch
  // tree is entering at the right, corn is on screen, and the pilot is
  // grounded mid-stride at combo 11 with 2 feathers. Verified in
  // simulation before choosing this mark.
  for (let i = 0; i < 12.35 / STEP; i += 1) {
    const a = pilotActions(world.state, world);
    currentDuck = a.duck;
    world.step(STEP, { jump: a.jump }, fakeInput);
    if (world.state.time >= 12.35) break;
  }
  return { screen: SCREEN_PLAY, best: world.state.score };
}
