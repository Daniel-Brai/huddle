import Clutter from 'gi://Clutter';
import type Meta from 'gi://Meta';
import Pango from 'gi://Pango';
import St from 'gi://St';

import { gettext as _, ngettext } from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import { fill } from '../common/i18n.helpers.js';
import * as Windows from '../common/windows.helpers.js';
import { KIND_ICONS } from '../groups/group.constants.js';
import {
    CHOOSER_CARD_SPACING,
    CHOOSER_COLUMNS,
    CHOOSER_ICON_SIZE,
    CHOOSER_SPACING,
    CHOOSER_THUMB_HEIGHT,
    CHOOSER_THUMB_WIDTH,
    FALLBACK_APP_ICON,
    HINT_TOP_MARGIN,
} from './ui.constants.js';
import { column, pickPrompt } from './ui.helpers.js';
import type { WindowChooserOptions } from './windowChooser.types.js';

// Not modal on purpose, so clicking a window or Alt+Tab still picks it
export class WindowChooser {
    readonly actor: St.Widget;

    #options: WindowChooserOptions;

    constructor(options: WindowChooserOptions) {
        this.#options = options;
        this.actor = new St.Widget({
            style_class: 'huddle-chooser',
            reactive: true,
            layout_manager: column(CHOOSER_SPACING),
        });

        this.actor.add_child(this.#header());

        if (options.windows.length > 0) {
            this.actor.add_child(this.#grid());
        }

        if (options.hiddenCount > 0) {
            this.actor.add_child(this.#hiddenNote(options.hiddenCount));
        }

        Main.layoutManager.addTopChrome(this.actor);
        this.#position();
    }

    destroy(): void {
        Main.layoutManager.removeChrome(this.actor);
        this.actor.destroy();
    }

    #header(): St.BoxLayout {
        const header = new St.BoxLayout({ style_class: 'huddle-chooser-header' });
        const text = new St.Widget({
            layout_manager: column(0),
            y_align: Clutter.ActorAlign.CENTER,
        });

        text.add_child(
            new St.Label({
                style_class: 'huddle-hint-title',
                text: pickPrompt(this.#options.kind, this.#options.appName),
            }),
        );
        text.add_child(
            new St.Label({
                style_class: 'huddle-hint-subtitle',
                text: _('Press the shortcut again to cancel'),
            }),
        );

        header.add_child(
            new St.Icon({
                style_class: 'huddle-hint-icon',
                icon_name: KIND_ICONS[this.#options.kind],
                y_align: Clutter.ActorAlign.CENTER,
            }),
        );
        header.add_child(text);

        return header;
    }

    #grid(): St.Widget {
        const layout = new Clutter.GridLayout();
        const grid = new St.Widget({ style_class: 'huddle-chooser-grid', layout_manager: layout });

        for (const [index, window] of this.#options.windows.entries()) {
            const column = index % CHOOSER_COLUMNS;
            const row = Math.floor(index / CHOOSER_COLUMNS);

            layout.attach(this.#card(window), column, row, 1, 1);
        }

        return grid;
    }

    #hiddenNote(count: number): St.Label {
        const template = ngettext(
            '%s more window not shown, Alt+Tab to it',
            '%s more windows not shown, Alt+Tab to them',
            count,
        );

        return new St.Label({
            style_class: 'huddle-chooser-more',
            text: fill(template, String(count)),
            x_align: Clutter.ActorAlign.CENTER,
        });
    }

    #card(window: Meta.Window): St.Button {
        const content = new St.Widget({ layout_manager: column(CHOOSER_CARD_SPACING) });
        const caption = new St.BoxLayout({ style_class: 'huddle-chooser-caption' });
        const title = new St.Label({
            style_class: 'huddle-chooser-title',
            text: Windows.title(window),
            y_align: Clutter.ActorAlign.CENTER,
            x_expand: true,
        });

        title.clutter_text.ellipsize = Pango.EllipsizeMode.END;
        caption.add_child(this.#appIcon(window, CHOOSER_ICON_SIZE));
        caption.add_child(title);
        content.add_child(this.#thumbnail(window));
        content.add_child(caption);

        const card = new St.Button({
            style_class: 'huddle-chooser-card',
            child: content,
            width: CHOOSER_THUMB_WIDTH,
        });

        card.connect('clicked', () => {
            this.#options.choose(window);
        });

        return card;
    }

    #thumbnail(window: Meta.Window): St.Widget {
        const frame = new St.Widget({
            style_class: 'huddle-chooser-thumbnail',
            layout_manager: new Clutter.BinLayout(),
            width: CHOOSER_THUMB_WIDTH,
            height: CHOOSER_THUMB_HEIGHT,
        });
        const source = Windows.actor(window);

        if (window.minimized || source === null) {
            frame.add_child(this.#appIcon(window, CHOOSER_THUMB_HEIGHT / 2));

            return frame;
        }

        const scale = Math.min(
            CHOOSER_THUMB_WIDTH / source.width,
            CHOOSER_THUMB_HEIGHT / source.height,
        );

        frame.add_child(
            new Clutter.Clone({
                source,
                width: Math.round(source.width * scale),
                height: Math.round(source.height * scale),
                x_align: Clutter.ActorAlign.CENTER,
                y_align: Clutter.ActorAlign.CENTER,
            }),
        );

        return frame;
    }

    #appIcon(window: Meta.Window, size: number): Clutter.Actor {
        const app = Windows.app(window);

        if (app !== null) {
            return app.create_icon_texture(size);
        }

        return new St.Icon({ icon_name: FALLBACK_APP_ICON, icon_size: size });
    }

    #position(): void {
        const monitor = Main.layoutManager.monitors[this.#options.monitorIndex];

        if (monitor === undefined) {
            return;
        }

        const [, width] = this.actor.get_preferred_width(-1);
        const x = monitor.x + Math.round((monitor.width - width) / 2);
        const y = monitor.y + Main.panel.height + HINT_TOP_MARGIN;

        this.actor.set_position(x, y);
    }
}
