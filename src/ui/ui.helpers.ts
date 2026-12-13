import Clutter from 'gi://Clutter';

import { gettext as _ } from 'resource:///org/gnome/shell/extensions/extension.js';

import { fill } from '../common/i18n.helpers.js';
import * as Windows from '../common/windows.helpers.js';
import type { WindowGroup } from '../groups/group.js';
import type { GroupKind } from '../groups/group.types.js';

export function pickPrompt(kind: GroupKind, appName: string): string {
    if (kind === 'stack') {
        return fill(_('Pick a window to stack with %s'), appName);
    }

    if (kind === 'split') {
        return fill(_('Pick a window to split with %s'), appName);
    }

    return fill(_('Pick a window to group with %s'), appName);
}

export function convertLabel(kind: GroupKind): string {
    if (kind === 'stack') {
        return _('Turn into a stack');
    }

    if (kind === 'split') {
        return _('Turn into a split');
    }

    return _('Turn into a loose group');
}

export function appNames(group: WindowGroup): string {
    return group.windows.map(window => Windows.appName(window)).join(', ');
}

export function groupLabel(group: WindowGroup): string {
    return group.name ?? appNames(group);
}

// St.BoxLayout only learned an orientation in GNOME 48, a Clutter layout stacks children on every version
export function column(spacing: number): Clutter.BoxLayout {
    return new Clutter.BoxLayout({ orientation: Clutter.Orientation.VERTICAL, spacing });
}
