  /* ======================================================================
     IL MONDO: il Continente nel 1262, un anno prima della caduta di Cintra.
     Regni, ore, feste, le nove statistiche, le abilità e le professioni (testi originali, in italiano)
     ====================================================================== */
  /* foto: Unsplash (licenza Unsplash), in bianco e nero dal CSS */
  function ufoto(id, w) { return "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&w=" + (w || 900) + "&q=70"; }
  var CITY = {
    hero: ufoto("1544039161-b0c20826c6f6", 2000), cintra: ufoto("1598105014233-04a936265c46", 1400),
    schedario: ufoto("1685478237597-4b55e1105baf", 1000), strada: ufoto("1579551049826-7c13b6bc241c", 1200)
  };

  /* ---------- i regni: ogni sezione di gioco e' un luogo del Continente ---------- */
  var REGNI = [
    { k: "cintra", fx: "dust", meteo: 1, lv: 1, mo: ["Doppler", "Affogatore", "Katakan"], n: "Cintra", b: "Cintra", g: "cintra", col: "#d3ad5c", img: ufoto("1598105014233-04a936265c46", 1200),
      chi: "La regina Calanthe, la Leonessa di Cintra, e il re Eist Tuirseach, venuto dalle Skellige",
      cap: "Cintra, alla foce dello Yaruga",
      terra: "Il regno più a sud del Nord: una capitale di mercanti e cavalieri alla foce dello Yaruga, la Valle del Marnadal alle spalle e una corte che non ha mai perso una guerra che contasse.",
      oggi: "La principessa Cirilla ha dieci anni e una promessa di matrimonio con il principe di Verden. Oltre le montagne, a sud, l'Impero conta le strade che portano al fiume.",
      teme: "I sicari, le promesse fatte troppo tempo fa e quello che si muove oltre il Marnadal.",
      luoghi: "il palazzo reale, il porto, il mercato, il tempio di Melitele, la Valle del Marnadal" },
    { k: "fiume", fx: "mist", meteo: 1, lv: 2, mo: ["Affogatore", "Nekker", "Spettro di mezzogiorno"], n: "Sodden, Brugge e Verden", b: "Yaruga", g: "fiume", col: "#7fa0b8", img: ufoto("1646684662890-a5076aef9010", 1200),
      chi: "Il re Venzlav a Brugge, legato a Cintra; il re Ervyll a Verden; i signori dell'Alto e del Basso Sodden",
      cap: "Lungo lo Yaruga, fino ai confini di Brokilon",
      terra: "I regni del fiume: guadi, ponti, campi di grano e boschi che diventano sempre più fitti man mano che si avvicina Brokilon.",
      oggi: "Il principe Kistrin di Verden è promesso alla principessa di Cintra. Alla corte di Verden si brinda, a Brugge si contano i debiti, a Sodden si litiga per i pedaggi.",
      teme: "Le driadi, le piene dello Yaruga e i pedaggi di ogni signore che possiede un ponte.",
      luoghi: "i guadi dello Yaruga, Nastrog, Brugge, l'Alto e il Basso Sodden" },
    { k: "redania", fx: "ash", meteo: 1, lv: 2, mo: ["Affogatore", "Ghoul", "Doppler"], n: "Redania e Novigrad", b: "Redania", g: "redania", col: "#c25458", img: ufoto("1725796063405-cd44639736dd", 1200),
      chi: "Il re Vizimir II a Tretogor; a Novigrad, città libera, il Gerarca e i banchieri",
      cap: "Tretogor, e Novigrad sul delta del Pontar",
      terra: "Il regno più grande del Nord, e la città più ricca del mondo: Novigrad, con le sue banche, i suoi templi, i suoi bassifondi e l'Accademia di Oxenfurt poco lontano.",
      oggi: "A Novigrad il culto del Fuoco Eterno guadagna fedeli e roghi. A Tretogor le spie del re contano tutto, anche i sospiri.",
      teme: "I roghi, i ladri dei canali, i mutaforma e le guardie del Gerarca.",
      luoghi: "Novigrad, Oxenfurt, Tretogor, il delta del Pontar" },
    { k: "temeria", fx: "mist", meteo: 1, lv: 3, mo: ["Ghoul", "Arachas", "Lupo mannaro", "Striga"], n: "Temeria", b: "Temeria", g: "temeria", col: "#6f8fc9", img: ufoto("1705370560728-e605cbac888f", 1200),
      chi: "Il re Foltest, a Vizima",
      cap: "Vizima, sul lago",
      terra: "Gigli d'argento, paludi senza fine e città fortificate: Vizima, Maribor, Ellander. Più a nord, le terre di Velen, dove la nebbia non si alza mai del tutto.",
      oggi: "Il re è forte e vuole che si sappia. A Velen i villaggi pagano due tributi: uno al re e uno a quello che vive nella palude.",
      teme: "Le streghe di palude, gli annegati, i banditi e la fame d'inverno.",
      luoghi: "Vizima, Maribor, Ellander, Velen" },
    { k: "kaedwen", fx: "snow", lv: 3, mo: ["Troll di roccia", "Grifone", "Demonio"], n: "Kaedwen", b: "Kaedwen", g: "kaedwen", col: "#9fb3c4", img: ufoto("1771131826177-3298b94eaacd", 1200),
      chi: "Il re Henselt, ad Ard Carraigh",
      cap: "Ard Carraigh",
      terra: "Foreste, montagne e inverni lunghi. Ban Ard, la scuola dei maghi, e più a est le Montagne Azzurre, dove in una valle nascosta sorge Kaer Morhen.",
      oggi: "A Kaer Morhen restano pochi witcher e un vecchio maestro, Vesemir. Tornano d'inverno, quando i sentieri chiudono e nessuno li cerca.",
      teme: "I troll di roccia, i grifoni, gli elfi delle montagne e il freddo.",
      luoghi: "Ard Carraigh, Ban Ard, le Montagne Azzurre, Kaer Morhen" },
    { k: "kaermorhen", fx: "snow", lv: 2, mo: ["Troll di roccia", "Grifone", "Lupo"], n: "Kaer Morhen", b: "Kaer Morhen", g: "kaedwen", col: "#b7c3cc", img: ufoto("1715435967746-ecd128f73d29", 1200),
      chi: "Vesemir, l'ultimo maestro della Scuola del Lupo",
      cap: "Una rocca in rovina nelle Montagne Azzurre",
      terra: "La vecchia fortezza dei witcher del Lupo, in una valle che non compare sulle mappe: mura crollate, una sala grande con il fuoco acceso, il laboratorio e la Strada, il percorso dove si addestravano i ragazzi.",
      oggi: "D'estate è vuota. D'inverno tornano in pochi, a raccontarsi l'anno, a curarsi le ferite e a bere. Ragazzi da addestrare non ce ne sono più da tempo.",
      teme: "Il passato, e chi non ha mai perdonato ai witcher di esistere.",
      luoghi: "la sala grande, la Strada, il laboratorio, le mura, il cimitero" },
    { k: "aedirn", fx: "dust", meteo: 1, lv: 2, mo: ["Viverna", "Troll di roccia", "Ghoul"], n: "Aedirn, Lyria e Rivia", b: "Aedirn", g: "aedirn", col: "#c2834f", img: ufoto("1696613025739-7d22980e9f3f", 1200),
      chi: "Il re Demavend III a Vengerberg; la regina Meve in Lyria e Rivia",
      cap: "Vengerberg, e il lago di Rivia",
      terra: "Valli fertili, città di commerci e il lago di Rivia, che i nani di Mahakam chiamano casa quanto i loro monti.",
      oggi: "Vengerberg è una città di mercanti e di maghi. Una maga molto famosa ci è nata, e preferisce non parlarne.",
      teme: "Le viverne, i briganti delle valli e i debiti con i banchieri nani.",
      luoghi: "Vengerberg, Rivia, Lyria, la valle del Pontar" },
    { k: "skellige", fx: "rain", lv: 3, mo: ["Sirena", "Arpia", "Lupo mannaro"], n: "Le Isole Skellige", b: "Skellige", g: "skellige", col: "#6fa39c", img: ufoto("1570875450638-044bca38ec92", 1200),
      chi: "Il re Bran an Craite, a Kaer Trolde, e i jarl dei clan",
      cap: "Kaer Trolde, su Ard Skellig",
      terra: "Isole di roccia, drakkar, clan, foreste battute dal vento e templi alla dea Freya. Qui si giura sull'onore e si muore con l'ascia in mano.",
      oggi: "Eist Tuirseach, che le Skellige mandarono a Cintra come ambasciatore, ne è diventato il re. Le navi dei clan sono sempre più spesso nel porto della Leonessa.",
      teme: "Le sirene, le tempeste, le maledizioni e i clan rivali.",
      luoghi: "Ard Skellig, Kaer Trolde, Hindarsfjall, Spikeroog, il mare" },
    { k: "kovir", fx: "snow", lv: 1, mo: ["Troll di roccia", "Elementale di terra"], n: "Kovir e Poviss", b: "Kovir", g: "kovir", col: "#9a8ccc", img: ufoto("1551309292-e185c0b6e22a", 1200),
      chi: "Il re Esterad Thyssen",
      cap: "Pont Vanis, e Lan Exeter d'estate",
      terra: "Il nord del Nord: miniere, porti, banche e una neutralità che nessuno osa toccare, perché metà dei regni del Continente deve soldi a Kovir.",
      oggi: "Kovir presta oro a chiunque e non combatte per nessuno. Le sue miniere danno più ferro di tutto il resto del Nord messo insieme.",
      teme: "I crolli in miniera, gli elementali di roccia e i debitori insolventi.",
      luoghi: "Pont Vanis, Lan Exeter, le miniere di Poviss, la costa" },
    { k: "mahakam", fx: "embers", lv: 2, mo: ["Troll di roccia", "Basilisco", "Elementale di terra"], n: "Mahakam", b: "Mahakam", g: "mahakam", col: "#c49a5a", img: ufoto("1736664031253-d3581dbd9d07", 1200),
      chi: "Lo staroste dei nani, Brouver Hoog, e i clan delle gilde",
      cap: "Le forge del Monte Carbon",
      terra: "Le montagne dei nani: forge, miniere, birra scura e gallerie dove il giorno e la notte sono la stessa cosa. Qui nascono le lame migliori del mondo.",
      oggi: "Mahakam commercia con gli umani e se ne fida poco. I giovani nani scendono a valle a cercare fortuna, i vecchi scuotono la testa.",
      teme: "I crolli, le creature delle gallerie profonde e i prestiti non restituiti.",
      luoghi: "il Monte Carbon, le gallerie delle gilde, il passo di Mahakam" },
    { k: "brokilon", fx: "lights", lv: 3, mo: ["Leshen", "Demonio", "Nekker"], n: "Dol Blathanna e Brokilon", b: "Brokilon", g: "antichi", col: "#7fae6a", img: ufoto("1446104838475-bc6508184f08", 1200),
      chi: "Eithné, la Signora di Brokilon, sulle driadi; gli elfi ricordano quando la Valle dei Fiori era loro",
      cap: "Duén Canell, il cuore della foresta",
      terra: "La foresta delle driadi, dove chi entra senza invito non esce, e la Valle dei Fiori, l'antica terra degli elfi, oggi dei re umani.",
      oggi: "Le driadi non trattano con nessuno. Gli elfi delle montagne ricordano, e alcuni hanno smesso di aspettare.",
      teme: "Le frecce delle driadi, i leshen e i soldati che vogliono il legno di Brokilon.",
      luoghi: "Duén Canell, i confini di Brokilon, la Valle dei Fiori" },
    { k: "thanedd", fx: "sparks", lv: 1, mo: ["Golem", "Elementale di terra"], n: "Thanedd e Aretuza", b: "Thanedd", g: "magia", col: "#b59bd8", img: ufoto("1514539079130-25950c84af65", 1200),
      chi: "Il Capitolo della magia; ad Aretuza, la rettrice Tissaia de Vries",
      cap: "L'isola di Thanedd, davanti a Gors Velen",
      terra: "L'isola dei maghi: Aretuza, l'accademia dove le ragazze diventano maghe, il palazzo di Garstang dove si riunisce il Consiglio e la torre di Tor Lara.",
      oggi: "Il Capitolo si dice neutrale. Ogni re del Nord ha un mago di corte, e ogni mago di corte ha i suoi piani.",
      teme: "I re che non si fidano più dei maghi, e i maghi che non si fidano di nessuno.",
      luoghi: "Aretuza, Garstang, Tor Lara, Gors Velen" },
    { k: "nilfgaard", fx: "dust", lv: 1, mo: ["Bruxa", "Basilisco"], n: "L'Impero di Nilfgaard", b: "Nilfgaard", g: "nilfgaard", col: "#d6b54e", img: ufoto("1668605105253-ed4a17efbfbc", 1200),
      chi: "L'imperatore Emhyr var Emreis, che il Sud chiama il Fiammeggiante",
      cap: "La Città d'Oro, oltre l'Amell",
      terra: "L'impero del Sole: strade dritte, legioni ordinate, una burocrazia che non dimentica nulla e un sole d'oro su campo nero su ogni stendardo.",
      oggi: "L'imperatore è giovane, sul trono da pochi anni, e ha riportato l'ordine. Ora guarda a nord, e chi conosce le mappe sa che la prima porta del Nord si chiama Cintra.",
      teme: "Nulla, dicono a corte. Le spie del Nord dicono altro.",
      luoghi: "la Città d'Oro, Vicovaro, Etolia, le strade imperiali" },
    { k: "marche", fx: "dust", meteo: 1, lv: 2, mo: ["Bruxa", "Viverna", "Ghoul"], n: "Toussaint e le Marche del Sud", b: "Toussaint", g: "sud", col: "#c27a8c", img: ufoto("1667743537785-d07bd20653a9", 1200),
      chi: "La duchessa di Toussaint, e i re piccoli di Ebbing, Metinna, Nazair e Mag Turga",
      cap: "Beauclair, in Toussaint",
      terra: "Regni piccoli e antichi tra le montagne e l'Impero: vigne, cavalieri erranti, tornei e confini che cambiano a ogni generazione.",
      oggi: "Metà di questi regni paga già un tributo al Sole, l'altra metà finge di non saperlo. In Toussaint si fanno tornei, e si beve.",
      teme: "Le bruxe, le viverne, le tasse imperiali e i cavalieri annoiati.",
      luoghi: "Beauclair, Ebbing, Metinna, Nazair, Mag Turga" },
    { k: "sentiero", fx: "mist", meteo: 1, lv: 3, mo: ["Nekker", "Troll di roccia", "Ghoul", "Lupo mannaro"], n: "Il Sentiero", b: "Il Sentiero", g: "strade", col: "#a7a194", img: ufoto("1579551049826-7c13b6bc241c", 1200),
      chi: "Nessuno. È per questo che è pericoloso",
      cap: "Le locande dei crocevia",
      terra: "Le strade del Continente, le locande, i guadi, i crocevia con l'albero degli impiccati: tutto quello che sta tra un luogo e l'altro, dove aspettano i mostri e i contratti.",
      oggi: "I witcher sono sempre meno, i mostri no. Su ogni bacheca di villaggio c'è un avviso con una taglia.",
      teme: "Gli spettri di mezzogiorno, i nekker, i briganti e il prezzo di un letto per la notte.",
      luoghi: "le locande, i crocevia, i guadi, i boschi senza nome" },
    { k: "mappe", fx: "dust", lv: 4, mo: ["Basilisco", "Demonio", "Viverna"], n: "Oltre le mappe", b: "Oltre", g: "oltre", col: "#c79a62", img: ufoto("1621795307430-3ff25aa08945", 1200),
      chi: "Re lontani, khan, sultani e nessuno",
      cap: "Dove finiscono le carte del Nord",
      terra: "Zerrikania, Ofir, Haakland, il deserto di Korath, il Grande Mare: le terre che i mercanti raccontano e i cartografi disegnano a memoria.",
      oggi: "Dalle navi di Ofir arrivano spezie, sete e storie che nessuno può controllare.",
      teme: "I draghi, dicono. E le febbri del deserto.",
      luoghi: "Zerrikania, Ofir, Haakland, il deserto di Korath" },
    { k: "tempi", fx: "mist", lv: 1, mo: ["Qualunque cosa la memoria ricordi"], n: "Altri tempi", b: "Flashback", g: "tempo", col: "#a9a3b8", img: ufoto("1541675154750-0444c7d51e8e", 1200),
      chi: "Nessuno: qui si gioca il passato",
      cap: "Prima del 1262",
      terra: "Le giocate che raccontano il passato dei personaggi: l'infanzia, l'addestramento, i vecchi amori e le storie brevi che le ballate raccontano male.",
      oggi: "Anche il canone ha un prima. Qui si gioca, con le date ben scritte in testa.",
      teme: "Le contraddizioni con il presente.",
      luoghi: "ovunque, in qualunque anno" }
  ];
  var RK = {};
  REGNI.forEach(function (r, i) { r.i = i; RK[r.k] = r; });
  var PERICOLO = ["", "Bassa", "Media", "Alta", "Mortale"];
  var CONTINENTE = { k: "continente", n: "Il Continente", b: "Continente", col: "#c9c2b6", img: CITY.hero };

  /* ---------- le patrie: da dove viene un personaggio (campo Patria della scheda) ---------- */
  var PATRIE = [
    { k: "cintra", n: "Cintra", c: "#d3ad5c", re: /cintra|marnadal|attre|hochebuz/ },
    { k: "fiume", n: "Regni del fiume", c: "#7fa0b8", re: /sodden|brugge|verden|yaruga/ },
    { k: "redania", n: "Redania", c: "#c25458", re: /redania|redan|novigrad|oxenfurt|tretogor/ },
    { k: "temeria", n: "Temeria", c: "#6f8fc9", re: /temeria|temer|vizima|maribor|ellander|velen/ },
    { k: "kaedwen", n: "Kaedwen", c: "#9fb3c4", re: /kaedwen|ard carraigh|ban ard|kaer morhen/ },
    { k: "aedirn", n: "Aedirn e Rivia", c: "#c2834f", re: /aedirn|vengerberg|lyria|rivia/ },
    { k: "skellige", n: "Skellige", c: "#6fa39c", re: /skellig|kaer trolde|hindarsfjall|an craite|tuirseach/ },
    { k: "kovir", n: "Kovir e Poviss", c: "#9a8ccc", re: /kovir|poviss|lan exeter|pont vanis|hengfors/ },
    { k: "mahakam", n: "Mahakam", c: "#c49a5a", re: /mahakam|carbon/ },
    { k: "antichi", n: "Brokilon e le valli", c: "#7fae6a", re: /brokilon|dol blathanna|valle dei fiori|duen canell|blu|azzurr/ },
    { k: "nilfgaard", n: "Nilfgaard", c: "#d6b54e", re: /nilfgaard|nilfgaardian|citta d.oro|vicovaro|etolia|gemmera/ },
    { k: "sud", n: "Il Sud", c: "#c27a8c", re: /toussaint|beauclair|ebbing|metinna|nazair|mag turga|maecht/ },
    { k: "oltre", n: "Oltre le mappe", c: "#c79a62", re: /zerrikan|ofir|haakland|korath|zangvebar/ }
  ];
  var PK = {};
  PATRIE.forEach(function (p) { PK[p.k] = p; });

  /* le ore del Continente: le scandisce il sole sopra Cintra */
  var ORE = [
    { k: "alba", da: 5, a: 9, n: "l'alba", luce: "rosa" },
    { k: "giorno", da: 9, a: 17, n: "il giorno", luce: "oro" },
    { k: "vespro", da: 17, a: 21, n: "il vespro", luce: "ambra" },
    { k: "notte", da: 21, a: 29, n: "la notte, l'ora dei mostri", luce: "argento" }
  ];
  function oraDi(d) {
    var h = d.getHours(); if (h < 5) h += 24;
    for (var i = 0; i < ORE.length; i++) if (h >= ORE[i].da && h < ORE[i].a) return ORE[i];
    return ORE[3];
  }
  var STAGIONI = {
    inverno: { k: "inverno", n: "Inverno", fino: "fine febbraio", t: "Neve sui passi, lupi alle porte, i witcher a svernare." },
    primavera: { k: "primavera", n: "Primavera", fino: "fine maggio", t: "Fango sulle strade, fiori nei campi, le prime carovane." },
    estate: { k: "estate", n: "Estate", fino: "fine agosto", t: "Il grano alto, le fiere, i tornei e le zanzare delle paludi." },
    autunno: { k: "autunno", n: "Autunno", fino: "fine novembre", t: "Il raccolto, le nebbie, la vendemmia e le notti più lunghe." }
  };
  function stagioneDi(d) {
    var m = d.getMonth();
    return STAGIONI[m === 11 || m < 2 ? "inverno" : m < 5 ? "primavera" : m < 8 ? "estate" : "autunno"];
  }
  /* l'anno del gioco: lo decide lo staff nel riquadro homepage (data-anno); di base il 1262 */
  var ANNO = 1262;
  function annoDi() { return ANNO; }
  /* le feste antiche del Continente */
  var FESTE = [
    [2, 1, "Imbaelk, la festa della luce che torna"], [3, 21, "Birke, l'equinozio di primavera"], [4, 30, "La notte di Belleteyn"],
    [6, 21, "Midaëte, il solstizio d'estate"], [8, 1, "Lammas, la festa del raccolto"], [9, 22, "Velen, l'equinozio d'autunno"],
    [10, 31, "La notte di Saovine"], [12, 21, "Midinváerne, il solstizio d'inverno"]
  ];
  function prossimaFesta(d) {
    var best = null;
    FESTE.forEach(function (f) {
      var x = new Date(d.getFullYear(), f[0] - 1, f[1], 21, 0, 0);
      if (x < d - 6 * 3600e3) x = new Date(d.getFullYear() + 1, f[0] - 1, f[1], 21, 0, 0);
      if (!best || x < best.d) best = { d: x, n: f[2] };
    });
    return best;
  }
  var MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

  /* ---------- il sistema: The Witcher, gioco di ruolo. Nove statistiche, da 1 a 10 ---------- */
  var STATS = [
    ["int", "INT", "Intelligenza", "capire, notare, studiare"],
    ["rif", "RIF", "Riflessi", "combattere, schivare, reagire"],
    ["des", "DES", "Destrezza", "tirare, arrampicarsi, essere precisi"],
    ["fis", "FIS", "Fisico", "forza e resistenza"],
    ["vel", "VEL", "Velocità", "correre e inseguire"],
    ["emp", "EMP", "Empatia", "piacere, convincere, capire gli altri"],
    ["man", "MAN", "Manualità", "costruire, riparare, curare"],
    ["vol", "VOL", "Volontà", "coraggio, magia, non cedere"],
    ["for", "FOR", "Fortuna", "punti da spendere sui tiri"]
  ];
  var SK = {};
  STATS.forEach(function (s) { SK[s[0]] = s; });
  /* le abilità, con la loro statistica */
  var ABIL = [
    ["Accortezza", "int", "Notare dettagli, trappole, cose fuori posto."], ["Bestiario", "int", "Sapere tutto dei mostri: abitudini e punti deboli."],
    ["Commercio", "int", "Contrattare, valutare, sapere chi compra che cosa."], ["Deduzione", "int", "Mettere insieme gli indizi."],
    ["Etichetta", "int", "Muoversi a corte senza offendere nessuno."], ["Insegnamento", "int", "Trasmettere un'abilità a qualcun altro."],
    ["Istruzione", "int", "Storia, legge, geografia, numeri."], ["Lingua Antica", "int", "La lingua degli elfi."],
    ["Lingua Comune", "int", "La lingua del Nord."], ["Lingua Nanica", "int", "La lingua dei nani."],
    ["Scaltrezza", "int", "Sapere come va la strada: chi chiamare, dove non andare."], ["Sopravvivenza", "int", "Orientarsi, cacciare, accendere un fuoco sotto la pioggia."],
    ["Tattica", "int", "Leggere una battaglia e prevedere il nemico."],
    ["Armi in Asta", "rif", "Lance, alabarde, bastoni."], ["Cavalcare", "rif", "Stare in sella, anche al galoppo e in battaglia."],
    ["Eludere", "rif", "Schivare, gettarsi a terra, scansarsi."], ["Lame Corte", "rif", "Pugnali e coltelli."],
    ["Mischia", "rif", "Asce, mazze, martelli."], ["Navigazione", "rif", "Governare una barca o una nave."],
    ["Rissa", "rif", "Pugni, calci, prese."], ["Scherma", "rif", "Le spade, di ogni misura."],
    ["Archi", "des", "Tirare con l'arco."], ["Atletica", "des", "Arrampicarsi, saltare, lanciare."], ["Balestre", "des", "Tirare con la balestra."],
    ["Nascondersi", "des", "Muoversi senza farsi vedere né sentire."], ["Rapidità di Mano", "des", "Borseggi, trucchi, oggetti che spariscono."],
    ["Prestanza", "fis", "Sollevare, spingere, sfondare."], ["Tempra", "fis", "Resistere a fame, freddo, veleni e malattie."],
    ["Autorità", "emp", "Guidare gli altri, anche quando hanno paura."], ["Belle Arti", "emp", "Dipingere, scolpire, comporre."],
    ["Carisma", "emp", "Piacere alla gente."], ["Eleganza", "emp", "Vestirsi e comportarsi come qualcuno che conta."],
    ["Esibirsi", "emp", "Cantare, suonare, recitare."], ["Gioco d'Azzardo", "emp", "Dadi, carte, gwent. E barare."],
    ["Inganno", "emp", "Mentire bene."], ["Persuasione", "emp", "Convincere con le parole giuste."],
    ["Seduzione", "emp", "Convincere con tutto il resto."], ["Sensibilità", "emp", "Capire che cosa prova qualcuno, e se mente."],
    ["Alchimia", "man", "Pozioni, decotti, bombe, veleni."], ["Camuffare", "man", "Trucco e travestimento."],
    ["Costruire Trappole", "man", "Trappole e congegni."], ["Falsificare", "man", "Firme, sigilli, lettere false."],
    ["Manifattura", "man", "Forgiare, cucire, costruire."], ["Pronto Soccorso", "man", "Fermare un'emorragia, steccare un braccio."],
    ["Scassinare", "man", "Aprire serrature."],
    ["Coraggio", "vol", "Non scappare."], ["Intessere Fatture", "vol", "Le maledizioni e le fatture."],
    ["Intimidire", "vol", "Far scappare gli altri."], ["Lanciare Incantesimi", "vol", "Incantesimi, segni e invocazioni."],
    ["Officiare Rituali", "vol", "I riti lunghi: cerchi, offerte, evocazioni."], ["Resistere a Coercizioni", "vol", "Non cedere a interrogatori e pressioni."],
    ["Resistere alla Magia", "vol", "Scrollarsi di dosso un incantesimo."]
  ];
  var AK = {};
  ABIL.forEach(function (a) { AK[norm(a[0])] = { n: a[0], s: a[1], d: a[2] }; });
  AK.lotta = AK.rissa; AK.gwent = AK["gioco d azzardo"];
  function findAbil(word) {
    var w = norm(word);
    if (!w || w.length < 3) return null;
    if (AK[w]) return AK[w];
    for (var k in AK) if (k.indexOf(w) === 0) return AK[k];
    return null;
  }
  /* le professioni del gioco di ruolo, con il Vigore e l'abilità esclusiva */
  var PROF = [
    { k: "armigero", n: "Armigero", vig: 0, ex: "Duro come una Roccia", g: "Soldati, mercenari, guardie, cavalieri senza terra: chi vive di spada." },
    { k: "artigiano", n: "Artigiano", vig: 0, ex: "Riparazione Rapida", g: "Fabbri, armaioli, sarti, costruttori: chi fa le cose che gli altri usano." },
    { k: "bardo", n: "Bardo", vig: 0, ex: "Busking", g: "Poeti, cantastorie, menestrelli: chi conosce tutti e da tutti è conosciuto." },
    { k: "criminale", n: "Criminale", vig: 0, ex: "Paranoia Pratica", g: "Ladri, contrabbandieri, ricettatori, assassini: la gente della notte." },
    { k: "mago", n: "Mago", vig: 5, ex: "Arte del Mago", g: "Maghe e maghi delle accademie, streghe di villaggio, druidi: chi sente il Caos e lo piega." },
    { k: "medico", n: "Medico", vig: 0, ex: "Mani Guaritrici", g: "Cerusici, levatrici, erboristi, studenti di Oxenfurt: chi tiene in vita gli altri." },
    { k: "mercante", n: "Mercante", vig: 0, ex: "Cosmopolita", g: "Mercanti, banchieri, carovanieri: chi conosce il prezzo di tutto." },
    { k: "prete", n: "Prete", vig: 2, ex: "Iniziato degli Dei", g: "Sacerdotesse di Melitele, druidi, preti del Fuoco Eterno: chi parla con gli dèi, o crede di farlo." },
    { k: "witcher", n: "Witcher", vig: 2, ex: "Arte del Witcher", g: "Mutati, addestrati per uccidere mostri. Pochi, temuti, pagati male." }
  ];
  var PFK = {};
  PROF.forEach(function (p) { PFK[p.k] = p; });
  function findProf(t) {
    var n = norm(t);
    if (!n) return null;
    if (/soldat|mercenar|cavalier|guardia|uomo d.arme/.test(n)) return PFK.armigero;
    if (/maga|strega|druid|incantat|stregon/.test(n)) return PFK.mago;
    if (/sacerdot|prete|sacerdotessa/.test(n)) return PFK.prete;
    for (var i = 0; i < PROF.length; i++) if (n.indexOf(PROF[i].k) >= 0) return PROF[i];
    return null;
  }
  var RAZZE = ["Umano", "Elfo", "Nano", "Witcher", "Halfling", "Mezzelfo"];
  var SCUOLE = ["del Lupo", "del Gatto", "del Grifone", "della Vipera", "dell'Orso", "della Manticora"];

  /* ---------- il modello di scheda ---------- */
  var MODELLO = [
    "Nome: ",
    "Titolo: ",
    "Età: ",
    "Razza: Umano / Elfo / Nano / Witcher / Halfling / Mezzelfo",
    "Patria: Cintra / Redania / Temeria / Kaedwen / Aedirn / Skellige / Kovir / Nilfgaard / Mahakam / Brokilon / ...",
    "Professione: Armigero / Artigiano / Bardo / Criminale / Mago / Medico / Mercante / Prete / Witcher",
    "Scuola: (solo per i witcher: del Lupo, del Gatto, del Grifone, della Vipera, dell'Orso)",
    "Prestavolto: ",
    "Ritratto: https://",
    "Citazione: ",
    "Giocatore: ",
    "",
    "Statistiche: INT 5, RIF 5, DES 5, FIS 5, VEL 5, EMP 5, MAN 5, VOL 5, FOR 5",
    "",
    "Abilità: Accortezza 4, Scherma 3, Eludere 3, ...",
    "Abilità esclusive: (quella della professione, con il suo valore)",
    "Magie: (incantesimi, segni, invocazioni, rituali, fatture: solo se il personaggio ne ha)",
    "Equipaggiamento: ",
    "Corone: 100",
    "",
    "Aspetto:",
    "Com'è, come si veste, che cosa si nota per primo.",
    "",
    "Carattere:",
    "Pregi, difetti, paure, desideri.",
    "",
    "Storia:",
    "Da dove viene, che cosa ha fatto fino al 1262, che cosa vuole.",
    "",
    "Legami:",
    "Persone importanti, alleati, nemici."
  ].join("\n");
