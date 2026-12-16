import { defineConfig } from 'astro/config';

const localFixture = process.env.GARDIAN_LOCAL_FIXTURE === '1';

export default defineConfig({
  output: 'static',
  // Keep local verification output outside the Hosting public directory.
  outDir: localFixture ? './.local-preview' : './dist',
  devToolbar: { enabled: false },
  vite: {
    build: {
      // Older browsers (Safari before 16.4, Chrome before 104) don't read the `@media (width >= …)` range syntax the
      // minifier would otherwise write, and lose every desktop and mobile layout rule (seen 2026-12-16). Targeting them
      // keeps `min-width` / `max-width`.
      cssTarget: ['chrome87', 'edge88', 'firefox78', 'safari14', 'ios14'],
      // and scripts in syntax those browsers read too
      target: ['chrome87', 'edge88', 'firefox78', 'safari14', 'ios14'],
    },
  },
});
