
  /* ======================================================================
     CONFIGURAZIONE: sezioni, foto, icone
     ====================================================================== */
  /* i numeri delle sezioni del forum (ForumFree): __SEZIONI__ li scrive build.py */
  var S = __SEZIONI__;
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
