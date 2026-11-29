// The screenshot scenes behind ?shot=start|dim|breathe. Each one plays the real
// rules forward from a fresh puzzle, steered by a simple autopilot that turns
// the ring toward the nearest unsettled firefly's hollow, so the frame is what
// a slow session really looks like and the same seed always gives the same frame.

import { STEP } from './config.js';
import { createPuzzle, turnPuzzle, angleDistance, fireflyWorldAngle } from './puzzle.js';
import { startBreathing, stepBreathing } from './breathing.js';
import { SCREEN_BREATHE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Seconds of simulated play behind the dim scene: most fireflies home. */
const DIM_SECONDS = 240;
/** Seconds the autopilot may run before the breathing scene gives up waiting. */
const BREATHE_LIMIT_SECONDS = 900;

/**
 * Turn the ring a little toward the hollow of the first unsettled firefly.
 * The autopilot turns at the same gentle cap a player is held to.
 */
function autopilotTurn(puzzle, step) {
  for (let index = 0; index < puzzle.fireflies.length; index += 1) {
    if (puzzle.fireflies[index].settled) continue;
    const distance = angleDistance(fireflyWorldAngle(puzzle, index), puzzle.hollows[index].angle);
    const wanted = Math.max(-0.5 * step, Math.min(0.5 * step, distance));
    turnPuzzle(puzzle, wanted);
    return;
  }
}

/**
 * Set `state` to the named scene (start, dim or breathe; any other name is start)
 * and return the screen to draw over it.
 */
export function stageShot(name, state, random) {
  state.puzzle = createPuzzle(random);
  state.breathing.active = false;
  state.breathing.elapsed = 0;
  state.breathing.goodnight = false;
  state.breathing.goodnightElapsed = 0;
  if (name !== 'dim' && name !== 'breathe') {
    for (let index = 0; index < 5 / STEP; index += 1) autopilotTurn(state.puzzle, STEP);
    return { screen: SCREEN_TITLE };
  }
  const limit = name === 'breathe' ? BREATHE_LIMIT_SECONDS : DIM_SECONDS;
  for (let index = 0; index < limit / STEP; index += 1) {
    autopilotTurn(state.puzzle, STEP);
    if (name === 'dim' && state.puzzle.settledCount >= 5) break;
    if (name === 'breathe' && state.puzzle.settledCount === state.puzzle.fireflies.length) break;
  }
  if (name === 'breathe') {
    startBreathing(state.breathing);
    // Halfway through the first slow in-breath, the circle wide and rising.
    stepBreathing(state.breathing, 2.5);
    return { screen: SCREEN_BREATHE };
  }
  return { screen: SCREEN_PLAY };
}
