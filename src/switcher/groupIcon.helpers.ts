import type Meta from 'gi://Meta';
import type Shell from 'gi://Shell';

import * as Windows from '../common/windows.helpers.js';

export function appsOf(windows: readonly Meta.Window[]): Shell.App[] {
    const apps = windows.map(window => Windows.app(window)).filter(app => app !== null);

    return [...new Set(apps)];
}
