import Gio from 'gi://Gio';
import St from 'gi://St';

// The system accent color reached extension CSS in GNOME 47 together with get_accent_color, so older shells keep the fallback blue
export class AccentStyles {
    #file: Gio.File;

    #loaded = false;

    constructor(path: string) {
        this.#file = Gio.File.new_for_path(path);
    }

    enable(): void {
        const hasAccent = 'get_accent_color' in St.ThemeContext.get_for_stage(global.stage);

        if (!hasAccent) {
            return;
        }

        this.#theme().load_stylesheet(this.#file);
        this.#loaded = true;
    }

    disable(): void {
        if (this.#loaded) {
            this.#theme().unload_stylesheet(this.#file);
        }

        this.#loaded = false;
    }

    #theme(): St.Theme {
        return St.ThemeContext.get_for_stage(global.stage).get_theme();
    }
}
