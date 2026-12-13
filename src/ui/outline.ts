import St from 'gi://St';

import { inflate } from '../common/geometry.helpers.js';
import type { Rect } from '../common/geometry.types.js';
import * as WindowLayer from './windowLayer.helpers.js';

export class Outline {
    readonly actor: St.Widget;

    #inset: number;

    constructor(styleClass: string, inset: number) {
        this.#inset = inset;
        this.actor = new St.Widget({ style_class: styleClass, visible: false });

        WindowLayer.add(this.actor);
    }

    setInset(inset: number): void {
        this.#inset = inset;
    }

    setGeometry(rect: Rect): void {
        const outer = inflate(rect, this.#inset);

        this.actor.set_position(outer.x, outer.y);
        this.actor.set_size(outer.width, outer.height);
    }

    destroy(): void {
        WindowLayer.remove(this.actor);
    }
}
