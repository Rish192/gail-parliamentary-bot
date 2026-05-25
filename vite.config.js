import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/gail-parliamentary': {
        target: 'https://ikegai-dev.southindia.cloudapp.azure.com',
        changeOrigin: true,
        secure: false,
        headers: {
          Origin: 'https://ikegai-dev.southindia.cloudapp.azure.com',
          Referer: 'https://ikegai-dev.southindia.cloudapp.azure.com/',
        },
      },
    },
  },
})
