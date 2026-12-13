import type Gio from 'gi://Gio';

import type { Scheduler } from '../common/scheduler.js';
import { SignalBag } from '../common/signalBag.js';
import * as Windows from '../common/windows.helpers.js';
import type { GroupManager } from '../groups/groupManager.js';
import type { GroupKind } from '../groups/group.types.js';
import { PickHint } from '../ui/pickHint.js';
import type { PendingPick } from './picker.types.js';

export class Picker {
    #manager: GroupManager;

    #settings: Gio.Settings;

    #scheduler: Scheduler;

    #signals = new SignalBag();

    #anchorSignals = new SignalBag();

    #pending: PendingPick | null = null;

    #hint: PickHint | null = null;

    #timeout: number | null = null;

    constructor(manager: GroupManager, settings: Gio.Settings, scheduler: Scheduler) {
        this.#manager = manager;
        this.#settings = settings;
        this.#scheduler = scheduler;
    }

    enable(): void {
        this.#signals.track(
            global.display,
            global.display.connect('notify::focus-window', () => {
                this.#onFocusChanged();
            }),
        );
    }

    disable(): void {
        this.#signals.clear();
        this.cancel();
    }

    start(kind: GroupKind): void {
        const anchor = Windows.focused();
        const isRepeat = this.#pending?.kind === kind && this.#pending.anchor === anchor;

        this.cancel();

        if (isRepeat || !Windows.isGroupable(anchor)) {
            return;
        }

        const seconds = this.#settings.get_int('pick-timeout');

        this.#pending = { kind, anchor };
        this.#anchorSignals.track(
            anchor,
            anchor.connect('unmanaging', () => {
                this.cancel();
            }),
        );
        this.#hint = new PickHint(kind, Windows.appName(anchor));
        this.#timeout = this.#scheduler.timeout(seconds * 1000, () => {
            this.cancel();
        });
    }

    cancel(): void {
        this.#anchorSignals.clear();
        this.#scheduler.cancel(this.#timeout);
        this.#hint?.destroy();

        this.#timeout = null;
        this.#hint = null;
        this.#pending = null;
    }

    #onFocusChanged(): void {
        const pending = this.#pending;
        const window = Windows.focused();

        if (pending === null || !Windows.isGroupable(window) || window === pending.anchor) {
            return;
        }

        this.cancel();
        this.#manager.join(pending.anchor, window, pending.kind);
    }
}
