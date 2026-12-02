import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'playground-dist' },
  test: { environment: 'jsdom', globals: true, include: ['test/**/*.test.{ts,tsx}'] },
})
