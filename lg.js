/* LILAC & GOOSEBERRIES - Il Continente, 1262. Motore del forum (witcherprove.forumfree.it).
   Codice di Skylark. Gioco amatoriale e non ufficiale ispirato a The Witcher (Andrzej Sapkowski),
   sistema: The Witcher - Gioco di Ruolo (R. Talsorian Games), riassunto con parole nostre.
   Stessa impaginazione di Oltre la Foschia, Cronache dei Sette Regni e Prythian.
   Con localStorage "um:dev" = "1" il motore si ferma: serve per provare una copia nuova. */
(function () {
  "use strict";
  var W = window, d = document, H = d.documentElement;
  var UM = W.UM = W.UM || {};
  if (UM.started) return;
  try { if (localStorage.getItem("um:dev") === "1" && !UM.dev) return; } catch (e) {}
  UM.started = 1;

  /* ---------- attrezzi ---------- */
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function el(tag, cls, html) {
    var e = d.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, " ").replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
  }
  function param(name, url) {
    var m = String(url || location.search).match(new RegExp("[?&]" + name + "=([^&#]*)"));
    return m ? decodeURIComponent(m[1]) : "";
  }
  function num(t) { var m = String(t || "").replace(/\./g, "").match(/-?\d+/); return m ? +m[0] : 0; }
  var ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];
  var store = {
    get: function (k, ttl) {
      try { var o = JSON.parse(localStorage.getItem("um:" + k)); if (o && (!ttl || Date.now() - o.t < ttl)) return o.v; } catch (e) {}
      return null;
    },
    set: function (k, v) { try { localStorage.setItem("um:" + k, JSON.stringify({ t: Date.now(), v: v })); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem("um:" + k); } catch (e) {} },
    wipe: function (pre) { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("um:" + pre) === 0) localStorage.removeItem(k); }); } catch (e) {} }
  };
  /* le pagine del forum sono in windows-1252 */
  function getDoc(url) {
    return fetch(url, { credentials: "same-origin" })
      .then(function (r) { return r.arrayBuffer(); })
      .then(function (b) { return new DOMParser().parseFromString(new TextDecoder("windows-1252").decode(b), "text/html"); });
  }
  /* dadi uguali per tutti: il seme e' il numero del messaggio */
  function seeded(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
      var t = (h ^= h >>> 16) >>> 0;
      return t / 4294967296;
    };
  }
  function onScroll(fn) {
    var busy = false;
    W.addEventListener("scroll", function () {
      if (busy) return;
      busy = true;
      requestAnimationFrame(function () { busy = false; fn(); });
    }, { passive: true });
    fn();
  }
  function ready(fn) { if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", fn); else fn(); }
  function plural(n, a, b) { return n + " " + (n === 1 ? a : b); }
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

  /* ======================================================================
     CONFIGURAZIONE: sezioni, foto, icone
     ====================================================================== */
  /* i numeri delle sezioni del forum (ForumFree): {"bacheca": "65102892", "tomo": "65102896", "presentazioni": "65102893", "alleanze": "65102894", "schedario": "65123466", "libro": "65123482", "attesa": "65123483", "ritratti": "65123484", "legami": "65123485", "cintra": "65123541", "fiume": "65123542", "thanedd": "65123543", "kaermorhen": "65123544", "tempi": "65123545", "redania": "65123467", "temeria": "65123468", "kaedwen": "65123469", "aedirn": "65123470", "skellige": "65123471", "kovir": "65123472", "mahakam": "65123473", "brokilon": "65123474", "nilfgaard": "65123475", "marche": "65123476", "sentiero": "65123477", "mappe": "65123478", "chiacchiere": "65123479", "giochi": "65123480", "concluse": "65123481"} li scrive build.py */
  var S = {"bacheca": "65102892", "tomo": "65102896", "presentazioni": "65102893", "alleanze": "65102894", "schedario": "65123466", "libro": "65123482", "attesa": "65123483", "ritratti": "65123484", "legami": "65123485", "cintra": "65123541", "fiume": "65123542", "thanedd": "65123543", "kaermorhen": "65123544", "tempi": "65123545", "redania": "65123467", "temeria": "65123468", "kaedwen": "65123469", "aedirn": "65123470", "skellige": "65123471", "kovir": "65123472", "mahakam": "65123473", "brokilon": "65123474", "nilfgaard": "65123475", "marche": "65123476", "sentiero": "65123477", "mappe": "65123478", "chiacchiere": "65123479", "giochi": "65123480", "concluse": "65123481"};
  var FORUM_CID = "1087346";

  var PH = {
    bacheca: ufoto("1566232137428-27dd00f5c6bd", 600), tomo: ufoto("1697029749544-ffa7f15f9dd0", 600), presentazioni: ufoto("1661794391230-cc39400496bc", 600),
    alleanze: ufoto("1764878239410-269d76d96b3b", 600), attesa: ufoto("1754905947355-53b3e9192031", 600), libro: ufoto("1685478236879-54b404c05b74", 600),
    ritratti: ufoto("1446553009413-64b9505cacb0", 600), legami: ufoto("1788032008128-23291ef60c78", 600), schedario: ufoto("1685478237597-4b55e1105baf", 600),
    chiacchiere: ufoto("1635971957909-e3d17895d796", 600), giochi: ufoto("1561323587-7464f7689886", 600), concluse: ufoto("1491841651911-c44c30c34548", 600)
  };

  /* ogni sezione: chiave, nome, riga breve, icona */
  var SEC = {}, BYID = {};
  [
    ["bacheca", "Bacheca", "Bandi dello staff, eventi, assenze e presentazioni: chi arriva dice qui il proprio nome.", "board"],
    ["tomo", "Il Tomo", "Il manuale: il mondo nel 1262, le regole, il sistema.", "book"],
    ["presentazioni", "Presentazioni", "Chi arriva al fuoco dice il proprio nome: ora si fa in Bacheca.", "candle"],
    ["alleanze", "Alleanze", "Forum amici, partner e banner.", "seal"],
    ["schedario", "Lo Schedario", "Schede, volti e legami.", "scroll"],
    ["attesa", "Schede in revisione", "Le schede da leggere e approvare.", "quill"],
    ["libro", "Schede approvate", "I personaggi in gioco, con il sigillo.", "scroll"],
    ["ritratti", "Prestavolti", "I volti prenotati.", "mask"],
    ["legami", "Richieste e legami", "Fratelli, rivali, vecchie fiamme, compagni di strada.", "heart"],
    ["cintra", "Cintra", "La corte della Leonessa, il porto e la Valle del Marnadal.", "crown"],
    ["fiume", "Sodden, Brugge e Verden", "I regni del fiume, fino ai confini di Brokilon.", "river"],
    ["redania", "Redania e Novigrad", "Il regno più grande del Nord e la città più ricca del mondo.", "tower"],
    ["temeria", "Temeria", "Vizima, i gigli d'argento e le paludi di Velen.", "tower"],
    ["kaedwen", "Kaedwen", "Ard Carraigh, Ban Ard e le Montagne Azzurre.", "mountain"],
    ["kaermorhen", "Kaer Morhen", "La rocca dei witcher del Lupo, dove si torna d'inverno.", "medal"],
    ["aedirn", "Aedirn, Lyria e Rivia", "Vengerberg, le valli e il lago di Rivia.", "tower"],
    ["skellige", "Le Isole Skellige", "Clan, drakkar e scogliere.", "ship"],
    ["kovir", "Kovir e Poviss", "Miniere, banche e neutralità.", "coin"],
    ["mahakam", "Mahakam", "Le montagne e le forge dei nani.", "hammer"],
    ["brokilon", "Dol Blathanna e Brokilon", "La foresta delle driadi e la Valle dei Fiori.", "tree"],
    ["thanedd", "Thanedd e Aretuza", "L'isola dei maghi e la loro accademia.", "star"],
    ["nilfgaard", "L'Impero di Nilfgaard", "Il Sole, oltre le montagne.", "sun"],
    ["marche", "Toussaint e le Marche del Sud", "Vigne, tornei e regni piccoli.", "flag"],
    ["sentiero", "Il Sentiero", "Strade, locande, crocevia e contratti.", "road"],
    ["mappe", "Oltre le mappe", "Zerrikania, Ofir e le terre dei racconti.", "compass"],
    ["tempi", "Altri tempi", "Flashback e ricordi: le storie prima del 1262.", "clock"],
    ["chiacchiere", "Chiacchiere", "Fuori dal gioco: libri, serie, giochi, davanti a un boccale.", "chat"],
    ["giochi", "Giochi e contest", "Sfide tra una giocata e l'altra. Gwent compreso.", "dice"],
    ["concluse", "Giocate concluse", "Storie finite, rilegate e conservate.", "book"]
  ].forEach(function (r) {
    var g = RK[r[0]];
    SEC[r[0]] = { k: r[0], id: S[r[0]] || "", n: r[1], s: r[2], ic: r[3], img: g ? g.img : PH[r[0]], col: g ? g.col : "", regno: g || null };
    if (S[r[0]]) BYID[S[r[0]]] = SEC[r[0]];
  });
  var CATS = [
    { k: "locanda", n: "La Locanda", sub: "per chi arriva", ids: ["bacheca", "tomo", "alleanze"] },
    { k: "schedario", n: "Lo Schedario", sub: "nomi, volti e legami", ids: ["attesa", "libro", "ritratti", "legami"] },
    { k: "nord", n: "I Regni Settentrionali", sub: "dal mare di Skellige alle forge di Mahakam", ids: ["redania", "temeria", "kaedwen", "aedirn", "cintra", "kovir", "skellige", "fiume", "mahakam"] },
    { k: "oltre", n: "Oltre i Regni", sub: "l'Impero, le foreste antiche, la strada e il passato", ids: ["nilfgaard", "marche", "brokilon", "sentiero", "mappe", "tempi"] },
    { k: "fuori", n: "Fuori dal gioco", sub: "accanto al fuoco", ids: ["chiacchiere", "giochi", "concluse"] }
  ];
  /* le sottosezioni dei regni: un luogo dentro un altro (su ForumFree sono sottosezioni vere) */
  var PARENT = { thanedd: "temeria", kaermorhen: "kaedwen" };
  var SUBS = {};
  Object.keys(PARENT).forEach(function (k) { (SUBS[PARENT[k]] = SUBS[PARENT[k]] || []).push(k); });
  var CATOF = {};
  CATS.forEach(function (c) { c.ids.forEach(function (k) { CATOF[k] = c; }); });
  CATOF.schedario = CATS[1];
  CATOF.presentazioni = CATS[0];
  Object.keys(PARENT).forEach(function (k) { CATOF[k] = CATOF[PARENT[k]]; });
  /* i forum alleati: { nome, link, banner } (i riquadri vuoti dicono "Il tuo banner qui") */
  var PARTNERS = [];
  var GAMEK = {};
  REGNI.forEach(function (r) { GAMEK[r.k] = 1; });
  function secOf(id) { return BYID[id] || null; }
  function isGame(id) { var s = BYID[id]; return !!(s && GAMEK[s.k]); }
  function fHref(k) { return SEC[k] && SEC[k].id ? "/?f=" + SEC[k].id : "#"; }

  /* ---------- icone (disegnate per il forum, tratto sottile) ---------- */
  var IC = {
    map: '<path d="M3.5 6.5 9 4l6 2.5 5.5-2.5v13L15 19.5 9 17l-5.5 2.5Z"/><path d="M9 4v13M15 6.5v13"/><path d="m16.6 9.4 2 2m0-2-2 2"/><path d="M5.6 15.5c1-1.4 2-1.8 3.4-1.4" stroke-dasharray="1.2 1.6"/>',
    home: '<path d="M5.5 21V9.5h1.8V6.5h2.1v2h1.6v-2h2v2h1.6v-2h2.1v3h1.8V21"/><path d="M3.5 21h17M10.3 21v-3.4a1.7 1.7 0 0 1 3.4 0V21M12 6.5V2.6l3.6 1.3L12 5.2M8.4 13h1.2M14.4 13h1.2"/>',
    book: '<path d="M5 4.5h11.5a2 2 0 0 1 2 2v13.5H7a2 2 0 0 1-2-2Z"/><path d="M5 17.5a2 2 0 0 1 2-2h11.5M18.5 8h1.8v3.4h-1.8"/><path d="m11.7 6.4 1.9 2.9-1.9 2.9-1.9-2.9Z"/>',
    seal: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><path d="M12 9.3v5.4M9.3 12h5.4"/>',
    mask: '<ellipse cx="12" cy="12" rx="6.6" ry="8.6"/><ellipse cx="12" cy="12" rx="8.6" ry="10.4" stroke-dasharray="1.4 2.2"/><circle cx="12" cy="9.6" r="2.4"/><path d="M8.2 17.2c.8-2 2.2-3 3.8-3s3 1 3.8 3"/>',
    quill: '<path d="M20.5 3C13.5 4 9.8 8.2 8.4 14.4"/><path d="M20.5 3c-.8 4.6-3.5 7.8-10 8.8M10.6 9.4l3 .2M8.4 14.4l-.6 1.8"/><path d="M3.5 16.5h8l-1.2 4.5H4.7Z"/><path d="M5 16.5c0-1.2.9-1.8 2.5-1.8s2.5.6 2.5 1.8"/>',
    scroll: '<path d="M7 3.5h11a2 2 0 0 1 2 2v11.5M7 3.5a2 2 0 0 0-2 2v12.5a2.5 2.5 0 0 0 2.5 2.5H18a2 2 0 0 0 2-2V17h-9.5v1.5A2.5 2.5 0 0 1 8 21M7 3.5a2 2 0 0 1 2 2V7H5"/><path d="M11.5 8.5h5M11.5 11.2h3"/><circle cx="16" cy="13.6" r="1.7"/>',
    crown: '<path d="M3.5 17.5 5 8l4.5 4.8L12 5.5l2.5 7.3L19 8l1.5 9.5Z"/><path d="M3.5 20.5h17"/>',
    candle: '<path d="M9.5 10h5v11h-5Z"/><path d="M12 2.8c1.6 1.6 2 3.6 0 5.4-2-1.8-1.6-3.8 0-5.4Z"/>',
    key: '<circle cx="7.4" cy="7.6" r="3.9"/><circle cx="7.4" cy="7.6" r="1.4"/><path d="m10.2 10.4 10 10M16.6 16.8l2-2M14.2 14.4l1.7-1.7M18.9 19.1l1.5-1.5"/>',
    eye: '<path d="M2 12c2.6-4.4 6-6.6 10-6.6S19.4 7.6 22 12c-2.6 4.4-6 6.6-10 6.6S4.6 16.4 2 12Z"/><circle cx="12" cy="12" r="3"/><path d="M12 9v6"/>',
    heart: '<path d="M12 20.2C5 15.2 3 12 3 8.8 3 6.4 4.8 4.8 7 4.8c2 0 3.6 1.2 5 3.2 1.4-2 3-3.2 5-3.2 2.2 0 4 1.6 4 4 0 3.2-2 6.4-9 11.4Z"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 19.5c.4-3.4 2.6-5.2 6-5.2s5.6 1.8 6 5.2"/><circle cx="17" cy="9" r="2.4"/><path d="M15.8 14.4c2.8.2 4.6 1.8 5.2 4.6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/>',
    bell: '<path d="M12 2.8v1.7M6.5 17v-5.5a5.5 5.5 0 0 1 11 0V17l1.6 2H4.9Z"/><path d="M10.4 21.2h3.2M9 9.5c.6-1.2 1.6-1.9 3-2"/>',
    sword: '<path d="M5 19 18.5 5.5M15 4h5v5M3.5 16.5l4 4M3 21l2-2"/>',
    swords: '<path d="M4 4l11 11M12.6 17.4l4.8-4.8M15 15l3.4 3.4M20 4 9 15M6.6 12.6l4.8 4.8M9 15l-3.4 3.4M4 4h2.6M4 4v2.6M20 4h-2.6M20 4v2.6"/><circle cx="19.2" cy="19.2" r="1.2"/><circle cx="4.8" cy="19.2" r="1.2"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8.2-8 9-4.5-.8-8-4-8-9V6Z"/><path d="M12 3v18M4.2 11.5h15.6"/>',
    tower: '<path d="M7 21V8.5L5.5 7V3.5h2.2V5h2V3.5h4.6V5h2V3.5h2.2V7L17 8.5V21Z"/><path d="M4 21h16M10.5 21v-3.5a1.5 1.5 0 0 1 3 0V21M11 11h2"/>',
    mountain: '<path d="M2.5 20 9 8.5l3.6 6 2.9-4.3L21.5 20Z"/><path d="m7.4 11.4 1.6 1.4 1.6-1.2"/>',
    tree: '<path d="M12 21v-4.5M12 3 6 11h2.8L5 16.5h14L15.2 11H18Z"/>',
    ship: '<path d="M3 15.5h18l-2.4 4H5.4Z"/><path d="M12 15.5V3.5M12 4.5l6.5 9H12M12 6.5 6.5 13.5H12"/>',
    river: '<path d="M3 7c3-2 6 2 9 0s6-2 9 0M3 12c3-2 6 2 9 0s6-2 9 0M3 17c3-2 6 2 9 0s6-2 9 0"/>',
    coin: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.2"/><path d="M12 9.4v5.2"/>',
    hammer: '<path d="M13.5 6.5 9 2.8 5.5 6.3l4.4 4.2M9.9 10.5 19.5 20M13.5 6.5l3-3 4 4-3 3Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    flag: '<path d="M5.5 21V3.5M5.5 4.5H18l-2.8 4 2.8 4H5.5"/>',
    road: '<path d="M8.5 3 4 21M15.5 3 20 21M12 4.5v2.5M12 10v3M12 16.5V20"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/>',
    chat: '<path d="M6 7.8h9.2V20H6Z"/><path d="M15.2 10.4h2.4a2 2 0 0 1 2 2v2.8a2 2 0 0 1-2 2h-2.4"/><path d="M5.4 7.8c-.2-1.9 1.2-3.1 2.8-2.7.8-1.5 3-1.7 4.2-.5 1.6-.4 3 .6 2.9 2.4"/><path d="M8.8 11v6M12.4 11v6"/>',
    dice: '<path d="M12 2.8 20.5 8v8L12 21.2 3.5 16V8Z"/><path d="M3.5 8 12 12.6 20.5 8M12 12.6v8.6"/><path d="M9.6 6.4h4.8"/>',
    flask: '<path d="M9.5 3.5h5M10.5 3.5v5L5.2 18a2 2 0 0 0 1.8 2.9h10A2 2 0 0 0 18.8 18l-5.3-9.5v-5"/><path d="M7.5 14h9"/>',
    skull: '<path d="M12 3.5c-4.4 0-7.5 3-7.5 7.3 0 2.5 1.2 4.2 3 5.2V19h9v-3c1.8-1 3-2.7 3-5.2 0-4.3-3.1-7.3-7.5-7.3Z"/><circle cx="9.2" cy="11" r="1.6"/><circle cx="14.8" cy="11" r="1.6"/><path d="M10.5 19v-2M13.5 19v-2"/>',
    claws: '<path d="M5 20c2-5 2.5-10 1-16M10.5 20c1.5-5 1.8-10 .5-16M16 20c1-5 1.2-10 0-16"/>',
    flame: '<path d="M12 2.5c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9.5Z"/>',
    pin: '<path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.8" r="2.3"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
    cloud: '<path d="M7 18.5h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.4A3.3 3.3 0 0 0 7 18.5Z"/>',
    snow: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
    bolt: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6l1-8Z"/>',
    rain: '<path d="M7 15.5h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.4A3.3 3.3 0 0 0 7 15.5ZM9 18l-1 3M13 18l-1 3M17 18l-1 3"/>',
    fog: '<path d="M4 9h16M2.5 13h19M5 17h14"/>',
    wind: '<path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h8"/>',
    star: '<path d="M12 3 14 10l7 2-7 2-2 7-2-7-7-2 7-2Z"/>',
    moon: '<path d="M20 14.6A8.2 8.2 0 1 1 9.4 4a6.6 6.6 0 0 0 10.6 10.6Z"/>',
    search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 6 6"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrow: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
    left: '<path d="M19.5 12h-15M10.5 6l-6 6 6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V4.5H4.5V16H8"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="1"/><path d="m3.6 6.4 8.4 6.6 8.4-6.6"/><circle cx="12" cy="14.6" r="2.1"/><path d="M11.2 16.4l-.8 2.1M12.8 16.4l.8 2.1"/>',
    feather: '<path d="M20 4c-6 0-11 5-12 12l-3 4M8 16c4 0 8-2 10-6"/>',
    bag: '<path d="M5 9.5h14l-1.2 11H6.2Z"/><path d="M8.5 9.5V7a3.5 3.5 0 0 1 7 0v2.5M5 13h14"/>',
    tracks: '<ellipse cx="8" cy="15.5" rx="2.6" ry="3.2"/><circle cx="5" cy="10.5" r="1.1"/><circle cx="7.4" cy="9.2" r="1.1"/><circle cx="9.9" cy="9.6" r="1.1"/><ellipse cx="16.5" cy="8" rx="2.3" ry="2.8"/><circle cx="14" cy="3.8" r="1"/><circle cx="16.2" cy="2.8" r=".95"/><circle cx="18.4" cy="3.4" r=".95"/>',
    drop: '<path d="M12 3c3 4.2 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.8 6-11Z"/><path d="M9.2 14.5a2.8 2.8 0 0 0 2.4 2.8"/>',
    board: '<path d="M4.5 21V6.5M19.5 21V6.5M2.8 7.2 12 3l9.2 4.2"/><path d="M6.4 9h11.2v7.8H6.4Z"/><path d="M8 10.6h3.4v4.2H8ZM12.8 10.6h3.2v2.8h-3.2Z"/><path d="M9.7 10.6v-.8M14.4 10.6v-.8"/>',
    user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.6 20.5c.6-3.9 3.4-6 7.4-6s6.8 2.1 7.4 6"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m13.4 6.6 4 4"/>',
    img: '<rect x="3.5" y="4.5" width="17" height="15" rx="1"/><circle cx="9" cy="10" r="2"/><path d="m20.5 16-5-5-9 8.5"/>',
    gear: '<circle cx="12" cy="12" r="3.1"/><circle cx="12" cy="12" r="6.4"/><path d="M12 2.6v3M12 18.4v3M2.6 12h3M18.4 12h3M5.4 5.4l2.1 2.1M16.5 16.5l2.1 2.1M5.4 18.6l2.1-2.1M16.5 7.5l2.1-2.1"/>',
    out: '<path d="M14.5 4H19v16h-4.5"/><path d="M10 16.5 14.5 12 10 7.5M14.5 12H3.5"/>',
    folder: '<path d="M3.5 6.5h6l2 2h9v11h-17Z"/>',
    lock: '<rect x="5" y="11" width="14" height="9.5" rx="1"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11M12 14.5V17"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 10.5v6M14 10.5v6"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.2 3.8 8.5s-1.2 6.1-3.8 8.5M12 3.5C9.4 5.9 8.2 8.7 8.2 12s1.2 6.1 3.8 8.5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    text: '<path d="M5 6.5V5h14v1.5M12 5v14M9 19h6"/>',
    lantern: '<path d="M9 4h6M12 2.5V4M8 7h8l1 2v8l-1 2H8l-1-2V9Z"/><path d="M8 7l1-3h6l1 3M7 9h10M7 17h10M12 11c1.4 1.3 1.4 3.2 0 4.2-1.4-1-1.4-2.9 0-4.2Z"/>',
    medal: '<circle cx="12" cy="14" r="6.5"/><path d="M9 3.5h6M12 3.5v4M9.5 12l2.5 4 2.5-4"/>'
  };
  /* le rune al posto dei numeri romani: fehu, uruz, thurisaz, ansuz, raidho, kaunan, gebo */
  var RUNE = ["M14 6V58M14 21 32 8M14 36 32 23", "M12 58V6L32 23V58", "M14 6V58M14 19 30 32 14 45", "M14 6V58M14 8 32 21M14 23 32 36", "M12 58V6L30 18 12 30 32 58", "M32 8 12 32 32 56", "M8 8 36 56M36 8 8 56"];
  var RUNEN = ["fehu", "uruz", "thurisaz", "ansuz", "raidho", "kaunan", "gebo"];
  function rune(i, cls) {
    var p = RUNE[i % RUNE.length];
    return '<svg class="um-rune' + (cls ? " " + cls : "") + '" viewBox="0 0 44 64" role="img" aria-label="' + RUNEN[i % RUNE.length] + '"><path class="um-rune-o" d="' + p + '"/><path class="um-rune-i" d="' + p + '"/></svg>';
  }
  function icon(k, cls) { return '<svg class="um-i' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || "") + "</svg>"; }
  /* l'emblema del forum: un medaglione con due spade incrociate, l'acciaio e l'argento, e un rametto di lillà */
  function emblem(cls) {
    return '<svg class="um-emb' + (cls ? " " + cls : "") + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle class="um-emb-l" cx="50" cy="50" r="44"/><circle class="um-emb-l um-emb-t" cx="50" cy="50" r="37"/>' +
      '<path class="um-emb-l" d="M27 73 66 30M66 30l3-9 4 4-9 3M23 69l8 8M21 77l4-4"/>' +
      '<path class="um-emb-l" d="M73 73 34 30M34 30l-3-9-4 4 9 3M77 69l-8 8M79 77l-4-4"/>' +
      '<g class="um-emb-s"><circle cx="50" cy="66" r="3.4"/><circle cx="44.5" cy="71.5" r="2.6"/><circle cx="55.5" cy="71.5" r="2.6"/><circle cx="50" cy="77" r="2.2"/></g>' +
      '<circle class="um-emb-d" cx="50" cy="16" r="2.2"/></svg>';
  }

  /* ======================================================================
     LA CORNICE: barra, la Mappa, ricerca, tema, l'ora del Continente
     ====================================================================== */
  function me() {
    var a = $('.menuwrap a[class^="user"]');
    if (!a) return null;
    var m = a.className.match(/user(\d+)/);
    return { id: m ? m[1] : "", nick: ($(".nick", a) || a).textContent.trim(), href: a.getAttribute("href") };
  }
  function isAdmin() { return /(^|\s)admin(\s|$)/.test(d.body.className); }
  function theme(t) {
    if (t) { try { localStorage.setItem("um:tema", t); } catch (e) {} }
    else { try { t = localStorage.getItem("um:tema"); } catch (e) {} }
    t = t === "candele" ? "candele" : "ossidiana";
    H.classList.toggle("um-candele", t === "candele");
    H.classList.toggle("um-ossidiana", t !== "candele");
    $$(".um-theme").forEach(function (b) {
      b.innerHTML = icon(t === "candele" ? "moon" : "sun") + "<span>" + (t === "candele" ? "Acciaio" : "Pergamena") + "</span>";
      b.title = t === "candele" ? "Torna all'acciaio (tema scuro)" : "Passa alla pergamena (tema chiaro)";
    });
    return t;
  }
  function setOra() {
    var now = new Date(), o = oraDi(now);
    H.setAttribute("data-ora", o.k);
    return o;
  }

  function frame() {
    var u = me(), now = new Date();
    var logo = el("a", "um-logo", "<b>Lilac &amp; Gooseberries</b>");
    logo.href = "/";
    logo.title = "La prima pagina";
    var find = el("button", "um-find", "<span>Ricerca</span><kbd>Ctrl K</kbd>");
    find.type = "button";
    find.setAttribute("data-um-find", "");
    find.title = "Cerca un luogo, un personaggio, un capitolo";
    var mw = $(".menuwrap:not(.Ghost)");
    if (mw) {
      mw.classList.add("um-mw");
      mw.insertBefore(logo, mw.firstChild);
      mw.appendChild(find);
      var th = el("button", "um-theme um-theme-mini", "");
      th.type = "button";
      mw.appendChild(th);
    }
    /* la colonna di icone a sinistra (come in Oltre la Foschia, nelle Cronache e a Prythian) */
    var f0 = param("f") || "", here = function (k) { return SEC[k] && SEC[k].id === f0 ? " on" : ""; };
    var lr = el("nav", "", '<a class="um-lr-me" href="' + (u ? "/?act=Profile&amp;MID=" + u.id : "/?act=Login") + '" title="' + (u ? esc(u.nick) : "Entra") + '"><i></i></a><span class="um-lr-sep"></span>' +
      '<a class="um-lr-i' + (H.classList.contains("um-p-home") || !location.search ? " on" : "") + '" href="/" title="La prima pagina">' + icon("home") + "</a>" +
      '<a class="um-lr-i' + here("tomo") + '" href="' + fHref("tomo") + '" data-um-book="" title="Il Tomo">' + icon("book") + "</a>" +
      '<button type="button" class="um-lr-i" data-um-open="carnet" title="La Mappa: tutti i luoghi">' + icon("map") + "</button><span class=\"um-lr-sep\"></span>" +
      '<a class="um-lr-i' + here("libro") + '" href="' + fHref("libro") + '" title="Schede approvate">' + icon("scroll") + "</a>" +
      '<a class="um-lr-i' + here("attesa") + '" href="' + fHref("attesa") + '" title="Scrivi la scheda">' + icon("quill") + "</a>" +
      '<a class="um-lr-i' + here("ritratti") + '" href="' + fHref("ritratti") + '" title="Prestavolti: prenota un volto">' + icon("mask") + "</a><span class=\"um-lr-sep\"></span>" +
      '<a class="um-lr-i' + here("bacheca") + '" href="' + fHref("bacheca") + '" title="Bacheca: bandi, eventi e presentazioni">' + icon("board") + "</a>" +
      '<a class="um-lr-i' + here("sentiero") + '" href="' + fHref("sentiero") + '" title="Il Sentiero: strade e contratti">' + icon("swords") + "</a>" +
      '<a class="um-lr-i' + here("chiacchiere") + '" href="' + fHref("chiacchiere") + '" title="Chiacchiere, fuori dal gioco">' + icon("chat") + "</a>" +
      '<span class="um-lr-fill"></span><button type="button" class="um-lr-i" data-um-top title="Torna su">' + icon("up") + "</button>" +
      '<button type="button" class="um-lr-i um-theme" title="Cambia tema"></button>' +
      '<button type="button" class="um-lr-i um-lr-dn" data-um-bottom title="In fondo">' + icon("up") + "</button>");
    lr.id = "um-lr";
    d.body.appendChild(lr);
    var lrPic = $(".um-lr-me i", lr);
    lr.addEventListener("click", function (e) {
      if (e.target.closest("[data-um-top]")) { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); }
      else if (e.target.closest("[data-um-bottom]")) { e.preventDefault(); scrollTo({ top: d.documentElement.scrollHeight, behavior: "smooth" }); }
    });
    $$(".menuwrap.um-mw > ul.left > li > a").forEach(function (a) {
      if ($(".nick", a) || /^user\d/.test(a.className)) { a.parentNode.classList.add("um-li-me"); return; }
      var t = a.textContent.trim(), k = /messenger|messaggi/i.test(t) ? "mail" : /discussion/i.test(t) ? "scroll" : /notific/i.test(t) ? "bell" : /amministr|pannello/i.test(t) ? "key" : /moderaz/i.test(t) ? "seal" : "";
      if (!k) return;
      a.title = t.replace(/\d+/g, "").trim();
      a.classList.add("um-ffi");
      Array.prototype.slice.call(a.childNodes).forEach(function (n) { if (n.nodeType === 3 && n.nodeValue.trim()) { var sp = el("span", "um-fft", esc(n.nodeValue.trim())); n.replaceWith(sp); } });
      a.insertAdjacentHTML("afterbegin", icon(k));
    });
    /* chi gioca: il ritratto del primo personaggio tra le schede approvate, altrimenti l'avatar */
    var meA = $(".menuwrap.um-mw li.um-li-me > a");
    if (meA && u) {
      var av = $(".avatar img", meA), pic = el("span", "um-me-pic", av ? '<img src="' + esc(av.getAttribute("src")) + '" alt="">' : "");
      if (av && lrPic) lrPic.innerHTML = '<img src="' + esc(av.getAttribute("src")) + '" alt="">';
      var tx = el("span", "um-me-t", "<small>Ospite</small><b>" + esc(u.nick) + "</b>");
      meA.insertBefore(tx, meA.firstChild);
      meA.insertBefore(pic, meA.firstChild);
      registry().then(function (reg) {
        var mine = reg.byUser[u.id] || reg.byNick[norm(u.nick)] || [];
        if (!mine.length) return null;
        return sheet(mine[0].tid);
      }).then(function (c) {
        if (!c) return;
        $("small", tx).textContent = "Gioca come";
        $("b", tx).textContent = c.nome;
        if (c.ritratto) { pic.innerHTML = '<img src="' + esc(c.ritratto) + '" alt="">'; if (lrPic) lrPic.innerHTML = pic.innerHTML; }
        var me2 = $(".um-lr-me", lr); if (me2) { me2.href = "/?t=" + c.tid; me2.title = "Il mio personaggio: " + c.nome; }
      }).catch(function () {});
    }
    var up = el("a", "", icon("up"));
    up.id = "um-up"; up.href = "#"; up.title = "Torna su";
    up.onclick = function (e) { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); };
    d.body.appendChild(up);

    /* la Mappa: tutti i luoghi del forum */
    var c = el("div", "um-carnet", "");
    c.id = "um-carnet";
    c.setAttribute("role", "dialog");
    c.setAttribute("aria-label", "La Mappa");
    function cnLi(s, sub) { return '<li' + (sub ? ' class="um-cn-sub"' : "") + '><a href="' + fHref(s.k) + '"' + (s.col ? ' style="--c:' + s.col + '"' : "") + ">" + icon(sub ? "arrow" : s.ic) + "<span>" + esc(s.n) + "</span></a></li>"; }
    var groups = CATS.map(function (g, i) {
      return '<section class="um-cn-g"><h3>' + rune(i, "um-rune-m") + "<span><b>" + esc(g.n) + "</b><small>" + esc(g.sub) + "</small></span></h3><ul>" +
        g.ids.map(function (k) { return cnLi(SEC[k], false) + (SUBS[k] || []).map(function (x) { return cnLi(SEC[x], true); }).join(""); }).join("") + "</ul></section>";
    }).join("");
    c.innerHTML = '<div class="um-cn-card"><button type="button" class="um-x" data-um-close title="Chiudi">' + icon("x") + "</button>" +
      '<div class="um-cn-top"><header class="um-cn-h">' + emblem() + '<div><p class="um-k">ogni strada porta da qualche parte</p><h2>La Mappa</h2></div></header>' +
      '<form class="um-cn-s" action="https://www.google.com/search" method="get" target="_blank" rel="noopener">' + icon("search") +
      '<input type="search" name="q" placeholder="Cerca un luogo, un personaggio, un capitolo…" aria-label="Cerca nel forum" autocomplete="off"><input type="hidden" name="as_sitesearch" value="' + esc(location.hostname) + '"><kbd>Invio: nei messaggi</kbd></form></div>' +
      '<div class="um-cn-r" hidden></div>' +
      '<div class="um-cn-l">' + groups + "</div>" +
      '<footer class="um-cn-f"><a href="/">' + icon("home") + "La prima pagina</a>" +
      '<a href="' + fHref("tomo") + '" data-um-book="">' + icon("book") + "Il Tomo</a>" +
      '<a href="/?act=Members">' + icon("users") + "Gli iscritti</a>" +
      '<a href="/?act=Online">' + icon("eye") + "Chi è in strada</a>" +
      (u ? '<a href="/?act=Msg&amp;CODE=01">' + icon("mail") + "La corrispondenza</a>" : '<a href="/?act=Login">' + icon("key") + "Entra</a>") +
      '<button type="button" class="um-theme"></button></footer></div>';
    d.body.appendChild(c);
    /* la ricerca nella Mappa: luoghi, personaggi e capitoli, mentre scrivi */
    var qIn = $(".um-cn-s input[name=q]", c), res = $(".um-cn-r", c), lst = $(".um-cn-l", c), REG = null;
    function find(q) {
      q = norm(q);
      if (!q) { res.hidden = true; lst.hidden = false; return; }
      if (!REG) { REG = []; registry().then(function (r) { REG = r.list || []; find(qIn.value); }).catch(function () {}); }
      var hits = [];
      Object.keys(SEC).forEach(function (k) { var s = SEC[k]; if (s.id && (norm(s.n).indexOf(q) >= 0 || norm(s.s).indexOf(q) >= 0)) hits.push(['<a href="' + fHref(k) + '"' + (s.col ? ' style="--c:' + s.col + '"' : "") + ">" + icon(s.ic) + "<span>" + esc(s.n) + "<small>" + esc(s.s) + "</small></span></a>", "Luoghi"]); });
      (REG || []).forEach(function (x) { if (norm(x.title).indexOf(q) >= 0 || norm(x.desc).indexOf(q) >= 0) hits.push(['<a href="/?t=' + x.tid + '">' + icon("scroll") + "<span>" + esc(x.title) + "<small>" + esc(x.desc || "dalle schede approvate") + "</small></span></a>", "Personaggi"]); });
      LIBRO.forEach(function (ch) { if (norm(ch.t + " " + ch.sub).indexOf(q) >= 0) hits.push(['<a href="' + fHref("tomo") + "#c-" + ch.id + '" data-um-book="' + ch.id + '">' + icon("book") + "<span>" + esc(ch.num + ". " + ch.t) + "<small>" + esc(ch.sub) + "</small></span></a>", "Nel Tomo"]); });
      var by = {};
      hits.forEach(function (h) { (by[h[1]] = by[h[1]] || []).push(h[0]); });
      res.innerHTML = Object.keys(by).map(function (g) { return '<section><h3 class="um-k">' + g + "</h3>" + by[g].slice(0, 8).join("") + "</section>"; }).join("") +
        '<p class="um-cn-g2">' + (hits.length ? "" : "Nessun luogo, nessun nome. ") + "Premi <b>Invio</b> per cercare «" + esc(qIn.value) + "» in tutti i messaggi.</p>";
      res.hidden = false; lst.hidden = true;
    }
    qIn.addEventListener("input", function () { find(qIn.value); });
    function openCarnet(focus) {
      H.classList.add("um-carnet-on");
      if (focus) setTimeout(function () { qIn.focus({ preventScroll: true }); qIn.select(); }, 200);
    }

    function close() { H.classList.remove("um-carnet-on"); }
    d.addEventListener("click", function (e) {
      var o = e.target.closest("[data-um-open]");
      if (o) { e.preventDefault(); if (H.classList.contains("um-carnet-on")) close(); else openCarnet(innerWidth > 800); return; }
      if (e.target.closest("[data-um-find]")) { e.preventDefault(); openCarnet(true); return; }
      if (e.target.closest("[data-um-close]") || e.target === c) { close(); return; }
      var bk = e.target.closest("[data-um-book]");
      if (bk && param("f") !== S.tomo) { e.preventDefault(); close(); openBook(bk.getAttribute("data-um-book")); return; }
      var th = e.target.closest(".um-theme");
      if (th) { theme(H.classList.contains("um-candele") ? "ossidiana" : "candele"); }
    });
    d.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { close(); closeBook(); return; }
      var typing = /input|textarea|select/i.test((e.target && e.target.tagName) || "") || (e.target && e.target.isContentEditable);
      if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === "k" || e.key === "K")) { e.preventDefault(); if (H.classList.contains("um-carnet-on")) close(); else openCarnet(true); }
      else if (e.key === "/" && !typing && !H.classList.contains("um-carnet-on")) { e.preventDefault(); openCarnet(true); }
    });
    theme();
    setOra();
    setInterval(setOra, 60000);
    onScroll(function () { H.classList.toggle("um-scrolled", scrollY > 80); });
  }

  /* ======================================================================
     GLI EFFETTI: il tempo sul Continente (uguale per tutti, cambia ogni sei ore),
     la pioggia, la neve, le braci e la nebbia sulle immagini dei luoghi,
     il pericolo e i mostri di ogni sezione, i sensi da witcher sulla prima pagina
     ====================================================================== */
  var RM = false;
  try { RM = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  /* il cielo sul Continente: [icona, nome, minima, massima, effetto sui luoghi] */
  var CIELO = {
    inverno: [["snow", "Neve leggera", -3, 1, "snow"], ["sun", "Cielo terso e gelo", -8, -2, ""], ["fog", "Nebbia sui fiumi", -2, 2, "mist"], ["wind", "Vento dal nord", -5, 0, ""], ["snow", "Neve fitta", -6, -1, "snow"]],
    primavera: [["rain", "Pioggia sottile", 8, 13, "rain"], ["sun", "Sole tra le nuvole", 12, 18, ""], ["cloud", "Nuvole basse", 9, 14, ""], ["wind", "Vento dal mare", 11, 16, ""], ["fog", "Foschia al mattino", 7, 12, "mist"]],
    estate: [["sun", "Sole pieno", 24, 31, ""], ["bolt", "Temporale sui monti", 19, 25, "rain"], ["sun", "Afa sui campi", 26, 33, ""], ["cloud", "Cielo velato", 21, 27, ""], ["wind", "Brezza dal mare", 20, 26, ""]],
    autunno: [["rain", "Pioggia", 7, 12, "rain"], ["fog", "Nebbia sul Pontar", 5, 10, "mist"], ["wind", "Vento di foglie", 8, 14, ""], ["cloud", "Grigio e quieto", 6, 11, ""], ["sun", "Sole basso e oro", 10, 16, ""]]
  };
  function cielo(now) {
    var st = stagioneDi(now), r = seeded("cielo" + now.toDateString() + Math.floor(now.getHours() / 6)), list = CIELO[st.k] || CIELO.inverno;
    var w = list[Math.floor(r() * list.length)], t = Math.round(w[2] + r() * (w[3] - w[2]));
    return { ic: w[0], n: w[1], t: t, fx: w[4] };
  }
  function luna(now) {
    var syn = 29.530588853, ph = ((now - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 % syn + syn) % syn / syn;
    var names = ["Luna nuova", "Falce crescente", "Primo quarto", "Gibbosa crescente", "Luna piena", "Gibbosa calante", "Ultimo quarto", "Falce calante"];
    return { n: names[Math.round(ph * 8) % 8], p: Math.round((1 - Math.cos(2 * Math.PI * ph)) / 2 * 100), piena: Math.round(ph * 8) % 8 === 4 };
  }
  function isNight(now) { var h = now.getHours(); return h >= 21 || h < 6; }
  /* l'effetto di un luogo: quello suo, ma nei regni del Nord temperato e lungo le strade comanda il cielo di oggi */
  function fxOf(r, now) {
    if (!r) return "";
    var c = cielo(now || new Date());
    if (r.meteo && c.fx) return c.fx;
    return r.fx || "";
  }
  var FXN = { rain: "pioggia", snow: "neve", embers: "braci nel vento", lights: "lucciole", ash: "cenere dei roghi", sparks: "scintille", dust: "polvere e vento", mist: "nebbia" };

  /* le particelle su una tela: pioggia, neve, braci, lucciole, cenere, polvere (la nebbia e' solo CSS) */
  function zoneFx(cv, host, kind, k) {
    if (!cv || RM || !cv.getContext) return;
    var c = cv.getContext("2d"), P = [], Wd = 0, Ht = 0, on = true,
      n = { rain: 140, snow: 90, embers: 46, lights: 34, ash: 70, sparks: 50, dust: 60, mist: 0 }[kind] || 0;
    n = Math.round(n * (k || 1));
    if (!n) return;
    function size() { Wd = cv.width = cv.clientWidth || host.clientWidth; Ht = cv.height = cv.clientHeight || host.clientHeight; }
    size();
    W.addEventListener("resize", size);
    var up = kind === "embers" || kind === "sparks" || kind === "lights";
    function mk(fresh) { return { x: Math.random() * Wd, y: fresh ? Math.random() * Ht : up ? Ht + 10 : -10, r: 0.6 + Math.random() * 1.8, s: 0.3 + Math.random(), w: Math.random() * 6.28, a: 0.2 + Math.random() * 0.6 }; }
    for (var i = 0; i < n; i++) P.push(mk(true));
    if ("IntersectionObserver" in W) new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on) requestAnimationFrame(tick); }).observe(host);
    function tick() {
      if (!on) return;
      c.clearRect(0, 0, Wd, Ht);
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        p.w += 0.02;
        if (kind === "rain") {
          p.x += -1.4 * p.s; p.y += 9 * p.s + 4;
          c.strokeStyle = "rgba(205,214,226," + (p.a * 0.45).toFixed(3) + ")"; c.lineWidth = 1;
          c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + 3, p.y - 14 * p.s - 6); c.stroke();
        } else {
          var col, rr = p.r;
          if (kind === "snow") { p.y += 0.6 * p.s + 0.3; p.x += Math.sin(p.w) * 0.5; col = "236,240,245"; }
          else if (kind === "ash") { p.y += 0.4 * p.s + 0.2; p.x += Math.sin(p.w) * 0.6 + 0.2; col = "176,172,168"; }
          else if (kind === "dust") { p.x += 0.25 * p.s + 0.1; p.y += Math.sin(p.w) * 0.2; col = "226,206,160"; }
          else if (kind === "embers") { p.y -= 0.7 * p.s + 0.3; p.x += Math.sin(p.w * 1.5) * 0.6; col = "255,140,70"; }
          else if (kind === "sparks") { p.y -= 0.4 * p.s + 0.15; p.x += Math.sin(p.w) * 0.4; col = "200,215,255"; }
          else { p.y -= 0.25 * p.s + 0.08; p.x += Math.sin(p.w * 0.7) * 0.7; col = p.r > 1.6 ? "232,255,190" : "210,245,170"; rr = p.r * 1.3; }
          var al = p.a * (up ? 0.55 + 0.45 * Math.sin(p.w * 3) : 0.8);
          c.beginPath();
          c.fillStyle = "rgba(" + col + "," + Math.max(0, al).toFixed(3) + ")";
          c.shadowColor = "rgba(" + col + ",.9)"; c.shadowBlur = up ? 10 : 0;
          c.arc(p.x, p.y, rr, 0, 6.29); c.fill(); c.shadowBlur = 0;
        }
        if (p.y > Ht + 20 || p.y < -20 || p.x < -20 || p.x > Wd + 20) {
          P[i] = mk(false);
          if (kind === "dust") { P[i].x = -5; P[i].y = Math.random() * Ht; }
          if (kind === "rain" || kind === "snow" || kind === "ash") P[i].x = Math.random() * (Wd + 60);
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  /* mette l'effetto su un'immagine: una tela per le particelle e un velo di nebbia */
  function fxOn(host, kind, k) {
    if (!host || !kind || $(".um-fx", host)) return;
    host.classList.add("um-fx-" + kind);
    host.insertAdjacentHTML("beforeend", '<canvas class="um-fx" aria-hidden="true"></canvas><i class="um-fog" aria-hidden="true"></i>');
    zoneFx($(".um-fx", host), host, kind, k);
  }
  /* il pericolo di un luogo: quattro rombi e una parola */
  function pericolo(lv, mini) {
    var s = "";
    for (var i = 1; i <= 4; i++) s += '<i class="' + (i <= lv ? "on" : "") + '"></i>';
    return '<span class="um-dg um-dg-' + lv + (mini ? " um-dg-s" : "") + '" title="Pericolo: ' + PERICOLO[lv] + '"><span class="um-dm">' + s + "</span><b>" + PERICOLO[lv] + "</b></span>";
  }

  /* ---------- i sensi da witcher: tracce nascoste nell'immagine della prima pagina ---------- */
  var TRACCE = [
    [56, 84, "tracks", "Impronte nel fango, a quattro dita: un ghoul, forse due."],
    [80, 46, "claws", "Tre graffi sulla corteccia, troppo larghi per un lupo."],
    [69, 70, "drop", "Sangue scuro e freddo. Non è umano."],
    [50, 34, "eye", "Una luce bassa tra gli alberi, dove non dovrebbe esserci nessuno."]
  ];
  function sensi(hero) {
    var pic = $(".um-hero-img", hero), box = $(".um-hero-t", hero);
    if (!pic || $(".um-sense", pic)) return;
    var clues = TRACCE.map(function (c, i) { return '<span class="um-clue" data-i="' + i + '" style="left:' + c[0] + "%;top:" + c[1] + '%">' + icon(c[2]) + "<em>" + esc(c[3]) + "</em></span>"; }).join("");
    pic.insertAdjacentHTML("beforeend", '<div class="um-sense" aria-hidden="true">' + clues + '</div><div class="um-sense-tags" aria-live="polite">' + clues + '</div><i class="um-sense-ring" aria-hidden="true"></i>');
    if (box) box.insertAdjacentHTML("beforeend", '<button type="button" class="um-sense-btn" aria-pressed="false">' + icon("eye") + '<span><b>Sensi da witcher</b><small>passa sull\'immagine e cerca le tracce</small></span><i class="um-sense-n">0 / ' + TRACCE.length + "</i></button>" +
      '<p class="um-sense-msg" hidden>Tutte le tracce trovate. Qualcuno ha appeso un contratto che fa per te: <a href="' + fHref("sentiero") + '">Il Sentiero ' + icon("arrow") + "</a></p>");
    var btn = $(".um-sense-btn", hero), cnt = $(".um-sense-n", hero), msg = $(".um-sense-msg", hero), found = {};
    function mark(i) {
      if (found[i]) return;
      found[i] = 1;
      $$('.um-clue[data-i="' + i + '"]', pic).forEach(function (x) { x.classList.add("on"); });
      var n = Object.keys(found).length;
      if (cnt) cnt.textContent = n + " / " + TRACCE.length;
      if (n === TRACCE.length && msg) msg.hidden = false;
    }
    function look(x, y) {
      var r = pic.getBoundingClientRect(), lx = x - r.left, ly = y - r.top;
      hero.style.setProperty("--mx", lx + "px");
      hero.style.setProperty("--my", ly + "px");
      TRACCE.forEach(function (c, i) { var dx = (c[0] / 100) * r.width - lx, dy = (c[1] / 100) * r.height - ly; if (dx * dx + dy * dy < 60 * 60) mark(i); });
    }
    pic.addEventListener("pointermove", function (e) { hero.classList.add("um-sensing"); look(e.clientX, e.clientY); });
    pic.addEventListener("pointerleave", function () { if (!hero.classList.contains("um-lit")) hero.classList.remove("um-sensing"); });
    if (btn) btn.addEventListener("click", function () {
      var on = !hero.classList.contains("um-lit");
      hero.classList.toggle("um-lit", on);
      hero.classList.toggle("um-sensing", on);
      btn.setAttribute("aria-pressed", String(on));
      if (on) TRACCE.forEach(function (c, i) { setTimeout(function () { mark(i); }, 500 + i * 450); });
    });
  }
  /* ======================================================================
     LA PRIMA PAGINA: l'ingresso con i sensi da witcher, la striscia del Continente,
     la bacheca e le ultime giocate, i capitoli (Locanda, Schedario, il Nord, il Sud, oltre i regni, fuori dal gioco),
     le tre tavole in fondo (la mappa, il lillà, il medaglione) e il fuoco della tagboard
     ====================================================================== */
  function boardData() {
    var F = {};
    $$("ul.board li[id^=f]").forEach(function (li) {
      var id = li.id.slice(1), a = $(".bb h3 a", li), z = $(".zz", li);
      var o = {
        id: id, n: a ? a.textContent.trim() : "", href: "/?f=" + id,
        desc: (($(".bb .desc", li) || {}).textContent || "").trim(),
        topics: num(($(".topics em", li) || {}).textContent), replies: num(($(".replies em", li) || {}).textContent),
        fresh: /(^|\s)on(\s|$)/.test(li.className), last: null
      };
      if (z) {
        var w = $(".where a", z), who = $(".who a", z);
        if (w) o.last = { when: (($(".when", z) || {}).textContent || "").trim(), t: w.textContent.trim(), href: w.getAttribute("href"), who: who ? who.textContent.trim() : "", whoHref: who ? who.getAttribute("href") : "" };
      }
      F[id] = o;
      /* le sottosezioni (lo Schedario): ForumFree le elenca dentro la sezione madre */
      $$("dl.subs dd[id^=f]", li).forEach(function (dd) {
        var sa = $("a", dd), sid = dd.id.slice(1);
        if (!F[sid]) F[sid] = { id: sid, n: sa ? sa.textContent.trim() : "", href: "/?f=" + sid, desc: "", topics: 0, replies: 0, fresh: /(^|\s)on(\s|$)/.test(dd.className), last: null, parent: id };
      });
    });
    return F;
  }
  function statsData() {
    var o = { nums: [], online: [], legend: [] }, b = $("ul.stats li.bottom"), t = $("ul.stats li.top");
    if (b) {
      $$(".zz span", b).forEach(function (s) {
        var B = s.querySelector(":scope > b"), L = s.querySelector(":scope > span");
        if (B && L) o.nums.push([L.textContent.trim().replace(/:$/, ""), B.textContent.trim()]);
      });
      var lr = $(".lastreg dd a, .lastreg a", b);
      if (lr) o.last = { n: lr.textContent.trim(), href: lr.getAttribute("href") };
    }
    if (t) {
      o.online = $$("ol.users li a", t).map(function (a) { return { n: a.textContent.trim(), href: a.getAttribute("href") }; });
      $$("#online_legends > span", t).forEach(function (s) { var B = $("b", s); if (B) o.legend.push([B.textContent.trim(), s.textContent.replace(B.textContent, "").replace(/[,.]/g, "").trim()]); });
    }
    return o;
  }
  function parseWhen(s) {
    s = String(s || "");
    var now = new Date(), hm = s.match(/(\d{1,2}):(\d{2})/) || [], m, x;
    if (/oggi/i.test(s)) { x = new Date(now); x.setHours(+hm[1] || 0, +hm[2] || 0, 0, 0); return x; }
    if (/ieri/i.test(s)) { x = new Date(now); x.setDate(x.getDate() - 1); x.setHours(+hm[1] || 0, +hm[2] || 0, 0, 0); return x; }
    if ((m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/))) { var y = +m[3]; if (y < 100) y += 2000; return new Date(y, +m[2] - 1, +m[1], +hm[1] || 0, +hm[2] || 0); }
    return new Date(0);
  }
  function short(s) { return String(s || "").replace(/,?\s*\d{1,2}:\d{2}$/, "").replace(/\/20(\d\d)/, "/$1"); }
  /* i testi della prima pagina li scrive lo staff nel riquadro homepage (#um-cfg) */
  function homeCfg() {
    var c = $("#um-cfg"), o = { intro: "", news: [], voci: [], evento: null };
    if (!c) return o;
    var i = $("[data-intro]", c);
    if (i) o.intro = i.innerHTML;
    var an = $("[data-anno]", c);
    if (an && +an.getAttribute("data-anno")) ANNO = +an.getAttribute("data-anno");
    $$("[data-news]", c).forEach(function (n) { o.news.push({ date: n.getAttribute("data-date") || "", title: n.getAttribute("data-title") || "", href: n.getAttribute("data-href") || "", html: n.innerHTML }); });
    $$("[data-voce]", c).forEach(function (n) { o.voci.push({ da: n.getAttribute("data-da") || "", html: n.innerHTML }); });
    var b = $("[data-evento]", c);
    if (b) {
      var parts = b.getAttribute("data-evento").split("|"), dt = new Date(parts[0]);
      if (!isNaN(dt)) o.evento = { d: dt, n: parts[1] || "L'evento", href: parts[2] || "" };
    }
    return o;
  }

  /* ---------- pezzi riutilizzati ---------- */
  function lastLine(l) {
    if (!l) return '<p class="um-last um-last-0">Nessuno ha ancora preso la parola.</p>';
    return '<p class="um-last"><a class="um-last-t" href="' + esc(l.href) + '">' + esc(l.t) + '</a> <span>' + (l.who ? 'di <a href="' + esc(l.whoHref) + '">' + esc(l.who) + "</a> · " : "") + esc(short(l.when)) + "</span></p>";
  }
  function counts(o) { return '<span class="um-cnt"><span><b>' + o.topics + "</b> " + (o.topics === 1 ? "discussione" : "discussioni") + "</span><i>·</i><span><b>" + o.replies + "</b> " + (o.replies === 1 ? "risposta" : "risposte") + "</span></span>"; }
  function clockSVG(v, max, cls) {
    max = max || 12; v = Math.max(0, Math.min(max, v || 0));
    var s = '<svg class="um-clock' + (cls ? " " + cls : "") + '" viewBox="0 0 40 40" aria-hidden="true">', r = 17;
    for (var i = 0; i < max; i++) {
      var a0 = (i / max) * 2 * Math.PI - Math.PI / 2 + 0.05, a1 = ((i + 1) / max) * 2 * Math.PI - Math.PI / 2 - 0.05;
      s += '<path class="' + (i < v ? "on" : "") + '" d="M' + (20 + r * Math.cos(a0)).toFixed(2) + " " + (20 + r * Math.sin(a0)).toFixed(2) + " A" + r + " " + r + " 0 0 1 " + (20 + r * Math.cos(a1)).toFixed(2) + " " + (20 + r * Math.sin(a1)).toFixed(2) + '"/>';
    }
    return s + "</svg>";
  }
  function giorni(n) { return n <= 0 ? "stanotte" : n === 1 ? "domani" : "fra " + n + " giorni"; }
  function hhmm(d) { return d.getHours() + ":" + ("0" + d.getMinutes()).slice(-2); }

  function chapter(n, t, sub, stats) {
    return '<header class="um-ch"><span class="um-ch-n">' + (typeof n === "number" ? rune(n - 1) : n) + '</span><div class="um-ch-t"><h2>' + esc(t) + "</h2>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</div>" +
      (stats ? '<span class="um-ch-s">' + stats + "</span>" : "") + '<i class="um-ch-d"><b></b><b></b><b></b></i></header>';
  }
  function statLine(ids, F) {
    var t = 0, r = 0, n = 0;
    ids.forEach(function (k) { var s = SEC[k], o = s && s.id ? F[s.id] : null; if (o) { n++; t += o.topics; r += o.replies; } });
    return "<b>" + n + "</b> " + (n === 1 ? "sezione" : "sezioni") + " · <b>" + t + "</b> discussioni · <b>" + r + "</b> risposte";
  }
  function lastFoot(o) {
    if (!o || !o.last) return '<span class="um-cd-0">Nessun messaggio, per ora.</span>';
    return '<a class="um-cd-lt" href="' + esc(o.last.href) + '">' + esc(o.last.t) + "</a><span>" + (o.last.who ? esc(o.last.who) + " · " : "") + esc(short(o.last.when)) + "</span>";
  }
  function numOf(ST, re) { var x = ST.nums.filter(function (n) { return re.test(n[0]); })[0]; return x ? x[1] : "0"; }

  /* ---------- le tre tavole in fondo: la mappa, il lillà, lo stemma ---------- */
  var MAPPA = '<svg viewBox="0 0 132 96" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 64c9-3 12-14 22-17s14 6 24 3 12-16 24-15 16 9 24 7" stroke-width="1.2"/><path d="M4 72c10-2 18 0 27-3s15-9 25-8" stroke-width=".9" stroke-dasharray="2 3"/><path d="M22 40l3-6 3 6zM21 40h8M48 30l2-4 2 4zM60 52l2-4 2 4zM14 30c4-1 6 1 8 0" stroke-width=".9"/><path d="M30 56l4-3 4 3v5h-8zM34 53v-3" stroke-width="1"/><circle cx="100" cy="58" r="19" stroke-width="1"/><circle cx="100" cy="58" r="14" stroke-width=".6" stroke-dasharray="1 2.4"/><path d="M100 33l3.5 21.5L100 58l-3.5-3.5zM100 83l-3.5-21.5L100 58l3.5 3.5zM75 58l21.5-3.5L100 58l-3.5 3.5zM125 58l-21.5 3.5L100 58l3.5-3.5z" stroke-width=".9"/><path d="M100 27v-3M98.5 22.5h3" stroke-width=".9"/></g></svg>';
  var LILLA = '<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round"><path d="M16 112C40 84 56 60 92 18" stroke-width="1.4"/><path d="M42 80c-10-2-18 2-22 10 9 2 17-1 22-10zM58 58c10 0 17 6 18 15-9 0-16-6-18-15zM70 42c-8-5-17-4-23 3 8 4 16 3 23-3z" stroke-width="1"/></g><g class="um-bloom"><circle cx="92" cy="18" r="3.4"/><circle cx="86" cy="14" r="2.8"/><circle cx="97" cy="25" r="3"/><circle cx="88" cy="24" r="3.2"/><circle cx="82" cy="20" r="2.6"/><circle cx="94" cy="32" r="2.7"/><circle cx="84" cy="29" r="2.9"/><circle cx="78" cy="26" r="2.4"/><circle cx="90" cy="38" r="2.5"/><circle cx="80" cy="35" r="2.6"/><circle cx="100" cy="18" r="2.4"/><circle cx="74" cy="32" r="2.2"/><circle cx="86" cy="44" r="2.2"/><circle cx="96" cy="12" r="2.2"/></g><g class="um-berry"><circle cx="30" cy="96" r="4.2"/><circle cx="38" cy="100" r="3.6"/></g></svg>';
  var SPADA = '<svg viewBox="0 0 220 16" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M40 5.5h160l14 2.5-14 2.5H40z" stroke-width="1"/><path d="M60 8h138" stroke-width=".6"/><path d="M38 1v14M34 2.5l4 1.5 4-1.5M34 13.5l4-1.5 4 1.5" stroke-width="1.2"/><path d="M14 8h20" stroke-width="3"/><circle cx="9" cy="8" r="3.6" stroke-width="1.2"/></g></svg>';
  var STRADE = ["Strade tranquille, per quanto possano esserlo.", "Qualche avviso di taglia sulle bacheche dei villaggi.", "Notizie di mostri lungo le strade: meglio viaggiare in compagnia.", "Le strade sono pericolose: chi può, aspetta in locanda."];

  function homePage() {
    if (!/(^|\s)board(\s|$)/.test(d.body.id + " " + d.body.className) && !$("ul.board")) return;
    if (location.search && !/^\?(?:$|act=idx)/.test(location.search)) return;
    var F = boardData(), ST = statsData(), C = homeCfg(), now = new Date();
    H.classList.add("um-p-home");
    var st = stagioneDi(now), ora = oraDi(now), festa = prossimaFesta(now), anno = annoDi();
    if (C.evento && C.evento.d > now - 6 * 3600e3) festa = { d: C.evento.d, n: C.evento.n, href: C.evento.href };
    var dd = Math.ceil((new Date(festa.d.getFullYear(), festa.d.getMonth(), festa.d.getDate()) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
    var sky = cielo(now), moon = luna(now);
    function has(k) { return SEC[k] && SEC[k].id && F[SEC[k].id]; }
    var home = el("div", "", "");
    home.id = "um-home";

    /* l'ingresso */
    var hero = '<section class="um-hero" id="um-s0"><div class="um-hero-img" style="--img:url(\'' + CITY.hero + '\')"></div><div class="um-hero-t">' +
      '<p class="um-k"><b>■</b> Il Continente <i>·</i> gioco di ruolo <i>·</i> play by forum</p>' +
      "<h1><small>Lilac &amp;</small>Gooseberries</h1>" +
      '<p class="um-hero-box"><em>Anno ' + anno + ".</em> I re del Nord litigano, l'Impero guarda a nord, i witcher sono sempre meno. I mostri no. Le storie, qui, le scrivete voi.</p>" +
      '<div class="um-hero-b"><a class="um-btn um-btn-o" href="#um-s1" data-um-go>Entra nel Continente</a>' +
      '<a class="um-btn" href="' + fHref("tomo") + '" data-um-book="">Il Tomo</a>' +
      '<a class="um-btn" href="' + fHref("attesa") + '">Scrivi la scheda</a></div></div>' +
      '<a class="um-scorri" href="#um-s1" data-um-go>Scorri<i></i></a></section>';

    /* la striscia a tutta larghezza, una riga sola (come in Oltre la Foschia, a Solaria e nelle Cronache) */
    var news = C.news.slice(0, 2), voci = C.voci.slice(), seed = seeded(String(now.toDateString()));
    for (var i = voci.length - 1; i > 0; i--) { var j = Math.floor(seed() * (i + 1)); var tmp = voci[i]; voci[i] = voci[j]; voci[j] = tmp; }
    var online = ST.online.length;
    var latest = Object.keys(F).map(function (k) { return F[k]; }).filter(function (o) { return o.last; }).sort(function (a, b) { return parseWhen(b.last.when) - parseWhen(a.last.when); });
    var game = latest.filter(function (o) { return isGame(o.id); }).slice(0, 4);
    function lrow(o, i) { var s = secOf(o.id); return '<li><em>' + ("0" + (i + 1)).slice(-2) + '</em><span><a href="' + esc(o.last.href) + '">' + esc(o.last.t) + "</a><small>" + esc(o.last.who || "") + " · " + esc(s ? s.n : o.n) + " · " + esc(short(o.last.when)) + "</small></span></li>"; }
    /* il medaglione: vibra di più quanti più luoghi si sono mossi in settimana */
    var week = latest.filter(function (o) { return isGame(o.id) && now - parseWhen(o.last.when) < 7 * 864e5; }).length;
    var lvl = week === 0 ? 0 : week < 3 ? 1 : week < 6 ? 2 : 3;
    var MED = [["Fermo", "Il medaglione tace: il Continente, per ora, dorme."], ["Un fremito", "Qualcosa si muove, lontano. Meglio tenere la spada a portata."], ["Vibra", "C'è magia nell'aria: le strade sono vive."], ["Impazzito", "Il medaglione non si ferma più: il Continente brulica di storie."]];
    var MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
    var dash = '<section class="um-dash" aria-label="Il Continente adesso"><div class="um-dash-in">' +
      '<div class="um-d-med um-med-' + lvl + '"><p class="um-k"><b>■</b> Il medaglione</p><div class="um-d-row"><span class="um-d-medal">' + emblem("um-d-emb") + '</span><span class="um-d-v"><b class="um-d-n">' + week + '</b><small>' + (week === 1 ? "luogo vivo" : "luoghi vivi") + " questa settimana</small></span></div>" +
        '<p class="um-d-st"><b>' + MED[lvl][0] + "</b>" + MED[lvl][1] + "</p></div>" +
      '<div><p class="um-k"><b>■</b> Il Continente</p><b class="um-d-big">' + esc(st.n) + '</b><p class="um-d-y"><em>' + anno + "</em> " + MESI[now.getMonth()] + '</p><p class="um-d-t">' + esc(st.t) + "</p>" +
        '<p class="um-d-tag"><span>Prossima festa:</span> ' + (festa.href ? '<a href="' + esc(festa.href) + '">' + esc(festa.n) + "</a>" : "<b>" + esc(festa.n) + "</b>") + " · " + giorni(dd) + "</p>" +
        '<p class="um-d-wx">' + icon(sky.ic) + '<span><b data-um-now>' + hhmm(now) + "</b> · " + esc(ora.n) + ". " + esc(sky.n) + ", " + sky.t + "°, " + esc(moon.n.toLowerCase()) + ".</span></p></div>" +
      '<div><p class="um-k"><b>■</b> Dalla bacheca</p>' +
        (news.length ? news.map(function (n) { return '<article><time>' + esc(n.date) + "</time><div>" + (n.href ? '<a href="' + esc(n.href) + '">' + esc(n.title) + "</a>" : "<b>" + esc(n.title) + "</b>") + "<p>" + n.html + "</p></div></article>"; }).join("") : '<p class="um-it">Nessun bando, per ora.</p>') +
        '<p class="um-d-chips"><a href="' + fHref("bacheca") + '">Presentati in bacheca</a><a href="' + fHref("tomo") + '" data-um-book="">Il Tomo</a></p></div>' +
      '<div><p class="um-k"><b>■</b> Ultime giocate</p>' + (game.length ? '<ol class="um-d-list">' + game.map(lrow).join("") + "</ol>" : '<p class="um-it">Nessuna giocata, per ora. La prima la scrivi tu.</p>') + "</div>" +
      '<div><p class="um-k"><b>■</b> Nel Continente adesso</p><p class="um-d-cnt"><b data-um-pg>…</b><span>personaggi<br>in cammino</span></p><p class="um-d-cnt"><b data-um-terre>…</b><span>terre abitate<br>su ' + PATRIE.length + "</span></p>" +
        '<p class="um-d-on"><span><i class="um-live"></i>Online</span>' + (online ? ST.online.slice(0, 5).map(function (u) { return '<a href="' + esc(u.href) + '">' + esc(u.n) + "</a>"; }).join("") : "<em>nessuno in strada</em>") + "</p></div>" +
      '<div><p class="um-k"><b>■</b> Si dice in locanda</p>' + (voci.length ? '<blockquote class="um-d-q"><p>' + voci[0].html + "</p>" + (voci[0].da ? "<cite>" + esc(voci[0].da) + "</cite>" : "") + "</blockquote>" : '<p class="um-it">Per ora, nessuno parla.</p>') + "</div>" +
      "</div></section>";

    var vis = CATS.map(function (c) { return c.ids.filter(has); });
    var n = 0, out = "", ix = 0;
    function card(k, i) {
      var s = SEC[k], o = F[s.id];
      return '<article class="um-cd' + (o.fresh ? " um-fresh" : "") + '"><a class="um-cd-img" href="' + o.href + '" style="--img:url(\'' + s.img + '\')"><em class="um-no">' + ("0" + i).slice(-2) + '</em><em class="um-ct">' + o.topics + " discussioni · " + o.replies + " risposte</em></a>" +
        '<div class="um-cd-b"><h3><a href="' + o.href + '">' + esc(s.n) + "</a></h3><p>" + esc(s.s || o.desc) + '</p></div><div class="um-cd-f">' + lastFoot(o) + "</div></article>";
    }
    /* un luogo di gioco: immagine, tempo, pericolo, mostri, i luoghi dentro e l'ultima giocata */
    function tile(k, i, cls) {
      var s = SEC[k], o = F[s.id], r = s.regno, fx = fxOf(r, now);
      var subs = (SUBS[k] || []).filter(function (x) { return SEC[x] && SEC[x].id; });
      return '<article class="um-tl um-tl-r ' + (cls || "") + (o.fresh ? " um-fresh" : "") + '" data-fx="' + fx + '" style="--img:url(\'' + s.img + '\')' + (s.col ? ";--c:" + s.col : "") + '"><a class="um-tl-a" href="' + o.href + '"><span class="um-tl-i"></span>' +
        '<em class="um-no">' + ("0" + i).slice(-2) + "</em>" + (r ? pericolo(r.lv, true) : '<em class="um-ct">' + o.topics + " giocate</em>") +
        '<span class="um-tl-t"><small class="um-k">' + esc(r ? r.b : "") + (fx ? " · " + esc(FXN[fx]) : "") + " · " + o.topics + " " + (o.topics === 1 ? "giocata" : "giocate") + "</small><b>" + esc(s.n) + "</b>" +
        "<i>" + esc(s.s || o.desc) + "</i>" + (r && r.mo ? '<span class="um-tl-mo">' + icon("claws") + "<span>Si aggirano: " + esc(r.mo.join(", ")) + "</span></span>" : "") +
        (subs.length ? '<span class="um-tl-subs">' + subs.map(function (x) { return '<span data-um-href="' + fHref(x) + '">' + icon("arrow") + esc(SEC[x].n) + "</span>"; }).join("") + "</span>" : "") + "</span></a>" +
        '<div class="um-tl-f">' + lastFoot(o) + icon("right") + "</div></article>";
    }
    /* capitolo I: la Locanda (Bacheca, il Tomo, Alleanze) */
    if (vis[0].length) {
      out += '<section class="um-cap" id="um-s' + (++n) + '">' + chapter(n, CATS[0].n, CATS[0].sub, statLine(vis[0], F)) +
        '<div class="um-cards um-cards-' + Math.min(4, vis[0].length) + '">' + vis[0].map(function (k) { return card(k, ++ix); }).join("") + "</div></section>";
    }
    /* capitolo II: lo Schedario, tutto in una schermata */
    if (vis[1].length) {
      var lo = has("libro") ? F[SEC.libro.id] : null, WAIT = has("attesa") ? F[SEC.attesa.id].topics : 0;
      out += '<section class="um-cap um-cap-fit" id="um-s' + (++n) + '">' + chapter(n, CATS[1].n, CATS[1].sub, statLine(vis[1], F)) +
        '<div class="um-sch"><div class="um-sch-l"><a class="um-sch-img" href="' + fHref("libro") + '" style="--img:url(\'' + CITY.schedario + '\')"><span class="um-stamp">Archivio<br>di Oxenfurt</span><b>Lo Schedario</b><small>Schede, volti e legami</small></a>' +
        "<p>Ogni nome che entra nel Continente passa da qui: lo staff lo legge, lo approva e lo mette in archivio.</p>" +
        '<ol class="um-sch-list">' + vis[1].map(function (k) { var s = SEC[k], o = F[s.id]; return '<li><a href="' + o.href + '"><em>' + ("0" + (++ix)).slice(-2) + "</em><b>" + esc(s.n) + "</b><span>" + (o.topics ? o.topics : "") + "</span>" + icon("right") + "</a></li>"; }).join("") + "</ol>" +
        '<ol class="um-steps"><li>' + rune(0, "um-rune-s") + '<span>Leggi il Tomo<small>il mondo nel ' + anno + "</small></span></li><li>" + rune(1, "um-rune-s") + "<span>Prenota un volto<small>nei Prestavolti</small></span></li><li>" + rune(2, "um-rune-s") + "<span>Scrivi la scheda<small>lo staff la approva</small></span></li></ol></div>" +
        '<div class="um-sch-r"><div class="um-sch-hd"><div><p class="um-k"><b>■</b> Il registro</p><h3>Chi cammina nel Continente</h3></div><p class="um-sch-st" data-um-reg data-wait="' + WAIT + '">' +
        "<b>" + (lo ? lo.topics : 0) + "</b> personaggi approvati / <b>…</b> terre / <b>" + WAIT + "</b> in revisione</p></div>" +
        '<div class="um-sch-h"><p class="um-k"><b>■</b> I volti</p><span data-um-volti></span></div><div class="um-wall" data-um-wall>' + [0, 1, 2, 3, 4].map(function () { return '<span class="um-face um-face-0"><i></i><b>Il prossimo volto</b><small>ancora sulla strada</small></span>'; }).join("") + "</div>" +
        '<div class="um-sch-h"><p class="um-k"><b>■</b> Le terre d\'origine</p><span>' + PATRIE.length + ' terre</span></div><div class="um-cg">' + PATRIE.map(function (p) { return '<span class="um-cgi" data-pk="' + p.k + '" style="--c:' + p.c + '" title="' + esc(p.n) + '"><b>' + esc(p.n.charAt(0)) + "</b><span>" + esc(p.n) + "</span><i></i></span>"; }).join("") + "</div>" +
        '<p class="um-sch-f"><a href="' + fHref("libro") + '">Tutte le schede ' + icon("right") + '</a><a href="' + fHref("ritratti") + '">Prenota un volto ' + icon("right") + '</a><a href="' + fHref("legami") + '">Cerca un legame ' + icon("right") + "</a></p></div></div></section>";
    }
    /* capitoli III e IV: i luoghi di gioco a mosaico, ciascuno in una schermata. Il riquadro grande va dove si è giocato per ultimo */
    function lastT(k) { var o = F[SEC[k].id]; return o && o.last ? +parseWhen(o.last.when) : 0; }
    [2, 3].forEach(function (c) {
      if (!vis[c].length) return;
      var ids = vis[c].slice(), big = "";
      if (ids.length === 9) {
        big = ids.slice().sort(function (a, b) { return lastT(b) - lastT(a); })[0];
        if (!lastT(big)) big = ids[0];
        ids = [big].concat(ids.filter(function (k) { return k !== big; }));
      }
      out += '<section class="um-cap um-cap-fit" id="um-s' + (++n) + '">' + chapter(n, CATS[c].n, CATS[c].sub, statLine(vis[c], F)) +
        '<div class="um-mos um-mos-' + ids.length + '">' + ids.map(function (k) { return tile(k, ++ix, k === big ? "um-tl-big" : ""); }).join("") + "</div></section>";
    });
    /* capitolo V: fuori dal gioco */
    if (vis[4].length) {
      out += '<section class="um-cap" id="um-s' + (++n) + '">' + chapter(n, CATS[4].n, CATS[4].sub, statLine(vis[4], F)) +
        '<div class="um-cards um-cards-' + Math.min(4, vis[4].length) + '">' + vis[4].map(function (k) { return card(k, ++ix); }).join("") + "</div></section>";
    }
    if (!vis[2].length && !vis[3].length) out += '<section class="um-closed"><h3>Le porte sono chiuse</h3><p>Il Continente si sta preparando. Le strade si apriranno presto.</p></section>';

    /* le tre tavole in fondo, allineate alle colonne qui sopra */
    var lvAll = REGNI.map(function (r) { return r.lv; }), alert = Math.min(3, Math.round(lvAll.reduce(function (a, b) { return a + b; }, 0) / lvAll.length) + (moon.piena ? 1 : 0) - 1);
    var voce = voci[1] || voci[0];
    var foot3 = '<section class="um-f3" aria-label="Il Continente in breve">' +
      '<div class="um-f3a"><span class="um-f3-map">' + MAPPA + "</span><div>" +
      '<p class="um-f3-st"><b data-um-pg>…</b> personaggi nel Continente</p>' +
      '<p class="um-f3-on">' + (online ? ST.online.slice(0, 4).map(function (u) { return '<a href="' + esc(u.href) + '">' + esc(u.n) + "</a>"; }).join(" · ") : "Nessuno in strada, per ora.") + "</p>" +
      '<div class="um-f3-wx">' + icon(sky.ic) + "<div><b>" + sky.t + "°</b><span>" + esc(sky.n) + "</span></div><small>" + esc(st.n) + "<i>" + esc(moon.n.toLowerCase()) + "</i></small></div>" +
      '<p class="um-f3-road um-road-' + alert + '"><i></i><span>' + STRADE[Math.max(0, alert)] + "</span></p></div></div>" +
      '<div class="um-f3b"><span class="um-f3-sprig">' + LILLA + '</span><div class="um-f3-say">' + (voce ? "<q>" + voce.html + "</q>" + (voce.da ? "<cite>— " + esc(voce.da) + "</cite>" : "") : "<q>Lillà e uva spina. Ci sono profumi che non si dimenticano.</q><cite>— detto di locanda</cite>") + "</div></div>" +
      '<a class="um-f3c" href="' + fHref("attesa") + '">' + emblem("um-f3-emb") + '<span class="um-f3-dest"><b>Scegli il tuo destino.</b><b>Scrivi la tua leggenda.</b><span class="um-f3-sword">' + SPADA + "</span></span></a></section>";

    home.innerHTML = hero + dash + '<div class="um-col">' + out + foot3 + "</div>";
    var cont = $(".container");
    cont.insertBefore(home, cont.firstChild);
    var tag = $(".container > div.tag");
    if (tag) { var slot = el("section", "um-cap um-tagslot", chapter(6, "Il fuoco", "la chiacchiera accanto al camino", "")); slot.appendChild(tag); $(".um-col", home).appendChild(slot); }

    /* gli effetti: i sensi da witcher sull'ingresso, il tempo sui luoghi */
    try { sensi($(".um-hero", home)); } catch (e) {}
    $$(".um-tl-r[data-fx]", home).forEach(function (t) { var k = t.getAttribute("data-fx"); if (k) fxOn($(".um-tl-a", t), k, t.classList.contains("um-tl-big") ? 0.6 : 0.35); });

    var clk = $("[data-um-now]", home);
    if (clk) setInterval(function () { clk.textContent = hhmm(new Date()); }, 20000);
    home.addEventListener("click", function (e) {
      var a = e.target.closest("[data-um-go]"); if (!a) return;
      var t = d.getElementById(a.getAttribute("href").slice(1)); if (!t) return;
      e.preventDefault(); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 60, behavior: "smooth" });
    });
    railDots(home);
    home.addEventListener("click", function (e) { var sb = e.target.closest("[data-um-href]"); if (!sb) return; e.preventDefault(); e.stopPropagation(); location.href = sb.getAttribute("data-um-href"); });
    /* quante schede aspettano: la sottosezione si legge a parte */
    if (S.attesa && $("[data-um-reg]", home)) getDoc("/?f=" + S.attesa).then(function (doc) {
      var w = topicRows(doc).length, stt = $("[data-um-reg]", home), li = $('.um-sch-list a[href$="f=' + S.attesa + '"] span', home);
      if (stt) { stt.setAttribute("data-wait", w); var bs = $$("b", stt); if (bs[2]) bs[2].textContent = w; }
      if (li && w) li.textContent = w;
    }).catch(function () {});
    /* il registro: volti e terre, dalle schede approvate */
    registry().then(function (reg) {
      var la = $('.um-sch-list a[href$="f=' + S.libro + '"] span', home); if (la && reg.list.length) la.textContent = reg.list.length;
      $$("[data-um-pg]", home).forEach(function (pg) { pg.textContent = reg.list.length; });
      if (!$("[data-um-wall]", home)) return null;
      var cnt = {};
      reg.list.forEach(function (x) { var t = norm(x.desc + " " + x.title), p = PATRIE.filter(function (k) { return k.re.test(t); })[0]; if (p) cnt[p.k] = (cnt[p.k] || 0) + 1; });
      var abit = Object.keys(cnt).length, stt = $("[data-um-reg]", home), tr = $("[data-um-terre]", home);
      if (tr) tr.textContent = abit;
      if (stt) stt.innerHTML = "<b>" + reg.list.length + "</b> " + (reg.list.length === 1 ? "personaggio approvato" : "personaggi approvati") + " / <b>" + abit + "</b> " + (abit === 1 ? "terra" : "terre") + " / <b>" + (stt.getAttribute("data-wait") || 0) + "</b> in revisione";
      $$(".um-cgi", home).forEach(function (a) { var v = cnt[a.getAttribute("data-pk")]; if (v) { a.classList.add("on"); $("i", a).textContent = v; } });
      var last = reg.list.slice().sort(function (a, b) { return +b.tid - +a.tid; }).slice(0, 5);
      var vv = $("[data-um-volti]", home); if (vv) vv.textContent = reg.list.length + (reg.list.length === 1 ? " volto" : " volti");
      return Promise.all(last.map(function (x) { return sheet(x.tid); })).then(function (cs) {
        var wall = $("[data-um-wall]", home), html = cs.map(function (c) {
          if (!c) return "";
          return '<a class="um-face" href="/?t=' + c.tid + '" style="--c:' + charCol(c) + '"><i>' + (c.ritratto ? '<img src="' + esc(c.ritratto) + '" alt="" loading="lazy">' : "") + "<em>" + esc(patriaOf(c) ? patriaOf(c).n.charAt(0) : "✦") + "</em></i><b>" + esc(c.nome) + "</b><small>" + esc(c.titolo || profName(c)) + "</small></a>";
        }).join("");
        var k = cs.filter(Boolean).length;
        wall.innerHTML = html + [0, 1, 2, 3, 4].slice(k).map(function () { return '<span class="um-face um-face-0"><i></i><b>Il prossimo volto</b><small>ancora sulla strada</small></span>'; }).join("");
      });
    }).catch(function () {});
  }

  /* i puntini a destra: un salto per ogni capitolo */
  function railDots(home) {
    var parts = $$("section[id^=um-s]", home);
    if (parts.length < 2) return;
    var r = el("nav", "", parts.map(function (p) { var h = $("h2, h1", p); return '<a href="#' + p.id + '" title="' + esc(h ? h.textContent.replace(/\s+/g, " ").trim() : "") + '"></a>'; }).join(""));
    r.id = "um-dots";
    d.body.appendChild(r);
    r.addEventListener("click", function (e) {
      var a = e.target.closest("a"); if (!a) return;
      e.preventDefault();
      var t = d.getElementById(a.getAttribute("href").slice(1));
      if (t) scrollTo({ top: t.id === "um-s0" ? 0 : t.getBoundingClientRect().top + scrollY - 60, behavior: "smooth" });
    });
    var links = $$("a", r);
    onScroll(function () {
      var cur = 0;
      parts.forEach(function (p, i) { if (p.getBoundingClientRect().top < innerHeight * .42) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle("on", i === cur); });
    });
  }
  /* ======================================================================
     LE SEZIONI: la testata di ogni luogo (con il tempo, il pericolo e i mostri) e l'elenco delle giocate
     ====================================================================== */
  function proscenio(id, title, desc, small) {
    var s = secOf(id), r = s ? s.regno : null, cat = s ? CATOF[s.k] : null;
    var img = s ? s.img : CONTINENTE.img, col = s && s.col ? s.col : "";
    title = title || (s ? s.n : "");
    var par = s && PARENT[s.k] ? SEC[PARENT[s.k]] : null;
    var crumbs = '<p class="um-crumbs"><a href="/">Lilac &amp; Gooseberries</a>' + (cat ? "<i>◆</i><span>" + esc(cat.n) + "</span>" : "") + (par ? '<i>◆</i><a href="' + fHref(par.k) + '">' + esc(par.n) + "</a>" : "") + "<i>◆</i><b>" + esc(title) + "</b></p>";
    var subs = s ? (SUBS[s.k] || []).filter(function (x) { return SEC[x] && SEC[x].id; }) : [];
    var info = "", now = new Date(), fx = r ? fxOf(r, now) : "";
    if (r && !small) {
      info = '<section class="um-info" style="--c:' + col + '"><header><b>■ ' + esc(r.n) + '</b><span class="um-k">' + esc(cat ? cat.n : "") + "</span>" + pericolo(r.lv) + "</header>" +
        '<div class="um-info-b"><div class="um-info-x"><p>' + esc(r.terra) + "</p><p>" + esc(r.oggi) + "</p></div>" +
        '<dl><div><dt>Chi comanda</dt><dd>' + esc(r.chi) + "</dd></div><div><dt>Dove</dt><dd>" + esc(r.cap) + "</dd></div>" +
        "<div><dt>Che cosa si teme</dt><dd>" + esc(r.teme) + "</dd></div><div><dt>Luoghi</dt><dd>" + esc(r.luoghi) + "</dd></div></dl></div>" +
        '<footer class="um-info-mo">' + icon("claws") + "<span>Si aggirano</span>" + r.mo.map(function (m) { return '<a href="' + fHref("tomo") + '#c-bestiario" data-um-book="bestiario">' + esc(m) + "</a>"; }).join("") +
        (fx ? '<em class="um-info-wx">' + icon({ rain: "rain", snow: "snow", mist: "fog", dust: "wind", embers: "flame", lights: "star", ash: "flame", sparks: "star" }[fx] || "cloud") + esc(FXN[fx]) + "</em>" : "") + "</footer></section>";
    }
    return '<section class="um-pros' + (small ? " um-pros-s" : "") + (r ? " um-pros-regno" : "") + '"' + (col ? ' style="--c:' + col + '"' : "") + (fx ? ' data-fx="' + fx + '"' : "") + ">" +
      '<div class="um-pros-img" style="--img:url(\'' + img + '\')"></div>' +
      '<div class="um-pros-in"><div class="um-pros-t">' + crumbs + "<h1>" + esc(title) + "</h1>" +
      ((desc || (s && s.s)) ? '<p class="um-pros-p">' + esc(desc || s.s) + "</p>" : "") +
      (r ? '<p class="um-pros-l">' + esc(r.b) + (fx ? " ◆ " + esc(FXN[fx]) : "") + " ◆ pericolo " + esc(PERICOLO[r.lv].toLowerCase()) + "</p>" : "") +
      (subs.length ? '<p class="um-pros-sub"><span>Qui dentro</span>' + subs.map(function (x) { return '<a href="' + fHref(x) + '">' + icon("arrow") + esc(SEC[x].n) + "</a>"; }).join("") + "</p>" : "") + "</div></div></section>" + info;
  }
  function forumPage() {
    var fo = $(".forum");
    if (!fo) return;
    var f = param("f"), s = secOf(f);
    H.classList.add("um-p-forum");
    H.setAttribute("data-um-sec", s ? s.k : f);
    if (isGame(f)) H.classList.add("um-game");
    var cont = $(".container"), nav = $(".container > ul.nav");
    var t = $(".mback_center h1, .mtitle h1, .mback .mtitle", fo) || $("h1");
    var title = s ? s.n : t ? t.textContent.trim() : d.title;
    var wrap = el("div", "", proscenio(f, title, "", false)), hero = wrap.firstChild, ref = nav ? nav.nextSibling : cont.firstChild;
    /* la testata va a tutta larghezza, fuori dalla colonna (come nelle Cronache) */
    cont.parentNode.insertBefore(hero, cont);
    while (wrap.firstChild) cont.insertBefore(wrap.firstChild, ref);
    if (nav) nav.classList.add("um-nav-ff");
    var fx = hero.getAttribute("data-fx");
    if (fx) fxOn(hero, fx, 0.7);
    $$("ol.big_list > li", fo).forEach(function (li, i) {
      var aa = $(".aa", li);
      if (aa) aa.setAttribute("data-n", ROMAN[i + 1] || String(i + 1));
      if (!$(".bb h3 a", li)) li.classList.add("um-li-empty");
    });
    subPlaces(f, title);
    $$("ol.big_list > li.um-li-empty", fo).forEach(function (li) {
      if (!li.textContent.trim()) li.insertAdjacentHTML("beforeend", '<p class="um-empty">' + (isGame(f) ? "Nessuna giocata, per ora. La prima la apri tu." : "Nessuna discussione, per ora.") + "</p>");
    });
    if (f === S.tomo) {
      var bk = el("div", "um-book-inline", "");
      cont.insertBefore(bk, cont.firstChild);
      renderBook(bk, location.hash.replace(/^#c-/, ""));
      H.classList.add("um-p-book");
    }
    if (f === S.libro) landFilter(fo);
  }
  /* i luoghi dentro un regno (le sottosezioni di ForumFree) come riquadri con la foto */
  function subPlaces(f, title) {
    var board = $(".container > ul.board");
    if (!board) return;
    var lis = $$("ul.big_list > li[id^=f]", board);
    if (!lis.length) return;
    var cards = lis.map(function (li) {
      var id = li.id.slice(1), s = secOf(id), a = $(".bb h3 a", li) || $("a[href*='f=']", li);
      var n = s ? s.n : a ? a.textContent.trim() : "", desc = s ? s.s : (($(".bb .desc", li) || {}).textContent || "").trim();
      var t = num(($(".topics em", li) || {}).textContent), r = num(($(".replies em", li) || {}).textContent);
      var w = $(".zz .where a", li), when = (($(".zz .when", li) || {}).textContent || "").trim();
      var img = s ? s.img : CONTINENTE.img, col = s && s.col ? s.col : "";
      return '<a class="um-sub" href="/?f=' + id + '" style="--img:url(\'' + img + '\')' + (col ? ";--c:" + col : "") + '"><span class="um-sub-i"></span><span class="um-sub-t"><small>' + (isGame(id) ? (t === 1 ? "1 giocata" : t + " giocate") : (t === 1 ? "1 discussione" : t + " discussioni")) + " · " + r + " " + (r === 1 ? "risposta" : "risposte") + "</small><b>" + esc(n) + "</b>" + (desc ? "<i>" + esc(desc) + "</i>" : "") +
        (w ? '<em>Ultimo: ' + esc(w.textContent.trim()) + (when ? " · " + esc(when.replace(/,?\s*\d{1,2}:\d{2}$/, "")) : "") + "</em>" : "") + "</span>" + icon("right") + "</a>";
    }).join("");
    var sec = el("section", "um-subs", '<header class="um-subs-h"><span class="um-k"><b>■</b> Qui dentro</span><h3>' + (lis.length === 1 ? "Un luogo" : lis.length + " luoghi") + " dentro " + esc(title) + '</h3></header><div class="um-subs-g um-subs-' + Math.min(4, lis.length) + '">' + cards + "</div>");
    board.parentNode.insertBefore(sec, board);
    board.style.display = "none";
  }
  /* nelle schede approvate: sfoglia per terra d'origine */
  function landFilter(fo) {
    var rows = $$("ol.big_list > li", fo).filter(function (li) { return $(".bb h3 a", li); });
    if (!rows.length) return;
    var cnt = {};
    rows.forEach(function (li) {
      var t = norm((($(".bb .desc", li) || {}).textContent || "") + " " + (($(".bb h3", li) || {}).textContent || ""));
      var p = PATRIE.filter(function (x) { return x.re.test(t); })[0];
      var key = p ? p.k : "altro";
      li.setAttribute("data-c", key);
      if (p) li.style.setProperty("--c", p.c);
      cnt[key] = (cnt[key] || 0) + 1;
    });
    var bar = el("div", "um-filter", '<span class="um-k">Sfoglia per terra</span><button type="button" class="on" data-c="">Tutte <em>' + rows.length + "</em></button>" +
      PATRIE.filter(function (p) { return cnt[p.k]; }).map(function (p) { return '<button type="button" data-c="' + p.k + '" style="--c:' + p.c + '"><i class="um-dot"></i>' + esc(p.n) + " <em>" + cnt[p.k] + "</em></button>"; }).join("") +
      (cnt.altro ? '<button type="button" data-c="altro">Senza patria <em>' + cnt.altro + "</em></button>" : ""));
    fo.parentNode.insertBefore(bar, fo);
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      var v = b.getAttribute("data-c");
      $$("button", bar).forEach(function (x) { x.classList.toggle("on", x === b); });
      rows.forEach(function (li) { li.style.display = !v || li.getAttribute("data-c") === v ? "" : "none"; });
    });
  }
  /* ======================================================================
     LO SCHEDARIO: lettura delle schede, registro dei personaggi, la pagina della scheda
     (sistema: The Witcher - Gioco di Ruolo: nove statistiche, abilità, magie, equipaggiamento)
     ====================================================================== */
  var KEYS = {
    "nome": "nome", "nome completo": "nome", "titolo": "titolo", "rango": "titolo", "carica": "titolo", "eta": "eta",
    "razza": "razza", "popolo": "razza", "patria": "patria", "regno": "patria", "origine": "patria", "terra": "patria", "luogo di nascita": "patria",
    "professione": "prof", "mestiere": "prof", "scuola": "scuola",
    "prestavolto": "volto", "volto": "volto", "ritratto": "ritratto", "immagine": "ritratto", "avatar": "ritratto",
    "giocatore": "giocatore", "interpretato da": "giocatore", "citazione": "citazione", "motto": "citazione",
    "statistiche": "stat", "abilita": "abilita", "abilita esclusive": "esclusive", "abilita esclusiva": "esclusive",
    "magie": "magie", "magia": "magie", "segni": "magie", "incantesimi": "magie", "equipaggiamento": "equip", "corone": "corone",
    "ps": "ps", "punti salute": "ps", "res": "res", "resistenza": "res", "vigore": "vig", "rec": "rec", "recupero": "rec",
    "gri": "gri", "grinta": "gri", "corsa": "corsa", "balzo": "balzo", "ingombro": "ing",
    "aspetto": "aspetto", "aspetto fisico": "aspetto", "carattere": "carattere", "storia": "storia", "legami": "legami", "note": "note"
  };
  var LONG = { aspetto: 1, carattere: 1, storia: 1, legami: 1, note: 1 };
  var TEXTS = [["aspetto", "Aspetto"], ["carattere", "Carattere"], ["storia", "Storia"], ["legami", "Legami"], ["note", "Note"]];
  var STAT_RE = /\b(INT|RIF|DES|FIS|VEL|EMP|MAN|VOL|FOR)\b\s*[:=]?\s*(-?[0-9]{1,2})/gi;

  function postBody(p) { return $("table.color > tbody > tr:last-child > td", p) || $("table.color td", p); }
  function textLines(node) {
    var c = node.cloneNode(true);
    $$(".um-raw", c).forEach(function (r) { r.remove(); });
    $$("img", c).forEach(function (i) { i.replaceWith(" " + (i.getAttribute("src") || "") + " "); });
    $$("a[href]", c).forEach(function (a) { if (/^https?:/.test(a.getAttribute("href")) && /^https?:\/\//.test(a.textContent.trim())) a.replaceWith(a.getAttribute("href")); });
    $$("br", c).forEach(function (b) { b.replaceWith("\n"); });
    $$("p,div,li,tr,h1,h2,h3,h4,blockquote,table", c).forEach(function (e) { e.append("\n"); });
    return c.textContent.split("\n");
  }
  function parseSheet(td, title) {
    var c = { st: {}, text: {} }, cur = null;
    textLines(td).forEach(function (raw) {
      var line = raw.replace(/ /g, " ").trim();
      var m = line.match(/^([^:]{2,32}?)\s*:\s*(.*)$/), key = null;
      if (m && !/https?$/i.test(m[1])) {
        var k = norm(m[1]).replace(/^[\s\-•*]+/, "");
        if (KEYS[k]) key = KEYS[k];
        else if (SK[k]) key = "st:" + k;
      }
      if (key) {
        cur = null;
        var val = m[2].trim();
        if (key.indexOf("st:") === 0) { var n0 = parseInt(val, 10); if (!isNaN(n0)) c.st[key.slice(3)] = n0; return; }
        if (LONG[key]) { cur = key; c.text[key] = val ? [val] : []; return; }
        c[key] = val;
        return;
      }
      if (!cur) return;
      if (!line) { if (c.text[cur].length) c.text[cur].push(""); return; }
      c.text[cur].push(line);
    });
    if (c.ritratto) { var u = c.ritratto.match(/https?:\/\/\S+/); c.ritratto = u ? u[0] : ""; }
    if (!c.nome) c.nome = title || "Senza nome";
    return finish(c);
  }
  /* "Scherma 11, Atletica 10" -> [{n, v, s}] */
  function skillList(t) {
    return String(t || "").split(/\s*[,;|]\s*(?![^()]*\))/).map(function (x) {
      x = x.trim();
      if (!x || /^\(.*\)$/.test(x)) return null;
      var m = x.match(/^(.*?)\s*[:=]?\s*\+?(\d{1,2})\s*$/), name = m ? m[1].trim() : x, a = findAbil(name);
      return { n: a ? a.n : name, v: m ? +m[2] : null, s: a ? a.s : "" };
    }).filter(Boolean);
  }
  function plainList(t) {
    return String(t || "").split(/\s*[,;|]\s*(?![^()]*\))/).map(function (x) { return x.trim(); }).filter(function (x) { return x && !/^(nessun[oa]?|-|—|\(.*\))$/i.test(x); });
  }
  function finish(c) {
    STAT_RE.lastIndex = 0;
    var m, s = String(c.stat || "");
    while ((m = STAT_RE.exec(s))) c.st[m[1].toLowerCase()] = parseInt(m[2], 10);
    c.ab = skillList(c.abilita);
    c.ex = skillList(c.esclusive);
    c.mg = plainList(c.magie);
    c.eq = plainList(c.equip);
    var p = findProf(c.prof);
    c.pk = p ? p.k : "";
    var pa = patriaOf(c);
    c.pa = pa ? pa.k : "";
    c.dv = derivedOf(c);
    return c;
  }
  function patriaOf(c) {
    if (!c) return null;
    if (c.pa && PK[c.pa]) return PK[c.pa];
    var t = norm((c.patria || "") + " " + (c.scuola && /witcher/i.test(c.prof || c.razza || "") ? "" : ""));
    if (!t) return null;
    for (var i = 0; i < PATRIE.length; i++) if (PATRIE[i].re.test(t)) return PATRIE[i];
    return null;
  }
  function profName(c) { var p = PFK[c.pk]; return p ? p.n + (p.k === "witcher" && c.scuola ? " " + c.scuola.replace(/^(scuola\s+)?/i, "") : "") : c.prof || ""; }
  /* i valori derivati: si calcolano dalle statistiche, ma quelli scritti nella scheda vincono */
  function derivedOf(c) {
    var o = c.st || {}, w = function (k) { var n = parseInt(String(c[k] || "").replace(/[^\d-]/g, ""), 10); return isNaN(n) ? null : n; };
    var base = o.fis != null && o.vol != null ? Math.floor((o.fis + o.vol) / 2) : null, p = PFK[c.pk];
    var corsa = o.vel != null ? o.vel * 3 : null;
    return {
      ps: w("ps") != null ? w("ps") : base != null ? base * 5 : null,
      res: w("res") != null ? w("res") : base != null ? base * 5 : null,
      rec: w("rec") != null ? w("rec") : base,
      gri: w("gri") != null ? w("gri") : base,
      corsa: w("corsa") != null ? w("corsa") : corsa,
      balzo: w("balzo") != null ? w("balzo") : corsa != null ? Math.floor(corsa / 5) : null,
      ing: w("ing") != null ? w("ing") : o.fis != null ? o.fis * 10 : null,
      vig: w("vig") != null ? w("vig") : p ? p.vig : null
    };
  }
  function hasStats(c) { return c && c.st && Object.keys(c.st).length > 0; }
  function skillVal(c, name) {
    var a = findAbil(name), list = (c.ab || []).concat(c.ex || []), n = norm(a ? a.n : name);
    for (var i = 0; i < list.length; i++) if (norm(list[i].n) === n) return list[i].v || 0;
    return 0;
  }
  function topicRows(doc) {
    return $$("ol.big_list > li", doc).map(function (li) {
      var a = $(".bb h3 a", li) || $("h3 a", li);
      if (!a) return null;
      var t = param("t", a.getAttribute("href")) || ((li.className.match(/\bt(\d{5,})\b/) || [])[1]);
      var mm = li.className.match(/\bm(\d+)\b/), au = $(".xx a", li);
      return { tid: t, title: a.textContent.trim(), desc: (($(".bb .desc", li) || $(".bb h4", li) || {}).textContent || "").trim(), uid: mm ? mm[1] : "", nick: au ? au.textContent.trim() : "" };
    }).filter(function (x) { return x && x.tid; });
  }
  var regP = null;
  function registry(force) {
    if (!S.libro) return Promise.resolve({ byUser: {}, byNick: {}, list: [] });
    if (!force) { var r = store.get("reg3", 6e5); if (r) return Promise.resolve(r); }
    if (regP && !force) return regP;
    regP = getDoc("/?f=" + S.libro).then(function (doc) {
      var reg = { byUser: {}, byNick: {}, list: [] };
      function add(rows) {
        rows.forEach(function (x) {
          if (reg.list.some(function (y) { return y.tid === x.tid; })) return;
          reg.list.push(x);
          (reg.byUser[x.uid] = reg.byUser[x.uid] || []).push(x);
          (reg.byNick[norm(x.nick)] = reg.byNick[norm(x.nick)] || []).push(x);
        });
      }
      add(topicRows(doc));
      var steps = [];
      $$('a[href*="st="]', doc).forEach(function (a) { var s = +param("st", a.getAttribute("href")); if (s && steps.indexOf(s) < 0) steps.push(s); });
      return Promise.all(steps.slice(0, 8).map(function (s) { return getDoc("/?f=" + S.libro + "&st=" + s).catch(function () { return null; }); }))
        .then(function (docs) { docs.forEach(function (x) { if (x) add(topicRows(x)); }); store.set("reg3", reg); return reg; });
    }).catch(function () { return { byUser: {}, byNick: {}, list: [] }; });
    return regP;
  }
  var shP = {};
  function sheet(tid, force) {
    if (!force) { var s = store.get("s3:" + tid, 6e5); if (s) return Promise.resolve(s); }
    if (shP[tid] && !force) return shP[tid];
    shP[tid] = getDoc("/?t=" + tid).then(function (doc) {
      var p = $("li.post", doc), h1 = $(".mback_center h1", doc) || $(".mtitle h1", doc);
      var c = p ? parseSheet(postBody(p), h1 ? h1.textContent.trim() : "") : finish({ nome: "?", st: {}, text: {} });
      c.tid = tid;
      store.set("s3:" + tid, c);
      return c;
    }).catch(function () { return null; });
    return shP[tid];
  }

  /* ---------- pezzi della scheda ---------- */
  function dots(n, max) {
    var s = "";
    for (var i = 0; i < (max || 4); i++) s += '<i class="' + (i < n ? "on" : "") + '"></i>';
    return '<span class="um-dots" aria-label="' + n + " su " + (max || 4) + '">' + s + "</span>";
  }
  /* ogni riga scritta nella scheda è un paragrafo */
  function paras(lines) {
    return (lines || []).filter(function (l) { return l && l.trim(); }).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
  }
  function charCol(c) { var p = patriaOf(c); return p ? p.c : "var(--or)"; }
  function oval(c, cls) {
    var ini = String(c.nome || "?").trim().charAt(0);
    return '<span class="um-oval' + (cls ? " " + cls : "") + (c.ritratto ? "" : " um-oval-0") + '" style="--c:' + charCol(c) + '">' +
      (c.ritratto ? '<img src="' + esc(c.ritratto) + '" alt="" loading="lazy">' : "<b>" + esc(ini) + "</b>") + "</span>";
  }
  /* le nove statistiche in tessere, con la barra */
  function statGrid(c, mini) {
    return '<div class="um-st' + (mini ? " um-st-s" : "") + '">' + STATS.map(function (s) {
      var v = c.st[s[0]];
      if (v == null) v = "–";
      var w = typeof v === "number" ? Math.max(0, Math.min(10, v)) * 10 : 0;
      return '<span class="um-st-c" title="' + esc(s[2] + " · " + s[3]) + '" style="--w:' + w + '%"><i>' + s[1] + "</i><b>" + v + "</b>" + (mini ? "" : "<small>" + s[2] + "</small>") + "</span>";
    }).join("") + "</div>";
  }
  var DERIV = [["ps", "PS", "Punti Salute"], ["res", "RES", "Resistenza"], ["vig", "VIG", "Vigore"], ["rec", "REC", "Recupero"], ["gri", "GRI", "Grinta"], ["corsa", "COR", "Corsa"], ["balzo", "BAL", "Balzo"], ["ing", "ING", "Ingombro"]];
  function derivRow(c, few) {
    var D = c.dv || {};
    return '<div class="um-dv">' + DERIV.filter(function (x, i) { return D[x[0]] != null && (!few || i < 3); }).map(function (x) {
      return '<span title="' + x[2] + '"><b>' + D[x[0]] + "</b><small>" + (few ? x[1] : x[2]) + "</small></span>";
    }).join("") + "</div>";
  }
  /* la scheda diventa una pagina dello Schedario */
  function goldPage(c, approved, author) {
    var col = charCol(c), pa = patriaOf(c), pf = PFK[c.pk];
    var chips = [["Razza", c.razza], ["Patria", c.patria || (pa ? pa.n : "")], ["Professione", profName(c)], ["Età", c.eta]]
      .filter(function (x) { return x[1] && !/\//.test(x[1]); }).map(function (x) { return "<span><small>" + x[0] + "</small>" + esc(x[1]) + "</span>"; }).join("");
    var groups = STATS.map(function (s) {
      var list = c.ab.filter(function (a) { return a.s === s[0]; });
      if (!list.length) return "";
      return '<div class="um-sk-g"><h5><i>' + s[1] + "</i>" + s[2] + "<b>" + (c.st[s[0]] != null ? c.st[s[0]] : "") + "</b></h5>" + list.map(function (a) {
        var base = c.st[a.s] != null && a.v != null ? c.st[a.s] + a.v : null, info = AK[norm(a.n)];
        return '<div class="um-sk"' + (info ? ' title="' + esc(info.d) + '"' : "") + "><span>" + esc(a.n) + "</span><b>" + (a.v != null ? a.v : "") + "</b>" + (base != null ? "<em>" + base + "</em>" : "") + "</div>";
      }).join("") + "</div>";
    }).join("");
    var other = c.ab.filter(function (a) { return !a.s; });
    if (other.length) groups += '<div class="um-sk-g"><h5><i>—</i>Altre</h5>' + other.map(function (a) { return '<div class="um-sk"><span>' + esc(a.n) + "</span><b>" + (a.v != null ? a.v : "") + "</b></div>"; }).join("") + "</div>";
    var ex = c.ex.length ? '<h3 class="um-gp-k um-gp-k2">Abilità esclusive</h3><div class="um-ex">' + c.ex.map(function (a) { return "<span><b>" + esc(a.n) + "</b>" + (a.v != null ? "<em>" + a.v + "</em>" : "") + "</span>"; }).join("") + "</div>" : "";
    var mg = c.mg.length ? '<h3 class="um-gp-k um-gp-k2">Magie</h3><div class="um-mg">' + c.mg.map(function (x) { return "<span>" + icon("star") + esc(x) + "</span>"; }).join("") + "</div>" : "";
    var eq = c.eq.length ? '<h3 class="um-gp-k um-gp-k2">Equipaggiamento</h3><ul class="um-eq">' + c.eq.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "";
    var texts = TEXTS.filter(function (t) { return c.text[t[0]] && c.text[t[0]].join("").trim(); });
    var tabs = texts.length ? '<section class="um-gp-tx"><nav>' + texts.map(function (t, i) { return '<button type="button" class="' + (i ? "" : "on") + '" data-tx="' + t[0] + '">' + t[1] + "</button>"; }).join("") + "</nav>" +
      texts.map(function (t, i) { return '<div class="um-gp-tp' + (i ? "" : " on") + '" data-tx="' + t[0] + '">' + paras(c.text[t[0]]) + "</div>"; }).join("") + "</section>" : "";
    return '<article class="um-gp" style="--c:' + col + '">' +
      '<header class="um-gp-h">' + oval(c, "um-oval-xl") +
      '<div class="um-gp-t"><p class="um-k">' + (approved ? "Schede approvate" : "Schede in revisione") + " <i>✦</i> " + esc(pa ? pa.n : c.patria || "Senza patria") + "</p>" +
      "<h2>" + esc(c.nome) + "</h2>" + (c.titolo ? '<p class="um-gp-ti">' + esc(c.titolo) + "</p>" : "") +
      '<div class="um-chips">' + chips + "</div>" +
      (c.citazione ? '<p class="um-gp-q">« ' + esc(c.citazione.replace(/^[«"“]|[»"”]$/g, "")) + " »</p>" : "") +
      (pf ? '<p class="um-gp-v"><b>' + esc(pf.n) + "</b> " + esc(pf.g) + "</p>" : "") + "</div>" +
      (approved ? '<span class="um-wax" title="Approvata dallo staff">' + emblem() + "<small>approvata</small></span>" : '<span class="um-wax um-wax-0" title="In revisione">' + icon("quill") + "<small>in revisione</small></span>") + "</header>" +
      '<div class="um-gp-g"><section class="um-gp-a"><h3 class="um-gp-k">Le statistiche</h3>' + (hasStats(c) ? statGrid(c) + derivRow(c) : '<p class="um-empty">Nessuna statistica indicata.</p>') +
      (c.corone ? '<dl class="um-gp-dl"><div><dt>Corone</dt><dd>' + esc(c.corone) + "</dd></div></dl>" : "") + ex + mg + "</section>" +
      '<section class="um-gp-s"><h3 class="um-gp-k">Abilità <small>valore · base del tiro</small></h3>' + (groups || '<p class="um-empty">Nessuna abilità indicata.</p>') + eq + "</section></div>" + tabs +
      '<footer class="um-gp-f">' + [["Prestavolto", c.volto], ["Giocatore", c.giocatore], ["Scritta da", author]].filter(function (x) { return x[1]; }).map(function (x) { return "<span><small>" + x[0] + "</small>" + esc(x[1]) + "</span>"; }).join("") + "</footer></article>";
  }
  function bindTabs(root) {
    root.addEventListener("click", function (e) {
      var b = e.target.closest(".um-gp-tx nav button");
      if (!b) return;
      var box = b.closest(".um-gp-tx"), k = b.getAttribute("data-tx");
      $$("nav button", box).forEach(function (x) { x.classList.toggle("on", x === b); });
      $$(".um-gp-tp", box).forEach(function (x) { x.classList.toggle("on", x.getAttribute("data-tx") === k); });
    });
  }
  /* ======================================================================
     LE GIOCATE: messaggi con il personaggio accanto, il d10 del gioco di ruolo,
     Punti Salute, Resistenza, orologi e la Bisaccia (i tag a portata di clic)
     ====================================================================== */
  function Giocata() { this.pg = {}; this.order = []; this.clocks = {}; }
  Giocata.prototype.get = function (c, key, name) {
    if (!this.pg[key]) {
      var D = c && c.dv ? c.dv : {};
      this.pg[key] = { key: key, c: c, name: name, psMax: D.ps || 0, ps: D.ps || 0, resMax: D.res || 0, res: D.res || 0, ferite: [], known: !!c };
      this.order.push(key);
    }
    return this.pg[key];
  };
  /* il d10: il 10 esplode (si ritira e si somma), l'1 è un fallimento critico (si ritira e si sottrae) */
  function rollD10(rnd) {
    var first = 1 + Math.floor(rnd() * 10), dice = [first], tot = first, kind = "";
    if (first === 10) { kind = "crit"; var x; do { x = 1 + Math.floor(rnd() * 10); dice.push(x); tot += x; } while (x === 10 && dice.length < 6); }
    else if (first === 1) { kind = "fumble"; var y; do { y = 1 + Math.floor(rnd() * 10); dice.push(y); tot -= y; } while (y === 10 && dice.length < 6); tot = Math.max(tot, -10); }
    return { dice: dice, tot: tot, kind: kind };
  }
  function rollN(n, f, rnd) {
    var dice = [], t = 0;
    for (var i = 0; i < n; i++) { var v = 1 + Math.floor(rnd() * f); dice.push(v); t += v; }
    return { dice: dice, tot: t };
  }
  function dieSVG(v, cls) {
    return '<svg class="um-die' + (cls ? " " + cls : "") + '" viewBox="0 0 100 100" aria-label="' + v + '"><path d="M50 4 94 40 80 92H20L6 40Z"/><path class="um-die-l" d="M50 4 30 52 50 66 70 52ZM6 40 30 52M94 40 70 52M50 66v26"/><text x="50" y="58">' + v + "</text></svg>";
  }
  function rollHTML(title, meta, dice, res, note) {
    return '<span class="um-roll um-roll-' + res[0] + '"><span class="um-roll-h"><b>' + esc(title) + "</b>" + (meta ? "<em>" + meta + "</em>" : "") + "</span>" +
      '<span class="um-roll-d">' + dice + "</span>" +
      '<span class="um-roll-o"><strong>' + res[1] + "</strong><small>" + res[2] + "</small>" + (note ? '<small class="um-roll-n">' + note + "</small>" : "") + "</span></span>";
  }
  function clockHTML(name, v, m) {
    return '<span class="um-oro">' + clockSVG(v, m) + '<span><b>' + esc(name) + "</b><small>" + v + "/" + m + (v >= m ? " · è successo" : "") + "</small></span></span>";
  }
  function psBar(p) {
    var pc = p.psMax ? Math.max(0, Math.min(100, Math.round(p.ps / p.psMax * 100))) : 0;
    return '<span class="um-hp' + (pc <= 25 ? " um-hp-low" : "") + '" title="Punti Salute ' + p.ps + "/" + p.psMax + '"><i style="width:' + pc + '%"></i></span>';
  }
  var TAG = /\[(tiro|tira|danni|ps|res|ferita|cura|orologio|fortuna|pg)\b([^\]\n]{0,120})\]/gi;
  function applyTag(kind, args, ctx) {
    var p = ctx.p, c = p.c, tk = String(args || "").replace(/ /g, " ").trim(), m;
    kind = kind.toLowerCase();
    if (kind === "pg") return "";
    /* il vecchio codice [tira 1d10+12 cd 14 Nome] e [tira 3d6+2] */
    if (kind === "tira") {
      var mt = tk.match(/^(\d+)\s*d\s*(\d+)\s*([+-]\s*\d+)?\s*(.*)$/i);
      if (mt && !(+mt[1] === 1 && +mt[2] === 10)) return applyTag("danni", mt[1] + "d" + mt[2] + (mt[3] ? mt[3].replace(/\s/g, "") : ""), ctx);
      var rest = mt ? mt[4] : tk, mc = rest.match(/\bcd\s*(\d+)/i), nm = rest.replace(/\bcd\s*\d+/i, "").trim();
      return applyTag("tiro", (mt && mt[3] ? mt[3].replace(/\s/g, "") + " " : "") + (mc ? "CD " + mc[1] + " " : "") + (findAbil(nm) ? "" : "") + "", { p: { c: null }, g: ctx.g, rnd: ctx.rnd, post: ctx.post, label: nm });
    }
    if (kind === "tiro") {
      var cd = null, mod = 0, words = [];
      tk.split(/\s+/).filter(Boolean).forEach(function (t) {
        var x = norm(t);
        if ((m = t.match(/^cd\s*(\d+)$/i))) cd = +m[1];
        else if (/^cd$/i.test(t)) cd = -1;
        else if (cd === -1 && /^\d+$/.test(t)) cd = +t;
        else if ((m = t.match(/^([+-]\d+)$/))) mod += +m[1];
        else if (x) words.push(t);
      });
      if (cd === -1) cd = null;
      var name = words.join(" "), ab = findAbil(name), st = !ab ? SK[norm(name)] : null, base = 0, meta = [];
      if (ab) {
        var sv = c && c.st[ab.s] != null ? c.st[ab.s] : 0, kv = c ? skillVal(c, ab.n) : 0;
        base = sv + kv;
        meta.push(SK[ab.s][1] + " " + sv + " + " + ab.n + " " + kv);
      } else if (st) {
        base = c && c.st[st[0]] != null ? c.st[st[0]] : 0;
        meta.push(st[2] + " " + base);
      }
      if (mod) meta.push((mod > 0 ? "+" : "") + mod);
      var r = rollD10(ctx.rnd), total = base + mod + r.tot;
      var dice = r.dice.map(function (v, i) { return dieSVG(v, i === 0 ? (r.kind === "crit" ? "hi" : r.kind === "fumble" ? "lo" : "") : "x"); }).join("") + '<b class="um-roll-t">' + total + "</b>";
      var res;
      if (cd != null) res = total >= cd ? ["ok", "Riuscito", "Totale " + total + " contro CD " + cd + (total - cd >= 7 ? ": un successo pieno." : ".")] : ["ko", "Fallito", "Totale " + total + " contro CD " + cd + "."];
      else res = ["mix", "Totale " + total, "Senza CD: decide chi narra, o il tiro contrario."];
      if (r.kind === "crit") res = [res[0] === "ko" ? "mix" : "crit", res[1] + " · il dado esplode", res[2]];
      if (r.kind === "fumble") res = ["ko", res[1] + " · fallimento critico", res[2] + " L'1 ha tolto " + (1 - r.tot) + "."];
      return rollHTML(ab ? ab.n : st ? st[2] : name || ctx.label || "Tiro", meta.join(" · ") + (cd != null ? " · CD " + cd : ""), dice, res, "");
    }
    if (kind === "danni") {
      m = tk.match(/(\d+)\s*d\s*(\d+)\s*([+-]\s*\d+)?/i);
      var n = m ? Math.min(12, +m[1]) : 1, f = m ? Math.min(20, Math.max(2, +m[2])) : 6, add = m && m[3] ? +m[3].replace(/\s/g, "") : 0;
      var rr = rollN(n, f, ctx.rnd), tot = rr.tot + add;
      return rollHTML("Danni", n + "d" + f + (add ? (add > 0 ? "+" : "") + add : ""), rr.dice.map(function (v) { return '<span class="um-pip">' + v + "</span>"; }).join("") + '<b class="um-roll-t">' + tot + "</b>",
        ["dmg", tot + " danni", "Prima l'armatura, poi i Punti Salute di chi li prende."], "");
    }
    if (kind === "ps" || kind === "ferita" || kind === "cura") {
      m = tk.match(/([+-]?\s*\d+)\s*(.*)$/);
      var dn = m ? +m[1].replace(/\s/g, "") : 0, tx = m ? m[2].trim() : tk;
      if (kind === "ferita") dn = -Math.abs(dn);
      if (kind === "cura") dn = Math.abs(dn);
      p.ps = Math.min(p.psMax || 999, p.ps + dn);
      if (dn < 0) p.ferite.push({ v: -dn, t: tx });
      var low = p.psMax && p.ps <= 0;
      return '<span class="um-chip ' + (dn < 0 ? "um-chip-f" : "um-chip-h") + '">' + icon(dn < 0 ? "drop" : "heart") + (dn < 0 ? "Ferita " + dn : "Cura +" + dn) + (tx ? ": " + esc(tx) : "") +
        (p.psMax ? " <b>PS " + p.ps + "/" + p.psMax + "</b>" : "") + (low ? "<small>A zero Punti Salute si sta morendo: servono cure, subito.</small>" : "") + "</span>";
    }
    if (kind === "res") {
      m = tk.match(/([+-]?\s*\d+)/);
      var rn = m ? +m[1].replace(/\s/g, "") : -1;
      p.res = Math.max(0, Math.min(p.resMax || 999, p.res + rn));
      return '<span class="um-chip um-chip-t">' + icon("bolt") + "Resistenza " + (rn >= 0 ? "+" : "") + rn + (p.resMax ? " <b>" + p.res + "/" + p.resMax + "</b>" : "") + "</span>";
    }
    if (kind === "fortuna") {
      m = tk.match(/(\d+)/);
      return '<span class="um-chip um-chip-s">' + icon("star") + "Spende " + (m ? m[1] : 1) + " Fortuna" + (c && c.st["for"] != null ? " <b>su " + c.st["for"] + "</b>" : "") + "</span>";
    }
    if (kind === "orologio") {
      m = tk.match(/^(.*?)\s*(\d+)\s*\/\s*(\d+)\s*$/);
      if (!m) return '<span class="um-chip">' + icon("clock") + esc(tk) + "</span>";
      var nm = m[1].trim() || "Orologio", v = +m[2], mx = Math.min(12, Math.max(2, +m[3]));
      ctx.g.clocks[nm] = { v: Math.min(v, mx), m: mx };
      return clockHTML(nm, Math.min(v, mx), mx);
    }
    return "";
  }
  function runPost(post, g, live) {
    var c = post.c, key = c ? "s" + c.tid : "n" + norm(post.nick);
    post.p = g.get(c, key, c ? c.nome : post.nick);
    var td = post.td;
    if (!td) return;
    var rnd = seeded("lg" + post.id), ctx = { p: post.p, g: g, rnd: rnd, post: post };
    if (!live) {
      (td.textContent.match(TAG) || []).forEach(function (t) { var mm = t.match(/\[(\w+)\b([^\]]*)\]/); applyTag(mm[1], mm[2], ctx); });
      return;
    }
    var walker = d.createTreeWalker(td, NodeFilter.SHOW_TEXT, null), nodes = [];
    while (walker.nextNode()) if (/\[(tiro|tira|danni|ps|res|ferita|cura|orologio|fortuna|pg)\b/i.test(walker.currentNode.nodeValue)) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var html = esc(node.nodeValue).replace(TAG, function (all, k, a) { return applyTag(k, a.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"'), ctx); });
      var span = el("span", "um-w", html);
      node.parentNode.replaceChild(span, node);
    });
    post.after = { ps: post.p.ps, res: post.p.res };
  }

  /* ---------- i messaggi ---------- */
  function topicSection() {
    var a = $$('ul.nav a[href*="f="]');
    return a.length ? param("f", a[a.length - 1].getAttribute("href")) : "";
  }
  function readPost(li) {
    var nk = $(".nick a", li), m = li.className.match(/box_m(\d+)/), av = $(".details .avatar img", li);
    return {
      li: li, id: (li.id.match(/\d+/) || [""])[0], td: postBody(li), uid: m ? m[1] : "",
      nick: nk ? nk.textContent.trim() : "", userHref: nk ? nk.getAttribute("href") : "",
      avatar: av ? av.getAttribute("src") : "", group: (($(".u_group dd", li) || {}).textContent || "").trim(),
      posts: (($(".u_posts dd", li) || {}).textContent || "").trim(),
      when: (($(".when", li) || {}).textContent || "").replace(/Inviato il/i, "").trim(), tools: $(".mini_buttons.rt", li) || $(".mini_buttons", li)
    };
  }
  /* il messaggio come in Avatar, Excelsior e nelle Cronache: la testata, il personaggio a sinistra, il racconto a destra */
  function cardShell(post, cls, aside, label) {
    var li = post.li, tbl = $(":scope > table", li);
    var head = el("div", "um-ph", '<span class="um-ph-w">' + (label ? label + " <i>✦</i> " : "Inviato il ") + esc(post.when) + "</span>" +
      '<span class="um-ph-r"><span class="um-pc-tools"></span></span>');
    if (post.tools) $(".um-pc-tools", head).appendChild(post.tools);
    li.insertBefore(head, tbl);
    if (aside) { var w = el("aside", "um-pa " + cls, aside); li.insertBefore(w, tbl); }
    li.classList.add("um-post");
    if (!aside) li.classList.add("um-post-wide");
    return head;
  }
  function staffOf(post) { return /amministr|moderat|staff/i.test(post.group || "") ? '<em>' + esc(/moderat/i.test(post.group) ? "Mod" : "Staff") + "</em>" : ""; }
  function accLine(post) {
    return '<a class="um-pa-acc" href="' + esc(post.userHref) + '">' + (post.avatar ? '<img src="' + esc(post.avatar) + '" alt="">' : "") +
      "<span>Interpretato da <b>" + esc(post.nick) + "</b></span>" + staffOf(post) + "</a>";
  }
  function accountCard(post) {
    cardShell(post, "um-pa-acc-only",
      '<a class="um-pa-pic um-pa-sq" href="' + esc(post.userHref) + '">' + (post.avatar ? '<img src="' + esc(post.avatar) + '" alt="" loading="lazy">' : "<b>" + esc(post.nick.charAt(0)) + "</b>") + "</a>" +
      '<div class="um-pa-n"><a href="' + esc(post.userHref) + '">' + esc(post.nick) + "</a><small>" + esc(post.group || "Viandante") + "</small></div>" +
      '<p class="um-pa-m">' + esc(post.posts || "0") + " messaggi" + staffOf(post) + "</p>");
  }
  function slimCard(post, what) {
    cardShell(post, "", "", esc(what || "Scritto da") + ' <a href="' + esc(post.userHref) + '">' + esc(post.nick) + "</a>");
  }
  function gameCard(post, idx, place) {
    var c = post.c, p = post.p, col = c ? charCol(c) : "", pa = c ? patriaOf(c) : null;
    var state = p && p.psMax ? { ps: post.after ? post.after.ps : p.ps, psMax: p.psMax, res: post.after ? post.after.res : p.res, resMax: p.resMax } : null;
    var top = c ? (c.ab || []).filter(function (a) { return a.v != null; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 3) : [];
    var aside = c ?
      '<a class="um-pa-pic" href="/?t=' + c.tid + '">' + (c.ritratto ? '<img src="' + esc(c.ritratto) + '" alt="" loading="lazy">' : "<b>" + esc(c.nome.charAt(0)) + "</b>") +
        '<span class="um-pa-crest" title="' + esc(pa ? pa.n : "Senza patria") + '">' + (pa ? "<b>" + esc(pa.n.charAt(0)) + "</b>" : emblem()) + "</span></a>" +
      '<div class="um-pa-n"><a href="/?t=' + c.tid + '">' + esc(c.nome) + "</a><small>" + esc([pa ? pa.n : c.patria, profName(c)].filter(Boolean).join(" · ")) + "</small></div>" +
      (c.titolo ? '<p class="um-pa-ti">' + esc(c.titolo) + "</p>" : "") +
      (hasStats(c) ? statGrid(c, true) : "") +
      (state ? '<div class="um-pa-hp"><span>PS</span>' + psBar({ ps: state.ps, psMax: state.psMax }) + "<b>" + state.ps + "/" + state.psMax + "</b></div>" +
        '<div class="um-pa-rs"><span>Resistenza <b>' + state.res + "/" + state.resMax + "</b></span>" + (c.dv && c.dv.vig ? "<span>Vigore <b>" + c.dv.vig + "</b></span>" : "") + "</div>" : "") +
      (top.length ? '<p class="um-pa-ab">' + top.map(function (a) { return "<span>" + esc(a.n) + " <b>" + a.v + "</b></span>"; }).join("") + "</p>" : "") +
      accLine(post)
      :
      '<a class="um-pa-pic" href="' + esc(post.userHref) + '">' + (post.avatar ? '<img src="' + esc(post.avatar) + '" alt="" loading="lazy">' : "<b>" + esc(post.nick.charAt(0)) + "</b>") + "</a>" +
      '<div class="um-pa-n"><a href="' + esc(post.userHref) + '">' + esc(post.nick) + "</a><small>Nessuna scheda approvata</small></div>" + accLine(post);
    cardShell(post, "um-pa-game", aside);
    if (col) post.li.style.setProperty("--c", col);
    var tc = post.td && post.td.closest("table.color");
    if (tc) {
      post.td.classList.add("um-narr");
      tc.parentNode.insertBefore(el("div", "um-pf", '<span class="um-pf-n">N° <b>' + idx + "</b></span><i></i>" + (place ? '<span class="um-pf-l">' + icon("pin") + esc(place) + "</span>" : "")), tc.nextSibling);
    }
  }
  /* il capolettera miniato: la prima lettera del racconto (dopo eventuali caporali o virgolette) */
  function illuminate(td) {
    if (!td || $(".um-ini", td)) return;
    var w = d.createTreeWalker(td, NodeFilter.SHOW_TEXT, null), n, own = td.closest("table");
    while ((n = w.nextNode())) {
      var par = n.parentNode;
      if (!par || par.closest("table") !== own || par.closest(".um-roll,.um-chip,.um-oro,.um-w,code,pre,.quote,.code,blockquote,small,sub,sup")) continue;
      var v = n.nodeValue, m = v.match(/[A-Za-zÀ-ÖØ-öø-ÿ]/);
      if (!m) { if (/[^\s«»“”"'‘’(—–\-.…]/.test(v)) return; continue; }
      if (/[^\s«“"'‘(—–\-…]/.test(v.slice(0, m.index))) return;
      var mid = n.splitText(m.index);
      mid.splitText(1);
      var sp = d.createElement("span");
      sp.className = "um-ini";
      sp.textContent = mid.nodeValue;
      mid.parentNode.replaceChild(sp, mid);
      return;
    }
  }
  /* le battute tra «caporali» o “virgolette” in chiaro, come nei romanzi */
  function voices(td) {
    if (!td) return;
    var w = d.createTreeWalker(td, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = w.nextNode())) if (/[«“"]/.test(n.nodeValue)) nodes.push(n);
    nodes.forEach(function (t) {
      var par = t.parentNode;
      if (!par || par.closest(".um-roll,.um-chip,.um-oro,a,code,pre,.quote,.code,.um-say")) return;
      var html = esc(t.nodeValue).replace(/(«[^»]{1,900}»|“[^”]{1,900}”|&quot;[^&\n]{1,900}?&quot;)/g, '<span class="um-say">$1</span>');
      if (html.indexOf("um-say") < 0) return;
      var sp = el("span", "", html);
      while (sp.firstChild) par.insertBefore(sp.firstChild, t);
      par.removeChild(t);
    });
  }
  function charOf(post, reg) {
    var list = reg.byUser[post.uid] || reg.byNick[norm(post.nick)] || [];
    var m = ((post.td && post.td.textContent) || "").match(/\[pg\s+([^\]]+)\]/i), pick = null;
    if (m) {
      var n = norm(m[1]);
      pick = list.filter(function (x) { var t = norm(x.title); return t === n || t.indexOf(n) >= 0 || n.indexOf(t) >= 0; })[0] || null;
    }
    if (!pick && list.length) {
      var nn = norm(post.nick);
      pick = list.filter(function (x) { return norm(x.title) === nn; })[0] || list[0];
    }
    return pick ? sheet(pick.tid) : Promise.resolve(null);
  }
  function prevPages(st) {
    var tid = param("t"), steps = $$('a[href*="st="]').map(function (a) { return +param("st", a.getAttribute("href")); }).filter(function (x) { return x > 0; });
    steps.push(st);
    var step = Math.min.apply(null, steps), list = [];
    for (var x = 0; x < st; x += step) list.push(x);
    return Promise.all(list.map(function (s) { return getDoc("/?t=" + tid + "&st=" + s).catch(function () { return null; }); }));
  }
  function statePanel(t, g, info) {
    var list = g.order.map(function (k) { return g.pg[k]; }).filter(function (p) { return p.known; });
    var clocks = Object.keys(g.clocks);
    var facts = [["pin", "Luogo", info.place || "—"], ["calendar", "Iniziata", info.first || "—"], ["feather", "Messaggi", String(info.count || 0)], ["clock", "Ultimo", info.last || "—"]];
    var box = el("section", "um-sum", '<header class="um-sum-h"><span class="um-badge">Riepilogo</span><h3>La scena</h3><small>I Punti Salute partono da quelli della scheda e cambiano con i tag dei messaggi.</small></header>' +
      '<div class="um-sum-f">' + facts.map(function (f) { return "<div>" + icon(f[0]) + "<span>" + f[1] + "</span><b>" + esc(f[2]) + "</b></div>"; }).join("") + "</div>" +
      (list.length ? '<div class="um-sum-who">' + list.map(function (p) {
        var pa = patriaOf(p.c);
        return '<a class="um-sum-p" href="/?t=' + p.c.tid + '" style="--c:' + charCol(p.c) + '"><span class="um-sum-pic">' + (p.c.ritratto ? '<img src="' + esc(p.c.ritratto) + '" alt="" loading="lazy">' : "") + "</span>" +
          '<span class="um-sum-id"><b>' + esc(p.name) + "</b><small>" + esc([pa ? pa.n : "", profName(p.c)].filter(Boolean).join(" · ")) + "</small>" +
          "<em>" + (info.per[p.key] || 0) + " " + ((info.per[p.key] || 0) === 1 ? "messaggio" : "messaggi") + "</em></span>" +
          '<span class="um-sum-st">' + (p.psMax ? "<span>PS " + p.ps + "/" + p.psMax + "</span>" + psBar(p) : "") +
          (p.ferite.length ? "<small>" + p.ferite.length + (p.ferite.length === 1 ? " ferita" : " ferite") + "</small>" : "") + (p.resMax ? "<small>RES " + p.res + "/" + p.resMax + "</small>" : "") + "</span></a>";
      }).join("") + "</div>" : "") +
      (clocks.length ? '<div class="um-sum-c"><span class="um-k">Gli orologi</span>' + clocks.map(function (k) { return clockHTML(k, g.clocks[k].v, g.clocks[k].m); }).join("") + "</div>" : ""));
    var list0 = $("ol.List, ol.list", t), host = list0 ? list0.closest(".skin_tbl") || list0 : null;
    if (host && host.parentNode) host.parentNode.insertBefore(box, host.nextSibling); else t.appendChild(box);
  }
  function topicHead(t, sec) {
    var h1 = $(".mback_center h1", t) || $(".mtitle h1", t);
    var title = h1 ? h1.textContent.trim() : d.title;
    var ds = $(".mback_center .desc, .mtitle .desc, .mback_center h2", t);
    var s = secOf(sec), r = s ? s.regno : null, fx = r ? fxOf(r, new Date()) : "", par = s && PARENT[s.k] ? SEC[PARENT[s.k]] : null;
    var hd = el("header", "um-th", '<div class="um-th-img" style="--img:url(\'' + (s ? s.img : CONTINENTE.img) + '\')"></div>' +
      '<div class="um-th-in"><div class="um-th-t"><p class="um-crumbs"><a href="/">Lilac &amp; Gooseberries</a>' + (par ? '<i>◆</i><a href="' + fHref(par.k) + '">' + esc(par.n) + "</a>" : "") + (s ? '<i>◆</i><a href="' + fHref(s.k) + '">' + esc(s.n) + "</a>" : "") + "<i>◆</i><b>" + esc(title) + "</b></p>" +
      "<h1>" + esc(title) + "</h1>" + (ds && ds.textContent.trim() ? "<p>" + esc(ds.textContent.trim()) + "</p>" : "") + (r ? pericolo(r.lv, true) : "") + "</div></div>");
    if (s && s.col) hd.style.setProperty("--c", s.col);
    /* a tutta larghezza, fuori dalla colonna */
    var cont = $(".container");
    if (cont && cont.parentNode) cont.parentNode.insertBefore(hd, cont); else t.insertBefore(hd, t.firstChild);
    if (fx) fxOn(hd, fx, 0.5);
  }
  function addCopy(root) {
    $$(".um-pre", root).forEach(function (pre) {
      if (pre.previousElementSibling && pre.previousElementSibling.classList.contains("um-copy")) return;
      var b = el("button", "um-btn um-copy", icon("copy") + " Copia");
      b.type = "button";
      b.onclick = function () {
        var done = function () { b.innerHTML = icon("seal") + " Copiato"; setTimeout(function () { b.innerHTML = icon("copy") + " Copia"; }, 1600); };
        if (navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(done, function () {}); else { var r = d.createRange(); r.selectNodeContents(pre); getSelection().removeAllRanges(); getSelection().addRange(r); }
      };
      pre.parentNode.insertBefore(b, pre);
    });
  }
  function topicPage() {
    var t = $(".topic");
    if (!t) return;
    var sec = topicSection(), st = +param("st") || 0, s = secOf(sec);
    H.classList.add("um-p-topic");
    H.setAttribute("data-um-sec", s ? s.k : sec);
    topicHead(t, sec);
    var posts = $$("ol.List > li.post, ol.list > li.post", t).map(readPost);
    if ((sec === S.libro || sec === S.attesa) && posts.length) {
      H.classList.add("um-p-sheet");
      posts.forEach(function (p, i) {
        if (i === 0 && st === 0 && p.td) {
          var h1 = $(".mback_center h1", t) || $(".mtitle h1", t);
          var c = parseSheet(p.td, h1 ? h1.textContent.trim() : "");
          c.tid = param("t");
          if (sec === S.libro) store.set("s3:" + c.tid, c);
          var raw = el("div", "um-raw");
          raw.hidden = true;
          while (p.td.firstChild) raw.appendChild(p.td.firstChild);
          p.td.innerHTML = goldPage(c, sec === S.libro, p.nick);
          p.td.appendChild(raw);
          bindTabs(p.td);
          p.li.classList.add("um-post-sheet");
          slimCard(p, sec === S.libro ? "Scheda approvata · scritta da" : "Scheda in revisione · scritta da");
        } else accountCard(p);
      });
      return;
    }
    if (!isGame(sec)) { posts.forEach(accountCard); return; }
    H.classList.add("um-game");
    gameTopic(t, posts, st);
  }
  function gameTopic(t, posts, st) {
    var g = new Giocata(), SEC0 = secOf(topicSection()), INFO = { place: SEC0 ? SEC0.n : "", per: {}, count: posts.length, first: "", last: "" };
    t.classList.add("um-loading");
    registry().then(function (reg) {
      return (st > 0 ? prevPages(st) : Promise.resolve([])).then(function (docs) {
        var older = [];
        docs.forEach(function (doc) { if (doc) $$("li.post", doc).forEach(function (li) { older.push(readPost(li)); }); });
        var everyone = older.concat(posts);
        return Promise.all(everyone.map(function (p) { return charOf(p, reg).then(function (c) { p.c = c; }); })).then(function () {
          older.forEach(function (p) { runPost(p, g, false); });
          var place = SEC0 ? SEC0.n : "";
          posts.forEach(function (p, i) { runPost(p, g, true); voices(p.td); illuminate(p.td); gameCard(p, st + i + 1, place); });
          everyone.forEach(function (p) { if (p.p) INFO.per[p.p.key] = (INFO.per[p.p.key] || 0) + 1; });
          INFO.count = everyone.length;
          INFO.first = everyone.length && st === 0 ? short(everyone[0].when) : older.length ? short(older[0].when) : "";
          INFO.last = everyone.length ? short(everyone[everyone.length - 1].when) : "";
        });
      });
    }).catch(function (e) {
      if (W.console) console.warn("Lilac & Gooseberries:", e);
      posts.forEach(function (p) { if (!p.li.classList.contains("um-post")) accountCard(p); });
    }).then(function () {
      t.classList.remove("um-loading");
      statePanel(t, g, INFO);
      ventaglio(g);
    });
  }

  /* ---------- la Bisaccia: i tag a portata di clic sopra la risposta ---------- */
  function insertAt(ta, text) {
    var s = ta.selectionStart != null ? ta.selectionStart : ta.value.length, e = ta.selectionEnd != null ? ta.selectionEnd : s;
    var before = ta.value.slice(0, s), pre = before && !/\s$/.test(before) ? " " : "";
    ta.value = before + pre + text + ta.value.slice(e);
    ta.focus();
    ta.selectionStart = ta.selectionEnd = s + pre.length + text.length;
    ta.dispatchEvent(new Event("input", { bubbles: true }));
  }
  var CDS = { "": "Senza CD", "10": "CD 10 · facile", "14": "CD 14 · impegnativo", "18": "CD 18 · difficile", "22": "CD 22 · quasi impossibile" };
  function ventaglio(g) {
    var ta = $("form[name=REPLIER] textarea[name=Post]") || $("textarea[name=Post]");
    var u = me();
    if (!ta || !u || $(".um-vt")) return;
    var box = el("div", "um-vt", '<header class="um-vt-h">' + icon("bag") + '<b>La Bisaccia</b><small class="um-vt-s">Apro lo Schedario…</small>' +
      '<a href="' + fHref("tomo") + '#c-sistema" data-um-book="sistema">' + icon("book") + " Come si tira</a>" +
      '<button type="button" class="um-vt-t" title="Apri o chiudi">' + icon("down") + '</button></header><div class="um-vt-b"></div>');
    ta.parentNode.insertBefore(box, ta);
    var opt = { cd: "" }, list = [], cur = null;
    var body = $(".um-vt-b", box), sum = $(".um-vt-s", box);
    try { if (localStorage.getItem("um:vt") === "0") box.classList.add("um-vt-closed"); } catch (e) {}
    function seg(k, vals) {
      return '<div class="um-seg" data-k="' + k + '">' + Object.keys(vals).map(function (v) { return '<button type="button" data-v="' + v + '"' + (opt[k] === v ? ' class="on"' : "") + ">" + vals[v] + "</button>"; }).join("") + "</div>";
    }
    function render() {
      var p = g && cur ? g.pg["s" + cur.tid] : null;
      sum.textContent = cur ? cur.nome + (p && p.psMax ? " · PS " + p.ps + "/" + p.psMax : "") : "Nessuna scheda approvata: per tirare scrivi tu il modificatore, per esempio [tiro +6].";
      var extra = [["[danni 2d6]", "Danni 2d6"], ["[ferita 5 descrizione]", "Ferita"], ["[cura 5]", "Cura"], ["[res -5]", "Resistenza -5"], ["[fortuna 1]", "Fortuna"], ["[orologio Nome 0/6]", "Orologio"]];
      if (cur && list.length > 1) extra.push(["[pg " + cur.nome + "]", "Scrive: " + cur.nome.split(" ")[0]]);
      var mine = cur ? (cur.ab || []).concat(cur.ex || []) : [];
      body.innerHTML =
        (list.length > 1 ? '<label class="um-vt-pg">Personaggio <select>' + list.map(function (x, i) { return '<option value="' + i + '"' + (x === cur ? " selected" : "") + ">" + esc(x.nome) + "</option>"; }).join("") + "</select></label>" : "") +
        '<div class="um-vt-o">' + seg("cd", CDS) + "</div>" +
        '<div class="um-vt-cols">' + STATS.filter(function (s) { return s[0] !== "for"; }).map(function (s) {
          var sk = ABIL.filter(function (a) { return a[1] === s[0]; }).map(function (a) {
            var v = cur ? skillVal(cur, a[0]) : 0;
            return { n: a[0], v: v, d: a[2] };
          }).filter(function (a) { return !cur || a.v > 0; });
          return '<div class="um-vt-col"><small class="um-k">' + s[1] + (cur && cur.st[s[0]] != null ? " " + cur.st[s[0]] : "") + "</small>" +
            '<button type="button" data-roll="' + s[1] + '" title="Solo la statistica"><span>' + s[2] + "</span></button>" +
            sk.map(function (a) { return '<button type="button" data-roll="' + esc(a.n) + '" title="' + esc(a.d) + '"><span>' + esc(a.n) + "</span>" + (cur ? "<b>" + a.v + "</b>" : "") + "</button>"; }).join("") + "</div>";
        }).join("") + "</div>" +
        (mine.length ? "" : "") +
        '<div class="um-vt-q">' + extra.map(function (x) { return '<button type="button" data-ins="' + esc(x[0]) + '">' + esc(x[1]) + "</button>"; }).join("") + "</div>";
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      e.preventDefault();
      if (b.classList.contains("um-vt-t")) { box.classList.toggle("um-vt-closed"); try { localStorage.setItem("um:vt", box.classList.contains("um-vt-closed") ? "0" : "1"); } catch (x) {} return; }
      var sg = b.closest(".um-seg");
      if (sg) { opt[sg.getAttribute("data-k")] = b.getAttribute("data-v"); render(); return; }
      if (b.hasAttribute("data-roll")) return insertAt(ta, "[tiro " + b.getAttribute("data-roll") + (opt.cd ? " CD " + opt.cd : "") + "]");
      if (b.hasAttribute("data-ins")) return insertAt(ta, b.getAttribute("data-ins"));
    });
    box.addEventListener("change", function (e) {
      if (e.target.tagName === "SELECT") { cur = list[+e.target.value]; render(); }
    });
    registry().then(function (reg) {
      var mine = reg.byUser[u.id] || reg.byNick[norm(u.nick)] || [];
      return Promise.all(mine.map(function (x) { return sheet(x.tid); }));
    }).then(function (ls) { list = (ls || []).filter(Boolean); cur = list[0] || null; render(); })
      .catch(function () { render(); });
  }

  /* ======================================================================
     IL TOMO: il manuale come un libro (testi in content/tomo.md), in una pagina o in una finestra
     ====================================================================== */
  var LIBRO = [{"id": "invito", "num": "I", "t": "Benvenuti nel Continente", "sub": "Che cos'è Lilac & Gooseberries, e come si entra", "html": "<blockquote>Lillà e uva spina. Ci sono profumi che non si dimenticano.</blockquote><p><b>Lilac &amp; Gooseberries</b> è un gioco di ruolo play by forum nel mondo di <i>The Witcher</i>, la saga di Andrzej Sapkowski. Si gioca il <b>canone</b>: siamo nel <b>1262</b>, negli anni dei racconti brevi, prima della saga in cinque libri. Geralt di Rivia cammina per le strade del Nord con la sua spada d'argento, Yennefer di Vengerberg tesse i suoi piani, la regina Calanthe regna su Cintra e, oltre le montagne del Sud, l'Impero di Nilfgaard guarda a nord.</p><p>Si giocano i <b>personaggi dei libri</b> e i <b>personaggi originali</b>, fianco a fianco. Gli eventi principali del canone accadono, quando devono accadere: la caccia al drago, la caduta di Cintra, Sodden. Tra un evento e l'altro, la storia è vostra.</p><h3>Che cosa si gioca</h3><ul><li><b>Contratti e mostri.</b> Bacheche di villaggio, taglie, tracce nel fango, bestie che non dovrebbero esistere. E il prezzo da pattuire prima, non dopo.</li><li><b>Corti e intrighi.</b> Re che litigano per un confine, maghe di corte con i loro piani, spie, matrimoni combinati e promesse fatte troppo tempo fa.</li><li><b>La strada.</b> Locande, guadi, crocevia, compagni di viaggio che non si sono scelti. Nel Continente si cammina molto, e quasi mai al sicuro.</li><li><b>Il destino.</b> Nei libri c'è sempre qualcosa di più grande che si muove. Qui anche.</li></ul><p>Il tono è quello dei libri: adulto, ironico, crudele quando serve. Violenza e passione ci sono, raccontate con gusto; i contenuti più forti si segnalano nel titolo.</p><h3>Il sistema in una riga</h3><p>Usiamo il sistema di <b>The Witcher - Gioco di Ruolo</b>: nove statistiche, abilità, un dado a dieci facce che esplode sul 10 e tradisce sull'1. Il forum tira i dadi da solo, dentro i messaggi, e tiene il conto dei Punti Salute.</p><h3>Come si entra, in quattro passi</h3><ol><li><b>Leggi il Tomo.</b> Questo libro: il mondo nel 1262, le regole, il sistema.</li><li><b>Prenota un volto</b> nei Prestavolti. Anche i personaggi dei libri si prenotano lì.</li><li><b>Scrivi la scheda</b> con il modello dell'ultimo capitolo e pubblicala in <i>Schede in revisione</i>.</li><li><b>Aspetta l'approvazione.</b> Quando lo staff la legge e la approva, la scheda passa in <i>Schede approvate</i> e il personaggio può mettersi in strada.</li></ol><div class=\"um-note\"><h5>Più personaggi, un account</h5><p>Puoi giocare più personaggi con lo stesso account. Nelle giocate scegli chi scrive dalla Bisaccia, sopra il modulo di risposta: aggiunge il codice [pg Nome] che il forum nasconde.</p></div>"}, {"id": "regole", "num": "II", "t": "Il regolamento", "sub": "Le regole della locanda", "html": "<blockquote>Quello che sa il giocatore non lo sa il personaggio.</blockquote><h3>I personaggi</h3><ul><li><b>Canone e originali.</b> Si possono giocare i personaggi dei libri (vedi <i>La strada del canone</i>) e personaggi inventati da voi. Un personaggio dei libri per giocatore, finché c'è posto.</li><li><b>Fedeltà.</b> Chi gioca un personaggio dei libri lo gioca come Sapkowski l'ha scritto: con i suoi difetti, i suoi amori, le sue scelte sbagliate.</li><li><b>Più personaggi</b> per account, se riesci a seguirli tutti. Lo staff può dire di no a un personaggio nuovo se gli altri sono fermi da mesi.</li><li><b>Witcher e maghi</b> sono rari, e qui lo restano. Un witcher nuovo viene da una delle vecchie Scuole; una maga ha studiato ad Aretuza, un mago a Ban Ard, oppure ha imparato da solo e ne porta i segni.</li></ul><h3>Le schede</h3><ul><li>Si prenota il volto in <i>Prestavolti</i>, poi si scrive la scheda in <i>Schede in revisione</i> con il modello.</li><li>Lo staff risponde entro qualche giorno e, quando va tutto bene, sposta la scheda in <i>Schede approvate</i>.</li><li>Un volto per personaggio. I volti restano prenotati quattordici giorni.</li></ul><h3>Le giocate</h3><ul><li><b>Sette giorni</b> per rispondere. Se starai via, avvisa in Bacheca: il turno resta fermo ad aspettarti.</li><li><b>I tiri</b>: si tira solo quando l'esito è incerto e conta. Il forum tira per te: vedi <i>Il sistema</i>.</li><li><b>Le date</b>: in testa alla giocata scrivi quando succede, almeno la stagione. Il presente del forum è il 1262: per il passato c'è <i>Altri tempi</i>.</li><li><b>Gli avvisi</b>: temi forti (tortura, violenza esplicita, lutti) si segnalano nel titolo con [TW].</li></ul><h3>Fuori dal gioco</h3><ul><li>Rispetto prima di tutto: niente insulti, niente discriminazioni, niente drammi portati da altri forum.</li><li>Il forum è riservato ai maggiorenni: il Continente è un posto crudele, e il gioco lo racconta così com'è.</li><li>Grafiche, testi e codice del forum non si copiano.</li><li>Questo manuale è scritto per il forum, con parole nostre: le regole complete stanno nei manuali di <i>The Witcher - Gioco di Ruolo</i>.</li></ul>"}, {"id": "continente", "num": "III", "t": "Il Continente nel 1262", "sub": "La storia, i re, e il mondo com'è oggi", "html": "<blockquote>Gli uomini amano inventare mostri. Così si sentono meno mostruosi.</blockquote><h3>Prima degli uomini</h3><ul><li><b>La Congiunzione delle Sfere.</b> Circa millecinquecento anni fa i mondi si toccarono. Quando si separarono, qui rimasero creature che non appartenevano a questo mondo: i mostri, e la magia, che i maghi chiamano Caos.</li><li><b>I popoli antichi.</b> Nani e gnomi c'erano già. Gli elfi, gli Aen Seidhe, arrivarono dal mare sulle loro navi bianche e costruirono città di marmo che oggi sono rovine.</li><li><b>Gli uomini.</b> Sbarcarono molto dopo, pochi e affamati. Si moltiplicarono in fretta, presero le valli migliori e, guerra dopo guerra, ricacciarono gli elfi sulle montagne e nelle foreste.</li></ul><h3>I regni del Nord</h3><p>Il Nord è un mosaico di regni umani che si somigliano più di quanto ammettano: <b>Redania</b>, <b>Temeria</b>, <b>Kaedwen</b>, <b>Aedirn</b>, <b>Lyria e Rivia</b>, <b>Kovir e Poviss</b>, i regni dello Yaruga e, al confine meridionale, <b>Cintra</b>. Ogni re ha un confine da allargare, un vicino di cui non fidarsi e un mago di corte che gli dice che cosa vuole sentirsi dire.</p><h3>Il Sud</h3><p>Oltre il fiume Yaruga e le montagne dell'Amell c'è l'<b>Impero di Nilfgaard</b>. Per il Nord è un nome lontano, una moneta d'oro, una lingua che somiglia alla Lingua Antica. L'imperatore è <b>Emhyr var Emreis</b>, che ha ripreso il trono qualche anno fa con un colpo di mano e da allora rimette ordine, regno dopo regno. Nel Sud diversi piccoli regni sono già suoi.</p><h3>Il 1262 in poche righe</h3><ul><li><b>I re litigano.</b> Confini, pedaggi, matrimoni. Nessuno al Nord pensa davvero a una guerra con il Sud.</li><li><b>I maghi contano.</b> Il Capitolo della magia e il Consiglio dei maghi si dicono neutrali, ma ogni corte ha il suo mago, e ogni mago ha i suoi piani.</li><li><b>I witcher sono pochi.</b> Le Scuole non mutano più ragazzi da anni. Quelli che restano vanno per le strade, presi a sassate quando arrivano e pagati male quando se ne vanno.</li><li><b>I non umani hanno pazienza.</b> Elfi, nani e halfling vivono nelle città degli uomini, ma non sempre ci sono i benvenuti. Sulle montagne qualcuno ha smesso di aspettare.</li><li><b>I mostri sono ovunque.</b> Sui crocevia, nei cimiteri, sotto i ponti. Ogni bacheca di villaggio ha il suo avviso con una taglia.</li></ul><h3>Gli dèi</h3><ul><li><b>Melitele</b>: la madre, la dea della fertilità e della guarigione. Il suo tempio più famoso è a Ellander, in Temeria, con la sacerdotessa Nenneke.</li><li><b>Kreve</b>: il dio severo della Redania e del Kaedwen.</li><li><b>Il Fuoco Eterno</b>: il culto di Novigrad, in crescita. Predica la luce, e accende roghi.</li><li><b>Lebioda</b>: un profeta, non un dio. Il suo libro si cita più di quanto si legga.</li><li><b>Freya</b>: la dea delle Skellige.</li><li><b>Il Grande Sole</b>: il culto di Nilfgaard.</li><li><b>I druidi</b>: custodi dei boschi e dei Circoli, consiglieri di villaggi e, a volte, di re.</li></ul><h3>Monete e lingue</h3><ul><li><b>Monete</b>: la <i>corona</i> è la moneta di riferimento del forum. In Redania si contano gli <i>oren</i>, a Nilfgaard i <i>fiorini</i> d'oro; le banche naniche cambiano tutto, a un prezzo.</li><li><b>Lingue</b>: al Nord si parla la <i>Lingua Comune</i>. La <i>Lingua Antica</i> è quella degli elfi, e il suo dialetto si parla a Nilfgaard e nelle Skellige. I nani hanno il <i>Nanico</i>.</li></ul>"}, {"id": "canone", "num": "IV", "t": "La strada del canone", "sub": "Gli eventi dei libri e i personaggi canonici", "html": "<blockquote>Il destino ha due lame.</blockquote><p>Lilac &amp; Gooseberries segue gli eventi dei libri. Non tutti: quelli che contano. Lo staff li porta in gioco quando arriva il loro momento, e chi gioca un personaggio dei libri ne accetta il destino. Tra un evento e l'altro, quello che succede lo decidete voi.</p><div class=\"um-note\"><h5>Le date</h5><p>Sapkowski dà poche date. Usiamo quelle delle cronologie che si sono imposte tra i lettori; quando non c'è accordo, decide lo staff e lo scrive in Bacheca.</p></div><h3>Quello che è già successo</h3><ul><li><b>La striga di Vizima.</b> Geralt spezzò la maledizione della figlia di re Foltest.</li><li><b>Il macellaio di Blaviken.</b> Geralt uccise Renfri e la sua banda nella piazza del mercato. Il soprannome gli è rimasto addosso.</li><li><b>Il banchetto di Cintra.</b> Al fidanzamento della principessa Pavetta, Geralt salvò la vita al suo promesso, il cavaliere maledetto Duny, e chiese in cambio la Legge della Sorpresa. La sorpresa era una figlia: Cirilla.</li><li><b>Rinde.</b> Dandelion liberò un djinn, Geralt lo inseguì fino a una maga che voleva il suo potere, e la sua ultima richiesta legò per sempre la sua vita a quella di <b>Yennefer di Vengerberg</b>.</li><li><b>Il mare di Sedna.</b> Pavetta e Duny sparirono in mare. Cirilla crebbe a corte, con la nonna Calanthe e con il nuovo re, Eist Tuirseach.</li></ul><h3>Quello che sta succedendo</h3><p>Siamo nel <b>1262</b>. Sono gli anni dei racconti di <i>La spada del destino</i>: avventure brevi, incontri, addii. Geralt e Yennefer si cercano e si lasciano. Dandelion canta e si fa inseguire da mariti gelosi. Cirilla scappa da un matrimonio che non vuole.</p><ul><li><b>Il drago d'oro.</b> Un drago è stato visto sopra le montagne di Caingorn, vicino a Holopole. Re Niedamir chiama cacciatori, cavalieri e nani: è l'evento con cui si apre il forum.</li></ul><h3>Quello che deve ancora succedere</h3><ul><li><b>1263, la caduta di Cintra.</b> L'Impero di Nilfgaard passa le montagne, vince al Marnadal e prende la città. La regina Calanthe muore. Cirilla scompare.</li><li><b>1263, Sodden.</b> I maghi del Nord fermano Nilfgaard sulla collina di Sodden. Costa caro.</li></ul><p>Il forum arriverà fin qui quando lo staff lo deciderà, con un evento annunciato in Bacheca. Chi gioca a Cintra lo sa dal primo giorno.</p><h3>I personaggi dei libri</h3><ul><li><b>Si prenotano</b> nei Prestavolti, come gli altri. Uno per giocatore, se ci sono richieste.</li><li><b>Si giocano fedeli</b>: il carattere, la storia e il futuro sono quelli dei libri. Le scelte tra un evento e l'altro sono vostre.</li><li><b>Le statistiche</b> di alcuni personaggi sono già nel manuale base del gioco di ruolo: si usano quelle, con l'equipaggiamento adattato al 1262.</li><li><b>Restano allo staff</b> come personaggi non giocanti i bambini (Cirilla ha dieci anni) e chi deve muovere gli eventi senza sorprese (l'imperatore, per esempio).</li></ul><div class=\"um-tw\"><table><thead><tr><th>Personaggio</th><th>Nel 1262</th></tr></thead><tbody><tr><td>Geralt di Rivia</td><td>Witcher della Scuola del Lupo. Gira il Nord di contratto in contratto.</td></tr><tr><td>Yennefer di Vengerberg</td><td>Maga, cresciuta ad Aretuza. Indipendente, temuta, legata a Geralt da un desiderio.</td></tr><tr><td>Dandelion</td><td>Bardo, laureato a Oxenfurt, amico di Geralt e dei guai.</td></tr><tr><td>Calanthe</td><td>Regina di Cintra, la Leonessa.</td></tr><tr><td>Eist Tuirseach</td><td>Re consorte di Cintra, venuto dalle Skellige.</td></tr><tr><td>Mousesack</td><td>Druido delle Skellige, alla corte di Cintra.</td></tr><tr><td>Vesemir</td><td>Il vecchio maestro di Kaer Morhen.</td></tr><tr><td>Triss Merigold</td><td>Maga, giovane e già ascoltata.</td></tr><tr><td>Tissaia de Vries</td><td>Rettrice di Aretuza.</td></tr><tr><td>Foltest, Vizimir, Henselt, Demavend, Meve</td><td>I re del Nord.</td></tr></tbody></table></div>"}, {"id": "regni", "num": "V", "t": "I regni", "sub": "Chi comanda, che cosa si teme, dove si gioca", "html": "<blockquote>Ogni re ha un confine da allargare.</blockquote><p>Ogni sezione di gioco è un luogo del Continente. In testa alla sezione trovi chi comanda, che cosa succede nel 1262, il <b>pericolo</b> (da <i>bassa</i> a <i>mortale</i>) e i mostri che <b>si aggirano</b> da quelle parti, oltre al tempo che fa: pioggia, neve, nebbia, cenere. Il tempo dei regni temperati cambia ogni sei ore, uguale per tutti.</p>[[regni]]"}, {"id": "popoli", "num": "VI", "t": "Popoli, maghi e witcher", "sub": "Chi siete, e da dove venite", "html": "<blockquote>Il popolo antico ricorda. Gli uomini dimenticano in fretta.</blockquote><h3>Umani</h3><p>Sono la maggioranza, ovunque. Vivono poco, si moltiplicano in fretta e, con buona pace degli elfi, il Continente ormai è loro. Sono affidabili agli occhi degli altri umani, cocciuti, pieni di risorse.</p><h3>Elfi</h3><p>Gli <b>Aen Seidhe</b>, il Popolo Antico. Vivono secoli, ricordano tutto e perdonano poco. Nelle città vivono in quartieri chiusi; sulle Montagne Azzurre e nella Valle dei Fiori ricordano quando tutto era loro. Hanno occhio per la bellezza, sono arcieri nati, gli animali non li temono.</p><h3>Nani</h3><p>Bassi, larghi, testardi, ricchi. Vengono da <b>Mahakam</b>, ma si trovano ovunque ci sia una forgia, una banca o una buona taverna. Hanno la pelle dura come un'armatura leggera, un occhio da mercante e una forza che non si direbbe.</p><h3>Witcher</h3><p>Mutanti, addestrati da bambini a uccidere mostri. Non sono una razza vera e propria, ma il corpo di un witcher non è più umano: vedono al buio, guariscono in fretta, resistono ai veleni, sono sterili e vivono a lungo. Le mutazioni attutiscono le emozioni, o almeno così dice la gente.</p><ul><li><b>Le Scuole</b>: il <b>Lupo</b> (Kaer Morhen, nelle Montagne Azzurre), il <b>Gatto</b>, il <b>Grifone</b>, la <b>Vipera</b>, l'<b>Orso</b>, la <b>Manticora</b>. Ognuna con il suo medaglione, il suo stile e la sua fama, non sempre buona.</li><li><b>Nel 1262</b> le Scuole non addestrano più nessuno da molto tempo. I witcher che ci sono, sono quelli che restano.</li></ul><h3>Halfling, gnomi e mezzosangue</h3><p>Halfling e gnomi vivono tra gli uomini, spesso come mercanti, artigiani o cuochi. I mezzelfi stanno nel mezzo, e non sono mai del tutto a casa da nessuna parte. Si giocano su richiesta.</p><h3>I maghi</h3><ul><li><b>Aretuza</b>, sull'isola di Thanedd, forma le maghe; <b>Ban Ard</b>, nel Kaedwen, forma i maghi.</li><li><b>Il Capitolo</b> e il <b>Consiglio</b> governano la confraternita. Un mago che sbaglia viene giudicato dai suoi pari, non dai re.</li><li><b>Le sorgenti</b> sono persone nate con un dono enorme e nessuna formazione. Pericolose per sé e per gli altri.</li><li><b>Il prezzo</b>: l'accademia cambia il corpo e la vita. Molte maghe sono sterili. Tutte sono belle, perché la bellezza è un'arma.</li></ul>"}, {"id": "creazione", "num": "VII", "t": "Creare il personaggio", "sub": "In sei passi", "html": "<blockquote>Dimmi da dove vieni e ti dirò chi ti tradirà.</blockquote><p>Un personaggio nasce in sei passi: chi è, da dove viene, che mestiere fa, quanto vale, che cosa sa fare e che cosa si porta dietro.</p><ol><li><b>La razza</b>: umano, elfo, nano o witcher (halfling e mezzelfi su richiesta).</li><li><b>La patria</b>: dove sei nato, e la lingua che parli da bambino. Il forum colora il personaggio con la sua terra.</li><li><b>La professione</b>: nove mestieri, ognuno con un'abilità esclusiva. Vedi <i>Le professioni</i>.</li><li><b>Le statistiche</b>: punti da distribuire tra le nove statistiche.</li><li><b>Le abilità</b>: i punti della professione, più quelli liberi.</li><li><b>Il resto</b>: equipaggiamento, legami, segreti, il volto.</li></ol><h3>Quanti punti</h3><p>Le statistiche si comprano con un monte di punti che dipende da quanto il personaggio è eccezionale.</p><ul><li><b>Gente comune</b>: 60 punti. Il cittadino, la levatrice, il marinaio, lo studente alle prime armi.</li><li><b>Esperto</b>: 70 punti. Il livello di partenza consigliato: veterani, maestri di bottega, maghe giovani, witcher.</li><li><b>Eccezionale</b>: 75 punti. Su richiesta, per personaggi con una storia che lo giustifica.</li><li><b>I personaggi dei libri</b> usano le statistiche del manuale, quando ci sono; altrimenti le scrive il giocatore e le approva lo staff.</li></ul><blockquote>Alla creazione nessuna statistica sotto 2 né sopra 10. La Fortuna si spende e torna piena all'inizio di ogni giocata nuova.</blockquote><h3>Le abilità</h3><p>Ogni professione dà 44 punti da mettere nelle sue abilità (da 1 a 6 alla creazione). In più ci sono i punti liberi, pari a INT + RIF, da mettere in qualunque abilità.</p><h3>Patria e lingua madre</h3><ul><li><b>Regni del Nord e Cintra</b>: Lingua Comune.</li><li><b>Skellige</b>: Lingua Antica, nel dialetto delle isole.</li><li><b>Nilfgaard e il Sud</b>: Lingua Antica, nel dialetto nilfgaardiano.</li><li><b>Elfi, driadi, Valle dei Fiori</b>: Lingua Antica.</li><li><b>Mahakam</b>: Nanico.</li></ul><h3>Età</h3><p>Un umano adulto va dai sedici ai settant'anni; un elfo dai trenta ai trecento; un nano dai venti ai centocinquanta; un witcher dai trenta in su (l'ultimo ragazzo mutato a Kaer Morhen è adulto da un pezzo).</p>"}, {"id": "statistiche", "num": "VIII", "t": "Statistiche e abilità", "sub": "I numeri del personaggio", "html": "<blockquote>Il talento è una statistica. Il resto si impara.</blockquote><p>Ogni personaggio ha nove statistiche, da 1 a 10. Una persona comune ha 5 in quasi tutto; 8 è eccellente; 10 è leggendario. Sulla scheda si scrivono su una riga sola:</p><blockquote>Statistiche: INT 6, RIF 7, DES 5, FIS 6, VEL 5, EMP 4, MAN 6, VOL 5, FOR 3</blockquote>[[statistiche]]<h3>I valori derivati</h3><p>Alcuni numeri nascono dalle statistiche, e il forum li calcola da solo, sulla scheda e nei messaggi. Se nella scheda ne scrivi uno (per esempio <i>PS: 55</i>), vale quello.</p><ul><li><b>Base</b>: la metà, per difetto, di FIS + VOL.</li><li><b>Punti Salute (PS)</b>: Base × 5. A zero, il personaggio sta morendo.</li><li><b>Resistenza (RES)</b>: Base × 5. Si spende per correre, lanciare incantesimi, resistere.</li><li><b>Recupero (REC)</b> e <b>Grinta (GRI)</b>: uguali alla Base.</li><li><b>Corsa e Balzo</b>: VEL × 3 metri a turno; un quinto di quello in salto.</li><li><b>Ingombro</b>: FIS × 10 chili, prima di rallentare.</li><li><b>Vigore</b>: quanta magia si incanala senza farsi male. Dipende dalla professione: 5 per i maghi, 2 per preti e witcher, 0 per gli altri.</li></ul><h3>Le abilità</h3><p>Le abilità vanno da 0 a 10 e si sommano alla loro statistica: è la base del tiro. Sulla scheda si scrivono su una riga, separate da virgole: <i>Abilità: Scherma 6, Eludere 5, Accortezza 4</i>. Il forum le divide per statistica da solo.</p>[[abilita]]"}, {"id": "professioni", "num": "IX", "t": "Le professioni", "sub": "Nove mestieri", "html": "<blockquote>Ognuno ha il suo mestiere. Il mio è uccidere mostri.</blockquote><p>La professione dice che cosa sa fare il personaggio quando inizia a giocare: le sue abilità, la sua abilità esclusiva e il Vigore. Non è una gabbia: un bardo può tirare di spada, un medico può mentire. Ma ognuno ha le cose che fa meglio di chiunque altro.</p>[[professioni]]<h3>L'abilità esclusiva</h3><p>Ogni professione ha un'abilità che solo lei possiede: la scrivi nella scheda alla voce <i>Abilità esclusive</i>, con il suo valore. All'inizio vale fino a 5; cresce con l'esperienza, insieme ai rami della professione.</p><h3>Cambiare strada</h3><p>Un personaggio può imparare abilità che non sono della sua professione, pagandole il doppio in esperienza. Non può imparare l'abilità esclusiva di un altro, né lanciare incantesimi se non ha il dono (o non è un witcher).</p>"}, {"id": "sistema", "num": "X", "t": "Il sistema", "sub": "Il d10, le difficoltà, il combattimento, i tiri nei messaggi", "html": "<blockquote>Il dieci esplode. L'uno tradisce.</blockquote><h3>Un dado da dieci</h3><p>Quando un personaggio tenta qualcosa di incerto si tira <b>1d10</b> e si aggiunge la base: <b>statistica + abilità</b>. Se il totale raggiunge la <b>Classe di Difficoltà (CD)</b>, riesce.</p><ul><li><b>Il dieci esplode</b>: se il dado fa 10 si tira di nuovo e si somma. E se esce un altro 10, ancora.</li><li><b>L'uno tradisce</b>: se il dado fa 1 si tira di nuovo e si sottrae. Una caduta, una spada che scivola, una frase sbagliata davanti al re.</li><li><b>La Fortuna</b>: prima di tirare si possono spendere punti di Fortuna e sommarli al tiro.</li></ul><h3>Le Classi di Difficoltà</h3><div class=\"um-tw\"><table><thead><tr><th>CD</th><th>Che cosa vuol dire</th></tr></thead><tbody><tr><td>10</td><td>Facile: quasi chiunque ci riesce, con un po' di pratica.</td></tr><tr><td>14</td><td>Impegnativo: serve talento o studio.</td></tr><tr><td>18</td><td>Difficile: per chi conosce davvero il mestiere.</td></tr><tr><td>22</td><td>Quasi impossibile: roba da leggenda.</td></tr></tbody></table></div><p>Contro un'altra persona non c'è una CD fissa: si fa un tiro contrapposto, e vince il più alto. A parità, vince chi si difende.</p><h3>I tiri nei messaggi</h3><p>Nei messaggi si tira scrivendo un codice tra parentesi quadre. Il forum tira il dado, lo mostra e non lo cambia più: il risultato dipende dal numero del messaggio, ed è uguale per tutti. Il modo più comodo è la <b>Bisaccia</b>, sopra il modulo di risposta: un clic e il codice è scritto.</p><div class=\"um-tw\"><table><thead><tr><th>Codice</th><th>Che cosa fa</th></tr></thead><tbody><tr><td>[tiro Scherma]</td><td>1d10 + RIF + Scherma, presi dalla tua scheda.</td></tr><tr><td>[tiro Scherma CD 14]</td><td>Lo stesso, contro una difficoltà: il forum dice se riesci.</td></tr><tr><td>[tiro RIF]</td><td>Solo la statistica.</td></tr><tr><td>[tiro +6]</td><td>1d10 + 6, se non hai una scheda o vuoi scrivere tu il modificatore.</td></tr><tr><td>[danni 2d6+2]</td><td>I danni di un'arma.</td></tr><tr><td>[ferita 8 un morso al braccio]</td><td>Toglie 8 Punti Salute al personaggio, con la descrizione.</td></tr><tr><td>[cura 5]</td><td>Restituisce Punti Salute.</td></tr><tr><td>[res -5]</td><td>Spende Resistenza (incantesimi, Segni, sforzi).</td></tr><tr><td>[fortuna 1]</td><td>Segna un punto di Fortuna speso.</td></tr><tr><td>[orologio Il drago si sveglia 2/6]</td><td>Un orologio: una minaccia che cresce, spicchio dopo spicchio.</td></tr><tr><td>[pg Nome]</td><td>Dice quale dei tuoi personaggi sta scrivendo. Il forum lo nasconde.</td></tr></tbody></table></div><p>Sotto la giocata il <b>Riepilogo</b> tiene il conto: chi c'è, quanti messaggi, i Punti Salute e la Resistenza di ognuno, gli orologi.</p><h3>Il combattimento</h3><p>Sul forum si combatte a turni di scrittura, non a round precisi. Le regole servono a dare peso alle scelte, non a trasformare la giocata in un foglio di calcolo.</p><ul><li><b>Attacco</b>: RIF + abilità d'arma (o DES + Archi o Balestre) + 1d10, contro la difesa dell'altro.</li><li><b>Difesa</b>: Eludere, parare con l'arma o lo scudo, oppure Atletica per spostarsi.</li><li><b>Danni</b>: se l'attacco riesce si tirano i danni dell'arma; l'armatura ne ferma una parte.</li><li><b>Critico</b>: se l'attacco supera la difesa di 7 o più, la ferita è critica: un osso rotto, un occhio, una cicatrice per sempre.</li><li><b>L'argento e l'acciaio</b>: l'acciaio per gli uomini, l'argento per i mostri. Una spada d'acciaio contro uno spettro serve a poco.</li></ul><h3>Ferite, morte e cura</h3><ul><li><b>Punti Salute a zero</b>: il personaggio è a terra e morente. Qualcuno deve aiutarlo, subito.</li><li><b>La morte</b>: decide il giocatore. Nessun personaggio muore senza il consenso di chi lo scrive, tranne quando lo vuole il canone.</li><li><b>La cura</b>: riposo, un medico, le erbe di un tempio, le pozioni. Le ferite critiche lasciano un segno.</li></ul><h3>Parole come spade</h3><p>Nel Continente si combatte spesso con le parole. Chi vuole piegare l'altro tira Persuasione, Seduzione, Inganno o Intimidire; chi resiste tira Resistere a Coercizioni, Sensibilità o Coraggio. Un tiro non obbliga un personaggio ad agire contro la sua natura: decide come cede, non se diventa un altro.</p><h3>Crescere</h3><p>Ogni giocata conclusa vale punti esperienza, che si segnano in fondo alla scheda. Una giocata conclusa: 5 PE; una lunga o importante: fino a 10. Alzare un'abilità costa il nuovo valore × 10 PE (il doppio fuori dalla professione). Le statistiche non si alzano con i PE, ma con eventi speciali concordati con lo staff.</p>"}, {"id": "magia", "num": "XI", "t": "La magia", "sub": "Il Caos, i Segni, gli incantesimi", "html": "<blockquote>La magia è Caos. Chi la usa senza misura ne paga il prezzo.</blockquote><h3>Il Caos</h3><p>La magia è l'energia che la Congiunzione delle Sfere ha lasciato nel mondo. Sta nell'acqua, nel fuoco, nella terra e nell'aria, scorre lungo linee invisibili e si accumula nei luoghi di potere. Chi ha il dono può attingervi.</p><ul><li><b>Vigore</b>: quanta magia un corpo incanala in un colpo solo senza danni. Maghi 5, preti e witcher 2, tutti gli altri 0.</li><li><b>Il prezzo</b>: un incantesimo costa Resistenza. Oltre il Vigore, la differenza si paga anche in Punti Salute.</li><li><b>Il fallimento</b>: un 1 sul dado di Lanciare Incantesimi e il Caos sfugge: ustioni, svenimenti, a volte un incendio dove non doveva esserci.</li><li><b>Il dimeritium</b>: il metallo che blocca la magia. Un mago in ceppi di dimeritium è una persona qualunque, e lo sa.</li></ul><h3>Chi usa la magia</h3><ul><li><b>Maghi e maghe</b>: incantesimi dei quattro elementi, rituali e fatture.</li><li><b>Preti e druidi</b>: invocazioni, preghiere esaudite. Nessuno sa se a rispondere sia un dio o il Caos stesso.</li><li><b>Witcher</b>: i <b>Segni</b>, magia semplice e rapida. In battaglia bastano.</li></ul><h3>I cinque Segni</h3><ul><li><b>Aard</b>: un colpo di energia che spinge, abbatte, sfonda.</li><li><b>Igni</b>: una vampata di fuoco.</li><li><b>Yrden</b>: un cerchio magico che rallenta e intrappola le creature.</li><li><b>Quen</b>: uno scudo che assorbe i colpi.</li><li><b>Axii</b>: un tocco sulla mente, che calma, confonde, convince.</li></ul><h3>I livelli</h3><ul><li><b>Novizio</b>: costi da 1 a 5 Resistenza. Una maga parte con cinque incantesimi da novizio, un witcher con i cinque Segni, un prete con due invocazioni.</li><li><b>Esperto</b>: da 8 a 15. Si imparano in gioco.</li><li><b>Maestro</b>: da 16 a 25. Pochi li conoscono, e chi li conosce non insegna gratis.</li></ul><h3>Rituali e fatture</h3><ul><li><b>Rituali</b>: magia lenta, con componenti e tempo. Divinazioni, messaggi a distanza, cerchi di protezione, portali. Si usa Officiare Rituali.</li><li><b>Fatture</b>: maledizioni minori che tormentano una persona finché non vengono spezzate. Si usa Intessere Fatture.</li><li><b>Le maledizioni vere</b> sono un'altra cosa: nascono dall'odio, a volte da chi non sa neanche di averle lanciate. Spezzarle è un mestiere da witcher.</li></ul>"}, {"id": "bottega", "num": "XII", "t": "Corone, armi e pozioni", "sub": "Denaro, equipaggiamento, alchimia", "html": "<blockquote>Il prezzo si pattuisce prima.</blockquote><h3>Le monete</h3><ul><li><b>La corona</b>: la moneta di riferimento del forum.</li><li><b>L'oren redano</b> vale poco meno; il <b>fiorino</b> nilfgaardiano, d'oro, vale di più e fa nascere sospetti al Nord.</li><li><b>Le banche naniche</b> (i Vivaldi, i Giancardi, i Cianfanelli) cambiano tutto, a una percentuale.</li></ul><h3>Quanto costa vivere</h3><ul><li><b>Un pasto in taverna</b>: 1 corona. Con il vino di Toussaint: 3.</li><li><b>Una notte in locanda</b>: 2 corone in camerata, 8 in una camera sola.</li><li><b>Un cavallo</b>: 200 corone un ronzino, 700 un buon cavallo da sella.</li><li><b>Un contratto da witcher</b>: da 100 corone per un nido di affogatori a 2000 e più per una bestia che ha fatto morti. Il prezzo si pattuisce prima.</li><li><b>Una paga</b>: un garzone guadagna 10 corone al mese, una guardia 30, un maestro di bottega 150, una maga di corte quanto vuole.</li></ul><h3>Armi e armature</h3><p>Ogni arma ha un tipo di danno, un danno da tirare e un'Affidabilità: i colpi che può parare prima di rovinarsi. Le armi d'argento fanno danni pieni solo ai mostri. Le armature fermano una parte dei danni con il loro Potere d'Arresto, e pesano.</p><h3>L'alchimia</h3><p>Pozioni, decotti, oli per le lame e bombe si fanno al banco, con una formula, i componenti e Alchimia (MAN). Le pozioni dei witcher sono veleno per chiunque altro: la <b>Rondine</b> chiude le ferite, il <b>Gatto</b> fa vedere al buio, il <b>Tuono</b> rende più forti. Gli oli si spalmano sulla lama contro una famiglia precisa di mostri.</p><ul><li><b>Gli attrezzi</b>: un'attrezzatura alchemica per l'Alchimia, una forgia per la Manifattura. Senza, -3 al tiro.</li><li><b>L'esito</b>: se riesce, l'oggetto è fatto; con un 1 sul dado, qualcosa esplode.</li></ul>"}, {"id": "bestiario", "num": "XIII", "t": "Il bestiario", "sub": "I mostri, e come si uccidono", "html": "<blockquote>Il contratto dice «un mostro». Non dice quale.</blockquote><h3>Le famiglie</h3><ul><li><b>Necrofagi</b>: mangiano i morti. Affogatori, ghoul, nekker. Tanti, stupidi, pericolosi in branco.</li><li><b>Spettri</b>: anime che non se ne vanno. Il ferro non basta: serve argento, e spesso serve capire.</li><li><b>Maledetti</b>: persone trasformate da una maledizione. A volte si salvano.</li><li><b>Ibridi</b>: metà una cosa, metà un'altra. Grifoni, arpie, sirene.</li><li><b>Insettoidi</b>: corazze, veleno, nidi sotterranei.</li><li><b>Dragonidi</b>: viverne, basilischi. I draghi veri sono quasi scomparsi, e quasi è la parola giusta.</li><li><b>Vampiri</b>: dai bruti che bevono sangue come bestie a quelli che siedono a tavola con i nobili.</li><li><b>Relitti</b>: creature antiche quanto il mondo, legate a un luogo.</li><li><b>Elementali e costrutti</b>: pietra, fuoco, ghiaccio. Spesso li ha creati qualcuno.</li><li><b>Orchi</b>: troll e giganti. Non tutti sono nemici.</li></ul><h3>Il quaderno</h3><div class=\"um-tw\"><table><thead><tr><th>Mostro</th><th>Dove</th><th>Punto debole</th></tr></thead><tbody><tr><td>Affogatore</td><td>Rive, porti, paludi</td><td>Fuoco (Igni), olio contro i necrofagi</td></tr><tr><td>Ghoul</td><td>Cimiteri e campi di battaglia</td><td>Argento, olio contro i necrofagi</td></tr><tr><td>Nekker</td><td>Boschi e grotte, in branco</td><td>Fuoco e bombe nei nidi</td></tr><tr><td>Spettro di mezzogiorno</td><td>Campi assolati</td><td>Yrden, la polvere di luna, l'argento</td></tr><tr><td>Spettro di mezzanotte</td><td>Rovine e cimiteri, di notte</td><td>Yrden, l'argento, capire che cosa lo lega</td></tr><tr><td>Lupo mannaro</td><td>Boschi, nelle notti di luna</td><td>Argento; a volte la maledizione si spezza</td></tr><tr><td>Grifone</td><td>Montagne e altipiani</td><td>Aard per farlo scendere, frecce, argento</td></tr><tr><td>Viverna</td><td>Creste e alture</td><td>Veleno di contro, Quen contro la coda</td></tr><tr><td>Troll di roccia</td><td>Ponti e montagne</td><td>Le parole, prima della spada</td></tr><tr><td>Leshen</td><td>Foreste antiche</td><td>Fuoco, e trovare il suo segno</td></tr><tr><td>Arachas</td><td>Paludi e foreste</td><td>Igni, olio contro gli insettoidi</td></tr><tr><td>Katakan</td><td>Città, di notte</td><td>Argento, l'aglio non serve</td></tr><tr><td>Doppler</td><td>Ovunque ci sia gente</td><td>Capire chi è; non sempre è un nemico</td></tr><tr><td>Bruxa</td><td>Corti e ville del Sud</td><td>Argento, il Segno Quen contro l'urlo</td></tr><tr><td>Sirena</td><td>Coste e scogliere</td><td>Aard per non lasciarle volare, frecce</td></tr><tr><td>Arpia</td><td>Scogliere e rupi</td><td>Frecce, bombe, pazienza</td></tr><tr><td>Elementale di terra</td><td>Rovine di maghi</td><td>Dimeritium, scoprire chi l'ha creato</td></tr><tr><td>Golem</td><td>Torri e laboratori</td><td>Spezzare la runa, o trovare il padrone</td></tr><tr><td>Basilisco</td><td>Cantine, rovine, terre calde</td><td>Lo specchio è una leggenda; l'argento no</td></tr><tr><td>Demonio</td><td>Foreste dell'est</td><td>Aard negli occhi, poi argento</td></tr><tr><td>Striga</td><td>Castelli maledetti</td><td>Resistere fino all'alba, fuori dalla cripta</td></tr></tbody></table></div><h3>Contratti e taglie</h3><ul><li><b>Il contratto</b> si pattuisce prima: chi paga, quanto, e che prova vuole (di solito la testa).</li><li><b>Le bacheche</b> dei villaggi sono piene di avvisi. Nel Sentiero si giocano i contratti di strada.</li><li><b>Senza trofeo</b> non si paga. Un witcher esperto porta sempre un sacco di tela robusto.</li></ul>"}, {"id": "scheda", "num": "XIV", "t": "La scheda", "sub": "Il modello da copiare", "html": "<blockquote>Nome, terra, mestiere. Il resto si scopre per strada.</blockquote><p>Copia il modello qui sotto, compilalo e pubblicalo in <i>Schede in revisione</i>, con il nome del personaggio come titolo. Nella descrizione della discussione scrivi professione e patria (per esempio <i>Witcher · Rivia</i>): il forum la usa per lo Schedario.</p>[[modello]]<h3>Come si scrive</h3><ul><li><b>Una voce per riga</b>: <i>Nome:</i>, <i>Razza:</i>, <i>Patria:</i> e così via. Le parti lunghe (Aspetto, Carattere, Storia, Legami) vanno a capo dopo i due punti.</li><li><b>Le statistiche</b> su una riga sola, con le sigle: <i>INT 6, RIF 7...</i></li><li><b>Le abilità</b> su una riga, separate da virgole, con il valore dopo il nome: <i>Scherma 6, Eludere 5</i>.</li><li><b>Il ritratto</b>: l'indirizzo di un'immagine verticale (almeno 400 pixel di larghezza). Il forum lo mette in cornice.</li><li><b>I derivati</b> si calcolano da soli. Scrivili solo se sono diversi (succede ai witcher e a chi ha le statistiche del manuale).</li></ul><p>Quando lo staff approva, la scheda diventa una pagina dello Schedario: ritratto, statistiche, abilità divise per statistica con la base del tiro, magie, equipaggiamento e le parti scritte in schede da sfogliare.</p>"}];
  function wRegni() {
    return '<div class="um-bk-corti">' + REGNI.map(function (r) {
      return '<article class="um-bk-c" style="--c:' + r.col + ";--img:url('" + r.img + "')\"><div class=\"um-bk-ci\"><i></i><span>" + esc(r.b) + "</span>" + pericolo(r.lv, true) + "</div>" +
        '<div class="um-bk-cb"><h4>' + esc(r.n) + "</h4>" +
        "<dl><div><dt>Chi comanda</dt><dd>" + esc(r.chi) + "</dd></div><div><dt>Dove</dt><dd>" + esc(r.cap) + "</dd></div>" +
        "<div><dt>La terra</dt><dd>" + esc(r.terra) + "</dd></div><div><dt>Nel " + ANNO + "</dt><dd>" + esc(r.oggi) + "</dd></div>" +
        "<div><dt>Che cosa si teme</dt><dd>" + esc(r.teme) + "</dd></div><div><dt>Si aggirano</dt><dd>" + esc(r.mo.join(", ")) + "</dd></div></dl></div></article>";
    }).join("") + "</div>";
  }
  function wStat() {
    return '<div class="um-bk-az"><section><h4>Le nove statistiche<small>da 1 a 10</small></h4><dl>' + STATS.map(function (s) { return "<div><dt>" + s[1] + " · " + s[2] + "</dt><dd>" + esc(s[3].charAt(0).toUpperCase() + s[3].slice(1)) + ".</dd></div>"; }).join("") + "</dl></section></div>";
  }
  function wAbil() {
    return '<div class="um-bk-az">' + STATS.filter(function (s) { return s[0] !== "for"; }).map(function (s) {
      var list = ABIL.filter(function (a) { return a[1] === s[0]; });
      return "<section><h4>" + esc(s[2]) + "<small>" + s[1] + "</small></h4><dl>" + list.map(function (a) { return "<div><dt>" + esc(a[0]) + "</dt><dd>" + esc(a[2]) + "</dd></div>"; }).join("") + "</dl></section>";
    }).join("") + "</div>";
  }
  function wProf() {
    return '<div class="um-bk-voc">' + PROF.map(function (p, i) {
      return '<details class="um-bk-v"' + (i ? "" : " open") + '><summary><span class="um-bk-vn">' + ROMAN[i + 1] + "</span><b>" + esc(p.n) + "</b><small>" + esc(p.g) + "</small></summary>" +
        '<div class="um-bk-vb"><dl class="um-bk-vd"><div><dt>Abilità esclusiva</dt><dd>' + esc(p.ex) + "</dd></div><div><dt>Vigore</dt><dd>" + p.vig + (p.vig ? "" : " (niente magia)") + "</dd></div></dl></div></details>";
    }).join("") + "</div>";
  }
  function wModello() { return '<pre class="um-pre">' + esc(MODELLO) + "</pre>"; }
  function chapterHTML(ch) {
    return ch.html.replace(/<p>\s*\[\[(\w+)\]\]\s*<\/p>|\[\[(\w+)\]\]/g, function (m, a, b) {
      var k = a || b;
      return k === "regni" ? wRegni() : k === "statistiche" ? wStat() : k === "abilita" ? wAbil() : k === "professioni" ? wProf() : k === "modello" ? wModello() : "";
    });
  }
  function renderBook(root, want) {
    var idx = Math.max(0, LIBRO.map(function (c) { return c.id; }).indexOf(want));
    root.innerHTML = '<div class="um-book"><aside class="um-book-toc"><div class="um-book-cov">' + emblem() + '<p class="um-k">Lilac &amp; Gooseberries</p><h2>Il Tomo</h2><small>il manuale del Continente</small></div><ol>' +
      LIBRO.map(function (c) { return '<li><a href="#c-' + c.id + '" data-c="' + c.id + '"><span>' + c.num + "</span>" + esc(c.t) + "</a></li>"; }).join("") + "</ol></aside>" +
      '<article class="um-book-p"></article></div>';
    var page = $(".um-book-p", root);
    function show(i, scroll) {
      var ch = LIBRO[i];
      page.innerHTML = '<header class="um-book-h"><span class="um-book-n">' + ch.num + "</span><h2>" + esc(ch.t) + "</h2>" + (ch.sub ? "<p>" + esc(ch.sub) + "</p>" : "") + "</header>" +
        '<div class="um-book-c">' + chapterHTML(ch) + "</div>" +
        '<footer class="um-book-f">' + (i > 0 ? '<button type="button" class="um-btn" data-go="' + (i - 1) + '">' + icon("left") + esc(LIBRO[i - 1].t) + "</button>" : "<span></span>") +
        (i < LIBRO.length - 1 ? '<button type="button" class="um-btn um-btn-o" data-go="' + (i + 1) + '">' + esc(LIBRO[i + 1].t) + icon("arrow") + "</button>" : "") + "</footer>";
      $$(".um-book-toc a", root).forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-c") === ch.id); });
      addCopy(page);
      if (root.classList.contains("um-book-inline")) { try { history.replaceState(null, "", "#c-" + ch.id); } catch (e) {} }
      if (scroll) { var top = page.getBoundingClientRect().top; if (root.closest("#um-bookov")) page.scrollTop = 0; else if (top < 60 || top > innerHeight) scrollTo({ top: scrollY + top - 90, behavior: "smooth" }); }
    }
    root.addEventListener("click", function (e) {
      var a = e.target.closest("[data-c]"), b = e.target.closest("[data-go]");
      if (a) { e.preventDefault(); show(LIBRO.map(function (c) { return c.id; }).indexOf(a.getAttribute("data-c")), true); }
      else if (b) { e.preventDefault(); show(+b.getAttribute("data-go"), true); }
    });
    show(idx, false);
  }
  function openBook(id) {
    var ov = $("#um-bookov");
    if (!ov) {
      ov = el("div", "", '<div class="um-bookov-in"><button type="button" class="um-x" data-um-bookx title="Chiudi">' + icon("x") + '</button><div class="um-bookov-b"></div></div>');
      ov.id = "um-bookov";
      d.body.appendChild(ov);
      ov.addEventListener("click", function (e) { if (e.target === ov || e.target.closest("[data-um-bookx]")) closeBook(); });
    }
    renderBook($(".um-bookov-b", ov), id || "");
    H.classList.add("um-book-on");
  }
  function closeBook() { H.classList.remove("um-book-on"); }
  /* ======================================================================
     LE ALTRE PAGINE: la testata a tutta larghezza per le pagine di ForumFree (profilo, iscritti, chi c'è,
     messaggi, ricerca, scrivi), il profilo come nelle Cronache, gli iscritti come schede,
     i menu della barra in alto che si aprono in un pannello, i forum alleati e i titoli di coda
     ====================================================================== */
  var PAGE = {
    profile: ["Il profilo", "chi viaggia nel Continente"],
    members: ["Gli iscritti", "chi ha messo piede nel Continente"],
    online: ["Chi è in strada", "gli utenti collegati adesso"],
    msg: ["La corrispondenza", "lettere, sigilli e messaggi privati"],
    search: ["La ricerca", "nei messaggi, nelle discussioni, nei nomi"],
    post: ["Scrivi", "una discussione nuova o una risposta"],
    usercp: ["Il mio account", "impostazioni, avatar, firma"],
    notifications: ["Le notifiche", "quello che è successo mentre eri via"],
    stats: ["Le statistiche", "i numeri del Continente"],
    help: ["La guida", "come funziona ForumFree"]
  };
  function pageBand() {
    if ($(".um-pros, .um-th") || H.classList.contains("um-p-home")) return;
    var act = (param("act") || "").toLowerCase(), k = act === "userCP".toLowerCase() ? "usercp" : act === "notifications" || act === "notifiche" ? "notifications" : act;
    var cont = $(".container");
    if (!cont || !act) return;
    var info = PAGE[k], mt = $(".container .mtitle");
    var title = info ? info[0] : mt ? mt.textContent.trim() : d.title.split(" - ")[0];
    var sub = info ? info[1] : "";
    var f = param("f"), s = f ? secOf(f) : null;
    if (k === "post" && s) { title = /CODE=0?2/i.test(location.search) ? "Rispondi" : "Scrivi"; sub = s.n; }
    if (k === "profile") { var nk = $(".profile .nick"); title = "Il profilo"; sub = nk ? "di " + nk.textContent.trim() + ", viandante del Continente" : sub; }
    var img = s ? s.img : CONTINENTE.img;
    var band = el("section", "um-pros um-pros-s um-pros-page", '<div class="um-pros-img" style="--img:url(\'' + img + '\')"></div>' +
      '<div class="um-pros-in"><div class="um-pros-t"><p class="um-crumbs"><a href="/">Lilac &amp; Gooseberries</a>' + (s ? '<i>◆</i><a href="' + fHref(s.k) + '">' + esc(s.n) + "</a>" : "") + "<i>◆</i><b>" + esc(info ? info[0] : title) + "</b></p>" +
      "<h1>" + esc(title) + "</h1>" + (sub ? '<p class="um-pros-p">' + esc(sub) + "</p>" : "") + "</div></div>");
    if (s && s.col) band.style.setProperty("--c", s.col);
    cont.parentNode.insertBefore(band, cont);
    var nav = $(".container > ul.nav");
    if (nav) nav.classList.add("um-nav-ff");
    H.classList.add("um-p-page", "um-p-" + (k || "x"));
  }

  /* ---------- il profilo, come nelle Cronache: testata, ritratto, personaggio, schede a linguette ---------- */
  function profilePage() {
    if (d.body.id !== "profile") return;
    var pr = $(".profile");
    if (!pr || $(".um-prof")) return;
    var mid = param("MID") || "";
    var nick = (($(".nick", pr) || {}).textContent || "").trim();
    var stEl = $(".u_status dd", pr), st = stEl ? stEl.textContent.replace(/[*]/g, "").trim() : "";
    var on = /online|✔/i.test(st + " " + (stEl ? stEl.innerHTML : "")) && !/offline/i.test(st);
    var grp = (($(".profile-group dd", pr) || {}).textContent || "").trim();
    if (/^(utente|member)/i.test(grp)) grp = "Viandante";
    var av = $(".left .avatar img", pr), mpA = $(".profile-mp dd a", pr), postsA = $("a.member_posts", pr);
    var u = me(), editA = u && String(u.id) === String(mid) ? $('a[href*="act=UserCP"][href*="CODE=01"], a[href*="CODE=01"]') : null;
    var SKIP = /profile-(title|www|location|interests|credits)/;
    var FI = { group: "shield", gender: "user", lang: "text", posts: "quill", joined: "calendar", lastaction: "clock", favs: "heart", lastforum: "eye", search: "scroll", mp: "mail", email: "mail", contacts: "users" };
    function btn(a, ic, t) { return a ? '<a class="um-prof-btn" href="' + esc(a.getAttribute("href")) + '">' + icon(ic) + "<span>" + t + "</span></a>" : ""; }
    function facts(list) {
      var box = el("div", "um-prof-facts", "");
      list.forEach(function (dl) {
        if (!dl || !dl.className || SKIP.test(dl.className)) return;
        var dt = $("dt", dl), dd = $("dd", dl), k = (dl.className.match(/profile-([a-z]+)/) || [])[1];
        if (!dd) return;
        var f = el("div", "um-prof-fact", icon(FI[k] || "seal") + "<span>" + esc(((dt || {}).textContent || "Discussioni").replace(/:\s*$/, "").trim()) + "</span><b></b>"), b = $("b", f);
        while (dd.firstChild) b.appendChild(dd.firstChild);
        if (k === "group" && /^(utente|member)$/i.test(b.textContent.trim())) b.textContent = "Viandante";
        if (k === "posts") b.textContent = b.textContent.replace(/\s*[(][\s\S]*/, "");
        if (!b.textContent.trim() && !$("img", b)) b.textContent = "-";
        box.appendChild(f);
      });
      return box;
    }
    function dls(id) { var li = $("#" + id, pr); return li ? $$(":scope > dl", li) : []; }
    var t1 = dls("tab1"), t2 = dls("tab2"), t3 = dls("tab3");
    var main = t1.concat(t2.filter(function (x) { return /profile-(posts|joined|lastaction)/.test(x.className); }));
    var rest = t2.filter(function (x) { return main.indexOf(x) < 0; });
    var joined = (($(".profile-joined dd", pr) || {}).textContent || "").split(",")[0].trim();
    var root = el("section", "um-prof",
      '<header class="um-prof-hero"><span class="um-prof-wm" aria-hidden="true">' + rune(5) + '</span><div class="um-prof-who"><span class="um-prof-chip">Profilo</span><h2 class="um-prof-name">' + esc(nick) + "</h2>" +
      '<p class="um-prof-sub"><span' + (on ? ' class="is-on"' : "") + "><i></i>" + (on ? "Online" : "Non in strada") + "</span>" + (grp ? "<span><b>" + esc(grp) + "</b></span>" : "") + (joined ? "<span>Iscritto dal " + esc(joined) + "</span>" : "") + "</p></div>" +
      '<nav class="um-prof-acts">' + btn(mpA, "mail", "Messaggio") + btn(postsA, "quill", "Messaggi") + btn(editA, "edit", "Modifica") + "</nav></header>" +
      '<div class="um-prof-body"><aside class="um-prof-side"><figure class="um-prof-pic">' + (av ? '<img src="' + esc(av.getAttribute("src")) + '" alt="">' : "") + "</figure>" +
      '<div class="um-prof-plate"><i>' + emblem() + "</i><b>" + esc(grp || "Viandante") + "</b><small>Gruppo</small></div></aside>" +
      '<div class="um-prof-main"><div class="um-prof-char is-none"><span><small>Personaggio</small><b>Nessuna scheda approvata</b></span></div><nav class="um-prof-tabs">' +
      ["Generale", "Statistiche", "Contatti", "Firma", "Tracker"].map(function (x, i) { return '<button type="button"' + (i ? "" : ' class="is-on"') + ">" + x + "</button>"; }).join("") + "</nav></div></div>");
    var mainEl = $(".um-prof-main", root), panes = [];
    function pane(kid) { var p = el("div", "um-prof-pane" + (panes.length ? "" : " is-on"), ""); if (kid) p.appendChild(kid); mainEl.appendChild(p); panes.push(p); return p; }
    pane(facts(main));
    pane(facts(rest));
    pane(facts(t3));
    var sig = $("#tab4", pr), q = el("div", "um-prof-sig", "");
    if (sig) while (sig.firstChild) q.appendChild(sig.firstChild);
    pane(q.textContent.trim() || $("img", q) ? q : el("p", "um-prof-empty", "Nessuna firma."));
    var tw = pane(null), tb = $(".um-prof-tabs button:last-child", root);
    function mvTr() { var tr = $("#tab102", pr); if (!tr) return false; tr.className = ""; tr.style.display = "block"; tw.appendChild(tr); tb.style.display = ""; return true; }
    if (!mvTr()) {
      tb.style.display = "none";
      try { var mo = new MutationObserver(function () { if (mvTr()) mo.disconnect(); }); mo.observe(pr, { childList: true, subtree: true }); } catch (e) {}
    }
    $$(".um-prof-tabs button", root).forEach(function (b, i) {
      b.addEventListener("click", function () {
        $$(".um-prof-tabs button", root).forEach(function (x, j) { x.classList.toggle("is-on", i === j); });
        panes.forEach(function (p, j) { p.classList.toggle("is-on", i === j); });
      });
    });
    pr.parentNode.insertBefore(root, pr);
    pr.style.display = "none";
    /* il personaggio: la prima scheda approvata di questo giocatore */
    registry().then(function (reg) {
      var mine = reg.byUser[mid] || reg.byNick[norm(nick)] || [];
      if (!mine.length) {
        if (editA) $(".um-prof-char", root).insertAdjacentHTML("beforeend", '<a class="um-prof-btn" href="' + fHref("attesa") + '">' + icon("quill") + "<span>Scrivi la scheda</span></a>");
        return null;
      }
      return Promise.all(mine.slice(0, 4).map(function (x) { return sheet(x.tid); }));
    }).then(function (cs) {
      if (!cs) return;
      cs = cs.filter(Boolean);
      if (!cs.length) return;
      var c = cs[0], p = patriaOf(c), col = charCol(c);
      root.style.setProperty("--c", col);
      $(".um-prof-plate", root).innerHTML = "<i>" + esc(p ? p.n.charAt(0) : "✦") + "</i><b>" + esc(p ? p.n : "Senza patria") + "</b><small>" + esc(profName(c) || grp) + "</small>";
      var html = cs.map(function (x) {
        var px = patriaOf(x);
        return '<a class="um-prof-char" href="/?t=' + x.tid + '" style="--c:' + charCol(x) + '">' + (x.ritratto ? '<img src="' + esc(x.ritratto) + '" alt="">' : "") +
          "<span><small>Personaggio</small><b>" + esc(x.nome) + "</b><em>" + esc([x.titolo || profName(x), px ? px.n : ""].filter(Boolean).join(" · ")) + "</em></span>" + icon("right") + "</a>";
      }).join("");
      var slot = $(".um-prof-char", root), wrap = el("div", "um-prof-chars", html);
      slot.parentNode.replaceChild(wrap, slot);
    }).catch(function () {});
  }

  /* ---------- gli iscritti come schede, con il personaggio ---------- */
  function membersPage() {
    if (d.body.id !== "members") return;
    var ol = $(".members ol.big_list");
    if (!ol || ol.classList.contains("um-mem")) return;
    ol.classList.add("um-mem");
    var rows = $$(":scope > li", ol);
    registry().then(function (reg) {
      rows.forEach(function (li) {
        var m = li.className.match(/box_m(\d+)/), id = m ? m[1] : "", nk = $(".nick a", li);
        var mine = (id && reg.byUser[id]) || (nk && reg.byNick[norm(nk.textContent)]) || [];
        if (!mine.length || $(".um-mem-ch", li)) return;
        sheet(mine[0].tid).then(function (c) {
          if (!c) return;
          var p = patriaOf(c), bb = $(".bb", li);
          li.style.setProperty("--c", charCol(c));
          (bb || li).insertAdjacentHTML("beforeend", '<a class="um-mem-ch" href="/?t=' + c.tid + '">' + (c.ritratto ? '<img src="' + esc(c.ritratto) + '" alt="">' : "") + "<span><small>Gioca come</small><b>" + esc(c.nome) + "</b><em>" + esc(p ? p.n : profName(c)) + "</em></span></a>");
        }).catch(function () {});
      });
    }).catch(function () {});
  }

  /* ---------- la barra in alto: i menu si aprono con un clic, in un pannello ---------- */
  var PK = { account: "Il mio account", msg: "La corrispondenza", disc: "Discussioni", admin: "Amministrazione", mod: "Moderazione" };
  var PKI = { account: "user", msg: "mail", disc: "scroll", admin: "key", mod: "seal" };
  var PW = [
    [/esci|logout/, "out"], [/password/, "key"], [/avatar|album|logo|immagin|emotic/, "img"], [/upload/, "up"],
    [/firma|modifica (profilo|titolo|nome)|modifica$/, "edit"], [/profilo|utente|convalida/, "user"],
    [/impostaz|opzion|colori|skin|codice|script|grafica|tabs|men[uù]/, "gear"], [/email|newsletter|messagg|invia|rubrica|messenger/, "mail"],
    [/notific/, "bell"], [/attive|popolari/, "flame"], [/cartell|archivi/, "folder"], [/chiudi|apri discus|blocca/, "lock"],
    [/rilievo|annuncio|importante/, "pin"], [/spost|trasferisc|unisci|dividi/, "arrow"], [/elimin|cancell|ban\b/, "trash"],
    [/gruppi|staff|utenti|membri|livelli/, "users"], [/cerca|search/, "search"], [/online/, "eye"], [/preferit|top /, "star"],
    [/forumfree|crea il tuo|mobile|app|blog|forum/, "globe"], [/lette|approva/, "check"], [/discussion|post|iscrizion|sezion/, "scroll"],
    [/pagine|wiki|guida|aiuto|categorie|regolam/, "book"], [/note|blocco/, "quill"]
  ];
  function pico(label) {
    var f = norm(label);
    for (var i = 0; i < PW.length; i++) if (PW[i][0].test(f)) return icon(PW[i][1]);
    return icon("seal");
  }
  var POP = null, PLAST = null;
  function closePop() {
    if (!POP) return;
    var p = POP;
    p.classList.remove("is-open");
    H.classList.remove("um-pop-on");
    setTimeout(function () { if (p.parentNode && !p.classList.contains("is-open")) p.parentNode.removeChild(p); }, 220);
    POP = null;
    if (PLAST && PLAST.focus) PLAST.focus();
  }
  function kindOf(li) {
    var a = $(":scope > a", li);
    if (!a) return "";
    if (li.classList.contains("um-li-me")) return "account";
    var t = norm((a.getAttribute("title") || "") + " " + a.textContent);
    if (/messenger/.test(t)) return "msg";
    if (/amministraz/.test(t)) return "admin";
    if (/moderaz/.test(t)) return "mod";
    if (/discussioni/.test(t)) return "disc";
    return "";
  }
  function openPop(li, kind, trigger) {
    closePop();
    var ul = $(":scope > ul", li), top = $(":scope > a", li);
    if (!ul) return;
    var groups = [{ h: "", items: [] }], links = [];
    function add(a, label) {
      links.push(a);
      var href = a.getAttribute("href") || "#";
      groups[groups.length - 1].items.push('<a class="um-pop-i" href="' + esc(/^javascript:/i.test(href) ? "#" : href) + '"' + (a.target ? ' target="' + esc(a.target) + '" rel="noopener"' : "") +
        ' data-i="' + (links.length - 1) + '"><i>' + pico(label) + "</i><span>" + esc(label) + "</span></a>");
    }
    var th = top && (top.getAttribute("href") || "");
    if (th && !/^(#|javascript:)/i.test(th) && (kind === "account" || kind === "msg")) add(top, kind === "account" ? "Il mio profilo" : "Apri la corrispondenza");
    $$(":scope > li", ul).forEach(function (x) {
      var sub = $(":scope > ul", x), a = $(":scope > a", x), label = (a ? a.textContent : x.textContent).trim().replace(/\s+/g, " ");
      if (sub) {
        groups.push({ h: label, items: [] });
        $$("a", sub).forEach(function (s) { var tx = s.textContent.trim(); if (tx) add(s, tx); });
        groups.push({ h: "", items: [] });
        return;
      }
      if (a && label) { add(a, label); return; }
      if (label) groups.push({ h: label, items: [] });
      else if (groups[groups.length - 1].items.length) groups.push({ h: "", items: [] });
    });
    var u = me(), who = kind === "account" && u ? u.nick : PK[kind];
    var pic = kind === "account" ? $(".um-me-pic img", top) || $(".avatar img", top) : null, plays = kind === "account" ? $(".um-me-t", top) : null;
    var h = '<div class="um-pop-bg" data-x="1"></div><div class="um-pop-card" role="dialog" aria-modal="true" aria-labelledby="um-pop-t"><span class="um-pop-ghost" aria-hidden="true">' + emblem() + "</span>" +
      '<header class="um-pop-h">' + (pic ? '<span class="um-pop-ava"><img src="' + esc(pic.getAttribute("src")) + '" alt=""></span>' : '<span class="um-pop-seal">' + icon(PKI[kind] || "seal") + "</span>") +
      '<div class="um-pop-tt"><small>Il Continente · ' + esc(PK[kind] || "") + '</small><h2 id="um-pop-t">' + esc(who || "") + "</h2>" +
      (plays && $("b", plays) && $("small", plays) && /gioca/i.test($("small", plays).textContent) ? "<p>Gioca come <b>" + esc($("b", plays).textContent) + "</b></p>" : "") +
      '</div><button type="button" class="um-pop-x" data-x="1" aria-label="Chiudi">' + icon("x") + '</button></header><div class="um-pop-body">';
    groups.forEach(function (g) { if (g.items.length) h += '<section class="um-pop-g">' + (g.h ? "<h3>" + esc(g.h) + "</h3>" : "") + '<div class="um-pop-grid">' + g.items.join("") + "</div></section>"; });
    h += "</div></div>";
    var p = el("div", "um-pop um-pop-" + kind, h);
    d.body.appendChild(p);
    POP = p;
    PLAST = trigger;
    H.classList.add("um-pop-on");
    p.addEventListener("click", function (e) {
      if (e.target.closest("[data-x]")) { e.preventDefault(); closePop(); return; }
      var it = e.target.closest(".um-pop-i");
      if (!it) return;
      var orig = links[+it.getAttribute("data-i")];
      if (!orig) return;
      var hr = orig.getAttribute("href") || "", special = !hr || /^(#|javascript:)/i.test(hr) || orig.getAttribute("onclick");
      if (special) { e.preventDefault(); closePop(); setTimeout(function () { orig.click(); }, 30); }
    });
    requestAnimationFrame(function () { p.classList.add("is-open"); var f = $(".um-pop-i", p); if (f) f.focus({ preventScroll: true }); });
  }
  function topMenus() {
    $$(".menuwrap.um-mw li.menu").forEach(function (li) {
      if (li.getAttribute("data-um-m")) return;
      var kind = kindOf(li), top = $(":scope > a", li);
      if (!kind || !top || !$(":scope > ul", li)) return;
      li.setAttribute("data-um-m", kind);
      li.classList.add("um-m");
      top.setAttribute("aria-haspopup", "dialog");
      if (!top.getAttribute("title")) top.setAttribute("title", PK[kind]);
      top.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); openPop(li, kind, top); }, true);
    });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape") closePop(); });
  }

  /* ---------- in fondo: i forum alleati e i titoli di coda (come in Oltre la Foschia e a Solaria) ---------- */
  function partners() {
    if ($("#um-partners") || d.body.classList.contains("guest") || !me()) return;
    var cont = $(".container");
    if (!cont) return;
    var list = PARTNERS.filter(function (p) { return p && p.link; });
    var cells = list.map(function (p) {
      return '<a class="um-pt" href="' + esc(p.link) + '" target="_blank" rel="noopener" title="' + esc(p.nome || "") + '">' + (p.banner ? '<img src="' + esc(p.banner) + '" alt="' + esc(p.nome || "Forum alleato") + '" loading="lazy">' : "<span>" + esc(p.nome || p.link) + "</span>") + "</a>";
    }).join("");
    for (var i = list.length; i < 6; i++) cells += '<a class="um-pt um-pt-0" href="' + fHref("alleanze") + '"><span>Il tuo banner qui</span></a>';
    var sec = el("section", "um-partners", '<div class="um-pt-h"><span class="um-k"><b>■</b> Alleanze</span><h3>Forum alleati</h3><a href="' + fHref("alleanze") + '">Chiedi l\'alleanza ' + icon("right") + '</a></div><div class="um-pt-g">' + cells + "</div>");
    sec.id = "um-partners";
    var home = $("#um-home .um-col");
    (home || cont).appendChild(sec);
  }
  function credits() {
    if ($("#um-cred")) return;
    var c = el("section", "um-cred",
      '<p class="um-cred-name" aria-hidden="true">Lilac &amp; Gooseberries</p>' +
      '<div class="um-cred-row"><p>Skin e codice di <b>Skylark</b> per <span>Lilac &amp; Gooseberries</span></p>' +
      "<p>Il Continente · " + ANNO + " · gdr play by forum<br>Sistema da <i>The Witcher - Gioco di Ruolo</i> (R. Talsorian Games), con parole nostre</p>" +
      "<p>Foto Unsplash · gioco amatoriale e non ufficiale<br>ispirato alla saga di <i>The Witcher</i> di Andrzej Sapkowski</p></div>");
    c.id = "um-cred";
    var f = $(".footer"), ad = $("#ffAdStart, .container.skin_tbl_width");
    var at = f || null;
    if (at) at.parentNode.insertBefore(c, ad && ad.compareDocumentPosition(at) & 4 ? ad : at); else d.body.appendChild(c);
  }

  /* ======================================================================
     AVVIO
     ====================================================================== */
  function start() {
    if (!d.body || H.classList.contains("um-locked")) return;
    H.classList.add("um-on");
    try { var an = $("#um-cfg [data-anno]"); if (an && +an.getAttribute("data-anno")) ANNO = +an.getAttribute("data-anno"); } catch (e) {}
    try { frame(); } catch (e) { if (W.console) console.warn("Lilac & Gooseberries: cornice", e); }
    $$(".big_list > li[id^=f]").forEach(function (li) { var s = secOf(li.id.slice(1)); if (s && s.col) li.style.setProperty("--c", s.col); });
    var run = [homePage, forumPage, topicPage, profilePage, pageBand, membersPage, topMenus, partners, credits];
    if (/[?&]act=Post/i.test(location.search) && isGame(param("f"))) run.push(function () { ventaglio(null); });
    run.forEach(function (fn) { try { fn(); } catch (e) { if (W.console) console.warn("Lilac & Gooseberries", e); } });
    theme();
    if (/^#tomo/.test(location.hash) && param("f") !== S.tomo) openBook(location.hash.replace(/^#tomo-?/, ""));
    H.classList.add("um-ready");
  }
  UM.registry = registry;
  UM.sheet = sheet;
  UM.openBook = openBook;
  UM.refresh = function () { store.wipe("s3:"); store.del("reg3"); location.reload(); };
  ready(start);
})();
