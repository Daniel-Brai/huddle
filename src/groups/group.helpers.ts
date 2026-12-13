import { GROUP_KINDS } from './group.constants.js';
import type { GroupKind } from './group.types.js';

export function nextKind(kind: GroupKind): GroupKind {
    const index = GROUP_KINDS.indexOf(kind);

    return GROUP_KINDS[(index + 1) % GROUP_KINDS.length] ?? kind;
}

export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
    const moved = [...items];
    const [item] = moved.splice(from, 1);

    if (item !== undefined) {
        moved.splice(to, 0, item);
    }

    return moved;
}

export function stepAround<T>(items: readonly T[], current: T, step: number): T | null {
    const index = items.indexOf(current);

    if (index < 0) {
        return null;
    }

    return items[(index + step + items.length) % items.length] ?? null;
}
