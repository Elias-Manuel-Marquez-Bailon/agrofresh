import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const appEnv = process.env.APP_ENV
const appBasePath = {
  test: '/agrofresh-test/',
  prod: '/agrofresh/',
}[appEnv] || '/'

// En desarrollo, Vite reenvía /api al backend (localhost:8080).
// En Docker, Nginx hace lo mismo hacia backend:8080, así el código no cambia.
export default defineConfig({
  base: appBasePath,
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
