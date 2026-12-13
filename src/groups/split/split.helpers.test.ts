import { describe, expect, it } from 'vitest';

import { HORIZONTAL, VERTICAL } from '../../common/geometry.constants.js';
import { MIN_SLOT } from './split.constants.js';
import {
    evenWeights,
    fitLayout,
    fitMinimums,
    nudgeWeights,
    resizeSplit,
    splitSlots,
} from './split.helpers.js';
import type { SplitLayout } from './split.types.js';

const area = { x: 0, y: 0, width: 1000, height: 600 };

function layoutOf(count: number, gap = 10): SplitLayout {
    return { area, axis: HORIZONTAL, weights: evenWeights(count), gap };
}

describe('splitSlots', () => {
    it('fills the area exactly with gaps between members', () => {
        const slots = splitSlots(layoutOf(3));

        expect(slots.map(slot => [slot.x, slot.width])).toEqual([
            [0, 327],
            [337, 327],
            [674, 326],
        ]);
    });
});

describe('resizeSplit', () => {
    it('moves the neighbour when a shared edge is dragged', () => {
        const layout = layoutOf(2);
        const [left] = splitSlots(layout);

        if (!left) {
            throw new Error('expected a left slot');
        }

        const resized = resizeSplit(layout, {
            index: 0,
            before: left,
            after: { ...left, width: left.width + 100 },
        });
        const [, right] = splitSlots(resized);

        expect(right?.x).toBe(left.x + left.width + 100 + 10);
        expect(resized.area).toEqual(area);
    });

    it('keeps every member at least the minimum size', () => {
        const layout = layoutOf(2);
        const [left] = splitSlots(layout);

        if (!left) {
            throw new Error('expected a left slot');
        }

        const resized = resizeSplit(layout, {
            index: 0,
            before: left,
            after: { ...left, width: 980 },
        });
        const [, right] = splitSlots(resized);

        expect(right?.width).toBeGreaterThanOrEqual(MIN_SLOT - 10);
    });

    it('grows the whole split when an outer edge is dragged', () => {
        const layout = layoutOf(2);
        const [, right] = splitSlots(layout);

        if (!right) {
            throw new Error('expected a right slot');
        }

        const resized = resizeSplit(layout, {
            index: 1,
            before: right,
            after: { ...right, width: right.width + 200 },
        });

        expect(resized.area.width).toBe(1200);
    });

    it('follows a member resized across the split', () => {
        const layout = layoutOf(2);
        const [left] = splitSlots(layout);

        if (!left) {
            throw new Error('expected a left slot');
        }

        const resized = resizeSplit(layout, {
            index: 0,
            before: left,
            after: { ...left, y: 50, height: 500 },
        });

        expect(resized.area).toMatchObject({ y: 50, height: 500, width: 1000 });
    });
});

describe('fitMinimums', () => {
    const layout: SplitLayout = {
        area: { x: 0, y: 0, width: 700, height: 500 },
        axis: HORIZONTAL,
        weights: [0.5, 0.5],
        gap: 8,
    };

    it('gives a stubborn member its minimum and takes the space from its neighbour', () => {
        const fitted = fitMinimums(layout, [500, 0]);
        const [first, second] = splitSlots(fitted);

        expect(fitted.area.width).toBe(700);
        expect(first?.width).toBe(500);
        expect(second?.width).toBe(192);
    });

    it('grows the area when every member refuses to shrink', () => {
        const fitted = fitMinimums(layout, [360, 360]);
        const [first, second] = splitSlots(fitted);

        expect(fitted.area.width).toBe(728);
        expect(first?.width).toBe(360);
        expect(second?.x).toBe(368);
    });
});

describe('fitLayout', () => {
    const screen = { x: 0, y: 32, width: 1600, height: 968 };

    it('uses heights for a top to bottom split and stays on screen', () => {
        const layout: SplitLayout = {
            area: { x: 0, y: 140, width: 1400, height: 800 },
            axis: VERTICAL,
            weights: [0.5, 0.5],
            gap: 8,
        };
        const fitted = fitLayout(
            layout,
            [
                { width: 360, height: 616 },
                { width: 0, height: 0 },
            ],
            screen,
        );

        expect(fitted.area.y + fitted.area.height).toBeLessThanOrEqual(1000);
        expect(splitSlots(fitted)[0]?.height).toBe(616);
    });
});

describe('nudgeWeights', () => {
    it('takes room from the others in proportion and keeps the total', () => {
        const nudged = nudgeWeights([0.5, 0.3, 0.2], 0, 0.1);

        expect(nudged[0]).toBeCloseTo(0.6);
        expect(nudged[1]).toBeCloseTo(0.24);
        expect(nudged[2]).toBeCloseTo(0.16);
    });

    it('stops before a window disappears', () => {
        const nudged = nudgeWeights([0.85, 0.15], 0, 0.1);

        expect(nudged[0]).toBeCloseTo(0.9);
        expect(nudged[1]).toBeCloseTo(0.1);
    });
});
