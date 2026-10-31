import { defineConfig } from 'astro/config';

const localFixture = process.env.GARDIAN_LOCAL_FIXTURE === '1';

export default defineConfig({
  output: 'static',
  // Keep local verification output outside the Hosting public directory.
  outDir: localFixture ? './.local-preview' : './dist',
  devToolbar: { enabled: false },
});
