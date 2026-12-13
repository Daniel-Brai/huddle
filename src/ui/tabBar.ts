import Clutter from 'gi://Clutter';
import type Meta from 'gi://Meta';
import St from 'gi://St';

import type { Rect } from '../common/geometry.types.js';
import { Tab } from './tab.js';
import type { TabActions } from './tabBar.types.js';
import * as WindowLayer from './windowLayer.helpers.js';

// Sits under the front window and covers the whole stack so its rounded corners blend into the strip
export class TabBar {
    readonly actor: St.Widget;

    #strip: St.BoxLayout;

    #tabs: Tab[] = [];

    #actions: TabActions;

    constructor(actions: TabActions) {
        this.#actions = actions;

        this.actor = new St.Widget({
            style_class: 'huddle-stack',
            layout_manager: new Clutter.BinLayout(),
            reactive: true,
        });

        this.#strip = new St.BoxLayout({
            style_class: 'huddle-tabs',
            x_expand: true,
            y_align: Clutter.ActorAlign.START,
        });

        this.#strip.layout_manager.homogeneous = true;

        this.actor.add_child(this.#strip);
        WindowLayer.add(this.actor);
        WindowLayer.acceptClicks(this.#strip);
    }

    setTabs(windows: readonly Meta.Window[], active: Meta.Window): void {
        this.#clearTabs();

        this.#tabs = windows.map(window => new Tab(window, this.#actions));

        for (const tab of this.#tabs) {
            this.#strip.add_child(tab.button);
        }

        this.setActive(active);
    }

    setActive(active: Meta.Window): void {
        for (const tab of this.#tabs) {
            tab.setActive(tab.window === active);
        }
    }

    setFocused(focused: boolean): void {
        if (focused) {
            this.actor.add_style_class_name('huddle-stack-focused');
        } else {
            this.actor.remove_style_class_name('huddle-stack-focused');
        }
    }

    setGeometry(rect: Rect, stripHeight: number): void {
        this.actor.set_position(rect.x, rect.y);
        this.actor.set_size(rect.width, rect.height);
        this.#strip.height = stripHeight;
    }

    destroy(): void {
        this.#clearTabs();
        WindowLayer.ignoreClicks(this.#strip);
        WindowLayer.remove(this.actor);
    }

    #clearTabs(): void {
        for (const tab of this.#tabs) {
            tab.destroy();
        }

        this.#tabs = [];
    }
}
