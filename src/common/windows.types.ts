import type Meta from 'gi://Meta';

// GNOME 45 to 48 take the directions to unmaximize, 49 and later take none
export interface FlagsUnmaximize {
    unmaximize(flags: Meta.MaximizeFlags): void;
}
