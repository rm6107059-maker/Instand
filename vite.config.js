import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // During local dev, forward Gemini streaming calls to the Netlify
      // dev server (which runs the edge function) on port 8888.
      // Run `netlify dev` instead of `vite dev` to exercise this path.
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    target: 'es2020',
  },
});
