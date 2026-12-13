import type Gio from 'gi://Gio';

import type { Dash } from 'resource:///org/gnome/shell/ui/dash.js';

import { SignalBag } from '../common/signalBag.js';
import type { GroupManager } from '../groups/groupManager.js';
import { DashToDock } from './dashToDock.js';
import type { DockSource } from './dock.types.js';
import { GnomeDash } from './gnomeDash.js';
import { GroupShelf } from './groupShelf.js';

export class DockGroups {
    #manager: GroupManager;

    #settings: Gio.Settings;

    #sources: DockSource[] = [new GnomeDash(), new DashToDock()];

    #shelves = new Map<Dash, GroupShelf>();

    #settingSignals = new SignalBag();

    #stopListening: (() => void) | null = null;

    constructor(manager: GroupManager, settings: Gio.Settings) {
        this.#manager = manager;
        this.#settings = settings;
    }

    enable(): void {
        this.#settingSignals.track(
            this.#settings,
            this.#settings.connect('changed::show-in-dock', () => {
                this.#apply();
            }),
        );

        this.#apply();
    }

    disable(): void {
        this.#settingSignals.clear();
        this.#hide();
    }

    #apply(): void {
        if (this.#settings.get_boolean('show-in-dock')) {
            this.#show();
        } else {
            this.#hide();
        }
    }

    #show(): void {
        if (this.#stopListening !== null) {
            return;
        }

        this.#stopListening = this.#manager.onChanged(() => {
            this.#sync();
        });

        for (const source of this.#sources) {
            source.watch(() => {
                this.#sync();
            });
        }

        this.#sync();
    }

    #hide(): void {
        this.#stopListening?.();
        this.#stopListening = null;

        for (const source of this.#sources) {
            source.unwatch();
        }

        for (const shelf of [...this.#shelves.values()]) {
            shelf.destroy();
        }

        this.#shelves.clear();
    }

    #sync(): void {
        const dashes = new Set(this.#sources.flatMap(source => source.dashes()));

        for (const [dash, shelf] of [...this.#shelves]) {
            if (!dashes.has(dash)) {
                shelf.destroy();
            }
        }

        for (const dash of dashes) {
            if (!this.#shelves.has(dash)) {
                const shelf = new GroupShelf(dash, () => {
                    this.#shelves.delete(dash);
                });

                this.#shelves.set(dash, shelf);
            }
        }

        for (const shelf of this.#shelves.values()) {
            shelf.show(this.#manager.groups);
        }
    }
}
