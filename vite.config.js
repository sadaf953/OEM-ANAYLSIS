import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the site at /OEM-ANAYLSIS/ (the repo name).
export default defineConfig({
    plugins: [react()],
    base: process.env.PAGES_BASE || '/',
});
