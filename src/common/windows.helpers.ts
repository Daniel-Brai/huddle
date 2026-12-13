import Meta from 'gi://Meta';
import Shell from 'gi://Shell';

import type { Rect } from './geometry.types.js';
import type { FlagsUnmaximize } from './windows.types.js';

export function isGroupable(window: Meta.Window | null): window is Meta.Window {
    if (window === null) {
        return false;
    }

    const isNormal = window.get_window_type() === Meta.WindowType.NORMAL;
    const isDialog = window.get_transient_for() !== null;
    const isHidden = window.is_skip_taskbar() || window.is_on_all_workspaces();

    return isNormal && !isDialog && !isHidden;
}

export function isMaximized(window: Meta.Window): boolean {
    return window.maximized_horizontally || window.maximized_vertically;
}

export function isFloating(window: Meta.Window): boolean {
    return !isMaximized(window) && !window.is_fullscreen();
}

export function isVisible(window: Meta.Window): boolean {
    const activeWorkspace = global.workspace_manager.get_active_workspace();
    const onActiveWorkspace = window.get_workspace() === activeWorkspace;

    return onActiveWorkspace && !window.minimized && !window.is_fullscreen();
}

export function isShownOn(window: Meta.Window, workspace: Meta.Workspace | null): boolean {
    return !window.minimized && window.get_workspace() === workspace;
}

export function unmaximize(window: Meta.Window): void {
    if (typeof window.set_maximize_flags === 'function') {
        window.unmaximize();
        return;
    }

    (window as unknown as FlagsUnmaximize).unmaximize(Meta.MaximizeFlags.BOTH);
}

export function setMinimized(window: Meta.Window, minimized: boolean): void {
    if (minimized) {
        window.minimize();
    } else {
        window.unminimize();
    }
}

export function focus(window: Meta.Window): void {
    window.activate(global.get_current_time());
}

export function frameOf(window: Meta.Window): Rect {
    const { x, y, width, height } = window.get_frame_rect();

    return { x, y, width, height };
}

export function workAreaOf(window: Meta.Window): Rect {
    const { x, y, width, height } = window.get_work_area_current_monitor();

    return { x, y, width, height };
}

export function title(window: Meta.Window): string {
    return window.get_title() || app(window)?.get_name() || '';
}

export function appName(window: Meta.Window): string {
    return app(window)?.get_name() ?? title(window);
}

export function app(window: Meta.Window): Shell.App | null {
    return Shell.WindowTracker.get_default().get_window_app(window);
}

export function actor(window: Meta.Window): Meta.WindowActor | null {
    return window.get_compositor_private<Meta.WindowActor | null>();
}

export function focused(): Meta.Window | null {
    const window: Meta.Window | null = global.display.focus_window;

    return window;
}
