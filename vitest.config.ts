import { defineConfig, configDefaults } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/__tests__/setup.ts'],
    exclude: [...configDefaults.exclude, 'tests/e2e/**'],
    coverage: {
      provider: 'v8',
      thresholds: {
        lines: 100,
        functions: 100,
        branches: 100,
        statements: 100,
      },
      exclude: [
        'node_modules/**',
        'src/__tests__/**',
        'src/types/**',
        'src/app/**',
        '**/*.config.*',
        '**/index.ts',
        'src/constants/**',
        'src/hooks/**',
        'src/lib/client-logger.ts',
        'src/lib/logger.ts',
        'src/lib/ai/ats-calculator.ts',
        'src/lib/ai/resume-parser.ts',
        'src/components/**',
      ],
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
})
