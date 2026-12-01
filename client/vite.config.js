import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
export default defineConfig(({ mode }) => {
  const { PORT } = loadEnv(mode, path.join(root, 'server'), 'PORT');
  const proxy = { '/api': { target: 'http://127.0.0.1:' + (process.env.PORT || PORT || 5000), changeOrigin: false } };
  return {
    plugins: [react()],
    resolve: { alias: { '@': path.join(root, 'client/src'), '@shared': path.join(root, 'shared') } },
    server: {
      port: 5173,
      fs: { allow: [path.join(root, 'client'), path.join(root, 'shared')] },
      proxy,
    },
    preview: { proxy },
    build: { outDir: 'dist', sourcemap: false },
  };
});
