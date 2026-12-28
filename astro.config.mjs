import { defineConfig } from 'astro/config';

// Empty because the site is at the root of its domain. To serve it from a
// subfolder, set this to its path, for example '/subfolder'.
const base = '';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.dcycle.com',
  base,
  server: {
    // The development server is still at http://localhost:4321, but by default it
    // can be out of reach of Docker, which ./scripts/end-to-end.sh uses.
    host: '127.0.0.1',
  },
  vite: {
    css: {
      preprocessorOptions: {
        // Makes the base path available to SCSS url() references via $base-path.
        scss: {
          additionalData: `$base-path: "${base}";`,
        },
      },
    },
  },
});
