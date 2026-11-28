// The simulation: a turkey sprinting right while the farm scrolls past.
// It jumps fences, hay bales, crates and mud puddles, ducks under low
// branches, grabs corn, and stumbles when it clips something — and every
// stumble lets the farmer behind it close the gap. Three stumbles (or a
// farmer who gets close enough after them) end the run.

import { CORN, FARMER, FIELD, HEARTS, OBSTACLE, RUN, SCORE, TURKEY } from './config.js';
import { createRandom } from './random.js';

export const EVENT_CORN = 1;
export const EVENT_HIT = 2;
export const EVENT_OVER = 4;
export const EVENT_NEAR = 8;

export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_CRATE = 'crate';
export const KIND_MUD = 'mud';
export const KIND_BRANCH = 'branch';

// width / height / how the player clears it, per obstacle kind
const SHAPES = {
  fence:  { w: 26,  h: 78,  clear: 'jump' },
  hay:    { w: 84,  h: 62,  clear: 'jump' },
  crate:  { w: 68,  h: 104, clear: 'jump' },
  mud:    { w: 118, h: 16,  clear: 'jump' },
  branch: { w: 96,  h: 150, clear: 'duck' }, // hangs from above; its hitbox is the top band
};
const KINDS = [KIND_FENCE, KIND_HAY, KIND_FENCE, KIND_CRATE, KIND_MUD, KIND_BRANCH, KIND_HAY];

export function createWorld(seed) {
  const random = createRandom(seed);
  // Particles roll on their own stream, so the visual effects can never
  // change the obstacle course a given seed lays out (v1 layouts intact).
  const fxRandom = createRandom((seed ^ 0x5f3759df) >>> 0);
  const state = {
    time: 0,
    distancePx: 0,
    score: 0,
    corn: 0,
    hearts: HEARTS,
    speed: RUN.startSpeed,
    over: false,
    turkey: { y: FIELD.groundY, vy: 0, grounded: true, ducking: false, coyote: 0, jumpsUsed: 0, runPhase: 0 },
    farmerGap: FARMER.startGap,
    invulnerable: 0,
    stumble: 0,
    obstacles: [],
    corns: [],
    nextObstacleIn: 0,
    nextCornIn: 0,
    scroll: 0,
    // v2 game feel (visual only — none of this touches collision or speed):
    combo: 0,          // clean clears + corn since the last stumble
    bestCombo: 0,
    level: 1,          // difficulty tier, rises with speed
    levelFlash: 0,     // seconds left to show the SPEED UP banner
    hitFlash: 0,       // seconds left of the red edge flash after a hit
    particles: [],     // dust, feathers and corn sparkles
    dustTimer: 0,
  };
  state.nextObstacleIn = RUN.startSpeed * OBSTACLE.firstDelay;
  state.nextCornIn = 520;

  /** Burst of visual particles: 'feather' (a hit), 'spark' (corn), 'dust' (feet). */
  function burst(kind, x, y, count, spread) {
    for (let i = 0; i < count; i += 1) {
      state.particles.push({
        kind, x, y,
        vx: fxRandom.range(-spread, spread),
        vy: fxRandom.range(-spread * 0.9, -20),
        rot: fxRandom.range(0, Math.PI * 2),
        life: fxRandom.range(0.45, 0.95),
        age: 0,
        size: kind === 'feather' ? fxRandom.range(6, 11) : fxRandom.range(2.5, 5),
      });
    }
    if (state.particles.length > 240) state.particles.splice(0, state.particles.length - 240);
  }

  function turkeyBox() {
    const t = state.turkey;
    const h = t.ducking && t.grounded ? TURKEY.duckHeight : TURKEY.height;
    return { x: TURKEY.x, y: t.y - h, w: TURKEY.width - 14, h };
  }

  function spawnObstacle() {
    const kind = random.pick(KINDS);
    const s = SHAPES[kind];
    state.obstacles.push({ kind, x: FIELD.width + 60, w: s.w, h: s.h, clear: s.clear, passed: false, hit: false });
    const shrink = Math.min(0.32, (state.speed - RUN.startSpeed) / RUN.topSpeed * 0.32);
    state.nextObstacleIn = random.range(OBSTACLE.gapMin, OBSTACLE.gapMax) * (1 - shrink);
  }

  function spawnCornRow() {
    // A little arc of three cobs, sometimes low, sometimes jump-height.
    const high = random.next() < 0.45;
    const baseY = high ? FIELD.groundY - 168 : FIELD.groundY - 62;
    for (let i = 0; i < 3; i += 1) {
      const lift = high ? Math.sin((i / 2) * Math.PI) * 34 : 0;
      state.corns.push({ x: FIELD.width + 60 + i * 56, y: baseY - lift, taken: false, bob: random.range(0, 6) });
    }
    state.nextCornIn = random.range(620, 1180);
  }

  function reset(newSeed) {
    const fresh = createWorld(newSeed === undefined ? seed : newSeed);
    Object.assign(state, fresh.state);
    return state;
  }

  /** Advance one fixed step. `actions` carries ACT_* flags; returns EVENT_* flags. */
  function step(dt, actions, input) {
    if (state.over) return 0;
    let events = 0;
    state.time += dt;
    state.speed = Math.min(RUN.topSpeed, state.speed + RUN.accelPerSecond * dt);
    const effectiveSpeed = state.stumble > 0 ? state.speed * 0.35 : state.speed;
    state.scroll += effectiveSpeed * dt;
    state.distancePx += effectiveSpeed * dt;
    state.score += effectiveSpeed * dt * SCORE.metersPerPixel * SCORE.perMeter;
    if (state.stumble > 0) state.stumble -= dt;
    if (state.invulnerable > 0) state.invulnerable -= dt;
    if (state.levelFlash > 0) state.levelFlash -= dt;
    if (state.hitFlash > 0) state.hitFlash -= dt;

    // Difficulty tier from speed: purely a display label for the banner
    // and HUD — the speed curve itself is unchanged from v1.
    const tier = Math.min(6, 1 + Math.floor((state.speed - RUN.startSpeed) / 85));
    if (tier > state.level) { state.level = tier; state.levelFlash = 1.4; }

    // Particles drift, fall and fade; dust puffs kick up at the feet.
    for (const p of state.particles) {
      p.age += dt;
      p.x += (p.vx - effectiveSpeed * 0.55) * dt;
      p.y += p.vy * dt;
      p.vy += (p.kind === 'spark' ? -60 : 320) * dt;
      p.rot += dt * 3;
    }
    state.particles = state.particles.filter((p) => p.age < p.life);
    state.dustTimer -= dt;
    if (state.turkey.grounded && state.dustTimer <= 0) {
      state.dustTimer = 0.09;
      burst('dust', TURKEY.x + 26, FIELD.groundY - 2, 1, 40);
    }

    // --- the turkey -------------------------------------------------
    const t = state.turkey;
    t.ducking = Boolean(input && input.duckHeld()) && t.grounded;
    if (actions.jump) {
      if (t.grounded || t.coyote > 0) {
        t.vy = TURKEY.jumpVelocity; t.grounded = false; t.jumpsUsed = 1; t.coyote = 0;
      } else if (t.jumpsUsed === 1) {
        t.vy = TURKEY.doubleJumpVelocity; t.jumpsUsed = 2; // the flap: one double jump
      }
    }
    if (!t.grounded) {
      t.vy += TURKEY.gravity * dt;
      t.y += t.vy * dt;
      if (t.y >= FIELD.groundY) { t.y = FIELD.groundY; t.vy = 0; t.grounded = true; t.jumpsUsed = 0; }
    } else {
      t.coyote = TURKEY.coyoteSeconds;
    }
    if (!t.grounded) t.coyote -= dt;
    t.runPhase += dt * (4 + effectiveSpeed / 42);

    // --- the farmer ---------------------------------------------------
    if (state.invulnerable <= 0) {
      state.farmerGap = Math.min(FARMER.maxGap, state.farmerGap + FARMER.recoverPerSecond * dt);
    }

    // --- spawning -----------------------------------------------------
    state.nextObstacleIn -= effectiveSpeed * dt;
    if (state.nextObstacleIn <= 0) spawnObstacle();
    state.nextCornIn -= effectiveSpeed * dt;
    if (state.nextCornIn <= 0) spawnCornRow();

    // --- obstacles ----------------------------------------------------
    const box = turkeyBox();
    for (const ob of state.obstacles) {
      ob.x -= effectiveSpeed * dt;
      if (ob.hit) continue;
      let hitbox;
      if (ob.kind === KIND_BRANCH) {
        // The low limb band: a standing turkey's head (top at ground-74)
        // clips it, a ducking turkey (top at ground-46) slips under.
        hitbox = { x: ob.x + 8, y: FIELD.groundY - 120, w: ob.w - 16, h: 68 };
      } else if (ob.kind === KIND_MUD) {
        hitbox = { x: ob.x + 6, y: FIELD.groundY - 10, w: ob.w - 12, h: 12 };
      } else {
        hitbox = { x: ob.x + 4, y: FIELD.groundY - ob.h, w: ob.w - 8, h: ob.h };
      }
      const overlap = box.x < hitbox.x + hitbox.w && box.x + box.w > hitbox.x &&
                      box.y < hitbox.y + hitbox.h && box.y + box.h > hitbox.y;
      if (overlap && state.invulnerable <= 0) {
        ob.hit = true;
        state.hearts -= 1;
        state.stumble = RUN.stumbleSeconds;
        state.invulnerable = RUN.invulnerableSeconds;
        state.farmerGap = Math.max(FARMER.minGap, state.farmerGap - FARMER.gainOnHit);
        state.combo = 0;
        state.hitFlash = 0.45;
        burst('feather', TURKEY.x + 48, state.turkey.y - 40, 14, 190);
        events |= EVENT_HIT;
        if (state.hearts <= 0) { state.over = true; events |= EVENT_OVER; }
      } else if (!overlap && !ob.passed && ob.x + ob.w < box.x) {
        ob.passed = true;
        state.score += SCORE.nearMiss; // cleared it clean
        state.combo += 1;
        if (state.combo > state.bestCombo) state.bestCombo = state.combo;
        events |= EVENT_NEAR;
      }
    }
    state.obstacles = state.obstacles.filter((ob) => ob.x + ob.w > -80);

    // --- corn -----------------------------------------------------------
    for (const cob of state.corns) {
      cob.x -= effectiveSpeed * dt;
      if (cob.taken) continue;
      const cx = cob.x, cy = cob.y;
      if (cx > box.x - 18 && cx < box.x + box.w + 18 && cy > box.y - 22 && cy < box.y + box.h + 22) {
        cob.taken = true;
        state.corn += 1;
        state.score += CORN.points;
        state.combo += 1;
        if (state.combo > state.bestCombo) state.bestCombo = state.combo;
        burst('spark', cx, cy, 7, 90);
        events |= EVENT_CORN;
      }
    }
    state.corns = state.corns.filter((cob) => !cob.taken && cob.x > -60);

    return events;
  }

  return { state, step, reset, turkeyBox };
}
