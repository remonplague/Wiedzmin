# Wiedzmin

Skin e script del forum **Wiedzmin** (witcherprove.forumfree.it), un GDR play by forum ambientato nel
mondo di The Witcher: il Continente, i Regni del Nord, Nilfgaard e le Terre Antiche, con personaggi
originali. L'anno di gioco e' ancora da decidere. Sistema: **The Witcher - Gioco di Ruolo**
(R. Talsorian Games, edizione italiana Need Games), manuale base e Tomo del Caos.

Il motore (barra in alto, pannelli, piu' personaggi per account con "Chi scrive?", Tocca a te, calendario
delle giocate, registro dei personaggi, profilo, la tagboard come chat) deriva dai forum precedenti di
Skylark; identita' grafica, barra, homepage, scheda, statistiche, tiri e dettagli sono nuovi.

## File

| File | Cosa contiene | Dove viene caricato |
|---|---|---|
| `wz-boot.js` | Avvio: dati salvati, tema, ingresso riservato (il Crocevia di notte) | Riquadro "in cima", per primo |
| `wz.css` | Tutta la grafica del forum (Argento e Acciaio), homepage compresa | Riquadro "in cima" |
| `wz.js` | Tutti gli script | Riquadro "in cima" |
| `forumfree/` | Il codice da incollare nei riquadri di ForumFree e in "Colori e stili" | — |

`forumfree/colori-e-stili.css` e' una base di emergenza: vale solo se i file di GitHub non arrivano e
nelle pagine di errore, dove ForumFree non carica i riquadri HTML.

## L'identita'

- **L'Argento** (notte, predefinito): un bosco di pini nella nebbia, ferro brunito, argento e una sola luce
  calda, la lanterna. **L'Acciaio** (giorno): pergamena, inchiostro e ceralacca. Il **medaglione**
  in alto a destra cambia tema (una lama attraversa lo schermo) e ogni tanto vibra, come vibra quando
  c'e' magia nei paraggi.
- La barra in alto e' una **fascia di cuoio con i segnalibri appesi**: nastri a coda di rondine, ognuno
  del suo colore, che si allungano al passaggio; i conteggi sono sigilli di ceralacca.
- I gruppi di sezioni sono **insegne di locanda appese a due catene**; le sezioni sono **avvisi inchiodati**,
  appena storti, con la foto che si scalda al passaggio.
- Caratteri: Uncial Antiqua (il nome e le insegne), Cormorant Garamond (titoli), Alegreya (testo),
  Alegreya Sans SC (etichette).
- Foto da Unsplash; bosco, cartello, lanterna, luna, medaglione e simboli sono disegnati in codice.

## La homepage

Il **Crocevia di notte**: il bosco su tre file, la nebbia, i fuochi fatui, la luna vera di stanotte (la fase
e' calcolata) e un **cartello** con le assi che indicano le strade del Continente (Novigrad, Vizima,
Kaer Morhen, Skellige, Mahakam, Nilfgaard, il Sentiero). Sotto: la **bacheca degli incarichi** (gli avvisi
si cambiano nel riquadro homepage), le **voci di locanda** (ultime attivita'), il **calendario** (la data,
la stagione, la luna, la prossima festa dell'anno elfico), il **cielo sopra Novigrad** (Open-Meteo, il
tempo vero di Danzica, senza chiavi) con lo stato delle strade, **chi c'e' alla locanda** e lo staff.
In fondo, **chi cammina sul Continente**: personaggi per razza e per professione.

L'anno di gioco si scrive nel riquadro homepage: `data-wz-year="1272"` (vuoto = "anno da decidere").

## Le schede

Una scheda e' il primo messaggio di una discussione in Schede approvate (o in revisione), con righe
`Campo: valore`. Campi letti: Nome, Ritratto, Volto, Soprannome, Eta', Razza, Professione, Patria,
Famiglia, Rango, Scuola, Fede, Statistiche, Abilita' esclusiva, Abilita', Magia, Armi, Equipaggiamento,
Paura, Cio' che vuole, Citazione, Moodboard, Interpretato da.
Parti del racconto (in grassetto): Aspetto, Carattere, Storia, Segreti, Legami.

- **Statistiche** su una riga: `Statistiche: INT 8, RIF 10, DES 9, FIS 9, VEL 8, EMP 4, MAN 6, VOL 9, FOR 9`.
  La skin calcola Punti Salute, Resistenza, Recupero, Grinta, Corsa, Balzo, Ingombro e prende il Vigore
  dalla professione. Le statistiche si vedono sempre sotto il ritratto nei messaggi.
- Le professioni stanno in `wz.js` (blocco `VILL`: dieci, con colore, simbolo e Vigore); le sezioni in
  `WG_CONFIG.sections`. Ogni account puo' avere fino a **6 personaggi** (`pgLimit`).

## I tiri

Nei messaggi: `[tira 1d10+12]` oppure `[tira 1d10+12 cd 18]`. Il risultato dipende dal numero del
messaggio (lo assegna il forum): e' uguale per tutti, sempre, e modificare il testo non lo cambia.
Con 1d10 il dado esplode come nel manuale (10: si ritira e si somma; 1: si ritira e si sottrae).

## Aggiornare

I file arrivano al forum tramite jsDelivr con il codice di un commit fisso (per esempio `@1a2b3c...`).
Una modifica qui diventa visibile sul forum solo quando si scrive il codice del nuovo commit nel riquadro
"in cima" di ForumFree (quattro volte).

## Regole

- Solo codice: niente immagini o file pesanti in questo progetto.
- Niente password, chiavi o dati privati: il progetto e' pubblico.
- Le pubblicita' e i crediti di ForumFree non vengono toccati.
- Niente loghi o illustrazioni ufficiali della saga: medaglione, cartello e simboli sono disegni originali.
- Nessun testo dei libri o del manuale copiato: tutto e' scritto con parole nostre.
- Foto da Unsplash (licenza Unsplash).

Codice di Skylark. Tutti i diritti riservati.
