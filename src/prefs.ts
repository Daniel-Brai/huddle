import type Adw from 'gi://Adw';

import { ExtensionPreferences } from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

import { GeneralPage } from './prefs/generalPage.js';
import { ShortcutsPage } from './prefs/shortcutsPage.js';

export default class HuddlePreferences extends ExtensionPreferences {
    // TODO(Daniel): GNOME doesn't send the new type of the preferences window to the extension
    // update it when they do that but for now this works
    override fillPreferencesWindow(window: Adw.PreferencesWindow): Promise<void> {
        const settings = this.getSettings();

        window.set_default_size(620, 700);
        window.add(new GeneralPage(settings).page);
        window.add(new ShortcutsPage(settings, window).page);

        return Promise.resolve();
    }
}
