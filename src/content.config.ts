import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// ---------- Exercícios (ver docs/03-guia-de-conteudo.md) ----------

const base = {
  titolo: z.string().optional(),
  istruzione: z.string(),
  esempio: z.string().optional(),
};

const multipla = z.object({
  ...base,
  tipo: z.literal('multipla'),
  items: z.array(
    z
      .object({
        domanda: z.string(),
        opzioni: z.array(z.string()).min(2),
        risposta: z.string(),
        spiegazione: z.string().optional(),
      })
      .refine((i) => i.opzioni.includes(i.risposta), {
        message: 'A "risposta" precisa ser uma das "opzioni".',
      }),
  ),
});

const lacuna = z.object({
  ...base,
  tipo: z.literal('lacuna'),
  /** Se presente: cada lacuna vira uma lista de opções (A1). Se ausente: o aluno digita. */
  opzioni: z.array(z.string()).optional(),
  items: z.array(
    z.union([
      z.string().regex(/\{[^}]+\}/, 'Cada frase precisa de pelo menos uma {lacuna}.'),
      z.object({ testo: z.string().regex(/\{[^}]+\}/), spiegazione: z.string().optional() }),
    ]),
  ),
});

const veroFalso = z.object({
  ...base,
  tipo: z.literal('vero-falso'),
  items: z.array(
    z.object({ frase: z.string(), risposta: z.boolean(), spiegazione: z.string().optional() }),
  ),
});

const abbina = z.object({
  ...base,
  tipo: z.literal('abbina'),
  coppie: z.array(z.tuple([z.string(), z.string()])).min(2),
});

const ordina = z.object({
  ...base,
  tipo: z.literal('ordina'),
  items: z.array(
    z.object({
      frase: z.string(),
      alternative: z.array(z.string()).optional(),
      traduzione: z.string().optional(),
    }),
  ),
});

const trova = z.object({
  ...base,
  tipo: z.literal('trova'),
  testo: z.string().regex(/\[[^\]]+\]/, 'Marque as palavras corretas com [colchetes].'),
});

const trasforma = z.object({
  ...base,
  tipo: z.literal('trasforma'),
  items: z.array(
    z.object({
      da: z.string(),
      risposta: z.array(z.string()).min(1),
      spiegazione: z.string().optional(),
    }),
  ),
});

export const esercizioSchema = z.discriminatedUnion('tipo', [
  multipla,
  lacuna,
  veroFalso,
  abbina,
  ordina,
  trova,
  trasforma,
]);

// ---------- Coleções ----------

const unita = defineCollection({
  loader: glob({ pattern: '**/unita.yaml', base: './src/content/corso' }),
  schema: z.object({
    livello: z.enum(['a1', 'a2', 'b1']),
    numero: z.number().int().positive(),
    titolo: z.string(),
    sottotitolo: z.string(),
    stato: z.enum(['bozza', 'revisione', 'pronta']).default('bozza'),
    grammatica: z.array(z.string()),
    obiettivi: z.array(z.string()),
    parole: z.array(z.object({ it: z.string(), pt: z.string() })),
  }),
});

const sezioni = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/corso' }),
  schema: z.object({
    tipo: z.enum(['grammatica', 'esercizi', 'storia', 'italia', 'autovalutazione', 'ripasso']),
    titolo: z.string(),
    sottotitolo: z.string().optional(),
    esercizi: z.array(esercizioSchema).default([]),
    /** Só na autoavaliação: frases "Consigo…". */
    checklist: z.array(z.string()).default([]),
  }),
});

/** Exercícios extras, só para a Palestra (um palestra.yaml por unidade). */
const extra = defineCollection({
  loader: glob({ pattern: '**/palestra.yaml', base: './src/content/corso' }),
  schema: z.object({
    esercizi: z.array(esercizioSchema).min(1),
  }),
});

export const collections = { unita, sezioni, extra };
