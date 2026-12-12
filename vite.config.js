/* ============================================================
   vite.config.js · Configuración de Vite (el "compilador" de React).
   El servidor proxy redirige /api al backend Node.js en el puerto 3001.
   ============================================================ */

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})