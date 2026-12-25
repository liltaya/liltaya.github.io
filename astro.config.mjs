import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// Static output for GitHub Pages. No adapter, no server code.
export default defineConfig({
  site: 'https://liltaya.github.io',
  trailingSlash: 'always',
  integrations: [sitemap()],
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
    shikiConfig: { theme: 'github-dark-default' },
  },
  build: { inlineStylesheets: 'auto' },
  vite: { build: { chunkSizeWarningLimit: 800 } },
});
