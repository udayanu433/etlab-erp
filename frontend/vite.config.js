import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
      '/ws': {
        target: 'ws://localhost:8000',
        ws: true,
      },
      '/chat': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
      '/voice': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
      '/documents': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
      '/knowledge': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
      '/tools': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
      '/sessions': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
      '/health': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
      '/ws/status': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      }
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Mantine UI library
          'mantine': ['@mantine/core', '@mantine/hooks'],
          // Tabler icons
          'tabler-icons': ['@tabler/icons-react'],
          // React ecosystem
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          // Markdown rendering
          'markdown': ['react-markdown', 'remark-gfm', 'react-syntax-highlighter'],
        }
      }
    },
    chunkSizeWarningLimit: 600,
  }
});
