// Repetição espaçada da Palestra (sistema de caixas, à la Leitner). Funções puras, testadas em tests/.
//
// Cada pergunta já vista tem uma "scheda": a caixa em que está e o dia em que deve voltar.
// - Errou: volta para a caixa 0 e para a revisão de hoje.
// - Acertou uma pergunta que estava para revisar (ou nova): sobe uma caixa e volta daqui a mais dias.
// - Acertou antes da hora: conta nas estatísticas, mas não sobe de caixa (o espaçamento é o que fixa).

/** Dias até a próxima revisão, por caixa. Caixa 0 = hoje. */
export const INTERVALLI = [0, 1, 3, 7, 16, 35] as const;
export const CAIXA_MAX = INTERVALLI.length - 1;
/** A partir desta caixa, a pergunta conta como "dominada". */
export const CAIXA_DOMINATA = 3;

export interface Scheda {
  /** caixa (0–5) */
  b: number;
  /** dia da próxima revisão (número do dia local, ver giorno()) */
  d: number;
  /** tentativas */
  t: number;
  /** acertos */
  g: number;
}

/** Número do dia no fuso local (dias desde 1/1/1970). */
export function giorno(data = new Date()): number {
  return Math.floor((data.getTime() - data.getTimezoneOffset() * 60_000) / 86_400_000);
}

export function aggiornaScheda(s: Scheda | undefined, giusta: boolean, oggi: number): Scheda {
  const base: Scheda = s ? { ...s } : { b: 0, d: oggi, t: 0, g: 0 };
  base.t += 1;
  if (giusta) base.g += 1;

  if (!giusta) {
    base.b = 0;
    base.d = oggi;
  } else if (!s) {
    // Nova e certa de primeira: já começa na caixa 2.
    base.b = 2;
    base.d = oggi + INTERVALLI[2];
  } else if (s.d <= oggi) {
    base.b = Math.min(s.b + 1, CAIXA_MAX);
    base.d = oggi + INTERVALLI[base.b];
  }
  return base;
}

export function daRipassare(s: Scheda | undefined, oggi: number): boolean {
  return !!s && s.d <= oggi;
}

/**
 * Ordem das perguntas de uma rodada: primeiro as que estão para revisar (as mais atrasadas antes),
 * depois as nunca vistas, por fim as já vistas que ainda não venceram (as que vencem antes primeiro).
 * `mescola` embaralha dentro de cada grupo.
 */
export function ordinaPerRipasso<T extends { id: string }>(
  domande: T[],
  schede: Record<string, Scheda>,
  oggi: number,
  mescola: <X>(xs: X[]) => X[],
): T[] {
  const scadute: T[] = [];
  const nuove: T[] = [];
  const future: T[] = [];
  for (const q of domande) {
    const s = schede[q.id];
    if (!s) nuove.push(q);
    else if (s.d <= oggi) scadute.push(q);
    else future.push(q);
  }
  const perScadenza = (xs: T[]) => mescola(xs).sort((a, b) => schede[a.id].d - schede[b.id].d);
  return [...perScadenza(scadute), ...mescola(nuove), ...perScadenza(future)];
}

export interface StatUnita {
  viste: number;
  tentativi: number;
  giuste: number;
  dominate: number;
  daRipassare: number;
}

/** Junta as fichas de um nível por unidade. O número da unidade vem do id ("a2/10-te-lo-spiego-io/esercizi/0/3"). */
export function statistichePerUnita(schede: Record<string, Scheda>, livello: string, oggi: number): Map<number, StatUnita> {
  const out = new Map<number, StatUnita>();
  for (const [id, s] of Object.entries(schede)) {
    const [l, cartella] = id.split('/');
    if (l !== livello) continue;
    const u = parseInt(cartella, 10);
    if (!u) continue;
    const st = out.get(u) ?? { viste: 0, tentativi: 0, giuste: 0, dominate: 0, daRipassare: 0 };
    st.viste += 1;
    st.tentativi += s.t;
    st.giuste += s.g;
    if (s.b >= CAIXA_DOMINATA) st.dominate += 1;
    if (s.d <= oggi) st.daRipassare += 1;
    out.set(u, st);
  }
  return out;
}
