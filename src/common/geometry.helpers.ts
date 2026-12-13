import type { Axis, Rect, Size } from './geometry.types.js';

export function sameOrigin(a: Rect, b: Rect, tolerance = 1): boolean {
    return Math.abs(a.x - b.x) <= tolerance && Math.abs(a.y - b.y) <= tolerance;
}

export function sameSize(a: Rect, b: Rect, tolerance = 1): boolean {
    return Math.abs(a.width - b.width) <= tolerance && Math.abs(a.height - b.height) <= tolerance;
}

export function sameRect(a: Rect, b: Rect, tolerance = 1): boolean {
    return sameOrigin(a, b, tolerance) && sameSize(a, b, tolerance);
}

export function inflate(rect: Rect, by: number): Rect {
    return {
        x: rect.x - by,
        y: rect.y - by,
        width: rect.width + by * 2,
        height: rect.height + by * 2,
    };
}

export function translate(rect: Rect, dx: number, dy: number): Rect {
    return { ...rect, x: rect.x + dx, y: rect.y + dy };
}

export function union(rects: readonly Rect[]): Rect | null {
    if (rects.length === 0) {
        return null;
    }

    const left = Math.min(...rects.map(rect => rect.x));
    const top = Math.min(...rects.map(rect => rect.y));
    const right = Math.max(...rects.map(rect => rect.x + rect.width));
    const bottom = Math.max(...rects.map(rect => rect.y + rect.height));

    return { x: left, y: top, width: right - left, height: bottom - top };
}

export function spanEnd(rect: Rect, axis: Axis): number {
    return rect[axis.start] + rect[axis.length];
}

export function withSpan(rect: Rect, axis: Axis, start: number, length: number): Rect {
    const next = { ...rect };

    next[axis.start] = start;
    next[axis.length] = length;

    return next;
}

export function keepInside(rect: Rect, bounds: Rect): Rect {
    const x = Math.max(Math.min(rect.x, bounds.x + bounds.width - rect.width), bounds.x);
    const y = Math.max(Math.min(rect.y, bounds.y + bounds.height - rect.height), bounds.y);

    return { ...rect, x, y };
}

export function largerSize(known: Size, requested: Rect, actual: Rect): Size {
    const width = actual.width > requested.width + 1 ? actual.width : 0;
    const height = actual.height > requested.height + 1 ? actual.height : 0;

    return { width: Math.max(known.width, width), height: Math.max(known.height, height) };
}
