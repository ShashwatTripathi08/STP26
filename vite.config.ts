import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const MOTION_PACKAGES: readonly string[] = ['framer-motion', 'motion-dom', 'motion-utils', 'lenis']
const REACT_PACKAGES: readonly string[] = ['react-router', '@remix-run', 'react-dom', 'scheduler']

function packageChunk(rawId: string): string | undefined {
  const id = rawId.split('\\').join('/')
  if (!id.includes('/node_modules/')) {
    return undefined
  }
  if (id.includes('/node_modules/matter-js/')) {
    return 'vendor-physics'
  }
  if (MOTION_PACKAGES.some((name) => id.includes('/node_modules/' + name + '/'))) {
    return 'vendor-motion'
  }
  if (id.includes('/node_modules/react/') || REACT_PACKAGES.some((name) => id.includes('/node_modules/' + name))) {
    return 'vendor-react'
  }
  return undefined
}

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: packageChunk,
      },
    },
  },
})