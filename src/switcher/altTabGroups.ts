import Meta from 'gi://Meta';
import type Shell from 'gi://Shell';

import { InjectionManager } from 'resource:///org/gnome/shell/extensions/extension.js';
import * as AltTab from 'resource:///org/gnome/shell/ui/altTab.js';

import type { GroupManager } from '../groups/groupManager.js';
import { groupLabel } from '../ui/ui.helpers.js';
import { AppIcon } from './appIcon.js';
import { GroupIcon } from './groupIcon.js';
import { appsOf } from './groupIcon.helpers.js';
import { planEntries } from './switcher.helpers.js';
import type {
    AltTabEntry,
    AppSwitcherList,
    AppSwitcherPopupInternals,
    SwitcherAppIcon,
} from './switcher.types.js';

// Runs right after GNOME builds its Alt+Tab list and swaps group members for one tile per group
export class AltTabGroups {
    #injections = new InjectionManager();

    #manager: GroupManager;

    constructor(manager: GroupManager) {
        this.#manager = manager;
    }

    enable(): void {
        const regroup = (list: AppSwitcherList): void => {
            this.#regroup(list);
        };

        this.#injections.overrideMethod(AltTab.AppSwitcherPopup.prototype, '_init', original => {
            return function (this: AltTab.AppSwitcherPopup) {
                original.call(this);

                // _switcherList is the popup's own AppSwitcher
                regroup((this as unknown as AppSwitcherPopupInternals)._switcherList);
            };
        });
    }

    disable(): void {
        this.#injections.clear();
    }

    #regroup(list: AppSwitcherList): void {
        const sources = list.icons.map(icon => ({ app: icon.app, windows: icon.cachedWindows }));
        const shown = new Set(sources.flatMap(source => source.windows));
        const groupOf = (window: Meta.Window) => this.#manager.groupOf(window);

        if (![...shown].some(window => groupOf(window) !== null)) {
            return;
        }

        const mostRecentFirst = global.display
            .get_tab_list(Meta.TabList.NORMAL_ALL, null)
            .filter(window => shown.has(window));
        const entries = planEntries(sources, mostRecentFirst, groupOf);

        for (const source of sources) {
            list._removeIcon(source.app);
        }

        for (const entry of entries) {
            const icon = this.#iconFor(entry);

            if (icon !== null) {
                list._addIcon(icon);
            }
        }
    }

    #iconFor(entry: AltTabEntry): SwitcherAppIcon | null {
        if (entry.kind === 'app') {
            return this.#appIcon(entry.app, entry.windows);
        }

        const [front, ...rest] = appsOf(entry.windows);

        if (front === undefined) {
            return null;
        }

        return new GroupIcon({
            kind: entry.group.kind,
            apps: [front, ...rest],
            windows: entry.windows,
            label: groupLabel(entry.group),
        });
    }

    #appIcon(app: Shell.App, windows: Meta.Window[]): SwitcherAppIcon {
        const icon = new AppIcon(app);

        icon.cachedWindows = windows;

        return icon;
    }
}
