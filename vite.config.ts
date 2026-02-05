import { defineConfig } from 'vite';

export default defineConfig({
    base: './', // Use relative paths for all assets
    build: {
        outDir: 'dist',
        assetsDir: 'assets',
        emptyOutDir: true,
    },
});
