import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { guardPublicFilesOnBuild } from './site-publishing/index.ts'
import { loadAppConfig } from './src/config.ts'

const { appPort } = loadAppConfig(process.env)

export default defineConfig({
  base: '/',
  plugins: [react(), guardPublicFilesOnBuild()],
  server: { host: '0.0.0.0', port: appPort, strictPort: true },
  preview: { host: '0.0.0.0', port: appPort, strictPort: true },
})
