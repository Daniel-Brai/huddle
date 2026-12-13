import type Gio from 'gi://Gio';
import Meta from 'gi://Meta';
import Shell from 'gi://Shell';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import type { ShortcutKey } from './keybindings.types.js';

export class Keybindings {
    #settings: Gio.Settings;

    #bound: ShortcutKey[] = [];

    constructor(settings: Gio.Settings) {
        this.#settings = settings;
    }

    bind(key: ShortcutKey, handler: () => void): void {
        Main.wm.addKeybinding(
            key,
            this.#settings,
            Meta.KeyBindingFlags.NONE,
            Shell.ActionMode.NORMAL,
            handler,
        );
        this.#bound.push(key);
    }

    clear(): void {
        for (const key of this.#bound) {
            Main.wm.removeKeybinding(key);
        }

        this.#bound = [];
    }
}
