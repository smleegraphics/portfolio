import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  integrations: [tailwind()],
  site: 'https://samanthamlee.com',
  redirects: {
    '/art/sketchbook': '/#drawings',
  },
});
