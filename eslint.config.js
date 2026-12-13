import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
    { ignores: ['build/', 'dist/', 'node_modules/', 'eslint.config.js'] },
    js.configs.recommended,
    tseslint.configs.strictTypeChecked,
    {
        languageOptions: {
            parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
        },
        rules: {
            curly: ['error', 'all'],
            'no-nested-ternary': 'error',
            'max-params': ['error', 4],
            '@typescript-eslint/no-non-null-assertion': 'error',
            '@typescript-eslint/no-explicit-any': 'error',
            '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
            '@typescript-eslint/no-floating-promises': 'error',
            '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
        },
    },
    {
        // GNOME Shell hands every extension an Adw.PreferencesWindow, still true on 51
        files: ['src/prefs.ts'],
        rules: { '@typescript-eslint/no-deprecated': 'off' },
    },
);
