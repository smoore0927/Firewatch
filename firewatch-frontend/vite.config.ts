import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    // '@/' maps to 'src/' -- allows imports like: import { Button } from '@/components/ui/button'
    // instead of: import { Button } from '../../components/ui/button'
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'baseline-widely-available',
    // Fonts must never be inlined as data: URIs -- the CSP is font-src 'self',
    // and the PDF export (html2canvas) can't parse the color functions that
    // would otherwise sneak in via inlined assets. Vite 8's assetsInlineLimit
    // requires the callback form; returning false forces separate files.
    assetsInlineLimit: (filePath) => {
      if (/\.(woff2?|ttf|otf|eot)$/.test(filePath)) return false
      return undefined
    },
    rollupOptions: {
      output: {
        // Split the heaviest vendor libs into their own chunks so no single
        // route chunk (notably the chart-heavy dashboard) blows past the
        // 500 kB warning threshold. Vite 8's bundler (Rolldown) requires the
        // function form of manualChunks — the object form is no longer accepted.
        manualChunks: (id) => {
          if (id.includes('node_modules/recharts')) return 'recharts'
          if (id.includes('node_modules/html2canvas')) return 'html2canvas'
          return undefined
        },
      },
    },
  },
  server: {
    port: 3000,
    headers: {
      // Frame-ancestors can't be set via <meta> tag — cover it here for dev.
      // The meta tag in index.html covers most directives for production until
      // a static file server (nginx / SWA) can emit these as HTTP headers.
      'Content-Security-Policy': [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline'", // 'unsafe-inline' needed for Vite HMR
        "style-src 'self' 'unsafe-inline'",
        "connect-src 'self' ws://localhost:3000 wss://localhost:3000",
        "img-src 'self' data:",
        "font-src 'self'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
      ].join('; '),
    },
    // Proxy: in development, requests to /api/... are forwarded to the FastAPI backend.
    // The browser sees localhost:3000 for everything, so there are no CORS issues
    // and cookies are set on the same origin.
    proxy: {
      '/api': {
        // In Docker, VITE_BACKEND_PROXY_TARGET is set to http://backend:8000 via
        // docker-compose.yml so the Vite server can reach the backend container.
        // Locally without Docker it falls back to the usual localhost address.
        target: process.env.VITE_BACKEND_PROXY_TARGET ?? 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
})
