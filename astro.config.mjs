// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// TODO: cambia `site` por tu dominio final (se usa para el sitemap, canonical y Open Graph).
export default defineConfig({
  site: 'https://oziel-portfolio.vercel.app',
  integrations: [sitemap()],
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  image: {
    layout: 'constrained',
  },
});
