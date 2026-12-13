import { describe, expect, it } from 'vitest';

import { moveItem } from './group.helpers.js';

describe('moveItem', () => {
    it('moves a tab one place forward', () => {
        expect(moveItem(['files', 'editor', 'terminal'], 0, 1)).toEqual([
            'editor',
            'files',
            'terminal',
        ]);
    });

    it('moves the last tab to the front', () => {
        expect(moveItem(['files', 'editor', 'terminal'], 2, 0)).toEqual([
            'terminal',
            'files',
            'editor',
        ]);
    });
});
