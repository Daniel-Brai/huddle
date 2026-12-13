import type Meta from 'gi://Meta';

import type { GroupKind } from '../groups/group.types.js';

export interface WindowChooserOptions {
    kind: GroupKind;
    appName: string;
    windows: Meta.Window[];
    hiddenCount: number;
    monitorIndex: number;
    choose: (window: Meta.Window) => void;
}
