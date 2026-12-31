import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { comingSoonPlugin } from './scripts/comingSoonPlugin'

export default defineConfig({
  plugins: [
    {
      name: 'disallow-production-demo-portal',
      config(_, { mode }) {
        if (mode === 'demo' && process.env.VERCEL_ENV === 'production') {
          throw new Error('The demo portal must not be built for Vercel Production. Use npm run build.');
        }
      },
    },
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
