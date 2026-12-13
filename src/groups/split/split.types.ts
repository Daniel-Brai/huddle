import type { Axis, Rect } from '../../common/geometry.types.js';

export interface SplitLayout {
    area: Rect;
    axis: Axis;
    weights: readonly number[];
    gap: number;
}

export interface MemberResize {
    index: number;
    before: Rect;
    after: Rect;
}
