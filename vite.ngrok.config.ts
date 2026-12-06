import { defineConfig, mergeConfig } from 'vite'
import localConfig from './vite.config.ts'

export default mergeConfig(localConfig, defineConfig({
  server: {
    allowedHosts: ['lying-caviar-dividend.ngrok-free.dev'],
  },
}))
