import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// ✅ Vite config for React on Vercel
export default defineConfig({
  plugins: [react()],
  root: '.', // project root (where index.html lives)
  build: {
    outDir: 'dist', // Vercel will deploy this
    emptyOutDir: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'), // so "@/components" works
    },
  },
  server: {
    port: 5173, // local dev
    open: true,
  },
});
