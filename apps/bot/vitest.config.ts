import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    setupFiles: ['./src/__tests__/setup/index.ts'],
    include: ['src/__tests__/**/*.test.ts'],
    coverage: {
      reporter: ['text', 'lcov'],
      include: ['src/services/**', 'src/handlers/**'],
    },
  },
  resolve: {
    alias: {
      '@grana-ai/shared': path.resolve(__dirname, '../../packages/shared/src'),
      '@grana-ai/supabase': path.resolve(__dirname, '../../packages/supabase/src'),
      '@grana-ai/ai': path.resolve(__dirname, '../../packages/ai/src'),
    },
  },
});
