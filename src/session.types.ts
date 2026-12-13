import type Gio from 'gi://Gio';

export interface SessionOptions {
    uuid: string;
    path: string;
    settings: Gio.Settings;
    openPreferences: () => void;
}
