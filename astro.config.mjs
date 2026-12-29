import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  integrations: [tailwind()],
  site: 'https://samanthamlee.com',
  redirects: {
    '/art/sketchbook': '/#drawings',
    '/projects': '/',
  },
  // Older Safari only blurs behind the top bar with a prefixed property, which this keeps in the CSS.
  vite: { build: { cssTarget: 'safari15' } },
});
