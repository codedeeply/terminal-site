import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // e2e/ holds Playwright specs, run by `yarn test:e2e`.
    include: ['src/**/*.test.ts'],
  },
});
