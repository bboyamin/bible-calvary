import path from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    outDir: path.resolve(__dirname, '../assets/glass-ui'),
    emptyOutDir: true,
    lib: {
      entry: path.resolve(__dirname, './src/main.tsx'),
      name: 'CalvaryGlassUI',
      formats: ['iife'],
      fileName: () => 'glass-ui.js',
    },
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'glass-ui.css'
          }
          return '[name][extname]'
        },
      },
    },
  },
})
