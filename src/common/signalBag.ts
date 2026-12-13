import type GObject from 'gi://GObject';

export class SignalBag {
    #connections: [GObject.Object, number][] = [];

    track(target: GObject.Object, id: number): void {
        this.#connections.push([target, id]);
    }

    clear(): void {
        for (const [target, id] of this.#connections) {
            target.disconnect(id);
        }

        this.#connections = [];
    }
}
