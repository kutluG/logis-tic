import { defineConfig } from 'vitest/config';
import swc from 'unplugin-swc';
import { resolve } from 'path';

/**
 * Vitest configuration for contract tests
 * 
 * Contract tests verify API responses against expected schemas,
 * ensuring API contracts are maintained across versions.
 */
export default defineConfig({
  test: {
    name: 'contract',
    globals: true,
    environment: 'node',
    include: ['tests/contract/**/*.contract.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      include: ['src/**/*.ts'],
      exclude: [
        'src/**/*.spec.ts',
        'src/**/*.test.ts',
        'src/main.ts',
        'src/**/*.module.ts',
        'src/database/migrations/**',
      ],
    },
    setupFiles: ['tests/contract/setup.ts'],
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
  plugins: [swc.vite()],
});
