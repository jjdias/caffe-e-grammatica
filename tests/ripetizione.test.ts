import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  aggiornaScheda,
  daRipassare,
  giorno,
  ordinaPerRipasso,
  statistichePerUnita,
  INTERVALLI,
  CAIXA_MAX,
  type Scheda,
} from '../src/lib/ripetizione.ts';

const OGGI = 20_000;
const senzaMescolare = <X,>(xs: X[]) => [...xs];

test('nova e certa: vai para a caixa 2 e volta em 3 dias', () => {
  const s = aggiornaScheda(undefined, true, OGGI);
  assert.deepEqual(s, { b: 2, d: OGGI + INTERVALLI[2], t: 1, g: 1 });
});

test('nova e errada: caixa 0, para revisar hoje', () => {
  const s = aggiornaScheda(undefined, false, OGGI);
  assert.deepEqual(s, { b: 0, d: OGGI, t: 1, g: 0 });
  assert.ok(daRipassare(s, OGGI));
});

test('certa no dia da revisão: sobe uma caixa', () => {
  const s = aggiornaScheda({ b: 2, d: OGGI, t: 3, g: 2 }, true, OGGI);
  assert.equal(s.b, 3);
  assert.equal(s.d, OGGI + INTERVALLI[3]);
  assert.equal(s.t, 4);
  assert.equal(s.g, 3);
});

test('certa antes da hora: conta, mas não sobe de caixa', () => {
  const prima: Scheda = { b: 2, d: OGGI + 2, t: 1, g: 1 };
  const s = aggiornaScheda(prima, true, OGGI);
  assert.equal(s.b, 2);
  assert.equal(s.d, OGGI + 2);
  assert.equal(s.t, 2);
});

test('errada em qualquer caixa: volta para a 0', () => {
  const s = aggiornaScheda({ b: 4, d: OGGI + 10, t: 5, g: 5 }, false, OGGI);
  assert.equal(s.b, 0);
  assert.equal(s.d, OGGI);
});

test('a caixa não passa do máximo', () => {
  const s = aggiornaScheda({ b: CAIXA_MAX, d: OGGI, t: 9, g: 9 }, true, OGGI);
  assert.equal(s.b, CAIXA_MAX);
  assert.equal(s.d, OGGI + INTERVALLI[CAIXA_MAX]);
});

test('ordem da rodada: atrasadas, depois novas, depois futuras', () => {
  const qs = ['nova1', 'futura', 'atrasada', 'hoje', 'nova2'].map((id) => ({ id }));
  const schede: Record<string, Scheda> = {
    futura: { b: 3, d: OGGI + 5, t: 1, g: 1 },
    atrasada: { b: 1, d: OGGI - 3, t: 1, g: 1 },
    hoje: { b: 0, d: OGGI, t: 1, g: 0 },
  };
  const ordine = ordinaPerRipasso(qs, schede, OGGI, senzaMescolare).map((q) => q.id);
  assert.deepEqual(ordine, ['atrasada', 'hoje', 'nova1', 'nova2', 'futura']);
});

test('estatísticas por unidade', () => {
  const schede: Record<string, Scheda> = {
    'a2/10-te-lo-spiego-io/esercizi/0/1': { b: 3, d: OGGI + 7, t: 2, g: 2 },
    'a2/10-te-lo-spiego-io/esercizi/0/2': { b: 0, d: OGGI, t: 2, g: 1 },
    'a2/02-cerco-lavoro/ripasso/1/0': { b: 2, d: OGGI + 3, t: 1, g: 1 },
    'b1/10-cera-una-volta/esercizi/0/0': { b: 0, d: OGGI, t: 1, g: 0 },
  };
  const st = statistichePerUnita(schede, 'a2', OGGI);
  assert.deepEqual(st.get(10), { viste: 2, tentativi: 4, giuste: 3, dominate: 1, daRipassare: 1 });
  assert.deepEqual(st.get(2), { viste: 1, tentativi: 1, giuste: 1, dominate: 0, daRipassare: 0 });
  assert.equal(st.has(1), false);
});

test('giorno: mesmo dia local para horários diferentes', () => {
  const manha = new Date(2026, 11, 10, 0, 5);
  const noite = new Date(2026, 11, 10, 23, 55);
  assert.equal(giorno(manha), giorno(noite));
  assert.equal(giorno(new Date(2026, 11, 11, 0, 5)) - giorno(manha), 1);
});
