import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import providerHandler from './api/provider.js'

function providerApi() {
  const mount = server => { server.middlewares.use('/api/provider', providerHandler) }
  return { name: 'prism-provider-api', configureServer: mount, configurePreviewServer: mount }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), providerApi()],
})
