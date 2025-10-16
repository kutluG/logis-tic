import { resolve } from 'path';

import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.spec.ts'],
    exclude: ['node_modules', 'dist', 'build', '.next'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      include: ['src/health/**', 'src/modules/auth/**'],
      exclude: [
        'node_modules/',
        'dist/',
        'src/main.ts',
        'src/app.module.ts',
        'src/index.ts',
        'src/**/*.module.ts',
        'src/common/**',
        '**/*.spec.ts',
        '**/*.config.ts',
        '**/*.d.ts',
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
      },
    },
    setupFiles: [],
    mockReset: true,
    restoreMocks: true,
  },
  plugins: [
    // SWC for fast TypeScript compilation
    swc.vite({
      module: { type: 'es6' },
    }),
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
});
