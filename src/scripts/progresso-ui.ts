// Liga os elementos da página ao progresso salvo. Roda em todas as páginas.
import { aggiorna, azzera, leggi, segnaFatto } from './progresso';
import { azzeraPalestra } from './palestra-memoria';

function mostra(): void {
  const s = leggi();

  document.querySelectorAll<HTMLElement>('[data-progresso-sezione]').forEach((el) => {
    el.classList.toggle('fatto', !!s.sezioni[el.dataset.progressoSezione!]?.fatto);
  });

  document.querySelectorAll<HTMLElement>('[data-progresso-gruppo]').forEach((el) => {
    const chiavi = el.dataset.progressoGruppo!.split(',').filter(Boolean);
    const fatte = chiavi.filter((k) => s.sezioni[k]?.fatto).length;
    const perc = chiavi.length ? Math.round((fatte / chiavi.length) * 100) : 0;
    el.style.setProperty('--p', `${perc}%`);
    el.setAttribute('aria-valuenow', String(perc));
    const testo = el.querySelector('.barra-testo');
    if (testo) testo.textContent = `${fatte} de ${chiavi.length} etapas`;
  });

  const continua = document.querySelector<HTMLAnchorElement>('[data-continua]');
  if (continua && s.ultima) {
    continua.href = s.ultima.url;
    const t = continua.querySelector('.continua-titolo');
    if (t) t.textContent = s.ultima.titolo;
    continua.hidden = false;
  }
}

function collega(): void {
  // Registra a última página de estudo visitada.
  const qui = document.querySelector<HTMLElement>('[data-ultima]');
  if (qui) {
    aggiorna((s) => {
      s.ultima = { url: location.pathname, titolo: qui.dataset.ultima! };
    });
  }

  document.querySelectorAll<HTMLElement>('[data-segna-fatto]').forEach((el) => {
    el.addEventListener('click', () => segnaFatto(el.dataset.segnaFatto!));
  });

  document.querySelectorAll<HTMLInputElement>('input[data-checklist]').forEach((el) => {
    const k = el.dataset.checklist!;
    el.checked = !!leggi().checklist[k];
    el.addEventListener('change', () =>
      aggiorna((s) => {
        s.checklist[k] = el.checked;
      }),
    );
  });

  document.querySelectorAll<HTMLButtonElement>('[data-azzera]').forEach((el) => {
    el.addEventListener('click', () => {
      if (confirm('Apagar todo o seu progresso salvo neste navegador, inclusive o histórico da Palestra e dos simulados?')) {
        azzera();
        azzeraPalestra();
        try {
          Object.keys(localStorage)
            .filter((k) => k.startsWith('caffe-e-grammatica:simulado-b1'))
            .forEach((k) => localStorage.removeItem(k));
        } catch {
          /* sem armazenamento */
        }
        location.reload();
      }
    });
  });

  // Glossário: toque/clique abre a tradução; Esc ou clique fora fecha.
  document.addEventListener('click', (e) => {
    const g = (e.target as HTMLElement).closest<HTMLButtonElement>('.g');
    document.querySelectorAll<HTMLButtonElement>('.g[aria-expanded="true"]').forEach((x) => {
      if (x !== g) x.setAttribute('aria-expanded', 'false');
    });
    if (g) g.setAttribute('aria-expanded', g.getAttribute('aria-expanded') === 'true' ? 'false' : 'true');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape')
      document.querySelectorAll('.g[aria-expanded="true"]').forEach((x) => x.setAttribute('aria-expanded', 'false'));
  });
}

collega();
mostra();
