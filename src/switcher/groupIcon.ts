import Clutter from 'gi://Clutter';
import GObject from 'gi://GObject';
import Pango from 'gi://Pango';
import type Shell from 'gi://Shell';
import St from 'gi://St';

import type { GroupKind } from '../groups/group.types.js';
import { AppIcon } from './appIcon.js';
import { badgeSlots } from './switcher.helpers.js';
import type { GroupIconOptions } from './switcher.types.js';

export const GroupIcon = GObject.registerClass(
    class GroupIcon extends AppIcon {
        #kind: GroupKind;

        #apps: Shell.App[];

        constructor({ kind, apps, windows, label }: GroupIconOptions) {
            super(apps[0]);

            this.#kind = kind;
            this.#apps = apps;
            this.cachedWindows = windows;
            this.label.text = label;
            this.label.clutter_text.ellipsize = Pango.EllipsizeMode.END;
        }

        override set_size(size: number): void {
            const badge = new St.Widget({ width: size, height: size });
            const slots = badgeSlots(this.#kind, this.#apps.length, size);

            // the most recent app is added last so it sits on top
            for (const [index, slot] of [...slots.entries()].reverse()) {
                const texture = this.#apps[index]?.create_icon_texture(slot.size);

                if (texture) {
                    texture.set_position(slot.x, slot.y);
                    badge.add_child(texture);
                }
            }

            this.label.width = size;
            this.label.x_align = Clutter.ActorAlign.CENTER;
            this.icon = badge;
            this._iconBin.child = badge;
        }
    },
);
