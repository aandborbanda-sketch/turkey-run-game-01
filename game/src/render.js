// All drawing: a sunny farm valley scrolling in parallax, the turkey and
// the farmer drawn from shapes (no image files), the HUD, and the three
// screens — title, play (with pause) and game over.

import { FARMER, FIELD, FONT, HEARTS, PALETTE as P, RUN, TURKEY } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawTurkey(ctx, x, groundY, opts) {
  const { ducking = false, phase = 0, airborne = false, flap = 0, caught = false } = opts;
  const bodyH = ducking ? 40 : 62;
  const bodyY = groundY - bodyH;
  ctx.save();
  ctx.translate(x, 0);
  if (caught) { ctx.translate(46, groundY - 30); ctx.rotate(-0.5); ctx.translate(-46, -(groundY - 30)); }
  // tail fan, each feather tipped with a darker band
  const tail = [[-6, -46, P.tailA, -0.9], [2, -58, P.tailB, -0.45], [10, -62, P.tailC, 0], [16, -54, P.tailB, 0.45]];
  for (const [tx, ty, colour, tilt] of tail) {
    ctx.save(); ctx.translate(10, bodyY + 30); ctx.rotate(tilt + Math.sin(phase * 2 + tx) * 0.05);
    ctx.fillStyle = colour; ctx.beginPath(); ctx.ellipse(tx - 4, ty + 34, 11, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(43,28,16,0.55)'; ctx.beginPath(); ctx.ellipse(tx - 4, ty + 12, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff7e0'; ctx.beginPath(); ctx.ellipse(tx - 4, ty + 7, 11, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // legs
  ctx.strokeStyle = P.beak; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const stride = airborne ? 10 : Math.sin(phase * 6) * 15;
  ctx.beginPath(); ctx.moveTo(44, groundY - 16); ctx.lineTo(44 + stride, groundY - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(62, groundY - 16); ctx.lineTo(62 - stride, groundY - 2); ctx.stroke();
  // body
  ctx.fillStyle = P.turkeyBody;
  ctx.beginPath(); ctx.ellipse(52, bodyY + 30, 46, bodyH / 2 + 8, ducking ? 0.12 : -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.turkeyDark;
  ctx.beginPath(); ctx.ellipse(40, bodyY + 36, 30, bodyH / 3, 0, 0, Math.PI * 2); ctx.fill();
  // wing (flaps on the double jump)
  ctx.save(); ctx.translate(52, bodyY + 26); ctx.rotate(airborne ? -0.5 - flap * 0.5 : 0.18);
  ctx.fillStyle = '#a06838'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  // neck + head
  ctx.strokeStyle = '#7d9bb5'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(88, bodyY + 22); ctx.quadraticCurveTo(102, bodyY + 2, 108, bodyY - (ducking ? 2 : 12)); ctx.stroke();
  ctx.fillStyle = P.head; ctx.beginPath(); ctx.arc(110, bodyY - (ducking ? 6 : 16), 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(115, bodyY - (ducking ? 10 : 20), 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(116.2, bodyY - (ducking ? 11.2 : 21.2), 1.3, 0, Math.PI * 2); ctx.fill();
  // the breakout bandana: a red knot at the neck and a tail that streams
  // behind in the wind of the run (our hero has a look, and it is this)
  const hy = bodyY - (ducking ? 6 : 16);
  ctx.strokeStyle = '#d93b30'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(99, hy + 12); ctx.quadraticCurveTo(88, hy + 16, 84, hy + 10); ctx.stroke();
  ctx.fillStyle = '#d93b30';
  ctx.beginPath();
  const wave = Math.sin(phase * 7) * 5;
  ctx.moveTo(86, hy + 8); ctx.quadraticCurveTo(66, hy + 4 + wave, 52, hy + 12 + wave);
  ctx.quadraticCurveTo(68, hy + 16, 84, hy + 16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b02a20'; ctx.beginPath(); ctx.arc(101, hy + 11, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.beak; ctx.beginPath();
  const by = bodyY - (ducking ? 6 : 16);
  ctx.moveTo(122, by - 3); ctx.lineTo(140, by + 2); ctx.lineTo(122, by + 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.wattle; ctx.beginPath(); ctx.ellipse(124, by + 10, 5, 9, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawFarmer(ctx, x, groundY, phase, reaching) {
  ctx.save(); ctx.translate(x, groundY);
  ctx.strokeStyle = P.farmerPants; ctx.lineWidth = 9; ctx.lineCap = 'round';
  const stride = Math.sin(phase * 7) * 17;
  ctx.beginPath(); ctx.moveTo(16, -52); ctx.lineTo(16 + stride, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(30, -52); ctx.lineTo(30 - stride, -2); ctx.stroke();
  // boots on the stride feet
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(16 + stride - 8, -8, 17, 8); ctx.fillRect(30 - stride - 8, -8, 17, 8);
  ctx.fillStyle = P.farmerShirt; roundRect(ctx, 0, -104, 46, 56, 9); ctx.fill();
  // overalls: bib, straps and a pocket over the shirt
  ctx.fillStyle = '#33507e'; ctx.fillRect(8, -78, 30, 30);
  ctx.fillRect(10, -104, 7, 28); ctx.fillRect(29, -104, 7, 28);
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(18, -66, 10, 8);
  ctx.strokeStyle = P.farmerSkin; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(42, -96); ctx.lineTo(reaching ? 86 : 58, -78 + Math.sin(phase * 7) * 5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -96); ctx.lineTo(-12, -72); ctx.stroke();
  // pitchfork in the back hand
  ctx.strokeStyle = '#8a8f99'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-12, -72); ctx.lineTo(-26, -128); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-34, -128); ctx.lineTo(-18, -128); ctx.moveTo(-30, -128); ctx.lineTo(-30, -142); ctx.moveTo(-22, -128); ctx.lineTo(-22, -142); ctx.stroke();
  ctx.fillStyle = P.farmerSkin; ctx.beginPath(); ctx.arc(23, -118, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.farmerHat; ctx.beginPath(); ctx.ellipse(23, -128, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
  roundRect(ctx, 10, -142, 26, 12, 4); ctx.fill();
  ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(29, -119, 2.6, 0, Math.PI * 2); ctx.fill();
  // one very determined eyebrow, angled at the turkey
  ctx.strokeStyle = '#5a4028'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(22, -127); ctx.lineTo(33, -124); ctx.stroke();
  ctx.restore();
}

function drawObstacle(ctx, ob, groundY) {
  ctx.save(); ctx.translate(ob.x, groundY);
  if (ob.kind === 'fence') {
    ctx.fillStyle = P.fence;
    ctx.fillRect(-2, -78, 30, 10); ctx.fillRect(-2, -48, 30, 10); ctx.fillRect(8, -84, 10, 84);
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(8, -84, 3, 84);
  } else if (ob.kind === 'hay') {
    ctx.fillStyle = P.hay; ctx.beginPath(); ctx.arc(42, -31, 33, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.hayDark; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(42, -31, 22, 0.4, 2.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(42, -31, 11, 2.2, 4.6); ctx.stroke();
  } else if (ob.kind === 'crate') {
    ctx.fillStyle = P.crate; ctx.fillRect(0, -104, 68, 104);
    ctx.strokeStyle = P.crateDark; ctx.lineWidth = 6; ctx.strokeRect(3, -101, 62, 98);
    ctx.beginPath(); ctx.moveTo(3, -101); ctx.lineTo(65, -3); ctx.moveTo(65, -101); ctx.lineTo(3, -3); ctx.stroke();
    ctx.fillStyle = P.hay; ctx.fillRect(6, -116, 56, 14);
  } else if (ob.kind === 'mud') {
    ctx.fillStyle = P.mud; ctx.beginPath(); ctx.ellipse(59, -4, 60, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(38, -6, 16, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  } else if (ob.kind === 'branch') {
    // An apple tree whose lowest limb hangs at head height: the canopy
    // drawn here is the hitbox band in world.js (ground-120 to ground-52).
    ctx.fillStyle = '#7a5a34'; ctx.fillRect(-26, -groundY, 18, groundY);
    ctx.fillStyle = P.branch; ctx.beginPath(); ctx.ellipse(30, -196, 72, 42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(34, -118, 82, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4c6a2e'; ctx.beginPath(); ctx.ellipse(52, -104, 54, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b23a2e';
    for (const ax of [2, 36, 68]) { ctx.beginPath(); ctx.arc(ax, -112 + (ax % 3) * 5, 7, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}

function drawCorn(ctx, cob, time) {
  const y = cob.y + Math.sin(time * 3 + cob.bob) * 4;
  ctx.save(); ctx.translate(cob.x, y); ctx.rotate(0.5);
  ctx.fillStyle = P.cornHusk; ctx.beginPath(); ctx.ellipse(-4, 10, 7, 13, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.corn; roundRect(ctx, -9, -17, 18, 30, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(160,110,10,0.55)'; ctx.lineWidth = 1.6;
  for (let i = -1; i <= 1; i += 1) { ctx.beginPath(); ctx.moveTo(i * 6, -15); ctx.lineTo(i * 6, 11); ctx.stroke(); }
  ctx.restore();
}

/** Blend two #rrggbb colours, t in [0,1]. */
function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
}

function drawBackground(ctx, state, screen) {
  // The sky warms toward sunset as the difficulty tier rises: morning
  // blue at level 1, full golden dusk at level 6.
  const dusk = Math.min(1, ((state.level || 1) - 1) / 5);
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, mix(P.skyTop, '#5a6fb0', dusk));
  g.addColorStop(0.45, mix('#a8d8ea', '#e88a5a', dusk));
  g.addColorStop(0.62, mix(P.skyBottom, '#ffc46b', dusk));
  g.addColorStop(0.621, P.field);
  g.addColorStop(1, P.fieldDark);
  ctx.fillStyle = g; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // sun + clouds (the sun sinks and swells as dusk deepens)
  ctx.fillStyle = mix(P.sun, '#ff9a3c', dusk);
  ctx.beginPath(); ctx.arc(1120, 96 + dusk * 90, 46 + dusk * 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  const cloudOff = -(state.scroll * 0.08) % 460;
  for (let i = 0; i < 4; i += 1) {
    const cx = cloudOff + i * 460 + 140, cy = 70 + (i % 2) * 52;
    ctx.beginPath(); ctx.ellipse(cx, cy, 58, 20, 0, 0, Math.PI * 2); ctx.ellipse(cx + 34, cy + 6, 42, 15, 0, 0, Math.PI * 2); ctx.fill();
  }
  // far hills + a barn that scrolls slowly by
  ctx.fillStyle = P.hillFar; ctx.beginPath(); ctx.moveTo(0, FIELD.groundY - 118);
  for (let x = 0; x <= FIELD.width; x += 80) ctx.lineTo(x, FIELD.groundY - 118 - Math.sin((x + state.scroll * 0.15) / 210) * 34);
  ctx.lineTo(FIELD.width, FIELD.groundY); ctx.lineTo(0, FIELD.groundY); ctx.fill();
  const barnX = 880 - (state.scroll * 0.3) % 1500;
  ctx.fillStyle = P.barn; ctx.fillRect(barnX, FIELD.groundY - 196, 150, 128);
  ctx.fillStyle = P.barnRoof; ctx.beginPath(); ctx.moveTo(barnX - 12, FIELD.groundY - 196); ctx.lineTo(barnX + 75, FIELD.groundY - 252); ctx.lineTo(barnX + 162, FIELD.groundY - 196); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff2d8'; ctx.fillRect(barnX + 52, FIELD.groundY - 142, 46, 74);
  ctx.strokeStyle = P.barnRoof; ctx.lineWidth = 5; ctx.strokeRect(barnX + 52, FIELD.groundY - 142, 46, 74);
  ctx.beginPath(); ctx.moveTo(barnX + 52, FIELD.groundY - 142); ctx.lineTo(barnX + 98, FIELD.groundY - 68); ctx.moveTo(barnX + 98, FIELD.groundY - 142); ctx.lineTo(barnX + 52, FIELD.groundY - 68); ctx.stroke();
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(barnX + 63, FIELD.groundY - 182, 24, 24); // lit loft window
  // a windmill turning slowly, further away (slower parallax, smaller)
  const millX = 300 - (state.scroll * 0.18) % 1700;
  ctx.strokeStyle = '#6b4a3a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(millX, FIELD.groundY - 60); ctx.lineTo(millX + 16, FIELD.groundY - 208); ctx.lineTo(millX + 32, FIELD.groundY - 60); ctx.stroke();
  ctx.save(); ctx.translate(millX + 16, FIELD.groundY - 208); ctx.rotate(state.time * 0.7);
  ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 5;
  for (let i = 0; i < 4; i += 1) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -44); ctx.stroke(); ctx.fillStyle = 'rgba(232,220,192,0.9)'; ctx.fillRect(-9, -44, 18, 26); }
  ctx.restore();
  // a tree line between the hills and the field (mid parallax)
  const treeOff = -(state.scroll * 0.45) % 260;
  for (let x = treeOff - 260; x < FIELD.width + 260; x += 260) {
    const tx = x + 120, th = 74 + ((x * 7) % 23);
    ctx.fillStyle = '#7a5a34'; ctx.fillRect(tx - 5, FIELD.groundY - th + 26, 10, th - 26);
    ctx.fillStyle = '#4c7a34';
    ctx.beginPath(); ctx.arc(tx, FIELD.groundY - th, 34, 0, Math.PI * 2); ctx.arc(tx - 24, FIELD.groundY - th + 16, 24, 0, Math.PI * 2); ctx.arc(tx + 24, FIELD.groundY - th + 16, 24, 0, Math.PI * 2); ctx.fill();
  }
  // near field rows
  ctx.strokeStyle = 'rgba(120,78,28,0.35)'; ctx.lineWidth = 5;
  const rowOff = -(state.scroll) % 92;
  for (let x = rowOff; x < FIELD.width; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, FIELD.groundY + 18); ctx.lineTo(x - 26, FIELD.height); ctx.stroke();
  }
  // ground line + fence posts rushing past
  ctx.fillStyle = P.dirt; ctx.fillRect(0, FIELD.groundY, FIELD.width, 6);
  ctx.fillStyle = P.fence;
  const postOff = -(state.scroll * 1) % 150;
  for (let x = postOff; x < FIELD.width; x += 150) ctx.fillRect(x, FIELD.groundY - 30, 8, 30);
  ctx.fillRect(0, FIELD.groundY - 24, FIELD.width, 5);
  if (screen === SCREEN_TITLE) return;
}

function panel(ctx, w, h) {
  ctx.fillStyle = P.panel; roundRect(ctx, FIELD.width / 2 - w / 2, FIELD.height / 2 - h / 2, w, h, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(255,247,224,0.35)'; ctx.lineWidth = 2; roundRect(ctx, FIELD.width / 2 - w / 2, FIELD.height / 2 - h / 2, w, h, 22); ctx.stroke();
}
function text(ctx, str, x, y, size, colour, align = 'center', weight = 700) {
  ctx.fillStyle = colour; ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y);
}

/** The title a run earns on the result screen, by score. */
export function rankTitle(score) {
  if (score >= 1500) return 'LEGENDARY ESCAPEE';
  if (score >= 1000) return 'BARN BREAKOUT ARTIST';
  if (score >= 600) return 'SLIPPERY TURKEY';
  if (score >= 300) return 'PLUCKY RUNNER';
  if (score >= 120) return 'WARM-UP WING';
  return 'SOUP MATERIAL';
}

function drawParticles(ctx, state) {
  for (const p of state.particles || []) {
    const fade = 1 - p.age / p.life;
    ctx.save(); ctx.globalAlpha = Math.max(0, fade); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    if (p.kind === 'feather') {
      ctx.fillStyle = '#e8873a'; ctx.beginPath(); ctx.ellipse(0, 0, p.size * 0.55, p.size, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff7e0'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, p.size); ctx.lineTo(0, -p.size); ctx.stroke();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = '#ffe873'; ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(190,150,95,0.8)'; ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(state, screen, best, newBest = false) {
    ctx.save();
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    ctx.translate((canvas.width - FIELD.width * scale) / 2, (canvas.height - FIELD.height * scale) / 2);
    ctx.scale(scale, scale);
    drawBackground(ctx, state, screen);

    for (const cob of state.corns) drawCorn(ctx, cob, state.time);
    for (const ob of state.obstacles) drawObstacle(ctx, ob, FIELD.groundY);

    const farmerX = TURKEY.x - state.farmerGap - 40;
    const caught = screen === SCREEN_OVER;
    if (screen !== SCREEN_TITLE) drawFarmer(ctx, farmerX, FIELD.groundY, state.turkey.runPhase, caught || state.farmerGap < 90);

    const blink = state.invulnerable > 0 && Math.floor(state.time * 12) % 2 === 0 && screen === SCREEN_PLAY;
    if (!blink) {
      drawTurkey(ctx, TURKEY.x, state.turkey.y, {
        ducking: state.turkey.ducking, phase: state.turkey.runPhase,
        airborne: !state.turkey.grounded, flap: state.turkey.jumpsUsed, caught,
      });
    } else {
      ctx.globalAlpha = 0.35;
      drawTurkey(ctx, TURKEY.x, state.turkey.y, { ducking: state.turkey.ducking, phase: state.turkey.runPhase, airborne: !state.turkey.grounded, flap: 0 });
      ctx.globalAlpha = 1;
    }

    drawParticles(ctx, state);

    // a red edge flash the moment a feather is lost
    if (state.hitFlash > 0 && screen === SCREEN_PLAY) {
      const a = Math.min(0.4, state.hitFlash * 0.9);
      const vg = ctx.createRadialGradient(640, 360, 300, 640, 360, 760);
      vg.addColorStop(0, 'rgba(200,40,30,0)'); vg.addColorStop(1, `rgba(200,40,30,${a})`);
      ctx.fillStyle = vg; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }

    // HUD
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED || screen === SCREEN_OVER) {
      ctx.fillStyle = 'rgba(43,28,16,0.55)'; roundRect(ctx, 18, 16, 372, 62, 14); ctx.fill();
      text(ctx, `SCORE ${Math.floor(state.score)}`, 36, 48, 30, P.paper, 'left', 800);
      text(ctx, `🌽 ${state.corn}`, 268, 48, 26, P.paper, 'left');
      // Feather icons, drawn as shapes: an emoji here renders as a blank
      // box on systems without a colour emoji font for U+1FAB6.
      for (let i = 0; i < HEARTS; i += 1) {
        const fx = 1148 + i * 44, fy = 42;
        ctx.save(); ctx.translate(fx, fy); ctx.rotate(0.6);
        ctx.fillStyle = i < state.hearts ? '#e8873a' : 'rgba(255,247,224,0.25)';
        ctx.beginPath(); ctx.ellipse(0, 0, 9, 17, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = i < state.hearts ? '#fff7e0' : 'rgba(255,247,224,0.35)';
        ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 15); ctx.lineTo(0, -15); ctx.stroke();
        ctx.restore();
      }
      // farmer-gap meter
      ctx.fillStyle = 'rgba(43,28,16,0.55)'; roundRect(ctx, 922, 62, 322, 26, 12); ctx.fill();
      const frac = (state.farmerGap - FARMER.minGap) / (FARMER.maxGap - FARMER.minGap);
      ctx.fillStyle = frac < 0.3 ? '#e5534b' : '#8fd14f';
      roundRect(ctx, 928, 68, Math.max(10, 310 * frac), 14, 7); ctx.fill();
      text(ctx, 'FARMER', 1083, 104, 15, P.ink, 'center', 800);
      text(ctx, `BEST ${Math.max(best, Math.floor(state.score))}`, FIELD.width - 36, 128, 20, P.ink, 'right', 800);
      text(ctx, `${Math.floor(state.distancePx * 0.055)} m  ·  SPEED x${(state.speed / RUN.startSpeed).toFixed(1)}  ·  Lv ${state.level || 1}`, 36, 100, 19, P.ink, 'left', 700);
      if ((state.combo || 0) >= 3) {
        const pop = 1 + Math.min(0.35, state.combo * 0.03);
        ctx.save(); ctx.translate(640, 52); ctx.scale(pop, pop);
        ctx.fillStyle = 'rgba(43,28,16,0.55)'; roundRect(ctx, -104, -24, 208, 48, 14); ctx.fill();
        text(ctx, `COMBO ×${state.combo}`, 0, 2, 27, '#ffd94d', 'center', 900);
        ctx.restore();
      }
    }

    // difficulty banner, shown for a moment when the tier rises
    if (screen === SCREEN_PLAY && state.levelFlash > 0) {
      const a = Math.min(1, state.levelFlash / 0.35);
      ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(179,58,46,0.88)'; roundRect(ctx, FIELD.width / 2 - 190, 150, 380, 58, 16); ctx.fill();
      text(ctx, `⚠ SPEED UP — LEVEL ${state.level} ⚠`, FIELD.width / 2, 180, 27, '#fff7e0', 'center', 900);
      ctx.restore();
    }

    if (screen === SCREEN_TITLE) {
      drawTurkey(ctx, 470, FIELD.groundY, { phase: state.time * 1.4 });
      drawFarmer(ctx, 268, FIELD.groundY, state.time * 1.4, true);
      panel(ctx, 880, 372);
      text(ctx, 'TURKEY RUN', FIELD.width / 2, 238, 84, '#ffd94d', 'center', 900);
      text(ctx, '— BARN BREAKOUT —', FIELD.width / 2, 302, 30, P.paper, 'center', 800);
      text(ctx, 'Thanksgiving is coming. The farmer is coming faster.', FIELD.width / 2, 356, 24, P.paper);
      text(ctx, 'SPACE / TAP — jump (twice to flap)      ↓ — duck under branches', FIELD.width / 2, 400, 21, '#f3d9a4');
      text(ctx, 'Grab corn 🌽 for +25  ·  Clear obstacles clean for +10', FIELD.width / 2, 432, 21, '#f3d9a4');
      text(ctx, 'Three stumbles and you are caught', FIELD.width / 2, 462, 21, '#f3d9a4');
      text(ctx, 'PRESS SPACE OR TAP TO RUN', FIELD.width / 2, 500, 28, '#8fd14f', 'center', 900);
      if (best > 0) text(ctx, `BEST ${best}`, FIELD.width / 2, 536, 20, P.paper);
    }
    if (screen === SCREEN_PAUSED) {
      panel(ctx, 420, 200);
      text(ctx, 'PAUSED', FIELD.width / 2, 330, 46, P.paper, 'center', 900);
      text(ctx, 'P or Esc to keep running', FIELD.width / 2, 382, 21, '#f3d9a4');
    }
    if (screen === SCREEN_OVER) {
      const score = Math.floor(state.score);
      panel(ctx, 680, 408);
      text(ctx, 'CAUGHT!', FIELD.width / 2, 224, 62, '#ff7a6b', 'center', 900);
      text(ctx, 'The farmer finally got his Thanksgiving turkey… almost.', FIELD.width / 2, 274, 20, P.paper);
      text(ctx, `SCORE  ${score}`, FIELD.width / 2, 320, 38, '#ffd94d', 'center', 900);
      if (newBest && score > 0) {
        ctx.fillStyle = '#8fd14f'; roundRect(ctx, FIELD.width / 2 - 92, 344, 184, 34, 17); ctx.fill();
        text(ctx, '★ NEW BEST! ★', FIELD.width / 2, 362, 21, '#2b1c10', 'center', 900);
      }
      text(ctx, `BEST ${Math.max(best, score)}`, FIELD.width / 2, 404, 22, P.paper, 'center', 800);
      text(ctx, `${Math.floor(state.distancePx * 0.055)} m escaped  ·  🌽 ${state.corn} corn  ·  BEST COMBO ×${state.bestCombo || 0}  ·  LEVEL ${state.level || 1}`, FIELD.width / 2, 438, 21, '#f3d9a4');
      ctx.strokeStyle = 'rgba(255,247,224,0.3)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(FIELD.width / 2 - 240, 462); ctx.lineTo(FIELD.width / 2 + 240, 462); ctx.stroke();
      text(ctx, 'TITLE EARNED', FIELD.width / 2, 486, 15, '#8b93a3', 'center', 800);
      text(ctx, rankTitle(score), FIELD.width / 2, 516, 30, '#e8873a', 'center', 900);
      text(ctx, 'PRESS SPACE OR TAP TO RUN AGAIN', FIELD.width / 2, 550, 23, '#8fd14f', 'center', 900);
    }
    ctx.restore();
  }
  return { draw };
}
