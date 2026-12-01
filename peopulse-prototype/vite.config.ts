/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Publié par GitHub Pages sur anisslimani.com/peopulse-releve/ (URL non listée, comme /dalma-malus/).
export default defineConfig({
  base: '/peopulse-releve/',
  build: { outDir: '../peopulse-releve', emptyOutDir: true },
  plugins: [react()],
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
