import next from 'eslint-config-next/core-web-vitals';
import ts from 'eslint-config-next/typescript';
import { defineConfig, globalIgnores } from 'eslint/config';
export default defineConfig([
  ...next,
  ...ts,
  globalIgnores(['storybook-static/**', 'test-results/**', 'reports/**', 'playwright-report/**']),
  {
    files: ['app/**/*.tsx', 'sections/**/*.tsx', 'components/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXOpeningElement[name.name="button"]',
          message: 'Используйте Button или IconButton из components/ui/Action.',
        },
      ],
    },
  },
]);
