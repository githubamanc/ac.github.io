// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import remarkDirective from 'remark-directive';
import rehypeKatex from 'rehype-katex';
import { remarkTheorems, remarkMathUnescape } from './src/plugins/remark.mjs';
import { rehypeSidenotes } from './src/plugins/rehype-sidenotes.mjs';

export default defineConfig({
  // Change to your real domain before deploying (used for RSS, sitemap, canonical URLs)
  site: 'https://amancertain.com',
  integrations: [mdx(), sitemap()],
  markdown: {
    remarkPlugins: [remarkMath, remarkMathUnescape, remarkDirective, remarkTheorems],
    rehypePlugins: [[rehypeKatex, { strict: false, output: 'htmlAndMathml' }], rehypeSidenotes],
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark-dimmed' } },
  },
});
