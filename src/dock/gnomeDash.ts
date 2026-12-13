import type { Dash } from 'resource:///org/gnome/shell/ui/dash.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import type { DockSource } from './dock.types.js';

export class GnomeDash implements DockSource {
    dashes(): Dash[] {
        return [Main.overview.dash];
    }

    watch(_changed: () => void): void {}

    unwatch(): void {}
}
