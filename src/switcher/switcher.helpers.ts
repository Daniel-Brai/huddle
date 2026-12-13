import type { GroupKind } from '../groups/group.types.js';
import { MAX_BADGE_ICONS } from './switcher.constants.js';
import type { BadgeSlot, SwitcherEntry, SwitcherSource } from './switcher.types.js';

// A group takes the place of its most recently used member, and its windows keep their MRU order
export function planEntries<App, Window, Group>(
    sources: readonly SwitcherSource<App, Window>[],
    mostRecentFirst: readonly Window[],
    groupOf: (window: Window) => Group | null,
): SwitcherEntry<App, Window, Group>[] {
    const entries: SwitcherEntry<App, Window, Group>[] = [];
    const placed = new Set<Group>();

    for (const source of sources) {
        const ungrouped = source.windows.filter(window => groupOf(window) === null);

        if (ungrouped.length > 0) {
            entries.push({ kind: 'app', app: source.app, windows: ungrouped });
        }

        for (const window of source.windows) {
            const group = groupOf(window);

            if (group === null || placed.has(group)) {
                continue;
            }

            placed.add(group);
            entries.push({
                kind: 'group',
                group,
                windows: mostRecentFirst.filter(other => groupOf(other) === group),
            });
        }
    }

    return entries;
}

export function badgeSlots(kind: GroupKind, count: number, size: number): BadgeSlot[] {
    const shown = Math.min(count, MAX_BADGE_ICONS);

    if (kind === 'stack') {
        const icon = Math.round(size * 0.7);
        const step = shown > 1 ? (size - icon) / (shown - 1) : 0;

        return Array.from({ length: shown }, (_, index) => ({
            x: index * step,
            y: index * step,
            size: icon,
        }));
    }

    if (kind === 'split') {
        const icon = Math.floor(size / shown);
        const top = Math.round((size - icon) / 2);

        return Array.from({ length: shown }, (_, index) => ({
            x: index * icon,
            y: top,
            size: icon,
        }));
    }

    const icon = Math.floor(size / 2);

    return Array.from({ length: shown }, (_, index) => ({
        x: (index % 2) * icon,
        y: Math.floor(index / 2) * icon,
        size: icon,
    }));
}
