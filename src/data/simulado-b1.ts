// Conteúdo dos Simulados B1 (páginas /simulado-b1/1/, /simulado-b1/2/…). Rascunho: textos e tarefas originais,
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

export interface Simulado {
  numero: number;
  /** Chave do localStorage (o 1 mantém a chave da primeira versão da página). */
  memoria: string;
  temi: string;
  lettura: TestoLettura[];
  scrittura: CompitoScritto[];
  orale: SchedaOrale[];
}

export const LETTURA_MINUTI = 40;
export const SCRITTURA_MINUTI = 40;

const LETTURA_1: TestoLettura[] = [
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

const SCRITTURA_1: CompitoScritto[] = [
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

const ORALE_1: SchedaOrale[] = [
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

// ---------- Simulado 2 ----------

const LETTURA_2: TestoLettura[] = [
  {
    id: 'annunci',
    titolo: 'Prova 1 · Quattro annunci',
    istruzione: 'Leggi i quattro annunci (A, B, C, D) e rispondi alle domande.',
    html: `
<div class="sim-avvisi">
  <div class="sim-avviso"><span class="sim-lettera">A</span>
    <p><strong>Affittasi bilocale</strong></p>
    <p>Zona Città Studi, a cinque minuti dalla metro. Arredato, terzo piano con ascensore. 750 euro al mese più spese condominiali. <strong>Libero da gennaio.</strong> Non si accettano animali. Telefonare dopo le 18.</p>
  </div>
  <div class="sim-avviso"><span class="sim-lettera">B</span>
    <p><strong>Cercasi cameriere/a</strong></p>
    <p>Bar in centro cerca personale part-time per il <strong>fine settimana</strong>. Richiesta un po' di esperienza e conoscenza dell'inglese. Mandare il curriculum con foto all'indirizzo email del bar.</p>
  </div>
  <div class="sim-avviso"><span class="sim-lettera">C</span>
    <p><strong>Vendo bicicletta da città</strong></p>
    <p>Usata pochissimo, con cestino e luci. 120 euro <strong>trattabili</strong>. Ritiro in zona Navigli, anche la sera. Scrivetemi un messaggio, rispondo a tutti.</p>
  </div>
  <div class="sim-avviso"><span class="sim-lettera">D</span>
    <p><strong>Lezioni di chitarra</strong></p>
    <p>Insegnante diplomata al conservatorio, con lunga esperienza, dà lezioni ad adulti e bambini. <strong>La prima lezione è gratuita.</strong> Lezioni in presenza oppure online.</p>
  </div>
</div>`,
    esercizi: [
      {
        tipo: 'multipla',
        titolo: 'Quale annuncio?',
        istruzione: 'Per ogni frase, scegli l\'annuncio giusto: A, B, C o D.',
        items: [
          { domanda: 'Si può cominciare senza pagare.', opzioni: ['A', 'B', 'C', 'D'], risposta: 'D' },
          { domanda: 'Non si possono tenere cani o gatti.', opzioni: ['A', 'B', 'C', 'D'], risposta: 'A' },
          { domanda: 'Il prezzo si può discutere.', opzioni: ['A', 'B', 'C', 'D'], risposta: 'C' },
          { domanda: 'Bisogna mandare un documento con una fotografia.', opzioni: ['A', 'B', 'C', 'D'], risposta: 'B' },
          { domanda: 'Si può fare anche da casa, al computer.', opzioni: ['A', 'B', 'C', 'D'], risposta: 'D' },
          { domanda: 'Non è disponibile subito.', opzioni: ['A', 'B', 'C', 'D'], risposta: 'A' },
          { domanda: 'Si lavora il sabato e la domenica.', opzioni: ['A', 'B', 'C', 'D'], risposta: 'B' },
        ],
      },
    ],
  },
  {
    id: 'orti',
    titolo: 'Prova 2 · Un articolo',
    istruzione: 'Leggi l\'articolo e rispondi alle domande.',
    html: `
<article class="sim-testo">
  <h4>Un orto in città</h4>
  <p>Fino a qualche anno fa, chi abitava in città e voleva coltivare pomodori e insalata doveva accontentarsi di qualche vaso sul balcone. Oggi in molte città italiane i Comuni affidano ai cittadini piccoli pezzi di terra pubblica: sono gli orti urbani. Di solito si paga una piccola quota all'anno e si firma un regolamento: niente prodotti chimici, niente vendita della verdura e un po' di lavoro anche negli spazi comuni.</p>
  <p>«Quando sono andato in pensione mi sentivo inutile», racconta Franco, 71 anni, che coltiva il suo orto in periferia da sei anni. «Adesso vengo qui ogni mattina. In questi anni ho imparato più cose che in tutta la vita, e non parlo solo di zucchine.» Accanto a lui lavora Amina, arrivata dal Marocco dieci anni fa. «All'inizio non conoscevo nessuno nel quartiere. Qui ho trovato degli amici. Franco mi ha insegnato a piantare il basilico, e io gli ho fatto assaggiare le mie spezie.»</p>
  <p>Gli orti sono utili anche per l'ambiente: portano il verde dove prima c'erano cemento o prati abbandonati, e alcuni ospitano lezioni per le scuole del quartiere. Il problema è che i posti sono pochi: in certe città bisogna aspettare due o tre anni. «Per questo», dice Franco, «chi ha un orto ha anche una responsabilità: non deve lasciarlo andare.»</p>
</article>`,
    esercizi: [
      {
        tipo: 'multipla',
        titolo: 'Comprensione',
        istruzione: 'Scegli la risposta giusta.',
        items: [
          {
            domanda: 'Che cosa sono gli orti urbani?',
            opzioni: [
              'Piccoli pezzi di terra pubblica affidati ai cittadini.',
              'Giardini privati sui balconi delle case.',
              'Mercati dove si vende la verdura del quartiere.',
            ],
            risposta: 'Piccoli pezzi di terra pubblica affidati ai cittadini.',
          },
          {
            domanda: 'Che cosa non si può fare, secondo il regolamento?',
            opzioni: ['Vendere la verdura.', 'Coltivare pomodori.', 'Lavorare negli spazi comuni.'],
            risposta: 'Vendere la verdura.',
          },
          {
            domanda: 'Come si sentiva Franco prima di avere l\'orto?',
            opzioni: ['Inutile.', 'Stanco del lavoro.', 'Solo, perché era appena arrivato.'],
            risposta: 'Inutile.',
          },
          {
            domanda: 'Che cosa ha trovato Amina nell\'orto?',
            opzioni: ['Degli amici.', 'Un lavoro.', 'Una casa nel quartiere.'],
            risposta: 'Degli amici.',
          },
          {
            domanda: 'Qual è il problema degli orti urbani?',
            opzioni: ['Ci sono pochi posti.', 'Costano troppo.', 'Sono troppo lontani dal centro.'],
            risposta: 'Ci sono pochi posti.',
          },
        ],
      },
      {
        tipo: 'vero-falso',
        titolo: 'Vero o falso?',
        istruzione: 'Leggi le frasi e scegli vero o falso secondo l\'articolo.',
        items: [
          { frase: 'Negli orti urbani si possono usare prodotti chimici.', risposta: false },
          { frase: 'Franco coltiva il suo orto da sei anni.', risposta: true },
          { frase: 'È stata Amina a insegnare a Franco a piantare il basilico.', risposta: false },
          { frase: 'Alcuni orti sono usati anche per le lezioni delle scuole.', risposta: true },
        ],
      },
    ],
  },
  {
    id: 'blog',
    titolo: 'Prova 3 · Completa il testo',
    istruzione: 'Leggi il post del blog e scegli la parola giusta per ogni spazio numerato.',
    html: `
<div class="sim-testo sim-mail">
  <p><strong>Il mio primo anno a Bologna</strong></p>
  <p>Un anno fa <strong>(1)</strong> arrivato a Bologna con due valigie e tanta paura. Non conoscevo nessuno e <strong>(2)</strong> italiano era ancora molto debole: non capivo le persone al telefono e la sera ero sempre stanco.</p>
  <p>Poi, a novembre, <strong>(3)</strong> un corso serale, in <strong>(4)</strong> ho conosciuto i miei migliori amici. Oggi parlo molto <strong>(5)</strong> di prima, anche se faccio ancora qualche errore.</p>
  <p>Benché la mia famiglia <strong>(6)</strong> lontana, qui mi sento a casa. Se qualcuno mi chiedesse un consiglio, gli <strong>(7)</strong> di non avere paura di sbagliare. L'anno prossimo <strong>(8)</strong> l'esame B1: incrociate le dita per me!</p>
  <p>Rafael</p>
</div>`,
    esercizi: [
      {
        tipo: 'multipla',
        titolo: 'Gli spazi',
        istruzione: 'Scegli la parola giusta per ogni spazio.',
        items: [
          { domanda: '(1)', opzioni: ['sono', 'ho', 'sei'], risposta: 'sono', spiegazione: 'arrivare usa o auxiliar essere.' },
          { domanda: '(2)', opzioni: ['il mio', 'mio', 'la mia'], risposta: 'il mio' },
          { domanda: '(3)', opzioni: ['ho trovato', 'trovavo', 'troverò'], risposta: 'ho trovato' },
          { domanda: '(4)', opzioni: ['cui', 'che', 'quale'], risposta: 'cui', spiegazione: 'Depois de preposição: in cui.' },
          { domanda: '(5)', opzioni: ['meglio', 'migliore', 'più bene'], risposta: 'meglio' },
          { domanda: '(6)', opzioni: ['sia', 'è', 'fosse'], risposta: 'sia', spiegazione: 'benché + congiuntivo presente.' },
          {
            domanda: '(7)',
            opzioni: ['direi', 'dico', 'dicessi'],
            risposta: 'direi',
            spiegazione: 'Se + congiuntivo imperfetto, condizionale presente.',
          },
          { domanda: '(8)', opzioni: ['farò', 'facevo', 'abbia fatto'], risposta: 'farò' },
        ],
      },
    ],
  },
];

const SCRITTURA_2: CompitoScritto[] = [
  {
    id: 'formale',
    titolo: 'Compito 1 · Una mail formale (40–50 parole)',
    consegna:
      'Il riscaldamento del Suo appartamento non funziona da tre giorni. Scriva una mail all\'amministratore del condominio: spieghi il problema, dica da quando c\'è e gli chieda di mandare un tecnico al più presto.',
    min: 40,
    max: 50,
    checklist: [
      'Comincio con un saluto formale (Gentile amministratore, Egregio…).',
      'Uso il Lei, non il tu.',
      'Spiego il problema e dico da quando c\'è.',
      'Dico chi sono (nome, scala, piano o interno).',
      'Chiedo con gentilezza un intervento rapido.',
      'Chiudo con una formula formale (Cordiali saluti, Distinti saluti) e il mio nome.',
      'Ho contato le parole: tra 40 e 50.',
    ],
    modello: `Gentile amministratore,

Le scrivo perché da venerdì scorso il riscaldamento del mio appartamento (scala B, terzo piano) non funziona. In casa fa molto freddo e abbiamo un bambino piccolo. La prego di mandare un tecnico al più presto.

Cordiali saluti,
Heloise Pereira`,
  },
  {
    id: 'informale',
    titolo: 'Compito 2 · Un messaggio informale (80–90 parole)',
    consegna:
      'La tua amica italiana Laura vuole imparare il portoghese per fare un viaggio in Brasile e ti chiede un consiglio. Rispondile: racconta come hai imparato l\'italiano, dalle almeno due consigli e proponi di aiutarla.',
    min: 80,
    max: 90,
    checklist: [
      'Comincio con un saluto informale (Cara Laura, Ciao Laura!).',
      'Uso il tu.',
      'Racconto come ho imparato l\'italiano (passato prossimo e imperfetto).',
      'Do almeno due consigli.',
      'Propongo di aiutarla.',
      'Uso almeno una struttura del B1 (se fossi in te…, penso che…, un futuro…).',
      'Chiudo con un saluto (Un abbraccio, A presto!).',
      'Ho contato le parole: tra 80 e 90.',
    ],
    modello: `Cara Laura,

che bella idea! Sono sicura che il portoghese ti piacerà. Io ho imparato l'italiano un po' a scuola e un po' per strada: guardavo film con i sottotitoli e parlavo con tutti, anche al mercato. Se fossi in te, comincerei con un corso online e ascolterei musica brasiliana ogni giorno. E non avere paura di sbagliare: è normale! Se vuoi, possiamo fare uno scambio: un'ora di portoghese e un'ora di italiano ogni settimana. Che ne dici?

Un abbraccio,
Heloise`,
  },
];

const ORALE_2: SchedaOrale[] = [
  {
    id: 'presentazione',
    titolo: '1 · Presentati',
    consegna: 'Parla di te per circa un minuto. L\'esaminatore ascolta e poi può fare qualche domanda.',
    domande: [
      'Come ti chiami e quanti anni hai?',
      'Dove abiti e con chi?',
      'Perché studi l\'italiano?',
      'Che cosa ti piace della città dove vivi?',
      'Quali città italiane conosci o vorresti visitare?',
    ],
    prep: 30,
    parla: 60,
    frasi: ['Ho… anni e abito a…', 'Vivo con mio marito / mia moglie / da solo.', 'Studio l\'italiano perché…', 'Della mia città mi piace…', 'Mi piacerebbe visitare…'],
  },
  {
    id: 'racconto',
    titolo: '2 · Racconta',
    consegna: 'Racconta un viaggio che ricordi bene: dove sei andato, con chi, che cosa è successo e perché lo ricordi.',
    prep: 60,
    parla: 120,
    frasi: ['Qualche anno fa sono andato a…', 'Ci sono andato con…', 'Mentre eravamo…, all\'improvviso…', 'La cosa più bella è stata…', 'Se potessi, ci tornerei domani.'],
  },
  {
    id: 'opinione',
    titolo: '3 · Dai la tua opinione',
    consegna: 'Meglio vivere in città o in campagna? Spiega che cosa pensi e perché, con qualche esempio della tua vita.',
    prep: 60,
    parla: 120,
    frasi: ['Secondo me…', 'Da una parte…, dall\'altra…', 'Penso che in città ci siano più…', 'Non sono d\'accordo con chi dice che…', 'Alla fine preferisco… perché…'],
  },
  {
    id: 'roleplay',
    titolo: '4 · Role play: in negozio',
    consegna:
      'Tre giorni fa hai comprato un ferro da stiro, ma non si accende. Torni al negozio con lo scontrino. L\'esaminatore fa la parte del commesso. Spiega il problema e chiedi di cambiarlo o di avere indietro i soldi.',
    prep: 60,
    parla: 120,
    frasi: ['Buongiorno, ho comprato questo ferro da stiro tre giorni fa.', 'Non si accende: non funziona proprio.', 'Ecco lo scontrino.', 'Preferirei avere indietro i soldi.', 'Va bene, grazie della disponibilità.'],
    esaminatore: [
      'Buongiorno, posso aiutarLa?',
      'Mi dispiace. Ha lo scontrino?',
      'Purtroppo questo modello è finito. Le posso dare un buono da spendere qui in negozio.',
      'Allora lo mandiamo in assistenza: ci vogliono due settimane. Va bene?',
      'Perfetto. Mi lascia un numero di telefono?',
    ],
  },
  {
    id: 'civica',
    titolo: '5 · Domande di educazione civica',
    consegna: 'Nella prova CELI per la cittadinanza l\'esaminatore può fare qualche domanda di educazione civica. Rispondi a voce, con frasi complete, poi controlla.',
    prep: 0,
    parla: 120,
    frasi: ['Le regioni italiane sono…', 'Il 25 aprile si festeggia…', 'Il Governo è guidato da…'],
    risposte: [
      ['Quante sono le regioni italiane?', 'Sono venti; cinque hanno uno statuto speciale.'],
      ['Come si chiama l\'inno nazionale?', 'Il Canto degli Italiani, conosciuto come «Fratelli d\'Italia». Il testo è di Goffredo Mameli e la musica di Michele Novaro.'],
      ['Chi guida il Governo?', 'Il Presidente del Consiglio dei ministri.'],
      ['Che cosa si festeggia il 25 aprile?', 'La Festa della Liberazione: ricorda la liberazione dell\'Italia dal nazifascismo, nel 1945.'],
      ['Che cosa si festeggia il 1° maggio?', 'La Festa dei lavoratori.'],
      ['A quanti anni si può votare in Italia?', 'A 18 anni, sia per la Camera dei deputati sia per il Senato.'],
    ],
  },
];

export const SIMULADI: Simulado[] = [
  {
    numero: 1,
    memoria: 'caffe-e-grammatica:simulado-b1:v1',
    temi: 'Leitura: avisos do bairro, o caffè sospeso e uma e-mail entre amigas. Escrita: uma moka quebrada e a visita de um amigo. Oral: um telefonema ao Anagrafe.',
    lettura: LETTURA_1,
    scrittura: SCRITTURA_1,
    orale: ORALE_1,
  },
  {
    numero: 2,
    memoria: 'caffe-e-grammatica:simulado-b1:2:v1',
    temi: 'Leitura: anúncios, as hortas urbanas e o blog de um imigrante. Escrita: o aquecimento quebrado e conselhos a uma amiga. Oral: uma troca numa loja.',
    lettura: LETTURA_2,
    scrittura: SCRITTURA_2,
    orale: ORALE_2,
  },
];
