import * as AltTab from 'resource:///org/gnome/shell/ui/altTab.js';

import type { AltTabInternals } from './switcher.types.js';

// altTab.js exports AppIcon on every version from 45 to 51, the typings leave it out
export const { AppIcon } = AltTab as unknown as AltTabInternals;
