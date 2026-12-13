import { describe, expect, it } from 'vitest';

import { planEntries } from './switcher.helpers.js';

const groups: Record<string, string> = { files: 'g1', editor: 'g1', term2: 'g2', code: 'g2' };
const groupOf = (window: string) => groups[window] ?? null;

describe('planEntries', () => {
    it('merges a group into one entry where its most recent member was', () => {
        const entries = planEntries(
            [
                { app: 'Browser', windows: ['browser'] },
                { app: 'Files', windows: ['files'] },
                { app: 'Editor', windows: ['editor'] },
            ],
            ['browser', 'editor', 'files'],
            groupOf,
        );

        expect(entries).toEqual([
            { kind: 'app', app: 'Browser', windows: ['browser'] },
            { kind: 'group', group: 'g1', windows: ['editor', 'files'] },
        ]);
    });

    it('keeps an app entry for its windows outside any group', () => {
        const entries = planEntries(
            [
                { app: 'Terminal', windows: ['term1', 'term2'] },
                { app: 'Code', windows: ['code'] },
            ],
            ['term1', 'code', 'term2'],
            groupOf,
        );

        expect(entries).toEqual([
            { kind: 'app', app: 'Terminal', windows: ['term1'] },
            { kind: 'group', group: 'g2', windows: ['code', 'term2'] },
        ]);
    });

    it('leaves the list alone when nothing is grouped', () => {
        const sources = [{ app: 'Browser', windows: ['browser'] }];

        expect(planEntries(sources, ['browser'], () => null)).toEqual([
            { kind: 'app', app: 'Browser', windows: ['browser'] },
        ]);
    });
});
