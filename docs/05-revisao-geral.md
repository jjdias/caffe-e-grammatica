# Revisão geral A1 · A2 · B1 (dezembro de 2026)

Passada de revisão feita depois de terminar o B1, sobre as 42 unidades e as 9 revisões ("Facciamo il punto") dos três níveis, mais a página **Prova B1**. Tudo continua com `stato: bozza`: esta revisão é automática e de leitura, não substitui os revisores humanos.

## O que foi verificado

1. **Exercícios (script de auditoria):** respostas fora das opções, opções duplicadas ou vazias, respostas de `trasforma` cortadas, pares repetidos em `abbina`, itens falsos sem explicação em `vero-falso`, lacunas malformadas, exercícios `trova` sem alvo.
2. **Teste de ponta a ponta no navegador:** o teste responde a todos os exercícios dos três níveis (com as respostas certas) e confere que todos ficam "certos", sem erros no console.
3. **Vocabulário:** cada palavra da lista `parole` da unidade precisa aparecer em contexto nos textos da própria unidade.
4. **Ortografia italiana:** *perchè, pò, qual'è, un'altro, fà, stà, nè*, palavras duplicadas, espaço antes de pontuação.
5. **Erros típicos nos textos-modelo:** *se* + condicional, artigo com parentes no singular (*la mia moglie*), *in* + cidade, *credo che* + indicativo. Todos os casos encontrados estão em exemplos marcados como erro (❌), como deve ser.
6. **Continuidade da história:** nomes (Matteo × Tommaso, Bassi × Galbiati), origem dos personagens (Heloise de Belo Horizonte, família do Júlio de Varginha), idades, linha do tempo de Rinaldi e do pai, datas do casamento.
7. **HTML gerado:** marcas REVISAR, `**` ou chaves `{}` vazando para a página; links internos quebrados.

## Problemas encontrados e corrigidos

### Bug: respostas cortadas na vírgula (A2)

Em 21 exercícios `trasforma` do A2, a resposta estava escrita como lista YAML sem aspas: `risposta: [Sì, te lo spiego.]`. O YAML lê isso como **duas** respostas, "Sì" e "te lo spiego.". Na prática, o site aceitava só "Sì" e mostrava "Sì" como solução, e recusava a frase completa.

- Unidades afetadas: A2 U2, U4 (revisão), U9, U10, U14 (revisão).
- Correção: respostas entre aspas (`["Sì, te lo spiego."]`).
- Também corrigida uma pergunta de múltipla escolha da A2 U6 (história 2) em que a opção "Sì, ma solo per tre giorni" virava duas opções ("Sì" duas vezes).

### Vocabulário que não aparecia na unidade

Cerca de 40 palavras das listas de vocabulário (A1: 3, A2: 13, B1: 24) não apareciam em nenhum texto da unidade. Todas foram inseridas em frases naturais das histórias, sem mudar o enredo. Exemplos:

- A1 U1 *la stazione*, A1 U10 *il sacchetto*;
- A2 U2 *il datore di lavoro*, *il turno*; A2 U13 *il casellario giudiziale*;
- B1 U3 *il fidanzamento*, *la cerimonia*, *temere*, *è ora che…*; B1 U8 *il pettegolezzo*, *spettegolare*; B1 U13 *l'ansia*, *il colloquio*, *il tempo a disposizione*; B1 U14 *il sindaco*, *il traguardo*.

### Coerência

- **A2 U2:** no dia da entrevista, Júlio pagava o café "con soldi guadagnati in Italia", mas ainda não tinha recebido nada. Trocado por "non si sente un disoccupato".
- **B1 U13 (o exame):** os limites de palavras da prova escrita da história (50–80 e 80–100) não correspondiam a nenhum exame real. Agora seguem a CELI B1 Cittadinanza (mail formal de 40–50 palavras; mensagem informal de 80–90), e a mail do Júlio foi encurtada para 50 palavras. O simulado da U11 também passou para "da 80 a 90 parole".

### Correções anteriores, da mesma passada (já publicadas com o fim do B1)

- 32 traduções do vocabulário (A1, A2, B1) cortadas na primeira vírgula: agora entre aspas.
- 8 espaços que sumiam antes de links/negrito nas páginas *Como estudar*, *Sobre* e *Colabore*.
- O padeiro do A2 (Matteo → **Tommaso**), para não confundir com o irmão da Chiara.

## Falsos positivos aceitos

- **Múltipla escolha com 2 opções** (≈80 perguntas): são escolhas binárias de propósito (indicativo × congiuntivo, *buono* × *bene*, *migliore* × *meglio*, etc.).
- **A1 U4:** opções que diferem só na sílaba tônica (*PAR-la-no* × *par-LA-no*) são o próprio exercício.
- **A1 U9:** respostas como "il primo maggio" e "ventuno" começam com minúscula porque são números e datas por extenso.
- **Progressão do A1:** `scripts/progressione.py` continua apontando "Hai capito?" (título fixo das perguntas de compreensão) e frases como "è nato" nas unidades 9–12. Já tinham sido aceitos na revisão do A1 (docs/04).

## Para os revisores humanos

Há **82 marcas REVISAR** (A1: 22, A2: 23, B1: 37). Prioridades:

1. **Regras legais e de prova (mudam com frequência):** requisitos da cidadania por casamento (A2 U13, B1 U14), certificações e formato das provas (B1 U3, U11, U13, página *Prova B1*), fórmula do juramento (B1 U14), SPID/CIE/PEC (B1 U12).
2. **Negócio e burocracia:** tipos de sociedade, partita IVA, SCIA, empréstimo bancário, autorização de letreiro em Milão (B1 U4, U5, U11, U12), condomínio e assembleia (B1 U8).
3. **História e cultura:** emigração vêneta (B1 U5), Trieste e o porto franco (B1 U9), Pinocchio, Calvino e Colapesce (B1 U10), Costituzione (B1 U14), smorfia e loterias (B1 U6), superstições e casamento (B1 U7).
4. **Continuidade inventada:** vila fictícia de Colbello (Treviso); o pai de Rinaldi (Nicola, Bari 1958, Pirelli 1960, torrefação em 1972); Rinaldi viúvo; casamento do Matteo na Sardenha.
5. **Novas frases desta revisão:** conferir se soam naturais, sobretudo *«il casellario giudiziale italiano lo controlla direttamente il Ministero»* (A2 U13) e *«una funzionaria: oggi rappresenta il sindaco»* (B1 U14).

## Como repetir esta revisão

- `npm test` e `npm run build`.
- O teste de ponta a ponta e os scripts de auditoria ficaram fora do repositório. Se forem úteis, vale guardá-los em `scripts/` numa próxima etapa.
