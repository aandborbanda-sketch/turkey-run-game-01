// Keyboard, touch and on-screen-button input.
// Held state (ducking) is read every step; one-shot presses (jump, start,
// pause) are queued as flags and consumed exactly once, so a press that
// lands between two frames is never lost and never double-counted.

export const ACT_JUMP = 1;
export const ACT_CONFIRM = 2;
export const ACT_PAUSE = 4;

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const CONFIRM_KEYS = new Set(['Enter']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);
const DUCK_KEYS = new Set(['ArrowDown', 'KeyS']);

export function createInput(canvas) {
  let duckHeld = false;
  let queued = 0;

  window.addEventListener('keydown', (event) => {
    if (JUMP_KEYS.has(event.code)) {
      if (!event.repeat) queued |= ACT_JUMP | ACT_CONFIRM;
    } else if (DUCK_KEYS.has(event.code)) {
      duckHeld = true;
    } else if (CONFIRM_KEYS.has(event.code)) {
      if (!event.repeat) queued |= ACT_CONFIRM;
    } else if (PAUSE_KEYS.has(event.code)) {
      if (!event.repeat) queued |= ACT_PAUSE;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (DUCK_KEYS.has(event.code)) duckHeld = false;
  });
  window.addEventListener('blur', () => { duckHeld = false; });

  // Touch: a tap on the upper part of the field jumps, on the lower part
  // ducks while held. The HTML buttons call the same two functions.
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const y = (event.clientY - rect.top) / Math.max(1, rect.height);
    if (y < 0.62) queued |= ACT_JUMP | ACT_CONFIRM;
    else duckHeld = true;
  });
  window.addEventListener('pointerup', () => { duckHeld = false; });
  window.addEventListener('pointercancel', () => { duckHeld = false; });

  return {
    duckHeld() { return duckHeld; },
    pressJump() { queued |= ACT_JUMP | ACT_CONFIRM; },
    setDuck(held) { duckHeld = held; },
    takeActions() { const taken = queued; queued = 0; return taken; },
  };
}
