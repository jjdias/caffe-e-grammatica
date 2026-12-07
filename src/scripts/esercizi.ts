// Interação e correção dos exercícios (todos os tipos).
import { verifica, type Esito } from '../lib/risposte';
import { salvaEsercizio } from './progresso';

type Risultato = Esito | 'vuoto';

const MESSAGGI: Record<Risultato, string> = {
  giusto: '✓ Corretto!',
  accento: '≈ Quase! Atenção aos acentos.',
  sbagliato: '✗ Não é bem isso.',
  vuoto: '✗ Sem resposta.',
};

function mescola<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [a[i], a[k]] = [a[k], a[i]];
  }
  return a;
}

function peggiore(rs: Risultato[]): Risultato {
  for (const r of ['vuoto', 'sbagliato', 'accento'] as const) if (rs.includes(r)) return r;
  return 'giusto';
}

function lodi(ok: number, tot: number): string {
  const p = tot ? ok / tot : 0;
  if (p === 1) return 'Perfetto! 🎉';
  if (p >= 0.7) return 'Molto bene! 👏';
  if (p >= 0.4) return 'Bene, ma vale revisar. 💪';
  return 'Coraggio! Releia a explicação e tente de novo.';
}

// ---------- verificação por tipo: devolve o resultado de cada item ----------

function verificaItem(tipo: string, li: HTMLElement): Risultato {
  switch (tipo) {
    case 'multipla':
    case 'vero-falso': {
      const scelto = li.querySelector<HTMLInputElement>('input:checked');
      if (!scelto) return 'vuoto';
      return scelto.value === li.dataset.risposta ? 'giusto' : 'sbagliato';
    }
    case 'abbina': {
      const sel = li.querySelector<HTMLSelectElement>('select')!;
      if (!sel.value) return 'vuoto';
      return sel.value === li.dataset.risposta ? 'giusto' : 'sbagliato';
    }
    case 'lacuna':
    case 'trasforma': {
      const buchi = [...li.querySelectorAll<HTMLInputElement | HTMLSelectElement>('.buco')];
      const rs = buchi.map((b): Risultato => {
        const r: Risultato = b.value.trim() ? verifica(b.value, JSON.parse(b.dataset.risposte!)) : 'vuoto';
        b.classList.toggle('ok', r === 'giusto');
        b.classList.toggle('ko', r !== 'giusto');
        return r;
      });
      return peggiore(rs);
    }
    case 'ordina': {
      const parole = [...li.querySelectorAll('.ordina-risposta .chip')].map((c) => c.textContent ?? '');
      if (parole.length === 0) return 'vuoto';
      if (li.querySelector('.ordina-banco .chip')) return 'sbagliato';
      return verifica(parole.join(' '), JSON.parse(li.dataset.risposte!), true);
    }
    default:
      return 'vuoto';
  }
}

function verificaTrova(li: HTMLElement): { ok: number; tot: number } {
  const parole = [...li.querySelectorAll<HTMLButtonElement>('.parola')];
  let giusti = 0;
  let errori = 0;
  const tot = parole.filter((p) => p.dataset.target === '1').length;
  for (const p of parole) {
    const premuto = p.getAttribute('aria-pressed') === 'true';
    const target = p.dataset.target === '1';
    p.classList.toggle('ok', premuto && target);
    p.classList.toggle('ko', premuto && !target);
    p.classList.toggle('mancante', !premuto && target);
    if (premuto && target) giusti++;
    if (premuto && !target) errori++;
  }
  const ok = Math.max(0, giusti - errori);
  const fb = li.querySelector('.feedback')!;
  fb.textContent =
    ok === tot && errori === 0
      ? '✓ Você encontrou todas!'
      : `Você encontrou ${giusti} de ${tot}` +
        (errori ? `, e marcou ${errori} a mais (em vermelho)` : '') +
        '. As que faltaram estão tracejadas.';
  return { ok, tot };
}

// ---------- soluções ----------

function mostraSoluzione(tipo: string, li: HTMLElement): void {
  switch (tipo) {
    case 'multipla':
    case 'vero-falso':
      li.querySelectorAll<HTMLInputElement>('input').forEach((i) => (i.checked = i.value === li.dataset.risposta));
      break;
    case 'abbina':
      li.querySelector<HTMLSelectElement>('select')!.value = li.dataset.risposta!;
      break;
    case 'lacuna':
    case 'trasforma':
      li.querySelectorAll<HTMLInputElement | HTMLSelectElement>('.buco').forEach((b) => {
        b.value = JSON.parse(b.dataset.risposte!)[0];
        b.classList.remove('ok', 'ko');
      });
      break;
    case 'ordina': {
      const giusta = (JSON.parse(li.dataset.risposte!)[0] as string).trim().split(/\s+/);
      const risposta = li.querySelector('.ordina-risposta')!;
      const chips = [...li.querySelectorAll<HTMLButtonElement>('.chip')];
      for (const parola of giusta) {
        const c = chips.find((x) => x.textContent === parola && !x.dataset.usato);
        if (c) {
          c.dataset.usato = '1';
          risposta.append(c);
        }
      }
      chips.forEach((c) => delete c.dataset.usato);
      break;
    }
    case 'trova':
      li.querySelectorAll<HTMLButtonElement>('.parola').forEach((p) => {
        p.setAttribute('aria-pressed', p.dataset.target === '1' ? 'true' : 'false');
        p.classList.remove('ko', 'mancante');
        p.classList.toggle('ok', p.dataset.target === '1');
      });
      break;
  }
  li.classList.add('mostrata');
  li.querySelectorAll<HTMLElement>('.spiegazione').forEach((s) => (s.hidden = false));
}

// ---------- ligação ----------

function blocca(es: HTMLElement, bloccato: boolean, soloLi?: HTMLElement[]): void {
  const radici = soloLi ?? [es];
  radici.forEach((r) =>
    r.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLButtonElement>(
      'input, select, .chip-btn, .parola',
    ).forEach((el) => (el.disabled = bloccato)),
  );
}

function init(es: HTMLElement): void {
  const tipo = es.dataset.tipo!;
  const items = [...es.querySelectorAll<HTMLElement>('.item')];
  const [btnVerifica, btnRiprova, btnSoluzioni] = ['verifica', 'riprova', 'soluzioni'].map(
    (a) => es.querySelector<HTMLButtonElement>(`[data-azione="${a}"]`)!,
  );
  const esito = es.querySelector<HTMLElement>('.es-esito')!;

  if (tipo === 'ordina') {
    items.forEach((li) => {
      const banco = li.querySelector<HTMLElement>('.ordina-banco')!;
      const risposta = li.querySelector<HTMLElement>('.ordina-risposta')!;
      const chips = [...banco.querySelectorAll<HTMLButtonElement>('.chip')];
      // Embaralha; se por acaso sair na ordem certa, embaralha de novo.
      let ordine = mescola(chips);
      for (let t = 0; t < 5 && ordine.map((c) => c.textContent).join(' ') === JSON.parse(li.dataset.risposte!)[0]; t++)
        ordine = mescola(chips);
      banco.append(...ordine);
      li.addEventListener('click', (e) => {
        const c = (e.target as HTMLElement).closest<HTMLButtonElement>('.chip-btn');
        if (!c || c.disabled) return;
        (c.parentElement === banco ? risposta : banco).append(c);
      });
    });
  }

  if (tipo === 'trova') {
    es.addEventListener('click', (e) => {
      const p = (e.target as HTMLElement).closest<HTMLButtonElement>('.parola');
      if (!p || p.disabled) return;
      p.setAttribute('aria-pressed', p.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    });
  }

  btnVerifica.addEventListener('click', () => {
    let ok = 0;
    let tot = 0;
    if (tipo === 'trova') {
      ({ ok, tot } = verificaTrova(items[0]));
    } else {
      tot = items.length;
      items.forEach((li) => {
        const r = verificaItem(tipo, li);
        li.classList.remove('ok', 'ko', 'quasi', 'mostrata');
        li.classList.add(r === 'giusto' ? 'ok' : r === 'accento' ? 'quasi' : 'ko');
        li.querySelector('.feedback')!.textContent = MESSAGGI[r];
        li.querySelectorAll<HTMLElement>('.spiegazione').forEach((s) => (s.hidden = r === 'giusto'));
        if (r === 'giusto') ok++;
      });
    }
    esito.textContent = `Você acertou ${ok} de ${tot}. ${lodi(ok, tot)}`;
    salvaEsercizio(es.dataset.es!, ok, tot);
    blocca(es, true);
    btnVerifica.hidden = true;
    btnRiprova.hidden = ok === tot;
    btnSoluzioni.hidden = ok === tot;
  });

  btnRiprova.addEventListener('click', () => {
    // Mantém o que estava certo; libera o resto.
    const daRifare = tipo === 'trova' ? items : items.filter((li) => !li.classList.contains('ok'));
    daRifare.forEach((li) => {
      li.classList.remove('ok', 'ko', 'quasi', 'mostrata');
      li.querySelector('.feedback')!.textContent = '';
      li.querySelectorAll<HTMLElement>('.spiegazione').forEach((s) => (s.hidden = true));
      li.querySelectorAll('.buco, .parola').forEach((b) => b.classList.remove('ok', 'ko', 'mancante'));
      if (tipo === 'ordina') {
        const banco = li.querySelector('.ordina-banco')!;
        banco.append(...mescola([...li.querySelectorAll('.ordina-risposta .chip')]));
      }
    });
    blocca(es, false, daRifare);
    esito.textContent = '';
    btnVerifica.hidden = false;
    btnRiprova.hidden = true;
    btnSoluzioni.hidden = true;
    (daRifare[0]?.querySelector('input, select, button') as HTMLElement | null)?.focus();
  });

  btnSoluzioni.addEventListener('click', () => {
    items.forEach((li) => mostraSoluzione(tipo, li));
    btnSoluzioni.hidden = true;
    esito.textContent += ' As respostas corretas estão marcadas.';
  });

  // Enter num campo de texto = verificar.
  es.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.target as HTMLElement).matches('input[type="text"]') && !btnVerifica.hidden) {
      e.preventDefault();
      btnVerifica.click();
    }
  });
}

document.querySelectorAll<HTMLElement>('.es').forEach(init);
