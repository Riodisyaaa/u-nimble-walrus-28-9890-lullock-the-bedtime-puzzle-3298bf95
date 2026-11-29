// Input: the ring turns by dragging it in a slow circle, or by holding the
// Left and Right arrow keys. Dragging is capped, so even a fast hand turns
// the ring gently — the puzzle never hurries.

import { KEY_TURN_SPEED, MAX_TURN_SPEED } from './config.js';

export const ACTION_BEGIN = 1;
export const ACTION_MUTE = 2;

/**
 * Attach input to the canvas. `onTurn(delta)` receives each gentle turn in
 * radians; `takeActions()` returns the actions queued since the last call.
 */
export function createInput(canvas, onTurn) {
  let actions = 0;
  let dragging = false;
  let lastAngle = 0;
  let lastTime = 0;
  const keys = new Set();

  function angleOf(event) {
    const rect = canvas.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.58;
    return Math.atan2(event.clientY - cy, event.clientX - cx);
  }

  function pointerDown(event) {
    dragging = true;
    lastAngle = angleOf(event);
    lastTime = performance.now();
    canvas.classList.add('dragging');
    canvas.setPointerCapture(event.pointerId);
    actions |= ACTION_BEGIN;
  }

  function pointerMove(event) {
    if (!dragging) return;
    const now = performance.now();
    const angle = angleOf(event);
    let delta = angle - lastAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    // Cap the turn rate: a fast drag still turns the ring slowly.
    const elapsed = Math.max(1, now - lastTime) / 1000;
    const capped = Math.max(-MAX_TURN_SPEED * elapsed, Math.min(MAX_TURN_SPEED * elapsed, delta));
    lastAngle = angle;
    lastTime = now;
    onTurn(capped);
  }

  function pointerUp() {
    dragging = false;
    canvas.classList.remove('dragging');
  }

  function keyDown(event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      keys.add(event.key);
      event.preventDefault();
    } else if (event.key === 'm' || event.key === 'M') {
      actions |= ACTION_MUTE;
    } else {
      actions |= ACTION_BEGIN;
    }
  }

  function keyUp(event) {
    keys.delete(event.key);
  }

  canvas.addEventListener('pointerdown', pointerDown);
  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerup', pointerUp);
  canvas.addEventListener('pointercancel', pointerUp);
  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);

  /** The turn the held arrow keys ask for over `step` seconds. */
  function keyTurn(step) {
    let delta = 0;
    if (keys.has('ArrowLeft')) delta -= KEY_TURN_SPEED * step;
    if (keys.has('ArrowRight')) delta += KEY_TURN_SPEED * step;
    return delta;
  }

  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  return { keyTurn, takeActions };
}
