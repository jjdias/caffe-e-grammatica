# Plano Técnico e de Desenvolvimento

## Stack

| Item | Escolha | Por quê |
|---|---|---|
| Framework | **Astro** | Gera um site estático e rápido. O conteúdo fica em Markdown/MDX e só os exercícios usam JavaScript. |
| Conteúdo | MDX (texto) + YAML (exercícios) | Revisores podem editar o texto sem mexer em código. |
| Exercícios | Componentes interativos leves (Preact ou JS puro) | Um componente por tipo de exercício, todos alimentados por dados. |
| Progresso | `localStorage` | Funciona sem login e sem servidor. |
| Hospedagem | **Cloudflare Pages** (alternativa: GitHub Pages) | Grátis, com banda ilimitada, HTTPS e deploy automático a cada push. |
| Código | Repositório no GitHub | Versionamento; revisores podem sugerir correções por Pull Request. |
| Estatísticas | Cloudflare Web Analytics | Grátis, sem cookies e sem banner de consentimento. |
| Domínio | Endereço grátis `caffe-e-grammatica.pages.dev`, ou domínio próprio (~R$ 40/ano para `.com.br`) | Opcional. |

**Custo total: R$ 0** (sem domínio próprio).

## Estrutura de conteúdo (rascunho)

```
src/content/
  a1/
    01-benvenuti-a-milano/
      index.mdx          # apertura + metadados
      grammatica.mdx
      esercizi.yaml
      storia-1.mdx
      storia-1.esercizi.yaml
      storia-2.mdx
      storia-2.esercizi.yaml
      italia.mdx
      autovalutazione.yaml
  personaggi.yaml
  glossario/a1.yaml
```

Exemplo de exercício:

```yaml
- tipo: lacuna
  istruzione: "Complete com a forma correta de essere."
  items:
    - testo: "Júlio ___ brasiliano."
      risposta: ["è"]
    - testo: "Noi ___ a Milano."
      risposta: ["siamo"]
```

## Passo a passo

| Fase | Entregas | Status |
|---|---|---|
| 0. Alinhamento | Público, personagens, cidade, stack | ✅ Feito |
| 1. Design pedagógico | `01-design-pedagogico.md` | 📝 Para aprovação |
| 2. Protótipo técnico | Projeto Astro, layout mobile-first, 7 tipos de exercício, progresso no navegador, deploy de teste | ⏭ Próximo |
| 3. Unidade piloto | Unità 1 completa, revisada e testada com 2 ou 3 alunos | |
| 4. Produção do A1 | Unidades 2 a 14 em lotes (2–4 / 5–9 / 10–14) e as revisões | |
| 5. Lançamento | Domínio (opcional), SEO, página "Como estudar", página "Sobre / Como colaborar" | |
| 6. A2 → B1 | Mesmo modelo e mesmos personagens; áudio entra aqui ou antes | |
