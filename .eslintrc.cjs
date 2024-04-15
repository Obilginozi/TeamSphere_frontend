/* eslint-env node */
/**
 * Pragmatic rules so `npm run lint` passes on the existing codebase; tighten over time.
 */
module.exports = {
  root: true,
  env: { browser: true, es2022: true },
  globals: {
    process: 'readonly',
  },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended',
  ],
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  settings: { react: { version: 'detect' } },
  plugins: ['react-refresh'],
  rules: {
    'no-unused-vars': 'off',
    'no-useless-escape': 'off',
    'react/prop-types': 'off',
    'react-hooks/exhaustive-deps': 'off',
    'react/no-unescaped-entities': 'off',
    'react-refresh/only-export-components': 'off',
  },
  ignorePatterns: ['dist', 'node_modules'],
  overrides: [
    {
      files: ['vite.config.js'],
      env: { node: true },
      globals: { __dirname: 'readonly', process: 'readonly' },
    },
  ],
}
