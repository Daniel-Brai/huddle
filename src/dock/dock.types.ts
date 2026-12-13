import type { Dash } from 'resource:///org/gnome/shell/ui/dash.js';

// dash.js registers icon-size-changed, the typings leave it out
export interface IconSizeSignal {
    connect(signal: 'icon-size-changed', callback: () => void): number;
}

export interface DockSource {
    dashes(): Dash[];
    watch(changed: () => void): void;
    unwatch(): void;
}

// The part of Dash to Dock's docking.js Huddle reads, its DockDash keeps the same fields as GNOME's Dash
export interface DashToDockDocking {
    DockManager: {
        readonly allDocks: { dash: Dash }[];
        getDefault(): DashToDockManager | null;
    };
}

export interface DashToDockManager {
    connect(signal: string, callback: () => void): number;
    disconnect(id: number): void;
}
