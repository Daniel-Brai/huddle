import type Clutter from 'gi://Clutter';
import type Meta from 'gi://Meta';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import * as Windows from '../common/windows.helpers.js';

// Decorations live in global.window_group so they stack with windows instead of floating over everything
export function add(actor: Clutter.Actor): void {
    global.window_group.add_child(actor);
}

// On X11 the shell only gets clicks inside tracked chrome, so only parts people click are tracked
export function acceptClicks(actor: Clutter.Actor): void {
    Main.layoutManager.trackChrome(actor);
}

export function ignoreClicks(actor: Clutter.Actor): void {
    Main.layoutManager.untrackChrome(actor);
}

export function remove(actor: Clutter.Actor): void {
    actor.destroy();
}

export function placeBelow(actor: Clutter.Actor, window: Meta.Window): void {
    const windowActor = Windows.actor(window);

    if (windowActor?.get_parent() === global.window_group) {
        global.window_group.set_child_below_sibling(actor, windowActor);
    }
}

export function placeAbove(actor: Clutter.Actor, window: Meta.Window): void {
    const windowActor = Windows.actor(window);

    if (windowActor?.get_parent() === global.window_group) {
        global.window_group.set_child_above_sibling(actor, windowActor);
    }
}

export function lowest(windows: readonly Meta.Window[]): Meta.Window | null {
    const order = global.window_group.get_children();
    const depthOf = (window: Meta.Window): number => {
        const actor = Windows.actor(window);

        return actor ? order.indexOf(actor) : -1;
    };

    const stacked = windows.filter(window => depthOf(window) >= 0);

    stacked.sort((a, b) => depthOf(a) - depthOf(b));

    return stacked[0] ?? null;
}
