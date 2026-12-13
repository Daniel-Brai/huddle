import type Gio from 'gi://Gio';

import type { WindowGroup } from '../groups/group.js';

export interface IndicatorOptions {
    uuid: string;
    iconPath: string;
    settings: Gio.Settings;
    openPreferences: () => void;
    rename: (group: WindowGroup) => void;
}
