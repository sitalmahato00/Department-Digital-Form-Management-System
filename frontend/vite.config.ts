import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    // Output built files into Laravel's public/ directory so the web server
    // serves index.html (and assets/) directly from the document root.
    outDir: path.resolve(__dirname, '../public'),
    emptyOutDir: false, // Don't wipe public/ — it contains Laravel's index.php etc.
    assetsDir: 'assets',
  },
  server: {
    // bind to network so websocket can accept HMR connections from the browser
    host: true,
    port: 5173,
    hmr: {
      // explicitly tell HMR to use ws://localhost:5173
      protocol: 'ws',
      host: 'localhost',
      port: 5173,
    },
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
