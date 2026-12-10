// Palestra: treino livre com perguntas sorteadas das unidades.
// Tudo acontece no navegador; os erros ficam guardados no localStorage.
import { parseLacuna, parseTrova, tokenizzaOrdina } from '../lib/risposte';
import type { BancoPalestra, DomandaPalestra, UnitaPalestra } from '../lib/palestra';
import {
  MESSAGGI, mescola, mostraSoluzione, preparaOrdina, preparaTrova, verificaItem, verificaTrova,
  type Risultato,
} from './esercizi-core';
import { giorno, ordinaPerRipasso, type StatUnita } from '../lib/ripetizione';
import {
  azzeraPalestra, idsDaRipassare, idsErrori, leggiMemoria, quanteInScadenza, registraRisposta, scriviMemoria,
  statistiche,
} from './palestra-memoria';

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

/** normale = unidades escolhidas; ripasso = revisão do dia; errori = lista de erros */
type Modo = 'normale' | 'ripasso' | 'errori';

interface Partita {
  banco: BancoPalestra;
  pool: DomandaPalestra[];
  /** 0 = sem fim */
  quantita: number;
  modo: Modo;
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

/** Ordem de estudo: primeiro as que estão para revisar, depois as novas, depois as outras. */
function ordinaPool(pool: DomandaPalestra[]): DomandaPalestra[] {
  return ordinaPerRipasso(pool, leggiMemoria().schede, giorno(), mescola);
}

function riempiCoda(p: Partita): void {
  // Sem fim: quando acaba, monta a fila de novo.
  p.coda.push(...ordinaPool(p.pool).map((q) => ({ q, ripetizione: false })));
}

function iniziaPartita(banco: BancoPalestra, pool: DomandaPalestra[], quantita: number, modo: Modo): void {
  const n = quantita > 0 ? Math.min(quantita, pool.length) : 0;
  partita = {
    banco,
    pool,
    quantita: n,
    modo,
    coda: [],
    nuoveFatte: 0,
    giusteAlPrimoColpo: 0,
    sbagliate: new Map(),
    ripetute: new Map(),
    numero: 0,
  };
  // Rodada com número fixo: pega as primeiras da ordem de estudo e embaralha (revisões e novas misturadas).
  if (n > 0) partita.coda = mescola(ordinaPool(pool).slice(0, n)).map((q) => ({ q, ripetizione: false }));
  else riempiCoda(partita);
  form.hidden = true;
  document.getElementById('pal-statistiche')!.hidden = true;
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

function etichettaDomanda(v: Voce): string {
  if (v.ripetizione) return ' <span class="etichetta pal-di-nuovo">De novo</span>';
  const s = leggiMemoria().schede[v.q.id];
  if (!s) return ' <span class="etichetta pal-nuova">Nova</span>';
  if (s.d <= giorno()) return ' <span class="etichetta pal-revisione">Revisão</span>';
  return '';
}

function mostraDomanda(p: Partita, v: Voce): void {
  const { q } = v;
  const u = unitaDi(p, q);
  const livello = p.banco.livello.toUpperCase();
  contenitore.innerHTML = `
    <section class="es pal-es" data-tipo="${q.tipo}">
      <p class="pal-origine">${livello} · Unità ${q.u}${u ? `: ${esc(u.titolo)}` : ''}${etichettaDomanda(v)}</p>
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
  const domani = quanteInScadenza(p.banco.livello, 1);
  fine.querySelector('.pal-prossimo')!.textContent = domani
    ? `Até amanhã, ${domani} ${domani === 1 ? 'pergunta estará' : 'perguntas estarão'} na sua revisão do dia do ${p.banco.livello.toUpperCase()}.`
    : '';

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
  aggiornaBottoni();
  fine.scrollIntoView({ block: 'start' });
  (document.getElementById('pal-ancora') as HTMLButtonElement).focus({ preventScroll: true });
}

// ---------- escolha (formulário) ----------

const btnErrori = document.getElementById('pal-ripassa-errori') as HTMLButtonElement;
const btnErroriFine = document.getElementById('pal-errori-fine') as HTMLButtonElement;
const btnRipasso = document.getElementById('pal-ripasso-oggi') as HTMLButtonElement;
const btnRipassoFine = document.getElementById('pal-ripasso-fine') as HTMLButtonElement;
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
  aggiornaBottoni();
}

function aggiornaBottoni(): void {
  const livello = partita?.banco.livello ?? livelloScelto();
  const sigla = livello.toUpperCase();
  const nErr = idsErrori(livello).length;
  for (const b of [btnErrori, btnErroriFine]) {
    b.hidden = nErr === 0;
    b.textContent = `Revisar meus erros do ${sigla} (${nErr})`;
  }
  const nRip = idsDaRipassare(livello).length;
  for (const b of [btnRipasso, btnRipassoFine]) {
    b.hidden = nRip === 0;
    b.textContent = `Revisão do dia do ${sigla} (${nRip})`;
  }
  aggiornaStatistiche(livello);
}

// ---------- estatísticas ----------

const statBox = document.getElementById('pal-statistiche')!;

function percento(a: number, b: number): number {
  return b ? Math.round((a / b) * 100) : 0;
}

function aggiornaStatistiche(livello: string): void {
  const st = statistiche(livello);
  const totali = new Map<number, number>(
    [...form.querySelectorAll<HTMLInputElement>(`input[name="unita-${livello}"]`)].map((c) => [
      Number(c.value),
      Number(c.dataset.totale),
    ]),
  );
  // Ao lado de cada unidade: perguntas vistas e acertos.
  form.querySelectorAll<HTMLInputElement>(`input[name="unita-${livello}"]`).forEach((c) => {
    const s = st.get(Number(c.value));
    const el = c.closest('label')!.querySelector<HTMLElement>('.pal-stat')!;
    el.textContent = s ? `${s.viste}/${totali.get(Number(c.value))} · ${percento(s.giuste, s.tentativi)}%` : '';
  });

  // Tabela "Seu desempenho"
  const righe = [...totali.keys()].map((n) => ({ n, s: st.get(n), tot: totali.get(n)! }));
  const viste = righe.filter((r) => r.s);
  const titolo = statBox.querySelector('h2')!;
  titolo.textContent = `Seu desempenho no ${livello.toUpperCase()}`;
  const corpo = statBox.querySelector<HTMLElement>('.pal-stat-corpo')!;
  if (viste.length === 0) {
    corpo.innerHTML = '<p>Você ainda não treinou este nível. Os números aparecem aqui depois da primeira rodada.</p>';
    return;
  }
  const somma = (k: keyof StatUnita) => viste.reduce((a, r) => a + r.s![k], 0);
  const totDomande = righe.reduce((a, r) => a + r.tot, 0);
  corpo.innerHTML = `
    <p class="pal-stat-sintesi">
      <strong>${somma('viste')}</strong> de ${totDomande} perguntas vistas ·
      <strong>${percento(somma('giuste'), somma('tentativi'))}%</strong> de acertos ·
      <strong>${somma('dominate')}</strong> dominadas
    </p>
    <div class="tabella-scorri"><table class="pal-tabella">
      <thead><tr><th scope="col">Unidade</th><th scope="col">Vistas</th><th scope="col">Acertos</th><th scope="col">Dominadas</th></tr></thead>
      <tbody>${righe
        .map(({ n, s, tot }) => {
          const nome = form.querySelector(`input[name="unita-${livello}"][value="${n}"]`)?.closest('label')?.querySelector('.pal-titolo')?.textContent ?? '';
          if (!s) return `<tr class="pal-mai"><th scope="row">${n}. ${esc(nome)}</th><td>0/${tot}</td><td>–</td><td>–</td></tr>`;
          const p = percento(s.giuste, s.tentativi);
          const classe = p >= 80 ? 'alto' : p >= 50 ? 'medio' : 'basso';
          return `<tr><th scope="row">${n}. ${esc(nome)}</th><td>${s.viste}/${tot}</td>
            <td><span class="pal-perc pal-${classe}" style="--p:${p}%">${p}%</span></td><td>${s.dominate}</td></tr>`;
        })
        .join('')}</tbody>
    </table></div>
    <p class="pal-nota"><em>Acertos</em> conta todas as respostas, inclusive as repetidas. Uma pergunta fica
    <em>dominada</em> quando você acerta nas revisões espaçadas: ela volta em 1, 3, 7, 16 e 35 dias.</p>`;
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

async function avvia(modo: Modo, livello = livelloScelto()): Promise<void> {
  const unita = unitaScelte(livello);
  if (modo === 'normale' && unita.length === 0) {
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
  const esistenti = new Set(banco.domande.map((d) => d.id));
  if (modo === 'normale') {
    const set = new Set(unita);
    pool = banco.domande.filter((d) => set.has(d.u));
  } else {
    const ids = new Set(modo === 'errori' ? idsErrori(livello, esistenti) : idsDaRipassare(livello, esistenti));
    pool = banco.domande.filter((d) => ids.has(d.id));
  }
  if (pool.length === 0) {
    avvisoScelta.textContent =
      modo === 'errori'
        ? 'Sua lista de erros está vazia. 🎉'
        : modo === 'ripasso'
          ? 'Nada para revisar hoje. 🎉'
          : 'Não há perguntas para essas unidades.';
    avvisoScelta.hidden = false;
    form.hidden = false;
    statBox.hidden = false;
    fine.hidden = true;
    return;
  }
  // Na revisão do dia e nos erros, cada pergunta aparece uma vez (mais as repetições de quem errar de novo).
  iniziaPartita(banco, pool, modo === 'normale' ? quantitaScelta() : pool.length, modo);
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
  void avvia('normale');
});

btnErrori.addEventListener('click', () => void avvia('errori'));
btnErroriFine.addEventListener('click', () => void avvia('errori', partita?.banco.livello));
btnRipasso.addEventListener('click', () => void avvia('ripasso'));
btnRipassoFine.addEventListener('click', () => void avvia('ripasso', partita?.banco.livello));
btnTermina.addEventListener('click', mostraFine);

document.getElementById('pal-ancora')!.addEventListener('click', () => {
  const p = partita!;
  if (p.modo !== 'normale') return void avvia(p.modo, p.banco.livello);
  iniziaPartita(p.banco, p.pool, p.quantita, 'normale');
});

document.getElementById('pal-cambia')!.addEventListener('click', () => {
  partita = null;
  fine.hidden = true;
  gioco.hidden = true;
  form.hidden = false;
  statBox.hidden = false;
  aggiornaBottoni();
  form.scrollIntoView({ block: 'start' });
});

document.getElementById('pal-azzera')!.addEventListener('click', () => {
  if (!confirm('Apagar todo o seu histórico da Palestra (estatísticas, revisões e erros) neste navegador?')) return;
  const scelta = leggiMemoria().scelta;
  azzeraPalestra();
  if (scelta) scriviMemoria({ errori: {}, schede: {}, scelta });
  aggiornaBottoni();
});

ripristinaScelta();
