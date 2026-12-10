// Monta o banco de perguntas da Palestra (treino livre) a partir dos exercícios das unidades.
// Cada pergunta é um item solto, que faz sentido fora da unidade.
import type { z } from 'astro/zod';
import type { esercizioSchema } from '../content.config';
import { getCollection } from 'astro:content';
import { unitaDelLivello, sezioniDellUnita, chiaveSezione, slugUnita, urlSezione, urlUnita } from './corso';

type Es = z.infer<typeof esercizioSchema>;

/** Seções cujos exercícios entram no treino. As de história e cultura dependem do texto lido. */
const SEZIONI_OK = new Set(['esercizi', 'autovalutazione', 'ripasso']);

/** Quantos pares de "abbina" entram numa mesma pergunta. */
const COPPIE_PER_DOMANDA = 4;

export interface DomandaPalestra {
  id: string;
  /** Número da unidade. */
  u: number;
  tipo: Es['tipo'];
  titolo?: string;
  istruzione: string;
  esempio?: string;
  /** Dados do item, no mesmo formato do conteúdo (ver content.config.ts). */
  d: Record<string, unknown>;
  /** Exercício extra, escrito só para a Palestra (palestra.yaml). */
  extra?: true;
}

export interface UnitaPalestra {
  numero: number;
  titolo: string;
  url: string;
  grammatica?: string;
}

export interface BancoPalestra {
  livello: string;
  unita: UnitaPalestra[];
  domande: DomandaPalestra[];
}

/** Exercícios de compreensão de um texto ("Hai capito…?") não funcionam soltos. */
function dipendeDalTesto(tipoSezione: string, es: Es): boolean {
  if (/capito/i.test(es.titolo ?? '')) return true;
  return tipoSezione === 'ripasso' && es.tipo === 'vero-falso';
}

function aPezzi<T>(xs: T[], n: number): T[][] {
  // Divide em grupos de até n, sem deixar um grupo final de 1 só.
  if (xs.length <= n + 1) return [xs];
  const gruppi: T[][] = [];
  for (let i = 0; i < xs.length; i += n) gruppi.push(xs.slice(i, i + n));
  const ultimo = gruppi[gruppi.length - 1];
  if (ultimo.length === 1) gruppi[gruppi.length - 2].push(...gruppi.pop()!);
  return gruppi;
}

export async function bancoDelLivello(livello: string): Promise<BancoPalestra> {
  const unita: UnitaPalestra[] = [];
  const domande: DomandaPalestra[] = [];
  const extra = await getCollection('extra');

  for (const u of await unitaDelLivello(livello)) {
    const sezioni = await sezioniDellUnita(u);
    const gram = sezioni.find((s) => s.data.tipo === 'grammatica');
    unita.push({
      numero: u.data.numero,
      titolo: u.data.titolo,
      url: urlUnita(u),
      grammatica: gram ? urlSezione(u, gram) : undefined,
    });

    for (const s of sezioni) {
      if (!SEZIONI_OK.has(s.data.tipo)) continue;
      const chiave = chiaveSezione(u, s);
      s.data.esercizi.forEach((es, e) => {
        if (dipendeDalTesto(s.data.tipo, es)) return;
        espandi(es, `${chiave}/${e}`, u.data.numero, false, domande);
      });
    }

    const prefisso = u.id.split('/').slice(0, -1).join('/') + '/';
    const ex = extra.find((x) => x.id.startsWith(prefisso));
    ex?.data.esercizi.forEach((es, e) =>
      espandi(es, `${u.data.livello}/${slugUnita(u)}/palestra/${e}`, u.data.numero, true, domande),
    );
  }
  return { livello, unita, domande };
}

/** Transforma um exercício em perguntas soltas. */
function espandi(es: Es, prefisso: string, u: number, isExtra: boolean, domande: DomandaPalestra[]): void {
  const base = {
    u,
    tipo: es.tipo,
    titolo: es.titolo,
    istruzione: es.istruzione,
    esempio: es.esempio,
    ...(isExtra ? { extra: true as const } : {}),
  };
  const aggiungi = (n: number | string, d: Record<string, unknown>) =>
    domande.push({ id: `${prefisso}/${n}`, ...base, d });

  switch (es.tipo) {
    case 'multipla':
    case 'vero-falso':
    case 'trasforma':
    case 'ordina':
      es.items.forEach((it, i) => aggiungi(i, { ...it }));
      break;
    case 'lacuna':
      es.items.forEach((raw, i) => {
        const it = typeof raw === 'string' ? { testo: raw } : raw;
        aggiungi(i, { ...it, opzioni: es.opzioni });
      });
      break;
    case 'abbina':
      aPezzi(es.coppie, COPPIE_PER_DOMANDA).forEach((coppie, i) => aggiungi(`c${i}`, { coppie }));
      break;
    case 'trova':
      aggiungi(0, { testo: es.testo });
      break;
  }
}
