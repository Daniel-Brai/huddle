import type Clutter from 'gi://Clutter';
import type Meta from 'gi://Meta';
import type Shell from 'gi://Shell';
import type St from 'gi://St';

import type { WindowGroup } from '../groups/group.js';
import type { GroupKind } from '../groups/group.types.js';

export interface SwitcherAppIcon extends St.BoxLayout {
    app: Shell.App;
    cachedWindows: Meta.Window[];
    label: St.Label;
    icon: Clutter.Actor | null;
    _iconBin: St.Bin;
    set_size(size: number): void;
}

type AppIconClass = new (app: Shell.App) => SwitcherAppIcon;

export interface AppSwitcherList {
    icons: SwitcherAppIcon[];
    _addIcon(icon: SwitcherAppIcon): void;
    _removeIcon(app: Shell.App): void;
}

export interface AppSwitcherPopupInternals {
    _switcherList: AppSwitcherList;
}

export interface AltTabInternals {
    AppIcon: AppIconClass;
}

export interface SwitcherSource<App, Window> {
    app: App;
    windows: readonly Window[];
}

export type SwitcherEntry<App, Window, Group> =
    | { kind: 'app'; app: App; windows: Window[] }
    | { kind: 'group'; group: Group; windows: Window[] };

export type AltTabEntry = SwitcherEntry<Shell.App, Meta.Window, WindowGroup>;

export interface GroupIconOptions {
    kind: GroupKind;
    apps: [Shell.App, ...Shell.App[]];
    windows: Meta.Window[];
    label: string;
}

export interface BadgeSlot {
    x: number;
    y: number;
    size: number;
}
