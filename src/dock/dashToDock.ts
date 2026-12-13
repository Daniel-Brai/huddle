import type { Dash } from 'resource:///org/gnome/shell/ui/dash.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import { DASH_TO_DOCK_EVENTS, DASH_TO_DOCK_UUID, EXTENSION_ACTIVE } from './dock.constants.js';
import type { DashToDockDocking, DashToDockManager, DockSource } from './dock.types.js';

// Reads the docks through docking.js, the module Dash to Dock itself loaded, so nothing of it runs twice
export class DashToDock implements DockSource {
    #docking: DashToDockDocking | null = null;

    #manager: DashToDockManager | null = null;

    #managerSignals: number[] = [];

    #stateSignal: number | null = null;

    #changed: (() => void) | null = null;

    dashes(): Dash[] {
        if (this.#docking?.DockManager.getDefault() == null) {
            return [];
        }

        return this.#docking.DockManager.allDocks.map(dock => dock.dash);
    }

    watch(changed: () => void): void {
        this.#changed = changed;
        this.#stateSignal = Main.extensionManager.connect(
            'extension-state-changed',
            (_manager, extension) => {
                if (extension.uuid === DASH_TO_DOCK_UUID) {
                    void this.#load();
                }
            },
        );

        void this.#load();
    }

    unwatch(): void {
        if (this.#stateSignal !== null) {
            Main.extensionManager.disconnect(this.#stateSignal);
        }

        this.#stateSignal = null;
        this.#changed = null;
        this.#forgetManager();
        this.#docking = null;
    }

    async #load(): Promise<void> {
        this.#forgetManager();
        this.#docking = null;

        const extension = installed(DASH_TO_DOCK_UUID);
        const isActive = extension !== undefined && Number(extension.state) === EXTENSION_ACTIVE;

        if (isActive) {
            const docking = (await import(
                `${extension.dir.get_uri()}/docking.js`
            )) as DashToDockDocking;

            // unwatch may have run while the module loaded
            if (this.#changed === null) {
                return;
            }

            this.#docking = docking;
            this.#listenTo(docking.DockManager.getDefault());
        }

        this.#changed?.();
    }

    #listenTo(manager: DashToDockManager | null): void {
        if (manager === null) {
            return;
        }

        this.#manager = manager;
        this.#managerSignals = DASH_TO_DOCK_EVENTS.map(event =>
            manager.connect(event, () => {
                this.#changed?.();
            }),
        );
    }

    #forgetManager(): void {
        for (const id of this.#managerSignals) {
            this.#manager?.disconnect(id);
        }

        this.#managerSignals = [];
        this.#manager = null;
    }
}

// lookup returns undefined for an extension that isn't installed, the typings leave that out
function installed(uuid: string): ReturnType<typeof Main.extensionManager.lookup> | undefined {
    return Main.extensionManager.lookup(uuid);
}
