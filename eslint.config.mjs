// ESLint flat config: core recommended rules + eslint-plugin-security.
// Do NOT weaken or disable rules to make findings go away. Fix the code instead.
import js from '@eslint/js';
import security from 'eslint-plugin-security';

export default [
  { ignores: ['node_modules/**', 'reports/**', 'coverage/**', 'scripts/**'] }, // scripts/ is lab tooling, not app code
  js.configs.recommended,
  security.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'commonjs',
      globals: {
        require: 'readonly', module: 'writable', __dirname: 'readonly',
        process: 'readonly', console: 'readonly', Buffer: 'readonly', fetch: 'readonly', setTimeout: 'readonly',
      },
    },
    rules: {
      'no-eval': 'error',
    },
  },
  {
    files: ['**/*.mjs'],
    languageOptions: { sourceType: 'module' },
  },
];
