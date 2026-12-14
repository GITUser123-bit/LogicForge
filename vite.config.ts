import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the site from /LogicForge/, so production builds need
// that base path. Local dev stays at the server root.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/LogicForge/' : '/',
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
}));
