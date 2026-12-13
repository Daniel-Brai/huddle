import Clutter from 'gi://Clutter';
import GObject from 'gi://GObject';
import Pango from 'gi://Pango';
import type Shell from 'gi://Shell';

import type { GroupKind } from '../groups/group.types.js';
import { groupBadge } from '../ui/groupBadge.js';
import { AppIcon } from './appIcon.js';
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
            const badge = groupBadge(this.#kind, this.#apps, size);

            this.label.width = size;
            this.label.x_align = Clutter.ActorAlign.CENTER;
            this.icon = badge;
            this._iconBin.child = badge;
        }
    },
);
