// Memória da Palestra no navegador (localStorage): fichas de repetição espaçada, lista de erros e última escolha.
// Usada pela página da Palestra e pelas estatísticas nas páginas de nível e de unidade.
import { aggiornaScheda, giorno, statistichePerUnita, type Scheda, type StatUnita } from '../lib/ripetizione';

export const CHIAVE_PALESTRA = 'caffe-e-grammatica:palestra:v1';
/** Acertos seguidos para uma pergunta sair da lista de erros. */
export const ACERTI_PER_USCIRE = 2;

export interface Memoria {
  errori: Record<string, { l: string; serie: number; quando: string }>;
  schede: Record<string, Scheda>;
  scelta?: { livello: string; unita: number[]; quantita: number };
}

export function leggiMemoria(): Memoria {
  try {
    const m = JSON.parse(localStorage.getItem(CHIAVE_PALESTRA) ?? '{}');
    return { errori: {}, schede: {}, ...m };
  } catch {
    return { errori: {}, schede: {} };
  }
}

export function scriviMemoria(m: Memoria): void {
  try {
    localStorage.setItem(CHIAVE_PALESTRA, JSON.stringify(m));
  } catch {
    /* navegação privada: o treino funciona, só não guarda nada */
  }
}

export function azzeraPalestra(): void {
  try {
    localStorage.removeItem(CHIAVE_PALESTRA);
  } catch {
    /* nada a fazer */
  }
}

/** Registra uma resposta: atualiza a ficha da pergunta e a lista de erros. */
export function registraRisposta(id: string, livello: string, giusta: boolean): Scheda {
  const m = leggiMemoria();
  const s = aggiornaScheda(m.schede[id], giusta, giorno());
  m.schede[id] = s;
  const e = m.errori[id];
  if (!giusta) m.errori[id] = { l: livello, serie: 0, quando: new Date().toISOString() };
  else if (e) {
    e.serie += 1;
    if (e.serie >= ACERTI_PER_USCIRE) delete m.errori[id];
  }
  scriviMemoria(m);
  return s;
}

export function statistiche(livello: string): Map<number, StatUnita> {
  return statistichePerUnita(leggiMemoria().schede, livello, giorno());
}

/** Ids das perguntas do nível que estão para revisar hoje (opcionalmente, só as que existem no banco). */
export function idsDaRipassare(livello: string, esistenti?: Set<string>): string[] {
  const oggi = giorno();
  return Object.entries(leggiMemoria().schede)
    .filter(([id, s]) => id.startsWith(livello + '/') && s.d <= oggi && (!esistenti || esistenti.has(id)))
    .map(([id]) => id);
}

/** Quantas perguntas do nível vencem até `giorni` dias a partir de hoje (inclusive as de hoje). */
export function quanteInScadenza(livello: string, giorni: number): number {
  const limite = giorno() + giorni;
  return Object.entries(leggiMemoria().schede).filter(([id, s]) => id.startsWith(livello + '/') && s.d <= limite).length;
}

export function idsErrori(livello: string, esistenti?: Set<string>): string[] {
  return Object.entries(leggiMemoria().errori)
    .filter(([id, e]) => e.l === livello && (!esistenti || esistenti.has(id)))
    .map(([id]) => id);
}
