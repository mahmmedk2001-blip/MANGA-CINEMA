import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages serves this repository below /MANGA-CINEMA; Vercel serves at /.
  base: process.env.GITHUB_ACTIONS ? '/MANGA-CINEMA/' : '/',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('/firebase/auth/')) return 'firebase-auth';
          if (id.includes('/firebase/firestore/')) return 'firebase-firestore';
          if (id.includes('/firebase/app/')) return 'firebase-core';
          if (id.includes('/lucide-react/')) return 'icons';
        }
      }
    }
  },
  server: {
    host: '0.0.0.0',
    proxy: { '/api': { target: 'http://127.0.0.1:8787', changeOrigin: true } }
  },
  preview: { host: '0.0.0.0' }
});
