import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['packages/**/src/**/*.test.ts', 'apps/**/src/**/*.test.ts'],
    environment: 'node',
    reporters: 'default',
  },
  resolve: {
    alias: {
      '@xikan/shared': new URL('./packages/shared/src/index.ts', import.meta.url).pathname,
    },
  },
});
