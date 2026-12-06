// @ts-check
import { defineConfig } from 'astro/config';

// SITE_URL / BASE_PATH are set by the deploy workflow so canonical and
// Open Graph URLs are always absolute and match the live address.
const site = process.env.SITE_URL || 'http://localhost:4321';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  compressHTML: true,
  build: {
    // One HTML request, no render-blocking CSS file: helps mobile LCP.
    inlineStylesheets: 'always',
  },
});
