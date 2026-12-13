import Adw from 'gi://Adw';
import Gdk from 'gi://Gdk?version=4.0';
import type Gio from 'gi://Gio';
import Gtk from 'gi://Gtk?version=4.0';

import { gettext as _ } from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

import { fill } from '../common/i18n.helpers.js';
import type { Shortcut } from '../keybindings/keybindings.types.js';
import { classifyKeyPress, shortcutModifiers } from './prefs.helpers.js';
import { SHORTCUTS_ICON } from './prefs.constants.js';

export class ShortcutDialog {
    readonly window: Adw.Window;

    #settings: Gio.Settings;

    #shortcut: Shortcut;

    constructor(settings: Gio.Settings, shortcut: Shortcut, parent: Gtk.Window) {
        this.#settings = settings;
        this.#shortcut = shortcut;

        const status = new Adw.StatusPage({
            icon_name: SHORTCUTS_ICON,
            title: _('Press the new shortcut'),
            description: fill(
                _('For “%s”. Esc cancels, Backspace turns it off.'),
                _(shortcut.title),
            ),
        });

        const content = new Adw.ToolbarView({ content: status });

        content.add_top_bar(new Adw.HeaderBar({ show_title: false }));

        this.window = new Adw.Window({
            modal: true,
            transient_for: parent,
            default_width: 440,
            default_height: 320,
            content,
        });

        const keys = new Gtk.EventControllerKey();

        keys.connect('key-pressed', (_controller, keyval, _keycode, state) =>
            this.#onKeyPressed(keyval, state),
        );
        this.window.add_controller(keys);
    }

    present(): void {
        this.window.present();
    }

    #onKeyPressed(keyval: number, state: Gdk.ModifierType): boolean {
        const modifiers = shortcutModifiers(state);
        const press = classifyKeyPress(keyval, modifiers);

        if (press === 'ignore') {
            return Gdk.EVENT_STOP;
        }

        if (press === 'clear') {
            this.#settings.set_strv(this.#shortcut.key, []);
        }

        if (press === 'save') {
            const accelerator = Gtk.accelerator_name(Gdk.keyval_to_lower(keyval), modifiers);

            this.#settings.set_strv(this.#shortcut.key, [accelerator]);
        }

        this.window.close();

        return Gdk.EVENT_STOP;
    }
}
