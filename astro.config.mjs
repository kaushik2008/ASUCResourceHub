import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_URL || 'https://example.berkeley.edu',
  // Set when the site is served from a sub-path, e.g. /ASUCResourceHub on GitHub Pages.
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
