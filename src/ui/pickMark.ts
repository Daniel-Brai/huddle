import Clutter from 'gi://Clutter';
import type Meta from 'gi://Meta';

import { SignalBag } from '../common/signalBag.js';
import * as Windows from '../common/windows.helpers.js';
import { Outline } from './outline.js';
import { PICK_MARK_DIM, PICK_MARK_PULSE_MS } from './ui.constants.js';
import * as WindowLayer from './windowLayer.helpers.js';

// Sits on top of the window rather than under it so it still shows when the window is maximized
export class PickMark {
    #outline = new Outline('huddle-pick-mark', 0);

    #window: Meta.Window;

    #signals = new SignalBag();

    constructor(window: Meta.Window) {
        this.#window = window;

        for (const signal of ['position-changed', 'size-changed'] as const) {
            this.#signals.track(
                window,
                window.connect(signal, () => {
                    this.#follow();
                }),
            );
        }

        this.#follow();
        this.#outline.actor.show();
        this.#outline.actor.ease({
            opacity: PICK_MARK_DIM,
            duration: PICK_MARK_PULSE_MS,
            mode: Clutter.AnimationMode.EASE_IN_OUT_SINE,
            repeatCount: -1,
            autoReverse: true,
        });
    }

    destroy(): void {
        this.#signals.clear();
        this.#outline.actor.remove_all_transitions();
        this.#outline.destroy();
    }

    #follow(): void {
        this.#outline.setGeometry(Windows.frameOf(this.#window));
        WindowLayer.placeAbove(this.#outline.actor, this.#window);
    }
}
