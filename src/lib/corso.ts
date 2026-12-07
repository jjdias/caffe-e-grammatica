import { getCollection, type CollectionEntry } from 'astro:content';

export type Unita = CollectionEntry<'unita'>;
export type Sezione = CollectionEntry<'sezioni'>;

/** Prefixa o caminho com o "base" do site (ex.: /caffe-e-grammatica/). */
export function url(percorso = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const p = percorso.replace(/^\/+/, '').replace(/\/+$/, '');
  return p ? `${base}/${p}/` : `${base}/`;
}

export const ETICHETTE: Record<Sezione['data']['tipo'], { nome: string; icona: string }> = {
  grammatica: { nome: 'Grammatica', icona: '📘' },
  esercizi: { nome: 'Esercizi', icona: '✏️' },
  storia: { nome: 'Storia', icona: '📖' },
  italia: { nome: "L'Italia e gli italiani", icona: '🇮🇹' },
  autovalutazione: { nome: 'Autovalutazione', icona: '✅' },
  ripasso: { nome: 'Facciamo il punto', icona: '🔁' },
};

export const LIVELLI = {
  a1: { nome: 'A1', descrizione: 'Iniciante: primeiros passos' },
  a2: { nome: 'A2', descrizione: 'Básico: o dia a dia' },
  b1: { nome: 'B1', descrizione: 'Intermediário: o nível da cidadania' },
} as const;

/** "a1/01-benvenuti-a-milano/unita" → "01-benvenuti-a-milano" */
function cartella(id: string): string {
  const parti = id.split('/');
  return parti[parti.length - 2];
}

export function slugUnita(u: Unita): string {
  return cartella(u.id);
}

/** "a1/01-…/3-storia-1" → "storia-1" */
export function slugSezione(s: Sezione): string {
  const nome = s.id.split('/').pop() ?? s.id;
  return nome.replace(/^\d+-/, '');
}

function ordineSezione(s: Sezione): number {
  const nome = s.id.split('/').pop() ?? '';
  return parseInt(nome, 10) || 0;
}

export async function unitaDelLivello(livello: string): Promise<Unita[]> {
  const tutte = await getCollection('unita');
  return tutte.filter((u) => u.data.livello === livello).sort((a, b) => a.data.numero - b.data.numero);
}

export async function sezioniDellUnita(u: Unita): Promise<Sezione[]> {
  const prefisso = u.id.split('/').slice(0, -1).join('/') + '/';
  const tutte = await getCollection('sezioni');
  return tutte.filter((s) => s.id.startsWith(prefisso)).sort((a, b) => ordineSezione(a) - ordineSezione(b));
}

/** Identificador estável usado no progresso salvo no navegador. */
export function chiaveSezione(u: Unita, s: Sezione): string {
  return `${u.data.livello}/${slugUnita(u)}/${slugSezione(s)}`;
}

export function urlUnita(u: Unita): string {
  return url(`${u.data.livello}/${slugUnita(u)}`);
}

export function urlSezione(u: Unita, s: Sezione): string {
  return url(`${u.data.livello}/${slugUnita(u)}/${slugSezione(s)}`);
}
