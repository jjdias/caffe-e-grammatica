// Player do áudio provisório das histórias: destaca a fala que está tocando e toca uma fala ao clicar nela.
interface Segmento {
  chi: string;
  tipo: string;
  inizio: number;
  fine: number;
}

const box = document.querySelector<HTMLElement>('[data-ascolto]');
if (box) {
  const audio = box.querySelector('audio')!;
  const { segmenti } = JSON.parse(box.dataset.ascolto!) as { segmenti: Segmento[] };
  const prosa = document.querySelector('.prosa')!;
  const righe = [...prosa.querySelectorAll<HTMLElement>(':scope > p, :scope > .battuta')];

  // Só liga fala por fala se o texto e o áudio tiverem o mesmo número de trechos.
  if (righe.length === segmenti.length) {
    let fineSolo: number | null = null;
    let attuale = -1;
    const evidenzia = (i: number) => {
      if (i === attuale) return;
      righe[attuale]?.classList.remove('in-ascolto');
      righe[i]?.classList.add('in-ascolto');
      attuale = i;
    };
    audio.addEventListener('timeupdate', () => {
      const t = audio.currentTime;
      if (fineSolo !== null && t >= fineSolo) {
        audio.pause();
        fineSolo = null;
      }
      evidenzia(segmenti.findIndex((s) => t >= s.inizio - 0.05 && t < s.fine + 0.3));
    });
    audio.addEventListener('ended', () => evidenzia(-1));
    righe.forEach((r, i) => {
      r.classList.add('ascoltabile');
      r.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('.g, a, button')) return; // glossário e links continuam funcionando
        audio.currentTime = segmenti[i].inizio;
        fineSolo = segmenti[i].fine + 0.1;
        audio.play();
      });
    });
  } else {
    box.querySelector('.ascolto-nota')!.textContent = 'Voz gerada por computador, provisória: pode errar a pronúncia e a entonação.';
  }
}
