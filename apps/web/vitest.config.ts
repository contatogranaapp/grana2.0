import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/__tests__/setup/index.ts'],
    include: ['src/__tests__/**/*.test.{ts,tsx}'],
    coverage: {
      reporter: ['text', 'lcov'],
      include: ['src/actions/**', 'src/components/**', 'src/lib/**'],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@grana-ai/shared': path.resolve(__dirname, '../../packages/shared/src'),
      '@grana-ai/supabase': path.resolve(__dirname, '../../packages/supabase/src'),
      '@grana-ai/ai': path.resolve(__dirname, '../../packages/ai/src'),
    },
  },
});
