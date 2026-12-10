// Palestra: treino livre com perguntas sorteadas das unidades.
// Tudo acontece no navegador; os erros ficam guardados no localStorage.
import { parseLacuna, parseTrova, tokenizzaOrdina } from '../lib/risposte';
import type { BancoPalestra, DomandaPalestra, UnitaPalestra } from '../lib/palestra';
import {
  MESSAGGI, mescola, mostraSoluzione, preparaOrdina, preparaTrova, verificaItem, verificaTrova,
  type Risultato,
} from './esercizi-core';

// ---------- memória (localStorage) ----------

const CHIAVE = 'caffe-e-grammatica:palestra:v1';
/** Acertos seguidos para uma pergunta sair da lista de erros. */
const ACERTI_PER_USCIRE = 2;

interface Memoria {
  errori: Record<string, { l: string; serie: number; quando: string }>;
  scelta?: { livello: string; unita: number[]; quantita: number };
}

function leggiMemoria(): Memoria {
  try {
    const m = JSON.parse(localStorage.getItem(CHIAVE) ?? '{}');
    return { errori: {}, ...m };
  } catch {
    return { errori: {} };
  }
}

function scriviMemoria(m: Memoria): void {
  try {
    localStorage.setItem(CHIAVE, JSON.stringify(m));
  } catch {
    /* navegação privada: o treino funciona, só não guarda os erros */
  }
}

function registraRisposta(id: string, livello: string, giusta: boolean): void {
  const m = leggiMemoria();
  const e = m.errori[id];
  if (!giusta) m.errori[id] = { l: livello, serie: 0, quando: new Date().toISOString() };
  else if (e) {
    e.serie += 1;
    if (e.serie >= ACERTI_PER_USCIRE) delete m.errori[id];
  }
  scriviMemoria(m);
}

function erroriDelLivello(livello: string, banco?: BancoPalestra): string[] {
  const ids = Object.entries(leggiMemoria().errori)
    .filter(([, e]) => e.l === livello)
    .map(([id]) => id);
  if (!banco) return ids;
  const esistenti = new Set(banco.domande.map((d) => d.id));
  return ids.filter((id) => esistenti.has(id));
}

// ---------- banco de perguntas ----------

const form = document.getElementById('pal-scelta') as HTMLFormElement;
const fontiBanco: Record<string, string> = Object.fromEntries(
  (JSON.parse(form.dataset.livelli!) as { sigla: string; banco: string }[]).map((l) => [l.sigla, l.banco]),
);
const cache: Record<string, Promise<BancoPalestra>> = {};

function caricaBanco(livello: string): Promise<BancoPalestra> {
  cache[livello] ??= fetch(fontiBanco[livello]).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  });
  return cache[livello];
}

// ---------- montagem do HTML de uma pergunta ----------

const esc = (s: unknown): string =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const attrJson = (x: unknown) => esc(JSON.stringify(x));
const alfabetico = (xs: string[]) => [...xs].sort((a, b) => a.localeCompare(b, 'it'));

function spiegazione(d: Record<string, unknown>): string {
  return d.spiegazione ? `<p class="spiegazione" hidden>${esc(d.spiegazione)}</p>` : '';
}

let contatoreNomi = 0;

function corpoDomanda(q: DomandaPalestra): string {
  const d = q.d as Record<string, any>;
  const nome = `pal-${++contatoreNomi}`;
  const fb = '<p class="feedback" aria-live="polite"></p>';
  switch (q.tipo) {
    case 'multipla': {
      const opzioni = mescola(d.opzioni as string[]);
      return `<ol class="es-items"><li class="item" data-risposta="${esc(d.risposta)}">
        <p class="domanda">${esc(d.domanda)}</p>
        <div class="opzioni" role="radiogroup">${opzioni
          .map((o) => `<label class="opzione"><input type="radio" name="${nome}" value="${esc(o)}" /><span>${esc(o)}</span></label>`)
          .join('')}</div>${spiegazione(d)}${fb}</li></ol>`;
    }
    case 'vero-falso':
      return `<ol class="es-items"><li class="item" data-risposta="${d.risposta ? 'v' : 'f'}">
        <p class="domanda">${esc(d.frase)}</p>
        <div class="opzioni opzioni-vf" role="radiogroup">
          <label class="opzione"><input type="radio" name="${nome}" value="v" /><span>Vero</span></label>
          <label class="opzione"><input type="radio" name="${nome}" value="f" /><span>Falso</span></label>
        </div>${spiegazione(d)}${fb}</li></ol>`;
    case 'lacuna': {
      const opz = d.opzioni as string[] | undefined;
      let b = 0;
      const frase = parseLacuna(d.testo as string)
        .map((seg) => {
          if (seg.tipo === 'testo') return esc(seg.valore);
          b++;
          if (opz)
            return `<select class="buco" data-risposte="${attrJson(seg.risposte)}" aria-label="Lacuna ${b}"><option value="">…</option>${opz
              .map((o) => `<option value="${esc(o)}">${esc(o)}</option>`)
              .join('')}</select>`;
          const w = Math.max(...seg.risposte.map((r) => r.length), 3) + 2;
          return `<input class="buco" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" size="${w}" style="width:${w + 1}ch" data-risposte="${attrJson(seg.risposte)}" aria-label="Lacuna ${b}" />`;
        })
        .join('');
      return `<ol class="es-items"><li class="item"><p class="frase-lacuna">${frase}</p>${spiegazione(d)}${fb}</li></ol>`;
    }
    case 'trasforma':
      return `<ol class="es-items"><li class="item">
        <p class="trasforma-da">${esc(d.da)}</p>
        <p class="trasforma-riga"><span aria-hidden="true">→</span>
          <input class="buco buco-lungo" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" data-risposte="${attrJson(d.risposta)}" aria-label="Transforme: ${esc(d.da)}" />
        </p>${spiegazione(d)}${fb}</li></ol>`;
    case 'ordina':
      return `<ol class="es-items"><li class="item" data-risposte="${attrJson([d.frase, ...(d.alternative ?? [])])}">
        ${d.traduzione ? `<p class="traduzione">“${esc(d.traduzione)}”</p>` : ''}
        <div class="ordina-risposta" aria-label="Sua frase"></div>
        <div class="ordina-banco" aria-label="Palavras disponíveis">${alfabetico(tokenizzaOrdina(d.frase))
          .map((t) => `<button type="button" class="chip chip-btn">${esc(t)}</button>`)
          .join('')}</div>${fb}</li></ol>`;
    case 'abbina': {
      const coppie = d.coppie as [string, string][];
      const destre = alfabetico(coppie.map((c) => c[1]));
      return `<ol class="es-items es-abbina">${mescola(coppie)
        .map(
          ([sx, dx]) => `<li class="item" data-risposta="${esc(dx)}">
            <span class="abbina-sx">${esc(sx)}</span>
            <select class="abbina-dx" aria-label="Par para &quot;${esc(sx)}&quot;"><option value="">Escolha…</option>${destre
              .map((o) => `<option value="${esc(o)}">${esc(o)}</option>`)
              .join('')}</select>${fb}</li>`,
        )
        .join('')}</ol>`;
    }
    case 'trova':
      return `<ol class="es-items es-trova"><li class="item"><p class="trova-testo">${parseTrova(d.testo as string)
        .map((t) =>
          t.cliccabile
            ? `<button type="button" class="parola" aria-pressed="false" data-target="${t.target ? '1' : '0'}">${esc(t.testo)}</button>`
            : esc(t.testo),
        )
        .join('')}</p>${fb}</li></ol>`;
  }
}

// ---------- estado da rodada ----------

interface Voce {
  q: DomandaPalestra;
  ripetizione: boolean;
}

interface Partita {
  banco: BancoPalestra;
  pool: DomandaPalestra[];
  /** 0 = sem fim */
  quantita: number;
  modoErrori: boolean;
  coda: Voce[];
  nuoveFatte: number;
  giusteAlPrimoColpo: number;
  /** Ids errados nesta rodada → para o resumo final. */
  sbagliate: Map<string, DomandaPalestra>;
  ripetute: Map<string, number>;
  corrente?: Voce;
  /** Número da pergunta nova atual (para o contador). */
  numero: number;
}

let partita: Partita | null = null;

const gioco = document.getElementById('pal-gioco')!;
const fine = document.getElementById('pal-fine')!;
const contenitore = document.getElementById('pal-domanda')!;
const contatore = gioco.querySelector<HTMLElement>('.pal-contatore')!;
const barra = gioco.querySelector<HTMLElement>('.pal-barra')!;
const btnTermina = document.getElementById('pal-termina') as HTMLButtonElement;

function unitaDi(p: Partita, q: DomandaPalestra): UnitaPalestra | undefined {
  return p.banco.unita.find((u) => u.numero === q.u);
}

function riempiCoda(p: Partita): void {
  // Sem fim: quando acaba, embaralha tudo de novo.
  p.coda.push(...mescola(p.pool).map((q) => ({ q, ripetizione: false })));
}

function iniziaPartita(banco: BancoPalestra, pool: DomandaPalestra[], quantita: number, modoErrori: boolean): void {
  const n = quantita > 0 ? Math.min(quantita, pool.length) : 0;
  partita = {
    banco,
    pool,
    quantita: n,
    modoErrori,
    coda: [],
    nuoveFatte: 0,
    giusteAlPrimoColpo: 0,
    sbagliate: new Map(),
    ripetute: new Map(),
    numero: 0,
  };
  if (n > 0) partita.coda = mescola(pool).slice(0, n).map((q) => ({ q, ripetizione: false }));
  else riempiCoda(partita);
  form.hidden = true;
  fine.hidden = true;
  gioco.hidden = false;
  btnTermina.textContent = n > 0 ? 'Encerrar' : 'Encerrar e ver o resultado';
  prossima();
  gioco.scrollIntoView({ block: 'start' });
}

function aggiornaContatore(p: Partita): void {
  const fatte = p.nuoveFatte;
  const testo = p.corrente?.ripetizione
    ? 'Pergunta que você errou'
    : p.quantita > 0
      ? `Pergunta ${p.numero} de ${p.quantita}`
      : `Pergunta ${p.numero}`;
  contatore.textContent = `${testo} · ✓ ${p.giusteAlPrimoColpo} de primeira`;
  const perc = p.quantita > 0 ? Math.round((fatte / p.quantita) * 100) : 0;
  barra.hidden = p.quantita === 0;
  barra.style.setProperty('--p', `${perc}%`);
  barra.setAttribute('aria-valuenow', String(perc));
  barra.querySelector('.barra-testo')!.textContent = `${perc}%`;
}

function prossima(): void {
  const p = partita!;
  if (p.coda.length === 0) {
    if (p.quantita > 0) return mostraFine();
    riempiCoda(p);
  }
  p.corrente = p.coda.shift()!;
  if (!p.corrente.ripetizione) p.numero = p.nuoveFatte + 1;
  aggiornaContatore(p);
  mostraDomanda(p, p.corrente);
}

function mostraDomanda(p: Partita, v: Voce): void {
  const { q } = v;
  const u = unitaDi(p, q);
  const livello = p.banco.livello.toUpperCase();
  contenitore.innerHTML = `
    <section class="es pal-es" data-tipo="${q.tipo}">
      <p class="pal-origine">${livello} · Unità ${q.u}${u ? `: ${esc(u.titolo)}` : ''}${
        v.ripetizione ? ' <span class="etichetta pal-di-nuovo">De novo</span>' : ''
      }</p>
      ${q.titolo ? `<h2 class="es-titolo">${esc(q.titolo)}</h2>` : ''}
      <p class="istruzione">${esc(q.istruzione)}</p>
      ${q.esempio ? `<p class="esempio"><span>Exemplo:</span> ${esc(q.esempio)}</p>` : ''}
      ${corpoDomanda(q)}
      <div class="es-azioni">
        <button type="button" class="btn btn-primario" data-azione="verifica">Verificar</button>
        <button type="button" class="btn btn-leggero" data-azione="soluzione" hidden>Ver a resposta</button>
        <button type="button" class="btn btn-primario" data-azione="prossima" hidden>Próxima →</button>
        <p class="es-esito" aria-live="polite"></p>
      </div>
      <p class="pal-ripasso" hidden>${
        u?.grammatica ? `Quer rever? <a href="${esc(u.grammatica)}">Gramática da unidade ${q.u}</a> (abre nesta aba).` : ''
      }</p>
    </section>`;

  const es = contenitore.querySelector<HTMLElement>('.es')!;
  const items = [...es.querySelectorAll<HTMLElement>('.item')];
  if (q.tipo === 'ordina') items.forEach(preparaOrdina);
  if (q.tipo === 'trova') preparaTrova(es);

  const btnVerifica = es.querySelector<HTMLButtonElement>('[data-azione="verifica"]')!;
  const btnSoluzione = es.querySelector<HTMLButtonElement>('[data-azione="soluzione"]')!;
  const btnProssima = es.querySelector<HTMLButtonElement>('[data-azione="prossima"]')!;
  const esito = es.querySelector<HTMLElement>('.es-esito')!;

  btnVerifica.addEventListener('click', () => {
    let giusta: boolean;
    if (q.tipo === 'trova') {
      const { ok, tot } = verificaTrova(items[0]);
      giusta = ok === tot && !items[0].querySelector('.parola.ko');
      items[0].classList.add(giusta ? 'ok' : 'ko');
    } else {
      const rs: Risultato[] = items.map((li) => {
        const r = verificaItem(q.tipo, li);
        li.classList.add(r === 'giusto' ? 'ok' : r === 'accento' ? 'quasi' : 'ko');
        li.querySelector('.feedback')!.textContent = MESSAGGI[r];
        li.querySelectorAll<HTMLElement>('.spiegazione').forEach((s) => (s.hidden = r === 'giusto'));
        return r;
      });
      giusta = rs.every((r) => r === 'giusto');
      if (items.length > 1) {
        const ok = rs.filter((r) => r === 'giusto').length;
        esito.textContent = giusta ? '✓ Tudo certo!' : `Você acertou ${ok} de ${items.length}.`;
      }
    }
    es.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLButtonElement>('input, select, .chip-btn, .parola').forEach(
      (el) => (el.disabled = true),
    );
    registra(p, v, giusta);
    btnVerifica.hidden = true;
    btnSoluzione.hidden = giusta;
    es.querySelector<HTMLElement>('.pal-ripasso')!.hidden = giusta || !u?.grammatica;
    btnProssima.hidden = false;
    btnProssima.focus();
  });

  btnSoluzione.addEventListener('click', () => {
    items.forEach((li) => mostraSoluzione(q.tipo, li));
    btnSoluzione.hidden = true;
  });

  btnProssima.addEventListener('click', prossima);

  es.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !(e.target as HTMLElement).matches('input[type="text"]')) return;
    e.preventDefault();
    if (!btnVerifica.hidden) btnVerifica.click();
  });

  (es.querySelector('input, select, .chip-btn, .parola') as HTMLElement | null)?.focus({ preventScroll: true });
}

/** Quantas vezes uma pergunta errada pode voltar na mesma rodada. */
const MAX_RIPETIZIONI = 2;

function registra(p: Partita, v: Voce, giusta: boolean): void {
  registraRisposta(v.q.id, p.banco.livello, giusta);
  if (!v.ripetizione) {
    p.nuoveFatte++;
    if (giusta) p.giusteAlPrimoColpo++;
  }
  aggiornaContatore(p);
  if (giusta) return;
  p.sbagliate.set(v.q.id, v.q);
  const n = p.ripetute.get(v.q.id) ?? 0;
  if (n < MAX_RIPETIZIONI) {
    p.ripetute.set(v.q.id, n + 1);
    // Volta daqui a 3 a 5 perguntas (ou no fim, se faltarem menos).
    const pos = Math.min(p.coda.length, 3 + Math.floor(Math.random() * 3));
    p.coda.splice(pos, 0, { q: v.q, ripetizione: true });
  }
}

function mostraFine(): void {
  const p = partita!;
  gioco.hidden = true;
  fine.hidden = false;
  const tot = p.nuoveFatte;
  const perc = tot ? Math.round((p.giusteAlPrimoColpo / tot) * 100) : 0;
  fine.querySelector('.pal-risultato')!.textContent = tot
    ? `Você respondeu ${tot} ${tot === 1 ? 'pergunta' : 'perguntas'} e acertou ${p.giusteAlPrimoColpo} de primeira (${perc}%). ${
        perc === 100 ? 'Perfetto! 🎉' : perc >= 70 ? 'Molto bene! 👏' : perc >= 40 ? 'Bene, continue treinando. 💪' : 'Coraggio! Vale rever a gramática.'
      }`
    : 'Você não respondeu nenhuma pergunta.';

  // Unidades em que houve erro, com link para a gramática.
  const perUnita = new Map<number, number>();
  for (const q of p.sbagliate.values()) perUnita.set(q.u, (perUnita.get(q.u) ?? 0) + 1);
  const box = fine.querySelector<HTMLElement>('.pal-da-rivedere')!;
  box.innerHTML = perUnita.size
    ? `<p>Onde você errou:</p><ul>${[...perUnita.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([n, k]) => {
          const u = p.banco.unita.find((x) => x.numero === n);
          const nome = `Unità ${n}${u ? `: ${esc(u.titolo)}` : ''}`;
          const link = u?.grammatica ? ` · <a href="${esc(u.grammatica)}">rever a gramática</a>` : '';
          return `<li>${nome} (${k} ${k === 1 ? 'pergunta' : 'perguntas'})${link}</li>`;
        })
        .join('')}</ul>`
    : '';
  aggiornaBottoniErrori();
  fine.scrollIntoView({ block: 'start' });
  (document.getElementById('pal-ancora') as HTMLButtonElement).focus({ preventScroll: true });
}

// ---------- escolha (formulário) ----------

const btnErrori = document.getElementById('pal-ripassa-errori') as HTMLButtonElement;
const btnErroriFine = document.getElementById('pal-errori-fine') as HTMLButtonElement;
const avvisoScelta = form.querySelector<HTMLElement>('.pal-errore-scelta')!;

function livelloScelto(): string {
  return (form.querySelector<HTMLInputElement>('input[name="livello"]:checked') ?? { value: 'a1' }).value;
}

function unitaScelte(livello: string): number[] {
  return [...form.querySelectorAll<HTMLInputElement>(`input[name="unita-${livello}"]:checked`)].map((i) => Number(i.value));
}

function quantitaScelta(): number {
  return Number(form.querySelector<HTMLInputElement>('input[name="quantita"]:checked')?.value ?? 10);
}

function mostraUnitaDel(livello: string): void {
  form.querySelectorAll<HTMLElement>('.pal-unita').forEach((f) => (f.hidden = f.dataset.livello !== livello));
  avvisoScelta.hidden = true;
  aggiornaBottoniErrori();
}

function aggiornaBottoniErrori(): void {
  const livello = partita?.banco.livello ?? livelloScelto();
  const n = erroriDelLivello(livello).length;
  for (const b of [btnErrori, btnErroriFine]) {
    b.hidden = n === 0;
    b.textContent = `Revisar meus erros do ${livello.toUpperCase()} (${n})`;
  }
}

function salvaScelta(): void {
  const m = leggiMemoria();
  const livello = livelloScelto();
  m.scelta = { livello, unita: unitaScelte(livello), quantita: quantitaScelta() };
  scriviMemoria(m);
}

function ripristinaScelta(): void {
  // Prioridade: link com ?livello=a2&unita=3; senão, a última escolha.
  const qs = new URLSearchParams(location.search);
  const m = leggiMemoria();
  const livello = qs.get('livello') ?? m.scelta?.livello;
  if (livello && fontiBanco[livello]) {
    const r = form.querySelector<HTMLInputElement>(`input[name="livello"][value="${livello}"]`);
    if (r) r.checked = true;
  }
  const l = livelloScelto();
  const daQs = qs.get('unita')?.split(',').map(Number).filter(Boolean);
  const unita = daQs?.length ? daQs : m.scelta?.livello === l ? m.scelta.unita : undefined;
  if (unita?.length)
    form.querySelectorAll<HTMLInputElement>(`input[name="unita-${l}"]`).forEach((c) => (c.checked = unita.includes(Number(c.value))));
  if (m.scelta?.quantita !== undefined) {
    const q = form.querySelector<HTMLInputElement>(`input[name="quantita"][value="${m.scelta.quantita}"]`);
    if (q) q.checked = true;
  }
  mostraUnitaDel(l);
}

async function avvia(soloErrori: boolean, livello = livelloScelto()): Promise<void> {
  const unita = unitaScelte(livello);
  if (!soloErrori && unita.length === 0) {
    avvisoScelta.hidden = false;
    avvisoScelta.focus();
    return;
  }
  let banco: BancoPalestra;
  try {
    banco = await caricaBanco(livello);
  } catch {
    avvisoScelta.textContent = 'Não foi possível carregar as perguntas. Verifique a conexão e tente de novo.';
    avvisoScelta.hidden = false;
    return;
  }
  let pool: DomandaPalestra[];
  if (soloErrori) {
    const ids = new Set(erroriDelLivello(livello, banco));
    pool = banco.domande.filter((d) => ids.has(d.id));
  } else {
    const set = new Set(unita);
    pool = banco.domande.filter((d) => set.has(d.u));
  }
  if (pool.length === 0) {
    avvisoScelta.textContent = soloErrori ? 'Sua lista de erros está vazia. 🎉' : 'Não há perguntas para essas unidades.';
    avvisoScelta.hidden = false;
    return;
  }
  // Nos erros, cada pergunta aparece uma vez (mais as repetições de quem errar de novo).
  iniziaPartita(banco, pool, soloErrori ? pool.length : quantitaScelta(), soloErrori);
}

form.addEventListener('change', (e) => {
  const t = e.target as HTMLInputElement;
  if (t.name === 'livello') mostraUnitaDel(t.value);
  else avvisoScelta.hidden = true;
  salvaScelta();
});

form.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-seleziona]');
  if (!b) return;
  const tutte = b.dataset.seleziona === 'tutte';
  b.closest('fieldset')!.querySelectorAll<HTMLInputElement>('input[type="checkbox"]').forEach((c) => (c.checked = tutte));
  avvisoScelta.hidden = true;
  salvaScelta();
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  avvisoScelta.textContent = 'Marque pelo menos uma unidade.';
  salvaScelta();
  void avvia(false);
});

btnErrori.addEventListener('click', () => void avvia(true));
btnErroriFine.addEventListener('click', () => void avvia(true, partita?.banco.livello));
btnTermina.addEventListener('click', mostraFine);

document.getElementById('pal-ancora')!.addEventListener('click', () => {
  const p = partita!;
  if (p.modoErrori) return void avvia(true, p.banco.livello);
  iniziaPartita(p.banco, p.pool, p.quantita, false);
});

document.getElementById('pal-cambia')!.addEventListener('click', () => {
  partita = null;
  fine.hidden = true;
  gioco.hidden = true;
  form.hidden = false;
  aggiornaBottoniErrori();
  form.scrollIntoView({ block: 'start' });
});

ripristinaScelta();
