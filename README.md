# Lilac & Gooseberries · il Continente, 1262

Skin, motore e manuale del forum **Lilac & Gooseberries** su ForumFree: [witcherprove.forumfree.it](https://witcherprove.forumfree.it).
Gioco di ruolo play by forum nel mondo di *The Witcher* di Andrzej Sapkowski, amatoriale e non ufficiale.
Codice di Skylark. Il forum carica i file da qui tramite jsDelivr, sempre con il codice di un commit preciso.

## Il gioco in breve

Si gioca il canone: anno **1262**, gli anni dei racconti brevi, prima della saga in cinque libri.
Personaggi dei libri e personaggi originali giocano fianco a fianco; i grandi eventi del canone accadono quando devono accadere.
Il gioco copre tutto il Continente: i Regni del Nord, il Sud (Cintra, il Yaruga, l'Impero), e oltre (Mahakam, Brokilon, Thanedd, il Sentiero).
Sistema: *The Witcher - Gioco di Ruolo* (R. Talsorian Games), riassunto con parole nostre nel Tomo.

## L'identità: nero, avorio e rosso sangue

Stessa impaginazione di *Oltre la Foschia*, *Cronache dei Sette Regni* e *Prythian* (il motore è un fork di Prythian):
binario di icone a sinistra, barra piatta, copertina a tutto schermo, capitoli con grandi numeri romani,
mosaici di foto in bianco e nero, testate delle sale con pannello informativo, giocate con il ritratto incorniciato.
Fondo nero neutro (#0b0b0b), testo avorio, un rosso (#d4555a) per quello che è vivo; ogni regno porta il suo colore solo nei dettagli.
Tema scuro "Acciaio" e tema chiaro "Pergamena". Caratteri: Playfair Display, Source Serif 4, IBM Plex Mono.
Lo stemma (medaglione con spade incrociate e un grappolo di uva spina) è disegnato nel codice.

Cose del Witcher: i **sensi da witcher** sulla copertina (tracce nascoste da trovare), il **meteo** e gli effetti
(pioggia, neve, nebbia, braci, cenere) nelle sale di gioco, il **livello di pericolo** e i mostri che "si aggirano" in ogni regno,
il d10 che esplode sul 10, la Bisaccia per i tiri nelle giocate.

## I file

| File | Che cosa fa |
| --- | --- |
| `lg-boot.js` | Si carica per primo: tema, ora del giorno, porte chiuse per chi non ha un account. |
| `lg.css` | Tutta la grafica. |
| `lg.js` | Tutto il resto: homepage, sale, schede, giocate, il Tomo. |
| `src/` | I sorgenti di `lg.js` (file numerati) e di `lg.css` (`src/css/`). |
| `content/tomo.md` | Il manuale: diventa il Tomo (libro dentro la sezione e finestra apribile da ovunque). |
| `content/geralt.txt`, `content/yennefer.txt` | Le schede di Geralt e Yennefer, come pubblicate. |
| `tools/build.py` | `python3 tools/build.py <commit>` rifà `lg.js`, `lg.css`, `lg-boot.js` e i riquadri con il commit giusto. |
| `tools/sezioni.json` | Gli id delle sezioni di ForumFree, per nome. |
| `forumfree/` | I riquadri HTML ("in cima", "homepage") e la base di "Colori e stili". |
| `wz.*`, `versioni/` | Il motore precedente (Wiedzmin) e le copie dei vecchi riquadri, tenuti per sicurezza. |

## Come si aggiorna

1. Cambiare i sorgenti, poi `python3 tools/build.py` e caricare `lg.js`, `lg.css`, `lg-boot.js` qui.
2. Copiare il codice del nuovo commit nel riquadro "in cima" di ForumFree (Codice HTML), al posto di quello vecchio: compare quattro volte.
3. Per provare senza toccare il forum: `localStorage["um:dev"] = "1"` e i file in sessionStorage (`um-dev-css`, `um-dev-js`).

## Le porte chiuse

Finché lo staff non decide altrimenti, tutte le sezioni restano invisibili a ospiti e utenti normali.
I riquadri visibili agli ospiti ("in cima", "in fondo") non contengono mai link alle sezioni.
