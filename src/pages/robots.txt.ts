import type { APIRoute } from 'astro';
import { url } from '../lib/corso';

// Num site de projeto do GitHub Pages este arquivo fica em /<repo>/robots.txt, onde os buscadores não o
// procuram. Ele passa a valer se o site ganhar um domínio próprio (BASE_PATH=/).
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL(url('sitemap.xml').replace(/\/$/, ''), site).href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
