import type { Rect } from '../../common/geometry.types.js';

export interface StackPlacement {
    area: Rect;
    restore: Rect | null;
}
