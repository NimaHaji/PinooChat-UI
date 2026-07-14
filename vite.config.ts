import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
    base: mode === 'demo' ? './' : '/',
    plugins: [react()],
    define: {
      'import.meta.env.VITE_DEMO_MODE': JSON.stringify(mode === 'demo' ? 'true' : process.env.VITE_DEMO_MODE ?? 'false'),
    },
    server: {
      port: 5173,
      proxy: {
        '/api': 'https://localhost:7132',
        '/chathub': {
          target: 'https://localhost:7132',
          ws: true,
        },
      },
    },
  }))
