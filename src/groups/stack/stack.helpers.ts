import { sameRect } from '../../common/geometry.helpers.js';
import type { Rect } from '../../common/geometry.types.js';
import type { StackPlacement } from './stack.types.js';

export function contentBelowStrip(area: Rect, strip: number): Rect {
    return { x: area.x, y: area.y + strip, width: area.width, height: area.height - strip };
}

export function areaAroundContent(content: Rect, strip: number): Rect {
    return {
        x: content.x,
        y: content.y - strip,
        width: content.width,
        height: content.height + strip,
    };
}

// The members are never left maximized so maximizing a stack that already fills the screen is how it gets restored
export function placementAfterChange(
    current: StackPlacement,
    frame: Rect,
    maximized: boolean,
    strip: number,
): StackPlacement {
    if (!maximized) {
        return { area: areaAroundContent(frame, strip), restore: null };
    }

    const alreadyFilled = sameRect(current.area, frame);

    if (alreadyFilled && current.restore !== null) {
        return { area: current.restore, restore: null };
    }

    return { area: frame, restore: current.restore ?? current.area };
}

export function areaFittingContent(area: Rect, content: Rect, strip: number): Rect {
    return {
        x: area.x,
        y: area.y,
        width: Math.max(area.width, content.width),
        height: Math.max(area.height, content.height + strip),
    };
}
