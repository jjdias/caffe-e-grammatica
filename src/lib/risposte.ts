// Funções puras de correção e de leitura da sintaxe dos exercícios.
// Usadas tanto no build (Astro) quanto no navegador.

export type Esito = 'giusto' | 'accento' | 'sbagliato';

const APOSTROFI = /[’‘`´]/g;
const PUNTEGGIATURA_BORDI = /^[\s.,;:!?¡¿«»"“”()—–-]+|[\s.,;:!?¡¿«»"“”()—–-]+$/g;
const PUNTEGGIATURA_TUTTA = /[.,;:!?¡¿«»"“”()—–]/g;

/** Normaliza para comparar: minúsculas, apóstrofo padrão, espaços simples, sem pontuação nas bordas. */
export function normalizza(s: string): string {
  return s
    .normalize('NFC')
    .replace(APOSTROFI, "'")
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(PUNTEGGIATURA_BORDI, '')
    .replace(/\s*'\s*/g, "'");
}

/** Como normalizza, mas também remove toda a pontuação interna (para frases inteiras). */
export function normalizzaFrase(s: string): string {
  return normalizza(s.replace(APOSTROFI, "'").replace(PUNTEGGIATURA_TUTTA, ' '));
}

export function senzaAccenti(s: string): string {
  return s.normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC');
}

/**
 * Compara a resposta do aluno com as respostas aceitas.
 * 'accento' = só os acentos estão errados (ex.: "e" no lugar de "è"); conta como erro, mas com dica.
 */
export function verifica(risposta: string, accettate: string[], frase = false): Esito {
  const norm = frase ? normalizzaFrase : normalizza;
  const r = norm(risposta);
  if (r === '') return 'sbagliato';
  const lista = accettate.map(norm);
  if (lista.includes(r)) return 'giusto';
  const rSenza = senzaAccenti(r);
  if (lista.some((a) => senzaAccenti(a) === rSenza)) return 'accento';
  return 'sbagliato';
}

export type SegmentoLacuna =
  | { tipo: 'testo'; valore: string }
  | { tipo: 'buco'; risposte: string[] };

/** "Io {sono} di {Rio|Rio de Janeiro}." → segmentos de texto e lacunas. */
export function parseLacuna(testo: string): SegmentoLacuna[] {
  const out: SegmentoLacuna[] = [];
  const re = /\{([^}]+)\}/g;
  let ultimo = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(testo))) {
    if (m.index > ultimo) out.push({ tipo: 'testo', valore: testo.slice(ultimo, m.index) });
    out.push({ tipo: 'buco', risposte: m[1].split('|').map((x) => x.trim()) });
    ultimo = re.lastIndex;
  }
  if (ultimo < testo.length) out.push({ tipo: 'testo', valore: testo.slice(ultimo) });
  return out;
}

export type TokenTrova = { testo: string; cliccabile: boolean; target: boolean };

/** "Io [sono] Heloise." → palavras clicáveis; as entre colchetes são as corretas. */
export function parseTrova(testo: string): TokenTrova[] {
  const out: TokenTrova[] = [];
  const re = /\[([^\]]+)\]|([\p{L}\p{M}'’]+)|([^\p{L}\p{M}[]+)/gu;
  let m: RegExpExecArray | null;
  while ((m = re.exec(testo))) {
    if (m[1] !== undefined) out.push({ testo: m[1], cliccabile: true, target: true });
    else if (m[2] !== undefined) out.push({ testo: m[2], cliccabile: true, target: false });
    else out.push({ testo: m[3], cliccabile: false, target: false });
  }
  return out;
}

/** Divide a frase do exercício "ordina" em blocos (por espaço). */
export function tokenizzaOrdina(frase: string): string[] {
  return frase.trim().split(/\s+/);
}
