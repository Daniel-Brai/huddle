import type Meta from 'gi://Meta';

export interface TabActions {
    activate(window: Meta.Window): void;
}
