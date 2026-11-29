// The closing breathing cue: once the last firefly settles, the puzzle gives
// way to three slow breaths, a circle swelling and shrinking, then goodnight.
// The cue never rushes: one breath is ten seconds, in and out together.

import { BREATH_COUNT, BREATH_SECONDS, GOODNIGHT_REST_SECONDS } from './config.js';

export const BREATH_PHASE_IN = 'in';
export const BREATH_PHASE_OUT = 'out';

/** A fresh breathing cue, not yet started. */
export function createBreathing() {
  return {
    active: false,
    elapsed: 0,
    goodnight: false,
    goodnightElapsed: 0,
  };
}

/** Begin the cue: the first breath starts now. */
export function startBreathing(breathing) {
  breathing.active = true;
  breathing.elapsed = 0;
  breathing.goodnight = false;
  breathing.goodnightElapsed = 0;
}

/** Advance the cue by `step` seconds; the goodnight screen follows the last breath. */
export function stepBreathing(breathing, step) {
  if (!breathing.active) return;
  if (breathing.goodnight) {
    breathing.goodnightElapsed += step;
    return;
  }
  breathing.elapsed += step;
  if (breathing.elapsed >= BREATH_COUNT * BREATH_SECONDS) {
    breathing.goodnight = true;
    breathing.goodnightElapsed = 0;
  }
}

/** Which breath the cue is on, 1-based, and how far through it, 0 to 1. */
export function breathProgress(breathing) {
  const total = BREATH_COUNT * BREATH_SECONDS;
  const clamped = Math.min(breathing.elapsed, total);
  const index = Math.min(BREATH_COUNT, Math.floor(clamped / BREATH_SECONDS) + 1);
  return { breath: index, within: (clamped % BREATH_SECONDS) / BREATH_SECONDS };
}

/** "breathe in" for the first half of a breath, "breathe out" for the second. */
export function breathPhase(breathing) {
  const { within } = breathProgress(breathing);
  return within < 0.5 ? BREATH_PHASE_IN : BREATH_PHASE_OUT;
}

/**
 * The circle's radius as a fraction of its full size: it swells on the in-breath
 * and settles back on the out-breath, eased so it never snaps.
 */
export function breathRadius(breathing) {
  const { within } = breathProgress(breathing);
  const half = within < 0.5 ? within * 2 : (1 - within) * 2;
  const eased = half * half * (3 - 2 * half);
  return 0.45 + 0.55 * eased;
}

/** Whether the goodnight screen may be restarted with a gesture. */
export function goodnightReady(breathing) {
  return breathing.goodnight && breathing.goodnightElapsed >= GOODNIGHT_REST_SECONDS;
}
