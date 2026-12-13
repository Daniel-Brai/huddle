import { describe, expect, it } from 'vitest';

import { placementAfterChange } from './stack.helpers.js';

const floating = { x: 200, y: 150, width: 900, height: 700 };
const workArea = { x: 0, y: 32, width: 1600, height: 968 };
const leftHalf = { x: 0, y: 32, width: 800, height: 968 };

describe('placementAfterChange', () => {
    it('fills the tiled half instead of the whole screen', () => {
        const next = placementAfterChange({ area: floating, restore: null }, leftHalf, true, 36);

        expect(next).toEqual({ area: leftHalf, restore: floating });
    });

    it('restores the floating area when a filled stack is maximized again', () => {
        const next = placementAfterChange(
            { area: workArea, restore: floating },
            workArea,
            true,
            36,
        );

        expect(next).toEqual({ area: floating, restore: null });
    });

    it('keeps the first floating area when moving from a tile to maximized', () => {
        const next = placementAfterChange(
            { area: leftHalf, restore: floating },
            workArea,
            true,
            36,
        );

        expect(next).toEqual({ area: workArea, restore: floating });
    });

    it('puts the strip above a window that was moved by hand', () => {
        const next = placementAfterChange(
            { area: workArea, restore: floating },
            floating,
            false,
            36,
        );

        expect(next.area).toEqual({ x: 200, y: 114, width: 900, height: 736 });
        expect(next.restore).toBeNull();
    });
});
