import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

// GitHub Pages 项目页：https://wendyleung160712-cloud.github.io/knowledge3/
const pagesBase = process.env.GITHUB_PAGES === '1' ? '/knowledge3/' : '/';

export default defineConfig({
  base: pagesBase,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  server: {
    port: 8088,
    host: '127.0.0.1',
    strictPort: true,
    // Godot 网页版需要跨源隔离才能开 SharedArrayBuffer / 线程相关能力
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
  },
  preview: {
    port: 8088,
    host: '127.0.0.1',
    strictPort: true,
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
  },
});
