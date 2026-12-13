import Clutter from 'gi://Clutter';
import St from 'gi://St';

import { gettext as _ } from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Dialog from 'resource:///org/gnome/shell/ui/dialog.js';
import * as ModalDialog from 'resource:///org/gnome/shell/ui/modalDialog.js';

import type { RenameRequest } from './renameDialog.types.js';

export class RenameDialog {
    #dialog = new ModalDialog.ModalDialog({ destroyOnClose: true });

    #entry: St.Entry;

    constructor(request: RenameRequest) {
        this.#entry = new St.Entry({
            style_class: 'huddle-rename-entry',
            text: request.current ?? '',
            hint_text: request.fallback,
            can_focus: true,
            x_expand: true,
        });

        const save = (): void => {
            request.save(this.#entry.get_text());
            this.#dialog.close();
        };

        this.#dialog.contentLayout.add_child(
            new Dialog.MessageDialogContent({ title: _('Name this group') }),
        );
        this.#dialog.contentLayout.add_child(this.#entry);
        this.#entry.clutter_text.connect('activate', save);
        this.#dialog.setButtons([
            {
                label: _('Cancel'),
                action: () => {
                    this.#dialog.close();
                },
                key: Clutter.KEY_Escape,
            },
            { label: _('Save'), action: save, default: true },
        ]);
        this.#dialog.setInitialKeyFocus(this.#entry);
    }

    open(): void {
        this.#dialog.open();
        this.#entry.clutter_text.set_selection(0, -1);
    }

    close(): void {
        const { state } = this.#dialog;
        const isShowing = state === ModalDialog.State.OPENED || state === ModalDialog.State.OPENING;

        if (isShowing) {
            this.#dialog.close();
        }
    }
}
