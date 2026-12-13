import type { GroupKind } from './group.types.js';

export const GROUP_KINDS: readonly GroupKind[] = ['stack', 'split', 'loose'];

export const KIND_ICONS: Record<GroupKind, string> = {
    stack: 'view-paged-symbolic',
    split: 'view-dual-symbolic',
    loose: 'view-grid-symbolic',
};

// Matches the split-direction enum in the settings schema
export const SPLIT_TOP_TO_BOTTOM = 1;
