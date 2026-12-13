import type { SHORTCUTS } from './keybindings.constants.js';

export type Shortcut = (typeof SHORTCUTS)[number];

export type ShortcutSection = Shortcut['section'];

export type ShortcutKey = Shortcut['key'];
