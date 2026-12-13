import type Shell from 'gi://Shell';
import St from 'gi://St';

import type { GroupKind } from '../groups/group.types.js';
import { badgeSlots } from '../switcher/switcher.helpers.js';

export function groupBadge(kind: GroupKind, apps: readonly Shell.App[], size: number): St.Widget {
    const badge = new St.Widget({ width: size, height: size });
    const slots = badgeSlots(kind, apps.length, size);
    const right = Math.max(...slots.map(slot => slot.x + slot.size));
    const bottom = Math.max(...slots.map(slot => slot.y + slot.size));
    const dx = Math.round((size - right) / 2);
    const dy = Math.round((size - bottom) / 2);

    // the most recent app is added last so it sits on top
    for (const [index, slot] of [...slots.entries()].reverse()) {
        const texture = apps[index]?.create_icon_texture(slot.size);

        if (texture) {
            texture.set_position(slot.x + dx, slot.y + dy);
            badge.add_child(texture);
        }
    }

    return badge;
}
