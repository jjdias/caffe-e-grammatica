# Plano Técnico e de Desenvolvimento

## Stack

| Item | Escolha | Por quê |
|---|---|---|
| Framework | **Astro** | Gera um site estático e rápido. O conteúdo fica em Markdown/MDX e só os exercícios usam JavaScript. |
| Conteúdo | MDX (texto) + YAML (exercícios) | Revisores podem editar o texto sem mexer em código. |
| Exercícios | Componentes interativos leves (Preact ou JS puro) | Um componente por tipo de exercício, todos alimentados por dados. |
| Progresso | `localStorage` | Funciona sem login e sem servidor. |
| Hospedagem | **GitHub Pages** (alternativa: Cloudflare Pages) | Grátis, com HTTPS e deploy automático a cada push na `main`, tudo dentro do GitHub. |
| Código | Repositório no GitHub | Versionamento; revisores podem sugerir correções por Pull Request. |
| Estatísticas | Cloudflare Web Analytics (opcional, depois) | Grátis, sem cookies e sem banner de consentimento. |
| Domínio | Endereço grátis `jjdias.github.io/caffe-e-grammatica`, ou domínio próprio (~R$ 40/ano para `.com.br`) | Opcional. |

**Custo total: R$ 0** (sem domínio próprio).

## Estrutura de conteúdo (rascunho)

```
src/content/corso/a1/01-benvenuti-a-milano/
  unita.yaml              # título, objetivos, vocabulário-chave
  1-grammatica.mdx
  2-esercizi.mdx          # exercícios ficam no cabeçalho de cada arquivo
  3-storia-1.mdx
  4-storia-2.mdx
  5-italia.mdx
  6-autovalutazione.mdx
```

Exemplo de exercício (detalhes em `03-guia-de-conteudo.md`):

```yaml
- tipo: lacuna
  istruzione: "Complete com a forma correta de essere."
  items:
    - Júlio {è} brasiliano.
    - Noi {siamo} a Milano.
```

## Passo a passo

| Fase | Entregas | Status |
|---|---|---|
| 0. Alinhamento | Público, personagens, cidade, stack | ✅ Feito |
| 1. Design pedagógico | `01-design-pedagogico.md` | ✅ Aprovado |
| 2. Protótipo técnico | Projeto Astro, layout mobile-first, 7 tipos de exercício, progresso no navegador, deploy de teste | ✅ Feito |
| 3. Unidade piloto | Unità 1 completa, revisada e testada com 2 ou 3 alunos | 📝 Rascunho pronto |
| 4. Produção do A1 | Unidades 2 a 14 em lotes (2–4 / 5–9 / 10–14) e as revisões | 📝 Unidades 1–14 e as 3 revisões em rascunho (aguardando revisão) |
| 5. Lançamento | Domínio (opcional), SEO, página "Como estudar", página "Sobre / Como colaborar" | ✅ Páginas, SEO, 404 e formulários de issue (domínio próprio: pendente) |
| 6. A2 → B1 | Mesmo modelo e mesmos personagens; áudio entra aqui ou antes | A2 completo em rascunho (14 unidades + 3 revisões). B1 completo em rascunho (14 unidades + 3 revisões) e página "Prova B1". Revisão geral dos três níveis em docs/05-revisao-geral.md |
| 7. Palestra (treino livre) | Fase 1: perguntas sorteadas por nível e unidade, correção na hora, erros que voltam, lista de erros no navegador. Fase 2: repetição espaçada e estatística por unidade. Fase 3: exercícios extras e simulado B1 | ✅ Fases 1 e 2 publicadas em `/palestra/` (repetição espaçada com caixas: 0, 1, 3, 7, 16, 35 dias; lógica em `src/lib/ripetizione.ts`, testada em `tests/ripetizione.test.ts`). Fase 3: exercícios extras em `palestra.yaml` em cada unidade (coleção `extra` em `src/content.config.ts`, lidos por `src/lib/palestra.ts`) e simulados B1 em `/simulado-b1/` (página inicial) e `/simulado-b1/N/` (um por simulado, conteúdo em `src/data/simulado-b1.ts`) |
