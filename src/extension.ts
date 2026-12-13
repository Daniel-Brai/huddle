import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

import { HuddleSession } from './session.js';

export default class HuddleExtension extends Extension {
    #session: HuddleSession | null = null;

    override enable(): void {
        this.#session = new HuddleSession({
            uuid: this.uuid,
            path: this.path,
            settings: this.getSettings(),
            openPreferences: () => {
                this.openPreferences();
            },
        });
    }

    override disable(): void {
        this.#session?.destroy();
        this.#session = null;
    }
}
