import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        // Bibliotecas grandes em arquivos proprios: depois de cada atualizacao do site o aparelho
        // so baixa de novo o que mudou (o Firebase e o React continuam guardados).
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('firebase') || id.includes('@firebase')) return 'vendor-firebase';
          if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return 'vendor-react';
        },
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        navigateFallback: 'index.html', // ← PWA redireciona para index em qualquer rota
        // As aulas animadas são páginas próprias (public/aulas-animadas): não trocar pelo app.
        navigateFallbackDenylist: [/^\/aulas-animadas\//, /^\/materiais\//, /^\/__\//, /^\/api\//],
        globIgnores: ['materiais/**'], // materiais grandes: nao entram no pre-cache
        // Guarda tambem as fontes e imagens do proprio site (as aulas animadas usam a fonte Lexend):
        // assim elas abrem iguais mesmo sem internet.
        globPatterns: ['**/*.{js,css,html,woff2,png,svg,webmanifest}'],
      },
      manifest: {
        name: 'Chronos Academy - História e Tecnologia',
        short_name: 'Chronos',
        description: 'Apoio Escolar e Conteúdo Didático',
        theme_color: '#e87c00',
        background_color: '#f8fafc',
        display: 'standalone',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: 'logo.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ],
})