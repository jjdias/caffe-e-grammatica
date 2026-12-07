# Revisão pedagógica do A1 (primeira passada)

Revisão feita sobre as 14 unidades e as 3 revisões ("Facciamo il punto") do A1, antes de entregar o material aos testers e revisores humanos.

## O que foi verificado

1. **Progressão gramatical:** nenhum exercício deve exigir uma estrutura ainda não ensinada. O script `scripts/progressione.py` lista os usos de passato prossimo, modais, reflexivos, *piacere*, possessivos e verbos irregulares antes da unidade em que entram.
2. **Coerência da história:** nomes, idades, profissões, endereços, linha do tempo do ano em Milano.
3. **Exercícios:** respostas ambíguas, lacunas mal formatadas, distratores que na verdade estão certos.
4. **Italiano dos textos:** leitura das histórias das unidades 1 a 14.

## Progressão gramatical

| Unidade | Tema gramatical |
|---|---|
| 1 | essere, pronomes, alfabeto |
| 2 | avere, nacionalidades, adjetivos |
| 3 | artigos e plural |
| 4 | presente -are, negação, perguntas |
| 5 | presente -ere / -ire / -isc |
| 6 | verbos irregulares, preposições simples |
| 7 | preposições articuladas, c'è / ci sono |
| 8 | possessivos |
| 9 | números, horas, datas |
| 10 | partitivo, quantidades, vorrei, piacere |
| 11 | reflexivos, frequência |
| 12 | potere, volere, dovere, sapere |
| 13 | passato prossimo regular |
| 14 | particípios irregulares |

Resultado: nos exercícios, as estruturas aparecem depois de ensinadas. Nas histórias, os usos antecipados são **expressões prontas** (*mi chiamo, mio marito, Può ripetere?, Come stai?, sono nato*), quase sempre com glossário. Isso é intencional: o aluno reconhece o bloco antes de estudar a regra.

## Correções feitas

| Onde | Problema | Correção |
|---|---|---|
| U1 gramática | Os títulos em italiano dos exercícios (*Hai capito?*, *Vero o falso?*) nunca eram explicados | Quadro "As palavras dos exercícios" |
| U1 história 2 / U7 história 1 | Não ficava claro onde o casal morava antes de alugar o bilocale | Eles são hóspedes da Chiara até a U7 |
| U2 história 2 | Consulta "no Comune" na U2 e de novo na U9, como se fosse a primeira vez | A consulta da U2 passa a ser na **Questura**, para a *carta di soggiorno* |
| U7 história 2 | *La camera è sopra il cortile* (= "em cima do pátio") | *dà sul cortile* (dá para o pátio) |
| U9 gramática | *sono nato* aparece antes do passato prossimo | Explicado como expressão pronta |
| U9 exercícios | Lacuna `{all'} una` gerava "all' una" | `{all'}una` |
| U10 e U11 | *vuole* (volere, U12) em perguntas de exercício | *chiede*, *desidera* |
| U14 | "Davide è rimasto a Milano", mas na história o Davide vai para Napoli | Exemplos trocados (Ferrario, Pina) |

## Linha do tempo da história

- **Setembro:** chegada a Milano (U1), escola (U2), bar do Davide (U3).
- **Outono:** rotina, escola, metrô, Bergamo (U4–U6); casa nova no prédio da Chiara (U7); almoço em Monza (U8).
- **Dezembro:** anagrafe (U9, segunda 14/12); diário da Heloise, 15/12 ("tre mesi").
- **Março:** aniversário do Júlio (23/03, 36 anos), feira (U10, "sei mesi").
- **Primavera:** rotina e academia (U11), aperitivo (U12), Lago di Como (U13).
- **Agosto:** Ferragosto e Liguria (U14). **1º de setembro:** resultado do exame A1; carta para a professora em 2/09 ("un anno fa").

## Pontos em aberto para os revisores humanos

- Todos os fatos marcados com `REVISAR` (`grep -rn REVISAR src/content`).
- Testar com alunos reais se a quantidade de texto por história está adequada para o A1 (as histórias das unidades 12–14 são mais longas).
- Decidir se *bevuto* fica como regular (U13) ou só como irregular (U14): hoje aparece nos dois.
- Gravar o áudio das histórias (backlog), principalmente para as unidades 1–4.
