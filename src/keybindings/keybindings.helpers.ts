import { KEY_LABELS } from './keybindings.constants.js';

export function acceleratorLabel(accelerator: string): string {
    const parts = accelerator.split('>');
    const key = parts.pop() ?? '';
    const modifiers = parts.map(part => part.replace('<', ''));
    const keyLabel = KEY_LABELS[key] ?? key.toUpperCase();

    return [...modifiers, keyLabel].join('+');
}
