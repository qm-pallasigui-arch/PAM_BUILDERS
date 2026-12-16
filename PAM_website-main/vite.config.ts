import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { comingSoonPlugin } from './scripts/comingSoonPlugin'

export default defineConfig({
  plugins: [
    comingSoonPlugin(),
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  server: { proxy: { '/api/contact-attachments': { target: 'http://127.0.0.1:3001', changeOrigin: false }, '/api/contact': { target: 'http://127.0.0.1:3001', changeOrigin: false }, '/api/portal': { target: 'http://127.0.0.1:3001', changeOrigin: false } } },
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
})
