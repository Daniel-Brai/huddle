// Marks text for translation where gettext can't run yet, xgettext finds it with --keyword=N_
export function N_(text: string): string {
    return text;
}

export function fill(template: string, value: string): string {
    return template.replace('%s', () => value);
}
