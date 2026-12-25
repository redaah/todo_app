import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'site-publishing/**/*.test.ts'],
    exclude: ['tests/**', 'node_modules/**'],
    setupFiles: ['src/test-setup.ts'],
  },
})
