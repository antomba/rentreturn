import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative URLs work at a domain root and under any GitHub Pages repository path.
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // An update waits until the user accepts it, so the app never changes mid-calculation.
      registerType: 'prompt',
      manifest: {
        id: './',
        name: 'Rentreturn',
        short_name: 'Rentreturn',
        description: 'Rental property return calculator',
        lang: 'en',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#f4f5f0',
        theme_color: '#f4f5f0',
        categories: ['finance', 'productivity'],
        icons: [
          { src: './icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: './icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: './icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true
      }
    })
  ],
  test: {
    environment: 'jsdom',
    include: ['test/**/*.test.{ts,tsx}'],
    setupFiles: ['test/setup.ts']
  }
});
