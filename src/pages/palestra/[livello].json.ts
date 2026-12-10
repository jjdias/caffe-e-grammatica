import type { APIRoute } from 'astro';
import { LIVELLI } from '../../lib/corso';
import { bancoDelLivello } from '../../lib/palestra';

export function getStaticPaths() {
  return Object.keys(LIVELLI).map((livello) => ({ params: { livello } }));
}

export const GET: APIRoute = async ({ params }) => {
  const banco = await bancoDelLivello(params.livello!);
  return new Response(JSON.stringify(banco), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
