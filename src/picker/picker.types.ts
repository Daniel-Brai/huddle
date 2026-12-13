import type Meta from 'gi://Meta';

import type { GroupKind } from '../groups/group.types.js';

export interface PendingPick {
    kind: GroupKind;
    anchor: Meta.Window;
}
