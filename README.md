# Lilac & Gooseberries

Skin, script e manuale di **Lilac & Gooseberries**, GDR play by forum nel mondo di The Witcher su ForumFree:
[witcherprove.forumfree.it](https://witcherprove.forumfree.it). Codice di Skylark, tutti i diritti riservati.

Cintra, anno 1326 (l'anno di gioco segue il calendario: il 2027 sara' il 1327). Cinquant'anni dopo le ballate,
Nilfgaard e' stato respinto oltre l'Amell e Cintra, rinata, e' il cuore del Continente: una regina, le Sette Case,
l'Assemblea delle Piazze, la Torre Lilla (accademia di magia per ragazze e ragazzi) e Kaer Leon, la Scuola del Leone.
Personaggi originali. Contenuto fan, non ufficiale.

## L'identita'

Acciaio e pergamena, come il pannello di un gioco: fondo d'ardesia, cornici d'acciaio brunito con gli angoli incisi,
le sezioni su strisce di pergamena con uno stemma tondo e un'incisione sbiadita della loro immagine, titoli in Cinzel.
La homepage e' un portale: il quadro di Cintra con il benvenuto e tre scorciatoie (guida, calendario, compagni di gioco),
una fascia di icone, le sezioni a sinistra e il pannello della citta' a destra (chi vive a Cintra, ultimi arrivi, ultimi
messaggi, contratti, Sette Case, creatura del giorno), in fondo la mappa con il meteo, una frase e l'invito a scrivere la scheda.
Di giorno la colonna delle pagine interne e' pergamena; di notte e' ardesia. Il rosso sangue di bue resta per i dettagli.
Cormorant Garamond e Cinzel per i titoli, EB Garamond per il racconto. Le vesti precedenti sono nella storia dei commit;
la homepage precedente e' in versioni/v2.

## I file

| File | Che cosa fa |
| --- | --- |
| `wz-boot.js` | Si carica per primo: prefisso `wz:` per i dati salvati, tema (giorno predefinito), ingresso riservato agli ospiti (il primo fotogramma su Cintra). |
| `wz.css` | Tutta la grafica: motore, barra a banda nera, categorie a scene alternate, fotogrammi delle sezioni, scheda, homepage, Tomo a diapositive, strumenti, lettere, contratti e canzoni. |
| `wz.js` | Motore (registro dei personaggi, "Chi scrive?", Tocca a te, Messaggio Iride), scheda, calendario (anno reale meno 700, luna vera, feste), cielo sopra Cintra, tiri di dado, Sette Case, Tomo a diapositive e i suoi strumenti, dati del manuale. |
| `forumfree/1-in-cima.html` | Riquadro HTML "in cima" (tutte le pagine): carica i tre file con il codice del commit. |
| `forumfree/2-sotto-il-logo.html` | Riquadro "sotto il logo": vuoto. |
| `forumfree/3-homepage.html` | Riquadro "homepage": il portale (quadro con benvenuto e scorciatoie, fascia di icone, sezioni, pannello della citta', mappa-frase-invito). Il pannello (`id="lg-side"`) compare anche nelle sezioni: `data-pages` sceglie dove, aggiungere `topic` per le discussioni; qui si cambiano contratti e influenza delle Case. |
| `forumfree/4-in-fondo.html` | Riquadro "in fondo": i titoli di coda. |
| `forumfree/colori-e-stili.css` | Base di emergenza in Colori e stili. |
| `versioni/v1/` | La versione precedente (Wiedzmin, il Crocevia), completa, da rimettere se serve. |

## Il Tomo

Ogni capitolo e' una discussione della sezione Il Tomo, scritta in BBCode normale:

- `[b]Titolo[/b]` su una riga da sola apre una diapositiva;
- `- [b]Voce[/b]: testo` diventa una scheda (se tutte le voci sono anni, una cronologia);
- `> testo` diventa una nota;
- `{{strumento}}` su una riga da sola monta uno strumento: `mappa`, `casate`, `costruttore`, `professioni`,
  `statistiche`, `abilita`, `dadi`, `catalogo incantesimi|segni|rituali|fatture|componenti|ricette|armi|armature`,
  `banco`, `cambio`, `bestiario`, `glossario`.

I capitoli e i loro nomi brevi stanno in `WG_CONFIG.tomo.chapters`. I dati (grimorio, Bottega, armeria, Sette Case,
quartieri, bestiario, Lingua Antica, professioni) sono in `WZ_DATA`, scritti per il forum: nomi e numeri sono adattati
da The Witcher - Gioco di Ruolo (R. Talsorian Games, edizione italiana Need Games), i testi sono originali.

## Codici nei messaggi

- `[tomo=capitolo#parte]testo[/tomo]`: collegamento a una parte del Tomo.
- `[lettera=Destinatario|Luogo e data]testo[/lettera]`: lettera con sigillo.
- `[contratto=Titolo|Ricompensa]testo[/contratto]`: avviso di caccia.
- `[canzone=Titolo]versi[/canzone]`: versi su pergamena.
- `[tira 1d10+12 cd 18 Abilita]`: tiro legato al messaggio, uguale per tutti.
- Le parole in Lingua Antica si accendono al passaggio con la traduzione.

## Aggiornare

1. Caricare `wz.css`, `wz.js`, `wz-boot.js` (e i file in `forumfree/`) su GitHub.
2. Copiare il codice del nuovo commit nel riquadro "in cima" (quattro volte), oppure incollare `forumfree/1-in-cima.html`.
