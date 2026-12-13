import Adw from 'gi://Adw';
import type Gio from 'gi://Gio';
import Gtk from 'gi://Gtk?version=4.0';

import { gettext as _ } from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

import type { Shortcut } from '../keybindings/keybindings.types.js';
import { acceleratorText } from './prefs.helpers.js';
import { ShortcutDialog } from './shortcutDialog.js';

export class ShortcutRow {
    readonly row: Adw.ActionRow;

    #settings: Gio.Settings;

    #shortcut: Shortcut;

    #label: Gtk.Label;

    constructor(settings: Gio.Settings, shortcut: Shortcut, parent: Gtk.Window) {
        this.#settings = settings;
        this.#shortcut = shortcut;
        this.#label = new Gtk.Label({ valign: Gtk.Align.CENTER });

        this.row = new Adw.ActionRow({ title: _(shortcut.title), activatable: true });
        this.row.add_suffix(this.#label);
        this.row.add_suffix(
            new Gtk.Image({ icon_name: 'go-next-symbolic', css_classes: ['dim-label'] }),
        );
        this.row.connect('activated', () => {
            new ShortcutDialog(settings, shortcut, parent).present();
        });

        settings.connect(`changed::${shortcut.key}`, () => {
            this.#sync();
        });
        this.#sync();
    }

    #sync(): void {
        const [accelerator = ''] = this.#settings.get_strv(this.#shortcut.key);
        const text = acceleratorText(accelerator);

        this.#label.label = text ?? _('Off');
        this.#label.css_classes = text === null ? ['dim-label'] : ['numeric'];
    }
}
