import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        // keep the 3D stack in its own lazily-loaded chunks
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three';
          if (id.includes('@react-three') || id.includes('@shadergradient') || id.includes('camera-controls') || id.includes('three-stdlib')) return 'r3f';
          if (id.includes('node_modules/react')) return 'react';
        },
      },
    },
  },
  server: { port: 5520 },
});
