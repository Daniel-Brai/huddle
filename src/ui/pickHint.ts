import Clutter from 'gi://Clutter';
import St from 'gi://St';

import { gettext as _ } from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import { KIND_ICONS } from '../groups/group.constants.js';
import type { GroupKind } from '../groups/group.types.js';
import { pickPrompt } from './ui.helpers.js';
import { HINT_TOP_MARGIN } from './ui.constants.js';

export class PickHint {
    readonly actor: St.BoxLayout;

    constructor(kind: GroupKind, appName: string) {
        this.actor = new St.BoxLayout({ style_class: 'huddle-hint', reactive: false });

        const icon = new St.Icon({
            style_class: 'huddle-hint-icon',
            icon_name: KIND_ICONS[kind],
            y_align: Clutter.ActorAlign.CENTER,
        });

        const text = new St.Widget({
            layout_manager: new Clutter.BoxLayout({ orientation: Clutter.Orientation.VERTICAL }),
            y_align: Clutter.ActorAlign.CENTER,
        });

        text.add_child(
            new St.Label({ style_class: 'huddle-hint-title', text: pickPrompt(kind, appName) }),
        );
        text.add_child(
            new St.Label({
                style_class: 'huddle-hint-subtitle',
                text: _('Press the shortcut again to cancel'),
            }),
        );

        this.actor.add_child(icon);
        this.actor.add_child(text);

        Main.layoutManager.addTopChrome(this.actor);
        this.#position();
    }

    destroy(): void {
        Main.layoutManager.removeChrome(this.actor);
        this.actor.destroy();
    }

    #position(): void {
        const monitor = Main.layoutManager.primaryMonitor;

        if (monitor === null) {
            return;
        }

        const [, width] = this.actor.get_preferred_width(-1);
        const x = monitor.x + Math.round((monitor.width - width) / 2);
        const y = monitor.y + Main.panel.height + HINT_TOP_MARGIN;

        this.actor.set_position(x, y);
    }
}
