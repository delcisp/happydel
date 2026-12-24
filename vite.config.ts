import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    // O Phaser sozinho passa de 1 MB minificado; o limite padrão (500 kB) avisaria em todo build.
    chunkSizeWarningLimit: 1600,
  },
});
