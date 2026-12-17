import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 8788,
    strictPort: true,
    fs: {
      // Allow serving symlinked media assets from ../aivideos/public/media
      allow: ['..']
    }
  },
  preview: {
    port: 8788,
    strictPort: true
  }
});
