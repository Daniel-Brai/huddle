import Adw from 'gi://Adw';
import type Gio from 'gi://Gio';
import type Gtk from 'gi://Gtk?version=4.0';

import { gettext as _ } from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

import { SHORTCUTS } from '../keybindings/keybindings.constants.js';
import type { ShortcutSection } from '../keybindings/keybindings.types.js';
import { ShortcutRow } from './shortcutRow.js';
import { SHORTCUTS_ICON } from './prefs.constants.js';

export class ShortcutsPage {
    readonly page: Adw.PreferencesPage;

    constructor(settings: Gio.Settings, parent: Gtk.Window) {
        this.page = new Adw.PreferencesPage({
            title: _('Shortcuts'),
            icon_name: SHORTCUTS_ICON,
        });

        const sections: [ShortcutSection, string][] = [
            ['make', _('Make a group')],
            ['inside', _('Inside a group')],
            ['leave', _('Leave a group')],
        ];

        for (const [section, title] of sections) {
            const group = new Adw.PreferencesGroup({ title });
            const shortcuts = SHORTCUTS.filter(shortcut => shortcut.section === section);

            for (const shortcut of shortcuts) {
                group.add(new ShortcutRow(settings, shortcut, parent).row);
            }

            this.page.add(group);
        }
    }
}
