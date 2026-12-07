import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizza,
  verifica,
  parseLacuna,
  parseTrova,
  tokenizzaOrdina,
} from '../src/lib/risposte.ts';

test('normalizza: maiúsculas, espaços, pontuação nas bordas e apóstrofos', () => {
  assert.equal(normalizza('  Sono  '), 'sono');
  assert.equal(normalizza('Sono.'), 'sono');
  assert.equal(normalizza('l’amica'), "l'amica");
  assert.equal(normalizza("l' amica"), "l'amica");
  assert.equal(normalizza('Di dove sei?'), 'di dove sei');
});

test('verifica: certo, erro de acento e errado', () => {
  assert.equal(verifica('è', ['è']), 'giusto');
  assert.equal(verifica('È', ['è']), 'giusto');
  assert.equal(verifica('e', ['è']), 'accento');
  assert.equal(verifica('sei', ['è']), 'sbagliato');
  assert.equal(verifica('', ['è']), 'sbagliato');
  assert.equal(verifica("Di dov'è", ['Di dove è', "Di dov'è"]), 'giusto');
});

test('verifica frase ignora toda a pontuação', () => {
  assert.equal(verifica('Piacere sono Júlio', ['Piacere, sono Júlio.'], true), 'giusto');
  assert.equal(verifica('sono Júlio piacere', ['Piacere, sono Júlio.'], true), 'sbagliato');
});

test('parseLacuna: lacunas com alternativas', () => {
  assert.deepEqual(parseLacuna('Io {sono} di {Rio|Rio de Janeiro}.'), [
    { tipo: 'testo', valore: 'Io ' },
    { tipo: 'buco', risposte: ['sono'] },
    { tipo: 'testo', valore: ' di ' },
    { tipo: 'buco', risposte: ['Rio', 'Rio de Janeiro'] },
    { tipo: 'testo', valore: '.' },
  ]);
  assert.deepEqual(parseLacuna('{Sono} io.')[0], { tipo: 'buco', risposte: ['Sono'] });
});

test('parseTrova: palavras clicáveis e alvos', () => {
  const t = parseTrova('Ciao! Io [sono] Heloise.');
  assert.deepEqual(
    t.filter((x) => x.cliccabile).map((x) => [x.testo, x.target]),
    [['Ciao', false], ['Io', false], ['sono', true], ['Heloise', false]],
  );
  assert.equal(t.map((x) => x.testo).join(''), 'Ciao! Io sono Heloise.');
  assert.equal(parseTrova("dov'è")[0].testo, "dov'è");
});

test('tokenizzaOrdina', () => {
  assert.deepEqual(tokenizzaOrdina(' Piacere, sono  Júlio. '), ['Piacere,', 'sono', 'Júlio.']);
});
