// Simulado B1: cronômetros, entrega da leitura e rascunhos da escrita.
// A correção de cada exercício é a mesma das unidades (esercizi.ts); aqui só a disparamos toda de uma vez.

// Cada simulado tem a sua chave (data-memoria no <article>).
const CHIAVE = document.querySelector<HTMLElement>('[data-memoria]')?.dataset.memoria ?? 'caffe-e-grammatica:simulado-b1:v1';

interface Memoria {
  lettura?: { ok: number; tot: number; data: string };
  bozze: Record<string, string>;
}

function leggi(): Memoria {
  try {
    const m = JSON.parse(localStorage.getItem(CHIAVE) ?? '');
    return { bozze: {}, ...m };
  } catch {
    return { bozze: {} };
  }
}

function scrivi(m: Memoria): void {
  try {
    localStorage.setItem(CHIAVE, JSON.stringify(m));
  } catch {
    /* navegador sem armazenamento: segue sem salvar */
  }
}

// ---------- cronômetros ----------

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

interface Timer {
  avvia: () => void;
}
const timers = new Map<HTMLElement, Timer>();

function initTimer(el: HTMLElement): void {
  const totale = Number(el.dataset.secondi);
  const tempo = el.querySelector<HTMLElement>('.sim-timer-tempo')!;
  const msg = el.querySelector<HTMLElement>('.sim-timer-msg')!;
  const btn = el.querySelector<HTMLButtonElement>('[data-timer-azione="avvia"]')!;
  const btnAzzera = el.querySelector<HTMLButtonElement>('[data-timer-azione="azzera"]');
  const testoAvvia = btn.textContent!;
  let resto = totale;
  let fine = 0;
  let intervallo: number | undefined;

  const mostra = () => {
    tempo.textContent = mmss(Math.max(0, resto));
  };
  const ferma = () => {
    clearInterval(intervallo);
    intervallo = undefined;
  };
  const tick = () => {
    resto = Math.round((fine - Date.now()) / 1000);
    mostra();
    if (resto <= 0) {
      ferma();
      el.classList.remove('in-corso');
      el.classList.add('scaduto');
      msg.textContent = 'Tempo esgotado!';
      btn.hidden = true;
      const poi = el.dataset.poi && document.getElementById(el.dataset.poi);
      if (poi) timers.get(poi)?.avvia();
    }
  };
  const avvia = () => {
    if (intervallo !== undefined || resto <= 0) return;
    fine = Date.now() + resto * 1000;
    intervallo = window.setInterval(tick, 250);
    el.classList.add('in-corso');
    btn.textContent = 'Pausar';
    msg.textContent = '';
  };

  btn.addEventListener('click', () => {
    if (intervallo === undefined) {
      avvia();
    } else {
      ferma();
      el.classList.remove('in-corso');
      btn.textContent = 'Continuar';
      msg.textContent = 'Em pausa';
    }
  });
  btnAzzera?.addEventListener('click', () => {
    ferma();
    resto = totale;
    mostra();
    el.classList.remove('in-corso', 'scaduto');
    btn.hidden = false;
    btn.textContent = testoAvvia;
    msg.textContent = '';
  });
  timers.set(el, { avvia });
}

document.querySelectorAll<HTMLElement>('[data-timer]').forEach(initTimer);

// ---------- leitura: entrega ----------

const btnConsegna = document.getElementById('sim-consegna') as HTMLButtonElement | null;
const risultato = document.getElementById('sim-risultato');
const precedente = document.getElementById('sim-precedente');

function giudizio(p: number): string {
  if (p >= 80) return 'Muito bom: você está pronto para esta parte da prova. 🎉';
  if (p >= 60) return 'Bom resultado. Nas provas reais, em geral é preciso mais ou menos 60% em cada parte: continue treinando para ter margem.';
  return 'Ainda abaixo do que as provas costumam pedir (mais ou menos 60% em cada parte). Revise os pontos em que errou e treine na Palestra.';
}

const memoria = leggi();
if (memoria.lettura && precedente) {
  const { ok, tot, data } = memoria.lettura;
  precedente.textContent = `Da última vez (${new Date(data).toLocaleDateString('pt-BR')}) você acertou ${ok} de ${tot}.`;
  precedente.hidden = false;
}

btnConsegna?.addEventListener('click', () => {
  const sezione = document.querySelector('.sim-lettura')!;
  sezione.querySelectorAll<HTMLButtonElement>('.es [data-azione="verifica"]').forEach((b) => {
    if (!b.hidden) b.click();
  });
  const items = [...sezione.querySelectorAll('.es .item')];
  const ok = items.filter((li) => li.classList.contains('ok')).length;
  const tot = items.length;
  const p = Math.round((ok / tot) * 100);
  risultato!.textContent = `Você acertou ${ok} de ${tot} (${p}%). ${giudizio(p)} As respostas certas e erradas estão marcadas em cada pergunta; use "Ver respostas" para ver as corretas.`;
  risultato!.hidden = false;
  btnConsegna.disabled = true;
  btnConsegna.textContent = 'Leitura entregue';
  const m = leggi();
  m.lettura = { ok, tot, data: new Date().toISOString() };
  scrivi(m);
  sezione.querySelectorAll('[data-timer]').forEach((t) => {
    if (t.classList.contains('in-corso')) t.querySelector<HTMLButtonElement>('[data-timer-azione="avvia"]')!.click();
  });
});

// ---------- escrita: contador de palavras e rascunhos ----------

const contaParole = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

document.querySelectorAll<HTMLElement>('.sim-compito').forEach((c) => {
  const id = c.dataset.compito!;
  const min = Number(c.dataset.min);
  const max = Number(c.dataset.max);
  const area = c.querySelector('textarea')!;
  const conta = c.querySelector<HTMLElement>('.sim-conta')!;
  const n = conta.querySelector<HTMLElement>('[data-parole]')!;

  const aggiorna = () => {
    const k = contaParole(area.value);
    n.textContent = String(k);
    conta.classList.toggle('ok', k >= min && k <= max);
    conta.classList.toggle('fuori', k > max);
  };
  area.value = leggi().bozze[id] ?? '';
  aggiorna();
  area.addEventListener('input', () => {
    aggiorna();
    const m = leggi();
    m.bozze[id] = area.value;
    scrivi(m);
  });
  c.querySelector('[data-cancella]')!.addEventListener('click', () => {
    if (area.value && !confirm('Apagar o seu texto?')) return;
    area.value = '';
    aggiorna();
    const m = leggi();
    delete m.bozze[id];
    scrivi(m);
    area.focus();
  });
});
