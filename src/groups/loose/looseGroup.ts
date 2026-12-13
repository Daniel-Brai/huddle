import type Meta from 'gi://Meta';

import { sameSize, translate, union } from '../../common/geometry.helpers.js';
import type { Rect } from '../../common/geometry.types.js';
import * as Windows from '../../common/windows.helpers.js';
import { Outline } from '../../ui/outline.js';
import * as WindowLayer from '../../ui/windowLayer.helpers.js';
import { WindowGroup } from '../group.js';
import { RING_WIDTH } from './loose.constants.js';

export class LooseGroup extends WindowGroup {
    readonly kind = 'loose';

    #outlines = new Map<Meta.Window, Outline>();

    get bounds(): Rect {
        const frames = this.members.map(member => Windows.frameOf(member));

        return union(frames) ?? { x: 0, y: 0, width: 0, height: 0 };
    }

    layout(): void {
        this.refresh();
    }

    geometryChanged(window: Meta.Window, before: Rect, after: Rect): void {
        const movedOnly = sameSize(before, after) && !Windows.isMaximized(window);

        if (movedOnly) {
            this.#moveSiblings(window, after.x - before.x, after.y - before.y);
        }

        this.refresh();
    }

    override trackGeometry(window: Meta.Window): void {
        this.#outlines.get(window)?.setGeometry(Windows.frameOf(window));
    }

    refresh(): void {
        for (const [window, outline] of this.#outlines) {
            this.#refreshOutline(window, outline);
        }
    }

    destroy(): void {
        for (const outline of this.#outlines.values()) {
            outline.destroy();
        }

        this.#outlines.clear();
    }

    protected membersChanged(): void {
        for (const [window, outline] of this.#outlines) {
            if (!this.has(window)) {
                outline.destroy();
                this.#outlines.delete(window);
            }
        }

        for (const window of this.members) {
            if (!this.#outlines.has(window)) {
                this.#outlines.set(window, new Outline('huddle-outline', RING_WIDTH));
            }
        }

        this.refresh();
    }

    #moveSiblings(window: Meta.Window, dx: number, dy: number): void {
        const movable = this.siblingsOf(window).filter(sibling => Windows.isFloating(sibling));

        for (const sibling of movable) {
            this.host.follow(sibling, translate(Windows.frameOf(sibling), dx, dy));
        }
    }

    #refreshOutline(window: Meta.Window, outline: Outline): void {
        const shown = this.highlighted && Windows.isVisible(window) && Windows.isFloating(window);

        if (!shown) {
            outline.actor.hide();
            return;
        }

        outline.actor.show();
        outline.setGeometry(Windows.frameOf(window));
        WindowLayer.placeBelow(outline.actor, window);
    }
}
