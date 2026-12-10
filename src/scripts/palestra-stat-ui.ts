// Mostra, nas páginas de nível e de unidade, o resumo da Palestra para cada unidade
// (elementos com data-pal-livello, data-pal-unita e data-pal-totale).
import { statistiche } from './palestra-memoria';

const perLivello = new Map<string, ReturnType<typeof statistiche>>();

document.querySelectorAll<HTMLElement>('[data-pal-unita]').forEach((el) => {
  const l = el.dataset.palLivello!;
  if (!perLivello.has(l)) perLivello.set(l, statistiche(l));
  const s = perLivello.get(l)!.get(Number(el.dataset.palUnita));
  if (!s) return;
  const perc = s.tentativi ? Math.round((s.giuste / s.tentativi) * 100) : 0;
  el.textContent = `🏋️ Palestra: ${s.viste} de ${el.dataset.palTotale} perguntas vistas · ${perc}% de acertos${
    s.daRipassare ? ` · ${s.daRipassare} para revisar hoje` : ''
  }`;
  el.hidden = false;
});
