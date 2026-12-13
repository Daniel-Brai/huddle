import { HORIZONTAL, VERTICAL } from '../../common/geometry.constants.js';
import { keepInside, spanEnd, withSpan } from '../../common/geometry.helpers.js';
import type { Rect, Size } from '../../common/geometry.types.js';
import { MIN_SLOT, NUDGE_FLOOR } from './split.constants.js';
import type { MemberResize, SplitLayout } from './split.types.js';

export function splitSlots(layout: SplitLayout): Rect[] {
    const { area, axis, weights, gap } = layout;
    const usable = area[axis.length] - gap * (weights.length - 1);
    const end = spanEnd(area, axis);
    const slots: Rect[] = [];
    let position = area[axis.start];

    weights.forEach((weight, index) => {
        const isLast = index === weights.length - 1;
        const size = isLast ? end - position : Math.round(usable * weight);

        slots.push(withSpan(area, axis, position, size));
        position += size + gap;
    });

    return slots;
}

export function evenWeights(count: number): number[] {
    return Array.from({ length: count }, () => 1 / count);
}

// Edges sit in the middle of each gap so dragging one window's side moves its neighbour too
export function resizeSplit(layout: SplitLayout, resize: MemberResize): SplitLayout {
    const { area, axis, gap } = layout;
    const { index, before, after } = resize;
    const last = layout.weights.length - 1;
    const edges = slotEdges(layout);

    if (Math.abs(after[axis.start] - before[axis.start]) > 1) {
        edges[index] = index === 0 ? after[axis.start] : after[axis.start] - gap / 2;
    }

    if (Math.abs(spanEnd(after, axis) - spanEnd(before, axis)) > 1) {
        edges[index + 1] = index === last ? spanEnd(after, axis) : spanEnd(after, axis) + gap / 2;
    }

    const clamped = clampEdges(edges, MIN_SLOT);
    const first = clamped[0] ?? area[axis.start];
    const total = (clamped.at(-1) ?? spanEnd(area, axis)) - first;
    const usable = total - gap * last;
    const sizes = slotSizes(clamped, gap);
    const resized = withSpan(followCross(layout, resize), axis, first, total);

    return { ...layout, area: resized, weights: sizes.map(size => size / usable) };
}

function slotEdges(layout: SplitLayout): number[] {
    const { area, axis, gap } = layout;
    const inner = splitSlots(layout)
        .slice(1)
        .map(slot => slot[axis.start] - gap / 2);

    return [area[axis.start], ...inner, spanEnd(area, axis)];
}

function clampEdges(edges: readonly number[], minimum: number): number[] {
    const first = edges[0] ?? 0;
    const last = edges.at(-1) ?? first;
    const slots = edges.length - 1;
    let previous = first;

    const inner = edges.slice(1, -1).map((edge, offset) => {
        const low = previous + minimum;
        const high = last - minimum * (slots - offset - 1);

        previous = Math.min(Math.max(edge, low), high);

        return previous;
    });

    return [first, ...inner, last];
}

// Inner edges sit mid-gap so each side of an inner edge gives up half a gap
function slotSizes(edges: readonly number[], gap: number): number[] {
    const starts = edges.slice(0, -1);
    const last = starts.length - 1;

    return edges.slice(1).map((end, index) => {
        const span = end - (starts[index] ?? end);
        const leadingGap = index > 0 ? gap / 2 : 0;
        const trailingGap = index < last ? gap / 2 : 0;

        return span - leadingGap - trailingGap;
    });
}

function followCross(layout: SplitLayout, resize: MemberResize): Rect {
    const cross = layout.axis === HORIZONTAL ? VERTICAL : HORIZONTAL;
    const { before, after } = resize;
    const startMoved = Math.abs(after[cross.start] - before[cross.start]) > 1;
    const lengthChanged = Math.abs(after[cross.length] - before[cross.length]) > 1;

    if (!startMoved && !lengthChanged) {
        return layout.area;
    }

    return withSpan(layout.area, cross, after[cross.start], after[cross.length]);
}

// Members that refuse to shrink keep their minimum, the rest give up space, and the area grows only if that is not enough
export function fitMinimums(layout: SplitLayout, minimums: readonly number[]): SplitLayout {
    const { area, axis, weights, gap } = layout;
    const gaps = gap * (weights.length - 1);
    const usable = area[axis.length] - gaps;
    const floors = weights.map((_, index) => Math.max(minimums[index] ?? 0, MIN_SLOT));
    const sizes = weights.map((weight, index) =>
        Math.max(usable * weight, floors[index] ?? MIN_SLOT),
    );
    let excess = sum(sizes) - usable;

    for (const [index, size] of sizes.entries()) {
        const spare = Math.max(size - (floors[index] ?? MIN_SLOT), 0);
        const given = Math.min(spare, Math.max(excess, 0));

        sizes[index] = size - given;
        excess -= given;
    }

    const total = Math.max(usable, sum(sizes));
    const grown = withSpan(area, axis, area[axis.start], total + gaps);

    return { ...layout, area: grown, weights: sizes.map(size => size / total) };
}

function sum(values: readonly number[]): number {
    return values.reduce((total, value) => total + value, 0);
}

export function fitLayout(
    layout: SplitLayout,
    minimums: readonly Size[],
    bounds: Rect,
): SplitLayout {
    const { area, axis } = layout;
    const cross = axis === HORIZONTAL ? VERTICAL : HORIZONTAL;
    const crossNeeded = Math.max(area[cross.length], ...minimums.map(size => size[cross.length]));
    const widened = { ...layout, area: withSpan(area, cross, area[cross.start], crossNeeded) };
    const fitted = fitMinimums(
        widened,
        minimums.map(size => size[axis.length]),
    );

    const onScreen = keepInside(fitted.area, bounds);

    return { ...fitted, area: clipTo(onScreen, bounds) };
}

// When the apps' minimums add up to more than the screen they overlap a little rather than leave it
function clipTo(rect: Rect, bounds: Rect): Rect {
    return {
        ...rect,
        width: Math.min(rect.width, bounds.x + bounds.width - rect.x),
        height: Math.min(rect.height, bounds.y + bounds.height - rect.y),
    };
}

// The other windows give up or take back space in proportion to what they have
export function nudgeWeights(weights: readonly number[], index: number, delta: number): number[] {
    const current = weights[index];

    if (current === undefined || weights.length < 2) {
        return [...weights];
    }

    const target = Math.min(Math.max(current + delta, NUDGE_FLOOR), 1 - NUDGE_FLOOR);
    const othersBefore = 1 - current;
    const othersAfter = 1 - target;

    return weights.map((weight, other) =>
        other === index ? target : (weight / othersBefore) * othersAfter,
    );
}
