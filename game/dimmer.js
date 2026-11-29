// The dimmer: as fireflies settle, the night dims and quiets in the same step.
// The level is a single number from 0 (the night at its brightest) to 1 (the
// last firefly home, the room nearly dark), and both the renderer and the
// audio read it, so the picture and the sound dim together.

import { FIREFLY_COUNT } from './config.js';

/** How dark the scene is for a given number of settled fireflies, 0 to 1. */
export function dimLevel(settledCount) {
  return settledCount / FIREFLY_COUNT;
}

/** How loud the ambient hum is, 1 at the start fading to a whisper at the end. */
export function humLevel(settledCount) {
  return 1 - 0.85 * dimLevel(settledCount);
}

/** Mix a colour toward black by the dim level, keeping a floor so nothing vanishes. */
export function dimColour(rgb, level, floor = 0.22) {
  const keep = 1 - level * (1 - floor);
  return rgb.map((channel) => Math.round(channel * keep));
}

/** A css rgb() string for a dimmed colour. */
export function dimColourCss(rgb, level, floor) {
  const [r, g, b] = dimColour(rgb, level, floor);
  return `rgb(${r}, ${g}, ${b})`;
}
