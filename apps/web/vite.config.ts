import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  worker: { format: 'es' },
  // Monaco and its language workers are intentionally large lazy chunks.
  build: { outDir: 'dist', chunkSizeWarningLimit: 5000 },
});
