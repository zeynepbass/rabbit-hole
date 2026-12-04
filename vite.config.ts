import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

const base = process.env.PAGES_BASE ?? '/'

function publicAssetBase(): Plugin {
  return {
    name: 'public-asset-base',
    enforce: 'pre',
    transform(code, id) {
      if (base === '/' || !id.includes('/src/') || id.includes('node_modules')) return null
      return { code: code.replace(/(["'`])\/(images|illustrations|brand)\//g, `$1${base}$2/`), map: null }
    },
  }
}

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), publicAssetBase()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    rolldownOptions: {
      output: {
        advancedChunks: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler|react-router)[\\/]/ },
            { name: 'vendor', test: /node_modules[\\/](@tanstack|@radix-ui|radix-ui|@floating-ui|sonner|tailwind-merge|zod|react-hook-form|@hookform)/ },
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
})
