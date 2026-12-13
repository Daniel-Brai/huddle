import type { Size } from '../../common/geometry.types.js';

// Share of the split one key press moves between the focused window and the rest
export const NUDGE_STEP = 0.05;

export const NUDGE_FLOOR = 0.1;

export const MIN_SLOT = 160;

export const MIN_BACKDROP_INSET = 6;

export const NO_MINIMUM: Size = { width: 0, height: 0 };
