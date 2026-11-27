// Turkey Run — Barn Breakout: every tuning number lives here.
// The world is a fixed 1280x720 stage; render.js scales it to fit any
// window, so gameplay never depends on the player's screen size.

export const FIELD = { width: 1280, height: 720, groundY: 612 };

/** Fixed simulation step: 60 updates per second at any refresh rate. */
export const STEP = 1 / 60;

export const TURKEY = {
  x: 248,            // the turkey's fixed screen x; the world scrolls past it
  width: 96,
  height: 74,
  duckHeight: 46,
  gravity: 2350,
  jumpVelocity: -1080,
  doubleJumpVelocity: -920,
  coyoteSeconds: 0.09,
};

export const RUN = {
  startSpeed: 275,   // px per second when the gate bursts open
  topSpeed: 640,
  accelPerSecond: 7.5,
  stumbleSeconds: 0.55,
  invulnerableSeconds: 1.4,
};

export const HEARTS = 3;

/** The farmer gains ground after every stumble and drifts back while you run clean. */
export const FARMER = {
  startGap: 168,     // px behind the turkey
  minGap: 26,
  maxGap: 215,
  gainOnHit: 62,
  recoverPerSecond: 9,
};

export const OBSTACLE = {
  firstDelay: 1.15,  // seconds before the first obstacle appears
  gapMin: 430,       // px between obstacles, shrinking as speed rises
  gapMax: 760,
};

export const CORN = { points: 25, magnetBonus: 5 };

export const SCORE = { perMeter: 1, nearMiss: 10, metersPerPixel: 0.055 };

export const PALETTE = {
  skyTop: '#7ec8e3',
  skyBottom: '#f7e3ac',
  sun: '#ffd94d',
  hillFar: '#8fbf6f',
  hillNear: '#6aa84f',
  field: '#c99a4a',
  fieldDark: '#b5853a',
  dirt: '#9c6b30',
  barn: '#b23a2e',
  barnRoof: '#7e2a21',
  fence: '#e8dcc0',
  hay: '#e8b93e',
  hayDark: '#c9952a',
  crate: '#a4713a',
  crateDark: '#7d5527',
  mud: '#6b4a26',
  branch: '#5d7a3a',
  turkeyBody: '#8a5230',
  turkeyDark: '#6e3f22',
  tailA: '#c1442e',
  tailB: '#e8873a',
  tailC: '#3f7fbf',
  head: '#e8e2d4',
  beak: '#f2a03c',
  wattle: '#d93b30',
  farmerShirt: '#3f6fb5',
  farmerPants: '#4a4a55',
  farmerSkin: '#e8b48c',
  farmerHat: '#e8c85a',
  corn: '#ffd94d',
  cornHusk: '#5d9c46',
  ink: '#2b1c10',
  paper: '#fff7e0',
  panel: 'rgba(43,28,16,0.82)',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

export const BEST_KEY = 'turkey-run-barn-breakout.best';
