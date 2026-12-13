import Clutter from 'gi://Clutter';
import Meta from 'gi://Meta';
import St from 'gi://St';

import * as DashModule from 'resource:///org/gnome/shell/ui/dash.js';
import type { Dash } from 'resource:///org/gnome/shell/ui/dash.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import { SignalBag } from '../common/signalBag.js';
import type { WindowGroup } from '../groups/group.js';
import { appsOf } from '../switcher/groupIcon.helpers.js';
import { groupBadge } from '../ui/groupBadge.js';
import { groupLabel } from '../ui/ui.helpers.js';
import { DOCK_BADGE_SCALE } from './dock.constants.js';
import type { IconSizeSignal } from './dock.types.js';

// Sits right before Show Apps, which works whether the dock runs across or down the screen
export class GroupShelf {
    readonly actor: St.Widget;

    #dash: Dash;

    #signals = new SignalBag();

    #groups: readonly WindowGroup[] = [];

    #layout = new Clutter.BoxLayout();

    constructor(dash: Dash, gone: () => void) {
        this.#dash = dash;
        this.actor = new St.Widget({
            style_class: 'huddle-dock-groups',
            layout_manager: this.#layout,
        });

        this.actor.connect('destroy', () => {
            this.#signals.clear();
            gone();
        });
        this.#signals.track(
            dash,
            (dash as unknown as IconSizeSignal).connect('icon-size-changed', () => {
                this.#render();
            }),
        );
        this.#signals.track(
            dash._showAppsIcon,
            dash._showAppsIcon.connect('parent-set', () => {
                this.#place();
            }),
        );

        this.#place();
    }

    show(groups: readonly WindowGroup[]): void {
        this.#groups = groups;
        this.#render();
    }

    destroy(): void {
        this.actor.destroy();
    }

    #place(): void {
        const anchor = this.#dash._showAppsIcon;
        const parent = anchor.get_parent();

        this.actor.get_parent()?.remove_child(this.actor);

        if (parent === null) {
            return;
        }

        const parentLayout = parent.layout_manager;

        if (parentLayout instanceof Clutter.BoxLayout) {
            this.#layout.orientation = parentLayout.orientation;
        }

        parent.insert_child_below(this.actor, anchor);
        this.#render();
    }

    #render(): void {
        this.actor.destroy_all_children();

        if (this.#groups.length === 0) {
            this.actor.hide();
            return;
        }

        this.actor.show();
        this.actor.add_child(this.#separator());

        for (const group of this.#groups) {
            this.actor.add_child(this.#item(group));
        }
    }

    #separator(): St.Widget {
        const size = this.#dash.iconSize;
        const isVertical = this.#layout.orientation === Clutter.Orientation.VERTICAL;

        return new St.Widget({
            style_class: 'huddle-dock-separator',
            width: isVertical ? size : 1,
            height: isVertical ? 1 : size,
            x_align: Clutter.ActorAlign.CENTER,
            y_align: Clutter.ActorAlign.CENTER,
        });
    }

    // A rounded tile the size of an app icon, like an app folder, so the group reads as one item
    #tile(group: WindowGroup, windows: Meta.Window[]): St.Widget {
        const size = this.#dash.iconSize;
        const badge = groupBadge(group.kind, appsOf(windows), Math.round(size * DOCK_BADGE_SCALE));

        badge.x_align = Clutter.ActorAlign.CENTER;
        badge.y_align = Clutter.ActorAlign.CENTER;

        const tile = new St.Widget({
            style_class: 'huddle-dock-tile',
            layout_manager: new Clutter.BinLayout(),
            width: size,
            height: size,
            x_align: Clutter.ActorAlign.CENTER,
            y_align: Clutter.ActorAlign.CENTER,
        });

        tile.add_child(badge);

        return tile;
    }

    #item(group: WindowGroup): DashModule.DashItemContainer {
        const item = new DashModule.DashItemContainer();
        const windows = mostRecentFirst(group);
        const button = new St.Button({
            // app-well-app until GNOME 46, overview-tile after
            style_class: 'overview-tile app-well-app',
            reactive: true,
            can_focus: true,
            track_hover: true,
            child: new St.Bin({
                style_class: 'overview-icon',
                child: this.#tile(group, windows),
            }),
        });

        button.connect('clicked', () => {
            const [window] = mostRecentFirst(group);

            if (window !== undefined) {
                Main.activateWindow(window);
            }
        });

        item.setChild(button);
        item.setLabelText(groupLabel(group));
        this.#dash._hookUpLabel(item);
        item.show(false);

        return item;
    }
}

function mostRecentFirst(group: WindowGroup): Meta.Window[] {
    return global.display
        .get_tab_list(Meta.TabList.NORMAL_ALL, null)
        .filter(window => group.has(window));
}
