// The Moonlight Ring: one slow rotating puzzle. Seven fireflies ride the ring;
// seven hollows wait on it, fixed to the night. Turning the ring carries each
// firefly toward its hollow; when one drifts close enough it settles there, glows
// softly, and stays put while the ring keeps turning beneath it.
//
// No score, no timer, no fail state: a firefly that misses its hollow simply
// comes around again on the next slow turn.

import { FIREFLY_COUNT, SNAP_RADIANS } from './config.js';

export const EVENT_SETTLED = 1;
export const EVENT_ALL_SETTLED = 2;

/** Two turns of the circle, so a firefly never runs out of room to drift. */
const TAU = Math.PI * 2;

/** The smallest signed distance between two angles, in (-PI, PI]. */
export function angleDistance(from, to) {
  let d = (to - from) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d <= -Math.PI) d += TAU;
  return d;
}

/**
 * Build the puzzle from a seeded random source. The hollows sit evenly around
 * the ring with a gentle offset each; the fireflies start scattered, each a
 * good slow turn away from its hollow.
 */
export function createPuzzle(random) {
  const hollows = [];
  const fireflies = [];
  const offset = random() * TAU;
  for (let index = 0; index < FIREFLY_COUNT; index += 1) {
    const hollowAngle = offset + (index / FIREFLY_COUNT) * TAU;
    hollows.push({ angle: hollowAngle, filled: false });
    // Start each firefly well away from its hollow, so the first settle takes a real turn.
    const startAngle = hollowAngle + Math.PI * (0.55 + random() * 0.8) * (random() < 0.5 ? 1 : -1);
    fireflies.push({ angle: startAngle, settled: false, settleGlow: 0 });
  }
  return {
    angle: 0,
    hollows,
    fireflies,
    settledCount: 0,
  };
}

/** Reset the puzzle to a fresh night with the same seeded layout. */
export function resetPuzzle(puzzle, random) {
  const fresh = createPuzzle(random);
  puzzle.angle = fresh.angle;
  puzzle.hollows = fresh.hollows;
  puzzle.fireflies = fresh.fireflies;
  puzzle.settledCount = fresh.settledCount;
}

/**
 * Turn the ring by `delta` radians and settle any firefly that has drifted onto
 * its hollow. Returns EVENT_SETTLED when one settles, EVENT_ALL_SETTLED as well
 * when it was the last.
 */
export function turnPuzzle(puzzle, delta) {
  puzzle.angle = (puzzle.angle + delta) % TAU;
  let events = 0;
  for (let index = 0; index < puzzle.fireflies.length; index += 1) {
    const firefly = puzzle.fireflies[index];
    if (firefly.settled) continue;
    const hollow = puzzle.hollows[index];
    const worldAngle = puzzle.angle + firefly.angle;
    if (Math.abs(angleDistance(worldAngle, hollow.angle)) <= SNAP_RADIANS) {
      firefly.settled = true;
      firefly.settleGlow = 1;
      hollow.filled = true;
      puzzle.settledCount += 1;
      events |= EVENT_SETTLED;
      if (puzzle.settledCount === puzzle.fireflies.length) events |= EVENT_ALL_SETTLED;
    }
  }
  return events;
}

/** The world angle of a firefly on the ring, settled ones resting in their hollow. */
export function fireflyWorldAngle(puzzle, index) {
  const firefly = puzzle.fireflies[index];
  if (firefly.settled) return puzzle.hollows[index].angle;
  return puzzle.angle + firefly.angle;
}

/** Ease the settle glow of each firefly toward its resting shimmer. */
export function fadeSettleGlow(puzzle, step) {
  for (const firefly of puzzle.fireflies) {
    if (firefly.settled && firefly.settleGlow > 0.25) {
      firefly.settleGlow = Math.max(0.25, firefly.settleGlow - step * 0.35);
    }
  }
}
