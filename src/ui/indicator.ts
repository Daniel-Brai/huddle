import Gio from 'gi://Gio';
import type Meta from 'gi://Meta';
import St from 'gi://St';

import { gettext as _ } from 'resource:///org/gnome/shell/extensions/extension.js';
import * as BoxPointer from 'resource:///org/gnome/shell/ui/boxpointer.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

import { fill } from '../common/i18n.helpers.js';
import * as Windows from '../common/windows.helpers.js';
import { GROUP_KINDS, KIND_ICONS } from '../groups/group.constants.js';
import type { WindowGroup } from '../groups/group.js';
import type { GroupManager } from '../groups/groupManager.js';
import { acceleratorLabel } from '../keybindings/keybindings.helpers.js';
import type { IndicatorOptions } from './indicator.types.js';
import { FALLBACK_APP_ICON } from './ui.constants.js';
import { convertLabel, groupLabel } from './ui.helpers.js';

// Only the groups section is refilled on open because PopupMenu won't open an empty menu
export class Indicator {
    #button: PanelMenu.Button;

    #menu: PopupMenu.PopupMenu;

    #groups = new PopupMenu.PopupMenuSection();

    #manager: GroupManager;

    #options: IndicatorOptions;

    constructor(manager: GroupManager, options: IndicatorOptions) {
        this.#manager = manager;
        this.#options = options;
        this.#button = new PanelMenu.Button(0.5, 'Huddle', true);
        this.#menu = new PopupMenu.PopupMenu(this.#button, 0.5, St.Side.TOP);

        this.#button.setMenu(this.#menu);
        this.#button.add_child(
            new St.Icon({
                gicon: Gio.icon_new_for_string(options.iconPath),
                style_class: 'system-status-icon',
            }),
        );

        this.#menu.addMenuItem(this.#groups);
        this.#menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
        this.#menu.addAction(_('Settings'), () => {
            options.openPreferences();
        });
        this.#menu.connect('open-state-changed', (_menu, open) => {
            if (open) {
                this.#fillGroups();
            }
        });

        Main.panel.addToStatusArea(options.uuid, this.#button);
    }

    toggleFromKeyboard(): void {
        if (this.#menu.isOpen) {
            this.#menu.close(BoxPointer.PopupAnimation.FULL);
            return;
        }

        this.#menu.open(BoxPointer.PopupAnimation.FULL);
        this.#menu.actor.navigate_focus(null, St.DirectionType.TAB_FORWARD, false);
    }

    destroy(): void {
        this.#button.destroy();
    }

    #fillGroups(): void {
        this.#groups.removeAll();

        const groups = this.#manager.groups;

        if (groups.length === 0) {
            this.#addEmptyState();
        }

        for (const group of groups) {
            this.#groups.addMenuItem(this.#groupItem(group));
        }
    }

    #addEmptyState(): void {
        const [shortcut] = this.#options.settings.get_strv('stack-with-next');

        this.#groups.addMenuItem(
            new PopupMenu.PopupMenuItem(_('No window groups yet'), { reactive: false }),
        );

        if (shortcut === undefined) {
            return;
        }

        const prompt = fill(_('Press %s and pick a window to stack'), acceleratorLabel(shortcut));

        this.#groups.addMenuItem(
            new PopupMenu.PopupMenuItem(prompt, {
                reactive: false,
                style_class: 'huddle-menu-hint',
            }),
        );
    }

    #groupItem(group: WindowGroup): PopupMenu.PopupSubMenuMenuItem {
        const item = new PopupMenu.PopupSubMenuMenuItem(groupLabel(group), true);

        if (item.icon) {
            item.icon.icon_name = KIND_ICONS[group.kind];
        }

        for (const window of group.windows) {
            item.menu.addMenuItem(this.#windowItem(window));
        }

        item.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
        item.menu.addAction(_('Rename…'), () => {
            this.#options.rename(group);
        });

        for (const kind of GROUP_KINDS.filter(other => other !== group.kind)) {
            item.menu.addAction(convertLabel(kind), () => {
                this.#manager.convert(group, kind);
            });
        }

        item.menu.addAction(_('Ungroup'), () => {
            this.#manager.dissolve(group);
        });

        return item;
    }

    #windowItem(window: Meta.Window): PopupMenu.PopupImageMenuItem {
        const icon = Windows.app(window)?.get_icon() ?? FALLBACK_APP_ICON;
        const item = new PopupMenu.PopupImageMenuItem(Windows.title(window), icon);

        item.connect('activate', () => {
            Windows.focus(window);
        });

        return item;
    }
}
