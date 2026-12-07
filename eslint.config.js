import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'dist',
      'node_modules',
      'public/mockServiceWorker.js',
      'playwright-report',
      'test-results',
    ],
  },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  // Architectural Guardrail 1: Shared UI components must stay domain-agnostic
  {
    files: ['src/components/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/*', '../features/*', '../../features/*'],
              message:
                'Shared components in src/components/ must not import from src/features/. Pass domain data via props.',
            },
          ],
        },
      ],
    },
  },
  // Architectural Guardrail 2: Feature modules must not cross-import another feature's internals
  {
    files: ['src/features/workspaces/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/members/*', '../members/*'],
              message:
                'Features must not cross-import another feature. Share types via src/contracts/ or UI via src/components/.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/features/members/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/workspaces/*', '../workspaces/*'],
              message:
                'Features must not cross-import another feature. Use src/contracts/ for shared schemas and src/api/client for cross-domain lookups.',
            },
          ],
        },
      ],
    },
  },
  // Architectural Guardrail 3: Page & UI files must use api/hooks rather than raw fetch
  {
    files: ['src/features/**/*Page.tsx', 'src/features/**/*Modal.tsx'],
    rules: {
      'no-restricted-globals': [
        'error',
        {
          name: 'fetch',
          message:
            'Do not call fetch() directly in UI components. Use the feature api.ts + hooks.ts layer.',
        },
      ],
    },
  },
);
