import type Gio from 'gi://Gio';
import type Meta from 'gi://Meta';

import type { Rect } from '../common/geometry.types.js';
import type { Scheduler } from '../common/scheduler.js';

export type GroupKind = 'stack' | 'split' | 'loose';

export interface GroupHost {
    readonly settings: Gio.Settings;
    readonly scheduler: Scheduler;
    place(window: Meta.Window, rect: Rect): void;
    follow(window: Meta.Window, rect: Rect): void;
}
