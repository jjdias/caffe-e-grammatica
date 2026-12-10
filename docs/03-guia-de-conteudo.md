# Guia de conteúdo: como escrever e revisar uma unidade

Este guia é para quem escreve ou revisa o conteúdo. Não é preciso saber programar: basta editar arquivos de texto.

## Onde ficam os arquivos

```
src/content/corso/a1/01-benvenuti-a-milano/
  unita.yaml              ← dados da unidade (título, objetivos, vocabulário)
  1-grammatica.mdx
  2-esercizi.mdx
  3-storia-1.mdx
  4-storia-2.mdx
  5-italia.mdx
  6-autovalutazione.mdx
```

- O **número no início** do nome do arquivo define a ordem das etapas.
- O resto do nome vira o endereço: `3-storia-1.mdx` → `/a1/01-benvenuti-a-milano/storia-1/`.

## `unita.yaml`

```yaml
livello: a1
numero: 1
titolo: Benvenuti a Milano!
sottotitolo: Frase curta que resume a unidade.
stato: bozza            # bozza (rascunho) | revisione (em revisão) | pronta (revisada)
grammatica: [Alfabeto e pronúncia, Verbo essere]
obiettivi:
  - Cumprimentar e se despedir
parole:
  - { it: ciao, pt: oi / tchau }
```

Enquanto `stato` não for `pronta`, o site mostra o aviso "Rascunho".

## Arquivos das etapas (`.mdx`)

Cada arquivo tem duas partes:

1. **Cabeçalho** entre linhas `---`: tipo, título e exercícios.
2. **Texto** em Markdown.

```mdx
---
tipo: storia            # grammatica | esercizi | storia | italia | autovalutazione | ripasso
titolo: Arrivo a Milano Centrale
sottotitolo: (opcional)
esercizi: [...]          # opcional, veja abaixo
---

Texto da história…
```

### Recursos especiais no texto

| O que | Como escrever |
|---|---|
| Palavra do glossário (tradução ao tocar) | `<G pt="plataforma">binario</G>` |
| Fala de diálogo | `<Battuta chi="Chiara">Ciao, cara!</Battuta>` |
| Quadro Português × Italiano | `<Box tipo="pt-it">…</Box>` |
| Quadro de falsos amigos | `<Box tipo="falsi-amici">…</Box>` |
| Pausa caffè ☕ | `<Box tipo="caffe">…</Box>` |
| Lo sapevi? 💡 | `<Box tipo="sapevi">…</Box>` |
| Observe (descoberta da regra) | `<Box tipo="osserva" titolo="Primeiro observe">…</Box>` |
| Nota com título livre | `<Box tipo="nota" titolo="Atenção!">…</Box>` |

Dentro de um `<Box>`, deixe uma linha em branco depois da abertura e antes do fechamento. Assim listas e negrito funcionam.

> ⚠️ No texto, **não use chaves `{ }` nem o sinal `<` soltos**: eles têm significado especial no formato MDX.

## Exercícios

Todos têm `tipo`, `istruzione` e, opcionalmente, `titolo` e `esempio`. Itens podem ter `spiegazione`, uma explicação que aparece quando o aluno erra.

**Dica de YAML:** se um texto tiver `: ` (dois-pontos seguido de espaço) ou começar com aspas, coloque o texto inteiro entre aspas simples `'…'`. Em listas `[a, b]`, coloque entre aspas `"…"` qualquer opção que tenha vírgula.

### `multipla`: múltipla escolha

```yaml
- tipo: multipla
  istruzione: Qual pronome substitui as palavras?
  items:
    - domanda: Júlio e Heloise
      opzioni: [voi, noi, loro]
      risposta: loro          # precisa ser igual a uma das opções
      spiegazione: (opcional)
```

### `vero-falso`

```yaml
- tipo: vero-falso
  istruzione: Vero o falso?
  items:
    - frase: Chiara è brasiliana.
      risposta: false
```

### `lacuna`: completar lacunas

Coloque a resposta entre chaves. Se houver mais de uma resposta aceita, separe com `|`. Com `opzioni`, cada lacuna vira uma lista para escolher; sem `opzioni`, o aluno digita.

```yaml
- tipo: lacuna
  istruzione: Complete com o verbo essere.
  opzioni: [sono, sei, è]        # opcional
  items:
    - Io {sono} di {Rio|Rio de Janeiro}.
    - testo: Lei {è} di Milano?   # forma longa, para ter explicação
      spiegazione: …
```

### `abbina`: associar

```yaml
- tipo: abbina
  istruzione: Associe.
  coppie:
    - [Buongiorno!, Bom dia!]
    - [Grazie!, Obrigado!]
```

### `ordina`: montar a frase

As palavras são separadas pelos espaços e embaralhadas. A pontuação não conta na correção.

```yaml
- tipo: ordina
  istruzione: Monte a frase.
  items:
    - frase: Piacere, sono Júlio.
      traduzione: Muito prazer, sou o Júlio.   # opcional
      alternative: ["Sono Júlio, piacere."]    # opcional: outras ordens aceitas
```

### `trova`: encontrar no texto

Marque as palavras certas com colchetes.

```yaml
- tipo: trova
  istruzione: Toque nas formas do verbo essere.
  testo: Io [sono] Heloise e lui [è] Júlio.
```

### `trasforma`: reescrever

```yaml
- tipo: trasforma
  istruzione: Passe para o plural.
  esempio: Io sono stanco. → Noi siamo stanchi.
  items:
    - da: Io sono a Milano.
      risposta: [Noi siamo a Milano., Siamo a Milano.]
```

### Como a correção funciona

- Ignora maiúsculas, espaços extras e a pontuação no começo e no fim.
- Apóstrofos `'` e `’` contam como iguais.
- Quando a única diferença é o acento (`e` × `è`), o aluno vê "Quase! Atenção aos acentos.", mas conta como erro.

### A Palestra (treino livre)

Os exercícios das etapas **Esercizi**, **Autovalutazione** e **Facciamo il punto** também entram na [Palestra](https://jjdias.github.io/caffe-e-grammatica/palestra/), onde cada item aparece **sozinho**, sorteado, fora da unidade. Por isso:

- cada item precisa fazer sentido sem o resto do exercício (a `istruzione`, o `titolo` e o `esempio` aparecem junto);
- exercícios de compreensão de um texto ficam de fora automaticamente se o `titolo` tiver "capito" (*Hai capito?*), e também todo `vero-falso` das revisões;
- os exercícios das etapas **Storia** e **L'Italia e gli italiani** não entram, porque dependem do texto lido;
- `abbina` entra em grupos de até 4 pares;
- se você mudar a ordem dos exercícios ou dos itens, a lista de erros salva no navegador dos alunos pode perder alguns itens. Não é grave, mas evite reordenar sem motivo.

#### Exercícios extras (`palestra.yaml`)

Cada unidade tem também um arquivo `palestra.yaml`, ao lado de `unita.yaml`, com cerca de 20 itens que **só aparecem na Palestra**. Eles servem para o aluno que treina muito não decorar as perguntas. O formato é o mesmo dos exercícios no frontmatter (os 7 tipos, mesmos campos), dentro de uma lista `esercizi:`:

```yaml
# Exercícios extras, só para a Palestra (rascunho).
esercizi:
  - tipo: multipla
    titolo: Già, appena, ancora
    istruzione: Escolha a palavra certa.
    items:
      - domanda: Non ho ___ trovato lavoro.
        opzioni: [ancora, già, appena]
        risposta: ancora
```

- **Estado: rascunho.** Foram escritos pelo Claude e ainda precisam de revisão humana, como o resto do curso. Ao revisar uma unidade, revise também o `palestra.yaml` dela e apague a palavra "(rascunho)" do comentário do topo.
- Instruções em português no A1 e no A2, em italiano no B1 (como nas unidades).
- Respeite a progressão: só a gramática e o vocabulário da unidade e das anteriores.
- **Cuidado com o YAML:** valores com `: ` ou que começam com `{` vão entre aspas; numa lista `[...]`, cada resposta que tem vírgula vai entre aspas (`risposta: ["Sì, l'ho chiamato."]`), senão vira duas respostas.

#### Simulado B1

O conteúdo dos [Simulados B1](https://jjdias.github.io/caffe-e-grammatica/simulado-b1/) fica em `src/data/simulado-b1.ts`, um bloco por simulado (`LETTURA_1`, `SCRITTURA_1`, `ORALE_1`…, reunidos na lista `SIMULADI`). Para criar um novo simulado, acrescente um item a `SIMULADI` com um `numero` e uma chave `memoria` novos: a página `/simulado-b1/N/` é criada sozinha. Cada simulado tem os textos e as perguntas da leitura (mesmo formato dos exercícios), as duas tarefas de escrita (enunciado, limite de palavras, lista de verificação e modelo) e os cartões do oral. Também é rascunho: revise os textos, as respostas, os modelos e, com atenção, as respostas de educação cívica.

## Revisões ("Facciamo il punto")

As revisões ficam como a última etapa da unidade que fecha o bloco (unidades 4, 9 e 14), com `tipo: ripasso`. Por exemplo: `04-una-giornata-a-milano/7-ripasso.mdx`.

## Fatos a conferir

Nos textos, os trechos com dados que precisam de checagem têm um comentário invisível no site:

```mdx
{/* REVISAR: conferir números e datas da imigração italiana para o Brasil. */}
```

Para listar todos: `grep -rn "REVISAR" src/content`.

## Regras de escrita (resumo do design pedagógico)

- Use **só a gramática já vista**, com foco na gramática da unidade. Palavras novas vão no glossário com `<G>`.
- Histórias no A1 têm entre 80 e 200 palavras; o texto de cultura, entre 150 e 250.
- Cada unidade tem pelo menos uma **Pausa caffè** e uma cena ligada a café ou ao bar do Davide.
- Dados factuais (leis, números, datas) devem ser conferidos e citados na revisão.

## Testar localmente (para quem programa)

```bash
npm install
npm run dev     # abre em http://localhost:4321
npm test        # testes da correção automática
npm run build   # valida todo o conteúdo e gera o site em dist/
```

O `build` **falha** se um exercício estiver mal formatado (por exemplo, `risposta` que não está entre as `opzioni`), e a mensagem de erro indica o arquivo e a linha.
