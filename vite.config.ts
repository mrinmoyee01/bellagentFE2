import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
// import eslintPlugin from 'vite-plugin-eslint';
import path from 'path';
import { fileURLToPath } from 'url';
// import { visualizer } from 'rollup-plugin-visualizer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // eslintPlugin({
    //   // fix: true,
    // }),
    /*visualizer({
      // filename: 'dist/bundle-report.html', // file path for report
      // template: 'treemap', // or 'sunburst' or 'network'
      // gzipSize: true,
      // brotliSize: true,
      open: false, // auto-open after build
    }),*/
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    chunkSizeWarningLimit: 800, // Raise threshold from 500KB → 800KB
    rollupOptions: {
      /*output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          redux: ['@reduxjs/toolkit', 'react-redux', 'redux-persist'],
          supabase: ['@supabase/supabase-js'],
          motion: ['framer-motion'],
          utils: ['clsx', 'jwt-decode'],
        },
      },*/
    },
  },
});
