// Progresso do aluno salvo só no navegador (localStorage). Sem login, sem servidor.

const CHIAVE = 'caffe-e-grammatica:v1';

export interface Stato {
  sezioni: Record<string, { fatto: boolean; quando: string }>;
  esercizi: Record<string, { ok: number; tot: number }>;
  checklist: Record<string, boolean>;
  ultima?: { url: string; titolo: string };
}

function vuoto(): Stato {
  return { sezioni: {}, esercizi: {}, checklist: {} };
}

export function leggi(): Stato {
  try {
    const grezzo = localStorage.getItem(CHIAVE);
    if (!grezzo) return vuoto();
    return { ...vuoto(), ...JSON.parse(grezzo) };
  } catch {
    return vuoto();
  }
}

function scrivi(s: Stato): void {
  try {
    localStorage.setItem(CHIAVE, JSON.stringify(s));
  } catch {
    /* navegação privada ou armazenamento cheio: o site continua funcionando */
  }
}

export function aggiorna(fn: (s: Stato) => void): Stato {
  const s = leggi();
  fn(s);
  scrivi(s);
  return s;
}

export function segnaFatto(chiave: string): void {
  aggiorna((s) => {
    s.sezioni[chiave] = { fatto: true, quando: new Date().toISOString() };
  });
}

export function salvaEsercizio(chiave: string, ok: number, tot: number): void {
  aggiorna((s) => {
    const prima = s.esercizi[chiave];
    if (!prima || ok >= prima.ok) s.esercizi[chiave] = { ok, tot };
  });
}

export function azzera(): void {
  scrivi(vuoto());
}
