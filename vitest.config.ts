import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.spec.ts'],
    // Tests run in random order, so none may depend on another.
    sequence: { shuffle: true },
    // A proof spawns the type check, the test runner or next build, which take minutes.
    testTimeout: 300_000,
  },
});
