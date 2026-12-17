import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // During development, /api requests go to the local API server
    proxy: { '/api': 'http://localhost:3001' },
  },
});
