import type { Rect } from '../common/geometry.types.js';
import type { WindowGroup } from './group.js';
import { SPLIT_TOP_TO_BOTTOM } from './group.constants.js';
import type { GroupHost, GroupKind } from './group.types.js';
import { LooseGroup } from './loose/looseGroup.js';
import { SplitGroup } from './split/splitGroup.js';
import { StackGroup } from './stack/stackGroup.js';

export function createGroup(kind: GroupKind, host: GroupHost, id: number, area: Rect): WindowGroup {
    if (kind === 'stack') {
        return new StackGroup(host, id, area);
    }

    if (kind === 'split') {
        const vertical = host.settings.get_enum('split-direction') === SPLIT_TOP_TO_BOTTOM;

        return new SplitGroup(host, id, area, vertical);
    }

    return new LooseGroup(host, id);
}
