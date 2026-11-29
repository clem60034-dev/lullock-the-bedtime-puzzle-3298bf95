// Lullock tuning: one slow wheel, three quiet turns, then a breath.
// Every number here is chosen so nothing ever moves fast or jumps.
export const FIELD = { width: 1280, height: 720 };
export const WHEEL = { cx: 640, cy: 402, outer: 240, inner: 110, petals: 8 };
export const TURN = {
  // The wheel is deliberately sluggish: it follows the hand at a fraction
  // of the drag, and never spins faster than this, however hard you pull.
  follow: 0.22,
  maxSpeed: 0.55, // radians per second
  snapTolerance: 0.09, // radians from the moon marker counts as settled
  settleHold: 0.9, // seconds held inside tolerance before a petal locks
};
// The three petals to settle, in order: gold, rose, then sage.
export const TARGETS = [0, 3, 5];
export const PETAL_COLORS = [
  '#e8b64c', '#d98a5f', '#c98a8a', '#b98a5f',
  '#a8a06a', '#8fae7e', '#7fa8a0', '#8a9ab8',
];
export const PETAL_NAMES = [
  'gold', 'ember', 'rose', 'clay', 'straw', 'sage', 'teal', 'dusk',
];
// Amber dusk at the start, deep night blue by the last turn.
export const SKY_START = [52, 38, 24];
export const SKY_END = [10, 14, 34];
export const BREATH = { inhale: 4, hold: 7, exhale: 8, cycles: 2 };
export const LULLABY = [523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25];
export const FONT = 'Georgia, "Times New Roman", serif';
