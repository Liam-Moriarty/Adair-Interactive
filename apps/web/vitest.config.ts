import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // It throws outside Next.js, which is its whole job.
      'server-only': fileURLToPath(
        new URL('../../node_modules/server-only/empty.js', import.meta.url)
      ),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    // GitHub's machines run these about three times slower than ours, and
    // unevenly. A hung test still fails, just later.
    testTimeout: 15_000,
  },
});
