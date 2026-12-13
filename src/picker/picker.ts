import type Gio from 'gi://Gio';
import Meta from 'gi://Meta';

import type { Scheduler } from '../common/scheduler.js';
import { SignalBag } from '../common/signalBag.js';
import * as Windows from '../common/windows.helpers.js';
import type { GroupManager } from '../groups/groupManager.js';
import type { GroupKind } from '../groups/group.types.js';
import { PickMark } from '../ui/pickMark.js';
import { CHOOSER_MAX_WINDOWS } from '../ui/ui.constants.js';
import { WindowChooser } from '../ui/windowChooser.js';
import type { PendingPick } from './picker.types.js';

export class Picker {
    #manager: GroupManager;

    #settings: Gio.Settings;

    #scheduler: Scheduler;

    #signals = new SignalBag();

    #anchorSignals = new SignalBag();

    #pending: PendingPick | null = null;

    #chooser: WindowChooser | null = null;

    #mark: PickMark | null = null;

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
        const candidates = this.#candidates(anchor);

        this.#chooser = new WindowChooser({
            kind,
            appName: Windows.appName(anchor),
            windows: candidates.slice(0, CHOOSER_MAX_WINDOWS),
            hiddenCount: Math.max(candidates.length - CHOOSER_MAX_WINDOWS, 0),
            monitorIndex: anchor.get_monitor(),
            choose: window => {
                this.#join(window);
            },
        });
        this.#mark = new PickMark(anchor);
        this.#timeout = this.#scheduler.timeout(seconds * 1000, () => {
            this.cancel();
        });
    }

    cancel(): void {
        this.#anchorSignals.clear();
        this.#scheduler.cancel(this.#timeout);
        this.#chooser?.destroy();
        this.#mark?.destroy();

        this.#timeout = null;
        this.#chooser = null;
        this.#mark = null;
        this.#pending = null;
    }

    #onFocusChanged(): void {
        const window = Windows.focused();

        if (Windows.isGroupable(window)) {
            this.#join(window);
        }
    }

    #join(window: Meta.Window): void {
        const pending = this.#pending;

        if (pending === null || window === pending.anchor) {
            return;
        }

        this.cancel();
        this.#manager.join(pending.anchor, window, pending.kind);
    }

    #candidates(anchor: Meta.Window): Meta.Window[] {
        const anchorGroup = this.#manager.groupOf(anchor);
        const mostRecentFirst = global.display.get_tab_list(Meta.TabList.NORMAL_ALL, null);
        return mostRecentFirst.filter(window => {
            const isSelf = window === anchor || anchorGroup?.has(window) === true;

            return !isSelf && Windows.isGroupable(window);
        });
    }
}
