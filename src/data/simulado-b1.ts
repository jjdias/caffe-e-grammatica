// Conteúdo do Simulado B1 (página /simulado-b1/). Rascunho: textos e tarefas originais,
// inspirados no formato das provas B1 Cittadinanza (CILS, CELI), sem copiar provas reais.
// REVISAR: textos, respostas, modelos e as perguntas de educação cívica.
import type { z } from 'astro/zod';
import type { esercizioSchema } from '../content.config';

type Es = z.infer<typeof esercizioSchema>;

export interface TestoLettura {
  id: string;
  titolo: string;
  istruzione: string;
  /** HTML confiável, escrito aqui. */
  html: string;
  esercizi: Es[];
}

export interface CompitoScritto {
  id: string;
  titolo: string;
  consegna: string;
  min: number;
  max: number;
  checklist: string[];
  modello: string;
}

export interface SchedaOrale {
  id: string;
  titolo: string;
  consegna: string;
  domande?: string[];
  prep: number; // segundos
  parla: number; // segundos
  frasi: string[];
  /** Para o role play: o que diz o examinador. */
  esaminatore?: string[];
  /** Perguntas com resposta (educação cívica). */
  risposte?: [string, string][];
}

export const LETTURA_MINUTI = 40;
export const SCRITTURA_MINUTI = 40;

export const LETTURA: TestoLettura[] = [
  {
    id: 'avvisi',
    titolo: 'Prova 1 · Quattro avvisi',
    istruzione: 'Leggi i quattro avvisi (A, B, C, D) e rispondi alle domande.',
    html: `
<div class="sim-avvisi">
  <div class="sim-avviso"><span class="sim-lettera">A</span>
    <p><strong>Comune · Ufficio Anagrafe</strong></p>
    <p>Dal 1° marzo gli sportelli ricevono il pubblico <strong>solo su appuntamento</strong>. Si prenota sul sito del Comune o per telefono, dal lunedì al venerdì, dalle 9 alle 13. Per la carta d'identità elettronica bisogna portare una fototessera recente e il vecchio documento.</p>
  </div>
  <div class="sim-avviso"><span class="sim-lettera">B</span>
    <p><strong>Condominio di via Sarpi 12</strong></p>
    <p>Si avvisano i signori condòmini che <strong>martedì 14, dalle 8 alle 12</strong>, mancherà l'acqua per lavori alle tubature. Si prega di tenere chiusi i rubinetti. Ci scusiamo per il disagio.<br />L'amministratore</p>
  </div>
  <div class="sim-avviso"><span class="sim-lettera">C</span>
    <p><strong>Biblioteca di quartiere</strong></p>
    <p>Corso <strong>gratuito</strong> di conversazione italiana per stranieri, ogni giovedì dalle 18 alle 19.30. Iscrizioni al banco prestiti entro il 20 settembre. Posti limitati: massimo 15 partecipanti.</p>
  </div>
  <div class="sim-avviso"><span class="sim-lettera">D</span>
    <p><strong>Palestra Forma</strong></p>
    <p>Promozione d'autunno: chi si iscrive entro il 31 ottobre <strong>non paga la quota d'iscrizione</strong>. Novità: lezioni di yoga anche la domenica mattina. Informazioni alla reception.</p>
  </div>
</div>`,
    esercizi: [
      {
        tipo: 'multipla',
        titolo: 'Quale avviso?',
        istruzione: 'Per ogni frase, scegli l\'avviso giusto: A, B, C o D.',
        items: [
          { domanda: 'Prima di andare bisogna prenotare.', opzioni: ['A', 'B', 'C', 'D'], risposta: 'A' },
          { domanda: 'Per qualche ora non si potrà usare l\'acqua.', opzioni: ['A', 'B', 'C', 'D'], risposta: 'B' },
          { domanda: 'Si può fare sport anche nel fine settimana.', opzioni: ['A', 'B', 'C', 'D'], risposta: 'D' },
          { domanda: 'È un\'attività che non costa niente.', opzioni: ['A', 'B', 'C', 'D'], risposta: 'C' },
          { domanda: 'Bisogna portare una foto.', opzioni: ['A', 'B', 'C', 'D'], risposta: 'A' },
          { domanda: 'Il numero dei partecipanti è limitato.', opzioni: ['A', 'B', 'C', 'D'], risposta: 'C' },
          { domanda: 'L\'offerta vale solo per un periodo.', opzioni: ['A', 'B', 'C', 'D'], risposta: 'D' },
        ],
      },
    ],
  },
  {
    id: 'articolo',
    titolo: 'Prova 2 · Un articolo',
    istruzione: 'Leggi l\'articolo e rispondi alle domande.',
    html: `
<article class="sim-testo">
  <h4>Il caffè sospeso: un gesto piccolo, un'idea grande</h4>
  <p>A Napoli esiste da molto tempo un'abitudine speciale. Quando un cliente è contento, o semplicemente vuole fare un regalo, al bancone paga due caffè ma ne beve uno solo. Il secondo resta «sospeso»: il barista lo offrirà a una persona che entra nel bar e non ha i soldi per pagarlo.</p>
  <p>«Da noi succede ancora oggi», racconta Gennaro, che lavora da trent'anni in un bar vicino alla stazione. «Non chiediamo niente a nessuno. Chi ha bisogno domanda se c'è un sospeso, e noi glielo prepariamo come a tutti gli altri clienti, con la stessa tazzina e lo stesso sorriso.»</p>
  <p>Negli ultimi anni l'idea è uscita da Napoli. In molte città italiane e straniere alcuni bar hanno messo una lavagna dove si scrive quanti caffè sospesi ci sono. Qualcuno ha provato a fare lo stesso con il pane, con i libri e perfino con i biglietti del cinema.</p>
  <p>Non tutti però sono d'accordo. Secondo alcuni, sarebbe meglio aiutare le persone in difficoltà in modo più organizzato, per esempio con le associazioni del quartiere. Gennaro risponde con un sorriso: «Hanno ragione, un caffè non risolve i problemi. Però per cinque minuti chi lo beve si sente un cliente come gli altri. E non è poco.»</p>
</article>`,
    esercizi: [
      {
        tipo: 'multipla',
        titolo: 'Comprensione',
        istruzione: 'Scegli la risposta giusta.',
        items: [
          {
            domanda: 'Che cos\'è un «caffè sospeso»?',
            opzioni: [
              'Un caffè pagato da un cliente per un\'altra persona.',
              'Un caffè che il barista prepara più tardi.',
              'Un caffè gratis per chi lavora nel bar.',
            ],
            risposta: 'Un caffè pagato da un cliente per un\'altra persona.',
          },
          {
            domanda: 'Che cosa fa chi ha bisogno di un caffè sospeso?',
            opzioni: [
              'Chiede al barista se ce n\'è uno.',
              'Scrive il suo nome su una lavagna.',
              'Mostra un documento al barista.',
            ],
            risposta: 'Chiede al barista se ce n\'è uno.',
          },
          {
            domanda: 'Secondo Gennaro, come viene servito il caffè sospeso?',
            opzioni: ['Come a tutti gli altri clienti.', 'In un bicchiere di carta.', 'Solo la mattina presto.'],
            risposta: 'Come a tutti gli altri clienti.',
          },
          {
            domanda: 'A che cosa serve la lavagna in alcuni bar?',
            opzioni: [
              'A indicare quanti caffè sospesi ci sono.',
              'A scrivere i prezzi del caffè.',
              'A ringraziare i clienti generosi.',
            ],
            risposta: 'A indicare quanti caffè sospesi ci sono.',
          },
          {
            domanda: 'Che cosa pensa Gennaro delle critiche?',
            opzioni: [
              'Che sono giuste, ma il caffè sospeso ha comunque un valore.',
              'Che sono sbagliate e non ha senso ascoltarle.',
              'Che le associazioni non aiutano nessuno.',
            ],
            risposta: 'Che sono giuste, ma il caffè sospeso ha comunque un valore.',
          },
        ],
      },
      {
        tipo: 'vero-falso',
        titolo: 'Vero o falso?',
        istruzione: 'Leggi le frasi e scegli vero o falso secondo l\'articolo.',
        items: [
          { frase: 'L\'abitudine del caffè sospeso è nata a Napoli.', risposta: true },
          { frase: 'Gennaro lavora nel bar da pochi mesi.', risposta: false },
          { frase: 'L\'idea è stata usata anche per altre cose, come il pane e i libri.', risposta: true },
          { frase: 'Tutti pensano che il caffè sospeso sia il modo migliore di aiutare.', risposta: false },
        ],
      },
    ],
  },
  {
    id: 'cloze',
    titolo: 'Prova 3 · Completa il testo',
    istruzione: 'Leggi la mail e scegli la parola giusta per ogni spazio numerato.',
    html: `
<div class="sim-testo sim-mail">
  <p>Cara Giulia,</p>
  <p>scusa se non ti ho scritto prima, ma <strong>(1)</strong> ultime settimane sono state pazzesche. Ti ricordi che volevo cambiare casa? Finalmente ne ho trovata <strong>(2)</strong> in un quartiere tranquillo, vicino <strong>(3)</strong> parco. È più piccola della vecchia, <strong>(4)</strong> ha un balcone bellissimo.</p>
  <p>Il trasloco è stato faticoso: se non <strong>(5)</strong> i miei vicini, non ce l'avrei mai fatta! Adesso spero che tu <strong>(6)</strong> venire a trovarmi presto. Che ne dici del prossimo fine settimana? <strong>(7)</strong> arrivi, ti preparo una cena brasiliana.</p>
  <p>Fammi sapere, così ti mando l'indirizzo <strong>(8)</strong> possibile.</p>
  <p>Un abbraccio,<br />Ana</p>
</div>`,
    esercizi: [
      {
        tipo: 'multipla',
        titolo: 'Gli spazi',
        istruzione: 'Scegli la parola giusta per ogni spazio.',
        items: [
          { domanda: '(1)', opzioni: ['le', 'gli', 'i'], risposta: 'le' },
          { domanda: '(2)', opzioni: ['una', 'un', 'uno'], risposta: 'una' },
          { domanda: '(3)', opzioni: ['al', 'del', 'nel'], risposta: 'al', spiegazione: 'vicino a + il = vicino al.' },
          { domanda: '(4)', opzioni: ['però', 'perché', 'quindi'], risposta: 'però' },
          {
            domanda: '(5)',
            opzioni: ['mi avessero aiutato', 'mi aiutavano', 'mi avrebbero aiutato'],
            risposta: 'mi avessero aiutato',
            spiegazione: 'Hipótese irreal no passado: se + congiuntivo trapassato.',
          },
          { domanda: '(6)', opzioni: ['possa', 'puoi', 'potrai'], risposta: 'possa', spiegazione: 'sperare che + congiuntivo.' },
          { domanda: '(7)', opzioni: ['Quando', 'Mentre', 'Benché'], risposta: 'Quando' },
          { domanda: '(8)', opzioni: ['il prima', 'più prima', 'prima di'], risposta: 'il prima' },
        ],
      },
    ],
  },
];

export const SCRITTURA: CompitoScritto[] = [
  {
    id: 'formale',
    titolo: 'Compito 1 · Una mail formale (40–50 parole)',
    consegna:
      'Ha comprato online una moka, ma è arrivata rotta. Scriva una mail al servizio clienti del negozio: dica che cosa ha comprato e quando, spieghi il problema e chieda la sostituzione o il rimborso.',
    min: 40,
    max: 50,
    checklist: [
      'Comincio con un saluto formale (Gentile…, Spettabile…).',
      'Uso il Lei, non il tu.',
      'Dico che cosa ho comprato e quando.',
      'Spiego il problema.',
      'Chiedo la sostituzione o il rimborso.',
      'Chiudo con una formula formale (Distinti saluti, Cordiali saluti) e il mio nome.',
      'Ho contato le parole: tra 40 e 50.',
    ],
    modello: `Gentile servizio clienti,

il 3 novembre ho comprato sul vostro sito una moka da sei tazze (ordine n. 4512). Purtroppo il pacco è arrivato danneggiato e il manico della moka è rotto. Vi chiedo, per favore, la sostituzione o il rimborso.

Distinti saluti,
Júlio Pereira`,
  },
  {
    id: 'informale',
    titolo: 'Compito 2 · Un messaggio informale (80–90 parole)',
    consegna:
      'Un amico italiano, Marco, ti scrive che a maggio vuole venire a trovarti nella tua città. Rispondigli: digli che sei contento, proponi due o tre cose da fare insieme e dagli un consiglio pratico (il tempo, che cosa portare, come arrivare).',
    min: 80,
    max: 90,
    checklist: [
      'Comincio con un saluto informale (Ciao Marco!, Caro Marco).',
      'Uso il tu.',
      'Dico che sono contento della sua visita.',
      'Propongo almeno due cose da fare insieme.',
      'Do un consiglio pratico.',
      'Uso almeno una struttura del B1 (un congiuntivo, un periodo ipotetico, un futuro…).',
      'Chiudo con un saluto (Un abbraccio, A presto!).',
      'Ho contato le parole: tra 80 e 90.',
    ],
    modello: `Ciao Marco!

Che bella notizia! Sono davvero contento che tu venga a trovarmi a maggio. Se arrivi di venerdì, la sera possiamo andare a mangiare in un ristorante tipico vicino a casa mia. Il sabato ti porto al mercato e poi al parco, dove la domenica c'è sempre musica dal vivo. A maggio di solito fa caldo, ma qualche volta piove: porta una giacca leggera e un ombrello. Dall'aeroporto puoi prendere l'autobus: ti aspetto alla fermata.

Un abbraccio e a presto!
Júlio`,
  },
];

export const ORALE: SchedaOrale[] = [
  {
    id: 'presentazione',
    titolo: '1 · Presentati',
    consegna: 'Parla di te per circa un minuto. L\'esaminatore ascolta e poi può fare qualche domanda.',
    domande: [
      'Come ti chiami e di dove sei?',
      'Da quanto tempo vivi in Italia (o perché vuoi andarci)?',
      'Che lavoro fai?',
      'Com\'è la tua famiglia?',
      'Che cosa ti piace fare nel tempo libero?',
    ],
    prep: 30,
    parla: 60,
    frasi: ['Mi chiamo… e vengo da…', 'Vivo a… da… anni.', 'Lavoro come… / Faccio il…', 'Sono sposato con… / Ho… figli.', 'Nel tempo libero mi piace…'],
  },
  {
    id: 'racconto',
    titolo: '2 · Racconta',
    consegna: 'Racconta una festa o una tradizione del tuo paese: quando si fa, che cosa si mangia, che cosa facevi tu da piccolo.',
    prep: 60,
    parla: 120,
    frasi: ['Da noi, a dicembre / a giugno, si festeggia…', 'Di solito si mangia…', 'Quando ero piccolo, andavo sempre…', 'Mi ricordo che una volta…', 'Ancora oggi, ogni anno…'],
  },
  {
    id: 'confronto',
    titolo: '3 · Confronta',
    consegna: 'Italia e Brasile: scegli un tema (il lavoro, la famiglia, il cibo, la vita in città) e confronta i due paesi. Dai anche la tua opinione.',
    prep: 60,
    parla: 120,
    frasi: ['In Italia…, invece in Brasile…', 'Mi sembra che gli italiani…', 'Secondo me, … è più… di…', 'Una cosa che mi ha sorpreso è che…', 'Se potessi scegliere, preferirei…'],
  },
  {
    id: 'roleplay',
    titolo: '4 · Role play: al telefono con l\'Anagrafe',
    consegna:
      'Telefoni all\'Ufficio Anagrafe del Comune per prendere un appuntamento: devi rinnovare la carta d\'identità. L\'esaminatore fa la parte dell\'impiegato. Saluta, spiega che cosa ti serve, chiedi quali documenti portare e concorda il giorno e l\'ora.',
    prep: 60,
    parla: 120,
    frasi: ['Buongiorno, vorrei prendere un appuntamento per…', 'Mi scusi, quali documenti devo portare?', 'Martedì mattina mi andrebbe bene.', 'Potrebbe ripetere, per favore?', 'La ringrazio, arrivederci.'],
    esaminatore: [
      'Anagrafe, buongiorno. Mi dica.',
      'Per la carta d\'identità serve un appuntamento. Ha già il vecchio documento?',
      'Deve portare una fototessera e il documento scaduto. Quando le va bene?',
      'Martedì abbiamo posto alle 10.30. Mi lascia nome e cognome?',
      'Perfetto, è prenotato. Arrivederci.',
    ],
  },
  {
    id: 'civica',
    titolo: '5 · Domande di educazione civica',
    consegna: 'Nella prova CELI per la cittadinanza l\'esaminatore può fare qualche domanda di educazione civica. Rispondi a voce, con frasi complete, poi controlla.',
    prep: 0,
    parla: 120,
    frasi: ['Si festeggia il…', 'È stata approvata nel… ed è entrata in vigore il…', 'Il capo dello Stato è…'],
    risposte: [
      ['Quando si festeggia la Festa della Repubblica?', 'Il 2 giugno: ricorda il referendum del 1946, quando gli italiani scelsero la Repubblica.'],
      ['Quali sono i colori della bandiera italiana?', 'Verde, bianco e rosso.'],
      ['Quando è entrata in vigore la Costituzione?', 'Il 1° gennaio 1948.'],
      ['Che cosa dice l\'articolo 1 della Costituzione?', '«L\'Italia è una Repubblica democratica, fondata sul lavoro.»'],
      ['Chi è il capo dello Stato e per quanti anni resta in carica?', 'Il Presidente della Repubblica, per sette anni. Lo elegge il Parlamento in seduta comune, con alcuni delegati delle Regioni.'],
      ['Come si chiamano le due camere del Parlamento?', 'La Camera dei deputati e il Senato della Repubblica.'],
    ],
  },
];
