import { N_ } from '../common/i18n.helpers.js';

export const SHORTCUTS = [
    { key: 'stack-with-next', section: 'make', title: N_('Stack with the next window') },
    { key: 'split-with-next', section: 'make', title: N_('Split with the next window') },
    { key: 'group-with-next', section: 'make', title: N_('Group loosely with the next window') },
    { key: 'next-tab', section: 'inside', title: N_('Next window in the group') },
    { key: 'previous-tab', section: 'inside', title: N_('Previous window in the group') },
    { key: 'move-window-back', section: 'inside', title: N_('Move the window back') },
    { key: 'move-window-forward', section: 'inside', title: N_('Move the window forward') },
    { key: 'shrink-window', section: 'inside', title: N_('Less room in a split') },
    { key: 'grow-window', section: 'inside', title: N_('More room in a split') },
    { key: 'flip-split', section: 'inside', title: N_('Flip a split') },
    { key: 'cycle-group-kind', section: 'inside', title: N_('Turn into the next kind of group') },
    { key: 'rename-group', section: 'inside', title: N_('Name the group') },
    { key: 'open-menu', section: 'inside', title: N_('Open the Huddle menu') },
    { key: 'leave-group', section: 'leave', title: N_('Take the window out of its group') },
    { key: 'dissolve-group', section: 'leave', title: N_('Break up the group') },
] as const;

export const KEY_LABELS: Record<string, string> = {
    bracketleft: '[',
    bracketright: ']',
    comma: ',',
    period: '.',
    backslash: '\\',
    Page_Up: 'Page Up',
    Page_Down: 'Page Down',
};
