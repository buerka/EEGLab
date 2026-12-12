import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { parse as parseToml } from 'smol-toml';

const apiProxy = {
  '/api': {
    target: process.env.PAPERS_API_DEV_TARGET || 'http://127.0.0.1:8000',
    changeOrigin: true,
  },
};

export default defineConfig({
  outDir: process.env.ASTRO_OUT_DIR || './dist',
  integrations: [react()],
  vite: {
    server: {
      proxy: apiProxy,
    },
    preview: {
      proxy: apiProxy,
    },
    plugins: [{
      name: 'vite-toml',
      transform(src, id) {
        if (!id.endsWith('.toml')) return null;
        return { code: `export default ${JSON.stringify(parseToml(src))}`, map: null };
      },
    }],
  },
});
