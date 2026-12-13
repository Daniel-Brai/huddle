import GLib from 'gi://GLib';

export class Scheduler {
    #sources = new Set<number>();

    idle(callback: () => void): number {
        const id = GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
            this.#sources.delete(id);
            callback();

            return GLib.SOURCE_REMOVE;
        });

        this.#sources.add(id);

        return id;
    }

    timeout(milliseconds: number, callback: () => void): number {
        const id = GLib.timeout_add(GLib.PRIORITY_DEFAULT, milliseconds, () => {
            this.#sources.delete(id);
            callback();

            return GLib.SOURCE_REMOVE;
        });

        this.#sources.add(id);

        return id;
    }

    cancel(id: number | null): void {
        if (id !== null && this.#sources.delete(id)) {
            GLib.source_remove(id);
        }
    }

    clear(): void {
        for (const id of this.#sources) {
            GLib.source_remove(id);
        }

        this.#sources.clear();
    }
}
