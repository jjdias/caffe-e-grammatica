// Interação e correção dos exercícios nas páginas das unidades.
import {
  lodi, mescola, MESSAGGI, mostraSoluzione, preparaOrdina, preparaTrova, verificaItem, verificaTrova,
} from './esercizi-core';
import { salvaEsercizio } from './progresso';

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

  if (tipo === 'ordina') items.forEach(preparaOrdina);
  if (tipo === 'trova') preparaTrova(es);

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
