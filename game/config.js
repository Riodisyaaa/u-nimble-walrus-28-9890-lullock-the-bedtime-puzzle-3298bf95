// Lullock's fixed numbers: the puzzle's shape, the pace, and the palette.
// Nothing here moves fast: every speed is chosen so the session feels unhurried.

/** Fixed step the world advances in, seconds. */
export const STEP = 1 / 60;

/** Fireflies to settle, and the hollows waiting for them, one each. */
export const FIREFLY_COUNT = 7;

/** How close, in radians, a firefly must drift to its hollow before it settles. */
export const SNAP_RADIANS = 0.055;

/** The ring turns no faster than this, radians per second, however hard it is dragged. */
export const MAX_TURN_SPEED = 0.55;

/** Arrow keys turn the ring at this gentle rate, radians per second. */
export const KEY_TURN_SPEED = 0.34;

/** Ring radius as a fraction of the smaller canvas side. */
export const RING_RADIUS_FRACTION = 0.31;

/** The seed that fixes the starfield and the fireflies' starting angles. */
export const WORLD_SEED = 20261130;

/** One breath lasts this long, seconds (in and out together). */
export const BREATH_SECONDS = 10;

/** Breaths before the goodnight screen. */
export const BREATH_COUNT = 3;

/** Seconds the goodnight screen rests before it may be restarted. */
export const GOODNIGHT_REST_SECONDS = 4;

/** The night palette: soft low-contrast blues and warm golds that stay readable as they darken. */
export const PALETTE = {
  skyTop: [16, 19, 44],
  skyBottom: [32, 34, 66],
  moon: '#f4ead2',
  moonGlow: 'rgba(244, 234, 210, 0.20)',
  ring: '#8f97c4',
  ringSoft: 'rgba(143, 151, 196, 0.35)',
  hollow: '#5d648c',
  hollowGlow: 'rgba(93, 100, 140, 0.5)',
  fireflyCore: '#ffe9a8',
  fireflyGlow: 'rgba(255, 214, 130, 0.55)',
  settledCore: '#ffd98a',
  settledGlow: 'rgba(255, 205, 120, 0.7)',
  text: '#e8e4f2',
  textSoft: 'rgba(232, 228, 242, 0.62)',
  textFaint: 'rgba(232, 228, 242, 0.38)',
  breathRing: '#c9c2e8',
  breathFill: 'rgba(201, 194, 232, 0.10)',
};
