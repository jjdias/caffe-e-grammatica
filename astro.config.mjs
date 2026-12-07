// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// BASE_PATH: "/caffe-e-grammatica" no GitHub Pages; "/" no Cloudflare Pages ou localmente.
export default defineConfig({
  site: process.env.SITE_URL || 'https://jjdias.github.io',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  integrations: [mdx()],
});
