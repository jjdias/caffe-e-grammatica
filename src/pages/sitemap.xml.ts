import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { url, LIVELLI, sezioniDellUnita, urlUnita, urlSezione } from '../lib/corso';
import { PROGRAMMA } from '../data/programma';
import { SIMULADI } from '../data/simulado-b1';

export const GET: APIRoute = async ({ site }) => {
  const percorsi = [url(), url('como-estudar'), url('prova-b1'), url('simulado-b1'), ...SIMULADI.map((x) => url(`simulado-b1/${x.numero}`)), url('palestra'), url('colabore'), url('sobre')];
  for (const l of Object.keys(LIVELLI) as (keyof typeof PROGRAMMA)[])
    if (PROGRAMMA[l].length > 0) percorsi.push(url(l));
  for (const u of await getCollection('unita')) {
    percorsi.push(urlUnita(u));
    for (const s of await sezioniDellUnita(u)) percorsi.push(urlSezione(u, s));
  }
  const righe = percorsi.map((p) => `  <url><loc>${new URL(p, site).href}</loc></url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${righe}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
