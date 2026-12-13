import Clutter from 'gi://Clutter';
import type Meta from 'gi://Meta';
import Pango from 'gi://Pango';
import St from 'gi://St';

import { SignalBag } from '../common/signalBag.js';
import * as Windows from '../common/windows.helpers.js';
import type { TabActions } from './tabBar.types.js';
import { FALLBACK_APP_ICON, TAB_ICON_SIZE } from './ui.constants.js';

export class Tab {
    readonly button: St.Button;

    readonly window: Meta.Window;

    #label: St.Label;

    #signals = new SignalBag();

    constructor(window: Meta.Window, actions: TabActions) {
        this.window = window;

        this.#label = new St.Label({
            style_class: 'huddle-tab-label',
            text: Windows.title(window),
            x_expand: true,
            y_align: Clutter.ActorAlign.CENTER,
        });
        this.#label.clutter_text.ellipsize = Pango.EllipsizeMode.END;

        const content = new St.BoxLayout({ style_class: 'huddle-tab-content', x_expand: true });

        content.add_child(this.#icon());
        content.add_child(this.#label);

        const indicator = new St.Widget({
            style_class: 'huddle-tab-indicator',
            x_align: Clutter.ActorAlign.CENTER,
            y_align: Clutter.ActorAlign.END,
            y_expand: true,
        });

        const layers = new St.Widget({ layout_manager: new Clutter.BinLayout(), x_expand: true });

        layers.add_child(content);
        layers.add_child(indicator);

        this.button = new St.Button({
            style_class: 'huddle-tab',
            child: layers,
            x_expand: true,
            y_expand: true,
            can_focus: false,
        });
        this.button.connect('clicked', () => {
            actions.activate(window);
        });

        const titleChanged = window.connect('notify::title', () => {
            this.#label.text = Windows.title(window);
        });

        this.#signals.track(window, titleChanged);
    }

    setActive(active: boolean): void {
        if (active) {
            this.button.add_style_class_name('huddle-tab-active');
        } else {
            this.button.remove_style_class_name('huddle-tab-active');
        }
    }

    destroy(): void {
        this.#signals.clear();
        this.button.destroy();
    }

    #icon(): St.Bin {
        return new St.Bin({
            style_class: 'huddle-tab-icon',
            child: this.#iconTexture(),
            y_align: Clutter.ActorAlign.CENTER,
        });
    }

    #iconTexture(): Clutter.Actor {
        const app = Windows.app(this.window);

        if (app === null) {
            return new St.Icon({
                icon_name: FALLBACK_APP_ICON,
                icon_size: TAB_ICON_SIZE,
            });
        }

        return app.create_icon_texture(TAB_ICON_SIZE);
    }
}
