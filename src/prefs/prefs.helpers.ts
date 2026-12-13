import Adw from 'gi://Adw';
import Gdk from 'gi://Gdk?version=4.0';
import Gio from 'gi://Gio';
import Gtk from 'gi://Gtk?version=4.0';

import type { KeyPress } from './prefs.types.js';

export function switchRow(settings: Gio.Settings, key: string, title: string): Adw.SwitchRow {
    const row = new Adw.SwitchRow({ title });

    settings.bind(key, row, 'active', Gio.SettingsBindFlags.DEFAULT);

    return row;
}

// An integer range key holds ('range', <(min, max)>)
export function spinRow(settings: Gio.Settings, key: string, title: string): Adw.SpinRow {
    const limits = settings.settings_schema
        .get_key(key)
        .get_range()
        .get_child_value(1)
        .get_variant();
    const lower = limits.get_child_value(0).get_int32();
    const upper = limits.get_child_value(1).get_int32();
    const row = Adw.SpinRow.new_with_range(lower, upper, 1);

    row.title = title;
    settings.bind(key, row, 'value', Gio.SettingsBindFlags.DEFAULT);

    return row;
}

export function enumRow(
    settings: Gio.Settings,
    key: string,
    title: string,
    choices: string[],
): Adw.ComboRow {
    const row = new Adw.ComboRow({
        title,
        model: Gtk.StringList.new(choices),
        selected: settings.get_enum(key),
    });

    row.connect('notify::selected', () => {
        settings.set_enum(key, row.selected);
    });

    return row;
}

export function classifyKeyPress(keyval: number, modifiers: Gdk.ModifierType): KeyPress {
    const plain = modifiers === Gdk.ModifierType.NO_MODIFIER_MASK;

    if (plain && keyval === Gdk.KEY_Escape) {
        return 'cancel';
    }

    if (plain && keyval === Gdk.KEY_BackSpace) {
        return 'clear';
    }

    if (plain || !Gtk.accelerator_valid(keyval, modifiers)) {
        return 'ignore';
    }

    return 'save';
}

export function shortcutModifiers(state: Gdk.ModifierType): Gdk.ModifierType {
    return state & Gtk.accelerator_get_default_mod_mask();
}

export function acceleratorText(accelerator: string): string | null {
    const [parsed, keyval, modifiers] = Gtk.accelerator_parse(accelerator);

    if (!parsed || modifiers === null) {
        return null;
    }

    return Gtk.accelerator_get_label(keyval, modifiers);
}
