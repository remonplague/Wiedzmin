/* Lilac & Gooseberries - skin e script (witcherprove.forumfree.it). Codice di Skylark. Tutti i diritti riservati.
   GDR play by forum nel mondo di The Witcher: Cintra rinata, anno 1326, con personaggi originali.
   Il motore (registro dei personaggi, Tocca a te, calendario, piu' personaggi per account) deriva dai
   forum precedenti di Skylark; identita', barra, homepage, scheda, sistema e dettagli sono nuovi.
   Sistema: The Witcher - Gioco di Ruolo (R. Talsorian Games). */
try {
  var tcL = localStorage;
  Object.keys(tcL).forEach(function (k) {
    if (k.indexOf("wg-sheets4") === 0 || k.indexOf("inc:wg-sheets4") === 0) {
      var x = JSON.parse(tcL.getItem(k) || "null");
      if (x && x.m && !Object.keys(x.m).length && Date.now() - x.t > 10000) tcL.removeItem(k);
    }
  });
} catch (e) {}
function olfEsc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
/* ForumFree qui lascia i codici BBCode come testo: li trasformiamo noi, solo i piu' comuni e
   in modo sicuro (indirizzi solo http/https, colori e misure controllati). Gira prima del motore. */
function incBB(root) {
  var cells = (root || document).querySelectorAll("li.post table.color td, .post table.color td, .olf-iris-in, .tag_box .text");
  function safe(u) {
    u = String(u || "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
    return /^https?:\/\/[^\s"'<>]+$/i.test(u) ? u.replace(/&/g, "&amp;").replace(/"/g, "&quot;") : "";
  }
  var SZ = [0, 0.75, 0.85, 1, 1.2, 1.45, 1.8, 2.2];
  Array.prototype.forEach.call(cells, function (c) {
    if (c.getAttribute("data-bb")) return;
    c.setAttribute("data-bb", "1");
    var h = c.innerHTML;
    if (h.indexOf("[") < 0 || !/\[\/?(b|i|u|s|center|color|size|url|img|right|justify|font|quote)\b/i.test(h)) return;
    var prev, n = 0;
    do {
      prev = h;
      h = h
        .replace(/\[(b|i|u|s)\]([\s\S]*?)\[\/\1\]/gi, function (m, t, x) {
          t = t.toLowerCase();
          return "<" + t + ">" + x + "</" + t + ">";
        })
        .replace(/\[(center|right|justify)\]([\s\S]*?)\[\/\1\]/gi, function (m, a, x) {
          return '<div style="text-align:' + a.toLowerCase() + '">' + x + "</div>";
        })
        .replace(/\[color=["']?([#a-z0-9]{3,20})["']?\]([\s\S]*?)\[\/color\]/gi, '<span style="color:$1">$2</span>')
        .replace(/\[size=["']?([1-7])["']?\]([\s\S]*?)\[\/size\]/gi, function (m, z, x) {
          return '<span style="font-size:' + SZ[+z] + 'em">' + x + "</span>";
        })
        .replace(/\[url=["']?([^\]"']+)["']?\]([\s\S]*?)\[\/url\]/gi, function (m, u, x) {
          u = safe(u);
          return u ? '<a href="' + u + '" target="_blank" rel="noopener">' + x + "</a>" : x;
        })
        .replace(/\[url\]([\s\S]*?)\[\/url\]/gi, function (m, u) {
          var v = safe(u);
          return v ? '<a href="' + v + '" target="_blank" rel="noopener">' + v + "</a>" : m;
        })
        .replace(/\[img\]([\s\S]*?)\[\/img\]/gi, function (m, u) {
          u = safe(u);
          return u ? '<img src="' + u + '" alt="" loading="lazy" style="max-width:100%">' : m;
        });
    } while (h !== prev && ++n < 5);
    if (h !== c.innerHTML) c.innerHTML = h;
  });
}
window.incBB = incBB;
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { incBB(); });
else incBB();
/* anno: a Wiedzmin non si usa (le schede non hanno un anno di corso) */
function incLevelTier() {
  return "";
}
function incYear() {
  return "";
}
window.incYear = incYear;
window.incLevelTier = incLevelTier;
/* la Scuola dei witcher: "Orso", "dell'Orso", "Scuola dell'Orso" diventano sempre "Scuola dell'Orso" */
function wzSchool(c) {
  var a = String((c && c.ala) || "").trim();
  if (!a || /^(nessun|-)/i.test(a)) return "";
  if (/scuola/i.test(a)) return a.charAt(0).toUpperCase() + a.slice(1);
  var n = a.replace(/^(del|della|dello|dell['’]|dei|degli)\s*/i, "");
  n = n.charAt(0).toUpperCase() + n.slice(1);
  return "Scuola " + (/^[AEIOU]/i.test(n) ? "dell'" : /^(Vipera|Manticora)/i.test(n) ? "della " : "del ") + n;
}
window.vltWing = wzSchool;
window.wzSchool = wzSchool;
/* sottotitolo del personaggio: "“Cane Grigio” · Witcher · Kaedwen" */
function olfSub(c, v) {
  c = c || {};
  v = v || {};
  var out = [];
  if (c.alias) out.push("“" + c.alias + "”");
  var p = v.n ? v.short || v.name : c.villaggio || "";
  if (p) out.push(p);
  if (c.natale) out.push(String(c.natale).split(",")[0].trim());
  else if (c.grado) out.push(c.grado);
  return out.slice(0, 3).join(" · ");
}
window.olfSub = olfSub;
/* razza: umano, elfo, nano, witcher, mezzelfo o altra razza antica */
function excSide(c) {
  var raw = String((c && c.regno) || "").trim(),
    s = raw
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "");
  if (!s) return null;
  var n = raw.charAt(0).toUpperCase() + raw.slice(1);
  if (/witcher|strig|mutant/.test(s)) return { k: "wit", n: n };
  if (/mezz/.test(s)) return { k: "mez", n: n };
  if (/elf|aen seidhe|seidhe/.test(s)) return { k: "elf", n: n };
  if (/nan[oai]|dwarf/.test(s)) return { k: "nan", n: n };
  if (/uman|human|uomo|donna/.test(s)) return { k: "uma", n: n };
  return { k: "alt", n: n };
}
window.excSide = excSide;
window.incRole = excSide;
/* cartellini sotto il nome: razza e, per i witcher, la Scuola */
function olfChips(c) {
  c = c || {};
  var s = excSide(c),
    a = [],
    sc = wzSchool(c);
  if (sc) a.push('<span class="wz-chip-sc">' + olfEsc(sc) + "</span>");
  if (!s && !a.length) return "";
  return '<div class="olf-chips">' + (s ? '<span class="ex-al is-' + s.k + '">' + olfEsc(s.n) + "</span>" : "") + a.join("") + "</div>";
}

/* l'occhio del drago: iride del colore della razza, pupilla a fessura */
var VLT_DCOLS = [
  [/rosso|rossa|cremisi|scarlatt/, "#D2452F"],
  [/verde/, "#5FA866"],
  [/blu|azzurr/, "#4C86D8"],
  [/marrone|bruno|bronz/, "#B0743F"],
  [/arancio/, "#E8862F"],
  [/nero|nera/, "#D9A441"],
  [/oro|dorat|giallo/, "#E7BE52"],
  [/grigi|argent/, "#AFB7C2"],
  [/viola|porpora/, "#9C6BD3"],
];
function vltDragonColor(s) {
  s = String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  for (var i = 0; i < VLT_DCOLS.length; i++) if (VLT_DCOLS[i][0].test(s)) return VLT_DCOLS[i][1];
  return "#D9643A";
}
function vltEye(col, cls) {
  var id = "vle" + Math.random().toString(36).slice(2, 7);
  return (
    '<svg class="vl-eye' + (cls ? " " + cls : "") + '" viewBox="0 0 120 72" aria-hidden="true"><defs>' +
    '<radialGradient id="' + id + '" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#fff3c4"/><stop offset=".28" stop-color="' + col + '"/><stop offset=".78" stop-color="' + col + '" stop-opacity=".9"/><stop offset="1" stop-color="#140a06"/></radialGradient>' +
    '<clipPath id="' + id + 'c"><path d="M6 36C24 12 44 4 60 4s36 8 54 32C96 60 76 68 60 68S24 60 6 36z"/></clipPath></defs>' +
    '<path class="e-lid" d="M2 36C22 8 42 0 60 0s38 8 58 36C98 64 78 72 60 72S22 64 2 36z"/>' +
    '<g clip-path="url(#' + id + 'c)"><rect x="0" y="0" width="120" height="72" fill="url(#' + id + ')"/>' +
    '<g class="e-veins" stroke="rgba(20,8,4,.35)" stroke-width=".8" fill="none"><path d="M60 36 20 20M60 36 100 22M60 36 24 54M60 36 98 52M60 36 60 6M60 36 60 66"/></g>' +
    '<g class="e-pup"><path d="M60 8c-6 9-7 19-7 28s1 19 7 28c6-9 7-19 7-28s-1-19-7-28z" fill="#0b0605"/><path d="M60 14c-2 7-2.4 14-2.4 22" stroke="rgba(255,240,200,.18)" stroke-width="1.2" fill="none"/></g>' +
    '<ellipse class="e-glint" cx="44" cy="24" rx="7" ry="3.5" fill="rgba(255,255,255,.55)"/>' +
    '<rect class="e-shut" x="0" y="0" width="120" height="72"/></g>' +
    '<path class="e-rim" d="M6 36C24 12 44 4 60 4s36 8 54 32C96 60 76 68 60 68S24 60 6 36z" fill="none"/></svg>'
  );
}
window.VLT_EYE = vltEye;
window.VLT_DCOL = vltDragonColor;
function glyphOf(v) {
  return window.OLF_GLYPH ? window.OLF_GLYPH(v) : (v && v.kanji) || "";
}
function tcGroup(u, fb) {
  var g = (u && u.group) || {};
  if (/admin|founder/i.test(String(g["class"] || "") + " " + String(g.name || ""))) return "Amministrazione";
  if (/moderat/i.test(String(g["class"] || "") + " " + String(g.name || ""))) return "Moderazione";
  return (+g.id && g.name) || fb || "";
}
/* foto da Unsplash (licenza Unsplash): il colore lo regola la skin */
function olfPhoto(id, w) {
  return id ? "https://images.unsplash.com/photo-" + id + "?w=" + (w || 900) + "&q=62&auto=format&fit=crop" : "";
}
var tcPhoto = olfPhoto;
var WG_CONFIG = {
  fullBar: true,
  bark: false,
  partners: [],
  title: "Lilac & Gooseberries",
  absenceTopic: "",
  minChars: 0,
  tagline: "Cintra rinata, anno 1326 · GDR play by forum",
  banner: "",
  banners: [],
  nav: [
    { label: "Il Tomo", href: "/?f=65102896", icon: "book" },
    { label: "Schedario", href: "/?f=65123466", icon: "scroll" },
  ],
  railLogo: "",
  rail: [
    { group: "Lilac & Gooseberries" },
    { label: "La baia", href: "/", icon: "home" },
    { label: "Bacheca", href: "/?f=65102892", icon: "bell" },
    { label: "Il Tomo", href: "/?f=65102896", icon: "book" },
    { label: "Schedario", href: "/?f=65123466", icon: "scroll" },
    { group: "Il gioco" },
    { label: "Personaggi", href: "/?act=Members", icon: "users" },
    { label: "Prestavolti", href: "/?f=65123484", icon: "mask" },
    { label: "Richieste e legami", href: "/?f=65123485", icon: "tag" },
    { group: "Cintra" },
    { label: "La Rocca e la Corte", href: "/?f=65123541", icon: "crown" },
    { label: "La Città Bassa", href: "/?f=65123542", icon: "users" },
    { label: "La Torre Lilla", href: "/?f=65123543", icon: "star" },
    { label: "Kaer Leòn", href: "/?f=65123544", icon: "shield" },
    { label: "La Valle dell'Abbondanza", href: "/?f=65123545", icon: "flame" },
    { group: "Archivi" },
    { label: "Giocate concluse", href: "/?f=65123481", icon: "archive" },
    { label: "Chiacchiere", href: "/?f=65123479", icon: "flame" },
  ],
  icons: {
    quill: "M20 4C12 4 7 9 5 18l-1 3M20 4c0 7-4 11-11 12M14 9l-5 5",
    banner: "M6 3v18M6 4h12l-3 4 3 4H6",
    mask: "M4 6c3-1 5-1 8 0 3-1 5-1 8 0v5c0 5-4 9-8 9s-8-4-8-9zM8 11h2M14 11h2M9 16c2 1 4 1 6 0",
    star: "M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z",
    moon: "M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z",
    flame: "M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9.5z",
    eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    ban: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM5.6 5.6l12.8 12.8",
    horn: "M3 10v4h3l7 5V5L6 10zM16 8.5a5 5 0 0 1 0 7M19 6a8 8 0 0 1 0 12",
    poll: "M5 20V11M12 20V4M19 20v-6",
    move: "M5 12h14M13 6l6 6-6 6",
    tag: "M4 5h16v11H9l-5 4zM8 9h8M8 12h5",
    mark: "M6 3h12v18l-6-5-6 5z",
    close: "M6 6l12 12M18 6L6 18",
    down: "M6 9l6 6 6-6",
    dagger: "M12 2l2 9h-4zM8 11h8M12 11v4M11 15h2v5l-1 2-1-2z",
    shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    swords: "M4 20 15 9l1.5-4.5L21 3l-1.5 4.5L15 9M6.5 14.5l3 3M20 20 9 9 7.5 4.5 3 3l1.5 4.5L9 9M17.5 14.5l-3 3",
    medal: "M12 7a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM9 3h6l-1 4h-4zM12 10v4M10 12h4",
    tower: "M7 21V9l-1-1V4h2v2h2V4h4v2h2V4h2v4l-1 1v12M4 21h16M10 21v-4a2 2 0 0 1 4 0v4",
    potion: "M10 3h4M10.5 3v5L6 15a4 4 0 0 0 3.5 6h5a4 4 0 0 0 3.5-6l-4.5-7V3M8 15h8",
    coin: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v8M9.5 10h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4",
  },
  /* il vecchio Codice del motore resta spento: il manuale ora e' il Tomo a diapositive (tomo.js) */
  codex: {},
  /* il Tomo: i capitoli del manuale, in ordine (discussione, nome breve per i collegamenti [tomo=...], titolo, sottotitolo, foto) */
  tomo: {
    section: "65102896",
    chapters: [
      ["81309212", "regolamento", "Regolamento", "Le regole della città", "1697029749544-ffa7f15f9dd0"],
      ["81309213", "continente", "Il Continente nel 1326", "Cinquant'anni dopo le ballate", "1477207450134-ca6309e147ee"],
      ["81309742", "cintra", "Cintra", "La città del Leone, quartiere per quartiere", "1775743435072-d39b3f595662"],
      ["81309744", "casate", "Le Sette Case", "Stemmi, cariche e rancori", "1780542900375-0cf459e38fbb"],
      ["81309745", "scuole", "La Torre Lilla e Kaer Leòn", "Maghi e witcher del regno", "1514539079130-25950c84af65"],
      ["81309214", "creazione", "Creare il personaggio", "Razze, patrie e il costruttore", "1661794391230-cc39400496bc"],
      ["81309747", "professioni", "Le professioni", "Dieci mestieri e i loro rami", "1725796063405-cd44639736dd"],
      ["81309748", "abilita", "Statistiche e abilità", "Quello che sai fare, in numeri", "1566232137428-27dd00f5c6bd"],
      ["81309215", "sistema", "Il sistema", "Un dado da dieci e le sue regole", "1693116463194-a97115f5a1de"],
      ["81309217", "magia", "La magia", "Il Caos e il grimorio completo", "1518343161123-c7e9ab4dc4da"],
      ["81309749", "bottega", "La Bottega", "Componenti, formule e il banco", "1711705402020-849b1af32389"],
      ["81309750", "equipaggiamento", "Denaro ed equipaggiamento", "Monete, prezzi, armi e armature", "1762499398176-266edf759077"],
      ["81309752", "bestiario", "Il Bestiario", "Il quaderno degli allievi del Leone", "1634244034783-b776d7a7b89b"],
      ["81309754", "glossario", "Glossario", "Le parole di Cintra e la Lingua Antica", "1676043967557-2b70d9facd71"],
      ["81309218", "scheda", "Il modello della scheda", "Da copiare, o da costruire", "1771612646091-d927060bc75b"],
    ],
  },
  hiddenSections: [],
  stripCategories: [],
  housesPage: "",
  gameCategories: [],
  realmCategories: [],
  guideCategory: "",
  avatars: true,
  kingdoms: {},
  groups: {
    Amministratore: { acc: "#C0565A", motto: "Staff", icon: "crown" },
    Moderatore: { acc: "#C0565A", motto: "Staff", icon: "help" },
    Staff: { acc: "#C0565A", motto: "Staff", icon: "crown" },
    Players: { acc: "#7F9A3E", motto: "In scena", icon: "users" },
    Readers: { acc: "#8A8E99", motto: "Di passaggio", icon: "eye" },
  },
  registryTopic: "",
  doneSection: "65123481",
  sheetSections: ["65123482", "65123483"],
  /* quanti personaggi puo' avere un account (schede approvate e in revisione) */
  pgLimit: 6,
  turnSections: [
    "65123541", "65123542", "65123543", "65123544", "65123545",
    "65123467", "65123468", "65123469", "65123470", "65123471", "65123472",
    "65123473", "65123474", "65123475", "65123476", "65123477", "65123478",
  ],
  hiddenUsers: [],
  credits: [
    ["Skin e codice", "Skylark"],
    ["Ambientazione", "Cintra nel 1326, un seguito inventato dei romanzi di Andrzej Sapkowski e dei videogiochi di The Witcher. Personaggi originali, contenuto fan non ufficiale"],
    ["Sistema di gioco", "The Witcher - Gioco di Ruolo (R. Talsorian Games, edizione italiana Need Games): manuale base e Tomo del Caos, adattati e riscritti per il forum"],
    ["Fotografie", "Unsplash"],
    ["Caratteri", "Bodoni Moda, Newsreader, Manrope e Caveat (Google Fonts)"],
    ["Piattaforma", "ForumFree"],
  ],

  /* gruppi di sezioni: sottotitolo e numero romano sull'insegna */
  catInfo: {
    "la locanda": ["Avvisi, presentazioni e alleanze", "I"],
    "la biblioteca": ["Il Tomo, le schede e i volti", "II"],
    "cintra": ["Il Leone, rinato", "III"],
    "i regni del nord": ["Le corone che guardano Cintra", "IV"],
    "le terre antiche": ["Prima degli uomini", "V"],
    "il sud e l'impero": ["Oltre l'Amell, e le Marche libere", "VI"],
    "strade e confini": ["Tutto ciò che sta in mezzo", "VII"],
    "fuori dal gioco": ["Titoli di coda, tra una scena e l’altra", "VIII"],
  },

  /* sezioni: foto (Unsplash) e una battuta */
  sections: {
    f65102892: { img: olfPhoto("1566232137428-27dd00f5c6bd"), quote: "Avvisi, eventi e assenze: la bacheca della Porta del Mare." },
    f65102893: { img: olfPhoto("1661794391230-cc39400496bc"), quote: "Entra in scena e di' il tuo nome." },
    f65102894: { img: olfPhoto("1764878239410-269d76d96b3b"), quote: "Le alleanze di Cintra si firmano a tavola." },
    f65102896: { img: olfPhoto("1697029749544-ffa7f15f9dd0"), quote: "Il manuale di Cintra, da sfogliare prima di entrare in scena." },
    f65123466: { img: olfPhoto("1685478237597-4b55e1105baf"), quote: "Ogni viandante ha una storia. Alcune sono vere." },
    f65123482: { img: olfPhoto("1685478236879-54b404c05b74"), quote: "Il sigillo è di ceralacca, ma non si scioglie." },
    f65123483: { img: olfPhoto("1754905947355-53b3e9192031"), quote: "L’inchiostro è ancora fresco." },
    f65123484: { img: olfPhoto("1446553009413-64b9505cacb0"), quote: "Un volto per ogni personaggio." },
    f65123485: { img: olfPhoto("1788032008128-23291ef60c78"), quote: "Fratelli, rivali, compagni di strada e vecchie fiamme." },
    f65123541: { img: olfPhoto("1598105014233-04a936265c46"), quote: "Nella Sala dei Leoni ci sono otto seggi. Ne usano sette." },
    f65123542: { img: olfPhoto("1780872316351-5b30ceb42a67"), quote: "Nove quartieri, nove Voci, e nessuno che stia zitto." },
    f65123543: { img: olfPhoto("1514539079130-25950c84af65"), quote: "Il ponte si alza al tramonto. Chi torna tardi, nuota." },
    f65123544: { img: olfPhoto("1762499398176-266edf759077"), quote: "Il Leone non dorme: fa la guardia." },
    f65123545: { img: olfPhoto("1646684662890-a5076aef9010"), quote: "Grano, uvaspina, e luci che scendono dal cielo." },
    f65123467: { img: olfPhoto("1725796063405-cd44639736dd"), quote: "Novigrad è bruciata nel 1311. La Redania non l'ha perdonato a nessuno." },
    f65123468: { img: olfPhoto("1705370560728-e605cbac888f"), quote: "A Velen la nebbia non si alza mai del tutto." },
    f65123469: { img: olfPhoto("1771131826177-3298b94eaacd"), quote: "Kaer Morhen è un rudere. Qualcuno ci torna lo stesso." },
    f65123470: { img: olfPhoto("1696613025739-7d22980e9f3f"), quote: "Le prime terre a cadere, in ogni guerra." },
    f65123471: { img: olfPhoto("1570875450638-044bca38ec92"), quote: "Sul mare si giura una volta sola." },
    f65123472: { img: olfPhoto("1551309292-e185c0b6e22a"), quote: "La neutralità costa cara. Kovir può permettersela." },
    f65123473: { img: olfPhoto("1736664031253-d3581dbd9d07"), quote: "Sotto la montagna, la pazienza dei nani." },
    f65123474: { img: olfPhoto("1508246325515-244d9d3a2b08"), quote: "Chi entra a Brokilon senza invito non esce." },
    f65123475: { img: olfPhoto("1600324832899-4031cd16c99c"), quote: "Il Sole Bianco, oltre l'Amell, aspetta." },
    f65123476: { img: olfPhoto("1667743537785-d07bd20653a9"), quote: "Vino, cavalieri e terre che hanno smesso di contare le bandiere." },
    f65123477: { img: olfPhoto("1634244034783-b776d7a7b89b"), quote: "Tra un luogo e l’altro, è lì che aspettano i mostri." },
    f65123478: { img: olfPhoto("1621795307430-3ff25aa08945"), quote: "Quel che le carte del Nord non sanno disegnare." },
    f65123479: { img: olfPhoto("1779551247281-dbfdfb8fe967"), quote: "Fuori gioco: libri, serie, videogiochi e teorie, davanti a un boccale." },
    f65123480: { img: olfPhoto("1620975621514-37af497accd8"), quote: "Sfide e giochi tra una giocata e l’altra. Gwent compreso." },
    f65123481: { img: olfPhoto("1722182877533-7378b60bf1e8"), quote: "Storie finite, rilegate negli archivi di Oxenfurt." },
  },
};
(function (c) {
  var b = c.banners || [];
  if (!c.banner && b.length) c.banner = b[Math.floor(Math.random() * b.length)];
  if (/[?&]pag=/.test(document.URL)) document.documentElement.classList.add("wg-custom-page");
})(window.WG_CONFIG);
(function () {
  "use strict";
  var AMP = "&";
  var MARKS = new RegExp("[" + String.fromCharCode(768) + "-" + String.fromCharCode(879) + "]", "g");
  /* le professioni (campo "Professione"): colore e simbolo originale disegnato in codice.
     vig = Vigore della professione, come nel manuale */
  var LC = "";
  function god(k, n, rn, name, land, c, re, svg, short, vig) {
    return { k: k, n: n, re: re, name: name, short: short || name, land: land, kanji: rn, c: c, f: LC, svg: svg, vig: vig || 0 };
  }
  var VILL = [
    god("armigero", 1, "A", "Armigero", "Soldati, mercenari, guardie e cavalieri", "#8E3B46", /armiger|soldat|mercenar|guerrier|cavalier|guardia/, '<path d="M12 3l7 2.6v5.2c0 4.7-3 8-7 10.2-4-2.2-7-5.5-7-10.2V5.6z"/><path d="M12 7v9.5M9 10h6"/>', "Armigero", 0),
    god("artigiano", 2, "R", "Artigiano", "Fabbri, armaioli e costruttori", "#A07A4A", /artigian|fabbr|armaiol|alchimist|costrutt/, '<path d="M4 20h16M7 20v-2.5h10V20M6 13.5h12l-2 4H8z"/><path d="M13.5 3.5l5 5-2 2-5-5zM12.5 5.5 6.5 11.5"/>', "Artigiano", 0),
    god("bardo", 3, "B", "Bardo", "Poeti, musici, attori e spie con il liuto", "#5E8C87", /bard|music|poet|menestrel|attor|giullar/, '<path d="M14.5 3.5l3 3M16 5l-5.5 5.5"/><path d="M6.2 13.2a4.2 4.2 0 0 0 4.6 6.8 4.5 4.5 0 0 0 1-6.2 4.5 4.5 0 0 0-5.6-.6z"/><path d="M7.6 16.4l2 2"/>', "Bardo", 0),
    god("criminale", 4, "C", "Criminale", "Ladri, contrabbandieri e coltelli nel buio", "#6B6475", /crimin|ladr|ladro|contrabband|assassin|ricettat|brigant/, '<path d="M12 2.5l2 8.5h-4z"/><path d="M8 11h8M12 11v4M11 15h2v5l-1 2-1-2z"/>', "Criminale", 0),
    god("mago", 5, "M", "Mago", "Maghe e maghi, delle accademie o di nessuno", "#5A6E8C", /^mag[oai]|\bmag[oai]\b|maghi|incantat|strega|stregone|sorcer/, '<path d="M6 21 15.5 8.5"/><path d="M15.5 8.5a3 3 0 1 0 4-4.2 3 3 0 0 0-4 4.2z"/><path d="M5 5.5l.8 1.7 1.7.8-1.7.8L5 10.5l-.8-1.7-1.7-.8 1.7-.8z"/>', "Mago", 5),
    god("medico", 6, "D", "Medico", "Cerusici, erboristi e levatrici", "#7F9A3E", /medic|cerusic|erborist|levatric|guarit|chirurg|dottor/, '<path d="M4 11h16c0 4.8-3.6 8-8 8s-8-3.2-8-8z"/><path d="M14 11l5-7.5M9 19v2h6v-2"/>', "Medico", 0),
    god("mercante", 7, "E", "Mercante", "Venditori, banchieri, osti e carovanieri", "#B0894A", /mercant|banchier|commerc|oste|locandier|carovan/, '<path d="M12 3v18M7.5 21h9M5 6.5h14"/><path d="M5 6.5 2.5 12a2.6 2.6 0 0 0 5 0zM19 6.5 16.5 12a2.6 2.6 0 0 0 5 0z"/>', "Mercante", 0),
    god("prete", 8, "P", "Prete", "Sacerdoti dei culti del Continente", "#C07A5A", /pret[ei]|sacerdot|monac|chierico|priest|clero/, '<path d="M12 2.5c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9.5z"/>', "Prete", 2),
    god("druido", 9, "U", "Druido", "Custodi dell’equilibrio e della foresta", "#5F7F32", /druid/, '<path d="M12 21v-8"/><path d="M12 13c-5 0-8-4-7-9.5 4 0 6 1.5 7 4.5 1-3 3-4.5 7-4.5 1 5.5-2 9.5-7 9.5z"/>', "Druido", 2),
    god("witcher", 10, "W", "Witcher", "Cacciatori di mostri delle Scuole", "#9AA0AB", /witcher|strig/, '<path d="M4 20 14.5 9.5M14.5 9.5l1.6-4.6L20.5 3.5l-1.4 4.4z"/><path d="M6.5 14.5l3 3M20 20 9.5 9.5M9.5 9.5 7.9 4.9 3.5 3.5l1.4 4.4z"/><path d="M17.5 14.5l-3 3"/>', "Witcher", 2),
  ];
  var NUKE = { k: "altro", name: "Altro mestiere", short: "Altro", land: "Chi non rientra in nessuna professione, o finge", kanji: "✦", c: "#A39E91", vig: 0, svg: '<path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/>' };
  var NONE = { k: "none", name: "", short: "", land: "", kanji: "✦", c: "#B0413A", vig: 0, svg: '<path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/>' };
  function glyph(v) {
    v = v || NONE;
    return v.svg
      ? '<svg class="olf-sym" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + v.svg + "</svg>"
      : v.kanji;
  }
  window.OLF_GODS = VILL;
  window.OLF_GLYPH = glyph;
  /* il sistema di gioco arriverà piu' avanti: per ora niente statistiche */
  var STATS = [];
  var CONDS = [];
  function fold(s) {
    return String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(MARKS, "")
      .replace(/\s+/g, " ")
      .trim();
  }
  function num(v) {
    var m = String(v || "")
      .replace(",", ".")
      .match(/[0-9]+([.][0-9]+)?/);
    return m ? parseFloat(m[0]) : NaN;
  }
  function prof(mid) {
    return "/?act=Profile" + AMP + "MID=" + mid;
  }
  function villageOf(c) {
    c = c || {};
    var t = fold(c.villaggio),
      r = fold(c.regno);
    for (var i = 0; i < VILL.length; i++) if (VILL[i].re.test(t)) return VILL[i];
    if (t) return NUKE;
    return null;
  }
  function crest(v, cls) {
    return '<span class="al-crest' + (cls ? " " + cls : "") + '" style="--vc:' + v.c + '"><i>' + glyph(v) + "</i></span>";
  }
  function ago(t) {
    if (!t) return "";
    var s = (Date.now() - t) / 1000;
    if (s < 3600) return s < 60 ? "adesso" : Math.floor(s / 60) + " min fa";
    if (s < 86400) return Math.floor(s / 3600) + " h fa";
    if (s < 172800) return "ieri";
    if (s < 2592000) return Math.floor(s / 86400) + " giorni fa";
    var x = new Date(t);
    return x.getDate() + "/" + (x.getMonth() + 1) + "/" + x.getFullYear();
  }
  function dateIt(iso) {
    var t = Date.parse(iso);
    if (isNaN(t)) return "";
    var x = new Date(t);
    return x.getDate() + "/" + (x.getMonth() + 1) + "/" + x.getFullYear();
  }
  function maxOf(v) {
    var s = String(v || ""),
      m = s.match(/([0-9]+)[^0-9]+([0-9]+)/);
    if (m) return +m[2];
    var n = num(s);
    return isNaN(n) ? 0 : n;
  }
  var BMOVES = {};
  function snum(v) {
    var m = String(v == null ? "" : v)
      .replace(/−/g, "-")
      .match(/[-+]?\s*[0-9]+/);
    return m ? parseInt(m[0].replace(/\s+/g, ""), 10) : NaN;
  }
  function sgn(n) {
    return isNaN(n) ? "-" : n > 0 ? "+" + n : String(n);
  }
  function statRaw(c) {
    c = c || {};
    return STATS.map(function (s) {
      return snum(c[s[0]]);
    });
  }
  function statVals(c) {
    return statRaw(c).map(function (n) {
      return isNaN(n) ? 0 : Math.max(0, Math.min(5, n + 2));
    });
  }
  function radar() {
    return "";
  }
  /* The Witcher GdR: le nove statistiche, scritte nella scheda su una riga
     ("Statistiche: INT 6, RIF 7, ...") e sempre in vista sotto il ritratto; le derivate
     (Punti Salute, Resistenza, Recupero, Grinta, Corsa, Balzo, Ingombro) si calcolano da sole,
     il Vigore viene dalla professione */
  var DOTI = [
    ["int", "INT", "Intelligenza", "capire, notare, studiare"],
    ["rif", "RIF", "Riflessi", "combattere, schivare, reagire"],
    ["des", "DES", "Destrezza", "tiro, equilibrio, precisione"],
    ["fis", "FIS", "Fisico", "forza e resistenza"],
    ["vel", "VEL", "Velocità", "correre e inseguire"],
    ["emp", "EMP", "Empatia", "persuadere, sedurre, capire"],
    ["man", "MAN", "Manualità", "costruire e riparare"],
    ["vol", "VOL", "Volontà", "coraggio e magia"],
    ["for", "FOR", "Fortuna", "punti da spendere sui tiri"],
  ];
  var DOTI_RE = /\b(INT|RIF|DES|FIS|VEL|EMP|MAN|VOL|FOR)\b\s*[:=]?\s*(-?[0-9]{1,2})/gi;
  function wzStats(c) {
    c = c || {};
    var o = {},
      m,
      s = String(c.stat || "");
    DOTI_RE.lastIndex = 0;
    while ((m = DOTI_RE.exec(s))) o[m[1].toLowerCase()] = parseInt(m[2], 10);
    return o;
  }
  function wzDerived(o, c) {
    if (o.fis == null || o.vol == null) return null;
    var b = Math.floor((o.fis + o.vol) / 2),
      corsa = o.vel != null ? o.vel * 3 : NaN,
      v = villageOf(c);
    return { ps: 5 * b, res: 5 * b, rec: b, gri: b, corsa: corsa, balzo: isNaN(corsa) ? NaN : Math.floor(corsa / 5), ing: o.fis * 10, vig: v ? v.vig || 0 : NaN };
  }
  window.WZ_STATS = wzStats;
  function statTiles(c, small) {
    c = c || {};
    var o = wzStats(c),
      keys = DOTI.filter(function (k) {
        return o[k[0]] != null;
      });
    if (!keys.length) return "";
    var dv = wzDerived(o, c),
      cells = "",
      ct = "";
    DOTI.forEach(function (k) {
      var n = o[k[0]];
      if (n == null) return;
      var w = (Math.max(0, Math.min(10, n)) / 10) * 100;
      cells += small
        ? '<span title="' + k[2] + " " + n + '"><b>' + n + "</b><i>" + k[1] + "</i></span>"
        : '<div class="wz-ab" style="--w:' + w.toFixed(0) + '%"><i>' + k[1] + "</i><span><b>" + k[2] + "</b><small>" + k[3] + "</small></span><strong>" + n + "</strong><em></em></div>";
    });
    if (dv) {
      var D = small
        ? [["PS", dv.ps, "Punti Salute"], ["RES", dv.res, "Resistenza"], ["VIG", dv.vig, "Vigore"]]
        : [["Punti Salute", dv.ps], ["Resistenza", dv.res], ["Recupero", dv.rec], ["Grinta", dv.gri], ["Corsa", dv.corsa], ["Balzo", dv.balzo], ["Ingombro", dv.ing], ["Vigore", dv.vig]];
      D.forEach(function (k) {
        if (k[1] == null || isNaN(k[1])) return;
        ct += small ? '<span title="' + k[2] + '"><b>' + k[1] + "</b>" + k[0] + "</span>" : "<div><b>" + k[1] + "</b><span>" + k[0] + "</span></div>";
      });
    }
    if (small) return '<div class="wz-st is-mini"><div class="wz-st-g">' + cells + "</div>" + (ct ? '<p class="wz-st-d">' + ct + "</p>" : "") + "</div>";
    return '<div class="wz-st is-big"><div class="wz-st-abil">' + cells + "</div>" + (ct ? '<div class="wz-st-der">' + ct + "</div>" : "") + "</div>";
  }
  window.INC_CORR = function () {
    return "";
  };
  window.INC_PROF = function () {
    return NaN;
  };
  function fatigue() {
    return "";
  }
  function conds() {
    return "";
  }
  function principles() {
    return null;
  }
  function balVal() {
    return NaN;
  }
  function balance() {
    return "";
  }
  function growth() {
    return "";
  }
  /* righe speciali in fondo ai post di gioco: per ora solo "Luogo:" */
  function postState(tbl) {
    if (!tbl) return null;
    var cell = tbl.querySelectorAll("td");
    cell = cell[cell.length - 1];
    if (!cell) return null;
    var st = {},
      lines = [],
      cur = [];
    Array.prototype.slice.call(cell.childNodes).forEach(function (n) {
      cur.push(n);
      if (n.nodeName === "BR") {
        lines.push(cur);
        cur = [];
      }
    });
    if (cur.length) lines.push(cur);
    lines.forEach(function (ns) {
      var t = ns
          .map(function (n) {
            return n.textContent || "";
          })
          .join("")
          .replace(/\s+/g, " ")
          .trim(),
        m = t.match(/^(luogo)\s*:\s*(.*)$/i);
      if (!m) return;
      st[fold(m[1])] = m[2].trim();
      ns.forEach(function (n) {
        if (n.parentNode) n.parentNode.removeChild(n);
      });
    });
    if (!Object.keys(st).length) return null;
    var last = cell.lastChild;
    while (last && (last.nodeName === "BR" || (last.nodeType === 3 && !last.textContent.trim()))) {
      var p = last.previousSibling;
      cell.removeChild(last);
      last = p;
    }
    return st;
  }
  function stateHtml() {
    return "";
  }
  function villageByText(s) {
    s = fold(s);
    for (var i = 0; i < VILL.length; i++) if (VILL[i].re.test(s)) return VILL[i];
    return null;
  }
  window.NR = {
    VILL: VILL,
    NUKE: NUKE,
    NONE: NONE,
    STATS: STATS,
    fold: fold,
    num: num,
    prof: prof,
    villageOf: villageOf,
    villageByText: villageByText,
    crest: crest,
    glyph: glyph,
    ago: ago,
    dateIt: dateIt,
    maxOf: maxOf,
    statVals: statVals,
    radar: radar,
    snum: snum,
    sgn: sgn,
    statRaw: statRaw,
    fatigue: fatigue,
    conds: conds,
    balance: balance,
    principles: principles,
    balVal: balVal,
    statTiles: statTiles,
    growth: growth,
    postState: postState,
    stateHtml: stateHtml,
    BMOVES: BMOVES,
  };
})();
/* ===== OLTRE LA FOSCHIA - REGISTRO DEI PERSONAGGI: un solo caricamento per tutti i personaggi ===== */
(function () {
  function run(W) {
    if (W.alRegDone) return;
    W.alRegDone = true;
    var C = W.C || {},
      d = document,
      esc = W.esc,
      AL = window.NR || {},
      AMP = W.AMP || "&";
    var TID = String(C.registryTopic || "");
    if (!TID || !window.fetch || !window.DOMParser) return;
    var KEY = "al-reg1",
      AKEY = "al-acct1",
      TTL = 18e5,
      MARK = "NRREG1:",
      SECS = (C.sheetSections || []).map(String);
    function one(s, r) {
      return (r || d).querySelector(s);
    }
    function all(s, r) {
      return [].slice.call((r || d).querySelectorAll(s));
    }
    function tx(e) {
      return e
        ? String(e.textContent || "")
            .replace(/\s+/g, " ")
            .trim()
        : "";
    }
    function el(t, c, h) {
      var e = d.createElement(t);
      if (c) e.className = c;
      if (h != null) e.innerHTML = h;
      return e;
    }
    function P(v) {
      return Promise.resolve(v);
    }
    function param(h, k) {
      var m = String(h || "").match(new RegExp("[?&;]" + k + "=([0-9]+)"));
      return m ? m[1] : "";
    }
    function parseDoc(doc) {
      var p = one(".topic li.post table.color", doc) || one("li.post .color", doc);
      if (!p) return null;
      var s = p.textContent || "",
        i = s.indexOf(MARK);
      if (i < 0) return null;
      var a = s.indexOf("{", i),
        b = s.lastIndexOf("}");
      if (a < 0 || b < a) return null;
      try {
        var o = JSON.parse(s.slice(a, b + 1));
        return o && o.list ? o : null;
      } catch (e) {
        return null;
      }
    }
    var BID = d.body.id,
      here = BID === "topic" && param(location.search, "t") === TID;
    /* ----- lettura del registro (una pagina, tenuta per 30 minuti) ----- */
    var pending = null;
    function load(force) {
      if (here) {
        var r0 = parseDoc(d);
        W.store(KEY, { t: Date.now(), r: r0 });
        return P(r0);
      }
      var hit = W.store(KEY);
      if (!force && hit && hit.t > Date.now() - TTL) return P(hit.r || null);
      if (pending) return pending;
      pending = fetch("/?t=" + TID, { credentials: "same-origin" })
        .then(W.decodePage)
        .then(function (html) {
          var r = parseDoc(new DOMParser().parseFromString(html, "text/html"));
          W.store(KEY, { t: Date.now(), r: r });
          return r;
        })
        .catch(function () {
          return null;
        })
        .then(function (r) {
          pending = null;
          return r;
        });
      return pending;
    }
    function usable(r) {
      return r && r.t && r.list;
    }
    /* Aprendo Schedario o Approvate il registro si rilegge subito (al massimo ogni 2 minuti). */
    (function () {
      var f = param(location.search, "f");
      if (!f)
        all(".nav a").forEach(function (a) {
          var x = param(a.getAttribute("href"), "f");
          if (x) f = x;
        });
      if (!here && f && SECS.indexOf(f) > -1) {
        var hit = W.store(KEY);
        if (hit && hit.t < Date.now() - 12e4) W.store(KEY, { t: 0, r: null });
      }
    })();
    /* ----- dati dell'account (nome, avatar, gruppo) dall'API, a gruppi ----- */
    var AQ = {},
      timer = null;
    function acct(mid) {
      mid = String(mid);
      var c = W.store(AKEY) || {},
        u = c[mid];
      if (u && u.t > Date.now() - TTL) return P(u);
      if (AQ[mid]) return AQ[mid].p;
      var res,
        p = new Promise(function (r) {
          res = r;
        });
      AQ[mid] = { p: p, r: res };
      if (!timer) timer = setTimeout(flush, 0);
      return p;
    }
    function flush() {
      timer = null;
      var q = AQ,
        ids = Object.keys(q);
      AQ = {};
      P(W.apiUsers(ids))
        .then(function (us) {
          var c = W.store(AKEY) || {},
            by = {};
          (us || []).forEach(function (u) {
            by[String(u.id)] = u;
          });
          ids.forEach(function (id) {
            var u = by[id] || {},
              o = { t: Date.now(), n: u.nickname || "", a: u.avatar || "", g: tcGroup(u, ""), m: u.messages || "" };
            c[id] = o;
            q[id].r(o);
          });
          var ks = Object.keys(c);
          if (ks.length > 300)
            ks.sort(function (a, b) {
              return c[a].t - c[b].t;
            })
              .slice(0, ks.length - 300)
              .forEach(function (k) {
                delete c[k];
              });
          W.store(AKEY, c);
        })
        .catch(function () {
          ids.forEach(function (id) {
            q[id].r({ n: "", a: "", g: "" });
          });
        });
    }
    /* ----- da qui in poi tutto il sito legge i personaggi dal registro ----- */
    var oldChar = W.getChar,
      oldIdx = W.sheetIndex;
    W.registry = load;
    W.sheetIndex = function () {
      return load().then(function (r) {
        if (!usable(r)) return oldIdx();
        var m = {};
        r.list.forEach(function (x) {
          if (x.s) m[String(x.m)] = x.s;
        });
        return m;
      });
    };
    W.getChar = function (mid) {
      mid = String(mid);
      return load().then(function (r) {
        if (!usable(r)) return oldChar(mid);
        var e = null;
        r.list.forEach(function (x) {
          if (String(x.m) === mid) e = x;
        });
        return acct(mid).then(function (u) {
          var c = {};
          if (e && e.s && e.s.ok && e.c)
            Object.keys(e.c).forEach(function (k) {
              c[k] = e.c[k];
            });
          c.mid = mid;
          c.nick = u.n || c.player || "";
          c.ava = u.a || "";
          c.gruppo = u.g || "";
          c.msg = u.m || "";
          if (e && e.s) c.sheet = e.s;
          return c;
        });
      });
    };
    /* ----- pagina del registro ----- */
    function isStaff() {
      var b = d.body.className;
      return /(^| )admin( |$)/.test(b) || /(^| )g1( |$)/.test(b);
    }
    function villageOf(c) {
      return AL.villageOf ? AL.villageOf(c) : null;
    }
    function page() {
      if (!here) return;
      var tp = one(".topic"),
        first = one("li.post", tp);
      if (!tp || !first) return;
      var r = parseDoc(d) || { v: 1, t: 0, list: [] };
      first.classList.add("al-reg-raw");
      var box = el("section", "al-reg");
      var list = one("ol.List", tp);
      (list && list.parentNode ? list.parentNode : tp).insertBefore(box, list || tp.firstChild);
      render(box, r);
      if (isStaff()) staffBox(box, r);
    }
    function render(box, r) {
      var ok = (r.list || []).filter(function (x) {
          return x.s && x.s.ok && x.c && x.c.nome;
        }),
        vills = {},
        none = 0;
      ok.forEach(function (x) {
        var v = villageOf(x.c);
        if (v) vills[v.k] = (vills[v.k] || 0) + 1;
        else none++;
      });
      var chips = (AL.VILL || [])
        .filter(function (v) {
          return vills[v.k];
        })
        .map(function (v) {
          return (
            '<button type="button" class="al-reg-chip" data-v="' + esc(v.k) + '" style="--vc:' + v.c + '"><b>' + vills[v.k] + "</b>" + esc(v.name) + "</button>"
          );
        })
        .join("");
      if (none) chips += '<button type="button" class="al-reg-chip" data-v="-"><b>' + none + "</b>Senza casa</button>";
      box.innerHTML =
        '<header class="al-reg-head"><span class="al-kick">Lo Schedario</span><h2>Registro dei personaggi</h2><p>' +
        (ok.length
          ? "<b>" + ok.length + "</b> " + (ok.length === 1 ? "personaggio approvato" : "personaggi approvati")
          : "Ancora nessun personaggio nel registro.") +
        (r.t ? " · aggiornato " + esc(AL.ago ? AL.ago(r.t) : "") : "") +
        "</p></header>" +
        (ok.length
          ? '<div class="al-reg-tools"><input type="search" class="al-reg-q" placeholder="Cerca per nome, casa o giocatore" aria-label="Cerca nel registro"><div class="al-reg-chips"><button type="button" class="al-reg-chip is-on" data-v="">Tutti</button>' +
            chips +
            "</div></div>"
          : "") +
        '<div class="al-reg-grid"></div><div class="al-reg-staff"></div>';
      var grid = one(".al-reg-grid", box);
      ok.sort(function (a, b) {
        return (b.s.fame ? 1 : 0) - (a.s.fame ? 1 : 0) || String(a.c.nome).localeCompare(String(b.c.nome));
      });
      ok.forEach(function (x) {
        var c = x.c,
          v = villageOf(c),
          card = el("a", "al-reg-card" + (x.s.fame ? " is-fame" : ""));
        card.href = x.s.href;
        card.setAttribute("data-v", v ? v.k : "-");
        card.setAttribute("data-q", String([c.nome, c.casata, c.ruolo, c.villaggio, c.player].join(" ")).toLowerCase());
        if (v) card.style.setProperty("--vc", v.c);
        card.innerHTML =
          '<span class="al-reg-pic">' +
          (c.ritratto ? '<img src="' + esc(c.ritratto) + '" alt="" loading="lazy">' : "<i>" + esc(String(c.nome).charAt(0)) + "</i>") +
          (x.s.fame ? '<em title="Importante">★</em>' : "") +
          '</span><span class="al-reg-id"><b>' +
          esc(c.nome) +
          "</b><small>" +
          esc([c.ruolo, v ? v.name : c.villaggio].filter(Boolean).join(" · ")) +
          "</small>" +
          (c.casata ? "<span>Casata " + esc(c.casata) + "</span>" : "") +
          '<span class="al-reg-pl" data-mid="' +
          esc(x.m) +
          '">Interpretato da …</span></span>';
        grid.appendChild(card);
        acct(x.m).then(function (u) {
          var s = one(".al-reg-pl", card);
          if (s) s.textContent = "Interpretato da " + (u.n || c.player || "?");
        });
      });
      var q = one(".al-reg-q", box),
        cur = "";
      function filt() {
        var t = q ? q.value.trim().toLowerCase() : "";
        all(".al-reg-card", grid).forEach(function (cd) {
          var okV = !cur || cd.getAttribute("data-v") === cur,
            okQ = !t || cd.getAttribute("data-q").indexOf(t) > -1;
          cd.hidden = !(okV && okQ);
        });
      }
      if (q) q.addEventListener("input", filt);
      all(".al-reg-chip", box).forEach(function (b) {
        b.addEventListener("click", function () {
          cur = b.getAttribute("data-v");
          all(".al-reg-chip", box).forEach(function (x) {
            x.classList.toggle("is-on", x === b);
          });
          filt();
        });
      });
    }
    /* ----- strumenti dello staff: controllo e aggiornamento ----- */
    function grab(fid, ok) {
      var out = [];
      function pg(st) {
        return fetch("/?f=" + fid + (st ? AMP + "st=" + st : ""), { credentials: "same-origin" })
          .then(W.decodePage)
          .then(function (html) {
            var doc = new DOMParser().parseFromString(html, "text/html"),
              next = 0;
            all(".forum .big_list > li", doc).forEach(function (li) {
              var m = (li.className.match(/\bm(\d+)\b/) || [])[1],
                t = (li.className.match(/\bt(\d+)\b/) || [])[1],
                a = one(".web a", li);
              if (!m || !a || t === TID || li.classList.contains("annuncio")) return;
              if (/modello|regolamento|leggere|istruzioni|registro/i.test(tx(a))) return;
              out.push({ mid: m, href: a.getAttribute("href"), title: tx(a), ok: ok, fame: li.classList.contains("importante"), n: out.length });
            });
            all('a[href*="st="]', doc).forEach(function (a) {
              var h = a.getAttribute("href") || "";
              if (param(h, "f") !== fid) return;
              var s = +param(h, "st");
              if (s > st && (!next || s < next)) next = s;
            });
            return next ? pg(next) : out;
          });
      }
      return pg(0);
    }
    function lists() {
      return Promise.all(
        SECS.map(function (f, i) {
          return grab(f, i === 0);
        }),
      ).then(function (ls) {
        var map = {},
          order = [];
        ls.forEach(function (l) {
          l.forEach(function (x) {
            if (!map[x.mid]) {
              map[x.mid] = x;
              order.push(x.mid);
            }
          });
        });
        return order.map(function (m) {
          return map[m];
        });
      });
    }
    function staffBox(box, r) {
      var sb = one(".al-reg-staff", box);
      sb.innerHTML =
        '<div class="al-reg-adm"><div><b>Strumenti dello staff</b><p class="al-reg-msg">Controllo le schede…</p></div><button type="button" class="al-reg-go">Aggiorna registro</button></div>';
      var msg = one(".al-reg-msg", sb),
        go = one(".al-reg-go", sb);
      lists()
        .then(function (L) {
          var have = {},
            now = {};
          (r.list || []).forEach(function (x) {
            have[x.m] = x.s && x.s.ok ? "ok" : "wait";
          });
          L.forEach(function (x) {
            now[x.mid] = x.ok ? "ok" : "wait";
          });
          var add = 0,
            gone = 0,
            moved = 0;
          Object.keys(now).forEach(function (m) {
            if (!have[m]) add++;
            else if (have[m] !== now[m]) moved++;
          });
          Object.keys(have).forEach(function (m) {
            if (!now[m]) gone++;
          });
          var diff = add + gone + moved;
          msg.textContent = !r.t
            ? "Il registro è vuoto: premi il tasto per crearlo."
            : diff
              ? "Da aggiornare: " +
                [add ? add + " nuove" : "", moved ? moved + " approvate o spostate" : "", gone ? gone + " tolte" : ""].filter(Boolean).join(", ") +
                ". Le modifiche dentro le schede non si vedono da qui: aggiorna anche dopo averle cambiate."
              : "Nessuna scheda nuova o tolta. Se hai modificato una scheda, aggiorna comunque.";
          if (diff || !r.t) go.classList.add("is-hot");
        })
        .catch(function () {
          msg.textContent = "Non riesco a controllare le schede adesso.";
        });
      go.addEventListener("click", function () {
        if (go.disabled) return;
        go.disabled = true;
        msg.textContent = "Raccolgo le schede…";
        update(function (i, n) {
          msg.textContent = "Leggo le schede: " + i + " di " + n + "…";
        })
          .then(function (n) {
            msg.textContent = "Registro aggiornato: " + n + " personaggi. Ricarico…";
            W.store(KEY, { t: 0, r: null });
            setTimeout(function () {
              location.reload();
            }, 900);
          })
          .catch(function (e) {
            go.disabled = false;
            msg.textContent = "Aggiornamento non riuscito: " + (e && e.message ? e.message : "errore") + ".";
          });
      });
    }
    function update(progress) {
      return lists()
        .then(function (L) {
          var i = 0,
            out = [];
          function step() {
            if (i >= L.length) return P(out);
            var x = L[i++];
            progress(i, L.length);
            var e = { m: x.mid, s: { mid: x.mid, href: x.href, title: x.title, ok: x.ok, fame: x.fame, n: x.n } };
            if (!x.ok) {
              out.push(e);
              return step();
            }
            return fetch(x.href, { credentials: "same-origin" })
              .then(W.decodePage)
              .then(function (html) {
                var c = W.readSheetDoc ? W.readSheetDoc(new DOMParser().parseFromString(html, "text/html")) : null;
                if (c) {
                  delete c.galleria;
                  e.c = c;
                }
                out.push(e);
              })
              .catch(function () {
                out.push(e);
              })
              .then(function () {
                return new Promise(function (res) {
                  setTimeout(res, 250);
                });
              })
              .then(step);
          }
          return step();
        })
        .then(function (list) {
          return write({ v: 1, t: Date.now(), list: list }).then(function () {
            return list.filter(function (x) {
              return x.s.ok;
            }).length;
          });
        });
    }
    function ascii(s) {
      return s.replace(/[\u007f-￿\[\]<>&\/]/g, function (ch) {
        return "\\u" + ("000" + ch.charCodeAt(0).toString(16)).slice(-4);
      });
    }
    function write(data) {
      var ed = null;
      all("li.post", one(".topic"))
        .slice(0, 1)
        .forEach(function (li) {
          all("a", li).forEach(function (a) {
            if (/CODE=08/.test(a.getAttribute("href") || "")) ed = a.getAttribute("href");
          });
        });
      if (!ed) return Promise.reject(new Error("manca il tasto Modifica"));
      var json = JSON.stringify(data).replace(/"(?:[^"\\]|\\.)*"/g, function (x) {
        return ascii(x);
      });
      var body =
        "Elenco dei personaggi approvati, aggiornato dallo staff con il tasto Aggiorna registro. Non modificare questo messaggio a mano.\n[code]" +
        MARK +
        json +
        "[/code]";
      return fetch(ed, { credentials: "same-origin" })
        .then(W.decodePage)
        .then(function (html) {
          var doc = new DOMParser().parseFromString(html, "text/html"),
            ta = one("textarea[name=Post]", doc),
            f = ta && ta.form;
          if (!f) throw new Error("modulo di modifica non trovato");
          var ps = new FormData();
          [].forEach.call(f.elements, function (e) {
            if (!e.name || e.disabled) return;
            var t = (e.type || "").toLowerCase();
            if (t === "file" || t === "button" || t === "reset" || t === "image") return;
            if (t === "submit") {
              if (/submit/i.test(e.name)) ps.append(e.name, e.value);
              return;
            }
            if ((t === "checkbox" || t === "radio") && !e.checked) return;
            ps.append(e.name, e.name === "Post" ? body : e.value);
          });
          var act = new URL(f.getAttribute("action") || location.pathname, location.href);
          if (act.origin !== location.origin) throw new Error("indirizzo del modulo inatteso");
          return fetch(act.href, { method: "POST", credentials: "same-origin", body: ps });
        })
        .then(function (res) {
          if (!res.ok) throw new Error("il forum ha risposto " + res.status);
          return fetch("/?t=" + TID, { credentials: "same-origin" });
        })
        .then(W.decodePage)
        .then(function (html) {
          var r = parseDoc(new DOMParser().parseFromString(html, "text/html"));
          if (!r || r.t !== data.t) throw new Error("il messaggio non risulta aggiornato");
          return r;
        });
    }
    function boot() {
      setTimeout(function () {
        W.safe(page);
      }, 0);
    }
    (W.after = W.after || []).push(boot);
  }
  if (window.WG && window.WG.ready) run(window.WG);
  else (window.WG_PLUGINS = window.WG_PLUGINS || []).push(run);
})();
(function () {
  function brand() {
    var bar = document.querySelector(".wg-topbar");
    if (!bar || bar.querySelector(".al-brand")) return;
    var a = document.createElement("a");
    a.className = "al-brand";
    a.href = "/";
    a.innerHTML =
      '<span class="al-brand-plate al-mark" aria-hidden="true"></span><span class="al-brand-name"><span class="wz-wm">Lilac <em>&amp;</em> Gooseberries</span><small>Cintra \u00b7 <span data-wz-ic="y">anno 1326</span></small></span>';
    bar.insertBefore(a, bar.firstChild);
    var t = document.querySelector(".wg-theme-btn"),
      right = bar.querySelector("ul.right");
    if (t && right && !right.querySelector(".al-theme")) {
      var li = document.createElement("li");
      li.className = "al-theme";
      var b = document.createElement("button");
      b.type = "button";
      b.title = "Tema chiaro / scuro";
      b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
      b.addEventListener("click", function () {
        t.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      });
      li.appendChild(b);
      right.appendChild(li);
    }
  }
  function go() {
    brand();
    setTimeout(brand, 400);
    setTimeout(brand, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go);
  else go();
})();
(function () {
  function run(W) {
    if (W.al3Done) return;
    W.al3Done = true;
    var C = W.C || {},
      d = document,
      esc = W.esc,
      AMP = W.AMP || "&";
    var BID = d.body.id;
    function one(s, r) {
      return (r || d).querySelector(s);
    }
    function all(s, r) {
      return [].slice.call((r || d).querySelectorAll(s));
    }
    function tx(e) {
      return e
        ? String(e.textContent || "")
            .replace(/\s+/g, " ")
            .trim()
        : "";
    }
    function el(tag, cls, html) {
      var e = d.createElement(tag);
      if (cls) e.className = cls;
      if (html != null) e.innerHTML = html;
      return e;
    }
    function P(v) {
      return Promise.resolve(v);
    }
    var AL = window.NR,
      VILL = AL.VILL,
      NUKE = AL.NUKE,
      NONE = AL.NONE,
      STATS = AL.STATS,
      fold = AL.fold,
      num = AL.num,
      prof = AL.prof,
      villageOf = AL.villageOf,
      crest = AL.crest,
      ago = AL.ago,
      dateIt = AL.dateIt,
      maxOf = AL.maxOf,
      statVals = AL.statVals,
      radar = AL.radar,
      snum = AL.snum,
      sgn = AL.sgn;
    function sec(fid) {
      return "/?f=" + fid;
    }
    var IC = {
      clan: '<path d="M12 21v-6"/><path d="M5 9a7 7 0 0 1 14 0c0 3-3 6-7 6s-7-3-7-6z"/><path d="M12 15V5"/>',
      rank: '<rect x="3" y="8" width="18" height="8" rx="2"/><path d="M8 12h8"/><path d="M3 12H1M23 12h-2"/>',
      pin: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
      gate: '<path d="M3 6h18M5 10h14M7 6v15M17 6v15"/>',
      pulse: '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
      chakra: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>',
      stamina: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
      scroll: '<path d="M7 4h10a3 3 0 0 1 0 6H7"/><path d="M7 4a3 3 0 0 0 0 6v8a2 2 0 0 0 2 2h9"/><path d="M11 14h5"/>',
      eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
      heart: '<path d="M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>',
      grid: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>',
      spark: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M6 18l3-3M15 9l3-3"/>',
      dna: '<path d="M7 3c0 7 10 7 10 14M17 3c0 7-10 7-10 14M8 7h8M8 13h8M7 21h0M17 21h0"/>',
      user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
      mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
      edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
      posts: '<path d="M4 5h16v11H9l-5 4z"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
      prev: '<path d="M15 18l-6-6 6-6"/>',
      next: '<path d="M9 6l6 6-6 6"/>',
      similar: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
      print: '<path d="M6 9V3h12v6"/><path d="M6 18H4v-7h16v7h-2"/><path d="M8 14h8v7H8z"/>',
      bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
      quote: '<path d="M6 7h4v4c0 3-2 5-4 6M14 7h4v4c0 3-2 5-4 6"/>',
      text: '<path d="M4 7V5h16v2M12 5v14M9 19h6"/>',
      trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
      dot: '<circle cx="12" cy="12" r="2"/>',
      shield: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
      fire: '<path d="M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 5"/>',
      wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
      water: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/><path d="M9 14a3 3 0 0 0 3 3"/>',
      bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
      earth: '<path d="M2 20l7-12 4 6 3-4 6 10z"/>',
      yin: '<circle cx="12" cy="12" r="9"/><path d="M12 3a4.5 4.5 0 0 1 0 9 4.5 4.5 0 0 0 0 9"/>',
      book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-4a2 2 0 0 0-2 2"/><path d="M20 4v14h-6"/>',
    };
    function ico(n, cls) {
      return '<svg class="al3-i' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || IC.dot) + "</svg>";
    }
    var ELEM = [
      [/fuoco|katon/, "fire", "#E8743B"],
      [/vento|futon|fuuton/, "wind", "#8FCB9B"],
      [/acqua|suiton/, "water", "#6FA8D9"],
      [/fulmine|raiton/, "bolt", "#C9B8FF"],
      [/terra|doton/, "earth", "#C29A6B"],
      [/yin|yang|in-yo|onmyo/, "yin", "#E8D48A"],
    ];
    function parts(v) {
      return String(v || "")
        .split(/[,;\/]+/)
        .map(function (x) {
          return x.trim();
        })
        .filter(Boolean);
    }
    function none(v) {
      return !v || /^(nessun[oa]?|-+|no|n\/a)(?![\s\S])/i.test(String(v).trim());
    }
    function chips(v, kind) {
      if (none(v)) return '<span class="al3-tag al3-tag-none">Nessuno</span>';
      return parts(v)
        .map(function (x) {
          var f = fold(x);
          for (var i = 0; i < ELEM.length; i++)
            if (ELEM[i][0].test(f)) return '<span class="al3-el" style="--ec:' + ELEM[i][2] + '">' + ico(ELEM[i][1]) + esc(x) + "</span>";
          return '<span class="al3-tag">' + ico(kind) + esc(x) + "</span>";
        })
        .join("");
    }
    function tabs(box) {
      var btns = all(".al3-tab", box),
        panes = all(".al3-pane", box);
      btns.forEach(function (b, i) {
        b.addEventListener("click", function () {
          btns.forEach(function (x, j) {
            x.setAttribute("aria-selected", String(i === j));
          });
          panes.forEach(function (p, j) {
            p.hidden = i !== j;
          });
        });
      });
    }
    function paras(lines) {
      var out = [],
        cur = [];
      (lines || []).forEach(function (l) {
        if (l) cur.push(esc(l));
        else if (cur.length) {
          out.push(cur.join(" "));
          cur = [];
        }
      });
      if (cur.length) out.push(cur.join(" "));
      return out
        .map(function (p) {
          return "<p>" + p + "</p>";
        })
        .join("");
    }
    var LAST = {};
    function pools(c, st) {
      var h = AL.stateHtml(c, st, true);
      return h ? '<div class="al3-pools av-pools">' + h + "</div>" : "";
    }
    function cardHtml(c, mid, game, st) {
      c = c || {};
      var sh = c.sheet,
        staff = /amministrat|moderat|staff/i.test(c.gruppo || "");
      var who =
        '<a class="al-pc-acc" href="' +
        esc(prof(mid)) +
        '">' +
        (c.ava ? '<img src="' + esc(c.ava) + '" alt="">' : "") +
        "<span>Interpretato da <b>" +
        esc(c.nick || "") +
        "</b></span>" +
        (staff ? "<em>" + esc(c.gruppo) + "</em>" : "") +
        "</a>";
      if (!c.nome || !sh)
        return (
          '<div class="al-pc-pic al-pc-nopic">' +
          crest(NONE, "al-crest-big") +
          '</div><div class="al-pc-name"><span>Senza scheda</span><small>Personaggio non ancora creato</small></div>' +
          who
        );
      var v = villageOf(c) || NONE;
      return (
        '<div class="al-pc-pic">' +
        (c.ritratto ? '<img src="' + esc(c.ritratto) + '" alt="" loading="lazy">' : '<span class="al-me-ph">' + esc(c.nome.charAt(0)) + "</span>") +
        (v.name ? crest(v) : "") +
        "</div>" +
        '<div class="al-pc-name"><a href="' +
        esc(sh.href) +
        '">' +
        esc(c.nome) +
        "</a><small>" +
        esc(olfSub(c, v)) +
        "</small></div>" +
        olfChips(c) +
        AL.statTiles(c, true) +
        (game ? '<div class="al-pc-bars">' + AL.stateHtml(c, st, true) + "</div>" : "") +
        who
      );
    }
    function card(li, mid, game) {
      var td = one("tr.center > td.left", li);
      if (!td || one(".al-pc", td)) return;
      td.classList.add("al-has-pc");
      var shell = el("div", "al-pc is-loading");
      td.insertBefore(shell, td.firstChild);
      var st = li._avst || null;
      P(window.OLF_PG ? window.OLF_PG.charFor(li, mid, game) : W.getChar(mid))
        .then(function (c) {
          var v = villageOf(c) || NONE;
          shell.innerHTML = cardHtml(c, mid, game, st);
          if (game && c && c.nome) ribMood(li, c);
          shell.classList.remove("is-loading");
          shell.style.setProperty("--vc", v.c);
          li.style.setProperty("--vc", v.c);
        })
        .catch(function () {
          shell.classList.remove("is-loading");
        });
    }
    function narr(tbl) {
      var cells = tbl.querySelectorAll("td"),
        cell = cells[cells.length - 1];
      if (!cell || cell.classList.contains("av-narr")) return;
      cell.classList.add("av-narr");
      var tw = d.createTreeWalker(cell, 4, null),
        nodes = [],
        n;
      while ((n = tw.nextNode())) nodes.push(n);
      nodes.forEach(function (t) {
        var p = t.parentNode;
        if (!p || (p.closest && p.closest("a,code,pre,.quote_top,.quote,.code,blockquote,.av-say"))) return;
        var s = t.nodeValue,
          re = /(«[^»]{1,800}»|“[^”]{1,800}”|"[^"\n]{1,800}")/g;
        if (!re.test(s)) return;
        re.lastIndex = 0;
        var fr = d.createDocumentFragment(),
          last = 0,
          m;
        while ((m = re.exec(s))) {
          if (m.index > last) fr.appendChild(d.createTextNode(s.slice(last, m.index)));
          var sp = d.createElement("span");
          sp.className = "av-say";
          sp.textContent = m[0];
          fr.appendChild(sp);
          last = re.lastIndex;
        }
        if (last < s.length) fr.appendChild(d.createTextNode(s.slice(last)));
        p.replaceChild(fr, t);
      });
      var f = cell.firstChild;
      while (f && f.nodeType === 3 && !f.nodeValue.trim()) {
        var nx = f.nextSibling;
        cell.removeChild(f);
        f = nx;
      }
    }
    function editMark(li) {
      var bar = one(".al3-pbar-r", li);
      if (!bar || one(".al3-edited", bar)) return;
      var sp = one("tr.center > td.right span.edit", li),
        info = "";
      if (sp) {
        info = tx(sp).replace(/^modificato da\s*/i, "");
        var p = sp.previousSibling;
        while (p && (p.nodeName === "BR" || (p.nodeType === 3 && !p.nodeValue.trim()))) {
          var pr = p.previousSibling;
          p.parentNode.removeChild(p);
          p = pr;
        }
        sp.parentNode.removeChild(sp);
      }
      var m = info.match(/^(.*?)\s+-\s+(.+)$/),
        who = m ? m[1] : info,
        when = m ? m[2] : "";
      var b = el("span", "al3-edited" + (sp ? " is-on" : ""));
      b.setAttribute("tabindex", "0");
      b.setAttribute("data-av-tip", sp ? "Modificato|" + [who ? "da " + who : "", when].filter(Boolean).join(" · ") : "Mai modificato");
      b.setAttribute("aria-label", sp ? "Modificato da " + info : "Mai modificato");
      b.innerHTML = ico("edited");
      var pc = one(".al3-pcount", bar);
      bar.insertBefore(b, pc ? pc.nextSibling : bar.firstChild);
    }
    function ribBottom(li, n, place) {
      var td = one("tr.center > td.right", li),
        tbl = td && one("table.color", td);
      if (!tbl || one(".av-rib-b", td)) return;
      var r = el("div", "av-rib av-rib-b");
      r.innerHTML =
        '<span class="av-rib-n"><small>N°</small>' + n + "</span><i></i>" + (place ? '<span class="av-rib-p">' + ico("pin") + esc(place) + "</span>" : "");
      tbl.parentNode.insertBefore(r, tbl.nextSibling);
    }
    function ribMood(li, c) {
      var td = one("tr.center > td.right", li),
        tbl = td && one("table.color", td);
      if (!tbl || one(".av-rib-m", td)) return;
      var us = String((c && c.galleria) || "").match(/https?:\/\/[^\s,;]+/g) || [];
      if (!us.length) return;
      var r = el("div", "av-rib av-rib-m");
      r.innerHTML = us
        .slice(0, 5)
        .map(function (u) {
          return '<span><img src="' + esc(u) + '" alt="" loading="lazy"></span>';
        })
        .join("");
      tbl.parentNode.insertBefore(r, tbl);
    }
    var ACQ = [];
    function acct(li, mid) {
      var td = one("tr.center > td.left", li);
      if (!td || one(".al3-ac", td)) return;
      var nk = one(".nick a", li),
        nick = nk ? tx(nk) : "",
        g = tx(one(".u_group dd", td)),
        ps = tx(one(".u_posts dd", td));
      if (!g || /^(utente|member)/i.test(g)) g = "Nuovo arrivato";
      td.classList.add("al-has-pc", "al3-has-ac");
      var b = el("div", "al3-ac");
      b.innerHTML =
        '<a class="al3-ac-pic" href="' +
        esc(prof(mid)) +
        '"><span>' +
        esc(nick.charAt(0)) +
        '</span></a><div class="al3-ac-id"><a class="al3-ac-nick" href="' +
        esc(prof(mid)) +
        '">' +
        esc(nick) +
        '</a><span class="al3-ac-grp' +
        (/staff|amministr|moderat/i.test(g) ? " is-staff" : "") +
        '">' +
        esc(g) +
        '</span></div><div class="al3-ac-facts"><div><b>' +
        esc(ps || "0") +
        "</b><span>Messaggi</span></div></div>";
      td.insertBefore(b, td.firstChild);
      ACQ.push([mid, b]);
    }
    function acctMeta() {
      var ids = [];
      ACQ.forEach(function (x) {
        if (ids.indexOf(x[0]) < 0) ids.push(x[0]);
      });
      if (!ids.length) return;
      P(W.apiUsers(ids))
        .then(function (us) {
          var by = {};
          (us || []).forEach(function (u) {
            by[String(u.id)] = u;
          });
          ACQ.forEach(function (x) {
            var u = by[String(x[0])],
              p = one(".al3-ac-pic", x[1]);
            if (u && u.avatar && p) p.innerHTML = '<img src="' + esc(u.avatar) + '" alt="" loading="lazy">';
          });
        })
        .catch(function () {});
    }
    function metaBar(li) {
      var pm = one(".wg-pmeta", li);
      if (!pm || one(".al3-pbar", li)) return;
      var bar = el("div", "al3-pbar"),
        right = el("div", "al3-pbar-r");
      var lt = one(".lt", pm),
        rt = one(".mini_buttons.rt", pm),
        pts = one(".mini_buttons.points", pm);
      if (lt) {
        lt.classList.add("al3-pbar-l");
        bar.appendChild(lt);
      }
      if (pts) right.appendChild(pts);
      if (rt)
        all("a", rt).forEach(function (a) {
          var label = tx(a),
            t = fold(label),
            k = /caratter/.test(t)
              ? "text"
              : /modific|edit/.test(t)
                ? "edit"
                : /cita|quot/.test(t)
                  ? "quote"
                  : /elimin|cancell|delet/.test(t)
                    ? "trash"
                    : "dot";
          if (k === "text") {
            a.classList.add("al3-pcount");
            right.appendChild(a);
            return;
          }
          a.classList.add("al3-pbtn");
          a.setAttribute("title", label);
          a.setAttribute("aria-label", label);
          a.insertAdjacentHTML("afterbegin", ico(k));
          right.appendChild(a);
        });
      bar.appendChild(right);
      var tb = one(":scope > table", li);
      li.insertBefore(bar, tb || li.firstChild);
      pm.parentNode.removeChild(pm);
    }
    function tools(tp) {
      all(".navsub a.wg-btn").forEach(function (a) {
        var s = one("span", a);
        if (s) {
          a.setAttribute("title", tx(s));
          a.setAttribute("aria-label", tx(s));
        }
        a.classList.add("al3-icob");
      });
      var bar = one(".title.top", tp),
        ns = one(".navsub.top", tp);
      if (!bar || !ns || one(".al3-tools", ns)) return;
      var L = all(".left a.wg-tlink", bar),
        R = all(".right a.wg-tlink", bar),
        lb = el("div", "al3-tools al3-tools-l"),
        cb = el("div", "al3-tools al3-tools-c");
      function btn(a, k, t) {
        a.className = "al3-tbtn";
        a.setAttribute("title", t);
        a.setAttribute("aria-label", t);
        a.innerHTML = ico(k);
        return a;
      }
      if (L[0]) lb.appendChild(btn(L[0], "prev", "Discussione precedente"));
      if (L[1]) lb.appendChild(btn(L[1], "next", "Discussione successiva"));
      R.forEach(function (a) {
        if (!a.classList.contains("track")) return;
        var t = tx(a) || "Segui la discussione";
        btn(a, "bell", t).classList.add("al3-follow");
        a.insertAdjacentHTML("beforeend", "<span>" + esc(t) + "</span>");
        cb.appendChild(a);
      });
      ns.insertBefore(cb, ns.firstChild);
      ns.insertBefore(lb, ns.firstChild);
      var mb = one(".skin_tbl > table.mback", tp);
      if (mb && ns.parentNode) {
        mb.classList.add("av-thead");
        ns.parentNode.insertBefore(mb, ns);
      }
      bar.classList.add("al3-hide");
      ns.classList.add("al3-ns");
    }
    function quick(game) {
      var f = d.getElementById("newReply");
      if (!f || f.classList.contains("al3-qr")) return;
      f.classList.add("al3-qr");
      var me = W.myId && W.myId(),
        t = one(".mtitle", f);
      if (!me || !t) return;
      if (!game) {
        var ua = one("a.user" + me),
          ui = ua && one(".avatar img", ua),
          un = ua ? tx(one(".nick", ua)) : "";
        if (un)
          t.insertAdjacentHTML(
            "beforeend",
            '<span class="al3-qr-as">' +
              (ui ? '<img src="' + esc(ui.getAttribute("src")) + '" alt="">' : "") +
              "<span>Scrivi come <b>" +
              esc(un) +
              "</b></span></span>",
          );
        return;
      }
      P(W.getChar(me))
        .then(function (c) {
          if (!c || !c.nome) return;
          t.insertAdjacentHTML(
            "beforeend",
            '<span class="al3-qr-as">' +
              (c.ritratto ? '<img src="' + esc(c.ritratto) + '" alt="">' : "") +
              "<span>Scrivi come <b>" +
              esc(c.nome) +
              "</b></span></span>",
          );
        })
        .catch(function () {});
    }
    function summary(tp, posts) {
      var mids = [],
        count = {},
        SAMPLE = {};
      posts.forEach(function (li) {
        var m = li.className.match(/box_m([0-9]+)/);
        if (!m) return;
        if (window.OLF_PG) window.OLF_PG.scrub(li);
        var k = m[1] + ":" + (li.getAttribute("data-pg") || "");
        if (!count[k]) {
          count[k] = 0;
          mids.push(k);
          SAMPLE[k] = li;
        }
        count[k]++;
      });
      if (!mids.length) return;
      var place = all(".nav a").pop(),
        first = one(".al3-pbar-l", posts[0]),
        views = one(".title.bottom .views", tp);
      var box = el("section", "al3-sum");
      box.innerHTML =
        '<header class="al3-sum-h"><span class="al-kick">Riepilogo</span><h3>La giocata</h3></header>' +
        '<div class="al3-sum-facts">' +
        (place ? "<div>" + ico("pin") + "<span>Luogo</span><b>" + esc(tx(place)) + "</b></div>" : "") +
        (first ? "<div>" + ico("cal") + "<span>Iniziata</span><b>" + esc(tx(first).replace(/^inviato il\s*/i, "")) + "</b></div>" : "") +
        "<div>" +
        ico("posts") +
        "<span>Messaggi</span><b>" +
        posts.length +
        "</b></div>" +
        (views ? "<div>" + ico("eye") + "<span>Visite</span><b>" + esc(tx(views).replace(/[^0-9]/g, "")) + "</b></div>" : "") +
        '</div><div class="al3-sum-who"></div>';
      var who = one(".al3-sum-who", box);
      mids.forEach(function (key) {
        var mid = key.split(":")[0];
        var row = el("div", "al3-sum-p");
        who.appendChild(row);
        P(window.OLF_PG ? window.OLF_PG.charFor(SAMPLE[key], mid) : W.getChar(mid))
          .then(function (c) {
            if (!c) return;
            var v = villageOf(c) || NONE,
              has = !!c.nome,
              href = has && c.sheet ? c.sheet.href : prof(mid);
            row.style.setProperty("--vc", v.c);
            row.innerHTML =
              '<a class="al3-sum-pic" href="' +
              esc(href) +
              '">' +
              ((has ? c.ritratto : c.ava) ? '<img src="' + esc(has ? c.ritratto : c.ava) + '" alt="">' : "") +
              "</a>" +
              '<div class="al3-sum-id"><a href="' +
              esc(href) +
              '">' +
              esc(has ? c.nome : c.nick) +
              "</a><small>" +
              esc([c.ruolo, v.name].filter(Boolean).join(" · ")) +
              "</small>" +
              '<span class="al3-sum-n">' +
              count[key] +
              (count[key] === 1 ? " messaggio" : " messaggi") +
              "</span></div>" +
              (has ? pools(c, LAST[mid]) : "");
          })
          .catch(function () {});
      });
      var after = one(".title.bottom", tp) || tp.lastChild;
      (after && after.parentNode ? after.parentNode : tp).insertBefore(box, after ? after.nextSibling : null);
    }
    function sheetParse(cell) {
      cell = cell.cloneNode(true);
      all("a", cell).forEach(function (a) {
        var u = a.getAttribute("href") || "";
        if (/^https?:/i.test(u) && /^https?:/i.test(tx(a))) a.parentNode.replaceChild(d.createTextNode(u), a);
      });
      var h = cell.innerHTML
        .replace(/<b>\s*([^<]{2,40}?)\s*<\/b>/gi, "\n[b]$1[/b]\n")
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/(p|div|li)>/gi, "\n");
      var tmp = d.createElement("div");
      tmp.innerHTML = h;
      var F = {},
        S = [],
        cur = null;
      String(tmp.textContent || "")
        .split("\n")
        .forEach(function (raw) {
          var l = raw.replace(/\s+/g, " ").trim();
          if (!l) {
            if (cur) cur.body.push("");
            return;
          }
          if (/^modificato da /i.test(l)) return;
          var m = l.match(/^\[b\](.+?)\[\/b\]\s*(.*)/i);
          if (m) {
            cur = { title: m[1].trim(), body: [] };
            S.push(cur);
            if (m[2]) cur.body.push(m[2]);
            return;
          }
          if (cur) {
            cur.body.push(l);
            return;
          }
          var kv = l.match(/^([^:]{2,32}):\s*(.*)/);
          if (kv && !/^https?(?![\s\S])/i.test(kv[1])) F[fold(kv[1])] = kv[2].trim();
          else if (!F._quote) F._quote = l;
        });
      return { f: F, s: S };
    }
    function pick(F) {
      for (var i = 1; i < arguments.length; i++) if (F[arguments[i]]) return F[arguments[i]];
      return "";
    }
    function secOf(S, re) {
      for (var i = 0; i < S.length; i++) if (re.test(fold(S[i].title))) return S[i];
      return null;
    }
    function urls(s) {
      return String(s || "").match(/https?:\/\/[^\s,;]+/g) || [];
    }
    IC.edited = '<path d="M4 20h4l9-9-4-4-9 9z"/><circle cx="17.5" cy="17.5" r="4"/><path d="M17.5 15.8v1.9l1.2 1.1"/>';
    IC.home = '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>';
    IC.grow = '<path d="M12 21V10"/><path d="M12 14c-4 0-7-3-7-7 4 0 7 3 7 7z"/><path d="M12 11c0-4 3-7 7-7 0 4-3 7-7 7z"/>';
    IC.link = '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1"/><path d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>';
    IC.fist =
      '<path d="M7 11V7a2 2 0 0 1 4 0v3"/><path d="M11 10V6a2 2 0 0 1 4 0v4"/><path d="M15 10V8a2 2 0 0 1 4 0v5a7 7 0 0 1-7 7h-1a6 6 0 0 1-6-6v-2a2 2 0 0 1 4 0"/>';
    function techCard(l) {
      var p = l.split("|").map(function (x) {
        return x.trim();
      });
      if (p.length < 2) return '<article class="av-tech av-tech-plain"><p>' + esc(l) + "</p></article>";
      var lv = fold(p[2] || ""),
        k = /padron|master/.test(lv) ? 3 : /pratic|practic/.test(lv) ? 2 : 1,
        nm = ["", "Appresa", "Praticata", "Padroneggiata"][k],
        ap = fold(p[1] || ""),
        st = /attac|avanz|advance/.test(ap) ? "PAS" : /difend|manovr|defend/.test(ap) ? "CON" : /elud|osserv|evade/.test(ap) ? "CRE" : "",
        bx = "";
      for (var i = 1; i <= 3; i++) bx += "<i" + (i <= k ? ' class="on"' : "") + "></i>";
      return (
        '<article class="av-tech av-tech-' +
        k +
        '"><header><h4>' +
        esc(p[0]) +
        '</h4><span class="av-lpm" title="' +
        nm +
        '"><em>' +
        bx +
        "</em>" +
        nm +
        "</span></header>" +
        (p[1] ? '<span class="av-tech-ap">' + esc(p[1]) + (st ? "<b>" + st + "</b>" : "") + "</span>" : "") +
        (p.length > 3 ? "<p>" + esc(p.slice(3).join(" | ")) + "</p>" : "") +
        "</article>"
      );
    }
    function moveCard(l) {
      var p = l.split("|").map(function (x) {
        return x.trim();
      });
      return (
        '<article class="al3-ab">' +
        ico("spark") +
        "<div><h4>" +
        esc(p[0]) +
        "</h4>" +
        (p[1] ? "<p>" + esc(p.slice(1).join(" | ")) + "</p>" : "") +
        "</div></article>"
      );
    }
    function connCard(l) {
      var p = l.split("|").map(function (x) {
        return x.trim();
      });
      if (p.length < 2) {
        var cm = l.match(/^([^:]{2,40}):\s*(.+)$/);
        if (cm) p = [cm[1].trim(), cm[2].trim()];
      }
      if (p.length < 2) return '<div class="av-conn"><p>' + esc(l) + "</p></div>";
      return '<div class="av-conn">' + ico("link") + "<div><b>" + esc(p[0]) + "</b><p>" + esc(p.slice(1).join(" | ")) + "</p></div></div>";
    }
    function sheetLines(sx) {
      return sx
        ? sx.body
            .map(function (l) {
              return l.replace(/^[-*•]\s*/, "");
            })
            .filter(Boolean)
        : [];
    }
    function story(body) {
      var h = "",
        qa = null,
        par = [];
      function fp() {
        if (par.length) {
          h += "<p>" + par.join(" ") + "</p>";
          par = [];
        }
      }
      function fq() {
        if (qa) {
          h += '<div class="av-qa"><h5>' + qa[0] + "</h5>" + (qa[1].length ? "<p>" + qa[1].join(" ") + "</p>" : "") + "</div>";
          qa = null;
        }
      }
      (body || []).forEach(function (l) {
        l = String(l)
          .replace(/^[-*•]\s*/, "")
          .trim();
        if (!l) {
          fq();
          fp();
          return;
        }
        var m = l.match(/^([^?]{4,220}\?)\s*(.*)$/);
        if (m) {
          fp();
          fq();
          qa = [esc(m[1]), m[2] ? [esc(m[2])] : []];
          return;
        }
        if (qa) {
          qa[1].push(esc(l));
          return;
        }
        par.push(esc(l));
      });
      fq();
      fp();
      return h;
    }
    function richBody(body, head) {
      var h = "",
        ul = [],
        first = true;
      function fl() {
        if (ul.length) {
          h += '<ul class="av-ul">' + ul.join("") + "</ul>";
          ul = [];
        }
      }
      (body || []).forEach(function (l) {
        l = String(l).trim();
        if (!l) {
          fl();
          return;
        }
        var b = l.match(/^[-*•]\s*(.+)/);
        if (b) {
          ul.push("<li>" + esc(b[1]) + "</li>");
          first = false;
          return;
        }
        fl();
        var m = head && first && l.match(/^([^:]{2,48}):\s*(.*)$/);
        if (m) h += '<h4 class="av-ft-n">' + esc(m[1]) + "</h4>" + (m[2] ? "<p>" + esc(m[2]) + "</p>" : "");
        else h += "<p>" + esc(l) + "</p>";
        first = false;
      });
      fl();
      return h;
    }
    function sheetHtml(x, mid) {
      var F = x.f,
        S = x.s;
      /* scheda di Lilac & Gooseberries: una pagina del registro di Cintra. Ritratto, dati, le nove
         statistiche con le derivate, il mestiere (abilita', magia, armi), cio' che porta con se', il racconto */
      var c = {
        villaggio: pick(F, "professione", "mestiere", "lavoro"),
        regno: pick(F, "razza", "specie"),
        grado: pick(F, "rango", "titolo"),
        natale: pick(F, "patria", "provenienza", "luogo di nascita", "regione", "origine"),
        casata: pick(F, "famiglia", "casata", "casa"),
        ala: pick(F, "scuola", "scuola dei witcher"),
        alias: pick(F, "soprannome"),
        eta: pick(F, "eta"),
        stat: pick(F, "statistiche", "caratteristiche"),
        firma: pick(F, "abilita esclusiva", "abilita di professione"),
        competenze: pick(F, "abilita", "competenze"),
        talenti: pick(F, "magia", "incantesimi", "segni", "invocazioni"),
        arma: pick(F, "armi", "arma"),
        equip: pick(F, "equipaggiamento"),
        divinita: pick(F, "fede", "dio", "dea", "culto"),
        paura: pick(F, "paura"),
        giuramento: pick(F, "cio che vuole", "desiderio"),
        livello: pick(F, "livello"),
        pe: pick(F, "pe", "punti esperienza"),
      };
      var v = villageOf(c) || NONE,
        name = pick(F, "nome") || "Senza nome",
        pic = urls(pick(F, "ritratto"))[0] || "",
        quote = pick(F, "citazione") || F._quote || "",
        volto = pick(F, "volto", "prestavolto"),
        side = window.excSide ? window.excSide(c) : null,
        school = window.wzSchool ? window.wzSchool(c) : c.ala,
        tid = (location.search.match(/[?&]t=([0-9]+)/) || [])[1] || "",
        num = tid ? String(+tid % 10000).padStart(4, "0") : "0000";
      var mood = urls(pick(F, "moodboard", "immagini", "galleria"));
      var ms = secOf(S, /^moodboard|^immagini|^galleria/);
      if (ms) mood = mood.concat(urls(ms.body.join(" ")));
      var age = c.eta ? (/^[0-9]+$/.test(c.eta.trim()) ? c.eta.trim() + " anni" : c.eta) : "";
      var h = '<div class="al3-sheet av-sheet ex-ds wz-ds" style="--vc:' + v.c + '">';
      /* la copertina: il ritratto in una cornice di legno e ferro, i dati come voci di un registro */
      h +=
        '<header class="ex-ds-cover wz-cover"><figure class="ex-ds-pic wz-frame' + (pic ? "" : " is-none") + '"><span class="wz-frame-in">' +
        (pic ? '<img src="' + esc(pic) + '" alt="Ritratto di ' + esc(name) + '">' : "<i>" + esc(name.charAt(0)) + "</i>") +
        "</span>" + crest(v) + '<figcaption class="wz-tag"><b>' + esc(v.n ? v.name : c.villaggio || "Viandante") + "</b><small>N&deg; " + esc(num) + "</small></figcaption></figure>";
      h +=
        '<div class="ex-ds-id"><p class="ex-ds-k"><b>Registro di Cintra</b><span>Pagina ' + num + "</span>" +
        (side ? '<span class="ex-al is-' + side.k + '">' + esc(side.n) + "</span>" : "") + "</p>" +
        "<h2>" + esc(name) + "</h2>" +
        '<p class="ex-ds-alias">' + esc([c.alias ? "“" + c.alias + "”" : "", v.n ? v.name : c.villaggio, school, c.natale ? String(c.natale).split(",")[0] : ""].filter(Boolean).join(" · ")) + "</p>" +
        (quote ? "<blockquote>" + esc(quote) + "</blockquote>" : "");
      h += '<dl class="ex-ds-data">';
      [
        ["Razza", side ? side.n : c.regno],
        ["Professione", v.n ? v.name : c.villaggio, v.f],
        ["Scuola", school],
        ["Patria", c.natale],
        ["Famiglia", c.casata],
        ["Rango", c.grado],
        ["Età", age],
        ["Fede", c.divinita],
        ["Livello", c.livello ? String(c.livello).replace(/\s*\(.*\)\s*$/, "") : ""],
        ["Punti esperienza", c.pe && c.pe !== "0" ? c.pe : ""],
        ["Volto", volto],
      ].forEach(function (t) {
        if (!t[1]) return;
        h += "<div><dt>" + t[0] + "</dt><dd>" + (t[2] ? '<a href="' + sec(t[2]) + '">' + esc(t[1]) + "</a>" : esc(t[1])) + "</dd></div>";
      });
      h += "</dl></div></header>";
      /* le statistiche: le nove del manuale e le derivate, calcolate */
      var st = AL.statTiles(c, false);
      if (st) h += '<section class="wz-sheet-st"><h3 class="al-box-h"><span>The Witcher GdR</span>Statistiche</h3>' + st + "</section>";
      /* il mestiere: abilita' esclusiva, abilita', magia */
      function tags(s) {
        var out = [],
          cur = "",
          dep = 0;
        String(s || "")
          .split("")
          .forEach(function (ch) {
            if (ch === "(") dep++;
            if (ch === ")") dep = Math.max(0, dep - 1);
            if (!dep && /[,;·]/.test(ch)) {
              out.push(cur.trim());
              cur = "";
            } else cur += ch;
          });
        out.push(cur.trim());
        return out
          .filter(Boolean)
          .map(function (t) {
            var m = t.match(/^(.*?)\s+([0-9]{1,2})$/);
            return m ? "<i>" + esc(m[1]) + "<b>" + m[2] + "</b></i>" : "<i>" + esc(t) + "</i>";
          })
          .join("");
      }
      if (c.firma || c.competenze || c.talenti) {
        var fm = String(c.firma || "").match(/^(.*?)\s+([0-9]{1,2})$/);
        h += '<section class="wz-craft"><h3 class="al-box-h"><span>Il mestiere</span>Abilit&agrave;' + (c.talenti ? " e magia" : "") + "</h3>";
        if (c.firma)
          h +=
            '<div class="wz-excl"><small>Abilit&agrave; esclusiva</small><b>' + esc(fm ? fm[1] : c.firma) + "</b>" + (fm ? "<strong>" + fm[2] + "</strong>" : "") +
            (v.n ? "<em>" + esc(v.name) + " &middot; Vigore " + (v.vig || 0) + "</em>" : "") + "</div>";
        if (c.competenze) h += '<div class="wz-skills"><small>Abilit&agrave;</small><p class="in-tags">' + tags(c.competenze) + "</p></div>";
        if (c.talenti) h += '<div class="wz-magic"><small>Magia</small><p class="in-tags">' + tags(c.talenti) + "</p></div>";
        h += "</section>";
      }
      /* cio' che porta con se' */
      var rev = [
        ["Armi", c.arma, "ciò che porta al fianco"],
        ["Equipaggiamento", c.equip, "ciò che porta nella bisaccia"],
        ["Paura", c.paura, "ciò che lo tiene sveglio"],
        ["Ciò che vuole", c.giuramento, "ciò per cui si mette in cammino"],
      ].filter(function (t) {
        return t[1];
      });
      if (rev.length)
        h +=
          '<section class="vl-carry wz-carry"><h3 class="al-box-h"><span>Nella bisaccia</span>Ci&ograve; che porta con s&eacute;</h3><div class="vl-carry-l">' +
          rev
            .map(function (t) {
              return '<div class="vl-carry-i"><small>' + t[0] + "</small><b>" + esc(t[1]) + "</b><em>" + t[2] + "</em></div>";
            })
            .join("") +
          "</div></section>";
      /* moodboard */
      if (mood.length)
        h +=
          '<section class="ex-ds-band no-side"><div class="ex-ds-mood"><h3 class="al-box-h"><span>Schizzi</span>Immagini dal diario</h3><div class="al3-mood ex-mood n' + Math.min(9, mood.length) + '">' +
          mood
            .slice(0, 9)
            .map(function (u) {
              return '<a href="' + esc(u) + '" target="_blank" rel="noopener"><img src="' + esc(u) + '" alt="" loading="lazy"></a>';
            })
            .join("") +
          "</div></div></section>";
      /* racconto */
      var T = [
        ["aspetto", "Aspetto", "eye"],
        ["carattere", "Carattere", "heart"],
        ["storia", "Storia", "scroll"],
      ]
        .map(function (t) {
          return [secOf(S, new RegExp("^" + t[0])), t[1], t[2]];
        })
        .filter(function (t) {
          return t[0];
        });
      if (T.length) {
        h += '<div class="al3-sh-tabs ex-ds-tabs"><div class="al3-tabbar" role="tablist">';
        T.forEach(function (t, i) {
          h += '<button type="button" class="al3-tab" role="tab" aria-selected="' + (i === 0) + '">' + t[1] + "</button>";
        });
        h += "</div>";
        T.forEach(function (t, i) {
          h += '<div class="al3-pane' + (t[1] === "Storia" ? " av-story" : "") + '"' + (i ? " hidden" : "") + ">" + (t[1] === "Storia" ? story(t[0].body) : paras(t[0].body)) + "</div>";
        });
        h += "</div>";
      }
      var dn = secOf(S, /^segret|^cio che non dice|^nascost/),
        cn = secOf(S, /^legami|^connession|^relazioni/);
      if (dn && sheetLines(dn).length) h += '<section class="al3-sh-sec ex-ds-sec vl-secret"><h3 class="al-box-h"><span>Sigillato</span>Ci&ograve; che non dice</h3><div class="av-ft">' + richBody(dn.body, true) + "</div></section>";
      h +=
        '<section class="al3-sh-sec ex-ds-sec"><h3 class="al-box-h"><span>Compagni di strada</span>Legami</h3>' +
        (cn && sheetLines(cn).length ? '<div class="av-conns">' + sheetLines(cn).map(connCard).join("") + "</div>" : '<p class="al3-note">Legami non ancora indicati.</p>') +
        "</section>";
      h +=
        '<footer class="al3-sh-foot">' +
        ico("user") +
        '<span>Interpretato da <a href="' +
        esc(prof(mid)) +
        '"><b>' +
        esc(pick(F, "interpretato da") || "") +
        "</b></a></span>" +
        (volto ? "<span>Volto: <b>" + esc(volto) + "</b></span>" : "") +
        "</footer>";
      return h + "</div>";
    }
    function sheet(li, mid) {
      var tbl = one("tr.center > td.right table.color", li);
      if (!tbl || one(".al3-sheet", li)) return;
      li.classList.add("al-is-sheet", "al3-is-sheet");
      var box = el("div", "al3-sheet-wrap", sheetHtml(sheetParse(tbl), mid));
      tbl.parentNode.insertBefore(box, tbl);
      tbl.classList.add("al3-hide");
      tabs(box);
    }
    function topic() {
      if (BID !== "topic") return;
      var tp = one(".topic");
      if (!tp) return;
      var ids = all(".nav a").map(function (a) {
        var m = (a.getAttribute("href") || "").match(/[?&;]f=([0-9]+)/);
        return m ? +m[1] : 0;
      });
      var game = ids.some(function (x) {
        return (C.turnSections || []).indexOf(String(x)) > -1;
      });
      var sheetSec = ids.some(function (x) {
        return (C.sheetSections || []).indexOf(String(x)) > -1;
      });
      tp.classList.add("al3-topic");
      if (game) tp.classList.add("al3-game");
      tools(tp);
      var posts = all("li.post", tp),
        PNO = +((location.search.match(/[?&;]st=([0-9]+)/) || [])[1] || 0),
        PLACE = (function () {
          var a = all(".nav a");
          return a.length > 1 ? tx(a[a.length - 1]) : "";
        })();
      posts.forEach(function (li) {
        var m = li.className.match(/box_m([0-9]+)/),
          mid = m ? m[1] : "";
        li.classList.add("al-post", "al3-post");
        metaBar(li);
        var tbl = one("tr.center > td.right table.color", li);
        editMark(li);
        if (game && tbl && mid) {
          var st0 = AL.postState(tbl);
          if (st0) {
            li._avst = st0;
            LAST[mid] = st0;
          }
          narr(tbl);
          PNO++;
          ribBottom(li, PNO, (st0 && st0.luogo) || PLACE);
        }
        if (sheetSec && tbl && /Nome\s*:/i.test(tbl.textContent) && /Ritratto\s*:/i.test(tbl.textContent)) return sheet(li, mid);
        if (mid) {
          if (game) card(li, mid, game);
          else acct(li, mid);
        }
      });
      acctMeta();
      quick(game);
      if (game && posts.length) summary(tp, posts);
    }
    function members() {
      if (BID !== "members") return;
      var box = one(".members"),
        rows = all(".members ol.big_list > li");
      if (!box || one(".al3-mem")) return;
      var ids = rows
        .map(function (li) {
          var m = li.className.match(/box_m([0-9]+)/);
          return m ? m[1] : "";
        })
        .filter(Boolean);
      var tbl = one(".skin_tbl", box),
        form = one(".title.bottom form", box);
      var wrap = el("section", "al3-mem");
      wrap.innerHTML =
        '<header class="al3-mem-h"><span class="al-kick">Il registro</span><h2>Lista utenti</h2><p>' +
        ids.length +
        (ids.length === 1 ? " utente" : " utenti") +
        ' in questa pagina</p></header><div class="al3-mem-grid"></div>';
      var grid = one(".al3-mem-grid", wrap);
      box.insertBefore(wrap, tbl);
      if (form) {
        var fb = el("div", "al3-mem-foot");
        fb.appendChild(form);
        wrap.appendChild(fb);
      }
      if (tbl) tbl.classList.add("al3-hide");
      Promise.all([
        P(W.apiUsers(ids)),
        P(W.sheetIndex()).catch(function () {
          return {};
        }),
      ])
        .then(function (r) {
          var users = r[0] || [],
            idx = r[1] || {},
            byId = {};
          (Array.isArray(users)
            ? users
            : Object.keys(users).map(function (k) {
                return users[k];
              })
          ).forEach(function (u) {
            byId[String(u.id)] = u;
          });
          ids.forEach(function (id) {
            var u = byId[id] || {},
              s = idx[id],
              g = tcGroup(u, "Nuovo arrivato");
            var seen = Date.parse(u.lastActivity || u.lastVisit || "");
            var cardE = el("article", "al3-uc");
            cardE.innerHTML =
              '<a class="al3-uc-ava" href="' +
              prof(id) +
              '">' +
              (u.avatar ? '<img src="' + esc(u.avatar) + '" alt="">' : ico("user")) +
              "</a>" +
              '<div class="al3-uc-id"><a class="al3-uc-nick" href="' +
              prof(id) +
              '">' +
              esc(u.nickname || id) +
              "</a>" +
              (g ? '<span class="al3-grp">' + esc(g) + "</span>" : "") +
              "</div>" +
              '<dl class="al3-uc-st"><div><dt>' +
              ico("posts") +
              "Messaggi</dt><dd>" +
              esc(String(u.messages != null ? u.messages : "-")) +
              "</dd></div>" +
              "<div><dt>" +
              ico("cal") +
              "Iscritto</dt><dd>" +
              esc(dateIt(u.registration) || "-") +
              "</dd></div>" +
              "<div><dt>" +
              ico("clock") +
              "Visto</dt><dd>" +
              esc(isNaN(seen) ? "nascosto" : ago(seen)) +
              "</dd></div></dl>" +
              '<div class="al3-uc-ch">' +
              (s && s.ok
                ? '<span class="al3-wait">' + esc(s.title) + "</span>"
                : '<span class="al3-uc-none">' + (s ? "Scheda in revisione" : "Nessun personaggio") + "</span>") +
              "</div>";
            grid.appendChild(cardE);
            if (s && s.ok)
              P(W.getChar(id))
                .then(function (c) {
                  var v = villageOf(c) || NONE,
                    slot = one(".al3-uc-ch", cardE);
                  slot.style.setProperty("--vc", v.c);
                  slot.innerHTML =
                    '<a class="al3-uc-chr" href="' +
                    esc(s.href) +
                    '">' +
                    (c && c.ritratto ? '<img src="' + esc(c.ritratto) + '" alt="">' : "") +
                    "<span><small>Personaggio</small><b>" +
                    esc((c && c.nome) || s.title) +
                    "</b><em>" +
                    esc([c && c.ruolo, v.name].filter(Boolean).join(" · ")) +
                    "</em></span>" +
                    (v.name ? crest(v) : "") +
                    "</a>";
                })
                .catch(function () {});
          });
        })
        .catch(function () {
          grid.innerHTML = '<p class="al3-note">Impossibile caricare la lista.</p>';
        });
    }
    function profile() {
      if (BID !== "profile") return;
      var pr = one(".profile");
      if (!pr || one(".al3-pf")) return;
      var mid = (location.search.match(/MID=([0-9]+)/) || [])[1] || "";
      var nick = tx(one(".nick", pr)),
        st = tx(one(".u_status dd", pr)).replace(/[*]/g, "").trim();
      var on = /online/i.test(st) && !/offline/i.test(st),
        grp = tx(one(".profile-group dd", pr));
      if (/^(utente|member)/i.test(grp)) grp = "Nuovo arrivato";
      var av = one(".left .avatar img", pr),
        mpA = one(".profile-mp dd a", pr),
        postsA = one("a.member_posts", pr);
      var editA = W.myId && String(W.myId()) === mid ? one('a[href*="CODE=01"]') : null;
      var SKIP = /profile-(title|www|location|interests|credits)/;
      var FI = {
        group: "shield",
        gender: "user",
        lang: "text",
        posts: "posts",
        joined: "cal",
        lastaction: "clock",
        favs: "heart",
        lastforum: "eye",
        search: "scroll",
        mp: "mail",
        email: "mail",
        contacts: "posts",
      };
      function btn(a, ic, t) {
        return a ? '<a class="al3-pf-btn" href="' + esc(a.getAttribute("href")) + '" title="' + t + '">' + ico(ic) + "<span>" + t + "</span></a>" : "";
      }
      function facts(list) {
        var box = el("div", "al3-pf-facts");
        list.forEach(function (dl) {
          if (!dl || !dl.className || SKIP.test(dl.className)) return;
          var dt = one("dt", dl),
            dd = one("dd", dl),
            k = (dl.className.match(/profile-([a-z]+)/) || [])[1];
          if (!dd) return;
          var f = el("div", "al3-pf-fact", ico(FI[k] || "dot") + "<span>" + esc(tx(dt) || "Discussioni") + "</span><b></b>"),
            b = one("b", f);
          while (dd.firstChild) b.appendChild(dd.firstChild);
          if (k === "group" && /^(utente|member)$/i.test(tx(b))) b.textContent = "Nuovo arrivato";
          if (k === "posts") b.textContent = tx(b).replace(/\s*[(][\s\S]*/, "");
          if (!tx(b) && !one("img", b)) b.textContent = "-";
          box.appendChild(f);
        });
        return box;
      }
      function dls(id) {
        var li = one("#" + id, pr);
        return li ? all(":scope > dl", li) : [];
      }
      var t1 = dls("tab1"),
        t2 = dls("tab2"),
        t3 = dls("tab3");
      var main = t1.concat(
        t2.filter(function (d) {
          return /profile-(posts|joined|lastaction)/.test(d.className);
        }),
      );
      var rest = t2.filter(function (d) {
        return main.indexOf(d) < 0;
      });
      var joined = tx(one(".profile-joined dd", pr)).split(",")[0];
      var root = el(
        "section",
        "al3-pf",
        '<header class="al3-pf-hero"><span class="al3-pf-wm" aria-hidden="true">' +
          NONE.kanji +
          '</span><div class="al3-pf-who"><span class="al3-pf-chip">Profilo</span><h1 class="al3-pf-name">' +
          esc(nick) +
          '</h1><p class="al3-pf-sub"><span' +
          (on ? ' class="is-on"' : "") +
          "><i></i>" +
          esc(on ? "Online" : st || "Offline") +
          "</span>" +
          (grp ? "<span><b>" + esc(grp) + "</b></span>" : "") +
          (joined ? "<span>Iscritto dal " + esc(joined) + "</span>" : "") +
          '</p></div><nav class="al3-pf-acts">' +
          btn(mpA, "mail", "Messaggio") +
          btn(postsA, "posts", "Messaggi") +
          btn(editA, "edit", "Modifica") +
          '</nav></header><div class="al3-pf-body"><aside class="al3-pf-side"><figure class="al3-pf-pic">' +
          (av ? '<img src="' + esc(av.getAttribute("src")) + '" alt="">' : "") +
          '</figure><div class="al3-pf-plate"><i>' +
          NONE.kanji +
          "</i><b>" +
          esc(grp || "Viandante") +
          '</b><small>Gruppo</small></div></aside><div class="al3-pf-main"><div class="al3-pf-char is-none"><span><small>Personaggio</small><b>Nessuna scheda approvata</b></span></div><nav class="al3-pf-tabs">' +
          ["Generale", "Statistiche", "Contatti", "Firma", "Tracker"]
            .map(function (t, i) {
              return '<button type="button"' + (i ? "" : ' class="is-on"') + ">" + t + "</button>";
            })
            .join("") +
          "</nav></div></div>",
      );
      var mainEl = one(".al3-pf-main", root),
        panes = [];
      function pane(kid) {
        var p = el("div", "al3-pf-pane" + (panes.length ? "" : " is-on"));
        if (kid) p.appendChild(kid);
        mainEl.appendChild(p);
        panes.push(p);
        return p;
      }
      pane(facts(main));
      pane(facts(rest));
      pane(facts(t3));
      var sig = one("#tab4", pr),
        q = el("div", "al3-pf-sig");
      if (sig) while (sig.firstChild) q.appendChild(sig.firstChild);
      pane(tx(q) || one("img", q) ? q : el("p", "al3-pf-empty", "Nessuna firma."));
      var tw = pane(null),
        tb = one(".al3-pf-tabs button:last-child", root);
      function mvTr() {
        var tr = one("#tab102", pr);
        if (!tr) return false;
        tr.className = "";
        tr.style.display = "block";
        tw.appendChild(tr);
        tb.style.display = "";
        return true;
      }
      if (!mvTr()) {
        tb.style.display = "none";
        try {
          var mo = new MutationObserver(function () {
            if (mvTr()) mo.disconnect();
          });
          mo.observe(pr, { childList: true, subtree: true });
        } catch (e) {}
      }
      all(".al3-pf-tabs button", root).forEach(function (b, i) {
        b.addEventListener("click", function () {
          all(".al3-pf-tabs button", root).forEach(function (x, j) {
            x.classList.toggle("is-on", i === j);
          });
          panes.forEach(function (p, j) {
            p.classList.toggle("is-on", i === j);
          });
        });
      });
      pr.parentNode.insertBefore(root, pr);
      pr.style.display = "none";
      P(W.getChar(mid))
        .then(function (c) {
          var card = one(".al3-pf-char", root);
          if (!c || !c.nome || !c.sheet) {
            if (editA) card.insertAdjacentHTML("beforeend", '<a class="al3-pf-btn" href="/?f=65123466">' + ico("scroll") + "<span>Schedario</span></a>");
            return;
          }
          var v = villageOf(c) || NONE;
          root.style.setProperty("--vc", v.c);
          one(".al3-pf-wm", root).textContent = v.kanji;
          one(".al3-pf-plate", root).innerHTML =
            "<i>" + glyphOf(v) + "</i><b>" + esc(v.name || "Non riconosciuto") + "</b><small>" + esc(v.land || grp) + "</small>";
          var a = el(
            "a",
            "al3-pf-char",
            (c.ritratto ? '<img src="' + esc(c.ritratto) + '" alt="">' : "") +
              "<span><small>Personaggio</small><b>" +
              esc(c.nome) +
              "</b><em>" +
              esc([c.ruolo, v.name].filter(Boolean).join(" \u00b7 ")) +
              "</em></span>" +
              ico("next"),
          );
          a.href = c.sheet.href;
          card.parentNode.replaceChild(a, card);
        })
        .catch(function () {});
    }
    function drawerMax() {
      var side = one(".al-side");
      if (!side) return;
      function fix() {
        var b = all(".al-bar", side);
        if (!b.length) return;
        var host = b[0].parentNode,
          h = "";
        b.forEach(function (bar) {
          var k = bar.classList.contains("al-bar-stamina") ? "stamina" : "chakra",
            v = maxOf(tx(one("b", bar)));
          if (v)
            h += '<div class="al3-maxv al3-maxv-' + k + '">' + ico(k) + "<b>" + v + "</b><span>" + (k === "chakra" ? "Chakra" : "Stamina") + "</span></div>";
          bar.parentNode.removeChild(bar);
        });
        if (h) host.insertAdjacentHTML("afterbegin", '<div class="al3-maxbox"><div class="al3-maxrow">' + h + "</div></div>");
      }
      fix();
      try {
        new MutationObserver(fix).observe(side, { childList: true, subtree: true });
      } catch (e) {}
    }
    function secView() {
      if (BID === "forum") {
        all(".navsub .buttons a.wg-btn").forEach(function (a) {
          a.classList.add("al3-icob");
          if (!a.title) a.title = tx(a);
        });
        var k = one("#keywords"),
          l = k && k.closest(".left");
        if (l) l.style.display = "none";
        all(".navsub.bottom .right select").forEach(function (s) {
          var r = s.closest(".right");
          if (r) r.style.display = "none";
        });
      }
      if (BID === "user" || BID === "msg")
        all("ul.list input").forEach(function (i) {
          if (/^(text|password|email|url|number)(?![\s\S])/.test(i.type)) i.classList.add("al3-in");
        });
      var sq = one("form.wg-fn-trigger input[name=q]");
      if (sq) {
        sq.removeAttribute("onblur");
        sq.removeAttribute("onfocus");
        if (sq.value === "Search") sq.value = "";
        sq.placeholder = "Ricerca";
      }
    }
    function boot() {
      setTimeout(function () {
        [topic, members, profile, drawerMax, secView].forEach(function (fn) {
          W.safe(fn);
        });
      }, 0);
    }
    (W.after = W.after || []).push(boot);
  }
  if (window.WG && window.WG.ready) {
    run(window.WG);
    (window.WG.after || []).forEach(function (fn) {
      if (fn.name === "boot") window.WG.safe(fn);
    });
  } else (window.WG_PLUGINS = window.WG_PLUGINS || []).push(run);
})();
(function () {
  function run(W) {
    var C = W.C,
      d = document,
      q = W.q,
      qa = W.qa,
      txt = W.txt,
      esc = W.esc,
      svg = W.svg,
      store = W.store,
      isUrl = W.isUrl,
      AMP = W.AMP;
    var decodePage = W.decodePage,
      memberIds = W.memberIds,
      apiUsers = W.apiUsers,
      isHiddenUser = W.isHiddenUser,
      parseWhen = W.parseWhen;
    var PLUGIN_CSS =
      ".wg-fn{position: fixed;z-index: 9;top: 0;right: 0;bottom: 0;left: 0;display: none}.wg-fn.on{display: block}html.wg-fn-open{overflow: hidden}.wg-fn-back{position: absolute;top: 0;right: 0;bottom: 0;left: 0;background: rgba(7, 7, 7,.7);backdrop-filter: blur(4px);animation: wgFade .2s ease-out}@keyframes wgFade{from{opacity: 0}}@keyframes wgPop{from{opacity: 0;transform: translateY(-10px) scale(.98)}}@keyframes wgPulse{50%{opacity: .25}}.wg-fn-box{position: relative;display: flex;text-align: left;flex-direction: column;width: min(760px,calc(100vw - 32px));max-height: calc(86vh - 40px);margin: 11vh auto 0;overflow: hidden;background: var(--panel);border: 1px solid var(--line2);border-radius: 18px;box-shadow: 0 0 0 1px rgba(0,0,0,.5),0 40px 90px rgba(0,0,0,.75);animation: wgPop .22s cubic-bezier(.22,.8,.24,1)}.wg-fn-box::before{content: '';position: absolute;top: 0;left: 0;right: 0;height: 2px;background: linear-gradient(90deg,rgba(var(--acc-rgb),0),var(--gold),rgba(var(--acc-rgb),0))}.wg-fn-head{display: flex;align-items: center;gap: 14px;padding: 18px 22px;color: var(--gold-text);border-bottom: 1px solid var(--line2)}.wg-fn.is-loading .wg-fn-head svg{animation: wgPulse 1s ease-in-out infinite}.wg-fn-head .wg-fn-input{flex: 1 1 auto;min-width: 0;width: auto;height: auto;margin: 0;padding: 0;border: 0;border-radius: 0;outline: none;background: transparent;box-shadow: none;font: 400 19px/1.3 var(--f-text);color: var(--text-strong)}.wg-fn-head .wg-fn-input::placeholder{color: var(--faint)}.wg-fn kbd,.wg-fn-kbd{display: inline-flex;align-items: center;padding: 3px 7px;border-radius: 6px;background: var(--tile);border: 1px solid var(--line3);border-bottom-width: 2px;font: 700 10px/1.2 var(--f-heavy);letter-spacing: .06em;color: var(--muted)}.wg-fn-scopes{display: flex;flex-wrap: wrap;gap: 6px;padding: 12px 22px;border-bottom: 1px solid var(--line)}.wg-fn-scopes button{padding: 7px 12px;border: 1px solid var(--line2);border-radius: 20px;background: transparent;font: 900 9.5px/1 var(--f-heavy);letter-spacing: .14em;text-transform: uppercase;color: var(--muted);cursor: pointer;transition: background .15s,color .15s,border-color .15s}.wg-fn-scopes button:hover{color: var(--text-strong);border-color: var(--line3)}.wg-fn-scopes button.on{color: var(--on-acc);background: var(--gold);border-color: var(--gold)}.wg-fn-list{display: block;width: auto;flex: 1 1 auto;min-height: 120px;padding: 6px 12px 14px;overflow-y: auto;scrollbar-width: thin}.wg-fn-group h6{margin: 14px 10px 6px;font: 900 9.5px/1 var(--f-heavy);letter-spacing: .2em;text-transform: uppercase;color: var(--gold-text)}.wg-fn-row{width: auto;display: flex;align-items: center;gap: 10px;padding: 8px 10px;border-radius: 12px;cursor: pointer;transition: background .12s}.wg-fn-main{flex: 1 1 auto;display: flex;align-items: center;gap: 14px;min-width: 0;color: inherit;text-decoration: none}.wg-fn-row.sel{background: var(--tile);box-shadow: inset 3px 0 0 var(--acc,var(--gold))}.wg-fn-ico,.wg-fn-ava{flex: 0 0 38px;display: flex;align-items: center;justify-content: center;width: 38px;height: 38px;overflow: hidden;border-radius: 10px;background: var(--panel2);border: 1px solid var(--line2);font: 700 16px var(--f-title);color: var(--acc,var(--muted));transition: background .12s,color .12s,border-color .12s}.wg-fn-row.sel .wg-fn-ico{color: var(--on-acc);background: var(--acc,var(--gold));border-color: var(--acc,var(--gold))}.wg-fn-ava img{display: block;width: 100%;height: 100%;object-fit: cover}.wg-fn-txt{flex: 1 1 auto;display: flex;flex-direction: column;gap: 3px;min-width: 0}.wg-fn-txt b{overflow: hidden;white-space: nowrap;text-overflow: ellipsis;font: 700 14px/1.25 var(--f-text);color: var(--text-strong)}.wg-fn-txt small{overflow: hidden;white-space: nowrap;text-overflow: ellipsis;font: 600 11px/1.3 var(--f-text);color: var(--dim)}.wg-fn-here .wg-fn-txt small{display: -webkit-box;white-space: normal;-webkit-line-clamp: 2;-webkit-box-orient: vertical;font: 14px/1.4 var(--f-quote);color: var(--muted)}.wg-fn mark{padding: 0 1px;border-radius: 3px;background: rgba(var(--acc-rgb),.3);color: inherit}.wg-fn-new{flex: 0 0 auto;display: inline-flex;align-items: center;gap: 5px;padding: 6px 10px;border-radius: 8px;border: 1px solid var(--line2);font: 900 9px/1 var(--f-heavy);letter-spacing: .14em;text-transform: uppercase;color: var(--muted);opacity: 0;transition: opacity .15s,background .15s,color .15s}.wg-fn-row.sel .wg-fn-new,.wg-fn-row:hover .wg-fn-new{opacity: 1}.wg-fn-new:hover{color: var(--on-acc);background: var(--gold);border-color: var(--gold)}.wg-fn-empty{margin: 34px 0;text-align: center;font: italic 16px var(--f-quote);color: var(--muted)}.wg-fn-foot{display: flex;flex-wrap: wrap;align-items: center;justify-content: space-between;gap: 8px 16px;padding: 11px 22px;background: var(--head);border-top: 1px solid var(--line2);font: 700 10.5px var(--f-text);color: var(--dim)}.wg-fn-foot>span{display: inline-flex;align-items: center;gap: 4px}.wg-fn-foot kbd{margin: 0 2px}.wg-fn-state{margin-right: 8px;font-style: normal}.wg-fn-refresh{padding: 5px 10px;border: 1px solid var(--line2);border-radius: 7px;background: var(--tile);font: 900 9px var(--f-heavy);letter-spacing: .14em;text-transform: uppercase;color: var(--soft);cursor: pointer}.wg-fn-refresh:hover{color: var(--on-acc);background: var(--gold)}.menuwrap .wg-fn-trigger{position: relative}.menuwrap .wg-fn-trigger input{width: 170px;padding-right: 58px;cursor: pointer}.menuwrap .wg-fn-kbd{position: absolute;top: 50%;right: 20px;transform: translateY(-50%);pointer-events: none}.wg-flash{animation: wgFlash 2.4s ease-out}@keyframes wgFlash{0%,35%{box-shadow: 0 0 0 3px var(--gold),0 0 40px rgba(var(--acc-rgb),.35)}100%{box-shadow: 0 0 0 0 rgba(var(--acc-rgb),0)}}@media screen and (max-width: 768px){.wg-fn-box{max-height: calc(100vh - 90px);margin-top: 12px}.wg-fn-foot>span:first-child{display: none}}.wg-bar-compact .menuwrap .right .wg-nav-label{display: none}.wg-bar-boxed .menuwrap .wg-fn-trigger input{box-sizing: border-box;width: 120px;padding-right: 12px}.wg-bar-boxed .menuwrap .wg-nav a{gap: 5px}.wg-bar-boxed .menuwrap .wg-nav-label{letter-spacing: .02em}.wg-bar-boxed .menuwrap .wg-nav a{padding: 0 5px}.wg-bar-boxed .menuwrap .icon>a{padding: 0 6px}.menuwrap .wg-nav .wg-nav-label{display: none}";
    if (!d.getElementById("wg-plugin-css")) {
      var stl = d.createElement("style");
      stl.id = "wg-plugin-css";
      stl.textContent = PLUGIN_CSS;
      d.head.appendChild(stl);
    }
    var FN = { el: null, idx: null, loading: null, sel: 0, items: [], scope: "all" };
    var FN_SCOPES = [
      ["all", "Tutto"],
      ["section", "Sezioni"],
      ["topic", "Discussioni"],
      ["user", "Personaggi"],
      ["page", "Pagine"],
      ["here", "In questa pagina"],
    ];
    var MARKS = new RegExp("[" + String.fromCharCode(768) + "-" + String.fromCharCode(879) + "]", "g");
    function fold(str) {
      return String(str || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(MARKS, "");
    }
    function slug(str) {
      return fold(str)
        .split(/[^a-z0-9]+/)
        .filter(Boolean)
        .join("-");
    }
    function fetchDoc(url) {
      return fetch(url, { credentials: "same-origin" })
        .then(decodePage)
        .then(function (html) {
          return new DOMParser().parseFromString(html, "text/html");
        });
    }
    function pool(list, n, fn) {
      var i = 0,
        workers = [];
      function next() {
        if (i >= list.length) return Promise.resolve();
        var item = list[i++];
        return Promise.resolve()
          .then(function () {
            return fn(item);
          })
          .catch(function () {})
          .then(next);
      }
      for (var k = 0; k < n; k++) workers.push(next());
      return Promise.all(workers);
    }
    function topicRows(doc, sec) {
      return qa(".big_list > li", doc)
        .map(function (li) {
          var a = qa(".bb a", li).filter(function (x) {
            var h = x.getAttribute("href") || "";
            return /[?&]t=\d+/.test(h) && !/[?&](st|view)=/.test(h);
          })[0];
          if (!a) return null;
          var who = q(".xx a", li);
          return {
            type: "topic",
            title: txt(a),
            href: a.getAttribute("href"),
            sub: sec.title + (who ? " \u00b7 " + txt(who) : ""),
            when: txt(q(".zz .when", li)),
          };
        })
        .filter(Boolean);
    }
    function secRow(li, cat) {
      var a = q(".web a", li);
      if (!a || (C.hiddenSections || []).indexOf(li.id) > -1) return null;
      return {
        type: "section",
        id: li.id,
        title: txt(a),
        href: a.getAttribute("href"),
        sub: cat,
        desc: txt(q(".desc", li)),
        topics: parseInt(txt(q(".yy em", li)).replace(/\D/g, ""), 10) || 0,
        subs: qa(".subs a", li).length,
      };
    }
    function buildIndex() {
      var hit = store("wg-fn3");
      if (hit && hit.sections && hit.t > Date.now() - 36e5) return Promise.resolve(hit);
      var idx = { t: Date.now(), sections: [], topics: [], pages: [] };
      (C.rail || []).forEach(function (r) {
        if (!r.group && r.href && r.href !== "#" && r.href !== "/?act=Search")
          idx.pages.push({ type: "page", title: r.label, href: r.href, sub: "Pagina", icon: r.icon });
      });
      var book = Promise.all(
        [
          ["regolamento", "Regolamento", "book"],
          ["ambientazione", "Ambientazione", "scroll"],
        ].map(function (pg) {
          return fetchDoc("/?pag=" + pg[0])
            .then(function (doc) {
              qa(".wg-ch", doc).forEach(function (ch) {
                idx.pages.push({
                  type: "page",
                  title: txt(q("h2", ch)),
                  href: "/?pag=" + pg[0] + "#" + ch.id,
                  sub: pg[1] + " \u00b7 " + txt(q(".wg-ch-title span", ch)),
                  icon: pg[2],
                  kw: qa("h3, h4, .wg-rules b, .wg-kcard b", ch).map(txt).join(" "),
                });
              });
            })
            .catch(function () {});
        }),
      );
      var secs = fetchDoc("/").then(function (doc) {
        qa(".board .big_list > li[id]", doc).forEach(function (li) {
          var cat = li.closest(".skin_tbl"),
            row = secRow(li, cat ? txt(q(".mtitle", cat)) : "");
          if (row) idx.sections.push(row);
        });
        var main = idx.sections.filter(function (x) {
          return x.topics > 0 || x.subs;
        });
        return pool(main, 4, function (sec) {
          return fetchDoc(sec.href).then(function (doc) {
            var subs = qa(".big_list > li[id]", doc)
              .filter(function (li) {
                return /^f\d+/.test(li.id);
              })
              .map(function (li) {
                return secRow(li, sec.title);
              })
              .filter(Boolean);
            idx.sections = idx.sections.concat(subs);
            idx.topics = idx.topics.concat(topicRows(doc, sec));
            return pool(
              subs.filter(function (x) {
                return x.topics > 0;
              }),
              3,
              function (sub) {
                return fetchDoc(sub.href).then(function (d2) {
                  idx.topics = idx.topics.concat(topicRows(d2, sub));
                });
              },
            );
          });
        });
      });
      return Promise.all([book, secs]).then(function () {
        var seen = {};
        idx.topics = idx.topics.filter(function (x) {
          var k = (x.href.match(/[?&]t=(\d+)/) || [])[1];
          if (!k || seen[k]) return false;
          seen[k] = 1;
          return true;
        });
        store("wg-fn3", idx);
        return idx;
      });
    }
    function roster() {
      var hit = store("wg-roster");
      if (hit && hit.list && hit.t > Date.now() - 18e5) return Promise.resolve(hit.list);
      return memberIds()
        .then(apiUsers)
        .then(function (users) {
          var list = users
            .filter(function (u) {
              return !+u.banned && !isHiddenUser(u.nickname);
            })
            .map(function (u) {
              return {
                type: "user",
                title: u.nickname,
                href: "/?act=Profile" + AMP + "MID=" + u.id,
                sub: tcGroup(u, "Nuovo arrivato"),
                ava: u.avatar || "",
                cls: (u.group && u.group["class"]) || "",
              };
            });
          store("wg-roster", { t: Date.now(), list: list });
          return list;
        });
    }
    function inPage(qq) {
      if (d.body.id !== "topic" || qq.length < 3) return [];
      var out = [];
      qa(".topic li.post").forEach(function (post) {
        var c = q(".color", post);
        if (!c) return;
        var text = (c.innerText || c.textContent).replace(/\s+/g, " ").trim(),
          i = fold(text).indexOf(qq);
        if (i < 0) return;
        out.push({
          type: "here",
          title: txt(q(".al-pc-pic:not(.al-pc-nopic)~.al-pc-name span", post)) || txt(q(".nick", post)) || "Messaggio",
          href: "#",
          snip: (i > 60 ? "\u2026" : "") + text.slice(Math.max(0, i - 60), i + qq.length + 80) + "\u2026",
          post: post,
        });
      });
      return out;
    }
    function score(it, toks) {
      var t = fold(it.title),
        hay = fold((it.sub || "") + " " + (it.desc || "") + " " + (it.kw || "")),
        sc = 0;
      for (var i = 0; i < toks.length; i++) {
        var k = toks[i],
          p = t.indexOf(k);
        if (p === 0) sc += 6;
        else if (p > 0) sc += t.charAt(p - 1) === " " ? 4 : 2;
        else if (hay.indexOf(k) > -1) sc += 1;
        else return 0;
      }
      return sc;
    }
    function mark(text, toks) {
      var f = fold(text),
        out = "",
        i = 0,
        hits = [];
      toks.forEach(function (k) {
        var p = f.indexOf(k);
        if (p > -1) hits.push([p, p + k.length]);
      });
      hits
        .sort(function (a, b) {
          return a[0] - b[0];
        })
        .forEach(function (h) {
          if (h[0] < i) return;
          out += esc(text.slice(i, h[0])) + "<mark>" + esc(text.slice(h[0], h[1])) + "</mark>";
          i = h[1];
        });
      return out + esc(text.slice(i));
    }
    function fnRow(it, i, toks) {
      var sub = it.sub || "",
        extra = "",
        ico,
        acc = "";
      if (it.type === "user")
        ico = '<span class="wg-fn-ava">' + (isUrl(it.ava) ? '<img src="' + esc(it.ava) + '" alt="">' : esc(it.title.charAt(0))) + "</span>";
      else
        ico =
          '<span class="wg-fn-ico">' +
          svg(it.type === "section" ? "shield" : it.type === "topic" ? "scroll" : it.type === "here" ? "chat" : it.icon || "book", 16) +
          "</span>";
      if (it.type === "section") {
        var fid = (it.href.match(/[?&]f=(\d+)/) || [])[1],
          cfg = C.sections && C.sections["f" + fid];
        if (cfg && cfg.acc) acc = ' style="--acc: ' + esc(cfg.acc) + '"';
        if (it.topics) sub += (sub ? " \u00b7 " : "") + it.topics + (it.topics === 1 ? " discussione" : " discussioni");
        if (fid)
          extra =
            '<a class="wg-fn-new" href="/?act=Post' +
            AMP +
            "CODE=00" +
            AMP +
            "f=" +
            fid +
            '" title="Apri una nuova discussione qui">' +
            svg("plus", 12) +
            "<span>Nuova</span></a>";
      }
      if (it.type === "topic" && it.when) sub += " \u00b7 " + it.when;
      return (
        '<div class="wg-fn-row wg-fn-' +
        it.type +
        '" data-i="' +
        i +
        '" role="option"' +
        acc +
        '><a class="wg-fn-main" href="' +
        esc(it.href || "#") +
        '">' +
        ico +
        '<span class="wg-fn-txt"><b class="' +
        esc(it.cls || "") +
        '">' +
        (it.type === "here" ? esc(it.title) : mark(it.title, toks)) +
        "</b>" +
        "<small>" +
        (it.type === "here" ? mark(it.snip, toks) : esc(sub)) +
        "</small></span></a>" +
        extra +
        "</div>"
      );
    }
    function fnRender() {
      if (!FN.el) return;
      var raw = q(".wg-fn-input", FN.el).value.trim(),
        qq = fold(raw),
        toks = qq.split(/\s+/).filter(Boolean);
      var idx = FN.idx || { sections: [], topics: [], pages: [], users: [] },
        groups = [],
        all = FN.scope === "all";
      function add(type, label, items, limit) {
        if (!all && FN.scope !== type) return;
        if (items.length) groups.push([label, items.slice(0, all ? limit : 60)]);
      }
      function find(arr) {
        return arr
          .map(function (it) {
            return [score(it, toks), it];
          })
          .filter(function (x) {
            return x[0];
          })
          .sort(function (a, b) {
            return b[0] - a[0];
          })
          .map(function (x) {
            return x[1];
          });
      }
      if (!toks.length) {
        add(
          "page",
          "Vai a",
          idx.pages
            .filter(function (p) {
              return p.sub === "Pagina";
            })
            .concat(
              all
                ? []
                : idx.pages.filter(function (p) {
                    return p.sub !== "Pagina";
                  }),
            ),
          12,
        );
        if (all || FN.scope === "section") {
          var cats = {},
            order = [];
          idx.sections.forEach(function (x) {
            var c = x.sub || "Sezioni";
            if (!cats[c]) {
              cats[c] = [];
              order.push(c);
            }
            cats[c].push(x);
          });
          order.forEach(function (c) {
            groups.push([c, cats[c]]);
          });
        }
        add(
          "topic",
          "Discussioni recenti",
          idx.topics.slice().sort(function (a, b) {
            return parseWhen(b.when) - parseWhen(a.when);
          }),
          6,
        );
        add("user", "Personaggi", idx.users || [], 0);
      } else {
        add("section", "Sezioni", find(idx.sections), 6);
        add("topic", "Discussioni", find(idx.topics), 8);
        add("user", "Personaggi", find(idx.users || []), 6);
        add("page", "Pagine e regolamento", find(idx.pages), 5);
        if (d.body.id === "topic") add("here", "In questa pagina", inPage(qq), 6);
      }
      FN.items = [];
      var html = groups
        .filter(function (g) {
          return g[1].length;
        })
        .map(function (g) {
          return (
            '<div class="wg-fn-group"><h6>' +
            esc(g[0]) +
            "</h6>" +
            g[1]
              .map(function (it) {
                return fnRow(it, FN.items.push(it) - 1, toks);
              })
              .join("") +
            "</div>"
          );
        })
        .join("");
      if (!html)
        html =
          '<p class="wg-fn-empty">' +
          (FN.loading
            ? "Sto interrogando le stelle\u2026"
            : FN.scope === "here" && qq.length < 3
              ? "Scrivi almeno 3 lettere per cercare nei messaggi di questa pagina."
              : toks.length
                ? "Nessun risultato per \u201c" + esc(raw) + "\u201d."
                : "Niente da mostrare, per ora.") +
          "</p>";
      q(".wg-fn-list", FN.el).innerHTML = html;
      if (FN.sel >= FN.items.length) FN.sel = 0;
      fnHi(false);
    }
    function fnHi(scroll) {
      qa(".wg-fn-row", FN.el).forEach(function (r) {
        var on = +r.getAttribute("data-i") === FN.sel;
        r.classList.toggle("sel", on);
        if (on && scroll) r.scrollIntoView({ block: "nearest" });
      });
    }
    function fnHere(it) {
      fnClose();
      it.post.scrollIntoView({ behavior: "smooth", block: "center" });
      it.post.classList.add("wg-flash");
      setTimeout(function () {
        it.post.classList.remove("wg-flash");
      }, 2400);
    }
    function fnEnter(newTab) {
      var it = FN.items[FN.sel];
      if (!it) return;
      if (it.type === "here") {
        fnHere(it);
        return;
      }
      var a = q('.wg-fn-row[data-i="' + FN.sel + '"] .wg-fn-main', FN.el);
      if (a) a.dispatchEvent(new MouseEvent("click", { bubbles: false, cancelable: true, ctrlKey: !!newTab, metaKey: !!newTab }));
    }
    function fnLoad(force) {
      if (force) {
        store("wg-fn3", {});
        store("wg-roster", {});
        FN.idx = null;
      }
      if (FN.idx || FN.loading) return;
      var st = q(".wg-fn-state", FN.el);
      st.textContent = "Sto interrogando le stelle\u2026";
      FN.el.classList.add("is-loading");
      FN.loading = Promise.all([
        buildIndex(),
        roster().catch(function () {
          return [];
        }),
      ])
        .then(function (r) {
          FN.idx = r[0];
          FN.idx.users = r[1];
          st.textContent = "Indice delle " + new Date(FN.idx.t).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
        })
        .catch(function () {
          st.textContent = "Indice non disponibile";
        })
        .then(function () {
          FN.loading = null;
          FN.el.classList.remove("is-loading");
          fnRender();
        });
    }
    function fnBuild() {
      var el = d.createElement("div"),
        scopes = FN_SCOPES.filter(function (x) {
          return x[0] !== "here" || d.body.id === "topic";
        });
      el.className = "wg-fn";
      el.style.zIndex = "99000";
      el.setAttribute("role", "dialog");
      el.setAttribute("aria-label", "Cerca su Lilac & Gooseberries");
      el.innerHTML =
        '<div class="wg-fn-back"></div><div class="wg-fn-box">' +
        '<div class="wg-fn-head">' +
        svg("search", 18) +
        '<input class="wg-fn-input" type="text" placeholder="Cerca sezioni, discussioni, personaggi\u2026" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></div>' +
        '<div class="wg-fn-scopes">' +
        scopes
          .map(function (x, i) {
            return '<button type="button" data-scope="' + x[0] + '"' + (i ? "" : ' class="on"') + ">" + x[1] + "</button>";
          })
          .join("") +
        "</div>" +
        '<div class="wg-fn-list" role="listbox"></div>' +
        '<div class="wg-fn-foot"><span><kbd>\u2191</kbd><kbd>\u2193</kbd> scegli <kbd>Invio</kbd> apri <kbd>Tab</kbd> filtro</span>' +
        '<span><i class="wg-fn-state"></i><button type="button" class="wg-fn-refresh">Aggiorna</button></span></div></div>';
      d.body.appendChild(el);
      FN.el = el;
      var inp = q(".wg-fn-input", el),
        list = q(".wg-fn-list", el);
      function setScope(b) {
        FN.scope = b.getAttribute("data-scope");
        qa("[data-scope]", el).forEach(function (x) {
          x.classList.toggle("on", x === b);
        });
        FN.sel = 0;
        fnRender();
      }
      inp.addEventListener("input", function () {
        FN.sel = 0;
        fnRender();
      });
      inp.addEventListener("keydown", function (e) {
        var n = FN.items.length;
        if ((e.key === "ArrowDown" || e.key === "ArrowUp") && n) {
          e.preventDefault();
          FN.sel = (FN.sel + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
          fnHi(true);
        } else if (e.key === "Enter") {
          e.preventDefault();
          fnEnter(e.ctrlKey || e.metaKey);
        } else if (e.key === "Tab") {
          e.preventDefault();
          var bs = qa("[data-scope]", el),
            cur = bs
              .map(function (b) {
                return b.getAttribute("data-scope");
              })
              .indexOf(FN.scope);
          setScope(bs[(cur + (e.shiftKey ? -1 : 1) + bs.length) % bs.length]);
        }
      });
      q(".wg-fn-back", el).addEventListener("click", fnClose);
      q(".wg-fn-refresh", el).addEventListener("click", function () {
        fnLoad(true);
        inp.focus();
      });
      q(".wg-fn-scopes", el).addEventListener("click", function (e) {
        var b = e.target.closest("[data-scope]");
        if (b) {
          setScope(b);
          inp.focus();
        }
      });
      list.addEventListener("click", function (e) {
        var row = e.target.closest("[data-i]"),
          it = row && FN.items[+row.getAttribute("data-i")];
        if (!it) return;
        if (it.type === "here") {
          e.preventDefault();
          fnHere(it);
        } else if (!e.target.closest("a")) {
          FN.sel = +row.getAttribute("data-i");
          fnEnter(e.ctrlKey || e.metaKey);
        }
      });
      list.addEventListener("mousemove", function (e) {
        var row = e.target.closest("[data-i]");
        if (row && +row.getAttribute("data-i") !== FN.sel) {
          FN.sel = +row.getAttribute("data-i");
          fnHi(false);
        }
      });
    }
    function goTo(url) {
      var a = d.createElement("a");
      a.setAttribute("href", url);
      d.body.appendChild(a);
      a.dispatchEvent(new MouseEvent("click", { bubbles: false, cancelable: true }));
    }
    function fnOpen(text) {
      if (W.BASE) {
        goTo(W.BASE + "/#cerca");
        return;
      }
      if (!FN.el) fnBuild();
      var inp = q(".wg-fn-input", FN.el);
      FN.el.classList.add("on");
      d.documentElement.classList.add("wg-fn-open");
      inp.value = text || "";
      FN.sel = 0;
      fnLoad(false);
      fnRender();
      setTimeout(function () {
        inp.focus();
        inp.select();
      }, 40);
    }
    function fnClose() {
      if (!FN.el) return;
      FN.el.classList.remove("on");
      d.documentElement.classList.remove("wg-fn-open");
    }
    function buildFastNav() {
      d.addEventListener("keydown", function (e) {
        var tag = (e.target && e.target.tagName) || "",
          typing = /input|textarea|select/i.test(tag) || (e.target && e.target.isContentEditable);
        var open = FN.el && FN.el.classList.contains("on");
        if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === "k" || e.key === "K")) {
          e.preventDefault();
          if (open) fnClose();
          else fnOpen();
        } else if (e.key === "/" && !typing && !open) {
          e.preventDefault();
          fnOpen();
        } else if (e.key === "Escape" && open) fnClose();
      });
      qa(".menuwrap form").forEach(function (f) {
        if (f.id === "loginForm" || q("input[type=password]", f)) return;
        var inp = q("input[type=search], input[name=keyword], input[name=q], input[type=text], input:not([type])", f);
        if (!inp || f.getAttribute("data-wg")) return;
        f.setAttribute("data-wg", "1");
        f.classList.add("wg-fn-trigger");
        inp.setAttribute("readonly", "readonly");
        inp.setAttribute("placeholder", "Cerca\u2026");
        inp.insertAdjacentHTML("afterend", '<kbd class="wg-fn-kbd">Ctrl K</kbd>');
        f.addEventListener("submit", function (e) {
          e.preventDefault();
          fnOpen();
        });
        inp.addEventListener("mousedown", function (e) {
          e.preventDefault();
          fnOpen();
        });
        inp.addEventListener("focus", function () {
          inp.blur();
          fnOpen();
        });
      });
      qa('a[href*="act=Search"]')
        .filter(function (a) {
          return (a.getAttribute("href") || "").indexOf("CODE") < 0;
        })
        .forEach(function (a) {
          a.addEventListener("click", function (e) {
            e.preventDefault();
            fnOpen();
          });
        });
      if (location.hash === "#cerca") {
        if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
        fnOpen();
      }
    }
    function buildGuestBar() {
      var f = d.getElementById("loginForm");
      if (!f || f.getAttribute("data-wg")) return;
      f.setAttribute("data-wg", "1");
      f.classList.add("wg-login");
      f.setAttribute("autocomplete", "on");
      var el = f.elements,
        u = el.UserName,
        p = el.PassWord,
        us = el.UserSafe;
      if (u) {
        if (/nick|mail/i.test(u.value)) u.value = "";
        ["onfocus", "onblur"].forEach(function (k) {
          u.removeAttribute(k);
        });
        u.setAttribute("placeholder", "Nome o email");
        u.setAttribute("autocomplete", "username");
        u.setAttribute("aria-label", "Nome o email");
        u.classList.add("wg-li-in");
      }
      if (p) {
        p.removeAttribute("onblur");
        p.style.display = "";
        p.setAttribute("placeholder", "Password");
        p.setAttribute("autocomplete", "current-password");
        p.setAttribute("aria-label", "Password");
        p.classList.add("wg-li-in");
      }
      if (el.PassSafe) el.PassSafe.remove();
      d.addEventListener(
        "submit",
        function (e) {
          if (e.target === f && us && u) us.value = u.value ? 1 : 0;
        },
        true,
      );
      var sub = q("input[type=submit]", f);
      if (sub) {
        sub.value = "Entra";
        sub.classList.add("wg-li-go");
      }
      var reg = q("a em", f);
      if (reg) {
        reg.parentNode.classList.add("wg-login-reg");
        reg.textContent = "Registrati";
      }
      qa(".login_with .btn-social:not(.login-dropdown) > span", f.parentNode).forEach(function (sp) {
        var img = q("img", sp),
          b = sp.parentNode;
        b.setAttribute("title", "Accedi con " + (b.getAttribute("data-service") || ""));
        if (img) sp.innerHTML = img.outerHTML;
      });
      var tg = q(".login_with .login-dropdown", f.parentNode);
      if (tg) {
        tg.setAttribute("title", "Altri modi per accedere");
        tg.innerHTML = svg("down", 12);
      }
      f.insertAdjacentHTML("beforebegin", '<span class="wg-guest-hi"><small>Benvenuto,</small><b>viandante</b></span>');
    }
    if (d.body.classList.contains("guest")) W.safe(buildGuestBar);
    W.safe(buildFastNav);
  }
  if (window.WG && window.WG.ready) run(window.WG);
  else (window.WG_PLUGINS = window.WG_PLUGINS || []).push(run);
})();
(function () {
  function run(W) {
    if (W.alDone) return;
    W.alDone = true;
    var C = W.C || {},
      d = document,
      q = W.q,
      qa = W.qa,
      txt = W.txt,
      esc = W.esc,
      AMP = W.AMP || "&";
    var BID = d.body.id;
    var AL = window.NR,
      VILL = AL.VILL,
      NUKE = AL.NUKE,
      NONE = AL.NONE,
      STATS = AL.STATS,
      fold = AL.fold,
      num = AL.num,
      prof = AL.prof,
      villageOf = AL.villageOf,
      villageByText = AL.villageByText,
      crest = AL.crest,
      ago = AL.ago,
      statVals = AL.statVals,
      radar = AL.radar,
      snum = AL.snum,
      sgn = AL.sgn;
    function store(k, v) {
      try {
        if (arguments.length > 1) localStorage.setItem(k, v);
        else return localStorage.getItem(k);
      } catch (e) {}
      return null;
    }
    function getDoc(url, ttl) {
      var key = "al-doc:" + url,
        now = Date.now(),
        hit = null;
      try {
        hit = JSON.parse(sessionStorage.getItem(key) || "null");
      } catch (e) {}
      if (hit && hit.t > now - (ttl || 9e4)) return Promise.resolve(new DOMParser().parseFromString(hit.h, "text/html"));
      return fetch(url, { credentials: "same-origin" })
        .then(W.decodePage)
        .then(function (html) {
          try {
            sessionStorage.setItem(key, JSON.stringify({ t: now, h: html }));
          } catch (e) {}
          return new DOMParser().parseFromString(html, "text/html");
        });
    }
    function rowInfo(li, place) {
      var web = q(".web a", li),
        zz = q(".zz", li);
      if (!web || !zz) return null;
      var whenEl = q(".when", zz),
        when = whenEl ? txt(whenEl) : "";
      if (!when) return null;
      var whoA = q(".who a", zz),
        whereA = q(".where a", zz),
        whenA = q(".when a", zz);
      var isTopic = /(^| )t[0-9]+/.test(li.className);
      var r = {
        title: isTopic ? txt(web) : whereA ? txt(whereA) : "",
        href: isTopic ? (whenA ? whenA.getAttribute("href") : web.getAttribute("href")) : whereA ? whereA.getAttribute("href") : "",
        place: isTopic ? place || "" : txt(web),
        who: whoA ? txt(whoA) : "",
        whoHref: whoA ? whoA.getAttribute("href") : "",
        when: when,
        t: W.parseWhen(when) || 0,
      };
      return r.href ? r : null;
    }
    function feedItem(r) {
      return (
        '<a class="al-fi" href="' +
        esc(r.href) +
        '">' +
        W.avatarBox({ who: r.who || "?", whoHref: r.whoHref || "" }) +
        '<span class="al-fi-txt"><b>' +
        esc(r.title || "Discussione") +
        "</b><small>" +
        (r.place ? esc(r.place) : "") +
        (r.place && r.who ? " · " : "") +
        (r.who ? "di " + esc(r.who) : "") +
        "</small></span><time>" +
        esc(ago(r.t)) +
        "</time></a>"
      );
    }
    function pool(v) {
      var s = String(v || ""),
        m = s.match(/([0-9]+)[^0-9]+([0-9]+)/);
      if (m) return { cur: +m[1], max: +m[2] };
      var n = num(s);
      return isNaN(n) ? null : { cur: n, max: 100 };
    }
    function fact(f) {
      return "<div><dt>" + f[0] + "</dt><dd>" + esc(f[1]) + "</dd></div>";
    }
    function natura(c) {
      return c.natura
        ? '<p class="al-nat">' +
            c.natura
              .split(/[,;\/]+/)
              .map(function (x) {
                x = x.trim();
                return x ? "<i>" + esc(x) + "</i>" : "";
              })
              .join("") +
            "</p>"
        : "";
    }
    function charName(c) {
      return c.nome || "";
    }
    function drawer() {
      if (d.body.classList.contains("guest") || q("#al-side")) return;
      var me = W.myId();
      if (!me) return;
      var side = d.createElement("aside");
      side.id = "al-side";
      side.className = "al-side";
      side.setAttribute("aria-label", "Il Diario");
      side.innerHTML =
        '<div class="al-side-head"><span>Il Diario</span><button type="button" class="al-side-x" aria-label="Chiudi">&times;</button></div><div class="al-side-body"><p class="al-muted">Caricamento…</p></div>';
      var tab = d.createElement("button");
      tab.type = "button";
      tab.id = "al-side-tab";
      tab.className = "al-side-tab";
      tab.setAttribute("aria-controls", "al-side");
      tab.innerHTML = '<span class="al-tab-k">\u2726</span><span class="al-tab-l">Il Diario</span>';
      d.body.appendChild(side);
      d.body.appendChild(tab);
      function set(open) {
        d.body.classList.toggle("al-side-open", open);
        tab.setAttribute("aria-expanded", String(open));
        store("al-side", open ? "1" : "0");
      }
      set(store("al-side") === "1");
      tab.addEventListener("click", function () {
        set(!d.body.classList.contains("al-side-open"));
      });
      q(".al-side-x", side).addEventListener("click", function () {
        set(false);
      });
      d.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && d.body.classList.contains("al-side-open")) set(false);
      });
      var done = function (c) {
        W.safe(function () {
          fillSide(side, tab, c || {});
        });
      };
      if (window.OLF_PG)
        W.safe(function () {
          window.OLF_PG.portfolio(side, tab);
        });
      else if (W.getChar)
        W.getChar(me).then(done, function () {
          done(null);
        });
      else done(null);
    }
    function fillSide(side, tab, c) {
      var body = q(".al-side-body", side),
        sheet = c.sheet;
      if (!sheet) {
        body.innerHTML =
          '<div class="al-me-pic al-me-empty-pic">' +
          crest(NONE, "al-crest-big") +
          "</div>" +
          '<div class="al-me-empty"><b>Nessun personaggio, ancora</b><p>Il tuo personaggio prende vita con la scheda: ritratto, razza, professione e statistiche compariranno qui.</p>' +
          '<a class="al-btn al-btn-main" href="/?f=65123483">Crea la scheda</a></div>';
        return;
      }
      var v = villageOf(c) || NONE;
      side.style.setProperty("--vc", v.c);
      tab.style.setProperty("--vc", v.c);
      q(".al-tab-k", tab).textContent = v.kanji;
      var name = charName(c) || sheet.title || "Senza nome";
      var h =
        '<div class="al-me-pic">' +
        (W.isUrl(c.ritratto) ? '<img src="' + esc(c.ritratto) + '" alt="">' : '<span class="al-me-ph">' + esc(name.charAt(0)) + "</span>") +
        (v.name ? crest(v) : "") +
        "</div>";
      h += '<div class="al-me-name"><b>' + esc(name) + "</b><small>" + esc([c.alias, c.ruolo].filter(Boolean).join(" · ")) + "</small></div>";
      if (!sheet.ok) h += '<p class="al-me-wait">Scheda in attesa di approvazione</p>';
      var age = c.eta ? (/^[0-9]+$/.test(String(c.eta).trim()) ? String(c.eta).trim() + " anni" : c.eta) : "";
      var facts = [
        ["Razza", c.regno],
        ["Professione", v.name || c.villaggio],
        ["Scuola", window.wzSchool ? window.wzSchool(c) : c.ala],
        ["Patria", c.natale],
        ["Famiglia", c.casata],
        ["Rango", c.grado],
        ["Età", age],
      ].filter(function (f) {
        return f[1];
      });
      if (facts.length) h += '<dl class="al-facts">' + facts.map(fact).join("") + "</dl>";
      var st = AL.statTiles(c, true);
      if (st) h += '<div class="al-me-sh">Statistiche</div>' + st;
      if (c.firma) h += '<div class="al-me-sh">Abilit&agrave; esclusiva</div><p class="al-me-txt">' + esc(c.firma) + "</p>";
      if (c.talenti) h += '<div class="al-me-sh">Magia</div><p class="al-me-txt">' + esc(c.talenti) + "</p>";
      if (c.citazione) h += '<blockquote class="al-me-q">' + esc(c.citazione) + "</blockquote>";
      h += '<div class="al-me-btns"><a class="al-btn" href="' + esc(sheet.href) + '">Apri la scheda</a></div>';
      body.innerHTML = h;
    }
    function home() {
      if (BID !== "board") return;
      var board = q("ul.board");
      if (!board) return;
      var summit = q("#al-summit");
      if (summit) {
        var cat = qa(".board > li.skin_tbl").filter(function (c) {
          return /quattro nazioni/.test(fold(txt(q(".mtitle", c))));
        })[0];
        if (cat) {
          cat.classList.add("al-realm");
          var hold = q(".mainbg", cat) || cat;
          hold.appendChild(summit);
        }
      }
      summitFeed();
      fitStage();
      registry();
    }
    var NAT = {};
    function nationRows(fid) {
      if (NAT[fid]) return NAT[fid];
      var v = null;
      VILL.forEach(function (x) {
        if (x.f === fid) v = x;
      });
      return (NAT[fid] = getDoc("/?f=" + fid, 18e4).then(function (doc) {
        var rows = [],
          seen = {};
        qa(".big_list > li", doc).forEach(function (li) {
          var r = rowInfo(li, v ? v.land : "");
          if (r) rows.push(r);
        });
        rows.sort(function (a, b) {
          return b.t - a.t;
        });
        return rows
          .filter(function (r) {
            if (seen[r.title + r.href]) return false;
            seen[r.title + r.href] = 1;
            return true;
          })
          .slice(0, 3);
      }));
    }
    function summitFeed() {
      qa("#al-summit .al-plate").forEach(function (p) {
        ["mouseenter", "focus"].forEach(function (ev) {
          p.addEventListener(ev, function () {
            setTimeout(function () {
              nationFeed(p.getAttribute("data-f"));
            }, 0);
          });
        });
      });
    }
    function nationFeed(fid) {
      var core = q("#al-summit .al-core");
      if (!core || !fid) return;
      var box = q(".al-core-feed", core);
      if (!box) {
        box = d.createElement("div");
        box.className = "al-core-feed";
        core.insertBefore(box, q(".al-core-foot", core));
      }
      box.setAttribute("data-f", fid);
      box.innerHTML = '<div class="al-cf-h">Ultime giocate</div><p class="al-muted">Caricamento…</p>';
      nationRows(fid)
        .then(function (rows) {
          if (box.getAttribute("data-f") !== fid || !box.isConnected) return;
          box.innerHTML =
            '<div class="al-cf-h">Ultime giocate</div>' +
            (rows.length ? rows.map(feedItem).join("") : '<p class="al-muted">Nessuna giocata ancora: la prima pagina di questa storia è tua.</p>');
          W.loadAvatars(box);
        })
        .catch(function () {});
    }
    function fitStage() {
      var st = q("#al-summit .al-stage");
      if (!st) return;
      function fit() {
        if (window.innerWidth <= 860) {
          st.style.zoom = "";
          return;
        }
        var w = st.parentNode.clientWidth;
        st.style.zoom = w && w < 1000 ? (w / 1000).toFixed(3) : "";
      }
      fit();
      window.addEventListener("resize", fit);
    }
    function avaLink(id, nick) {
      var href = prof(id);
      return '<a class="al-on" href="' + href + '" title="' + esc(nick) + '">' + W.avatarBox({ who: nick || "?", whoHref: href }) + "</a>";
    }
    function registry() {
      var st = q("ul.stats");
      if (!st || q("#al-registry")) return;
      var lis = qa(":scope > li", st),
        info = lis[1] || lis[0];
      var sec = d.createElement("section");
      sec.className = "al-registry";
      sec.id = "al-registry";
      sec.innerHTML =
        '<header class="al-sec-head"><span class="al-kick">Registro di Cintra</span><h2 class="al-h2">Cintra, in cifre</h2></header>' +
        '<div class="al-reg-grid">' +
        '<div class="al-reg-col"></div>' +
        '<div class="al-reg-col"><h3 class="al-box-h">Personaggi per professione</h3><div class="al-pop"><p class="al-muted">Censimento in corso…</p></div></div>' +
        '<div class="al-reg-col"><h3 class="al-box-h">Gruppi</h3><div class="al-groups"><p class="al-muted">Caricamento…</p></div></div></div>';
      var old = q("section.wg-stats");
      if (old && old.parentNode) old.parentNode.insertBefore(sec, old);
      else st.parentNode.insertBefore(sec, st);
      W.loadAvatars(sec);
      var go = function () {
        W.safe(function () {
          census(q(".al-pop", sec));
          groups(q(".al-groups", sec));
        });
      };
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(
          function (es) {
            if (es[0].isIntersecting) {
              io.disconnect();
              go();
            }
          },
          { rootMargin: "300px" },
        );
        io.observe(sec);
      } else go();
    }
    function census(box) {
      if (!W.sheetIndex || !W.getChar) {
        box.innerHTML = "";
        return;
      }
      (window.OLF_PG ? window.OLF_PG.all() : Promise.resolve([]))
        .then(function (chars) {
          var counts = {},
            total = 0;
          chars.forEach(function (c) {
            var v = c && villageOf(c);
            if (!v) return;
            counts[v.k] = (counts[v.k] || 0) + 1;
            total++;
          });
          var list = VILL.slice(0, 5).concat(
            VILL.slice(5)
              .concat([NUKE])
              .filter(function (v) {
                return counts[v.k];
              }),
          );
          var max = Math.max.apply(
            null,
            list
              .map(function (v) {
                return counts[v.k] || 0;
              })
              .concat([1]),
          );
          box.innerHTML =
            list
              .map(function (v) {
                var n = counts[v.k] || 0;
                return (
                  '<div class="al-pop-row" style="--vc:' +
                  v.c +
                  '"><span class="al-pop-k">' +
                  glyphOf(v) +
                  '</span><span class="al-pop-name">' +
                  esc(v.name) +
                  '</span><span class="al-pop-bar"><i style="width:' +
                  ((n / max) * 100).toFixed(0) +
                  '%"></i></span><b>' +
                  n +
                  "</b></div>"
                );
              })
              .join("") +
            '<small class="al-muted al3-stat">' +
            (total ? "<b>" + total + "</b> personaggi con scheda approvata" : "Nessuna scheda approvata, per ora.") +
            "</small>";
        })
        .catch(function () {
          box.innerHTML = '<p class="al-muted">Censimento non disponibile.</p>';
        });
    }
    function groups(box) {
      if (!W.memberIds || !W.apiUsers) {
        box.innerHTML = "";
        return;
      }
      W.memberIds()
        .then(function (ids) {
          return W.apiUsers(ids);
        })
        .then(function (users) {
          var map = {},
            order = [];
          (users || []).forEach(function (u) {
            if (+u.banned || (W.isHiddenUser && W.isHiddenUser(u.nickname))) return;
            var g = tcGroup(u, "Nuovi arrivati");
            if (!map[g]) {
              map[g] = { name: g, cls: (u.group && u.group["class"]) || "", users: [] };
              order.push(g);
            }
            map[g].users.push(u);
          });
          if (!order.length) {
            box.innerHTML = '<p class="al-muted">Nessun gruppo da mostrare.</p>';
            return;
          }
          box.innerHTML = order
            .map(function (g) {
              var x = map[g];
              return (
                '<div class="al-group"><div class="al-group-h"><b class="' +
                esc(x.cls) +
                '">' +
                esc(x.name) +
                "</b><span>" +
                x.users.length +
                "</span></div>" +
                '<div class="al-on-list">' +
                x.users
                  .slice(0, 12)
                  .map(function (u) {
                    return avaLink(u.id, u.nickname);
                  })
                  .join("") +
                "</div></div>"
              );
            })
            .join("");
          W.loadAvatars(box);
        })
        .catch(function () {
          box.innerHTML = '<p class="al-muted">Gruppi non disponibili.</p>';
        });
    }
    function partners() {
      if (q("#al-partners") || d.body.classList.contains("guest")) return;
      var list = (C.partners || []).filter(function (p) {
        return p && p.link;
      });
      var cells = list
        .map(function (p) {
          return (
            '<a class="al-pt" href="' +
            esc(p.link) +
            '" target="_blank" rel="noopener" title="' +
            esc(p.nome || "") +
            '">' +
            (p.banner
              ? '<img src="' + esc(p.banner) + '" alt="' + esc(p.nome || "Forum partner") + '" loading="lazy">'
              : "<span>" + esc(p.nome || p.link) + "</span>") +
            "</a>"
          );
        })
        .join("");
      for (var i = list.length; i < 6; i++) cells += '<a class="al-pt al-pt-empty" href="/?f=65102894"><span>Il tuo banner qui</span></a>';
      var sec = d.createElement("section");
      sec.id = "al-partners";
      sec.className = "al-partners";
      sec.innerHTML =
        '<div class="al-pt-head"><span class="al-kick">Alleanze</span><h3>Forum partner</h3><a href="/?f=65102894">Richiedi l’affiliazione</a></div><div class="al-pt-grid">' +
        cells +
        "</div>";
      var cont = q(".container");
      if (cont) cont.appendChild(sec);
      else d.body.appendChild(sec);
    }
    function tint() {
      if (BID !== "topic" && BID !== "forum") return;
      var v = villageByText(txt(q("ul.nav")) + " | " + d.title);
      if (v) {
        d.body.classList.add("al-tinted");
        d.documentElement.style.setProperty("--al-acc", v.c);
      }
      if (BID === "topic") {
        var mt = q(".topic table.mback .mtitle"),
          secs = qa("ul.nav a"),
          sec = secs.length > 1 ? txt(secs[secs.length - 1]) : "";
        if (mt) mt.setAttribute("data-k", v ? v.kanji : "\u2726");
        if (mt && !q(".al-topic-kick", mt))
          mt.insertAdjacentHTML(
            "afterbegin",
            '<div class="al-topic-kick">' + (v ? crest(v, "al-crest-topic") : "") + (sec ? "<span>" + esc(sec) + "</span>" : "") + "</div>",
          );
      } else if (v) {
        var head = q(".wg-sec-head");
        if (head && !q(".al-crest", head)) head.insertAdjacentHTML("afterbegin", crest(v, "al-crest-head"));
      }
    }
    var JUMPS = [
      ["f65102892", "La Locanda", "I"],
      ["f65102896", "La Biblioteca", "II"],
      ["f65123541", "Cintra", "III"],
      ["f65123467", "I Regni del Nord", "IV"],
      ["f65123473", "Le Terre Antiche", "V"],
      ["f65123475", "Il Sud e l'Impero", "VI"],
      ["f65123477", "Strade e confini", "VII"],
      ["f65123479", "Fuori dal gioco", "VIII"],
      ["al-registry", "Cintra, in cifre", "\u2726"],
    ];
    function rail() {
      if (d.body.classList.contains("guest") || q("#al-rail")) return;
      var nav = d.createElement("nav");
      nav.id = "al-rail";
      nav.className = "al-rail";
      nav.setAttribute("aria-label", "Navigazione rapida");
      var h =
          '<a class="al-rail-btn al-rail-home" href="/" data-tip="Home" aria-label="Home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10 12 4l8 6v10H4zM9 20v-6h6v6"/></svg></a>',
        targets = [];
      if (BID === "board") {
        JUMPS.forEach(function (j) {
          var el = d.getElementById(j[0]);
          if (el && j[0].charAt(0) === "f") el = el.closest("li.skin_tbl");
          if (!el) return;
          targets.push(el);
          h +=
            '<button type="button" class="al-rail-btn al-rail-jump" data-i="' +
            (targets.length - 1) +
            '" data-tip="' +
            esc(j[1]) +
            '"><span>' +
            j[2] +
            "</span></button>";
        });
      }
      h +=
        '<button type="button" class="al-rail-btn al-rail-up" data-tip="Torna su"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg></button>';
      nav.innerHTML = h;
      d.body.appendChild(nav);
      nav.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest(".al-rail-btn") : null;
        if (!b) return;
        if (b.classList.contains("al-rail-up")) {
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        if (b.classList.contains("al-rail-home")) return;
        var t = targets[+b.getAttribute("data-i")];
        if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 76, behavior: "smooth" });
      });
      if (targets.length && "IntersectionObserver" in window) {
        var btns = qa(".al-rail-jump", nav);
        var io = new IntersectionObserver(
          function (es) {
            es.forEach(function (en) {
              var i = targets.indexOf(en.target);
              if (i > -1 && en.isIntersecting) {
                btns.forEach(function (x) {
                  x.classList.remove("is-on");
                });
                btns[i].classList.add("is-on");
              }
            });
          },
          { rootMargin: "-45% 0px -50% 0px" },
        );
        targets.forEach(function (t) {
          io.observe(t);
        });
      }
    }
    var CAST = 0;
    function cast() {
      if (q("#al-cast")) return;
      var a = d.createElement("aside");
      a.id = "al-cast";
      a.className = "al-cast";
      a.setAttribute("aria-label", "I personaggi di Lilac & Gooseberries");
      a.innerHTML =
        '<div class="al-side-head"><span>I personaggi di Lilac & Gooseberries</span><button type="button" class="al-side-x" aria-label="Chiudi">&times;</button></div><div class="al-cast-body"><p class="al-muted">Caricamento…</p></div>';
      d.body.appendChild(a);
      q(".al-side-x", a).addEventListener("click", function () {
        castToggle(false);
      });
      d.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && d.body.classList.contains("al-cast-open")) castToggle(false);
      });
      if (store("al-cast") === "1") castToggle(true);
    }
    function castToggle(open) {
      if (typeof open !== "boolean") open = !d.body.classList.contains("al-cast-open");
      d.body.classList.toggle("al-cast-open", open);
      store("al-cast", open ? "1" : "0");
      var b = q("#al-rail .al-rail-cast");
      if (b) b.classList.toggle("is-on", open);
      if (open && !CAST) {
        CAST = 1;
        fillCast(q("#al-cast .al-cast-body"));
      }
    }
    function fillCast(box) {
      if (!W.sheetIndex || !W.getChar) {
        box.innerHTML = "";
        return;
      }
      W.sheetIndex()
        .then(function (m) {
          var list = Object.keys(m || {})
            .map(function (k) {
              return m[k];
            })
            .filter(function (x) {
              return x && x.ok;
            });
          return Promise.all(
            list.map(function (x) {
              return W.getChar(x.mid).then(
                function (c) {
                  return { x: x, c: c || {} };
                },
                function () {
                  return { x: x, c: {} };
                },
              );
            }),
          );
        })
        .then(function (rows) {
          if (!rows.length) {
            box.innerHTML = '<p class="al-muted al-cast-empty">Nessuna scheda approvata, per ora.</p>';
            return;
          }
          var nm = function (r) {
            return charName(r.c) || r.x.title || "";
          };
          rows.sort(function (a, b) {
            return nm(a).localeCompare(nm(b));
          });
          var fame = rows.filter(function (r) {
              return r.x.fame;
            }),
            rest = rows.filter(function (r) {
              return !r.x.fame;
            });
          var item = function (r, big) {
            var c = r.c,
              v = villageOf(c) || NONE,
              name = nm(r);
            return (
              '<a class="al-ci' +
              (big ? " al-ci-fame" : "") +
              '" href="' +
              esc(r.x.href) +
              '" style="--vc:' +
              v.c +
              '"><span class="al-ci-pic">' +
              (W.isUrl(c.ritratto) ? '<img src="' + esc(c.ritratto) + '" alt="" loading="lazy">' : "<i>" + esc(name.charAt(0)) + "</i>") +
              "</span>" +
              '<span class="al-ci-txt"><b>' +
              esc(name) +
              "</b><small>" +
              [v.name, c.ruolo].filter(Boolean).map(esc).join(" · ") +
              "</small>" +
              (c.nick ? "<em>Interpretato da " + esc(c.nick) + "</em>" : "") +
              "</span>" +
              (v.name ? crest(v, "al-crest-sm") : "") +
              "</a>"
            );
          };
          box.innerHTML =
            (fame.length
              ? '<h3 class="al-box-h">Muro della fama</h3><div class="al-cast-fame">' +
                fame
                  .map(function (r) {
                    return item(r, true);
                  })
                  .join("") +
                "</div>"
              : "") +
            '<h3 class="al-box-h">Personaggi attivi <span class="al-cast-n">' +
            rest.length +
            '</span></h3><div class="al-cast-list">' +
            (rest.length
              ? rest
                  .map(function (r) {
                    return item(r);
                  })
                  .join("")
              : '<p class="al-muted">Tutti i personaggi attivi sono nel Muro della fama.</p>') +
            "</div>";
        })
        .catch(function () {
          box.innerHTML = '<p class="al-muted">Elenco non disponibile.</p>';
        });
    }
    function userIco() {
      var a = q(".wg-topbar ul.left > li:first-child > a");
      if (!a || q(".al-user-ico", a)) return;
      a.insertAdjacentHTML(
        "afterbegin",
        '<span class="wg-ico al-user-ico"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></span>',
      );
      a.setAttribute("title", "Il mio account");
    }
    function boot() {
      [userIco, drawer, home, tint, partners, rail].forEach(function (fn) {
        W.safe(fn);
      });
    }
    (W.after = W.after || []).push(boot);
  }
  if (window.WG && window.WG.ready) {
    run(window.WG);
    (window.WG.after || []).forEach(function (fn) {
      if (fn.name === "boot") window.WG.safe(fn);
    });
  } else (window.WG_PLUGINS = window.WG_PLUGINS || []).push(run);
})();
(function () {
  function run(W) {
    var C = W.C,
      d = document,
      q = W.q,
      qa = W.qa,
      txt = W.txt,
      esc = W.esc,
      svg = W.svg,
      store = W.store,
      isUrl = W.isUrl,
      AMP = W.AMP;
    var MARKS = new RegExp("[" + String.fromCharCode(768) + "-" + String.fromCharCode(879) + "]", "g");
    function fold(str) {
      return String(str || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(MARKS, "");
    }
    function catName(id) {
      var h = id ? q("#" + id + " .mtitle") : null;
      return h ? h.getAttribute("data-ghost") || txt(h) : "";
    }
    function isGame(r) {
      var n = fold(catName(r.cat));
      return (
        !!n &&
        (C.gameCategories || []).some(function (g) {
          return fold(g) === n;
        })
      );
    }
    function tagRows(ol) {
      var me = W.myId ? W.myId() : "",
        fresh = false;
      qa(":scope > li", ol).forEach(function (li) {
        if (li.getAttribute("data-wg")) return;
        li.setAttribute("data-wg", "1");
        fresh = true;
        Array.from(li.childNodes).forEach(function (n) {
          if (n.nodeType === 3 && !n.nodeValue.trim()) n.remove();
        });
        var nick = q(".nickname", li),
          mid = nick ? (nick.className.match(/user(\d+)/) || [])[1] || "" : "";
        li.classList.add("wg-tm");
        if (mid && mid === me) li.classList.add("wg-tm-me");
        li.insertAdjacentHTML(
          "afterbegin",
          '<span class="wg-ava"' +
            (nick ? ' data-user="' + esc(nick.getAttribute("href") || "") + '"' : "") +
            ">" +
            esc((txt(nick) || "?").charAt(0)) +
            "</span>",
        );
      });
      if (fresh && C.avatars && W.loadAvatars) W.loadAvatars(ol);
    }
    function buildHub() {
      var hub = q(".wg-hub");
      if (!hub || hub.getAttribute("data-wg")) return;
      hub.setAttribute("data-wg", "1");
      var tabs = [
          ["tag", "tag", "Tagboard"],
          ["forum", "chat", "Forum"],
          ["gdr", "sword", "GDR"],
        ],
        cur = store("wg-hub");
      if (
        !tabs.some(function (t) {
          return t[0] === cur;
        })
      )
        cur = "tag";
      hub.innerHTML =
        '<div class="wg-hub-tabs" role="tablist">' +
        tabs
          .map(function (t) {
            return '<button type="button" role="tab" data-hub="' + t[0] + '">' + svg(t[1], 13) + "<span>" + t[2] + "</span></button>";
          })
          .join("") +
        "</div>" +
        tabs
          .map(function (t) {
            return (
              '<div class="wg-hub-pane" data-pane="' +
              t[0] +
              '">' +
              (t[0] === "tag" ? '<p class="wg-recent-empty">La tagboard non &egrave; attiva.</p>' : '<div class="wg-recent-list"></div>') +
              "</div>"
            );
          })
          .join("");
      function show(k) {
        cur = k;
        store("wg-hub", k);
        qa("[data-hub]", hub).forEach(function (b) {
          var on = b.getAttribute("data-hub") === k;
          b.classList.toggle("on", on);
          b.setAttribute("aria-selected", String(on));
        });
        qa(".wg-hub-pane", hub).forEach(function (p) {
          p.classList.toggle("on", p.getAttribute("data-pane") === k);
        });
      }
      hub.addEventListener("click", function (e) {
        var b = e.target.closest("[data-hub]");
        if (b) show(b.getAttribute("data-hub"));
      });
      var tb = q(".container > div.tag") || q("div.tag");
      show(!tb && cur === "tag" ? "forum" : cur);
      if (tb) {
        var pane = q('[data-pane="tag"]', hub);
        pane.innerHTML = "";
        pane.classList.add("is-tag");
        pane.appendChild(tb);
        var ta = q("textarea", tb);
        if (ta) ta.setAttribute("placeholder", "Scrivi un messaggio\u2026");
        var ol = q("#tagObject", tb);
        if (ol) {
          tagRows(ol);
          new MutationObserver(function () {
            tagRows(ol);
          }).observe(ol, { childList: true });
        }
      }
      (W.after = W.after || []).push(function () {
        W.renderRecent(
          q('[data-pane="forum"] .wg-recent-list', hub),
          function (r) {
            return !isGame(r);
          },
          6,
        );
        W.renderRecent(q('[data-pane="gdr"] .wg-recent-list', hub), isGame, 6);
      });
    }
    function markGameCats() {
      qa(".board > li.skin_tbl").forEach(function (c) {
        var n = fold(txt(q(".mtitle", c)));
        if (
          n &&
          (C.gameCategories || []).some(function (g) {
            return fold(g) === n;
          })
        )
          c.classList.add("wg-cat-game");
      });
    }
    if (d.body.id === "board") {
      W.safe(markGameCats);
      W.safe(buildHub);
    }
  }
  if (window.WG && window.WG.ready) run(window.WG);
  else (window.WG_PLUGINS = window.WG_PLUGINS || []).push(run);
})();
(function () {
  function run(W) {
    if (W.al3HomeDone || document.body.id !== "board") return;
    W.al3HomeDone = true;
    var C = W.C || {},
      d = document,
      esc = W.esc,
      AMP = W.AMP || "&";
    function one(s, r) {
      return (r || d).querySelector(s);
    }
    function all(s, r) {
      return [].slice.call((r || d).querySelectorAll(s));
    }
    function tx(e) {
      return e
        ? String(e.textContent || "")
            .replace(/\s+/g, " ")
            .trim()
        : "";
    }
    function P(v) {
      return Promise.resolve(v);
    }
    var AL = window.NR,
      VILL = AL.VILL,
      fold = AL.fold,
      villageOf = AL.villageOf,
      ago = AL.ago,
      prof = AL.prof;
    function chars() {
      return P(W.sheetIndex()).then(function (idx) {
        var ents = Object.keys(idx || {})
          .map(function (k) {
            return idx[k];
          })
          .filter(function (e) {
            return e && e.ok;
          });
        return Promise.all(
          ents.map(function (e) {
            return P(W.getChar(e.mid))
              .then(function (c) {
                return { e: e, c: c };
              })
              .catch(function () {
                return { e: e, c: null };
              });
          }),
        );
      });
    }
    function summit() {
      var sm = one(".al-summit");
      if (!sm || sm.classList.contains("al3-sm")) return;
      sm.classList.add("al3-sm");
      var core = one(".al-core", sm),
        stage = one(".al-stage", sm),
        S = C.sections || {},
        st = {};
      all(".al-plate", sm).forEach(function (a) {
        var m = (a.getAttribute("href") || "").match(/f=([0-9]+)/),
          fid = m ? m[1] : "",
          img = (S["f" + fid] || {}).img || "";
        var row = d.getElementById("f" + fid),
          when = row ? tx(one(".zz .when", row)) : "";
        st[fid] = { n: 0, g: row ? parseInt(tx(one(".topics em", row)), 10) || 0 : 0, t: when ? W.parseWhen(when) || 0 : 0, a: a };
        if (img) a.insertAdjacentHTML("afterbegin", '<span class="al3-pl-img" style="--pimg:url(' + esc(img) + ')"></span>');
        a.insertAdjacentHTML("beforeend", '<span class="al3-pl-st"><i data-k="n">0</i> personaggi · <i>' + st[fid].g + "</i> discussioni</span>");
        a.addEventListener("mouseenter", function () {
          if (core && img) {
            core.style.setProperty("--cimg", "url(" + img + ")");
            core.classList.add("al3-core-img");
          }
        });
      });
      if (stage && core)
        stage.addEventListener("mouseleave", function () {
          core.classList.remove("al3-core-img");
        });
      var tot = d.createElement("div");
      tot.className = "al3-sm-tot";
      sm.appendChild(tot);
      chars()
        .then(function (list) {
          list.forEach(function (x) {
            var v = villageOf(x.c);
            if (v && st[v.f]) st[v.f].n++;
          });
          var n = 0,
            g = 0,
            last = 0;
          Object.keys(st).forEach(function (k) {
            var s = st[k],
              i = one("[data-k=n]", s.a);
            if (i) i.textContent = s.n;
            n += s.n;
            g += s.g;
            last = Math.max(last, s.t);
          });
          tot.innerHTML =
            "<div><b>" +
            n +
            "</b><span>Personaggi delle Quattro Nazioni</span></div><div><b>" +
            g +
            "</b><span>Discussioni aperte</span></div><div><b>" +
            (last ? ago(last) : "-") +
            "</b><span>Ultima attività</span></div>";
        })
        .catch(function () {});
    }
    function alRecent() {
      return new Promise(function (res) {
        var n = 0;
        (function k() {
          if (Array.isArray(W.recent)) return res(W.recent);
          if (++n > 25) return res([]);
          setTimeout(k, 200);
        })();
      });
    }
    function registry() {
      var col = one(".al-registry .al-reg-col");
      if (!col || col.classList.contains("al3-rc")) return;
      col.classList.add("al3-rc");
      col.innerHTML =
        '<div class="al-day al3-hide"></div><h3 class="al-box-h">Visti di recente</h3><div class="al3-seen"><p class="al-muted">Caricamento…</p></div><p class="al3-seen-c"></p><div class="al3-newest"></div>';
      var box = one(".al3-seen", col),
        cnt = one(".al3-seen-c", col),
        nw = one(".al3-newest", col);
      Promise.all([
        P(W.memberIds()).then(function (ids) {
          return P(W.apiUsers(ids));
        }),
        P(W.active24()).catch(function () {
          return {};
        }),
        alRecent(),
      ])
        .then(function (r) {
          var users = Array.isArray(r[0]) ? r[0] : [],
            act = r[1] || {},
            on = {},
            seen = {},
            now = Date.now(),
            list = [],
            me = String(W.myId() || "");
          (act.list || []).forEach(function (u) {
            on[String(u.id)] = 1;
          });
          (r[2] || []).forEach(function (x) {
            var m = String(x.whoHref || "").match(/MID=([0-9]+)/);
            if (m && x.t > (seen[m[1]] || 0)) seen[m[1]] = x.t;
          });
          users.forEach(function (u) {
            var id = String(u.id),
              t = Date.parse(u.lastActivity || u.lastVisit || "");
            if (isNaN(t)) t = on[id] ? now : 0;
            if (id === me) t = now;
            if (seen[id] > t) t = seen[id];
            if (t && now - t <= 2592e6 && !(W.isHiddenUser && W.isHiddenUser(u.nickname))) list.push({ u: u, t: t });
          });
          list.sort(function (a, b) {
            return b.t - a.t;
          });
          box.innerHTML = list.length
            ? list
                .map(function (x) {
                  var u = x.u;
                  return (
                    '<a class="al3-seen-u" href="' +
                    prof(u.id) +
                    '" title="' +
                    esc(u.nickname) +
                    '"><span class="al3-seen-av">' +
                    (u.avatar ? '<img src="' + esc(u.avatar) + '" alt="">' : "") +
                    "</span><b>" +
                    esc(u.nickname) +
                    "</b><small>" +
                    (now - x.t < 864e5 ? "oggi" : ago(x.t)) +
                    "</small></a>"
                  );
                })
                .join("")
            : '<p class="al-muted">Nessuno negli ultimi 30 giorni.</p>';
          cnt.innerHTML = "<b>" + list.length + "</b>" + (list.length === 1 ? " persona" : " persone") + " negli ultimi 30 giorni";
        })
        .catch(function () {
          box.innerHTML = '<p class="al-muted">Non disponibile.</p>';
        });
      chars()
        .then(function (list) {
          var best = null;
          list.forEach(function (x) {
            var n = x.e && x.e.n != null ? x.e.n : 1e9;
            if (!best || n < best.n) best = { n: n, x: x };
          });
          return best ? best.x : null;
        })
        .then(function (x) {
          if (!x || !x.c) return;
          var c = x.c,
            v = villageOf(c) || { c: "var(--gold)", name: "", kanji: "\u2726" };
          nw.style.setProperty("--vc", v.c);
          nw.innerHTML =
            '<span class="al3-nw-k"><svg class="al3-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.1 1.2 6-5.4-3.1-5.4 3.1 1.2-6L3.3 9.3l6.1-.7z"/></svg>Ultimo personaggio</span>' +
            '<a class="al3-nw" href="' +
            esc(x.e.href) +
            '"><span class="al3-nw-pic">' +
            (c.ritratto ? '<img src="' + esc(c.ritratto) + '" alt="">' : "") +
            '<span class="al-crest" style="--vc:' +
            v.c +
            '"><i>' +
            glyphOf(v) +
            "</i></span></span>" +
            '<span class="al3-nw-id"><b>' +
            esc(c.nome || x.e.title) +
            "</b><em>" +
            esc([c.ruolo, v.name].filter(Boolean).join(" · ")) +
            "</em><small>Interpretato da " +
            esc(c.nick || "") +
            "</small></span></a>";
        })
        .catch(function () {});
    }
    function boot() {
      setTimeout(function () {
        [summit, registry].forEach(function (fn) {
          W.safe(fn);
        });
      }, 0);
    }
    (W.after = W.after || []).push(boot);
  }
  if (window.WG && window.WG.ready) {
    run(window.WG);
    (window.WG.after || []).forEach(function (fn) {
      if (fn.name === "boot") window.WG.safe(fn);
    });
  } else (window.WG_PLUGINS = window.WG_PLUGINS || []).push(run);
})();
/* ===== OLTRE LA FOSCHIA - TOCCA A TE: turni nelle giocate ===== */
(function () {
  function run(W) {
    if (W.alTurnsDone) return;
    W.alTurnsDone = true;
    var C = W.C || {},
      d = document,
      esc = W.esc,
      BID = d.body.id,
      AL = window.NR || {};
    function one(s, r) {
      return (r || d).querySelector(s);
    }
    function all(s, r) {
      return [].slice.call((r || d).querySelectorAll(s));
    }
    function tx(e) {
      return e
        ? String(e.textContent || "")
            .replace(/\s+/g, " ")
            .trim()
        : "";
    }
    function el(t, c, h) {
      var e = d.createElement(t);
      if (c) e.className = c;
      if (h != null) e.innerHTML = h;
      return e;
    }
    function P(v) {
      return Promise.resolve(v);
    }
    function ago(t) {
      return t && AL.ago ? AL.ago(t) : "";
    }
    var ME = String((W.myId && W.myId()) || "");
    if (!ME) return;
    var TURNS = (C.turnSections || []).map(String),
      WIN = 12,
      KEEP = 30,
      MAXT = 60,
      TTL = 6e5,
      KEY = "al-turns1:" + ME,
      SKIP = (C.turnSkip || []).map(String);
    var ICO =
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12M6 21h12M7 3c0 5 10 6 10 9s-10 4-10 9M17 3c0 5-10 6-10 9s10 4 10 9"/></svg>';
    function isGame(f) {
      return TURNS.indexOf(String(f)) > -1;
    }
    function param(h, k) {
      var m = String(h || "").match(new RegExp("[?&;]" + k + "=([0-9]+)"));
      return m ? m[1] : "";
    }
    function when(s) {
      return W.parseWhen(String(s || "").replace(/^\s*inviato il\s*/i, "")) || 0;
    }
    function load() {
      var o = null;
      try {
        o = JSON.parse(localStorage.getItem(KEY) || "null");
      } catch (e) {}
      return o && o.x ? o : { t: 0, x: {} };
    }
    function save(o) {
      try {
        Object.keys(o.x)
          .sort(function (a, b) {
            return (o.x[b].lt || 0) - (o.x[a].lt || 0);
          })
          .slice(MAXT)
          .forEach(function (k) {
            delete o.x[k];
          });
        localStorage.setItem(KEY, JSON.stringify(o));
      } catch (e) {}
    }
    function merge(a, b) {
      var by = {};
      (a || []).concat(b || []).forEach(function (x) {
        if (x && x[2]) by[x[2]] = x;
      });
      return Object.keys(by)
        .map(function (k) {
          return by[k];
        })
        .sort(function (x, y) {
          return +x[2] - +y[2];
        });
    }
    /* Il turno: tra chi ha scritto negli ultimi messaggi, tocca a chi aspetta da più tempo. */
    function turnOf(seq) {
      var w = seq
          .filter(function (x) {
            return SKIP.indexOf(String(x[0])) < 0;
          })
          .slice(-WIN),
        last = {};
      w.forEach(function (x, i) {
        last[x[0]] = i;
      });
      var order = Object.keys(last).sort(function (a, b) {
        return last[a] - last[b];
      });
      return { order: order, next: order.length > 1 ? order[0] : "", lw: w.length ? w[w.length - 1][0] : "", solo: order.length < 2 };
    }
    function state(x) {
      var seq = (x.p || []).slice(),
        lp = seq[seq.length - 1],
        t;
      if (!seq.length) {
        t = { order: x.lw ? [x.lw] : [], next: x.lw && x.lw !== ME ? ME : "", lw: x.lw, solo: false, exact: false };
      } else {
        var extra = x.n != null && x.pc != null ? x.n - x.pc : (x.lt || 0) > lp[1] ? 2 : 0;
        if (extra > 0 && x.lw) seq.push([x.lw, x.lt, ""]);
        t = turnOf(seq);
        t.exact = extra < 2;
      }
      t.lt = Math.max(x.lt || 0, lp ? lp[1] : 0);
      t.mine = !!t.next && t.next === ME;
      return t;
    }
    function shown(x) {
      return x.me && isGame(x.f) && (!x.hide || (x.lt || 0) > x.hide);
    }
    function nameOf(mid) {
      var h = W.store("olf-char1:" + mid),
        c = h && h.c;
      return c ? c.nome || c.nick || "" : "";
    }
    /* ----- dentro la discussione ----- */
    function topicPage() {
      var tp = one(".topic"),
        tid = param(location.search, "t");
      if (!tp || !tid) return;
      var navs = all(".nav a"),
        fid = "";
      navs.forEach(function (a) {
        var f = param(a.getAttribute("href"), "f");
        if (f) fid = f;
      });
      if (!isGame(fid)) return;
      var posts = all("li.post", tp)
        .map(function (li) {
          var m = li.className.match(/box_m([0-9]+)/),
            pid = (li.id || "").replace(/\D/g, ""),
            w = one(".when", li) || one(".al3-pbar-l", li);
          return m && pid ? [m[1], when(tx(w)), pid] : null;
        })
        .filter(Boolean);
      if (!posts.length) return;
      var cur = +(param(location.search, "st") || 0),
        max = cur;
      all('a[href*="st="]').forEach(function (a) {
        var h = a.getAttribute("href") || "";
        if (param(h, "t") !== tid) return;
        var s = +param(h, "st");
        if (s > max) max = s;
      });
      var isLast = max <= cur;
      var o = load(),
        x = o.x[tid] || {},
        seq = merge(x.p, posts);
      if (
        x.me ||
        seq.some(function (q) {
          return q[0] === ME;
        })
      ) {
        var sn = tx(navs[navs.length - 1]),
          ti = d.title;
        if (sn && ti.slice(-(sn.length + 3)) === " - " + sn) ti = ti.slice(0, -(sn.length + 3));
        x.me = 1;
        x.ti = ti;
        x.f = fid;
        x.sn = sn;
        x.p = seq.slice(-KEEP);
        if (isLast) {
          var lp = seq[seq.length - 1];
          x.lw = lp[0];
          x.lt = lp[1];
          x.n = cur + posts.length - 1;
          x.pc = x.n;
        }
        o.x[tid] = x;
        save(o);
      }
      if (!isLast) return;
      var t = turnOf(seq);
      if (t.solo) return;
      bar(tp, t);
      qr(t);
    }
    function who(mid) {
      return P(W.getChar(mid))
        .then(function (c) {
          c = c || {};
          return { name: c.nome || c.nick || "", pic: c.nome ? c.ritratto : c.ava };
        })
        .catch(function () {
          return { name: "", pic: "" };
        });
    }
    function bar(tp, t) {
      if (one(".al-tt-bar", tp)) return;
      var mine = t.next === ME,
        box = el("section", "al-tt-bar" + (mine ? " is-me" : ""));
      box.innerHTML =
        '<span class="al-tt-k">' +
        ICO +
        'Turno</span><p class="al-tt-now">' +
        (mine ? '<b>Tocca a te!</b><a class="al-tt-go" href="#newReply">Rispondi</a>' : 'Tocca a <b data-mid="' + esc(t.next) + '">…</b>') +
        '</p><ol class="al-tt-ord" aria-label="Ordine dei turni"></ol>';
      var ol = one(".al-tt-ord", box);
      t.order.forEach(function (mid, i) {
        var li = el("li", i === 0 ? "is-next" : "", "<i>" + (i + 1) + "</i><span>…</span>");
        ol.appendChild(li);
        who(mid).then(function (w) {
          one("span", li).textContent = w.name || "?";
          if (w.pic) one("i", li).innerHTML = '<img src="' + esc(w.pic) + '" alt="">';
        });
      });
      if (!mine)
        who(t.next).then(function (w) {
          var b = one("b[data-mid]", box);
          if (b) b.textContent = w.name || "?";
        });
      var list = one("ol.List", tp);
      if (list && list.parentNode) list.parentNode.insertBefore(box, list);
      else tp.insertBefore(box, tp.firstChild);
      var go = one(".al-tt-go", box);
      if (go)
        go.addEventListener("click", function (e) {
          var f = d.getElementById("newReply");
          if (!f) return;
          e.preventDefault();
          f.scrollIntoView({ behavior: "smooth", block: "start" });
          var ta = one("textarea", f);
          if (ta)
            setTimeout(function () {
              ta.focus();
            }, 400);
        });
    }
    function qr(t) {
      var f = d.getElementById("newReply"),
        h = f && one(".mtitle", f);
      if (!h || one(".al-tt-qr", h)) return;
      var mine = t.next === ME,
        s = el("span", "al-tt-qr" + (mine ? " is-me" : ""), mine ? "È il tuo turno" : "Tocca a <b>…</b>");
      h.appendChild(s);
      if (!mine)
        who(t.next).then(function (w) {
          one("b", s).textContent = w.name || "?";
        });
    }
    /* ----- elenchi delle sezioni (anche quelli scaricati) ----- */
    function rows(doc, o, fid, sn) {
      var ch = false;
      all(".big_list > li", doc).forEach(function (li) {
        var t = (li.className.match(/\bt(\d+)\b/) || [])[1];
        if (!t) return;
        var st = (li.className.match(/\bm(\d+)\b/) || [])[1],
          x = o.x[t],
          wa = one(".zz .who a", li) || one('.zz a[class*="user"]', li),
          lw = wa ? (wa.className.match(/user(\d+)/) || [])[1] || param(wa.getAttribute("href"), "MID") : "",
          lt = when(tx(one(".zz .when", li))),
          n = +(tx(one(".replies", li)).replace(/\D/g, "") || 0);
        if (!x) {
          if (st !== ME && lw !== ME) return;
          x = o.x[t] = { me: 1, p: [] };
          ch = true;
        }
        x.ti = tx(one(".web a", li)) || x.ti;
        x.f = fid;
        if (sn) x.sn = sn;
        if (x.n == null || n > x.n || lt > (x.lt || 0)) {
          if (n !== x.n || lw !== x.lw) ch = true;
          x.n = n;
          if (lw) x.lw = lw;
          if (lt) x.lt = lt;
        }
      });
      return ch;
    }
    function forumPage() {
      var fid = param(location.search, "f");
      if (!isGame(fid)) return;
      var o = load();
      if (rows(d, o, fid, d.title.split(" - ")[0])) save(o);
    }
    function homePage() {
      var o = load(),
        ch = false;
      (W.recent || []).forEach(function (r) {
        var t = param(r.href, "t"),
          f = param(r.secHref, "f"),
          lw = param(r.whoHref, "MID"),
          lt = when(r.when),
          x = o.x[t];
        if (!t || !isGame(f)) return;
        if (!x) {
          if (lw !== ME) return;
          x = o.x[t] = { me: 1, p: [], ti: r.topic, f: f, sn: r.sec };
          ch = true;
        }
        if (lt > (x.lt || 0)) {
          x.lt = lt;
          x.lw = lw;
          ch = true;
        }
      });
      if (ch) save(o);
    }
    var busy = false;
    function refresh(force) {
      var o = load();
      if (busy || (!force && o.t > Date.now() - TTL) || (force && o.t > Date.now() - 6e4)) return P(false);
      busy = true;
      var fids = [];
      Object.keys(o.x).forEach(function (k) {
        var x = o.x[k];
        if (shown(x) && (!x.lt || x.lt > Date.now() - 2592e6) && fids.indexOf(x.f) < 0) fids.push(x.f);
      });
      return Promise.all(
        fids.slice(0, 4).map(function (f) {
          return fetch("/?f=" + f, { credentials: "same-origin" })
            .then(W.decodePage)
            .then(function (html) {
              var doc = new DOMParser().parseFromString(html, "text/html");
              rows(doc, o, f, doc.title.split(" - ")[0]);
            })
            .catch(function () {});
        }),
      ).then(function () {
        o.t = Date.now();
        save(o);
        busy = false;
        return true;
      });
    }
    /* ----- pulsante e pannello nella barra in alto ----- */
    var btn = null,
      pop = null;
    function counts() {
      var o = load(),
        n = 0;
      Object.keys(o.x).forEach(function (k) {
        var x = o.x[k];
        if (shown(x) && state(x).mine) n++;
      });
      return n;
    }
    function badge() {
      if (!btn) return;
      var n = counts(),
        em = one("em", btn);
      if (!n) {
        if (em) em.parentNode.removeChild(em);
        btn.classList.remove("is-on");
        return;
      }
      if (!em) {
        em = d.createElement("em");
        btn.appendChild(em);
      }
      em.textContent = n;
      btn.classList.add("is-on");
    }
    function topbar() {
      var labels = all(".wg-topbar a.wg-navlink"),
        ref = null;
      labels.forEach(function (a) {
        if (/notifich/i.test(tx(one(".wg-nav-label", a))) && !ref) ref = a.closest("li") || a;
      });
      if (!ref || one(".al-tt-btn")) return;
      var li = d.createElement(ref.tagName === "LI" ? "li" : "span");
      li.className = (ref.tagName === "LI" ? "menu " : "") + "al-tt-li";
      li.innerHTML =
        '<a class="wg-navlink al-tt-btn" href="#" title="Tocca a te" aria-label="Tocca a te" aria-haspopup="true" aria-expanded="false"><span class="wg-ico">' +
        ICO +
        '</span><span class="wg-nav-label">Tocca a te</span></a>';
      ref.parentNode.insertBefore(li, ref);
      btn = one("a", li);
      badge();
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        toggle();
      });
      d.addEventListener("click", function (e) {
        if (pop && !pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) close();
      });
      d.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && pop && !pop.hidden) close();
      });
    }
    function place() {
      var r = btn.getBoundingClientRect();
      pop.style.top = Math.round(r.bottom + 8) + "px";
      pop.style.right = Math.max(8, Math.round(window.innerWidth - r.right - 60)) + "px";
    }
    function close() {
      if (!pop) return;
      pop.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    }
    function toggle() {
      if (pop && !pop.hidden) return close();
      if (!pop) {
        pop = el("div", "al-tt-pop");
        pop.setAttribute("role", "dialog");
        pop.setAttribute("aria-label", "Tocca a te");
        d.body.appendChild(pop);
        pop.addEventListener("click", onPop);
      }
      pop.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      place();
      render(false);
      refresh(false).then(function (ch) {
        if (ch && !pop.hidden) render(false);
        badge();
      });
    }
    function onPop(e) {
      var x = e.target.closest("[data-hide]"),
        r = e.target.closest(".al-tt-rf");
      if (x) {
        e.preventDefault();
        var o = load(),
          k = x.getAttribute("data-hide");
        if (o.x[k]) {
          o.x[k].hide = o.x[k].lt || Date.now();
          save(o);
        }
        render(false);
        badge();
      }
      if (r) {
        e.preventDefault();
        render(true);
        refresh(true).then(function () {
          render(false);
          badge();
        });
      }
    }
    function render(loading) {
      var o = load(),
        items = Object.keys(o.x)
          .filter(function (k) {
            return shown(o.x[k]);
          })
          .map(function (k) {
            return { k: k, x: o.x[k], s: state(o.x[k]) };
          })
          .sort(function (a, b) {
            return b.s.mine - a.s.mine || (b.s.lt || 0) - (a.s.lt || 0);
          }),
        need = [];
      function item(it) {
        var x = it.x,
          s = it.s,
          label;
        if (s.mine) label = s.exact ? "Tocca a te" : "Forse tocca a te";
        else if (s.next) {
          label = 'Tocca a <span data-mid="' + esc(s.next) + '">' + esc(nameOf(s.next) || "…") + "</span>";
          if (!nameOf(s.next)) need.push(s.next);
        } else label = "In attesa";
        return (
          '<div class="al-tt-row"><a class="al-tt-it' +
          (s.mine ? " is-me" : "") +
          '" href="/?t=' +
          esc(it.k) +
          '#newpost"><span class="al-tt-txt"><b>' +
          esc(x.ti || "Giocata") +
          "</b><small>" +
          esc([x.sn, s.lt ? ago(s.lt) : ""].filter(Boolean).join(" · ")) +
          '</small></span><em class="al-tt-st">' +
          label +
          '</em></a><button type="button" class="al-tt-x" data-hide="' +
          esc(it.k) +
          '" title="Togli dalla lista finché qualcuno non risponde" aria-label="Togli dalla lista">×</button></div>'
        );
      }
      var mine = items.filter(function (i) {
          return i.s.mine;
        }),
        wait = items.filter(function (i) {
          return !i.s.mine;
        });
      var h =
        '<header class="al-tt-head"><h3>Tocca a te</h3><small>' +
        (loading ? "Aggiorno…" : o.t ? "Aggiornato " + ago(o.t) : "") +
        '</small><button type="button" class="al-tt-rf">Aggiorna</button></header>';
      if (!items.length) h += '<p class="al-tt-empty">Nessuna giocata per ora. Le discussioni di gioco in cui scrivi compaiono qui da sole.</p>';
      else {
        if (mine.length) h += '<p class="al-tt-grp">Tocca a te</p>' + mine.map(item).join("");
        if (wait.length) h += '<p class="al-tt-grp">In attesa</p>' + wait.map(item).join("");
      }
      h += '<p class="al-tt-note">Il turno segue l\'ordine di chi scrive: tocca a chi aspetta da più tempo.</p>';
      pop.innerHTML = h;
      if (need.length)
        P(
          W.apiUsers(
            need.filter(function (v, i, a) {
              return a.indexOf(v) === i;
            }),
          ),
        )
          .then(function (us) {
            (us || []).forEach(function (u) {
              all('[data-mid="' + u.id + '"]', pop).forEach(function (s) {
                s.textContent = u.nickname;
              });
            });
          })
          .catch(function () {});
    }
    function boot() {
      setTimeout(function () {
        if (BID === "topic") W.safe(topicPage);
        if (BID === "forum") W.safe(forumPage);
        if (BID === "board") W.safe(homePage);
        W.safe(topbar);
      }, 0);
    }
    (W.after = W.after || []).push(boot);
  }
  if (window.WG && window.WG.ready) run(window.WG);
  else (window.WG_PLUGINS = window.WG_PLUGINS || []).push(run);
})();
(function (C) {
  "use strict";
  if (!C) return;
  var d = document;
  var ICONS = {
    home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
    book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5",
    map: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14",
    users: "M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 20v-2a4 4 0 0 0-3-3.9M16 2.1a4 4 0 0 1 0 7.8",
    scroll: "M8 3h11v14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-1h11v1a3 3 0 0 0 3 3M8 3a3 3 0 0 0-3 3v10M11 8h5M11 12h5",
    chat: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z",
    clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
    crown: "M3 18h18M4 16 3 7l5 4 4-6 4 6 5-4-1 9z",
    shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    star: "M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3l-5.5 2.9 1-6.2L3 9.6l6.2-.9z",
    rss: "M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16M5 19h.01",
    help: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01",
    lock: "M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3",
    pin: "M9 4h6l-1 6 3 3H7l3-3zM12 13v8",
    flame: "M12 21c-4 0-7-3-7-7 0-4 4-6 4-10 2 2 3 4 3 6 1-1 2-2 2-4 3 3 5 5 5 8 0 4-3 7-7 7z",
    bell: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21a2 2 0 0 0 4 0",
    plus: "M12 5v14M5 12h14",
    reply: "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 6 6v5",
    print: "M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z",
    layers: "M12 3 2 8l10 5 10-5zM2 13l10 5 10-5",
    left: "M15 18l-6-6 6-6",
    right: "M9 18l6-6-6-6",
    mail: "M3 5h18v14H3zM3 6l9 7 9-7",
    pen: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
    sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
    moon: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z",
    up: "M18 15l-6-6-6 6",
    search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3",
    user: "M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z",
    image: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.5 9.5h.01",
    upload: "M12 16V4M7 9l5-5 5 5M4 20h16",
    gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1",
    logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
    send: "M22 2 11 13M22 2l-7 20-4-9-9-4z",
    folder: "M3 6h6l2 2h10v11H3z",
    archive: "M3 4h18v4H3zM5 8v12h14V8M10 12h4",
    note: "M5 3h10l4 4v14H5zM14 3v5h5M8 13h8M8 17h6",
  };
  function svg(name, size) {
    var s = size || 14;
    return (
      '<svg width="' +
      s +
      '" height="' +
      s +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
      (ICONS[name] || (C.icons || {})[name] || ICONS.home) +
      '"/></svg>'
    );
  }
  var AMP = String.fromCharCode(38),
    LT = String.fromCharCode(60);
  function esc(s) {
    return String(s == null ? "" : s)
      .split(AMP)
      .join(AMP + "amp;")
      .split(LT)
      .join(AMP + "lt;")
      .split(">")
      .join(AMP + "gt;")
      .split('"')
      .join(AMP + "quot;")
      .split("'")
      .join(AMP + "#39;");
  }
  function q(sel, root) {
    return (root || d).querySelector(sel);
  }
  function qa(sel, root) {
    return Array.from((root || d).querySelectorAll(sel));
  }
  function txt(el) {
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }
  function attr(el, name) {
    return el ? el.getAttribute(name) || "" : "";
  }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key));
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      return null;
    }
  }
  var HERO_ART =
    "";
  function forumName() {
    if (C.title) return C.title;
    var rss = attr(q('link[type="application/rss+xml"]'), "title");
    if (d.body.id === "board" && rss) {
      store("wg-name", rss);
      return rss;
    }
    return store("wg-name") || txt(q(".nav a")) || rss || d.title;
  }
  function buildHero() {
    var h = q(".header"),
      box = q(".container");
    if (!h && box) {
      box.insertAdjacentHTML("afterbegin", '<h1 class="header wg-hero"><a href="/"><span>' + esc(forumName()) + "</span></a></h1>");
      h = q(".header");
    }
    if (!h) return;
    if (C.banner) {
      h.style.setProperty("--banner", 'url("' + C.banner.split('"').join("") + '")');
      h.classList.add("has-img");
    } else if (!q(".wg-hero-art", h)) h.insertAdjacentHTML("afterbegin", HERO_ART);
    var a = q("a", h);
    if (a && C.tagline && !q(".wg-tagline", h)) a.insertAdjacentHTML("beforeend", '<span class="wg-tagline">' + esc(C.tagline) + "</span>");
  }
  function buildNav() {
    var right = q(".menuwrap .right");
    if (!right || q(".wg-nav", right) || !C.nav) return;
    right.insertAdjacentHTML(
      "afterbegin",
      C.nav
        .map(function (n) {
          return (
            '<li class="wg-nav"><a href="' +
            esc(abs(n.href)) +
            '" title="' +
            esc(n.label) +
            '"><span class="wg-ico">' +
            svg(n.icon) +
            '</span><span class="wg-nav-label">' +
            esc(n.label) +
            "</span></a></li>"
          );
        })
        .join(""),
    );
    qa("li.icon", right).forEach(function (li, i) {
      var sp = q(":scope > a > span", li);
      if (!sp || sp.classList.contains("wg-ico")) return;
      var name = li.classList.contains("rss") ? "rss" : li.classList.contains("help") ? "help" : i === 0 ? "star" : "users";
      sp.removeAttribute("style");
      sp.className = "wg-ico";
      sp.innerHTML = svg(name);
    });
  }
  function section(li) {
    var link = q(".web a", li),
      where = q(".zz .where a", li),
      who = q(".zz .who a", li);
    var nums = qa(".yy em", li).map(txt);
    var desc = q(".desc", li);
    return {
      id: li.id,
      name: txt(link),
      href: attr(link, "href") || "#",
      desc: desc ? desc.innerHTML.trim() : "",
      subs: qa(".subs a", li).map(function (a) {
        return { href: attr(a, "href"), label: txt(a) };
      }),
      topics: nums[0] || "0",
      replies: nums[1] || "0",
      when: where ? txt(q(".zz .when", li)) : "",
      topic: txt(where),
      topicHref: attr(where, "href"),
      who: txt(who),
      whoHref: attr(who, "href"),
      on: li.classList.contains("on"),
      cat: (li.closest(".skin_tbl") || {}).id || "",
      cfg: (C.sections && (C.sections[li.id] || C.sections[txt(link)])) || {},
    };
  }
  function avatarBox(s) {
    return '<span class="wg-ava" data-user="' + esc(s.whoHref) + '">' + esc(s.who.charAt(0)) + "</span>";
  }
  var RECENT = [],
    RAWCATS = [];
  function lastPost(s) {
    if (!s.topic) return '<div class="wg-last wg-last-empty">Nessun messaggio, per ora.</div>';
    RECENT.push({ topic: s.topic, href: s.topicHref, when: s.when, who: s.who, whoHref: s.whoHref, sec: s.name, secHref: s.href, cat: s.cat });
    return (
      avatarBox(s) +
      '<div class="wg-last"><a class="wg-last-title" href="' +
      esc(s.topicHref) +
      '">' +
      esc(s.topic) +
      "</a>" +
      '<div class="wg-last-when">' +
      esc(s.when) +
      "</div>" +
      '<div class="wg-last-who">Scritto da <a href="' +
      esc(s.whoHref) +
      '">' +
      esc(s.who) +
      "</a></div></div>"
    );
  }
  function count(s) {
    return '<span class="wg-count">' + esc(s.topics) + " discussioni &middot; " + esc(s.replies) + " risposte</span>";
  }
  function paint(el, cfg) {
    if (cfg.acc) el.style.setProperty("--acc", cfg.acc);
    if (cfg.img) {
      el.style.setProperty("--img", 'url("' + cfg.img.replace(/"/g, "") + '")');
      el.classList.add("has-img");
    } else {
      el.style.removeProperty("--img");
      el.classList.remove("has-img");
    }
  }
  function buildCard(li) {
    if (li.classList.contains("wg-card")) return;
    var s = section(li);
    if (!s.name) return;
    var chips = s.subs.length
      ? '<div class="wg-card-rule"></div><div class="wg-chips">' +
        s.subs
          .map(function (x) {
            return '<a href="' + esc(x.href) + '">' + esc(x.label) + "</a>";
          })
          .join("") +
        "</div>"
      : "";
    li.classList.add("wg-card");
    paint(li, s.cfg);
    li.innerHTML =
      '<div class="wg-card-top"><h3 class="wg-card-title"><a href="' +
      esc(s.href) +
      '">' +
      esc(s.name) +
      "</a></h3>" +
      (s.desc ? '<div class="wg-card-desc">' + s.desc + "</div>" : "") +
      chips +
      "</div>" +
      '<div class="wg-card-bar">' +
      lastPost(s) +
      count(s) +
      "</div>";
  }
  function loadAvatars(root) {
    if (!window.fetch) return;
    var need = {},
      me = myId(),
      mine = q(".menuwrap .left .avatar img");
    if (me && mine && mine.getAttribute("src")) store("wg-ava2:" + me, { t: Date.now(), src: mine.getAttribute("src") });
    qa(".wg-ava[data-user]", root).forEach(function (box) {
      if (box.getAttribute("data-done")) return;
      box.setAttribute("data-done", "1");
      var id = (box.getAttribute("data-user").match(/MID=(\d+)/i) || [])[1];
      if (!id) return;
      box.setAttribute("data-mid", id);
      var hit = store("wg-ava2:" + id);
      if (hit && hit.src) setAva(box, hit.src);
      if (!hit || hit.t < Date.now() - 6e5) need[id] = 1;
    });
    var ids = Object.keys(need);
    if (!ids.length) return;
    apiUsers(ids)
      .then(function (users) {
        users.forEach(function (u) {
          var src = u.avatar || "";
          store("wg-ava2:" + u.id, { t: Date.now(), src: src });
          if (src)
            qa('.wg-ava[data-mid="' + u.id + '"]').forEach(function (b) {
              setAva(b, src);
            });
        });
      })
      .catch(function () {});
  }
  function setAva(box, src) {
    box.innerHTML = '<img src="' + esc(src) + '" alt="">';
  }
  function ghosts() {
    qa(".board .mtitle").forEach(function (h) {
      h.setAttribute("data-ghost", txt(h));
    });
  }
  function findCat(key) {
    if (!key) return null;
    var k = String(key).trim().toLowerCase();
    return (
      qa(".board > li.skin_tbl").filter(function (c) {
        return c.id.toLowerCase() === k || txt(q(".mtitle", c)).toLowerCase() === k;
      })[0] || null
    );
  }
  function buildStats() {
    var st = q("ul.stats");
    if (st) st.style.display = "none";
  }
  function parseWhen(str) {
    var low = String(str || "").toLowerCase(),
      now = new Date(),
      day = null;
    var tm = low.match(/(\d{1,2}):(\d{2})/),
      dm = low.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
    if (/oggi|today/.test(low)) day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    else if (/ieri|yesterday/.test(low)) day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    else if (dm) day = new Date(+dm[3] < 100 ? 2000 + +dm[3] : +dm[3], +dm[2] - 1, +dm[1]);
    if (!day) return 0;
    if (tm) day.setHours(+tm[1], +tm[2]);
    return day.getTime();
  }
  function renderRecent(el, only, n) {
    var seen = {};
    var list = RECENT.filter(function (r) {
      if (!r.href || seen[r.href] || (only && !only(r))) return false;
      seen[r.href] = 1;
      r.t = parseWhen(r.when);
      return true;
    })
      .sort(function (a, b) {
        return b.t - a.t;
      })
      .slice(0, n || 6);
    if (!list.length) {
      el.innerHTML = '<p class="wg-recent-empty">Nessuna attivit&agrave; da mostrare.</p>';
      return;
    }
    el.innerHTML = list
      .map(function (r) {
        return (
          '<div class="wg-recent-item">' +
          avatarBox({ who: r.who || "?", whoHref: r.whoHref }) +
          '<div class="wg-recent-txt"><a class="wg-recent-title" href="' +
          esc(r.href) +
          '">' +
          esc(r.topic) +
          "</a>" +
          "<small>" +
          (r.sec ? 'in <a href="' + esc(r.secHref) + '">' + esc(r.sec) + "</a> &middot; " : "") +
          "di " +
          esc(r.who) +
          "</small></div>" +
          "<time>" +
          esc(r.when) +
          "</time></div>"
        );
      })
      .join("");
  }
  /* campi della scheda di Wiedzmin (nome interno, etichetta) */
  var FIELDS = [
    ["villaggio", "Professione"],
    ["regno", "Razza"],
    ["grado", "Rango"],
    ["natale", "Patria"],
    ["casata", "Famiglia"],
    ["ala", "Scuola"],
    ["alias", "Soprannome"],
    ["eta", "Età"],
    ["stat", "Statistiche"],
    ["firma", "Abilità esclusiva"],
    ["competenze", "Abilità"],
    ["talenti", "Magia"],
    ["arma", "Armi"],
    ["equip", "Equipaggiamento"],
    ["divinita", "Fede"],
    ["paura", "Paura"],
    ["giuramento", "Ciò che vuole"],
    ["stato", "Stato"],
    ["pv", "Volto"],
    ["player", "Interpretato da"],
    ["citazione", "Citazione"],
    ["galleria", "Galleria"],
    ["scheda", "Scheda"],
    ["nome", "Nome"],
    ["ritratto", "Ritratto"],
    ["livello", "Livello"],
    ["pe", "PE"],
  ];
  var ALIASES = {
    mestiere: "villaggio",
    lavoro: "villaggio",
    specie: "regno",
    titolo: "grado",
    provenienza: "natale",
    "luogo di nascita": "natale",
    regione: "natale",
    origine: "natale",
    casata: "casata",
    casa: "casata",
    "scuola dei witcher": "ala",
    "abilita esclusiva": "firma",
    "abilita di professione": "firma",
    abilita: "competenze",
    competenze: "competenze",
    incantesimi: "talenti",
    segni: "talenti",
    invocazioni: "talenti",
    arma: "arma",
    equipaggiamento: "equip",
    dio: "divinita",
    dea: "divinita",
    culto: "divinita",
    "cio che vuole": "giuramento",
    desiderio: "giuramento",
    prestavolto: "pv",
    faceclaim: "pv",
    giocatore: "player",
    "nome completo": "nome",
    moodboard: "galleria",
    immagini: "galleria",
    stat: "stat",
    caratteristiche: "stat",
  };
  var KEYMAP = {};
  FIELDS.forEach(function (f) {
    KEYMAP[norm(f[1])] = f[0];
    KEYMAP[f[0]] = f[0];
  });
  Object.keys(ALIASES).forEach(function (k) {
    KEYMAP[norm(k)] = ALIASES[k];
  });
  function norm(s) {
    return String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }
  function isUrl(s) {
    s = String(s || "").trim();
    return /^https?:\/\/\S+/i.test(s) && !/\s/.test(s);
  }
  function linesOf(el) {
    var out = [],
      cur = "";
    function walk(n) {
      Array.from(n.childNodes).forEach(function (c) {
        var tag = c.nodeName;
        if (c.nodeType === 3) cur += c.nodeValue;
        else if (tag === "BR") {
          out.push(cur);
          cur = "";
        } else if (tag === "A") cur += attr(c, "href") || c.textContent;
        else if (tag === "IMG") cur += attr(c, "src");
        else if (tag === "P" || tag === "DIV" || tag === "LI") {
          walk(c);
          out.push(cur);
          cur = "";
        } else if (c.nodeType === 1) walk(c);
      });
    }
    if (el) walk(el);
    out.push(cur);
    return out;
  }
  function parseChar(lines) {
    var o = {};
    lines.forEach(function (l) {
      var m = String(l).match(/^\s*([^:]{2,24}?)\s*:\s*(\S.*)/);
      if (!m) return;
      var k = KEYMAP[norm(m[1])];
      if (k && !o[k]) o[k] = m[2].trim();
    });
    return o;
  }
  function profileDl(root, re) {
    return (
      qa(".profile dl", root).filter(function (x) {
        return re.test(txt(q("dt", x)));
      })[0] || null
    );
  }
  function readProfile(root, mid) {
    var p = q(".profile", root);
    if (!p) return null;
    var interests = profileDl(root, /interessi/i);
    var c = parseChar(linesOf(interests ? q("dd", interests) : null));
    var img = q(".avatar img", p);
    var val = function (re) {
      var x = profileDl(root, re);
      return x ? txt(q("dd", x)) : "";
    };
    c.mid = mid;
    c.nick = txt(q(".nick", p));
    c.ava = img ? attr(img, "src") : "";
    c.sesso = c.sesso || val(/^sesso/i);
    c.gruppo = val(/^gruppo/i);
    c.msg = (val(/^messaggi/i).match(/[\d.]+/) || [""])[0];
    c.iscritto = val(/iscrizione/i);
    c.accesso = val(/ultimo accesso/i);
    c.online = /online/i.test(txt(q(".u_status dd", p)));
    var mail = q(".profile-email dd a", root),
      mp = q(".profile-mp dd a", root) || q(".profile-mp a", root);
    c.mailHref = mail ? attr(mail, "href") : "";
    c.mpHref = mp ? attr(mp, "href") : "";
    c.contatti = val(/altri contatti/i);
    return c;
  }
  function decodePage(r) {
    return r.arrayBuffer().then(function (buf) {
      var enc = d.characterSet || "windows-1252";
      try {
        return new TextDecoder(enc).decode(buf);
      } catch (e) {
        return new TextDecoder("utf-8").decode(buf);
      }
    });
  }
  function readSheetDoc(doc) {
    var sh = q(".wg-sheet", doc);
    if (!sh) {
      var fp = q("li.post .color", doc);
      if (!fp) return null;
      var pl = parseChar(linesOf(fp));
      return Object.keys(pl).length >= 4 ? pl : null;
    }
    var o = {};
    qa(".wg-sh-facts dt", sh).forEach(function (dt) {
      var k = KEYMAP[norm(txt(dt))],
        dd = dt.nextElementSibling;
      if (k && dd && txt(dd)) o[k] = txt(dd);
    });
    var src = function (sel) {
      var i = q(sel, sh);
      return i ? attr(i, "src") : "";
    };
    o.banner = src(".wg-sh-banner");
    o.stemma = src(".wg-sh-sigil");
    o.ritratto = src(".wg-sh-pic img");
    o.galleria = qa(".wg-sh-gal img", sh)
      .map(function (i) {
        return attr(i, "src");
      })
      .filter(function (u) {
        return isUrl(u) && !/placehold/.test(u);
      })
      .join(", ");
    var quote = q(".wg-sh-quote", sh);
    if (quote) o.citazione = txt(quote);
    var shn = q(".wg-sh-name", sh);
    if (shn) o.nome = txt(shn);
    var sub = q(".wg-sh-sub", sh);
    if (sub) o.titolo = txt(sub).split("\u00b7")[0].trim();
    qa(".wg-sh-foot span", sh).forEach(function (sp) {
      var t = txt(sp),
        bb = txt(q("b", sp));
      if (/interpretat|player|giocat/i.test(t)) o.player = bb;
      else if (/volto/i.test(t)) o.pv = bb;
    });
    Object.keys(o).forEach(function (k) {
      if (!o[k] || /placehold/.test(o[k])) delete o[k];
    });
    return o;
  }
  function withSheet(c) {
    FIELDS.forEach(function (f) {
      if (f[0] !== "scheda") delete c[f[0]];
    });
    return sheetFor(c)
      .then(function (x) {
        if (!x) return c;
        c.sheet = x;
        var tid = x.t || (String(x.href || "").match(/^(?:https?:\/\/[^\/]*\/)?\/?\?t=(\d+)/) || [])[1];
        if (tid && (!/^https?:/i.test(String(x.href || "")) || String(x.href).indexOf(location.host) > -1)) {
          if (x.u && !x.ok) return c;
          return apiJson("/api.php?t=" + tid).then(function (j) {
            var m = (j.messages || [])[0];
            if (!m) return c;
            var sh = readSheetDoc(
              new DOMParser().parseFromString(
                '<ol><li class="post"><table class="color"><tbody><tr><td>' + String(m.content || "") + "</td></tr></tbody></table></li></ol>",
                "text/html",
              ),
            );
            if (sh)
              Object.keys(sh).forEach(function (k) {
                c[k] = sh[k];
              });
            return c;
          });
        }
        return fetch(x.href, { credentials: "same-origin" })
          .then(decodePage)
          .then(function (html) {
            var sh = readSheetDoc(new DOMParser().parseFromString(html, "text/html"));
            if (sh)
              Object.keys(sh).forEach(function (k) {
                c[k] = sh[k];
              });
            return c;
          });
      })
      .catch(function () {
        return c;
      });
  }
  var charPending = {};
  function getChar(mid) {
    var key = "olf-char1:" + mid,
      hit = store(key);
    if (hit && hit.c && hit.t > Date.now() - 18e5) return Promise.resolve(hit.c);
    if (!charPending[mid]) {
      charPending[mid] = fetch("/?act=Profile" + AMP + "MID=" + mid, { credentials: "same-origin" })
        .then(decodePage)
        .then(function (html) {
          return withSheet(readProfile(new DOMParser().parseFromString(html, "text/html"), mid) || { mid: mid });
        })
        .then(function (c) {
          store(key, { t: Date.now(), c: c });
          return c;
        });
    }
    return charPending[mid];
  }
  function normName(s) {
    return norm(
      String(s || "")
        .split("\u2019")
        .join("'"),
    );
  }
  function apiJson(u) {
    return fetch(u + "&cookie=1", { credentials: "same-origin" }).then(function (r) {
      if (!r.ok) throw new Error("api " + r.status);
      return r.json();
    });
  }
  function unHtml(h) {
    var e = document.createElement("textarea");
    e.innerHTML = String(h || "");
    return e.value;
  }
  var sheetPending = null;
  function sheetIndex() {
    var hit = store("wg-sheets6" + myId());
    if (hit && hit.m && hit.t > Date.now() - 18e5) return Promise.resolve(hit.m);
    if (sheetPending) return sheetPending;
    if (!window.fetch || !window.DOMParser) return Promise.resolve({});
    sheetPending = Promise.all(
      (C.sheetSections || []).map(function (id, i) {
        return apiJson("/api.php?f=" + id)
          .then(function (j) {
            return (j.threads || [])
              .map(function (x, k) {
                var inf = x.info || {},
                  m = String((inf.start || {}).id || ""),
                  ti = unHtml(x.title || "");
                if (!m || !ti) return null;
                if (/modello|regolamento|leggere|istruzioni|registro/i.test(ti)) return null;
                return { mid: m, href: "/?t=" + x.id, t: String(x.id), title: ti, ok: i === 0, fame: +inf.pinned === 1, u: +(inf.unread || 0) ? 1 : 0, n: k };
              })
              .filter(Boolean);
          })
          .catch(function () {
            return [];
          });
      }),
    ).then(function (lists) {
      var map = {};
      lists.forEach(function (list) {
        list.forEach(function (x) {
          var o = map[x.mid];
          if (!o || (x.ok && !o.ok) || (x.ok === o.ok && +x.t < +o.t)) map[x.mid] = x;
        });
      });
      store("wg-sheets6" + myId(), { t: Date.now(), m: map });
      return map;
    });
    return sheetPending;
  }
  function sheetFor(c) {
    if (isUrl(c.scheda)) return Promise.resolve({ href: c.scheda, ok: true });
    return sheetIndex().then(function (m) {
      return m[c.mid] || null;
    });
  }
  function sectionCfg() {
    var ids = [],
      hit = null;
    qa(".nav a, .navsub a.current_forum").forEach(function (a) {
      var m = (attr(a, "href").match(/[?&]f=(\d+)/) || [])[1];
      if (m) ids.push(m);
    });
    var cur = (location.search.match(/[?&]f=(\d+)/) || [])[1];
    if (cur) ids.push(cur);
    ids.forEach(function (id) {
      if (C.sections && C.sections["f" + id]) hit = C.sections["f" + id];
    });
    return hit;
  }
  function buildTopic() {
    var cfg = sectionCfg(),
      box = q(".topic");
    if (cfg && box) paint(box, cfg);
    var t = q(".topic .mtitle");
    if (t) t.setAttribute("data-ghost", txt(t));
    decorateTopicBars();
    decorateBackLink();
    quickReply();
    qa(".topic li.post").forEach(movePostMeta);
    qa(".topic li.post").forEach(function (post) {
      post.classList.add("wg-char");
    });
  }
  function movePostMeta(post) {
    var top = q("tr.top", post) || q(".title2.top", post),
      color = q(".color", post);
    if (!top || !color || q(".wg-pmeta", post)) return;
    var cell = q("td.right", top) || top,
      meta = d.createElement("div");
    meta.className = "wg-pmeta";
    Array.from(cell.children).forEach(function (el) {
      if (!el.classList.contains("Break")) meta.appendChild(el);
    });
    color.parentNode.insertBefore(meta, color);
    post.classList.add("wg-meta-in");
  }
  function decorateTopicBars() {
    qa(".topic .title .left a").forEach(function (a) {
      var t = txt(a);
      if (/precedente/i.test(t)) {
        a.classList.add("wg-tlink");
        a.innerHTML = svg("left", 12) + "<span>Precedente</span>";
      } else if (/successiva/i.test(t)) {
        a.classList.add("wg-tlink");
        a.innerHTML = "<span>Successiva</span>" + svg("right", 12);
      }
    });
    var map = { similar: ["layers", "Discussioni simili"], print: ["print", "Stampa"], track: ["bell", ""] };
    qa(".topic .title .right a").forEach(function (a) {
      Object.keys(map).forEach(function (k) {
        if (!a.classList.contains(k) || a.getAttribute("data-wg")) return;
        a.setAttribute("data-wg", "1");
        a.setAttribute("title", map[k][1] || txt(a));
        a.classList.add("wg-tlink", "wg-tbtn");
        a.innerHTML = svg(map[k][0], 14);
      });
    });
  }
  function decorateBackLink() {
    qa(".navsub a.current_forum").forEach(function (a) {
      if (a.getAttribute("data-wg")) return;
      a.setAttribute("data-wg", "1");
      var t = txt(a);
      a.classList.add("wg-back");
      a.innerHTML = '<span class="wg-back-ico">' + svg("left", 14) + '</span><span class="wg-back-txt"><small>Torna alla sezione</small>' + esc(t) + "</span>";
    });
  }
  function quickReply() {
    var ta = q("#newReply textarea"),
      cfg = sectionCfg();
    if (!ta || q(".wg-qr-count")) return;
    var min = cfg ? (C.minChars === undefined ? 1500 : C.minChars) : 0,
      box = d.createElement("div");
    ta.setAttribute("placeholder", "Scrivi la tua risposta\u2026");
    box.className = "wg-qr-count";
    ta.parentNode.insertBefore(box, ta.nextSibling);
    function upd() {
      var n = ta.value.length;
      box.innerHTML = "<b>" + n.toLocaleString("it-IT") + "</b> caratteri" + (min ? "<span>minimo " + min.toLocaleString("it-IT") + "</span>" : "");
      box.classList.toggle("ok", !min || n >= min);
    }
    ta.addEventListener("input", upd);
    upd();
  }
  var MENU_ICONS = [
    [/email|opzioni/i, "mail"],
    [/notifiche/i, "bell"],
    [/profilo/i, "user"],
    [/avatar/i, "image"],
    [/firma/i, "pen"],
    [/album/i, "layers"],
    [/upload/i, "upload"],
    [/impostazioni|lingua/i, "gear"],
    [/password/i, "lock"],
    [/^esci|logout/i, "logout"],
    [/invia|nuovo messaggio|scrivi/i, "send"],
    [/cartell/i, "folder"],
    [/archivi/i, "archive"],
    [/rubrica/i, "users"],
    [/note|appunti/i, "note"],
    [/messaggi/i, "chat"],
    [/discussion/i, "scroll"],
    [/amministra|pannello/i, "crown"],
    [/moderaz/i, "shield"],
    [/statistic/i, "clock"],
    [/preferit/i, "star"],
    [/cerca|ricerca/i, "search"],
  ];
  function decorateMenus() {
    qa(".menuwrap .menu > ul > li > a").forEach(function (a) {
      if (a.getAttribute("data-wg")) return;
      a.setAttribute("data-wg", "1");
      var t = txt(a),
        hit = MENU_ICONS.filter(function (m) {
          return m[0].test(t);
        })[0];
      a.classList.add("wg-mi");
      if (/^esci/i.test(t)) a.parentNode.classList.add("wg-mi-out");
      a.insertAdjacentHTML("afterbegin", '<span class="wg-mi-ico">' + (hit ? svg(hit[1], 14) : "<i></i>") + "</span>");
    });
  }
  function decorateButtons() {
    qa(".navsub .buttons a").forEach(function (a) {
      if (a.getAttribute("data-wg")) return;
      a.setAttribute("data-wg", "1");
      var t = txt(a),
        ic = /rispondi/i.test(t) ? "reply" : /nuov/i.test(t) ? "plus" : /sondaggio/i.test(t) ? "chat" : "pen";
      qa("img", a).forEach(function (i) {
        i.remove();
      });
      a.classList.add("wg-btn");
      a.insertAdjacentHTML("afterbegin", '<i class="wg-bico">' + svg(ic, 16) + "</i>");
    });
  }
  function decorateCreate() {
    qa(".menuwrap > ul > li > a").forEach(function (a) {
      if (a.getAttribute("data-wg") || !(/newforum/.test(attr(a, "href")) || /crea.*forum/i.test(txt(a)))) return;
      a.setAttribute("data-wg", "1");
      a.classList.add("wg-navlink", "al-ff-create");
      a.setAttribute("title", txt(a) || "Crea il tuo forum");
      Array.from(a.childNodes).forEach(function (n) {
        if (n.nodeType === 3 && n.nodeValue.trim()) {
          var sp = d.createElement("span");
          sp.className = "wg-nav-label";
          sp.textContent = n.nodeValue.trim();
          a.replaceChild(sp, n);
        }
      });
      a.insertAdjacentHTML("afterbegin", '<span class="wg-ico">' + svg("plus") + "</span>");
    });
  }
  function decorateLeftMenu() {
    var map = [
      [/messenger/i, "chat"],
      [/discussioni/i, "scroll"],
      [/notifiche/i, "bell"],
      [/amministrazione/i, "crown"],
      [/moderazione/i, "shield"],
    ];
    qa(".menuwrap .left > li > a").forEach(function (a) {
      if (q(".avatar", a) || a.getAttribute("data-wg")) return;
      var t = txt(a),
        hit = map.filter(function (m) {
          return m[0].test(t);
        })[0];
      if (!hit) return;
      a.setAttribute("data-wg", "1");
      a.classList.add("wg-navlink");
      Array.from(a.childNodes).forEach(function (n) {
        if (n.nodeType === 3 && n.nodeValue.trim()) {
          var sp = d.createElement("span");
          sp.className = "wg-nav-label";
          sp.textContent = n.nodeValue.trim();
          a.replaceChild(sp, n);
        }
      });
      a.insertAdjacentHTML("afterbegin", '<span class="wg-ico">' + svg(hit[1]) + "</span>");
    });
  }
  function isHiddenUser(nick) {
    return (C.hiddenUsers || []).some(function (n) {
      return normName(n) === normName(nick);
    });
  }
  function myId() {
    var a = qa(".menuwrap .left a").filter(function (x) {
      return /\buser\d+/.test(x.className);
    })[0];
    return a ? (a.className.match(/user(\d+)/) || [])[1] : "";
  }
  var memPending = null;
  function memberIds() {
    var hit = store("wg-mem1");
    if (hit && hit.ids && hit.t > Date.now() - 18e5) return Promise.resolve(hit.ids.slice());
    if (memPending) return memPending;
    var out = [],
      seen = {};
    function page(st) {
      return fetch("/?act=Members" + AMP + "max_results=100" + AMP + "sort_key=posts" + AMP + "sort_order=desc" + AMP + "st=" + st, {
        credentials: "same-origin",
      })
        .then(decodePage)
        .then(function (html) {
          var doc = new DOMParser().parseFromString(html, "text/html");
          var ids = qa(".members .big_list > li", doc)
            .map(function (li) {
              return (li.className.match(/box_m(\d+)/) || [])[1];
            })
            .filter(Boolean);
          ids.forEach(function (id) {
            if (!seen[id]) {
              seen[id] = 1;
              out.push(id);
            }
          });
          if (ids.length >= 100 && st < 900) return page(st + 100);
        });
    }
    memPending = page(0)
      .catch(function () {})
      .then(function () {
        memPending = null;
        if (out.length) store("wg-mem1", { t: Date.now(), ids: out });
        return out.slice();
      });
    return memPending;
  }
  function apiUsers(ids) {
    var chunks = [];
    for (var i = 0; i < ids.length; i += 40) chunks.push(ids.slice(i, i + 40));
    return Promise.all(
      chunks.map(function (ch) {
        return fetch("/api.php?mid=" + ch.join(","), { credentials: "same-origin" })
          .then(function (r) {
            return r.json();
          })
          .catch(function () {
            return {};
          });
      }),
    ).then(function (res) {
      var users = [];
      res.forEach(function (o) {
        Object.keys(o).forEach(function (k) {
          if (/^m\d+/.test(k) && o[k] && o[k].id) users.push(o[k]);
        });
      });
      return users;
    });
  }
  function active24() {
    var hit = store("wg-active7" + myId());
    if (hit && hit.list && hit.staff && hit.t > Date.now() - 6e5) return Promise.resolve(hit);
    var me = myId(),
      limit = Date.now() - 864e5;
    return memberIds()
      .then(function (ids) {
        if (me && ids.indexOf(me) < 0) ids.push(me);
        return apiUsers(ids);
      })
      .then(function (users) {
        var list = users
          .filter(function (u) {
            if (+u.banned || isHiddenUser(u.nickname)) return false;
            if (String(u.id) === String(me)) return true;
            if (/online/i.test(u.status)) return true;
            var t = Date.parse(u.lastActivity || u.lastVisit);
            return !isNaN(t) && t >= limit;
          })
          .map(function (u) {
            return { id: u.id, nick: u.nickname, cls: (u.group && u.group["class"]) || "" };
          });
        var staff = users
          .filter(function (u) {
            return !+u.banned && !isHiddenUser(u.nickname) && u.group && /amministr|moderat|staff|admin/i.test(u.group.name || "");
          })
          .map(function (u) {
            return { id: u.id, nick: u.nickname, cls: u.group["class"] || "", role: u.group.name || "", ava: u.avatar || "" };
          })
          .sort(function (a, b) {
            return /amm|admin/i.test(b.role) - /amm|admin/i.test(a.role);
          });
        var counts = {};
        users.forEach(function (u) {
          var k = normName(u.group && u.group.name);
          if (k && !isHiddenUser(u.nickname)) counts[k] = (counts[k] || 0) + 1;
        });
        var newest = users
          .filter(function (u) {
            return !+u.banned && !isHiddenUser(u.nickname);
          })
          .sort(function (a, b) {
            return b.id - a.id;
          })[0];
        var res = { t: Date.now(), list: list, staff: staff, counts: counts, newest: newest ? { id: newest.id, nick: newest.nickname } : null };
        store("wg-active7" + myId(), res);
        return res;
      });
  }
  function buildUserCP() {
    ["textarea[name=Interests]", "input[name=member_title]", "input[name=Location]", "input[name=WebSite]"].forEach(function (s) {
      var e = q(s);
      if (e) {
        var r = e.closest("tr,dl,li") || e.parentNode;
        r.style.display = "none";
      }
    });
  }
  function buildForum() {
    var box = q(".forum");
    if (!box || q(".wg-sec-head")) return;
    var cfg = sectionCfg() || {};
    var fid = (location.search.match(/[?&]f=(\d+)/) || [])[1] || "";
    var known = (store("wg-sec") || {})["f" + fid] || {};
    var name = known.name || txt(q(".mtitle", box)) || d.title;
    var crumbs = qa(".nav a").map(txt).slice(1);
    var head = d.createElement("div");
    head.className = "wg-sec-head";
    paint(head, cfg);
    head.innerHTML =
      '<div class="wg-sec-text">' +
      (crumbs.length ? "<small>" + esc(crumbs.join(" \u00b7 ")) + "</small>" : "") +
      '<h2 data-ghost="' +
      esc(name) +
      '">' +
      esc(name) +
      "</h2>" +
      (known.desc ? "<p>" + esc(known.desc) + "</p>" : "") +
      (cfg.seat || cfg.quote
        ? '<div class="wg-sec-meta">' +
          (cfg.seat ? "<span>Seggio \u00b7 " + esc(cfg.seat) + "</span>" : "") +
          (cfg.quote ? "<em>" + esc(cfg.quote) + "</em>" : "") +
          "</div>"
        : "") +
      '</div><div class="wg-sec-acts"></div>';
    var navEl = q(".container > .nav");
    if (navEl) navEl.parentNode.insertBefore(head, navEl.nextSibling);
    else box.parentNode.insertBefore(head, box);
    var acts = q(".wg-sec-acts", head);
    qa(".title.top a", box).forEach(function (a) {
      a.classList.add("wg-sec-link");
      acts.appendChild(a);
    });
    if (cfg.acc) d.body.style.setProperty("--acc", cfg.acc);
    qa(".container > .board > li.skin_tbl").forEach(function (cat) {
      var mt = q(".mtitle", cat);
      if (mt) {
        mt.textContent = "Da esplorare";
        mt.setAttribute("data-ghost", "Da esplorare");
      }
      qa(".big_list > li", cat).forEach(function (li) {
        buildCard(li);
        if (cfg.acc && !li.style.getPropertyValue("--acc")) li.style.setProperty("--acc", cfg.acc);
      });
    });
    topicRows(box);
  }
  function topicRows(box) {
    qa(".big_list > li", box).forEach(function (li) {
      if (li.getAttribute("data-wg")) return;
      li.setAttribute("data-wg", "1");
      li.classList.add("wg-trow");
      var pinned = li.classList.contains("annuncio") || li.classList.contains("importante");
      var aa = q(".aa", li),
        st = attr(q(".aa img", li), "alt");
      var ico =
        { B_PIN: "mark", B_ANNUNCIO: "horn", B_HOT: "flame", B_HOT_NN: "flame", B_POLL: "poll", B_POLL_NN: "poll", B_MOVED: "move", B_LOCKED: "lock" }[st] ||
        (li.classList.contains("chiusa") ? "lock" : pinned ? "mark" : "scroll");
      if (["B_NEW", "B_HOT", "B_POLL"].indexOf(st) > -1) li.classList.add("wg-unread");
      li.classList.remove("thumb");
      qa(".tmb", li).forEach(function (im) {
        im.remove();
      });
      if (aa) aa.innerHTML = '<span class="wg-ticon">' + svg(ico, 18) + "</span>";
      var bb = q(".bb", li);
      if (bb && pinned)
        bb.insertAdjacentHTML("afterbegin", '<span class="wg-ttag">' + (li.classList.contains("annuncio") ? "Annuncio" : "In evidenza") + "</span>");
      var who = q(".zz .who a", li),
        zz = q(".zz", li);
      if (who && zz && C.avatars)
        zz.insertAdjacentHTML("afterbegin", '<span class="wg-ava" data-user="' + esc(attr(who, "href")) + '">' + esc(txt(who).charAt(0)) + "</span>");
      var xx = q(".xx", li);
      if (xx && xx.firstChild) xx.insertAdjacentHTML("afterbegin", "<small>Aperta da</small>");
      var wf = (attr(q(".bb .where a", li), "href").match(/[?&]f=(\d+)/) || [])[1],
        sc = wf && C.sections && C.sections["f" + wf];
      if (sc && sc.acc) li.style.setProperty("--acc", sc.acc);
    });
    if (C.avatars) loadAvatars(d);
  }
  function rename() {
    var rss = attr(q('link[type="application/rss+xml"]'), "title");
    if (d.body.id === "board" && rss) store("wg-real", rss);
    var real = store("wg-real") || rss || txt(q(".nav a"));
    if (!C.title || !real || real === C.title) return;
    function swap(t) {
      return t.split(real).join(C.title);
    }
    if (d.title.indexOf(real) > -1) d.title = swap(d.title);
    qa(".container > .header, .container > .nav, .menuwrap, .wg-stats, .wg-rail, .wg-sec-head").forEach(function (root) {
      var w = d.createTreeWalker(root, 4),
        n;
      while ((n = w.nextNode())) if (n.nodeValue.indexOf(real) > -1) n.nodeValue = swap(n.nodeValue);
    });
  }
  function safe(fn) {
    try {
      fn();
    } catch (e) {
      if (window.console) console.warn("Skin WG:", e);
    }
  }
  var BASE = "";
  function siteBase() {
    if (location.hostname.indexOf("msg.") !== 0) return "";
    var a = q(".nav li a") || q(".header a");
    try {
      return a ? new URL(a.href).origin : "";
    } catch (e) {
      return "";
    }
  }
  function abs(href) {
    return BASE && /^\//.test(href) ? BASE + href : href;
  }
  function alignBar() {
    var bar = q(".wg-topbar"),
      box = q(".container"),
      body = d.body;
    if (!bar || !box) return;
    var rail = q(".wg-rail"),
      rw = rail && rail.getClientRects().length ? 68 : 0,
      r = box.getBoundingClientRect(),
      room = r.left - rw,
      boxed = !C.fullBar && window.innerWidth > 768 && room > 110;
    if (!r.width) return;
    body.classList.toggle("wg-bar-boxed", boxed);
    ["left", "width", "right"].forEach(function (k) {
      bar.style.removeProperty(k);
    });
    body.classList.remove("wg-bar-compact");
    var av = q(".menuwrap .left > li:first-child > a .avatar");
    if (av) av.style.removeProperty("left");
    if (!boxed) return;
    bar.style.setProperty("left", r.left + "px", "important");
    bar.style.setProperty("width", r.width + "px", "important");
    bar.style.setProperty("right", "auto", "important");
    if (av && av.offsetWidth) {
      var w = av.offsetWidth,
        edge = !rw ? 0 : r.left - 236 > w + 20 ? 236 : 68;
      av.style.setProperty(
        "left",
        parseFloat(getComputedStyle(av).left) + edge + (r.left - edge - w) / 2 - av.getBoundingClientRect().left + "px",
        "important",
      );
    }
    var L = q(".menuwrap .left"),
      R = q(".menuwrap .right");
    if (L && R && R.getBoundingClientRect().left - L.getBoundingClientRect().right < 12) body.classList.add("wg-bar-compact");
  }
  function watchBar() {
    var raf = 0;
    function later() {
      if (!raf)
        raf = requestAnimationFrame(function () {
          raf = 0;
          alignBar();
        });
    }
    alignBar();
    window.addEventListener("resize", later);
    window.addEventListener("load", later);
    [200, 800, 2000].forEach(function (ms) {
      setTimeout(later, ms);
    });
  }
  function isLight() {
    return d.documentElement.classList.contains("wg-light");
  }
  function setTheme(light) {
    d.documentElement.classList.toggle("wg-light", light);
    try {
      localStorage.setItem("wg-theme", light ? "light" : "dark");
    } catch (e) {}
    qa(".wg-theme-btn").forEach(function (b) {
      b.classList.toggle("is-light", light);
      b.setAttribute("aria-pressed", String(light));
      var l = q(".wg-rail-label", b);
      if (l) l.textContent = light ? "Tema chiaro" : "Tema scuro";
    });
  }
  function buildRail() {
    if (q(".wg-rail") || !C.rail) return;
    var bar = q(".menuwrap");
    if (bar && bar.parentNode && bar.parentNode !== d.body) bar.parentNode.classList.add("wg-topbar");
    var here = location.pathname + location.search,
      name = forumName() || "W";
    function item(r) {
      if (r.group) return '<span class="wg-rail-group">' + esc(r.group) + "</span>";
      var on = r.href !== "#" && (r.href === "/" ? here === "/" : here.indexOf(r.href.replace(/^\//, "")) > -1);
      return (
        '<a class="wg-rail-item' +
        (on ? " on" : "") +
        (r.href === "#" ? " is-soon" : "") +
        '" href="' +
        esc(abs(r.href)) +
        '" title="' +
        esc(r.label) +
        '">' +
        '<span class="wg-rail-ico">' +
        svg(r.icon, 18) +
        '</span><span class="wg-rail-label">' +
        esc(r.label) +
        "</span></a>"
      );
    }
    var nav = d.createElement("nav");
    nav.className = "wg-rail";
    nav.style.zIndex = "999";
    nav.setAttribute("aria-label", "Menu laterale");
    nav.innerHTML =
      '<a class="wg-rail-crest" href="' +
      esc(abs("/")) +
      '" title="' +
      esc(name) +
      '"><span class="wg-rail-shield">' +
      (isUrl(C.railLogo) ? '<img src="' + esc(C.railLogo) + '" alt="">' : "<b>" + esc(name.charAt(0)) + "</b>") +
      '</span><span class="wg-rail-label wg-rail-name">' +
      esc(name) +
      "</span></a>" +
      '<div class="wg-rail-list">' +
      C.rail.map(item).join("") +
      "</div>" +
      '<div class="wg-rail-foot">' +
      '<button type="button" class="wg-rail-item wg-theme-btn" title="Cambia tema"><span class="wg-rail-ico wg-theme-ico">' +
      svg("moon", 16) +
      svg("sun", 16) +
      '</span><span class="wg-rail-label">Tema scuro</span><i class="wg-switch" aria-hidden="true"></i></button>' +
      '<button type="button" class="wg-rail-item wg-up-btn" title="Torna su"><span class="wg-rail-ico">' +
      svg("up", 18) +
      '</span><span class="wg-rail-label">Torna su</span></button></div>';
    d.body.appendChild(nav);
    d.body.classList.add("wg-has-rail");
    setTheme(isLight());
    q(".wg-theme-btn", nav).addEventListener("click", function () {
      setTheme(!isLight());
    });
    q(".wg-up-btn", nav).addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  function freshSheets() {
    var ids = (C.sheetSections || []).map(String),
      f = (location.search.match(/[?&]f=(\d+)/) || [])[1];
    if (!f)
      qa(".nav a").forEach(function (a) {
        var m = (attr(a, "href").match(/[?&]f=(\d+)/) || [])[1];
        if (m) f = m;
      });
    if (!f || ids.indexOf(String(f)) < 0) return;
    var hit = store("wg-sheets4" + myId());
    if (hit && hit.t > Date.now() - 6e4) return;
    try {
      localStorage.removeItem("wg-sheets4" + myId());
      qa('li[class*="box_m"], .big_list > li').forEach(function (li) {
        var m = (li.className.match(/(?:box_m|\bm)(\d+)/) || [])[1];
        if (m) localStorage.removeItem("olf-char1:" + m);
      });
    } catch (e) {}
  }
  function init() {
    BASE = siteBase();
    safe(freshSheets);
    qa(".wg-update").forEach(function (el) {
      if ((el.getAttribute("style") || "").indexOf("--img") > -1) el.classList.add("has-img");
    });
    safe(buildRail);
    var API = {
      ready: true,
      BASE: BASE,
      abs: abs,
      C: C,
      q: q,
      qa: qa,
      txt: txt,
      esc: esc,
      svg: svg,
      store: store,
      isUrl: isUrl,
      AMP: AMP,
      decodePage: decodePage,
      memberIds: memberIds,
      apiUsers: apiUsers,
      isHiddenUser: isHiddenUser,
      parseWhen: parseWhen,
      safe: safe,
      loadAvatars: loadAvatars,
      myId: myId,
      recent: RECENT,
      renderRecent: renderRecent,
      getChar: getChar,
      sheetIndex: sheetIndex,
      readSheetDoc: readSheetDoc,
      sheetFor: sheetFor,
      avatarBox: avatarBox,
      rawCats: RAWCATS,
      active24: active24,
    };
    window.WG = API;
    (window.WG_PLUGINS || []).forEach(function (fn) {
      safe(function () {
        fn(API);
      });
    });
    safe(decorateMenus);
    safe(buildHero);
    safe(buildNav);
    safe(watchBar);
    safe(decorateLeftMenu);
    safe(decorateCreate);
    safe(decorateButtons);
    if (d.body.id === "user") safe(buildUserCP);
    if (d.body.id === "topic") safe(buildTopic);
    if (d.body.id === "forum") safe(buildForum);
    if (d.body.id === "search")
      safe(function () {
        var f = q(".forum");
        if (f) topicRows(f);
      });
    if (d.body.id === "board") safe(boardParts);
    (API.after || []).forEach(safe);
    if (C.avatars && d.body.id === "board")
      safe(function () {
        loadAvatars(d);
      });
    safe(rename);
    [1500, 4000].forEach(function (ms) {
      setTimeout(function () {
        safe(rename);
      }, ms);
    });
  }
  function boardParts() {
    safe(function () {
      var map = {};
      qa(".board .big_list > li[id]").forEach(function (li) {
        map[li.id] = { name: txt(q(".web a", li)), desc: txt(q(".desc", li)) };
      });
      store("wg-sec", map);
    });
    safe(ghosts);
    var realms = (C.realmCategories || []).map(findCat);
    qa(".board > li.skin_tbl").forEach(function (cat) {
      RAWCATS.push(cat.cloneNode(true));
      safe(function () {
        if (realms.indexOf(cat) < 0) qa(".big_list > li", cat).forEach(buildCard);
      });
    });
    safe(buildStats);
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init);
  else init();
})(window.WG_CONFIG);

/* ===== OLTRE LA FOSCHIA - aspetto: intestazioni delle categorie e sezioni ===== */
(function () {
  function run(W) {
    if (W.avLookDone) return;
    W.avLookDone = true;
    var C = W.C || {},
      d = document;
    var MARKS = new RegExp("[" + String.fromCharCode(768) + "-" + String.fromCharCode(879) + "]", "g");
    function fold(x) {
      return String(x || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(MARKS, "")
        .replace(/\s+/g, " ")
        .trim();
    }
    function all(s, r) {
      return [].slice.call((r || d).querySelectorAll(s));
    }
    function one(s, r) {
      return (r || d).querySelector(s);
    }
    function tx(e) {
      return e
        ? String(e.textContent || "")
            .replace(/\s+/g, " ")
            .trim()
        : "";
    }
    /* categorie: sottotitolo e ideogramma nel cerchio */
    function cats() {
      var info = C.catInfo || {};
      all(".board > li.skin_tbl").forEach(function (cat) {
        if (cat.getAttribute("data-av")) return;
        var t = one(".mtitle", cat);
        if (!t) return;
        var name = t.getAttribute("data-ghost") || tx(t),
          k = fold(name),
          x = info[k];
        cat.setAttribute("data-av", "1");
        cat.classList.add("av-cat");
        cat.classList.add("av-cat-" + k.replace(/[^a-z]+/g, "-"));
        if (x) {
          t.setAttribute("data-kick", x[0]);
          var c = one(".mback_center", cat) || t.parentNode;
          if (c) c.setAttribute("data-k", x[1]);
        }
      });
    }
    /* sezioni: motivo della fascia in alto */
    function cards() {
      var S = C.sections || {};
      all("li.wg-card").forEach(function (li) {
        if (li.getAttribute("data-av")) return;
        li.setAttribute("data-av", "1");
        var cfg = S[li.id] || {};
        li.classList.add("av-pat-" + (cfg.pat || "lattice"));
      });
    }
    /* pagina di una sezione: colore della sezione nella testata */
    function page() {
      if (d.body.id !== "forum" && d.body.id !== "topic") return;
      var S = C.sections || {},
        f = "";
      all("ul.nav a").forEach(function (a) {
        var m = (a.getAttribute("href") || "").match(/[?&]f=([0-9]+)/);
        if (m) f = m[1];
      });
      var m = location.search.match(/[?&]f=([0-9]+)/);
      if (m) f = m[1];
      var cfg = S["f" + f];
      if (cfg && cfg.acc) {
        d.documentElement.style.setProperty("--sec-acc", cfg.acc);
        d.body.classList.add("av-sec-" + (cfg.pat || "lattice"));
      }
    }
    /* pulsante giorno / notte nella barra in alto: sole di giorno, luna di notte */
    function themeBtn() {
      var b = one(".wg-topbar .al-theme button");
      if (!b || b.getAttribute("data-av")) return;
      b.setAttribute("data-av", "1");
      b.title = "Giorno / notte";
      b.setAttribute("aria-label", "Giorno / notte");
      b.innerHTML =
        '<svg class="av-moon" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="av-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>';
    }
    /* barra in alto: i menu si aprono con un clic, in un pannello a tutta pagina */
    var PK = {
      account: ["A", "Il mio account"],
      msg: ["M", "Messenger"],
      disc: ["D", "Discussioni"],
      admin: ["A", "Amministrazione"],
      mod: ["M", "Moderazione"],
      users: ["U", "Utenti"],
      ff: ["F", "Utenti e ForumFree"],
    };
    var PI = {
      user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
      edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
      img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
      up: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',
      gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
      mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
      key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
      out: '<path d="M15 4h4v16h-4"/><path d="M10 17l5-5-5-5M15 12H3"/>',
      bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
      talk: '<path d="M4 5h16v11H9l-5 4z"/>',
      fire: '<path d="M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 5"/>',
      folder: '<path d="M3 6h7l2 2h9v11H3z"/>',
      box: '<path d="M3 7h18v13H3zM3 7l2-3h14l2 3M10 12h4"/>',
      book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-4a2 2 0 0 0-2 2"/><path d="M20 4v14h-6"/>',
      lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
      pin: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
      move: '<path d="M5 12h14M13 6l6 6-6 6"/>',
      trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
      users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1"/><path d="M16 4a3.5 3.5 0 0 1 0 7M19 14a5 5 0 0 1 3 5v1"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
      star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
      globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
      check: '<path d="M5 12l5 5 9-10"/>',
      eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
      grid: '<rect x="3" y="3" width="8" height="8"/><rect x="13" y="3" width="8" height="8"/><rect x="3" y="13" width="8" height="8"/><rect x="13" y="13" width="8" height="8"/>',
      dot: '<path d="M12 7l5 5-5 5-5-5z"/>',
    };
    var PW = [
      [/esci|logout/, "out"],
      [/password/, "key"],
      [/avatar|album|logo|immagin|emotic/, "img"],
      [/upload/, "up"],
      [/firma|modifica (profilo|titolo|nome)|modifica$/, "edit"],
      [/profilo|utente|convalida/, "user"],
      [/impostaz|opzion|colori|skin|codice|script|grafica|tabs|men[uù]/, "gear"],
      [/email|newsletter|messagg|invia|rubrica/, "mail"],
      [/notific/, "bell"],
      [/attive|popolari/, "fire"],
      [/cartell|archivi/, "folder"],
      [/chiudi|apri discus|blocca/, "lock"],
      [/rilievo|annuncio|importante/, "pin"],
      [/spost|trasferisc|unisci|dividi/, "move"],
      [/elimin|cancell|ban\b/, "trash"],
      [/gruppi|staff|utenti|membri|livelli/, "users"],
      [/cerca|search/, "search"],
      [/online/, "eye"],
      [/preferit|top /, "star"],
      [/forumfree|crea il tuo|mobile|app|blog|forum/, "globe"],
      [/lette|approva/, "check"],
      [/discussion|post|iscrizion|sezion/, "talk"],
      [/pagine|wiki|guida|aiuto|categorie|regolam/, "book"],
    ];
    function pico(label) {
      var f = fold(label),
        k = "dot";
      for (var i = 0; i < PW.length; i++)
        if (PW[i][0].test(f)) {
          k = PW[i][1];
          break;
        }
      return '<svg viewBox="0 0 24 24" aria-hidden="true">' + PI[k] + "</svg>";
    }
    function esc(x) {
      return String(x == null ? "" : x).replace(/[&<>"']/g, function (ch) {
        return "&#" + ch.charCodeAt(0) + ";";
      });
    }
    function kindOf(li) {
      var a = one(":scope > a", li);
      if (!a) return "";
      var t = fold(a.getAttribute("title") || "") + " " + fold(tx(a));
      if (li.parentNode && li.parentNode.classList.contains("left") && li === li.parentNode.firstElementChild) return "account";
      if (/messenger/.test(t)) return "msg";
      if (/amministraz/.test(t)) return "admin";
      if (/moderaz/.test(t)) return "mod";
      if (/^ ?discussioni\b/.test(t) && li.parentNode.classList.contains("left")) return "disc";
      if (li.classList.contains("icon") && !li.classList.contains("help")) return one('a[href*="act=Members"]', li) ? "users" : "ff";
      return "";
    }
    var POP = null,
      PLAST = null;
    function closePop() {
      if (!POP) return;
      POP.classList.remove("is-open");
      d.body.classList.remove("av-pop-on");
      var p = POP;
      setTimeout(function () {
        if (p.parentNode && !p.classList.contains("is-open")) p.parentNode.removeChild(p);
      }, 220);
      POP = null;
      if (PLAST && PLAST.focus) PLAST.focus();
    }
    function openPop(li, kind, trigger) {
      closePop();
      var ul = one(":scope > ul", li),
        top = one(":scope > a", li);
      if (!ul) return;
      var info = PK[kind] || ["\u2726", tx(top)];
      var groups = [{ h: "", items: [] }],
        links = [];
      function add(a, label) {
        links.push(a);
        groups[groups.length - 1].items.push(
          '<a class="av-pop-i" href="' +
            esc(/^javascript:/i.test(a.getAttribute("href") || "") ? "#" : a.getAttribute("href") || "#") +
            '"' +
            (a.target ? ' target="' + esc(a.target) + '" rel="noopener"' : "") +
            ' data-i="' +
            (links.length - 1) +
            '"><i>' +
            pico(label) +
            "</i><span>" +
            esc(label) +
            "</span></a>",
        );
      }
      var th = top && (top.getAttribute("href") || "");
      if (th && !/^(#|javascript:)/i.test(th) && (kind === "account" || kind === "msg")) add(top, kind === "account" ? "Il mio profilo" : "Apri il Messenger");
      function walk(u) {
        all(":scope > li", u).forEach(function (x) {
          var sub = one(":scope > ul", x),
            a = one(":scope > a", x),
            label = a ? tx(a) : tx(x);
          if (sub) {
            groups.push({ h: label || "", items: [] });
            all("a", sub).forEach(function (s) {
              if (tx(s)) add(s, tx(s));
            });
            groups.push({ h: "", items: [] });
            return;
          }
          if (a && label) {
            add(a, label);
            return;
          }
          if (label) groups.push({ h: label, items: [] });
          else if (groups[groups.length - 1].items.length) groups.push({ h: "", items: [] });
        });
      }
      var uli = kind === "ff" ? one(".wg-topbar li.av-m-users") : null,
        uul = uli && one(":scope > ul", uli);
      if (kind === "users" || uul) {
        if (uul) groups[0].h = "Utenti";
        var on = d.createElement("a");
        on.setAttribute("href", "/?act=Online");
        add(on, "Chi \u00e8 online");
      }
      if (uul) {
        walk(uul);
        groups.push({ h: "ForumFree", items: [] });
      }
      walk(ul);
      var who = kind === "account" ? tx(one(".nick", top)) : "",
        ava = kind === "account" ? one(".avatar img", top) : null;
      var h =
        '<div class="av-pop-bg" data-x="1"></div><div class="av-pop-card" role="dialog" aria-modal="true" aria-labelledby="av-pop-t"><span class="av-pop-ghost" aria-hidden="true">' +
        info[0] +
        '</span><i class="av-pop-rod"></i><header class="av-pop-h">' +
        (ava ? '<span class="av-pop-ava"><img src="' + esc(ava.getAttribute("src")) + '" alt=""></span>' : "") +
        '<span class="av-pop-seal" aria-hidden="true">' +
        info[0] +
        '</span><div class="av-pop-tt"><small>Lilac & Gooseberries · ' +
        esc(info[1]) +
        '</small><h2 id="av-pop-t">' +
        esc(who || info[1]) +
        '</h2></div><button type="button" class="av-pop-x" data-x="1" aria-label="Chiudi">×</button></header><div class="av-pop-body">';
      groups.forEach(function (g) {
        if (!g.items.length) return;
        h += '<section class="av-pop-g">' + (g.h ? "<h3>" + esc(g.h) + "</h3>" : "") + '<div class="av-pop-grid">' + g.items.join("") + "</div></section>";
      });
      h += '</div><i class="av-pop-rod av-pop-rod-b"></i></div>';
      var p = d.createElement("div");
      p.className = "av-pop av-pop-" + kind;
      p.innerHTML = h;
      d.body.appendChild(p);
      POP = p;
      PLAST = trigger;
      d.body.classList.add("av-pop-on");
      p.addEventListener("click", function (e) {
        var x = e.target.closest("[data-x]");
        if (x) {
          e.preventDefault();
          closePop();
          return;
        }
        var it = e.target.closest(".av-pop-i");
        if (!it) return;
        var orig = links[+it.getAttribute("data-i")];
        if (!orig) return;
        var hr = orig.getAttribute("href") || "",
          special = !hr || /^(#|javascript:)/i.test(hr) || orig.getAttribute("onclick");
        if (special || !(e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1)) {
          if (special) {
            e.preventDefault();
            closePop();
            setTimeout(function () {
              orig.click();
            }, 30);
          }
        }
      });
      requestAnimationFrame(function () {
        p.classList.add("is-open");
        var f = one(".av-pop-i", p);
        if (f) f.focus();
      });
    }
    function menus() {
      all(".wg-topbar .menuwrap li.menu, .menuwrap li.menu").forEach(function (li) {
        if (li.getAttribute("data-avm")) return;
        var kind = kindOf(li),
          top = one(":scope > a", li);
        if (!kind || !top || !one(":scope > ul", li)) return;
        li.setAttribute("data-avm", kind);
        li.classList.add("av-m", "av-m-" + kind);
        top.setAttribute("aria-haspopup", "dialog");
        if (kind === "ff") {
          top.removeAttribute("title");
          top.setAttribute("data-av-tip", PK.ff[1]);
          top.setAttribute("aria-label", PK.ff[1]);
        } else if (!top.getAttribute("title")) top.setAttribute("title", (PK[kind] || [])[1] || tx(top));
        top.addEventListener(
          "click",
          function (e) {
            e.preventDefault();
            e.stopPropagation();
            openPop(li, kind, top);
          },
          true,
        );
      });
      all(".wg-topbar ul.right>li.wg-nav>a").forEach(function (a) {
        var l = tx(one(".wg-nav-label", a)) || tx(a);
        a.removeAttribute("title");
        a.removeAttribute("data-av-tip");
        if (l) a.setAttribute("aria-label", l);
      });
      all(".wg-topbar ul.left>li.menu>a").forEach(function (a) {
        if (a.getAttribute("title") || a.getAttribute("data-av-tip") || a.classList.contains("al-tt-btn") || a.classList.contains("al-cal-btn")) return;
        var l = (tx(one(".wg-nav-label", a)) || tx(a)).replace(/[0-9]+/g, "").trim();
        if (l) {
          a.setAttribute("title", l);
          if (!a.getAttribute("aria-label")) a.setAttribute("aria-label", l);
        }
      });
      var ffl = one(".wg-topbar ul.right>li.av-m-ff:not(.rss)");
      if (ffl)
        all(".wg-topbar ul.right>li").forEach(function (x) {
          var c = x.classList;
          if (
            c.contains("wg-nav") ||
            c.contains("av-m") ||
            c.contains("al-theme") ||
            c.contains("av-m-x") ||
            c.contains("login") ||
            one("form", x) ||
            getComputedStyle(x).display === "none"
          )
            return;
          c.add("av-m-x");
          ffl.parentNode.insertBefore(x, ffl.nextSibling);
        });
      if (!d.body.getAttribute("data-avm")) {
        d.body.setAttribute("data-avm", "1");
        d.addEventListener("keydown", function (e) {
          if (e.key === "Escape" && POP) closePop();
        });
      }
    }
    /* suggerimenti al passaggio del mouse, nello stile del pannello a destra (al posto di quelli grigi del browser) */
    var TIP = null,
      TNO = ".wg-topbar li.wg-nav a, .wg-topbar li.al-tt-li a, .wg-topbar .al-tt-btn, .wg-topbar li.al-cal-li a",
      TSEL =
        ".wg-topbar [title], .wg-topbar ul.left>li.menu>a, .wg-topbar [data-av-tip], .al3-ns [title], .al3-ns [data-av-tip], .al3-pbar [title], .al3-pbar [data-av-tip], .al3-tools [title]";
    function tipShow(t) {
      if (t.matches(TNO)) {
        t.removeAttribute("title");
        t.removeAttribute("data-av-tip");
        return;
      }
      var s = t.getAttribute("title");
      if (s) {
        t.setAttribute("data-av-tip", s);
        t.removeAttribute("title");
        if (!t.getAttribute("aria-label")) t.setAttribute("aria-label", s);
      }
      s = t.getAttribute("data-av-tip") || (t.closest(".wg-topbar") ? t.getAttribute("aria-label") : "");
      if (!s) return;
      if (!TIP) {
        TIP = d.createElement("div");
        TIP.className = "av-tip";
        TIP.setAttribute("role", "tooltip");
        d.body.appendChild(TIP);
      }
      var p = s.split("|");
      TIP.innerHTML = esc(p[0]) + (p[1] ? "<small>" + esc(p.slice(1).join(" ")) + "</small>" : "");
      TIP.classList.add("is-on");
      var r = t.getBoundingClientRect(),
        w = TIP.offsetWidth,
        h = TIP.offsetHeight,
        x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8),
        y = t.closest(".wg-topbar") ? r.top + r.height / 2 + 23 : r.bottom + 10;
      if (y + h > innerHeight - 8) y = r.top - h - 10;
      TIP.style.left = Math.round(x) + "px";
      TIP.style.top = Math.round(y) + "px";
    }
    function tips() {
      if (d.documentElement.getAttribute("data-avtip")) return;
      d.documentElement.setAttribute("data-avtip", "1");
      d.addEventListener(
        "mouseover",
        function (e) {
          var t = e.target.closest && e.target.closest(TSEL);
          if (t) tipShow(t);
        },
        true,
      );
      d.addEventListener(
        "focusin",
        function (e) {
          var t = e.target.closest && e.target.closest(TSEL);
          if (t && t.matches && t.matches(":focus-visible")) tipShow(t);
        },
        true,
      );
      function hide(e) {
        var t = e.target.closest && e.target.closest("[data-av-tip]");
        if (!t || !TIP) return;
        if (e.relatedTarget && t.contains(e.relatedTarget)) return;
        TIP.classList.remove("is-on");
      }
      d.addEventListener("mouseout", hide, true);
      d.addEventListener("focusout", hide, true);
      window.addEventListener(
        "scroll",
        function () {
          if (TIP) TIP.classList.remove("is-on");
        },
        { passive: true },
      );
    }
    /* Messenger: lettura di un messaggio come una lettera (mittente in testa, testo a tutta larghezza) */
    function msgView() {
      var b = d.body;
      if (!b || b.id !== "msg" || !b.classList.contains("code-03")) return;
      all("li.post").forEach(function (li) {
        if (li.getAttribute("data-avmv")) return;
        var tb = one(":scope > table", li);
        if (!tb) return;
        li.setAttribute("data-avmv", "1");
        li.classList.add("av-mv");
        var nick = one(".nick a", li),
          img = one("td.left .avatar img", li),
          g = tx(one(".u_group dd", li)),
          ps = tx(one(".u_posts dd", li)),
          jn = tx(one(".u_joined dd", li)),
          when = tx(one(".when", li)).replace(/^inviato il\s*/i, ""),
          btn = one("tr.top .mini_buttons.rt", li);
        if (/^(utente|member)$/i.test(g)) g = "Nuovo arrivato";
        var h = d.createElement("div");
        h.className = "av-mv-head";
        h.innerHTML =
          '<a class="av-mv-ava"' +
          (nick ? ' href="' + esc(nick.getAttribute("href") || "#") + '"' : "") +
          ">" +
          (img ? '<img src="' + esc(img.getAttribute("src")) + '" alt="">' : "<span>" + esc((tx(nick) || "?").charAt(0)) + "</span>") +
          '</a><div class="av-mv-who"><small class="av-mv-k">Da</small>' +
          (nick ? '<a href="' + esc(nick.getAttribute("href") || "#") + '">' + esc(tx(nick)) + "</a>" : "<b>" + esc("Utente") + "</b>") +
          "<small>" +
          esc([g, ps ? ps + " messaggi" : "", jn ? "iscritto il " + jn : ""].filter(Boolean).join(" · ")) +
          '</small></div><div class="av-mv-side"><span class="av-mv-when">' +
          esc(when) +
          "</span></div>";
        if (btn) one(".av-mv-side", h).appendChild(btn);
        li.insertBefore(h, tb);
      });
    }
    /* utenti collegati: una scheda per persona (ritratto, personaggio, dove si trova, da quanto) */
    function onlineView() {
      var b = d.body;
      if (!b || b.id !== "online") return;
      var list = one(".online ol.big_list") || one("ol.big_list");
      if (!list || list.getAttribute("data-avon")) return;
      list.setAttribute("data-avon", "1");
      list.classList.add("av-on-list");
      var GRP = { gruppo1: "Staff", gruppo2: "Giocatore", gruppo3: "Lettore" },
        MAIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
        PIN =
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/></svg>';
      function ago(t) {
        if (!t) return "";
        var m = Math.round((Date.now() - t) / 6e4),
          x = new Date(t);
        if (m < 1) return "adesso";
        if (m < 60) return m + " min fa";
        return "alle " + x.getHours() + ":" + ("0" + x.getMinutes()).slice(-2);
      }
      var nu = 0,
        ng = 0;
      all(":scope > li", list).forEach(function (li) {
        var mid = (li.className.match(/\bbox_m(\d+)/) || [])[1] || "",
          nick = one(".bb .nick a", li),
          img = one(".aa img", li),
          dev = one(".bb .nick div", li),
          what = one(".yy .what", li),
          wl = what ? one("a", what) : null,
          whenEl = one(".yy .when", li),
          mp = one(".zz .mini_buttons a", li);
        if (mid) nu++;
        else ng++;
        var g = "";
        if (nick)
          Object.keys(GRP).forEach(function (k) {
            if (nick.classList.contains(k)) g = k;
          });
        var doing = what
            ? tx(what)
                .replace(wl ? tx(wl) : "\u0000", "")
                .replace(/[:\s]+$/, "")
            : "",
          t = whenEl ? (W.parseWhen ? W.parseWhen(tx(whenEl)) : 0) : 0,
          name = nick ? tx(nick) : tx(one(".bb .nick", li)) || "Visitatore";
        var c = d.createElement("div");
        c.className = "av-on-card" + (mid ? "" : " is-guest") + (li.classList.contains("box_mine") ? " is-me" : "") + (g ? " av-on-" + g : "");
        c.innerHTML =
          (mid
            ? '<a class="av-on-pic" href="' +
              esc(nick.getAttribute("href") || "#") +
              '" tabindex="-1" aria-hidden="true">' +
              (img ? '<img src="' + esc(img.getAttribute("src")) + '" alt="" loading="lazy">' : "<span>" + esc(name.charAt(0)) + "</span>") +
              "</a>"
            : '<span class="av-on-pic av-on-guest" aria-hidden="true">\u2726</span>') +
          '<div class="av-on-id">' +
          (mid
            ? '<a class="av-on-name" href="' + esc(nick.getAttribute("href") || "#") + '">' + esc(name) + "</a>"
            : '<b class="av-on-name">' + esc(/^\s*$/.test(name) ? "Visitatore" : name) + "</b>") +
          '<small class="av-on-sub">' +
          (g ? '<em class="av-on-g">' + GRP[g] + "</em>" : "") +
          '<span class="av-on-pl"></span></small></div>' +
          (mp && mid
            ? '<a class="av-on-mp" href="' +
              esc(mp.getAttribute("href") || "#") +
              '" aria-label="Scrivi un messaggio a ' +
              esc(name) +
              '" data-av-tip="Messaggio">' +
              MAIL +
              "</a>"
            : "") +
          '<div class="av-on-act">' +
          PIN +
          '<span class="av-on-doing">' +
          esc(doing || "In giro per il forum") +
          (wl ? ' <a href="' + esc(wl.getAttribute("href") || "#") + '">' + esc(tx(wl)) + "</a>" : "") +
          "</span>" +
          (t ? '<time title="' + esc(tx(whenEl)) + '">' + ago(t) + "</time>" : "") +
          "</div>" +
          (dev && tx(dev) ? '<small class="av-on-dev" title="Visibile solo allo staff">' + esc(tx(dev)) + "</small>" : "");
        li.classList.add("av-on-li");
        li.insertBefore(c, li.firstChild);
        if (mid && W.getChar)
          Promise.resolve(W.getChar(mid))
            .then(function (ch) {
              ch = ch || {};
              if (ch.nome && ch.nome !== name) {
                var n = one(".av-on-name", c);
                n.textContent = ch.nome;
                one(".av-on-pl", c).textContent = "Interpretato da " + name;
              }
              if (ch.ritratto) {
                var p = one(".av-on-pic", c);
                p.innerHTML = '<img src="' + esc(ch.ritratto) + '" alt="" loading="lazy">';
              }
            })
            .catch(function () {});
      });
      var bar = one(".online .title.bottom") || one(".title.bottom");
      var head = d.createElement("div");
      head.className = "av-on-head";
      head.innerHTML =
        '<p class="av-on-count"><b>' +
        nu +
        "</b> " +
        (nu === 1 ? "utente" : "utenti") +
        (ng ? " · <b>" + ng + "</b> " + (ng === 1 ? "visitatore" : "visitatori") : "") +
        "</p>";
      if (bar) head.appendChild(bar);
      list.parentNode.insertBefore(head, list);
    }
    /* gruppi di sezioni in homepage: quando si chiudono e riaprono, ForumFree riscrive la classe del gruppo
   (solo "skin_tbl box_minus/box_plus") e la grafica si perde; qui le nostre classi vengono rimesse subito */
    function keepCats() {
      if (!window.MutationObserver) return;
      var skip = { skin_tbl: 1, box_minus: 1, box_plus: 1, nascosta: 1 };
      var mo = new MutationObserver(function (ms) {
        ms.forEach(function (m) {
          var el = m.target,
            miss = String(m.oldValue || "")
              .split(/\s+/)
              .filter(function (c) {
                return c && !skip[c] && !el.classList.contains(c);
              });
          if (miss.length) el.classList.add.apply(el.classList, miss);
        });
      });
      all("ul.board>li.skin_tbl[id]").forEach(function (li) {
        if (li.getAttribute("data-avkeep")) return;
        li.setAttribute("data-avkeep", "1");
        mo.observe(li, { attributes: true, attributeFilter: ["class"], attributeOldValue: true });
      });
    }
    function boot() {
      [keepCats, cats, cards, page, themeBtn, menus, tips, msgView, onlineView].forEach(function (fn) {
        W.safe(fn);
      });
      setTimeout(function () {
        W.safe(cats);
        W.safe(cards);
        W.safe(themeBtn);
      }, 800);
      setTimeout(function () {
        W.safe(themeBtn);
        W.safe(menus);
      }, 2000);
    }
    (W.after = W.after || []).push(boot);
  }
  if (window.WG && window.WG.ready) {
    run(window.WG);
    (window.WG.after || []).forEach(function (fn) {
      if (fn.name === "boot") window.WG.safe(fn);
    });
  } else (window.WG_PLUGINS = window.WG_PLUGINS || []).push(run);
})();

/* ===== OLTRE LA FOSCHIA - CALENDARIO: giocate in corso, turni, eventi e assenze =====
   Si apre dall'icona accanto a "Tocca a te" (o con #calendario nell'indirizzo).
   Legge i dati solo quando si preme Aggiorna, e solo dall'API di ForumFree (api.php): nessuna pagina
   viene aperta, quindi le visite delle discussioni non cambiano. Le sezioni si rileggono solo se hanno
   messaggi nuovi, le discussioni solo se e' cambiato il numero di risposte e se le hai gia' lette
   (cosi' il segno "nuovo" resta finche' non le apri tu). In memoria, solo nel browser di chi lo usa:
   id delle discussioni, titoli, id di chi ha scritto e date dei messaggi, date delle assenze.
   - Ogni turno dura C.turnDays giorni (7) dall'ultimo messaggio; tocca a chi aspetta da piu' tempo.
   - Eventi: discussioni di gioco con il titolo che comincia per [Evento] (date facoltative nel titolo).
   - Assenze: messaggi nel topic C.absenceTopic, es. "Assente dal 10/12 al 15/12"; i giorni di assenza
     di chi deve rispondere spostano la scadenza in avanti. */
(function () {
  function run(W) {
    if (W.alCalDone) return;
    W.alCalDone = true;
    var C = W.C || {},
      d = document,
      esc = W.esc;
    function one(s, r) {
      return (r || d).querySelector(s);
    }
    function all(s, r) {
      return [].slice.call((r || d).querySelectorAll(s));
    }
    function tx(e) {
      return e
        ? String(e.textContent || "")
            .replace(/\s+/g, " ")
            .trim()
        : "";
    }
    function P(v) {
      return Promise.resolve(v);
    }
    var ME = String((W.myId && W.myId()) || "");
    if (!ME) return;
    var GAME = (C.turnSections || []).map(String),
      SKIP = (C.turnSkip || []).map(String),
      DAY = 864e5,
      TURN = +(C.turnDays || 7),
      WIN = 12,
      ACTIVE = 45,
      MAXS = 8,
      MAXT = 12,
      KEY = "al-cal1",
      CID = String(C.forumId || "1090762");
    var MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"],
      GG = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"],
      GW = ["domenica", "luned\u00ec", "marted\u00ec", "mercoled\u00ec", "gioved\u00ec", "venerd\u00ec", "sabato"];
    var ICO =
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01"/></svg>';
    function dec(h) {
      var t = d.createElement("textarea");
      t.innerHTML = String(h || "");
      return t.value;
    }
    function day0(t) {
      var x = new Date(t);
      x.setHours(0, 0, 0, 0);
      return x.getTime();
    }
    function dm(t) {
      var x = new Date(t);
      return x.getDate() + "/" + (x.getMonth() + 1);
    }
    function when(s) {
      return W.parseWhen(String(s || "").replace(/^\s*inviato il\s*/i, "")) || 0;
    }
    function aj(u) {
      return fetch(u + "&cookie=1", { credentials: "same-origin" }).then(function (r) {
        if (!r.ok) throw new Error("api " + r.status);
        return r.json();
      });
    }
    function plain(h) {
      var x = new DOMParser().parseFromString(String(h || ""), "text/html");
      return String(x.body ? x.body.textContent : "")
        .replace(/\s+/g, " ")
        .trim();
    }
    function msgs(j) {
      return ((j && j.messages) || [])
        .map(function (m) {
          var u = (m && m.user) || {},
            i = (m && m.info) || {};
          return m && m.id && u.id ? { id: String(m.id), m: String(u.id), t: Date.parse(i.date || "") || 0, c: m.content } : null;
        })
        .filter(Boolean);
    }
    function load() {
      var o = null;
      try {
        o = JSON.parse(localStorage.getItem(KEY) || "null");
      } catch (e) {}
      return o && o.v === 1 ? o : { v: 1, api: null, sec: {}, top: {}, abs: null };
    }
    function save(o) {
      try {
        var keep = {};
        Object.keys(o.sec).forEach(function (f) {
          (o.sec[f].rows || []).forEach(function (r) {
            keep[r.t] = 1;
          });
        });
        Object.keys(o.top).forEach(function (t) {
          if (!keep[t]) delete o.top[t];
        });
        localStorage.setItem(KEY, JSON.stringify(o));
      } catch (e) {}
    }
    /* ----- date scritte a mano: 10/12, 10/12/2026, 10 dicembre, "dal 10 al 15/12" ----- */
    function mon(w) {
      w = String(w || "")
        .toLowerCase()
        .slice(0, 3);
      for (var i = 0; i < 12; i++) if (MESI[i].slice(0, 3) === w) return i;
      return -1;
    }
    function dates(t, ref) {
      var out = [],
        R = new Date(ref || Date.now()),
        m;
      t = String(t || "").replace(
        /\bdal\s+(\d{1,2})\s+al\s+(\d{1,2})((?:\s*[\/.\-]\s*\d{1,2}(?:[\/.\-]\d{2,4})?)|(?:\s+[a-z\u00e0-\u00f9]{3,}))/gi,
        "dal $1$3 al $2$3",
      );
      var re = /\b(\d{1,2})(?:\s*[\/.\-]\s*(\d{1,2})(?:[\/.\-](\d{2,4}))?|\s+([a-z]{3,9})\.?(?:\s+(\d{4}))?)/gi;
      while ((m = re.exec(t))) {
        var dd = +m[1],
          mm = m[2] ? +m[2] - 1 : mon(m[4]),
          yy = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : m[5] ? +m[5] : 0;
        if (mm < 0 || mm > 11 || dd < 1 || dd > 31) continue;
        var y = yy || R.getFullYear(),
          x = new Date(y, mm, dd).getTime();
        if (!yy && x < (ref || Date.now()) - 60 * DAY) x = new Date(y + 1, mm, dd).getTime();
        out.push(x);
      }
      return out;
    }
    function isEvent(ti) {
      return /^\s*[\[(]\s*evento\b|^\s*evento\s*[:\-\u2013\u2014]/i.test(String(ti || ""));
    }
    function evTitle(ti) {
      return (
        String(ti || "")
          .replace(/^\s*[\[(]\s*evento\s*[\])]?\s*[:\-\u2013\u2014]?\s*/i, "")
          .replace(/^\s*evento\s*[:\-\u2013\u2014]\s*/i, "")
          .replace(/\s*[(\[]\s*\d{1,2}[^)\]]*[)\]]\s*$/, "") || ti
      );
    }
    /* ----- turni (stessa regola di "Tocca a te") ----- */
    function merge(a, b) {
      var by = {};
      (a || []).concat(b || []).forEach(function (x) {
        if (x && x[2]) by[x[2]] = x;
      });
      return Object.keys(by)
        .map(function (k) {
          return by[k];
        })
        .sort(function (x, y) {
          return +x[2] - +y[2];
        });
    }
    function turnOf(seq) {
      var w = seq
          .filter(function (x) {
            return SKIP.indexOf(String(x[0])) < 0;
          })
          .slice(-WIN),
        last = {};
      w.forEach(function (x, i) {
        last[x[0]] = i;
      });
      var order = Object.keys(last).sort(function (a, b) {
        return last[a] - last[b];
      });
      return { order: order, next: order.length > 1 ? order[0] : "", solo: order.length < 2 };
    }
    function awayAt(abs, mid, t) {
      for (var i = 0; i < abs.length; i++) {
        var x = abs[i];
        if (x.m === mid && t >= x.a && t <= x.b) return x;
      }
      return null;
    }
    function due(lt, mid, abs) {
      var end = lt + TURN * DAY,
        used = {},
        frozen = 0,
        again = true,
        n = 0;
      while (again && n++ < 12) {
        again = false;
        abs.forEach(function (x, i) {
          if (used[i] || x.m !== mid) return;
          var s = Math.max(x.a, lt),
            e = Math.min(x.b, end);
          if (e > s) {
            used[i] = 1;
            end += e - s;
            frozen += e - s;
            again = true;
          }
        });
      }
      return { end: end, frozen: frozen };
    }
    /* ----- caricamento ----- */
    function api(o) {
      return aj("/api.php?cid=" + CID)
        .then(function (j) {
          var s = {},
            k = {};
          (function walk(list) {
            (list || []).forEach(function (x) {
              var id = String(x.id || "");
              if (id) {
                var lt = x.lastTopic || {},
                  v = {
                    n: dec(x.name || ""),
                    d: lt.date ? Date.parse(lt.date) : 0,
                    c: +(x.topics || 0),
                    k: +(x.topics || 0) + "/" + +(x.replies || 0) + "@" + (lt.date || ""),
                  };
                k[id] = v.k;
                if (GAME.indexOf(id) > -1) s[id] = v;
              }
              walk(x.subsections || x.sections);
            });
          })(j.sections);
          o.api = { t: Date.now(), s: s, k: k };
          return s;
        })
        .catch(function () {
          return (o.api && o.api.s) || {};
        });
    }
    function sections(o, s) {
      var now = Date.now(),
        ids = Object.keys(s)
          .filter(function (f) {
            return s[f].d ? s[f].d > now - ACTIVE * DAY : s[f].c > 0;
          })
          .sort(function (a, b) {
            return s[b].d - s[a].d || s[b].c - s[a].c;
          }),
        todo = ids
          .filter(function (f) {
            var c = o.sec[f];
            return !c || c.k !== s[f].k;
          })
          .slice(0, MAXS);
      Object.keys(o.sec).forEach(function (f) {
        if (ids.indexOf(f) < 0) delete o.sec[f];
      });
      return Promise.all(
        todo.map(function (f) {
          return aj("/api.php?f=" + f)
            .then(function (j) {
              o.sec[f] = { k: s[f].k, n: s[f].n, rows: rowsOf(j) };
            })
            .catch(function () {});
        }),
      ).then(function () {
        return ids;
      });
    }
    function topics(o, ids) {
      var now = Date.now(),
        list = [];
      ids.forEach(function (f) {
        var c = o.sec[f];
        if (!c) return;
        (c.rows || []).forEach(function (r) {
          if (r.x) return;
          var ev = isEvent(r.ti),
            span = ev ? dates(r.ti, r.lt) : [];
          if ((r.lt || 0) < now - ACTIVE * DAY && !(span.length && span[span.length - 1] > now)) return;
          list.push({ f: f, sn: c.n, r: r });
        });
      });
      list.sort(function (a, b) {
        return (b.r.lt || 0) - (a.r.lt || 0);
      });
      var todo = list
        .filter(function (x) {
          var c = o.top[x.r.t];
          return (!c || c.n !== x.r.n) && !x.r.u;
        })
        .slice(0, MAXT);
      return Promise.all(
        todo.map(function (x) {
          var tot = x.r.n + 1,
            got = [];
          function pg(st, k) {
            return aj("/api.php?t=" + x.r.t + (st ? "&st=" + st : "")).then(function (j) {
              var ms = msgs(j);
              got = got.concat(ms);
              if (ms.length && st + ms.length < tot && k < 2) return pg(st + ms.length, k + 1);
            });
          }
          return pg(Math.max(0, tot - 15), 0)
            .then(function () {
              var old = (o.top[x.r.t] || {}).p || [];
              o.top[x.r.t] = {
                n: x.r.n,
                p: merge(
                  old,
                  got.map(function (q) {
                    return [q.m, q.t, q.id];
                  }),
                ).slice(-30),
              };
            })
            .catch(function () {});
        }),
      ).then(function () {
        return list;
      });
    }
    function absences(o) {
      var id = String(C.absenceTopic || "");
      if (!id) return P([]);
      var A = o.abs,
        K = (o.api && o.api.k) || {};
      if (A && A.id === id && A.f && A.k && K[A.f] === A.k) return P(A.l);
      var all = [],
        info = {};
      function pg(st, k) {
        return aj("/api.php?t=" + id + (st ? "&st=" + st : "")).then(function (j) {
          if (j.info) info = j.info;
          var ms = msgs(j);
          all = all.concat(ms);
          var tot = +(info.replies || 0) + 1,
            nx = st + ms.length;
          if (!st && nx < tot - 45) nx = tot - 45;
          if (ms.length && nx < tot && k < 4) return pg(nx, k + 1);
        });
      }
      return pg(0, 0)
        .then(function () {
          var map = {},
            seen = {},
            sp = String(info.start_pid || "");
          all
            .sort(function (a, b) {
              return a.t - b.t;
            })
            .forEach(function (q) {
              if (seen[q.id] || q.id === sp) return;
              seen[q.id] = 1;
              var m = q.m,
                t0 = q.t || Date.now(),
                t = plain(q.c);
              if (!t || /GG\/MM/i.test(t)) return;
              if (/rientrat|tornat|sono di nuovo|fine (dell')?assenza|annull/i.test(t)) {
                (map[m] || []).forEach(function (p) {
                  if (p[1] > t0) p[1] = t0;
                });
                return;
              }
              var ds = dates(t, t0),
                a,
                z;
              if (!ds.length && !/\bassent|\bvia\b|vacanz|ferie|impegn|\bpausa|non (ci )?sar[o\u00f2]|non potr[o\u00f2]|\bfuori\b|lontan|\bgiorn/i.test(t))
                return;
              if (ds.length > 1) {
                a = ds[0];
                z = ds[ds.length - 1];
              } else if (ds.length === 1) {
                if (/\b(dal|da|a partire)\b/i.test(t) && !/\bfino\b/i.test(t)) {
                  a = ds[0];
                  z = ds[0] + 6 * DAY;
                } else {
                  a = day0(t0);
                  z = ds[0];
                }
              } else {
                a = day0(t0);
                var nd = t.match(/\b(\d{1,2})\s+giorn/i);
                z = a + ((nd ? Math.max(1, +nd[1]) : 7) - 1) * DAY;
              }
              if (z < a) {
                var k = a;
                a = z;
                z = k;
              }
              (map[m] = map[m] || []).push([day0(a), day0(z) + DAY - 1]);
            });
          var l = [];
          Object.keys(map).forEach(function (m) {
            map[m].forEach(function (p) {
              if (p[1] > p[0]) l.push({ m: m, a: p[0], b: p[1] });
            });
          });
          var f = String(info.section_id || "");
          o.abs = { id: id, f: f, k: K[f] || "", l: l };
          return l;
        })
        .catch(function () {
          return (o.abs && o.abs.l) || [];
        });
    }
    function rowsOf(j) {
      return (j.threads || []).map(function (x) {
        var i = x.info || {},
          n = i.stats || {},
          a = i.start || {},
          z = i.last || {};
        return {
          t: String(x.id),
          ti: dec(x.title || ""),
          st: String(a.id || ""),
          lw: String(z.id || ""),
          lt: Date.parse(z.date || "") || 0,
          n: +(n.replies || 0),
          x: /clos|chius/i.test(String(i.status || "")) ? 1 : 0,
          u: +(i.unread || 0) ? 1 : 0,
        };
      });
    }
    function done(o) {
      var id = String(C.doneSection || ""),
        K = (o.api && o.api.k) || {};
      if (!id) return P();
      var c = o.done;
      if (c && c.k && c.k === K[id]) return P();
      return aj("/api.php?f=" + id)
        .then(function (j) {
          o.done = { k: K[id] || "", n: dec((j.info && j.info.name) || "Giocate concluse"), rows: rowsOf(j).slice(0, 30) };
        })
        .catch(function () {});
    }
    function doneList(o) {
      var list = [],
        seen = {};
      Object.keys(o.sec).forEach(function (f) {
        (o.sec[f].rows || []).forEach(function (r) {
          if (r.x && !seen[r.t]) {
            seen[r.t] = 1;
            list.push({ f: f, sn: o.sec[f].n, r: r });
          }
        });
      });
      if (o.done)
        (o.done.rows || []).forEach(function (r) {
          if (!seen[r.t]) {
            seen[r.t] = 1;
            list.push({ f: String(C.doneSection || ""), sn: o.done.n, r: r });
          }
        });
      return list
        .sort(function (a, b) {
          return (b.r.lt || 0) - (a.r.lt || 0);
        })
        .slice(0, 30)
        .map(function (x) {
          var r = x.r,
            tp = o.top[r.t],
            parts = [];
          (tp ? tp.p : []).concat([[r.st], [r.lw]]).forEach(function (q) {
            var m = q && q[0];
            if (m && parts.indexOf(m) < 0 && SKIP.indexOf(String(m)) < 0) parts.push(m);
          });
          return {
            t: r.t,
            ti: r.ti,
            sn: x.sn,
            ev: isEvent(r.ti),
            lt: r.lt || 0,
            lw: r.lw,
            parts: parts,
            order: parts,
            done: true,
            st: "done",
            mine: false,
            me: parts.indexOf(ME) > -1,
          };
        });
    }
    /* ----- modello: una voce per giocata ----- */
    function uniq(list) {
      var by = {};
      list.forEach(function (x) {
        var k = x.r.t,
          c = by[k];
        if (!c || (x.r.lt || 0) > (c.r.lt || 0)) by[k] = x;
      });
      return Object.keys(by).map(function (k) {
        return by[k];
      });
    }
    function model(o, list, abs) {
      var now = Date.now();
      return uniq(list).map(function (x) {
        var r = x.r,
          tp = o.top[r.t],
          seq = tp ? tp.p.slice() : [],
          lp = seq[seq.length - 1],
          g = { t: r.t, ti: r.ti, sn: x.sn, ev: isEvent(r.ti), lt: Math.max(r.lt || 0, lp ? lp[1] : 0), parts: [], next: "", solo: false, exact: !!tp };
        if (tp && r.lw && lp && lp[0] !== r.lw && (r.lt || 0) > lp[1]) seq.push([r.lw, r.lt, ""]);
        if (seq.length) {
          var seen = {};
          seq.forEach(function (q) {
            if (!seen[q[0]] && SKIP.indexOf(String(q[0])) < 0) {
              seen[q[0]] = 1;
              g.parts.push(q[0]);
            }
          });
          var t = turnOf(seq);
          g.next = t.next;
          g.solo = t.solo;
          g.order = t.order;
        } else {
          [r.st, r.lw].forEach(function (m) {
            if (m && g.parts.indexOf(m) < 0) g.parts.push(m);
          });
          g.solo = g.parts.length < 2;
          g.next = g.solo
            ? ""
            : g.parts.filter(function (m) {
                return m !== r.lw;
              })[0] || "";
          g.order = g.next
            ? [g.next].concat(
                g.parts.filter(function (m) {
                  return m !== g.next;
                }),
              )
            : g.parts.slice();
        }
        if (g.ev) {
          g.span = dates(r.ti, r.lt);
          if (g.span.length === 1) g.span.push(g.span[0]);
        }
        if (!g.solo && g.lt) {
          var dd = due(g.lt, g.next, abs);
          g.due = dd.end;
          g.frozen = dd.frozen;
          var aw = awayAt(abs, g.next, now);
          g.away = aw;
          g.st = aw ? "pause" : g.due < now ? "late" : g.due - now < 2 * DAY ? "soon" : "ok";
        } else g.st = "wait";
        g.mine = g.next === ME;
        return g;
      });
    }
    /* ----- nomi e ritratti ----- */
    var WHO = {};
    function who(mid) {
      if (!WHO[mid])
        WHO[mid] = P(W.getChar(mid))
          .then(function (c) {
            c = c || {};
            return { name: c.nome || c.nick || "", nick: c.nick || "", pic: (c.nome && c.ritratto) || c.ava || "" };
          })
          .catch(function () {
            return { name: "", nick: "", pic: "" };
          });
      return WHO[mid];
    }
    function fillNames(root) {
      all("[data-mid]", root).forEach(function (n) {
        var mid = n.getAttribute("data-mid");
        who(mid).then(function (w) {
          if (n.classList.contains("av-cal-av")) {
            n.title = w.name + (w.nick && w.nick !== w.name ? " (" + w.nick + ")" : "");
            if (w.pic) n.innerHTML = '<img src="' + esc(w.pic) + '" alt="">';
            else n.textContent = (w.name || "?").charAt(0);
          } else n.textContent = mid === ME && !n.classList.contains("av-cal-nm") ? "te" : w.name || "?";
        });
      });
    }

    /* ----- eventi: "[Evento]" diventa un'etichetta dorata, con le date leggibili ----- */
    function fmtSpan(sp) {
      if (!sp.length) return "";
      var a = new Date(sp[0]),
        b = new Date(sp[sp.length - 1]);
      if (sp.length < 2 || day0(sp[0]) === day0(sp[sp.length - 1])) return a.getDate() + " " + MESI[a.getMonth()];
      return a.getMonth() === b.getMonth()
        ? "dal " + a.getDate() + " al " + b.getDate() + " " + MESI[b.getMonth()]
        : "dal " + a.getDate() + " " + MESI[a.getMonth()] + " al " + b.getDate() + " " + MESI[b.getMonth()];
    }
    function decorate() {
      var w = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT, {
          acceptNode: function (n) {
            return /^\s*[\[(]\s*evento\s*[\])]/i.test(n.nodeValue) &&
              !(n.parentElement && n.parentElement.closest("script,style,textarea,input,select,[contenteditable],.av-pop,.av-ev-done"))
              ? 1
              : 3;
          },
        }),
        list = [],
        n;
      while ((n = w.nextNode())) list.push(n);
      list.forEach(function (n) {
        var el = n.parentElement;
        if (!el) return;
        var raw = n.nodeValue,
          span = dates(raw, Date.now()),
          ti = evTitle(raw).trim(),
          head = el.closest(".av-thead"),
          frag = d.createDocumentFragment(),
          chip = d.createElement("em");
        chip.className = "av-ev-chip";
        chip.textContent = "Evento";
        if (head) {
          var kick = one(".al-topic-kick", head);
          if (kick && !one(".av-ev-chip", kick)) kick.appendChild(chip);
          head.classList.add("av-thead-ev");
        } else frag.appendChild(chip);
        frag.appendChild(d.createTextNode(ti));
        if (span.length) {
          var wh = d.createElement("small");
          wh.className = "av-ev-when";
          wh.textContent = fmtSpan(span);
          frag.appendChild(wh);
        }
        el.replaceChild(frag, n);
        el.classList.add("av-ev-done");
        var row = el.closest("li.wg-trow");
        if (row) row.classList.add("av-ev-row");
      });
    }
    /* ----- finestra ----- */
    var box = null,
      trig = null,
      S = { y: 0, m: 0, sel: 0, data: null, done: [], abs: [], busy: false, f: "all", t: 0 };
    function chip(g) {
      var now = Date.now();
      if (g.done) return '<span class="av-cal-due">Conclusa' + (g.lt ? " \u00b7 " + dm(g.lt) : "") + "</span>";
      if (g.st === "wait") return '<span class="av-cal-due">In attesa di altri</span>';
      if (g.st === "pause")
        return '<span class="av-cal-due" title="Il conteggio riparte al rientro">In pausa \u00b7 assente fino al ' + dm(g.away.b) + "</span>";
      var left = g.due - now,
        lab;
      if (left < 0) {
        var n = Math.ceil(-left / DAY);
        lab = "Scaduto da " + n + (n === 1 ? " giorno" : " giorni");
      } else if (day0(g.due) === day0(now)) lab = "Scade oggi";
      else if (day0(g.due) === day0(now + DAY)) lab = "Scade domani";
      else lab = "Fra " + Math.ceil(left / DAY) + " giorni";
      return (
        '<span class="av-cal-due" title="Scadenza: ' +
        esc(GW[new Date(g.due).getDay()] + " " + dm(g.due)) +
        (g.frozen ? " (spostata per assenza)" : "") +
        '">' +
        lab +
        (g.frozen ? " \u00b7 +" + Math.round(g.frozen / DAY) + " g" : "") +
        "</span>"
      );
    }
    function card(g) {
      var ord = (g.order && g.order.length ? g.order : g.parts).slice(),
        pp =
          ord
            .slice(0, 6)
            .map(function (m, i) {
              return '<i class="av-cal-av' + (i === 0 && g.st !== "wait" && !g.done ? " is-cur" : "") + '" data-mid="' + esc(m) + '"></i>';
            })
            .join("") + (ord.length > 6 ? '<i class="av-cal-av av-cal-more">+' + (ord.length - 6) + "</i>" : "");
      var w = g.done
        ? g.lw
          ? 'Ultimo messaggio di <b data-mid="' + esc(g.lw) + '">\u2026</b>'
          : "Conclusa"
        : g.st === "wait"
          ? "Solo " + (g.parts[0] ? '<b data-mid="' + esc(g.parts[0]) + '">\u2026</b>' : "un giocatore")
          : g.mine
            ? "<b>Tocca a te</b>"
            : 'Tocca a <b data-mid="' + esc(g.next) + '">\u2026</b>';
      return (
        '<a class="av-cal-g is-' +
        g.st +
        (g.mine ? " is-me" : "") +
        (g.ev ? " is-ev" : "") +
        '" href="/?t=' +
        esc(g.t) +
        '&amp;view=getnewpost"><span class="av-cal-g-top"><small>' +
        esc(g.sn || "") +
        "</small>" +
        (g.ev
          ? '<em class="av-cal-tag">Evento' +
            (g.span && g.span.length ? " \u00b7 " + dm(g.span[0]) + (g.span[1] !== g.span[0] ? "\u2013" + dm(g.span[1]) : "") : "") +
            "</em>"
          : "") +
        '</span><b class="av-cal-g-ti">' +
        esc(g.ev ? evTitle(g.ti) : g.ti) +
        '</b><span class="av-cal-g-pp"' +
        (g.done ? "" : ' title="In ordine di turno"') +
        ">" +
        pp +
        '</span><span class="av-cal-g-bot"><span class="av-cal-who">' +
        w +
        "</span>" +
        chip(g) +
        "</span></a>"
      );
    }
    function awayRow(x) {
      var now = Date.now(),
        on = now >= x.a && now <= x.b;
      return (
        '<div class="av-cal-a' +
        (on ? " is-on" : "") +
        '"><i class="av-cal-av" data-mid="' +
        esc(x.m) +
        '"></i><span><b data-mid="' +
        esc(x.m) +
        '">\u2026</b><small>' +
        (on ? "Assente fino al " + dm(x.b) : "Dal " + dm(x.a) + " al " + dm(x.b)) +
        "</small></span></div>"
      );
    }
    function dayInfo(t) {
      var e = t + DAY - 1,
        g = S.data || [];
      return {
        turn: g.filter(function (x) {
          return x.due && x.st !== "wait" && x.due >= t && x.due <= e;
        }),
        ev: g.filter(function (x) {
          return x.ev && x.span && x.span.length && x.span[0] <= e && x.span[1] + DAY - 1 >= t;
        }),
        away: S.abs.filter(function (x) {
          return x.a <= e && x.b >= t;
        }),
      };
    }
    function grid() {
      var first = new Date(S.y, S.m, 1),
        start = first.getTime() - ((first.getDay() + 6) % 7) * DAY,
        today = day0(Date.now()),
        h = "";
      GG.forEach(function (n) {
        h += '<span class="av-cal-wd">' + n + "</span>";
      });
      for (var i = 0; i < 42; i++) {
        var t = day0(start + i * DAY + 3600e3 * 3),
          dt = new Date(t),
          inm = dt.getMonth() === S.m,
          inf = dayInfo(t),
          cls =
            "av-cal-d" +
            (inm ? "" : " is-out") +
            (t === today ? " is-today" : "") +
            (t < today ? " is-past" : "") +
            (S.sel === t ? " is-sel" : "") +
            (inf.ev.length ? " has-ev" : "") +
            (inf.away.length ? " has-away" : "");
        var dots = "";
        if (inf.turn.length) {
          var me = inf.turn.some(function (x) {
            return x.mine;
          });
          dots += '<i class="k-turn' + (me ? " k-me" : "") + '"></i>';
          if (inf.turn.length > 1) dots += '<i class="k-turn"></i>';
        }
        if (inf.away.length) dots += '<i class="k-away"></i>';
        var lab =
          GW[dt.getDay()] +
          " " +
          dt.getDate() +
          " " +
          MESI[dt.getMonth()] +
          (inf.turn.length ? ", " + inf.turn.length + (inf.turn.length === 1 ? " scadenza" : " scadenze") : "") +
          (inf.ev.length ? ", evento" : "") +
          (inf.away.length ? ", " + inf.away.length + (inf.away.length === 1 ? " assenza" : " assenze") : "");
        h +=
          '<button type="button" class="' +
          cls +
          '" data-d="' +
          t +
          '" aria-label="' +
          esc(lab) +
          '"' +
          (S.sel === t ? ' aria-pressed="true"' : "") +
          "><b>" +
          dt.getDate() +
          '</b><span class="av-cal-dots">' +
          dots +
          "</span></button>";
        if (i === 34 && new Date(start + 35 * DAY + 3600e3 * 3).getMonth() !== S.m) break;
      }
      return h;
    }
    function side() {
      var g = (S.data || []).slice(),
        h = "",
        now = Date.now();
      if (S.sel) {
        var inf = dayInfo(S.sel),
          dt = new Date(S.sel);
        h +=
          '<div class="av-cal-sh"><h3>' +
          GW[dt.getDay()] +
          " " +
          dt.getDate() +
          " " +
          MESI[dt.getMonth()] +
          '</h3><button type="button" class="av-cal-all" data-all="1">Tutte le giocate</button></div>';
        var gt = inf.turn.filter(function (x) {
          return !x.ev;
        });
        if (inf.ev.length) h += "<h4>Eventi</h4>" + inf.ev.map(card).join("");
        if (gt.length) h += "<h4>Giocate</h4>" + gt.map(card).join("");
        if (inf.away.length) h += "<h4>Assenti</h4>" + inf.away.map(awayRow).join("");
        if (!inf.ev.length && !gt.length && !inf.away.length) h += '<p class="av-cal-none">Nessuna scadenza, evento o assenza in questo giorno.</p>';
        return h;
      }
      var rank = { late: 0, pause: 1, soon: 2, ok: 3, wait: 4 };
      g.sort(function (a, b) {
        return b.ev - a.ev || b.mine - a.mine || rank[a.st] - rank[b.st] || (a.due || 9e15) - (b.due || 9e15);
      });
      var meIn = function (x) {
          return x.parts.indexOf(ME) > -1;
        },
        nMine = g.filter(meIn).length,
        nTurn = g.filter(function (x) {
          return x.mine;
        }).length,
        tot = g.length,
        F = S.f,
        TT = { all: "In corso", mine: "Le mie giocate", turn: "Tocca a me", done: "Concluse" };
      if (F === "mine") g = g.filter(meIn);
      else if (F === "turn")
        g = g.filter(function (x) {
          return x.mine;
        });
      else if (F === "done") g = (S.done || []).slice();
      var cnt =
        F === "done"
          ? g.length + (g.length === 1 ? " giocata conclusa" : " giocate concluse")
          : tot + (tot === 1 ? " giocata" : " giocate") + (nTurn ? " \u00b7 <b>" + nTurn + " tocca a te</b>" : "");
      h +=
        '<div class="av-cal-sh"><h3>' +
        TT[F] +
        '</h3><span class="av-cal-n">' +
        cnt +
        '</span></div><div class="av-cal-fl" role="group" aria-label="Mostra">' +
        [
          ["all", "Tutte"],
          ["mine", "Le mie" + (nMine ? " \u00b7 " + nMine : "")],
          ["turn", "Tocca a me" + (nTurn ? " \u00b7 " + nTurn : "")],
          ["done", "Concluse"],
        ]
          .map(function (b) {
            return '<button type="button" data-fl="' + b[0] + '" aria-pressed="' + (F === b[0]) + '">' + b[1] + "</button>";
          })
          .join("") +
        "</div>";
      var ge = g.filter(function (x) {
          return x.ev;
        }),
        gg = g.filter(function (x) {
          return !x.ev;
        });
      ge.sort(function (a, b) {
        return F === "done" ? b.lt - a.lt : ((a.span && a.span[0]) || 9e15) - ((b.span && b.span[0]) || 9e15);
      });
      var none = {
        all: "Nessuna giocata attiva negli ultimi " + ACTIVE + " giorni.",
        mine: "Non partecipi a nessuna giocata in corso.",
        turn: "Al momento non tocca a te in nessuna giocata.",
        done: "Nessuna giocata conclusa, per ora.",
      };
      h += g.length
        ? (ge.length ? "<h4>Eventi</h4>" + ge.map(card).join("") : "") + (gg.length ? (ge.length ? "<h4>Giocate</h4>" : "") + gg.map(card).join("") : "")
        : S.busy
          ? '<p class="av-cal-none">Caricamento\u2026</p>'
          : !S.t
            ? '<p class="av-cal-none">Premi <b>Aggiorna</b> per caricare le giocate.<br><button type="button" class="av-cal-go" data-rf="1">Aggiorna</button></p>'
            : '<p class="av-cal-none">' + none[F] + "</p>";
      if (F === "done") return h;
      var aw = S.abs
        .filter(function (x) {
          return x.b >= now;
        })
        .sort(function (a, b) {
          return a.a - b.a;
        });
      if (aw.length) h += "<h4>Assenze</h4>" + aw.map(awayRow).join("");
      return h;
    }
    function paint() {
      if (!box) return;
      one(".av-cal-mt", box).textContent = MESI[S.m] + " " + S.y;
      one(".av-cal-grid", box).innerHTML = grid();
      var sd = one(".av-cal-side", box);
      sd.innerHTML = side();
      fillNames(sd);
      var t = S.t ? new Date(S.t) : null;
      one(".av-cal-st", box).textContent = S.busy
        ? "Aggiornamento\u2026"
        : t
          ? "Aggiornato " + (day0(S.t) === day0(Date.now()) ? "alle " : "il " + dm(S.t) + " alle ") + t.getHours() + ":" + ("0" + t.getMinutes()).slice(-2)
          : "";
    }
    function compute(o, list, abs) {
      S.abs = abs || [];
      S.data = model(o, list || [], S.abs);
      S.done = doneList(o);
      dot();
    }
    function fromCache() {
      var o = load(),
        list = [];
      S.t = o.t || 0;
      Object.keys(o.sec).forEach(function (f) {
        (o.sec[f].rows || []).forEach(function (r) {
          var now = Date.now(),
            ev = isEvent(r.ti),
            span = ev ? dates(r.ti, r.lt) : [];
          if (r.x) return;
          if ((r.lt || 0) < now - ACTIVE * DAY && !(span.length && span[span.length - 1] > now)) return;
          list.push({ f: f, sn: o.sec[f].n, r: r });
        });
      });
      compute(o, list, o.abs ? o.abs.l : []);
    }
    function refresh() {
      if (S.busy) return;
      S.busy = true;
      paint();
      var o = load();
      api(o)
        .then(function (s) {
          return Promise.all([
            sections(o, s).then(function (ids) {
              return topics(o, ids);
            }),
            absences(o),
            done(o),
          ]);
        })
        .then(function (r) {
          o.t = Date.now();
          save(o);
          compute(o, r[0], r[1]);
        })
        .catch(function () {})
        .then(function () {
          S.busy = false;
          S.t = load().t || S.t;
          paint();
        });
    }
    function open() {
      if (box) return;
      var now = new Date();
      S.y = now.getFullYear();
      S.m = now.getMonth();
      S.sel = 0;
      fromCache();
      box = d.createElement("div");
      box.className = "av-pop av-pop-cal";
      box.innerHTML =
        '<div class="av-pop-bg" data-x="1"></div><div class="av-pop-card" role="dialog" aria-modal="true" aria-labelledby="av-cal-t"><span class="av-pop-ghost" aria-hidden="true">C</span><i class="av-pop-rod"></i><header class="av-pop-h"><span class="av-pop-seal" aria-hidden="true">C</span><div class="av-pop-tt"><small>Incantatio \u00b7 Turni, eventi e assenze</small><h2 id="av-cal-t">Calendario delle giocate</h2></div><span class="av-cal-st" aria-live="polite"></span><button type="button" class="av-cal-rf" data-rf="1" aria-label="Aggiorna"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button><button type="button" class="av-pop-x" data-x="1" aria-label="Chiudi">\u00d7</button></header>' +
        '<div class="av-cal-body"><section class="av-cal-mon"><div class="av-cal-nav"><button type="button" data-nav="-1" aria-label="Mese precedente">\u2039</button><b class="av-cal-mt"></b><button type="button" data-nav="1" aria-label="Mese successivo">\u203a</button></div><div class="av-cal-grid"></div>' +
        '<ul class="av-cal-leg"><li><i class="k-turn"></i>Scadenza di un turno</li><li><i class="k-turn k-me"></i>Tocca a te</li><li><i class="k-ev"></i>Evento</li><li><i class="k-away"></i>Assenze</li></ul>' +
        '<p class="av-cal-rule">Ogni turno dura <b>' +
        TURN +
        " giorni</b> dall\u2019ultimo messaggio. Se chi deve rispondere ha segnalato un\u2019assenza, il conteggio si ferma per quei giorni." +
        (C.absenceTopic ? ' <a href="/?t=' + esc(C.absenceTopic) + '&amp;view=getlastpost">Segnala un\u2019assenza</a>' : "") +
        '</p></section><section class="av-cal-side" aria-live="polite"></section></div><i class="av-pop-rod av-pop-rod-b"></i></div>';
      d.body.appendChild(box);
      d.body.classList.add("av-pop-on");
      box.addEventListener("click", onClick);
      paint();
      requestAnimationFrame(function () {
        box.classList.add("is-open");
        var f = one(".av-cal-d.is-today", box) || one(".av-pop-x", box);
        if (f) f.focus();
      });
    }
    function close() {
      if (!box) return;
      var b = box;
      box = null;
      b.classList.remove("is-open");
      d.body.classList.remove("av-pop-on");
      setTimeout(function () {
        if (b.parentNode) b.parentNode.removeChild(b);
      }, 220);
      if (trig) trig.focus();
      if (location.hash === "#calendario") history.replaceState(null, "", location.pathname + location.search);
    }
    function onClick(e) {
      if (e.target.closest("[data-x]")) {
        e.preventDefault();
        close();
        return;
      }
      var fo = e.target.closest("[data-fl]");
      if (fo) {
        S.f = fo.getAttribute("data-fl");
        paint();
        return;
      }
      var n = e.target.closest("[data-nav]");
      if (n) {
        S.m += +n.getAttribute("data-nav");
        if (S.m < 0) {
          S.m = 11;
          S.y--;
        }
        if (S.m > 11) {
          S.m = 0;
          S.y++;
        }
        paint();
        return;
      }
      var dd = e.target.closest(".av-cal-d");
      if (dd) {
        var t = +dd.getAttribute("data-d");
        S.sel = S.sel === t ? 0 : t;
        var dt = new Date(t);
        if (dt.getMonth() !== S.m) {
          S.m = dt.getMonth();
          S.y = dt.getFullYear();
        }
        paint();
        var k = one('.av-cal-d[data-d="' + t + '"]', box);
        if (k) k.focus();
        return;
      }
      if (e.target.closest("[data-all]")) {
        S.sel = 0;
        paint();
        return;
      }
      if (e.target.closest("[data-rf]")) {
        refresh();
      }
    }
    function dot() {}
    function topbar() {
      var b = one(".wg-topbar .al-tt-btn");
      if (!b) return false;
      if (b.getAttribute("data-cal")) return true;
      b.setAttribute("data-cal", "1");
      b.setAttribute("aria-haspopup", "dialog");
      trig = b;
      b.addEventListener(
        "click",
        function (e) {
          e.preventDefault();
          e.stopImmediatePropagation();
          open();
        },
        true,
      );
      return true;
    }
    function learn() {
      if (d.body.id !== "topic") return;
      var t = (location.search.match(/[?&]t=(\d+)/) || [])[1];
      if (!t) return;
      var o = load(),
        row = null;
      Object.keys(o.sec).forEach(function (f) {
        (o.sec[f].rows || []).forEach(function (r) {
          if (r.t === t) row = r;
        });
      });
      if (!row) return;
      row.u = 0;
      var ps = all("li.post")
        .map(function (li) {
          var m = li.className.match(/box_m(\d+)/),
            pid = (li.id || "").replace(/\D/g, "");
          return m && pid ? [m[1], when(tx(one(".when", li))), pid] : null;
        })
        .filter(Boolean);
      if (ps.length) {
        var c = o.top[t] || {},
          p = merge(c.p || [], ps).slice(-30),
          lp = p[p.length - 1];
        o.top[t] = { n: lp && lp[1] >= (row.lt || 0) - 6e4 ? row.n : c.n, p: p };
      }
      save(o);
    }
    function boot() {
      setTimeout(function () {
        try {
          learn();
        } catch (e) {}
      }, 600);
      [0, 1500, 4000].forEach(function (ms) {
        setTimeout(function () {
          try {
            decorate();
          } catch (e) {}
        }, ms);
      });
      var n = 0;
      (function k() {
        if (topbar() || ++n > 20) return;
        setTimeout(k, 300);
      })();
      if (location.hash === "#calendario") setTimeout(open, 400);
      d.addEventListener("keydown", function (e) {
        if (!box) return;
        if (e.key === "Escape") {
          e.preventDefault();
          close();
          return;
        }
        var a = d.activeElement;
        if (!a || !a.classList.contains("av-cal-d")) return;
        var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
        if (!step) return;
        e.preventDefault();
        var t = day0(+a.getAttribute("data-d") + step * DAY + 3600e3 * 3),
          x = one('.av-cal-d[data-d="' + t + '"]', box);
        if (!x) {
          var dt = new Date(t);
          S.m = dt.getMonth();
          S.y = dt.getFullYear();
          paint();
          x = one('.av-cal-d[data-d="' + t + '"]', box);
        }
        if (x) x.focus();
      });
      window.addEventListener("hashchange", function () {
        if (location.hash === "#calendario") open();
      });
    }
    boot();
  }
  if (window.WG && window.WG.ready) run(window.WG);
  else (window.WG_PLUGINS = window.WG_PLUGINS || []).push(run);
})();
/* ===== OLTRE LA FOSCHIA - arrivo in homepage: gli archi scorrono fino al mondo ===== */
(function () {
  function go(e) {
    var a = e.target.closest ? e.target.closest("a.tc-arch, a.tc-land-cue, a.olf-jump") : null;
    if (!a) return;
    var id = (a.getAttribute("href") || "").replace(/^#/, "");
    var el = id ? document.getElementById(id) : null;
    if (!el) return;
    var box = el.closest ? el.closest("li.skin_tbl") || el : el;
    e.preventDefault();
    window.scrollTo({ top: box.getBoundingClientRect().top + window.scrollY - 76, behavior: "smooth" });
  }
  document.addEventListener("click", go);
})();
/* ===== OLTRE LA FOSCHIA - homepage: lo staff nel cruscotto, con i ritratti ===== */
(function () {
  function run(W) {
    if (W.tcStaffDone || document.body.id !== "board") return;
    W.tcStaffDone = true;
    var box = document.querySelector(".tc-staff-list[data-auto]");
    if (!box || !W.memberIds || !W.apiUsers) return;
    var esc = W.esc;
    Promise.resolve(W.memberIds())
      .then(function (ids) {
        return W.apiUsers(ids);
      })
      .then(function (users) {
        var staff = (users || []).filter(function (u) {
          return /^(Amministrazione|Moderazione)$/.test(tcGroup(u)) && !(W.isHiddenUser && W.isHiddenUser(u.nickname));
        });
        if (!staff.length) return;
        staff.sort(function (a, b) {
          return (tcGroup(a) === "Amministrazione" ? 0 : 1) - (tcGroup(b) === "Amministrazione" ? 0 : 1);
        });
        box.innerHTML = staff
          .map(function (u) {
            var n = String(u.nickname || "");
            return (
              '<a class="tc-mem" href="/?act=Profile&amp;MID=' +
              u.id +
              '"><span class="tc-pic">' +
              (u.avatar ? '<img src="' + esc(u.avatar) + '" alt="" loading="lazy">' : esc(n.charAt(0))) +
              '</span><span class="tc-mem-t"><b>' +
              esc(n) +
              "</b><small>" +
              esc(tcGroup(u).toLowerCase()) +
              "</small></span></a>"
            );
          })
          .join("");
      })
      .catch(function () {});
  }
  if (window.WG && window.WG.ready) run(window.WG);
  else (window.WG_PLUGINS = window.WG_PLUGINS || []).push(run);
})();

/* =====================================================================
   OLTRE LA FOSCHIA - i personaggi
   Piu' personaggi per account: ogni scheda approvata e' un personaggio, di chi
   ha aperto la discussione. Nei post di gioco si sceglie "Chi scrive?" e il post
   comincia con un codice [pg:NUMERO] (il numero della scheda): la skin lo nasconde
   e mostra quel personaggio. Il Baule (pannello a sinistra) raccoglie i tuoi
   personaggi, tutti quelli del Campo e le Costellazioni (le schede importanti).
   ===================================================================== */
(function () {
  "use strict";
  var d = document,
    C = window.WG_CONFIG || {},
    LIMIT = C.pgLimit || 3,
    RE = /\[pg[:=](\d{3,12})\]/i,
    REG = /\s*\[pg[:=]\d{3,12}\]\s*/gi;
  var W = null;
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function q(s, r) {
    return (r || d).querySelector(s);
  }
  function qa(s, r) {
    return Array.prototype.slice.call((r || d).querySelectorAll(s));
  }
  function ls(k, v) {
    try {
      if (arguments.length < 2) return JSON.parse(localStorage.getItem(k) || "null");
      if (v == null) localStorage.removeItem(k);
      else localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
    return null;
  }
  function me() {
    return W && W.myId ? String(W.myId() || "") : "";
  }
  function api(u) {
    return fetch(u + (u.indexOf("?") > -1 ? "&" : "?") + "cookie=1", { credentials: "same-origin" }).then(function (r) {
      if (!r.ok) throw new Error("api " + r.status);
      return r.json();
    });
  }
  function unHtml(h) {
    var e = d.createElement("textarea");
    e.innerHTML = String(h || "");
    return e.value;
  }
  function NR() {
    return window.NR || {};
  }
  function vOf(c) {
    var n = NR();
    return (n.villageOf && n.villageOf(c)) || n.NONE || {};
  }
  function sub(c) {
    return window.olfSub ? window.olfSub(c, vOf(c)) : c.villaggio || "";
  }
  function crest(v, cls) {
    var n = NR();
    return v && v.name && n.crest ? n.crest(v, cls) : "";
  }

  /* ---------- l'indice: tutte le schede, approvate e in revisione ---------- */
  var idxP = null;
  function index(fresh) {
    if (idxP && !fresh) return idxP;
    var hit = ls("olf-pgx1");
    if (!fresh && hit && hit.t > Date.now() - 6e5 && hit.list) {
      idxP = Promise.resolve(shape(hit.list));
      return idxP;
    }
    var secs = C.sheetSections || [];
    idxP = Promise.all(
      secs.map(function (id, i) {
        return pages(id).then(function (threads) {
          return threads
            .map(function (x) {
              var inf = x.info || {},
                st = inf.start || {},
                ti = unHtml(x.title || "");
              if (!st.id || !ti) return null;
              if (/modello|regolamento|leggere|istruzioni|registro|come si/i.test(ti)) return null;
              return { t: String(x.id), mid: String(st.id), nick: st.name || "", title: ti, ok: i === 0 ? 1 : 0, fame: +inf.pinned === 1 ? 1 : 0 };
            })
            .filter(Boolean);
        });
      }),
    )
      .then(function (lists) {
        var seen = {},
          list = [];
        lists.forEach(function (l) {
          l.forEach(function (x) {
            if (seen[x.t]) return;
            seen[x.t] = 1;
            list.push(x);
          });
        });
        ls("olf-pgx1", { t: Date.now(), list: list });
        return shape(list);
      })
      .catch(function () {
        return shape([]);
      });
    return idxP;
  }
  function pages(fid) {
    return api("/api.php?f=" + fid)
      .then(function (j) {
        var n = Math.min(+((j.info || {}).pages || 1), 10),
          more = [];
        for (var p = 2; p <= n; p++) more.push(api("/api.php?f=" + fid + "&st=" + (p - 1) * 30).catch(function () {
          return {};
        }));
        return Promise.all(more).then(function (rest) {
          var all = (j.threads || []).slice();
          rest.forEach(function (r) {
            all = all.concat(r.threads || []);
          });
          return all;
        });
      })
      .catch(function () {
        return [];
      });
  }
  function shape(list) {
    var byT = {},
      byMid = {};
    list.sort(function (a, b) {
      return +a.t - +b.t;
    });
    list.forEach(function (x) {
      byT[x.t] = x;
      (byMid[x.mid] = byMid[x.mid] || []).push(x);
    });
    return { list: list, byT: byT, byMid: byMid };
  }

  /* ---------- una scheda: i campi letti dal primo messaggio ---------- */
  var shP = {};
  function sheet(x) {
    var t = String(x.t || x);
    if (shP[t]) return shP[t];
    var hit = ls("olf-pgs2:" + t);
    if (hit && hit.c && hit.at > Date.now() - 18e5) {
      shP[t] = Promise.resolve(dress(hit.c, x));
      return shP[t];
    }
    shP[t] = api("/api.php?t=" + t)
      .then(function (j) {
        var m = (j.messages || [])[0],
          c = {};
        if (m && W && W.readSheetDoc) {
          var doc = new DOMParser().parseFromString(
            '<ol><li class="post"><table class="color"><tbody><tr><td>' + String(m.content || "") + "</td></tr></tbody></table></li></ol>",
            "text/html",
          );
          c = W.readSheetDoc(doc) || {};
        }
        ls("olf-pgs2:" + t, { at: Date.now(), c: c });
        return dress(c, x);
      })
      .catch(function () {
        return dress({}, x);
      });
    return shP[t];
  }
  function dress(c, x) {
    var o = {};
    Object.keys(c || {}).forEach(function (k) {
      o[k] = c[k];
    });
    if (x && x.t) {
      o.t = x.t;
      o.mid = x.mid;
      o.nick = o.nick || x.nick;
      o.nome = o.nome || x.title;
      o.sheet = { href: "/?t=" + x.t, t: x.t, ok: x.ok, fame: x.fame, title: x.title };
    }
    return o;
  }
  function all() {
    return index().then(function (ix) {
      return Promise.all(
        ix.list
          .filter(function (x) {
            return x.ok;
          })
          .slice(0, 200)
          .map(sheet),
      );
    });
  }
  function mine() {
    var m = me();
    return index().then(function (ix) {
      return Promise.all((ix.byMid[m] || []).map(sheet));
    });
  }
  function current(list) {
    var t = ls("olf-pg-cur" + me()),
      ok = (list || []).filter(function (c) {
        return c.sheet && c.sheet.ok;
      });
    for (var i = 0; i < ok.length; i++) if (ok[i].t === t) return ok[i];
    return ok[0] || null;
  }
  function setCurrent(t) {
    ls("olf-pg-cur" + me(), String(t));
    d.dispatchEvent(new CustomEvent("olf-pg", { detail: { t: String(t) } }));
  }

  /* ---------- il codice nei post: si legge, si toglie dal testo ---------- */
  function bodyCell(li) {
    var cells = qa("tr.center > td.right table.color td", li);
    return cells[cells.length - 1] || q("tr.center > td.right", li);
  }
  function stripPost(li) {
    if (li.hasAttribute("data-pgok")) return;
    li.setAttribute("data-pgok", "1");
    var cell = bodyCell(li);
    if (!cell) return;
    var tw = d.createTreeWalker(cell, 4, null),
      n,
      first = true,
      hits = [];
    while ((n = tw.nextNode())) if (n.nodeValue.indexOf("[pg") > -1 || n.nodeValue.indexOf("[PG") > -1) hits.push(n);
    hits.forEach(function (t) {
      var m = t.nodeValue.match(RE);
      if (m && first && !(t.parentNode.closest && t.parentNode.closest(".quote,blockquote,.code"))) {
        li.setAttribute("data-pg", m[1]);
        first = false;
      }
      t.nodeValue = t.nodeValue.replace(REG, " ").replace(/^\s+/, "");
      if (!t.nodeValue) {
        var nx = t.nextSibling;
        if (nx && nx.nodeName === "BR") nx.parentNode.removeChild(nx);
      }
    });
  }
  function scrub(root) {
    qa("li.post", root).forEach(stripPost);
    var tw = d.createTreeWalker(root || d.body, 4, {
        acceptNode: function (n) {
          if (n.nodeValue.indexOf("[pg") < 0 && n.nodeValue.indexOf("[PG") < 0) return 3;
          var p = n.parentNode;
          if (!p || /^(TEXTAREA|SCRIPT|STYLE|INPUT)$/.test(p.nodeName)) return 2;
          return 1;
        },
      }),
      n,
      hit = [];
    while ((n = tw.nextNode())) hit.push(n);
    hit.forEach(function (t) {
      t.nodeValue = t.nodeValue.replace(REG, " ").replace(/^\s+(?=\S)/, "");
    });
  }

  /* il personaggio di un post: il codice vale solo se la scheda e' di chi scrive */
  function charFor(li, mid, game) {
    stripPost(li);
    var t = li.getAttribute("data-pg");
    if (!t || !W) return W.getChar(mid);
    return index().then(function (ix) {
      var x = ix.byT[t];
      if (!x || String(x.mid) !== String(mid) || !x.ok) return W.getChar(mid);
      return Promise.all([W.getChar(mid).catch(function () {
        return {};
      }), sheet(x)]).then(function (r) {
        var acc = r[0] || {},
          c = {};
        Object.keys(r[1]).forEach(function (k) {
          c[k] = r[1][k];
        });
        c.mid = String(mid);
        c.nick = acc.nick || c.nick;
        c.ava = acc.ava || "";
        c.gruppo = acc.gruppo || "";
        c.msg = acc.msg || "";
        return c;
      });
    });
  }

  /* ---------- "Chi scrive?" nei moduli di risposta delle sezioni di gioco ---------- */
  function forms() {
    qa("form").forEach(function (f) {
      var ta = q('textarea[name="Post"]', f),
        act = q('input[name="act"]', f),
        fi = q('input[name="f"]', f);
      if (!ta || !act || act.value !== "Post" || f.getAttribute("data-pgf")) return;
      var fid = fi ? String(fi.value) : (location.search.match(/[?&]f=(\d+)/) || [])[1] || "";
      if ((C.turnSections || []).indexOf(fid) < 0) return;
      f.setAttribute("data-pgf", "1");
      picker(f, ta);
    });
  }
  function picker(f, ta) {
    var ti = q('input[name="t"]', f),
      tid = ti ? String(ti.value || "") : "",
      pre = null,
      m = ta.value.match(/^\s*\[pg[:=](\d{3,12})\]\s*\n?/i);
    if (m) {
      pre = m[1];
      ta.value = ta.value.slice(m[0].length);
    }
    var box = d.createElement("div");
    box.className = "olf-chi is-loading";
    box.innerHTML = '<span class="olf-chi-k">Chi scrive?</span><div class="olf-chi-list"><i class="olf-chi-wait">Caricamento…</i></div>';
    var host = ta.closest(".wg-qr-box, .editor, td") || ta.parentNode;
    if (host === f || !f.contains(host)) host = ta;
    host.parentNode.insertBefore(box, host);
    var sel = null;
    mine().then(function (list) {
      var ok = list.filter(function (c) {
        return c.sheet && c.sheet.ok;
      });
      box.classList.remove("is-loading");
      var L = q(".olf-chi-list", box);
      if (!ok.length) {
        L.innerHTML = '<p class="olf-chi-none">Non hai ancora un personaggio approvato: scriverai come giocatore. <a href="/?f=' + esc((C.sheetSections || [])[1] || "") + '">Crea il tuo personaggio</a></p>';
        return;
      }
      var want = pre || ls("olf-pg-t:" + tid) || (current(list) || {}).t;
      if (!ok.some(function (c) {
          return c.t === want;
        }))
        want = ok[0].t;
      L.innerHTML = ok
        .map(function (c) {
          var v = vOf(c);
          return (
            '<button type="button" class="olf-chi-c" data-t="' +
            esc(c.t) +
            '" style="--vc:' +
            esc(v.c || "#d4a554") +
            '" aria-pressed="false"><span class="olf-chi-pic">' +
            (W.isUrl(c.ritratto) ? '<img src="' + esc(c.ritratto) + '" alt="" loading="lazy">' : "<i>" + esc((c.nome || "?").charAt(0)) + "</i>") +
            '</span><span class="olf-chi-t"><b>' +
            esc(c.nome) +
            "</b><small>" +
            esc(sub(c)) +
            "</small></span></button>"
          );
        })
        .join("");
      function pick(t) {
        sel = t;
        qa(".olf-chi-c", box).forEach(function (b) {
          var on = b.getAttribute("data-t") === t;
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-pressed", String(on));
        });
        var c = null;
        ok.forEach(function (x) {
          if (x.t === t) c = x;
        });
        if (c)
          qa(".al3-qr-as").forEach(function (el) {
            var b = q("b", el),
              im = q("img", el);
            if (b) b.textContent = c.nome;
            if (im && W.isUrl(c.ritratto)) im.src = c.ritratto;
          });
      }
      pick(want);
      L.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest(".olf-chi-c") : null;
        if (b) pick(b.getAttribute("data-t"));
      });
    });
    function stamp() {
      if (!sel) return;
      if (!/^\s*\[pg[:=]\d+\]/i.test(ta.value)) ta.value = "[pg:" + sel + "]\n" + ta.value.replace(/^\s*\[pg[:=]\d+\]\s*\n?/i, "");
      if (tid) ls("olf-pg-t:" + tid, sel);
    }
    function unstamp() {
      var mm = ta.value.match(/^\s*\[pg[:=](\d{3,12})\]\s*\n?/i);
      if (mm) ta.value = ta.value.slice(mm[0].length);
    }
    f.addEventListener("submit", stamp, true);
    qa('input[type="submit"], button[type="submit"], button:not([type])', f).forEach(function (b) {
      b.addEventListener("pointerdown", stamp, true);
      b.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") stamp();
      }, true);
    });
    ta.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") stamp();
    }, true);
    ta.addEventListener("focus", unstamp);
  }

  /* ---------- "Gioca come" nella barra in alto ---------- */
  function who() {
    if (!me() || q(".olf-who")) return;
    var acc = q(".wg-topbar li.av-m-account");
    if (!acc) return;
    var li = d.createElement("li");
    li.className = "menu olf-who";
    li.innerHTML = '<button type="button" class="olf-who-btn" aria-haspopup="true" aria-expanded="false"><span class="olf-who-pic"><i>✦</i></span><span class="olf-who-t"><small>Gioca come</small><b>…</b></span><i class="olf-who-car" aria-hidden="true"></i></button>';
    acc.parentNode.insertBefore(li, acc.nextSibling);
    var btn = q(".olf-who-btn", li),
      pop = null,
      LIST = [];
    function paint() {
      var c = current(LIST);
      if (!c) {
        q(".olf-who-t", li).innerHTML = "<small>Nessun personaggio</small><b>Crea il tuo personaggio</b>";
        q(".olf-who-pic", li).innerHTML = "<i>✦</i>";
        return;
      }
      var v = vOf(c);
      li.style.setProperty("--vc", v.c || "#d4a554");
      q(".olf-who-t", li).innerHTML = "<small>Gioca come</small><b>" + esc(c.nome) + "</b>";
      q(".olf-who-pic", li).innerHTML = W.isUrl(c.ritratto) ? '<img src="' + esc(c.ritratto) + '" alt="">' : "<i>" + esc(c.nome.charAt(0)) + "</i>";
    }
    function close() {
      if (!pop) return;
      pop.parentNode && pop.parentNode.removeChild(pop);
      pop = null;
      btn.setAttribute("aria-expanded", "false");
    }
    function open() {
      close();
      var cur = current(LIST);
      pop = d.createElement("div");
      pop.className = "olf-who-pop";
      pop.setAttribute("role", "menu");
      var ok = LIST.filter(function (c) {
          return c.sheet && c.sheet.ok;
        }),
        pend = LIST.filter(function (c) {
          return !(c.sheet && c.sheet.ok);
        });
      pop.innerHTML =
        '<div class="olf-who-h">I tuoi personaggi <span>' +
        LIST.length +
        " di " +
        LIMIT +
        "</span></div>" +
        ok
          .map(function (c) {
            return (
              '<button type="button" role="menuitemradio" class="olf-who-i' +
              (cur && cur.t === c.t ? " is-on" : "") +
              '" data-t="' +
              esc(c.t) +
              '"><span class="olf-who-pic">' +
              (W.isUrl(c.ritratto) ? '<img src="' + esc(c.ritratto) + '" alt="">' : "<i>" + esc(c.nome.charAt(0)) + "</i>") +
              "</span><span><b>" +
              esc(c.nome) +
              "</b><small>" +
              esc(sub(c)) +
              "</small></span></button>"
            );
          })
          .join("") +
        pend
          .map(function (c) {
            return '<a class="olf-who-i is-pend" href="/?t=' + esc(c.t) + '"><span class="olf-who-pic"><i>⌛</i></span><span><b>' + esc(c.nome) + "</b><small>Scheda in revisione</small></span></a>";
          })
          .join("") +
        '<div class="olf-who-f"><button type="button" class="olf-who-pf">Apri il Diario</button>' +
        (LIST.length < LIMIT ? '<a class="olf-who-new" href="/?f=' + esc((C.sheetSections || [])[1] || "") + '">+ Nuovo personaggio</a>' : "") +
        "</div>";
      li.appendChild(pop);
      btn.setAttribute("aria-expanded", "true");
    }
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!LIST.length) {
        location.href = "/?f=" + ((C.sheetSections || [])[1] || "");
        return;
      }
      if (pop) close();
      else open();
    });
    li.addEventListener("click", function (e) {
      var i = e.target.closest ? e.target.closest("button.olf-who-i") : null;
      if (i) {
        setCurrent(i.getAttribute("data-t"));
        close();
      }
      if (e.target.closest && e.target.closest(".olf-who-pf")) {
        close();
        openPortfolio("mine");
      }
    });
    d.addEventListener("click", function (e) {
      if (pop && !li.contains(e.target)) close();
    });
    d.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
    d.addEventListener("olf-pg", paint);
    mine().then(function (list) {
      LIST = list;
      paint();
    });
  }

  /* ---------- il Portfolio: i tuoi personaggi, il Campo, le Costellazioni ---------- */
  function openPortfolio(pane) {
    var tab = q("#al-side-tab");
    if (!d.body.classList.contains("al-side-open") && tab) tab.click();
    if (pane) {
      var b = q('.olf-pf-tabs [data-p="' + pane + '"]');
      if (b) b.click();
    }
  }
  function portfolio(side, tab) {
    var body = q(".al-side-body", side);
    side.classList.add("olf-pf");
    var head = q(".al-side-head > span", side);
    if (head) head.textContent = "Il Diario";
    side.setAttribute("aria-label", "Il Diario");
    var tl = q(".al-tab-l", tab);
    if (tl) tl.textContent = "Il Diario";
    body.innerHTML =
      '<div class="olf-pf-tabs" role="tablist"><button type="button" role="tab" data-p="mine" class="is-on" aria-selected="true">I miei</button><button type="button" role="tab" data-p="camp" aria-selected="false">Tutta la scuola</button></div>' +
      '<div class="olf-pf-pane" data-p="mine"><p class="al-muted">Caricamento…</p></div>' +
      '<div class="olf-pf-pane" data-p="camp" hidden><p class="al-muted">Caricamento…</p></div>';
    var filled = {};
    function show(p) {
      qa(".olf-pf-tabs button", body).forEach(function (b) {
        var on = b.getAttribute("data-p") === p;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-selected", String(on));
      });
      qa(".olf-pf-pane", body).forEach(function (x) {
        x.hidden = x.getAttribute("data-p") !== p;
      });
      ls("olf-pf-p", p);
      if (!filled[p]) {
        filled[p] = 1;
        if (p === "mine") fillMine(q('.olf-pf-pane[data-p="mine"]', body), tab);
        else fillCamp(q('.olf-pf-pane[data-p="camp"]', body));
      }
    }
    q(".olf-pf-tabs", body).addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button[data-p]") : null;
      if (b) show(b.getAttribute("data-p"));
    });
    show(ls("olf-pf-p") === "camp" ? "camp" : "mine");
    if (!filled.mine) fillMine(q('.olf-pf-pane[data-p="mine"]', body), tab, true);
    d.addEventListener("olf-pg", function () {
      filled.mine = 0;
      if (!q('.olf-pf-pane[data-p="mine"]', body).hidden) show("mine");
      else fillMine(q('.olf-pf-pane[data-p="mine"]', body), tab, true);
    });
  }
  function pic(c, cls) {
    return '<span class="' + (cls || "olf-pp") + '">' + (W.isUrl(c.ritratto) ? '<img src="' + esc(c.ritratto) + '" alt="" loading="lazy">' : "<i>" + esc((c.nome || "?").charAt(0)) + "</i>") + "</span>";
  }
  function fillMine(box, tab, quiet) {
    mine().then(function (list) {
      var cur = current(list);
      if (tab && cur) {
        var v = vOf(cur);
        tab.style.setProperty("--vc", v.c || "#d4a554");
        var k = q(".al-tab-k", tab);
        if (k) k.innerHTML = '<span class="olf-tab-pic">' + (W.isUrl(cur.ritratto) ? '<img src="' + esc(cur.ritratto) + '" alt="">' : esc(cur.nome.charAt(0))) + "</span>";
      }
      if (quiet && box.hidden) {
        box.setAttribute("data-wait", "1");
      }
      var newBtn =
        list.length < LIMIT
          ? '<a class="olf-pf-new" href="/?f=' + esc((C.sheetSections || [])[1] || "") + '"><b>+ Crea un nuovo personaggio</b><small>' + list.length + " di " + LIMIT + " personaggi</small></a>"
          : '<p class="olf-pf-full">' + LIMIT + " personaggi su " + LIMIT + ": il tuo roster &egrave; al completo.</p>";
      if (!list.length) {
        box.innerHTML =
          '<div class="olf-pf-empty"><span class="olf-pf-empty-k">✦</span><b>Nessun personaggio, ancora</b><p>Ogni scheda approvata diventa un personaggio: il ritratto, la casa e le caratteristiche compariranno qui.</p></div>' +
          newBtn;
        return;
      }
      box.innerHTML =
        list
          .map(function (c) {
            var v = vOf(c),
              ok = c.sheet && c.sheet.ok,
              on = cur && cur.t === c.t;
            return (
              '<article class="olf-pc' +
              (on ? " is-cur" : "") +
              (ok ? "" : " is-pend") +
              '" style="--vc:' +
              esc(v.c || "#d4a554") +
              '"><a class="olf-pc-pic" href="/?t=' +
              esc(c.t) +
              '">' +
              pic(c, "olf-pc-img") +
              (v.name ? crest(v) : "") +
              (ok ? "" : '<em class="olf-pc-stamp">In revisione</em>') +
              '</a><div class="olf-pc-t"><b>' +
              esc(c.nome) +
              "</b><small>" +
              esc(sub(c)) +
              "</small>" +
              (window.NR && NR().statTiles && ok ? NR().statTiles(c, true) : "") +
              '<div class="olf-pc-acts">' +
              (ok ? (on ? '<span class="olf-pc-on">In gioco</span>' : '<button type="button" class="olf-pc-use" data-t="' + esc(c.t) + '">Gioca come</button>') : "") +
              '<a href="/?t=' +
              esc(c.t) +
              '">Scheda</a></div></div></article>'
            );
          })
          .join("") + newBtn;
      box.onclick = function (e) {
        var b = e.target.closest ? e.target.closest(".olf-pc-use") : null;
        if (b) setCurrent(b.getAttribute("data-t"));
      };
    });
  }
  function fillCamp(box) {
    all().then(function (list) {
      list = list.filter(function (c) {
        return c.nome;
      });
      list.sort(function (a, b) {
        return String(a.nome).localeCompare(String(b.nome));
      });
      var fame = list.filter(function (c) {
        return c.sheet && c.sheet.fame;
      });
      var gods = {},
        kinds = {};
      list.forEach(function (c) {
        var v = vOf(c);
        if (v.name) gods[v.k || v.name] = v;
        if (c.regno) kinds[c.regno] = 1;
      });
      var godOpts = Object.keys(gods)
        .map(function (k) {
          return gods[k];
        })
        .sort(function (a, b) {
          return (a.n || 99) - (b.n || 99);
        });
      box.innerHTML =
        '<section class="olf-stars"><h3><span class="olf-stars-k">✦</span> I nomi nelle ballate</h3><p>I personaggi di cui cantano i bardi: lo staff li sceglie tra le schede.</p>' +
        (fame.length
          ? '<div class="olf-stars-list">' +
            fame
              .map(function (c) {
                var v = vOf(c);
                return '<a class="olf-star" href="/?t=' + esc(c.t) + '" style="--vc:' + esc(v.c || "#d4a554") + '">' + pic(c, "olf-star-pic") + "<b>" + esc(c.nome) + "</b><small>" + esc(sub(c)) + "</small></a>";
              })
              .join("") +
            "</div>"
          : '<p class="olf-stars-none">La pietra aspetta il suo primo nome.</p>') +
        "</section>" +
        '<div class="olf-pf-filters"><input type="search" class="olf-pf-q" placeholder="Cerca un nome o un giocatore" aria-label="Cerca un personaggio"><select class="olf-pf-g" aria-label="Schieramento"><option value="">Tutti gli schieramenti</option>' +
        godOpts
          .map(function (v) {
            return '<option value="' + esc(v.k || v.name) + '">' + esc((v.kanji ? v.kanji + " · " : "") + v.name) + "</option>";
          })
          .join("") +
        '</select><select class="olf-pf-s" aria-label="Ruolo"><option value="">Tutti i ruoli</option>' +
        Object.keys(kinds)
          .sort()
          .map(function (k) {
            return '<option value="' + esc(k) + '">' + esc(k) + "</option>";
          })
          .join("") +
        '</select></div><p class="olf-pf-count"><b>' +
        list.length +
        "</b> personaggi su Lilac & Gooseberries</p>" +
        '<div class="olf-pf-grid">' +
        list
          .map(function (c) {
            var v = vOf(c);
            return (
              '<a class="olf-gt" href="/?t=' +
              esc(c.t) +
              '" data-g="' +
              esc(v.k || v.name || "") +
              '" data-s="' +
              esc(c.regno || "") +
              '" data-q="' +
              esc(String((c.nome || "") + " " + (c.nick || "") + " " + (v.name || "")).toLowerCase()) +
              '" style="--vc:' +
              esc(v.c || "#d4a554") +
              '">' +
              pic(c, "olf-gt-pic") +
              '<span class="olf-gt-t"><b>' +
              esc(c.nome) +
              "</b><small>" +
              esc(window.olfSub ? window.olfSub(c, v) : v.name || "") +
              "</small>" +
              (c.nick ? "<em>" + esc(c.nick) + "</em>" : "") +
              "</span></a>"
            );
          })
          .join("") +
        "</div>";
      var Q = q(".olf-pf-q", box),
        G = q(".olf-pf-g", box),
        S = q(".olf-pf-s", box),
        N = q(".olf-pf-count b", box);
      function filter() {
        var s = Q.value.trim().toLowerCase(),
          g = G.value,
          k = S.value,
          n = 0;
        qa(".olf-gt", box).forEach(function (a) {
          var on = (!s || a.getAttribute("data-q").indexOf(s) > -1) && (!g || a.getAttribute("data-g") === g) && (!k || a.getAttribute("data-s") === k);
          a.hidden = !on;
          if (on) n++;
        });
        N.textContent = n;
      }
      Q.addEventListener("input", filter);
      G.addEventListener("change", filter);
      S.addEventListener("change", filter);
    });
  }

  /* ---------- fuori gioco: sotto il giocatore, i suoi personaggi ---------- */
  function playerRows() {
    qa(".al3-ac:not([data-pgr])").forEach(function (b) {
      b.setAttribute("data-pgr", "1");
      var li = b.closest("li.post"),
        m = li && (String(li.className).match(/(?:^|\s)m(\d+)(?:\s|$)/) || [])[1];
      if (!m) {
        var a = li && q(".nick a", li);
        m = a && (String(a.getAttribute("href") || "").match(/MID=(\d+)/i) || [])[1];
      }
      if (!m) return;
      index().then(function (ix) {
        var mine = (ix.byMid[m] || []).filter(function (x) {
          return x.ok;
        });
        if (!mine.length) return;
        Promise.all(mine.map(sheet)).then(function (cs) {
          var r = d.createElement("div");
          r.className = "olf-ac-pgs";
          r.innerHTML =
            "<small>I suoi personaggi</small><div>" +
            cs
              .map(function (c) {
                var v = vOf(c);
                return '<a href="/?t=' + esc(c.t) + '" title="' + esc(c.nome) + '" style="--vc:' + esc(v.c || "#d4a554") + '">' + pic(c, "olf-ac-pic") + "</a>";
              })
              .join("") +
            "</div>";
          b.appendChild(r);
        });
      });
    });
  }

  /* ---------- avvio ---------- */
  var mo = null,
    tm = 0;
  function watch() {
    if (mo || !window.MutationObserver) return;
    mo = new MutationObserver(function () {
      clearTimeout(tm);
      tm = setTimeout(function () {
        scrub(d.body);
        forms();
        playerRows();
      }, 250);
    });
    mo.observe(d.body, { childList: true, subtree: true });
  }
  window.OLF_PG = {
    index: index,
    sheet: sheet,
    all: all,
    mine: mine,
    current: current,
    setCurrent: setCurrent,
    charFor: charFor,
    portfolio: portfolio,
    open: openPortfolio,
    scrub: scrub,
    LIMIT: LIMIT,
  };
  (window.WG_PLUGINS = window.WG_PLUGINS || []).push(function (api) {
    W = api;
    try {
      scrub(d.body);
    } catch (e) {}
    (api.after = api.after || []).push(function () {
      forms();
      who();
      playerRows();
      watch();
    });
  });
})();
/* =====================================================================
   LILAC & GOOSEBERRIES - i dettagli
   Il disco del tema nella barra (il giorno sulla baia, la notte), icone a linea, il calendario
   (anno reale meno 700, la luna vera di stanotte, le feste dell'anno elfico), il cielo sopra
   Cintra e le strade, chi c'e' in piazza, i personaggi per razza, professione e casata,
   l'influenza delle Sette Case, i tiri di dado nei messaggi.
   ===================================================================== */
(function () {
  "use strict";
  var d = document,
    H = d.documentElement,
    B = d.body;
  if (!B || H.classList.contains("wz-on")) return;
  H.classList.add("wz-on");
  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function q(s, r) {
    return (r || d).querySelector(s);
  }
  function qa(s, r) {
    return Array.prototype.slice.call((r || d).querySelectorAll(s));
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function attrIs(x, k, v) {
    return String(x.getAttribute(k) || "").replace(/[­​]/g, "") === v;
  }

  /* ---------- il medaglione: tema scuro (argento) e chiaro (acciaio) ---------- */
  function isDay() {
    return H.classList.contains("wg-light");
  }
  var MEDAL =
    '<svg class="wz-medal-ico lg-disc" viewBox="0 0 48 48" aria-hidden="true">' +
    '<circle class="r1" cx="24" cy="24" r="20"/><path class="mo" d="M24 4a20 20 0 0 1 0 40z"/>' +
    '<g class="tk"><path d="M24 9v4M24 35v4M9 24h4M35 24h4"/></g></svg>';
  function themeNames() {
    qa(".al-theme button, .al-theme a").forEach(function (b) {
      var t = isDay() ? "La notte sulla baia (tema scuro)" : "Il giorno sulla baia (tema chiaro)";
      b.setAttribute("title", t);
      b.setAttribute("aria-label", t);
      if (!b.querySelector(".wz-medal-ico")) b.innerHTML = MEDAL;
    });
  }
  if ("MutationObserver" in window) new MutationObserver(themeNames).observe(H, { attributes: true, attributeFilter: ["class"] });
  function slash() {
    if (RM) return;
    var fx = d.createElement("div");
    fx.className = "wz-fx " + (isDay() ? "is-silver" : "is-steel");
    fx.innerHTML = "<i></i>";
    B.appendChild(fx);
    setTimeout(function () {
      if (fx.parentNode) fx.parentNode.removeChild(fx);
    }, 900);
  }
  d.addEventListener(
    "click",
    function (e) {
      var b = e.target.closest ? e.target.closest(".al-theme button") : null;
      if (b) slash();
    },
    true,
  );
  /* il medaglione vibra quando c'e' magia nei paraggi: al passaggio, e ogni tanto da solo */
  function hum() {
    var m = q(".al-theme");
    if (!m || RM) return;
    m.classList.remove("is-hum");
    void m.offsetWidth;
    m.classList.add("is-hum");
    setTimeout(function () {
      m.classList.remove("is-hum");
    }, 1400);
  }
  if (!RM)
    (function loop() {
      setTimeout(function () {
        hum();
        loop();
      }, 26000 + Math.random() * 30000);
    })();

  /* ---------- icone di linea ---------- */
  var ICO = {
    cloud: "M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 18z",
    rain: "M7 15h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 15zM8 18l-1 3M12 18l-1 3M16 18l-1 3",
    snow: "M7 15h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 15zM8 19h.01M12 21h.01M16 19h.01M10 21h.01M14 19h.01",
    storm: "M7 15h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 15zM12 15l-2 4h3l-2 4",
    fog: "M4 9h16M2 13h20M5 17h14M8 21h8",
    partly: "M8 4v1M3.5 6.5l.7.7M2 11h1M12.5 6.5l-.7.7M5.5 11a2.5 2.5 0 0 1 4.6-1.4M9 20h9a3.5 3.5 0 0 0 .4-7 5 5 0 0 0-9.5 1.3A2.9 2.9 0 0 0 9 20z",
    nightc: "M14 3.5A6 6 0 0 0 19.5 11 6 6 0 0 1 14 3.5zM8 20h9a3.5 3.5 0 0 0 .4-7 5 5 0 0 0-9.5 1.3A2.9 2.9 0 0 0 8 20z",
    sun: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1",
    moon: "M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z",
    users: "M9 11a4 4 0 1 0 0-8 4 4 0 1 0 0 8zM2 21c0-4 3-7 7-7s7 3 7 7M16 3.5a4 4 0 0 1 0 7.5M18 14c2.5.8 4 3.4 4 7",
    book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7",
    scroll: "M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2h4M11 9h5M11 13h5",
    mask: "M4 6c3-1 5-1 8 0 3-1 5-1 8 0v5c0 5-4 9-8 9s-8-4-8-9zM8 11h2M14 11h2M9 16c2 1 4 1 6 0",
    seal: "M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM9 14l-2 7 5-3 5 3-2-7",
    flame: "M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9.5z",
    wind: "M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7",
    dagger: "M12 2l2 9h-4zM8 11h8M12 11v4M11 15h2v5l-1 2-1-2z",
    shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    tower: "M7 21V9l-1-1V4h2v2h2V4h4v2h2V4h2v4l-1 1v12M4 21h16M10 21v-4a2 2 0 0 1 4 0v4",
    hourglass: "M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9",
    calendar: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h2M14 14h2M8 17h2",
    swords: "M4 20 15 9l1.5-4.5L21 3l-1.5 4.5L15 9M6.5 14.5l3 3M20 20 9 9 7.5 4.5 3 3l1.5 4.5L9 9M17.5 14.5l-3 3",
    nail: "M12 3v12M9 3h6M10 15l2 6 2-6",
    mug: "M5 8h10v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM15 10h2a2 2 0 0 1 0 6h-2M7 5c0-1 1-1 1-2M11 5c0-1 1-1 1-2",
    road: "M8 21 10 3M16 21 14 3M12 6v2M12 11v2M12 16v2",
    leaf: "M12 21v-8M12 13c-5 0-8-4-7-9.5 4 0 6 1.5 7 4.5 1-3 3-4.5 7-4.5 1 5.5-2 9.5-7 9.5z",
    star: "M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z",
    sparkle: "M12 1c.9 6 5 10.1 11 11-6 .9-10.1 5-11 11-.9-6-5-10.1-11-11 6-.9 10.1-5 11-11z",
    check: "M4 12.5 9.5 18 20 6",
    die: "M5 3h14l2 2v14l-2 2H5l-2-2V5zM8.5 8.5h.01M15.5 15.5h.01M12 12h.01M15.5 8.5h.01M8.5 15.5h.01",
  };
  function ico(n) {
    var p = ICO[n] || ICO.sparkle;
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + p + '"/></svg>';
  }
  window.VLT_ICO = ico;
  window.WZ_ICO = ico;
  function icons(root) {
    qa(".wz-i[data-ico], .vl-i[data-ico]", root).forEach(function (s) {
      if (s.firstChild) return;
      s.innerHTML = ico(s.getAttribute("data-ico"));
    });
  }

  /* ---------- il calendario del Continente ---------- */
  var MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"],
    GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
  /* l'anno di gioco: quello reale meno 700 (il 2026 e' il 1326). Lo staff puo' forzarlo con data-wz-year */
  function year() {
    var box = q("[data-wz-year]"),
      y = box ? String(box.getAttribute("data-wz-year")).replace(/[^0-9]/g, "") : "";
    return y ? y : String(new Date().getFullYear() - 700);
  }
  function yearTxt() {
    return "anno " + year();
  }
  /* le otto feste dell'anno elfico: mese, giorno, nome, che cosa si festeggia */
  var FESTE = [
    [2, 1, "Imbaelk", "il primo disgelo, le candele alle finestre"],
    [3, 21, "Birke", "l’equinozio di primavera, le betulle"],
    [5, 1, "Belleteyn", "i fuochi di maggio, le notti più corte"],
    [6, 21, "Midaëte", "il solstizio d’estate"],
    [8, 1, "Lammas", "il primo raccolto, il pane nuovo"],
    [9, 21, "Velen", "l’equinozio d’autunno, la vendemmia"],
    [10, 31, "Saovine", "la notte in cui il velo tra i mondi si assottiglia"],
    [12, 21, "Midinvaerne", "il solstizio d’inverno, la notte più lunga"],
  ];
  function feast(dt) {
    var best = null;
    FESTE.forEach(function (f) {
      var t = new Date(dt.getFullYear(), f[0] - 1, f[1], 12);
      if (t < dt) t.setFullYear(dt.getFullYear() + 1);
      var n = Math.round((t - dt) / 864e5);
      if (!best || n < best.n) best = { n: n, name: f[2], what: f[3] };
    });
    return best;
  }
  function seasonOf(dt) {
    var md = (dt.getMonth() + 1) * 100 + dt.getDate();
    if (md >= 1221 || md < 201) return ["Il cuore dell’inverno", "Neve sulle strade, lupi vicini ai villaggi, i witcher svernano. Chi può."];
    if (md < 321) return ["La fine dell’inverno", "Il disgelo scopre quel che la neve aveva nascosto. Non sempre è un bene."];
    if (md < 501) return ["La primavera", "Le strade riaprono, le carovane ripartono, e con loro i mostri."];
    if (md < 801) return ["L’estate", "Mercati, tornei e fieno. Nelle paludi, le annegatrici si fanno coraggiose."];
    if (md < 1031) return ["L’autunno", "Vendemmia, raccolti e nebbie. Le notti si allungano."];
    return ["L’inizio dell’inverno", "Le prime gelate. Chi non ha legna, prega."];
  }
  /* la luna di stanotte, quella vera: fase calcolata dalla luna nuova del 6 gennaio 2000 */
  function moon(dt) {
    var syn = 29.530588853,
      days = (dt.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5,
      age = ((days % syn) + syn) % syn,
      f = age / syn,
      ill = (1 - Math.cos(2 * Math.PI * f)) / 2;
    var names = [
      [0.03, "Luna nuova", "Buio pesto: i necrofagi escono a mangiare."],
      [0.22, "Luna crescente", "Una falce sottile: le strade si vedono appena."],
      [0.28, "Primo quarto", "Mezza luna, mezza verità."],
      [0.47, "Gibbosa crescente", "La luna ingrassa, e con lei la voglia di guai."],
      [0.53, "Luna piena", "Notte di licantropi: chiudete le stalle."],
      [0.72, "Gibbosa calante", "La luna cala, i sogni no."],
      [0.78, "Ultimo quarto", "Mezza luna, e strade mezze vuote."],
      [0.97, "Luna calante", "Una falce che si consuma: i vampiri preferiscono queste notti."],
      [1.01, "Luna nuova", "Buio pesto: i necrofagi escono a mangiare."],
    ];
    var n = names.filter(function (x) {
      return f < x[0];
    })[0];
    return { f: f, ill: ill, age: age, name: n[1], note: n[2] };
  }
  window.WZ_MOON = moon;
  function moonSvg(m) {
    /* un disco con l'ombra che scorre: la parte illuminata cresce da destra e cala a sinistra */
    var r = 20,
      wax = m.f < 0.5,
      k = Math.cos(2 * Math.PI * m.f),
      rx = Math.abs(k) * r,
      lit;
    if (wax) lit = "M24 4 A20 20 0 0 1 24 44 A" + rx.toFixed(2) + " 20 0 0 " + (k > 0 ? 0 : 1) + " 24 4z";
    else lit = "M24 4 A20 20 0 0 0 24 44 A" + rx.toFixed(2) + " 20 0 0 " + (k > 0 ? 1 : 0) + " 24 4z";
    return '<svg class="wz-moon-svg" viewBox="0 0 48 48" aria-hidden="true"><circle class="dk" cx="24" cy="24" r="20"/><path class="lt" d="' + lit + '"/><circle class="rim" cx="24" cy="24" r="20"/></svg>';
  }
  function calendar() {
    var box = q("[data-wz-cal]");
    if (!box || box.getAttribute("data-on")) return;
    box.setAttribute("data-on", "1");
    var dt = new Date(),
      se = seasonOf(dt),
      fe = feast(dt),
      mo = moon(dt);
    var put = function (k, v) {
      qa("[data-cal]", box).forEach(function (x) {
        if (attrIs(x, "data-cal", k)) x.innerHTML = v;
      });
    };
    put("wd", GIORNI[dt.getDay()]);
    put("d", dt.getDate());
    put("m", MESI[dt.getMonth()]);
    put("y", yearTxt());
    put("season", se[0]);
    put("note", se[1]);
    put("feast", fe.n === 0 ? "<b>oggi</b>" : "tra <b>" + fe.n + "</b> " + (fe.n === 1 ? "giorno" : "giorni"));
    put("feast-n", esc(fe.name));
    put("feast-w", esc(fe.what));
    put("moon", moonSvg(mo));
    put("moon-n", esc(mo.name));
    put("moon-t", esc(mo.note));
    put("moon-p", Math.round(mo.ill * 100) + "% illuminata");
    if (/piena/i.test(mo.name)) box.classList.add("is-full");
  }
  function stamps() {
    qa("[data-wz-ic]").forEach(function (x) {
      if (x.getAttribute("data-on")) return;
      x.setAttribute("data-on", "1");
      var dt = new Date();
      x.textContent = attrIs(x, "data-wz-ic", "y") ? yearTxt() : dt.getDate() + " " + MESI[dt.getMonth()] + (year() ? " " + year() : "");
    });
  }

  /* ---------- il cielo sopra Cintra (Open-Meteo, senza chiavi: il tempo vero di Danzica, alla foce della Vistola come Cintra alla foce dello Yaruga) e la caccia ---------- */
  var WX = [
    [[0], "Sereno", "sun", "moon"],
    [[1, 2], "Qualche nuvola", "partly", "nightc"],
    [[3], "Coperto", "cloud", "cloud"],
    [[45, 48], "Nebbia sullo Yaruga", "fog", "fog"],
    [[51, 53, 55, 56, 57], "Pioviggine", "rain", "rain"],
    [[61, 63, 65, 66, 67, 80, 81, 82], "Pioggia", "rain", "rain"],
    [[71, 73, 75, 77, 85, 86], "Neve", "snow", "snow"],
    [[95, 96, 99], "Temporale", "storm", "storm"],
  ];
  function hunt(code, day, temp) {
    var mo = moon(new Date());
    if ([95, 96, 99].indexOf(code) >= 0) return ["no", "Temporale: per strada c’è solo chi non ha scelta"];
    if ([45, 48].indexOf(code) >= 0) return ["no", "Nebbia: i necrofagi escono dalla Foce"];
    if (!day && /piena/i.test(mo.name)) return ["no", "Luna piena: notte di licantropi"];
    if ([71, 73, 75, 77, 85, 86].indexOf(code) >= 0) return ["mid", "Neve: tracce fresche, per chi sa leggerle"];
    if (temp != null && temp <= -5) return ["mid", "Gelo: i lupi scendono verso la Valle"];
    if ([61, 63, 65, 66, 67, 80, 81, 82, 51, 53, 55, 56, 57].indexOf(code) >= 0) return ["mid", "Pioggia: gli affogatori risalgono i moli"];
    if (!day) return ["mid", "Notte: meglio non viaggiare soli"];
    return ["ok", "Strade tranquille, per quanto possono esserlo"];
  }
  function wxPaint(j) {
    var cu = (j && j.current) || {},
      code = +cu.weather_code,
      day = +cu.is_day === 1,
      w = WX.filter(function (x) {
        return x[0].indexOf(code) >= 0;
      })[0] || [[], "Cielo di Cintra", "cloud", "cloud"],
      f = hunt(code, day, isFinite(cu.temperature_2m) ? +cu.temperature_2m : null);
    qa(".wz-wx-t").forEach(function (x) {
      x.textContent = isFinite(cu.temperature_2m) ? Math.round(cu.temperature_2m) + "°" : "--°";
    });
    qa(".wz-wx-d").forEach(function (x) {
      x.textContent = w[1] + (day ? "" : " · notte");
    });
    qa(".wz-wx-w").forEach(function (x) {
      x.textContent = isFinite(cu.wind_speed_10m) ? Math.round(cu.wind_speed_10m) + " km/h" : "–";
    });
    qa(".wz-wx-i").forEach(function (x) {
      x.innerHTML = ico(day ? w[2] : w[3]);
    });
    qa(".wz-hunt").forEach(function (x) {
      x.className = "wz-hunt is-" + f[0];
      x.innerHTML = "<i></i><span>" + esc(f[1]) + "</span>";
    });
  }
  function weather() {
    if (!q("[data-wz-wx]") || weather.on) return;
    weather.on = 1;
    var key = "wz:wx",
      old = null;
    try {
      old = JSON.parse(sessionStorage.getItem(key) || "null");
    } catch (e) {}
    if (old && Date.now() - old.at < 20 * 60000) {
      wxPaint(old.j);
      return;
    }
    fetch("https://api.open-meteo.com/v1/forecast?latitude=54.35&longitude=18.65&current=temperature_2m,weather_code,wind_speed_10m,is_day&timezone=Europe%2FWarsaw")
      .then(function (r) {
        return r.json();
      })
      .then(function (j) {
        wxPaint(j);
        try {
          sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), j: j }));
        } catch (e) {}
      })
      .catch(function () {
        qa(".wz-wx-d").forEach(function (x) {
          x.textContent = "Il barcaiolo del porto non ha ancora risposto";
        });
      });
  }

  /* ---------- alla locanda: chi c'e' adesso ---------- */
  function online() {
    var box = q("[data-wz-online]");
    if (!box || box.getAttribute("data-on")) return;
    var us = qa(".stats ol.users > li > a, .stats .users a[href*='MID=']");
    var seen = {},
      list = [];
    us.forEach(function (a, i) {
      var n = (a.textContent || "").trim();
      if (!n || seen[n] || /snapshot|bot\b/i.test(n)) return;
      seen[n] = 1;
      list.push('<li style="--i:' + (i % 6) + '"><a href="' + esc(a.getAttribute("href")) + '"><b>' + esc(n) + "</b><span>al tavolo</span></a></li>");
    });
    var g = q(".stats .online_guests"),
      gn = g ? +((g.textContent || "").match(/\d+/) || [0])[0] : 0;
    if (gn) list.push('<li class="is-none">e ' + gn + (gn === 1 ? " viandante incappucciato vicino alla porta" : " viandanti incappucciati vicino alla porta") + "</li>");
    if (!list.length && !q(".stats")) return;
    box.setAttribute("data-on", "1");
    box.innerHTML = list.length ? list.join("") : '<li class="is-none">La sala è vuota. Il fuoco, per fortuna, no.</li>';
  }

  /* nelle discussioni di gioco il testo diventa racconto */
  function gameTopic() {
    if (B.id !== "topic") return;
    var m = String(B.className).match(/(^|\s)f(\d+)(\s|$)/),
      ids = (window.WG_CONFIG && window.WG_CONFIG.turnSections) || [];
    if (m && ids.indexOf(m[2]) >= 0) H.classList.add("ex-game-topic");
  }

  /* ---------- i tiri nei messaggi: [tira 1d10+12] oppure [tira 1d10+12 cd 18] ----------
     Il risultato dipende dal numero del messaggio (lo assegna il forum): e' uguale per tutti,
     sempre, e modificare il testo non lo cambia. Con 1d10 il dado esplode come nel manuale. */
  var ROLL = /\[\s*tira\s+([0-9]{0,2})d(4|6|8|10|12|20)\s*(?:([+-])\s*([0-9]{1,3}))?(?:\s+cd\s*([0-9]{1,3}))?\s*\]/gi;
  function rng(seed) {
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return function () {
      h += 0x6d2b79f5;
      var t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rollOne(r, sides) {
    return 1 + Math.floor(r() * sides);
  }
  function roll(m, seed) {
    var n = Math.max(1, Math.min(10, parseInt(m[1] || "1", 10))),
      sides = +m[2],
      mod = m[4] ? (m[3] === "-" ? -1 : 1) * +m[4] : 0,
      cd = m[5] ? +m[5] : null,
      r = rng(seed),
      faces = [],
      tot = 0,
      note = "";
    if (n === 1 && sides === 10) {
      var a = rollOne(r, 10);
      faces.push(a);
      tot = a;
      if (a === 10) {
        var x;
        do {
          x = rollOne(r, 10);
          faces.push("+" + x);
          tot += x;
        } while (x === 10 && faces.length < 6);
        note = "critico";
      } else if (a === 1) {
        var y;
        tot = 0;
        do {
          y = rollOne(r, 10);
          faces.push("−" + y);
          tot -= y;
        } while (y === 10 && faces.length < 6);
        note = "disastro";
      }
    } else {
      for (var i = 0; i < n; i++) {
        var f = rollOne(r, sides);
        faces.push(f);
        tot += f;
      }
    }
    tot += mod;
    var ok = cd == null ? null : tot > cd;
    return { expr: (n > 1 ? n : "") + "d" + sides + (mod ? (mod > 0 ? "+" : "−") + Math.abs(mod) : ""), faces: faces, tot: tot, cd: cd, ok: ok, note: note };
  }
  function rolls() {
    if (B.id !== "topic" && B.id !== "send") return;
    qa("li.post").forEach(function (li) {
      var pid = String(li.id || "").replace(/[^0-9]/g, ""),
        cell = q("tr.center > td.right table.color td", li) || q(".post .right .color td", li);
      if (!cell) return;
      cell = li;
      var w = d.createTreeWalker(cell, NodeFilter.SHOW_TEXT),
        nodes = [],
        t;
      while ((t = w.nextNode())) if (/\[\s*tira\s/i.test(t.nodeValue)) nodes.push(t);
      if (!nodes.length) return;
      var k = qa(".wz-roll", li).length;
      nodes.forEach(function (tn) {
        var s = tn.nodeValue,
          frag = d.createDocumentFragment(),
          last = 0,
          m;
        ROLL.lastIndex = 0;
        while ((m = ROLL.exec(s))) {
          frag.appendChild(d.createTextNode(s.slice(last, m.index)));
          var span = d.createElement("span");
          if (!pid) {
            span.className = "wz-roll is-wait";
            span.innerHTML = '<i class="wz-die">?</i><b>' + esc(m[0].replace(/^\[\s*tira\s+|\s*\]$/gi, "")) + "</b><em>il dado si tira all’invio del messaggio</em>";
          } else {
            var R = roll(m, "wiedzmin:" + pid + ":" + k++);
            span.className = "wz-roll" + (R.ok === true ? " is-ok" : R.ok === false ? " is-ko" : "") + (R.note ? " is-" + (R.note === "critico" ? "crit" : "fumble") : "");
            span.title = "Tiro legato al messaggio n. " + pid + ": è uguale per tutti e non cambia.";
            span.innerHTML =
              '<i class="wz-die">' + esc(R.faces[0]) + "</i><b>" + esc(R.expr) + "</b>" +
              (R.faces.length > 1 ? "<small>" + esc(R.faces.join(" ")) + "</small>" : "") +
              "<strong>" + R.tot + "</strong>" +
              (R.cd != null ? "<em>CD " + R.cd + " &middot; " + (R.ok ? "riuscito" : "fallito") + "</em>" : "") +
              (R.note ? '<em class="wz-roll-n">' + R.note + "</em>" : "");
          }
          frag.appendChild(span);
          last = ROLL.lastIndex;
        }
        frag.appendChild(d.createTextNode(s.slice(last)));
        tn.parentNode.replaceChild(frag, tn);
      });
    });
  }

  /* in fondo a ogni pagina: una frase diversa a ogni visita */
  var FRASI = [
    "A Cintra anche le pietre ricordano chi le ha messe.",
    "Il ponte della Torre si alza al tramonto. Chi torna tardi, nuota.",
    "Tre leoni d'argento: uno per la terra, uno per il mare, uno per il popolo.",
    "Nella Sala dei Leoni ci sono otto seggi. Ne usano sette.",
    "Le luci sopra la Valle non sono stelle. Nessuno sa che cosa siano.",
    "Un contratto della Corona si paga in leoni. Un contratto del porto, in silenzi.",
    "La Voce del Borgo della Foce urla più forte di un duca.",
    "L'uvaspina è amara finché non diventa dolce. Come Cintra.",
  ];
  function foot() {
    var q0 = q(".wz-foot q");
    if (!q0 || q0.getAttribute("data-on")) return;
    q0.setAttribute("data-on", "1");
    q0.textContent = FRASI[Math.floor(Math.random() * FRASI.length)];
  }
  function decorate() {
    gameTopic();
    themeNames();
    foot();
    stamps();
    rolls();
  }

  /* =====================================================================
     HOMEPAGE
     ===================================================================== */
  var castP = null;
  function cast() {
    if (castP) return castP;
    if (window.OLF_PG) {
      castP = window.OLF_PG.all()
        .then(function (l) {
          return (l || []).filter(function (c) {
            return c && c.nome;
          });
        })
        .catch(function () {
          return [];
        });
      return castP;
    }
    return Promise.resolve([]);
  }

  /* ---------- chi cammina sul Continente: personaggi per razza e per professione ---------- */
  var RAZZE = [
    ["uma", "Umani"],
    ["elf", "Elfi"],
    ["nan", "Nani"],
    ["wit", "Witcher"],
    ["alt", "Altri"],
  ];
  function census() {
    var box = q("[data-wz-census]");
    if (!box || box.getAttribute("data-on")) return;
    box.setAttribute("data-on", "1");
    var V = (window.NR && window.NR.VILL) || [];
    box.innerHTML =
      '<div class="wz-cs-races">' +
      RAZZE.map(function (r) {
        return '<span class="wz-race is-' + r[0] + '" data-k="' + r[0] + '"><b>0</b><small>' + r[1] + "</small></span>";
      }).join("") +
      '</div><div class="wz-cs-jobs">' +
      V.map(function (v) {
        return '<span class="wz-job" data-k="' + v.k + '" style="--vc:' + v.c + '" title="' + esc(v.land) + '"><i>' + (window.OLF_GLYPH ? window.OLF_GLYPH(v) : v.kanji) + "</i><small>" + esc(v.short) + "</small><b>0</b></span>";
      }).join("") +
      "</div>";
    cast().then(function (list) {
      var nr = {},
        nj = {};
      list.forEach(function (c) {
        var s = window.excSide ? window.excSide(c) : null,
          k = s ? (s.k === "mez" ? "alt" : s.k) : "alt";
        nr[k] = (nr[k] || 0) + 1;
        var v = window.NR && window.NR.villageOf ? window.NR.villageOf(c) : null;
        if (v && v.k) nj[v.k] = (nj[v.k] || 0) + 1;
      });
      qa(".wz-race", box).forEach(function (s) {
        var b = q("b", s);
        if (b) b.textContent = nr[s.getAttribute("data-k")] || 0;
      });
      var max = 1;
      Object.keys(nj).forEach(function (k) {
        max = Math.max(max, nj[k]);
      });
      qa(".wz-job", box).forEach(function (s) {
        var n = nj[s.getAttribute("data-k")] || 0,
          b = q("b", s);
        if (b) b.textContent = n;
        s.style.setProperty("--p", (n / max).toFixed(3));
        if (!n) s.classList.add("is-zero");
      });
      var tot = q("[data-wz-pg]");
      if (tot) tot.textContent = list.length;
    });
  }


  /* ---------- le Sette Case: personaggi per casata e influenza (dal riquadro, data-inf="favore,piazze,oro") ---------- */
  function houses() {
    var box = q("[data-wz-houses]");
    if (!box || box.getAttribute("data-on") || !window.WZ_DATA) return;
    box.setAttribute("data-on", "1");
    var HO = window.WZ_DATA.houses,
      inf = {},
      ch = (((window.WG_CONFIG || {}).tomo || {}).chapters || []).filter(function (c) {
        return c[1] === "casate";
      })[0],
      casate = ch ? "/?t=" + ch[0] : "#";
    qa("[data-inf]", box.parentNode).forEach(function (x) {
      inf[x.getAttribute("data-house")] = String(x.getAttribute("data-inf")).split(",").map(Number);
    });
    box.innerHTML = HO.map(function (h) {
      var v = inf[h.k] || [5, 5, 5];
      return (
        '<a class="lg-hs" href="' + casate + "#" + h.k + '" data-k="' + h.k + '">' +
        '<span class="lg-hs-arms">' + window.WZ_ARMS(h, 64) + "</span>" +
        '<span class="lg-hs-t"><b>' + esc(h.n) + "</b><small>" + esc(h.office) + "</small><em>&ldquo;" + esc(h.motto) + "&rdquo;</em></span>" +
        '<span class="lg-hs-bars">' +
        ["Corona", "Piazze", "Oro"].map(function (l, i) {
          return '<i style="--v:' + Math.max(0, Math.min(10, v[i] || 0)) / 10 + '"><small>' + l + "</small></i>";
        }).join("") +
        "</span>" +
        '<span class="lg-hs-n"><b>0</b><small>personaggi</small></span></a>'
      );
    }).join("");
    cast().then(function (list) {
      var n = {};
      list.forEach(function (c) {
        var f = String(c.casata || "").toLowerCase();
        HO.forEach(function (h) {
          if (f.indexOf(h.n.toLowerCase()) >= 0) n[h.k] = (n[h.k] || 0) + 1;
        });
      });
      qa(".lg-hs", box).forEach(function (a) {
        var b = q(".lg-hs-n b", a);
        if (b) b.textContent = n[a.getAttribute("data-k")] || 0;
      });
    });
  }

  /* ---------- Prestavolti: la galleria dei volti si compone da sola dalle schede ---------- */
  function prestavolti() {
    if (B.id !== "forum" || !/[?&]f=65123484(&|$)/.test(location.search) || q(".ex-pv")) return;
    var host = q(".forum") || q(".mainbg");
    if (!host || !window.OLF_PG) return;
    var box = d.createElement("section");
    box.className = "ex-pv";
    box.innerHTML =
      '<header class="ex-pv-h"><span class="ex-pv-k">Il registro dei volti</span><h2>Volti gi&agrave; presi</h2><p>Si aggiorna da sola con le schede: il volto di ogni personaggio, approvato o in revisione. Prima di prenotarne uno, controlla qui.</p></header><div class="ex-pv-grid"><p class="ex-pv-wait">Si sfogliano le schede&hellip;</p></div>';
    host.parentNode.insertBefore(box, host);
    window.OLF_PG.index()
      .then(function (ix) {
        return Promise.all(ix.list.map(window.OLF_PG.sheet));
      })
      .then(function (list) {
        var g = q(".ex-pv-grid", box);
        list = list.filter(function (c) {
          return c && c.nome;
        });
        list.sort(function (a, b) {
          return String(a.pv || a.nome).localeCompare(String(b.pv || b.nome));
        });
        if (!list.length) {
          g.innerHTML = '<p class="ex-pv-wait">Nessun volto preso, per ora: il primo &egrave; tuo.</p>';
          return;
        }
        g.innerHTML = list
          .map(function (c) {
            var v = (window.NR && window.NR.villageOf && window.NR.villageOf(c)) || {};
            return (
              '<a class="ex-pv-i' + (c.sheet && c.sheet.ok ? "" : " is-pend") + '" href="/?t=' + esc(c.t) + '" style="--vc:' + esc(v.c || "#B0413A") + '"><span class="ex-pv-pic">' +
              (/^https?:/.test(c.ritratto || "") ? '<img src="' + esc(c.ritratto) + '" alt="" loading="lazy">' : "<i>" + esc(c.nome.charAt(0)) + "</i>") +
              "</span>" + (c.pv && !/da indicare/i.test(c.pv) ? "<b>" + esc(c.pv) + "</b><small>" + esc(c.nome) : "<b>" + esc(c.nome) + "</b><small>volto da indicare") + (c.nick ? " · " + esc(c.nick) : "") + "</small>" +
              (c.sheet && c.sheet.ok ? "" : "<em>in revisione</em>") + "</a>"
            );
          })
          .join("");
      })
      .catch(function () {});
  }
  function home() {
    prestavolti();
    houses();
    weather();
    if (B.id !== "board") return;
    icons();
    calendar();
    weather();
    online();
    census();
    houses();
  }

  /* ---------- avvio: subito, poi quando il motore ha costruito la pagina ---------- */
  function all() {
    try {
      decorate();
    } catch (e) {}
    try {
      icons();
    } catch (e) {}
    try {
      home();
    } catch (e) {}
  }
  all();
  function run(W) {
    W.after = W.after || [];
    W.after.push(all);
  }
  if (window.WG && window.WG.ready) run(window.WG);
  else (window.WG_PLUGINS = window.WG_PLUGINS || []).push(run);
  var tm = 0,
    until = Date.now() + 20000;
  if ("MutationObserver" in window)
    new MutationObserver(function () {
      if (Date.now() > until) return;
      clearTimeout(tm);
      tm = setTimeout(decorate, 180);
    }).observe(B, { childList: true, subtree: true });
  setTimeout(all, 1200);
  setTimeout(all, 3500);
})();

/* =====================================================================
   OLTRE LA FOSCHIA - il Messaggio Iride
   Una finestra arcobaleno che si apre da ogni pagina (la moneta dell'Iride nella
   barra, o Alt+I): "Il Falo'" e' la tagboard del Campo come una chat, "Messaggi
   privati" e' il vero Messenger di ForumFree. Dentro la finestra le pagine si mostrano in versione
   compatta (html.olf-framed).
   ===================================================================== */
(function () {
  "use strict";
  var d = document,
    H = d.documentElement,
    CID = "1087346",
    HOME = "https://witcherprove.forumfree.it",
    MSG = "https://msg.forumfree.it/?act=Msg&CODE=01&c=" + CID,
    NEW = "https://msg.forumfree.it/?act=Msg&CODE=04&c=" + CID,
    framed = false;
  try {
    framed = window.self !== window.top;
  } catch (e) {
    framed = true;
  }
  var onMsg = /(^|\.)msg\.forumfree\.it$/i.test(location.hostname);
  if (onMsg) H.classList.add("olf-on-msg");

  /* ---------- dentro la finestra ---------- */
  if (framed) {
    H.classList.add("olf-framed");
    if (onMsg) H.classList.add("olf-fr-msg");
    var falo = /[?&]olf=falo(&|$)/.test(location.search);
    if (falo) H.classList.add("olf-fr-falo");
    /* i collegamenti che escono dal Messenger o dal falo' si aprono nella pagina vera */
    d.addEventListener(
      "click",
      function (e) {
        var a = e.target.closest ? e.target.closest("a[href]") : null;
        if (!a) return;
        var raw = a.getAttribute("href") || "";
        if (!raw || raw.charAt(0) === "#" || /^javascript:/i.test(raw) || a.target === "_blank") return;
        var u = a.href;
        if (onMsg && /msg\.forumfree\.it/i.test(u) && /act=Msg/i.test(u)) return;
        a.target = "_top";
      },
      true,
    );
    if (falo) {
      var tries = 0;
      var lift = function () {
        var hub = d.querySelector(".mx-iris") || d.querySelector(".wg-hub");
        if (!hub || !d.body) {
          if (tries++ < 40) setTimeout(lift, 150);
          return;
        }
        if (d.querySelector(".olf-falo-root")) return;
        var root = d.createElement("div");
        root.className = "olf-falo-root";
        d.body.insertBefore(root, d.body.firstChild);
        root.appendChild(hub);
      };
      if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", lift);
      else lift();
    }
    return;
  }

  /* ---------- la finestra, su ogni pagina del forum ---------- */
  var box = null;
  function store(k, v) {
    try {
      if (arguments.length < 2) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) {}
    return null;
  }
  function build() {
    if (box) return box;
    box = d.createElement("div");
    box.id = "olf-iris";
    box.className = "olf-iris";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "La Locanda");
    box.hidden = true;
    box.innerHTML =
      '<div class="olf-iris-in">' +
      '<div class="olf-iris-bar"><span class="olf-iris-dots"><button type="button" class="olf-iris-x" aria-label="Chiudi"></button><i></i><i></i></span>' +
      '<span class="olf-iris-tt"><b>La Locanda</b><em>voci al bancone \u00b7 aperta a tutti</em></span>' +
      '<a class="olf-iris-out" href="' + MSG + '" title="Apri il Messenger a tutta pagina" aria-label="Apri il Messenger a tutta pagina"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg></a></div>' +
      '<div class="olf-iris-tabs" role="tablist"><button type="button" role="tab" data-p="falo">La Locanda</button><button type="button" role="tab" data-p="msg">Messaggi privati</button></div>' +
      '<div class="olf-iris-body"><div class="olf-iris-wait"><span class="olf-iris-rb"></span><p>L&rsquo;arcobaleno si sta formando&hellip;</p></div>' +
      '<iframe data-p="falo" title="La Locanda: la tagboard di Lilac & Gooseberries" hidden></iframe><iframe data-p="msg" title="Messaggi privati" hidden></iframe></div>' +
      '<div class="olf-iris-foot" data-for="falo"><span>Al bancone tutti ascoltano: per i segreti, scrivete un messaggio privato.</span></div>' +
      '<div class="olf-iris-foot" data-for="msg" hidden><button type="button" class="olf-iris-new">+ Nuovo messaggio</button><button type="button" class="olf-iris-inbox">In arrivo</button></div>' +
      "</div>";
    d.body.appendChild(box);
    box.addEventListener("click", function (e) {
      var t = e.target;
      if (t.closest(".olf-iris-x")) close();
      var tab = t.closest(".olf-iris-tabs button");
      if (tab) show(tab.getAttribute("data-p"));
      if (t.closest(".olf-iris-new")) load("msg", NEW, true);
      if (t.closest(".olf-iris-inbox")) load("msg", MSG, true);
    });
    box.querySelectorAll("iframe").forEach(function (f) {
      f.addEventListener("load", function () {
        if (!f.hidden) box.classList.add("is-ready");
      });
    });
    return box;
  }
  function load(p, url, force) {
    var f = box.querySelector('iframe[data-p="' + p + '"]');
    if (!f.getAttribute("src") || force) {
      box.classList.remove("is-ready");
      f.setAttribute("src", url);
    }
  }
  function show(p) {
    build();
    store("olf-iris-p", p);
    box.querySelectorAll(".olf-iris-tabs button").forEach(function (b) {
      var on = b.getAttribute("data-p") === p;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-selected", String(on));
    });
    box.querySelectorAll("iframe").forEach(function (f) {
      f.hidden = f.getAttribute("data-p") !== p;
    });
    box.querySelectorAll(".olf-iris-foot").forEach(function (x) {
      x.hidden = x.getAttribute("data-for") !== p;
    });
    var f = box.querySelector('iframe[data-p="' + p + '"]');
    if (f.getAttribute("src")) box.classList.add("is-ready");
    else load(p, p === "msg" ? MSG : HOME + "/?olf=falo");
  }
  function open(p) {
    build();
    box.hidden = false;
    d.body.classList.add("olf-iris-open");
    show(p || store("olf-iris-p") || "falo");
  }
  function close() {
    if (!box) return;
    box.hidden = true;
    d.body.classList.remove("olf-iris-open");
  }
  function toggle(p) {
    if (box && !box.hidden) close();
    else open(p);
  }
  window.OLF_IRIS = { open: open, close: close, toggle: toggle };
  if (onMsg) return;
  /* la moneta dell'Iride nella barra apre la finestra invece del menu */
  d.addEventListener(
    "click",
    function (e) {
      var a = e.target.closest ? e.target.closest(".wg-topbar li.av-m-msg > a, [data-olf='iris']") : null;
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      toggle(a.getAttribute("data-iris") || "");
    },
    true,
  );
  d.addEventListener("keydown", function (e) {
    if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === "i" || e.key === "I" || e.code === "KeyI")) {
      e.preventDefault();
      toggle();
    } else if (e.key === "Escape" && box && !box.hidden) close();
  });
})();

/* =====================================================================
   VIOLENT LITTLE THINGS - le scene
   Nelle sezioni di gioco le discussioni sono scene: In corso, Conclusa, In rilievo.
   ===================================================================== */
(function () {
  "use strict";
  var d = document,
    C = window.WG_CONFIG || {};
  function q(s, r) {
    return (r || d).querySelector(s);
  }
  function qa(s, r) {
    return Array.prototype.slice.call((r || d).querySelectorAll(s));
  }
  function scenes() {
    if (!d.body || d.body.id !== "forum") return;
    var f = (location.search.match(/[?&]f=(\d+)/) || [])[1];
    if ((C.turnSections || []).indexOf(f) < 0) return;
    d.body.classList.add("olf-game");
    qa(".forum .big_list > li.wg-trow").forEach(function (li) {
      if (q(".olf-scene-st", li)) return;
      var cls = String(li.className),
        closed = /closed|locked|chius/i.test(cls) || !!q('.aa [class*="lock"], .aa [class*="closed"], img[src*="closed"], img[src*="lock"]', li),
        pin = /pinned|important|sticky/i.test(cls) || /^\s*(importante|in rilievo)/i.test((q(".bb", li) || {}).textContent || "");
      if (closed) li.classList.add("olf-closed");
      if (pin) li.classList.add("is-pinned");
      var st = d.createElement("span");
      st.className = "olf-scene-st";
      st.textContent = pin ? "In rilievo" : closed ? "Conclusa" : "In corso";
      li.appendChild(st);
    });
  }
  (window.WG_PLUGINS = window.WG_PLUGINS || []).push(function (api) {
    (api.after = api.after || []).push(function () {
      try {
        scenes();
      } catch (e) {}
    });
  });
})();

/* =====================================================================
   VIOLENT LITTLE THINGS - il Codice
   I capitoli del manuale (le discussioni della sezione Il Codice) diventano pagine
   di un libro: un nastro di capitoli da far scorrere, la testata con la foto, l'indice
   che segue la lettura, le parti numerate che compaiono mentre scorri, i termini in
   schede, gli avvisi in evidenza e il codice da copiare con un clic.
   Il testo resta un normale messaggio: si modifica come sempre, la grafica fa il resto.
   ===================================================================== */
(function () {
  "use strict";
  var d = document,
    H = d.documentElement,
    B = d.body,
    C = window.WG_CONFIG || {},
    X = C.codex || {};
  if (!B || !X.section) return;
  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  function q(s, r) {
    return (r || d).querySelector(s);
  }
  function qa(s, r) {
    return Array.prototype.slice.call((r || d).querySelectorAll(s));
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function photo(id, w) {
    return id ? "https://images.unsplash.com/photo-" + id + "?w=" + (w || 900) + "&q=60&auto=format&fit=crop" : "";
  }
  var CH = (X.chapters || []).map(function (c, i) {
    return { t: String(c[0]), title: c[1], kick: c[2], img: c[3], n: i + 1 };
  });
  function tid() {
    return (location.search.match(/[?&]t=(\d+)/) || [])[1] || "";
  }
  function inCodex() {
    return new RegExp("(^|\\s)f" + X.section + "(\\s|$)").test(B.className);
  }

  /* ---------- il nastro dei capitoli ---------- */
  function slider(cur) {
    if (!CH.length) return "";
    return (
      '<nav class="vl-cx-slider" aria-label="Capitoli del Tomo"><button type="button" class="vl-cx-arrow is-prev" aria-label="Capitoli precedenti"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="vl-cx-track">' +
      CH.map(function (c) {
        return (
          '<a class="vl-cx-card' + (c.t === cur ? " is-on" : "") + '" href="/?t=' + c.t + '" style="--img:url(\'' + esc(photo(c.img, 500)) + "')\"" + (c.t === cur ? ' aria-current="page"' : "") + '><span class="vl-cx-cn">' + ROMAN[c.n] + "</span><b>" + esc(c.title) + "</b><small>" + esc(c.kick) + "</small></a>"
        );
      }).join("") +
      '</div><button type="button" class="vl-cx-arrow is-next" aria-label="Capitoli successivi"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></nav>'
    );
  }
  function wireSlider(root) {
    var tr = q(".vl-cx-track", root);
    if (!tr) return;
    function by(dir) {
      tr.scrollBy({ left: dir * Math.max(240, tr.clientWidth * 0.7), behavior: RM ? "auto" : "smooth" });
    }
    var p = q(".vl-cx-arrow.is-prev", root),
      n = q(".vl-cx-arrow.is-next", root);
    if (p) p.addEventListener("click", function () { by(-1); });
    if (n) n.addEventListener("click", function () { by(1); });
    function edges() {
      if (p) p.disabled = tr.scrollLeft < 4;
      if (n) n.disabled = tr.scrollLeft + tr.clientWidth > tr.scrollWidth - 4;
    }
    tr.addEventListener("scroll", edges, { passive: true });
    /* si trascina anche con il mouse */
    var down = false,
      sx = 0,
      sl = 0,
      moved = false;
    tr.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse") return;
      down = true;
      moved = false;
      sx = e.clientX;
      sl = tr.scrollLeft;
      tr.classList.add("is-drag");
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 4) moved = true;
      tr.scrollLeft = sl - dx;
    });
    window.addEventListener("pointerup", function () {
      down = false;
      tr.classList.remove("is-drag");
    });
    tr.addEventListener(
      "click",
      function (e) {
        if (moved) {
          e.preventDefault();
          moved = false;
        }
      },
      true,
    );
    var on = q(".vl-cx-card.is-on", tr);
    if (on) tr.scrollLeft = on.offsetLeft - (tr.clientWidth - on.offsetWidth) / 2;
    edges();
  }

  /* ---------- il messaggio diventa capitolo ---------- */
  function lines(cell) {
    var out = [],
      cur = "";
    function push() {
      out.push({ h: cur });
      cur = "";
    }
    Array.prototype.slice.call(cell.childNodes).forEach(function (n) {
      if (n.nodeType === 3) cur += esc(n.nodeValue);
      else if (n.nodeName === "BR") push();
      else if (n.nodeType === 1 && /^(DIV|TABLE|PRE|BLOCKQUOTE|UL|OL|P|H\d)$/.test(n.nodeName)) {
        if (cur.replace(/&nbsp;|\s/g, "")) push();
        else cur = "";
        if (n.nodeName === "P") {
          out.push({ h: n.innerHTML });
          return;
        }
        out.push({ raw: n });
      } else if (n.nodeType === 1) cur += n.outerHTML;
    });
    if (cur) push();
    return out;
  }
  function plain(h) {
    var t = d.createElement("div");
    t.innerHTML = h;
    return (t.textContent || "").replace(/\s+/g, " ").trim();
  }
  function build(cell) {
    var L = lines(cell),
      secs = [],
      s = null,
      intro = { title: "", parts: [] };
    function part(p) {
      (s || intro).parts.push(p);
    }
    L.forEach(function (l) {
      if (l.raw) {
        part({ raw: l.raw });
        return;
      }
      var h = l.h.replace(/^\s+|\s+$/g, ""),
        t = plain(h);
      if (!t) {
        part({ gap: 1 });
        return;
      }
      var hm = h.match(/^<b>([\s\S]+)<\/b>$/i);
      if (hm && plain(hm[1]) === t && t.length < 70) {
        s = { title: t, parts: [] };
        secs.push(s);
        return;
      }
      if (/^(-|•)\s+/.test(t)) {
        part({ li: h.replace(/^(\s|&nbsp;)*(-|•)\s+/, "") });
        return;
      }
      if (/^(&gt;|>)\s?/.test(h)) {
        part({ note: h.replace(/^(&gt;|>)\s?/, "") });
        return;
      }
      part({ p: h });
    });
    return { intro: intro, secs: secs };
  }
  function partsHtml(parts) {
    var h = "",
      list = [];
    function flush() {
      if (!list.length) return;
      var terms = list.every(function (x) {
        return /^<b>[^<]{1,60}<\/b>\s*:/.test(x);
      });
      if (terms && list.length > 1)
        h +=
          '<div class="vl-cx-terms">' +
          list
            .map(function (x) {
              var m = x.match(/^<b>([^<]+)<\/b>\s*:\s*([\s\S]*)$/);
              return '<div class="vl-cx-term"><b>' + m[1] + "</b><p>" + m[2] + "</p></div>";
            })
            .join("") +
          "</div>";
      else
        h +=
          '<ul class="vl-cx-list">' +
          list
            .map(function (x) {
              return "<li>" + x + "</li>";
            })
            .join("") +
          "</ul>";
      list = [];
    }
    parts.forEach(function (p) {
      if (p.li) {
        list.push(p.li);
        return;
      }
      flush();
      if (p.gap) return;
      if (p.note) h += '<p class="vl-cx-note">' + p.note + "</p>";
      else if (p.p) h += "<p>" + p.p + "</p>";
      else if (p.raw) {
        var box = d.createElement("div");
        box.className = "vl-cx-raw";
        box.appendChild(p.raw.cloneNode(true));
        h += box.outerHTML;
      }
    });
    flush();
    return h;
  }
  function chapter() {
    if (B.id !== "topic" || !inCodex()) return;
    var li = q(".topic li.post");
    if (!li || li.classList.contains("vl-cx-post")) return;
    var tbl0 = q("tr.center > td.right table.color", li) || q("table.color", li);
    if (!tbl0) return;
    /* la cella con il testo: la piu' lunga (ForumFree a volte ne mette una vuota prima) */
    var cell = qa("td", tbl0).sort(function (a, b) {
      return (b.textContent || "").length - (a.textContent || "").length;
    })[0];
    if (!cell || !(cell.textContent || "").trim()) return;
    var me = tid(),
      c = CH.filter(function (x) {
        return x.t === me;
      })[0] || { n: 0, title: "", kick: "", img: "" },
      title = (q(".av-thead .mtitle h1, .mtitle h1, h1.mtitle") || {}).textContent || c.title || "Il Tomo",
      descEl = q(".av-thead .mtitle .desc, .mtitle span.desc, .mtitle small"),
      desc = (descEl && descEl.textContent) || c.kick || "";
    title = String(title).replace(/\s+/g, " ").trim();
    var doc = build(cell),
      idx = CH.indexOf(c),
      prev = idx > 0 ? CH[idx - 1] : null,
      next = idx >= 0 && idx < CH.length - 1 ? CH[idx + 1] : null;
    var h = '<div class="vl-cx">' + slider(me);
    h +=
      '<header class="vl-cx-hero"' + (c.img ? " style=\"--img:url('" + esc(photo(c.img, 1600)) + "')\"" : "") + '><p class="vl-cx-k"><span>Il Tomo</span>' + (c.n ? "<span>Capitolo " + ROMAN[c.n] + " di " + ROMAN[CH.length] + "</span>" : "") + "</p><h2>" + esc(title) + "</h2>" + (desc ? '<p class="vl-cx-d">' + esc(desc) + "</p>" : "") +
      (doc.secs.length ? '<p class="vl-cx-meta">' + doc.secs.length + (doc.secs.length === 1 ? " parte" : " parti") + " &middot; " + Math.max(1, Math.round(plain(cell.innerHTML).split(" ").length / 200)) + " min di lettura</p>" : "") +
      "</header>";
    h += '<div class="vl-cx-body' + (doc.secs.length > 1 ? "" : " no-toc") + '">';
    if (doc.secs.length > 1)
      h +=
        '<aside class="vl-cx-toc"><p>In questo capitolo</p><ol>' +
        doc.secs
          .map(function (s, i) {
            return '<li><a href="#vlcx-' + (i + 1) + '"><span>' + String(i + 1).padStart(2, "0") + "</span>" + esc(s.title) + "</a></li>";
          })
          .join("") +
        "</ol></aside>";
    h += '<div class="vl-cx-main">';
    if (doc.intro.parts.length) h += '<section class="vl-cx-sec is-intro">' + partsHtml(doc.intro.parts) + "</section>";
    doc.secs.forEach(function (s, i) {
      h += '<section class="vl-cx-sec" id="vlcx-' + (i + 1) + '"><h3><span>&sect; ' + String(i + 1).padStart(2, "0") + "</span>" + esc(s.title) + "</h3>" + partsHtml(s.parts) + "</section>";
    });
    if (prev || next)
      h +=
        '<footer class="vl-cx-next">' +
        (prev ? '<a class="is-prev" href="/?t=' + prev.t + '"><small>&larr; Capitolo ' + ROMAN[prev.n] + "</small><b>" + esc(prev.title) + "</b></a>" : "<span></span>") +
        (next ? '<a class="is-next" href="/?t=' + next.t + '"><small>Capitolo ' + ROMAN[next.n] + " &rarr;</small><b>" + esc(next.title) + "</b></a>" : "<span></span>") +
        "</footer>";
    h += "</div></div></div>";
    li.classList.add("vl-cx-post", "al3-is-sheet");
    var wrap = d.createElement("div");
    wrap.className = "vl-cx-wrap";
    wrap.innerHTML = h;
    var tbl = tbl0;
    tbl.parentNode.insertBefore(wrap, tbl);
    tbl.classList.add("al3-hide");
    tbl.style.display = "none";
    H.classList.add("vl-cx-on");
    wireSlider(wrap);
    wire(wrap);
  }
  function wire(root) {
    /* l'indice: scorrimento morbido e la parte che stai leggendo accesa */
    var links = qa(".vl-cx-toc a", root);
    links.forEach(function (a) {
      a.addEventListener("click", function (e) {
        var t = q(a.getAttribute("href"), root);
        if (!t) return;
        e.preventDefault();
        t.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" });
        if (history.replaceState) history.replaceState(null, "", a.getAttribute("href"));
      });
    });
    var secs = qa(".vl-cx-sec", root);
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (es) {
          es.forEach(function (e) {
            if (e.isIntersecting) e.target.classList.add("is-in");
          });
        },
        { rootMargin: "0px 0px -8% 0px" },
      );
      secs.forEach(function (s) {
        io.observe(s);
      });
      var spy = new IntersectionObserver(
        function (es) {
          es.forEach(function (e) {
            if (!e.isIntersecting || !e.target.id) return;
            links.forEach(function (a) {
              a.classList.toggle("is-on", a.getAttribute("href") === "#" + e.target.id);
            });
          });
        },
        { rootMargin: "-30% 0px -60% 0px" },
      );
      secs.forEach(function (s) {
        if (s.id) spy.observe(s);
      });
    } else
      secs.forEach(function (s) {
        s.classList.add("is-in");
      });
    /* il codice si copia con un clic */
    qa(".vl-cx-raw", root).forEach(function (r) {
      var src = q(".code, pre, code", r) || r;
      if (!/\S/.test(src.textContent || "")) return;
      var b = d.createElement("button");
      b.type = "button";
      b.className = "vl-cx-copy";
      b.textContent = "Copia";
      b.addEventListener("click", function () {
        var txt = src.innerText || src.textContent || "";
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject())
          .then(function () {
            b.textContent = "Copiato";
            setTimeout(function () {
              b.textContent = "Copia";
            }, 1800);
          })
          .catch(function () {
            var rg = d.createRange();
            rg.selectNodeContents(src);
            var sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(rg);
            b.textContent = "Selezionato: Ctrl+C";
          });
      });
      r.appendChild(b);
    });
    /* la barra di lettura, sotto la barra in alto */
    var bar = q(".vl-cx-read");
    if (!bar) {
      bar = d.createElement("div");
      bar.className = "vl-cx-read";
      bar.innerHTML = "<i></i>";
      B.appendChild(bar);
    }
    var main = q(".vl-cx-main", root),
      fill = q("i", bar),
      tick = 0;
    function prog() {
      tick = 0;
      if (!main) return;
      var r = main.getBoundingClientRect(),
        tot = r.height - innerHeight * 0.6,
        p = tot > 0 ? Math.min(1, Math.max(0, -r.top / tot)) : 1;
      fill.style.transform = "scaleX(" + p.toFixed(3) + ")";
      bar.classList.toggle("is-on", r.top < innerHeight * 0.5 && r.bottom > 0);
    }
    window.addEventListener(
      "scroll",
      function () {
        if (!tick) tick = requestAnimationFrame(prog);
      },
      { passive: true },
    );
    prog();
  }

  /* ---------- la pagina della sezione: il nastro dei capitoli in cima ---------- */
  function index() {
    if (B.id !== "forum" || !new RegExp("[?&]f=" + X.section + "(&|$)").test(location.search) || q(".vl-cx-index")) return;
    var host = q(".forum") || q(".mainbg");
    if (!host || !CH.length) return;
    var box = d.createElement("section");
    box.className = "vl-cx-index";
    box.innerHTML = '<header><p class="vl-cx-k"><span>Il Tomo</span><span>' + CH.length + ' capitoli</span></p><h2>Leggi prima di metterti in cammino</h2><p class="vl-cx-d">Fai scorrere i capitoli, o trascinali. Ognuno si apre come una pagina, con l&rsquo;indice che ti segue.</p></header>' + slider("");
    host.parentNode.insertBefore(box, host);
    wireSlider(box);
  }
  function run() {
    try {
      if (window.incBB) window.incBB();
    } catch (e) {}
    try {
      chapter();
    } catch (e) {}
    try {
      index();
    } catch (e) {}
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", run);
  else run();
  (window.WG_PLUGINS = window.WG_PLUGINS || []).push(function (api) {
    (api.after = api.after || []).push(run);
  });
  setTimeout(run, 1500);
})();


/* =====================================================================
   LILAC & GOOSEBERRIES - i dati del Tomo: grimorio, Bottega, armeria, Sette Case, quartieri,
   bestiario, Lingua Antica, professioni e abilita. Testi scritti per il forum; nomi e numeri
   adattati da The Witcher - Gioco di Ruolo (R. Talsorian Games), contenuto fan non ufficiale.
   ===================================================================== */
(function () {
/* il grimorio: [nome, tipo, gruppo, livello, costo RES, portata, durata, difesa, effetto, fonte] */
var SP = [
  ["Bussola Magica", "Incantesimo", "Misto", "Novizio", "3", "Personale", "1d6 ore", "Nessuna", "L'incantatore sente in che direzione si trova un luogo dove è già stato.", "Base"],
  ["Dissipazione", "Incantesimo", "Misto", "Novizio", "Variabile", "10 m", "Istantanea", "Lanciare Incantesimi", "Spezza un incantesimo, un rituale o una fattura vicini. Più è potente la magia da sciogliere, più costa.", "Base"],
  ["Telepatia", "Incantesimo", "Misto", "Novizio", "2", "10 m", "Attiva (1 RES)", "Nessuna", "Una conversazione senza voce con una sola persona, finché l'incantatore la mantiene.", "Base"],
  ["Cenlly Graig", "Incantesimo", "Terra", "Novizio", "3", "5 m", "Istantanea", "Schivare o Bloccare", "Una raffica di schegge di pietra: più il tiro supera la difesa, più fanno male.", "Base"],
  ["Evoca Bordone", "Incantesimo", "Terra", "Novizio", "2", "-", "Istantanea", "Nessuna", "Il bastone dell'incantatore svanisce e ricompare in mano sua, ovunque fosse.", "Base"],
  ["Fascino", "Incantesimo", "Terra", "Novizio", "5", "Personale", "1d6 ore", "Nessuna", "Un'illusione sottile rende l'incantatore più bello e più convincente per qualche ora.", "Base"],
  ["Manipolazione Mentale", "Incantesimo", "Terra", "Novizio", "3", "5 m", "1d10 round", "Resistere alla Magia", "Impone al bersaglio un'emozione a scelta: odio, amore, paura, tristezza, gioia.", "Base"],
  ["Polvere Accecante", "Incantesimo", "Terra", "Novizio", "3", "4 m", "1d10 round", "Schivare o Bloccare", "Un pugno di polvere magica negli occhi, e il bersaglio non vede più nulla per un po'.", "Base"],
  ["Specchio di Afan", "Incantesimo", "Terra", "Novizio", "3", "10 m", "Attiva (2 RES)", "Nessuna", "Copie illusorie dell'incantatore lo circondano e confondono chi lo attacca.", "Base"],
  ["Codi Bywyd", "Incantesimo", "Terra", "Novizio", "2", "4 m", "Istantanea", "Nessuna", "Da un seme a una pianta adulta in pochi istanti. Utile agli erboristi della Valle.", "Base"],
  ["Guarigione Magica", "Incantesimo", "Terra", "Novizio", "5", "2 m", "1d10 round", "Nessuna", "Accelera la guarigione naturale del bersaglio, ferita dopo ferita.", "Base"],
  ["Incantesimo Diagnostico", "Incantesimo", "Terra", "Novizio", "3", "5 m", "Istantanea", "Nessuna", "Uno sguardo, e l'incantatore sa quanto il bersaglio è ferito e di che cosa soffre.", "Base"],
  ["Penna di Luthien", "Incantesimo", "Terra", "Novizio", "2", "1 m", "Istantanea", "Nessuna", "Scrive o disegna su qualsiasi superficie con il solo tocco delle dita.", "Base"],
  ["Prigione di Talfryn", "Incantesimo", "Terra", "Novizio", "3", "10 m", "Finché non viene distrutta", "Schivare", "Radici spuntano dal suolo e immobilizzano il bersaglio, finché qualcuno non le taglia.", "Base"],
  ["Soffio di Korath", "Incantesimo", "Terra", "Novizio", "2", "Cono di 3 m", "Istantanea", "Schivare o Bloccare", "La pietra si spacca e soffia sabbia rovente in faccia a chi sta davanti.", "Base"],
  ["Spuntone di Terra", "Incantesimo", "Terra", "Novizio", "5", "6 m", "Istantanea", "Schivare o Bloccare", "Una stalagmite acuminata esce dal terreno sotto il bersaglio e lo trafigge.", "Base"],
  ["Sacca d'Aria", "Incantesimo", "Aria", "Novizio", "3", "12 m", "2d10 round", "Nessuna", "Una bolla d'aria respirabile, sott'acqua o in mezzo al fumo.", "Base"],
  ["Telecinesi", "Incantesimo", "Aria", "Novizio", "3", "5 m", "Attiva (2 RES)", "Nessuna", "Sollevare e muovere oggetti senza toccarli; il peso dipende dall'abilità dell'incantatore.", "Base"],
  ["Adenydd", "Incantesimo", "Aria", "Novizio", "4", "Personale", "Attiva (2 RES)", "Nessuna", "L'incantatore diventa leggero e plana durante la caduta.", "Base"],
  ["Arieggiare", "Incantesimo", "Aria", "Novizio", "2", "Raggio di 4 m", "Attiva (2 RES)", "Nessuna", "Spazza via fumo, gas e veleni nell'aria attorno all'incantatore.", "Base"],
  ["Folata di Bronwyn", "Incantesimo", "Aria", "Novizio", "2", "2 m", "Istantanea", "Schivare", "Un colpo di vento che respinge il bersaglio e lo può far cadere.", "Base"],
  ["Riparo di Urien", "Incantesimo", "Aria", "Novizio", "3", "Raggio di 8 m", "Attiva", "Nessuna", "Una bolla in cui non piove, non nevica e non fa né troppo caldo né troppo freddo.", "Base"],
  ["Tempesta Statica", "Incantesimo", "Aria", "Novizio", "5", "Raggio di 5 m", "2d6 round", "Nessuna", "L'aria attorno all'incantatore crepita di elettricità, che colpisce chiunque si avvicini.", "Base"],
  ["Zefiro", "Incantesimo", "Aria", "Novizio", "5", "Raggio di 2 m", "Istantanea", "Nessuna", "Un'onda di vento scaraventa via tutto ciò che sta troppo vicino.", "Base"],
  ["Aenye", "Incantesimo", "Fuoco", "Novizio", "5", "12 m", "Istantanea", "Schivare o Bloccare", "Una palla di fuoco puro contro un bersaglio. Brucia, e spesso appicca il fuoco.", "Base"],
  ["Aine Verseos", "Incantesimo", "Fuoco", "Novizio", "1", "Raggio di 4 m", "Attiva (2 RES)", "Nessuna", "Una luce chiara e fredda attorno all'incantatore. Il primo incantesimo di ogni novizio.", "Base"],
  ["Alzare le Fiamme", "Incantesimo", "Fuoco", "Novizio", "3", "10 m", "Attiva (2 RES)", "Nessuna", "Guida un fuoco già acceso nella direzione voluta.", "Base"],
  ["Fiammata", "Incantesimo", "Fuoco", "Novizio", "4", "Cono di 3 m", "Istantanea", "Schivare o Bloccare", "Un ventaglio di fiamme davanti all'incantatore.", "Base"],
  ["Lampo Magico", "Incantesimo", "Fuoco", "Novizio", "2", "Raggio di 8 m", "Istantanea", "Resistere alla Magia", "Un lampo accecante: chi lo guarda perde la vista per qualche istante.", "Base"],
  ["Marchio di Fuoco", "Incantesimo", "Fuoco", "Novizio", "4", "8 m", "Istantanea", "Nessuna", "Imprime a fuoco un simbolo o una parola sulla pelle del bersaglio.", "Base"],
  ["Stretta di Cadfan", "Incantesimo", "Fuoco", "Novizio", "4", "8 m", "1d6 round", "Nessuna", "Arroventa un oggetto di metallo: spade, elmi, catene. Chi lo tiene deve lasciarlo o bruciarsi.", "Base"],
  ["Tanio Ilchar", "Incantesimo", "Fuoco", "Novizio", "3", "8 m", "Istantanea", "Schivare", "Uno scoppio di fiamme su un quadrato di terreno: chi c'è sopra prende fuoco.", "Base"],
  ["Acquazzone", "Incantesimo", "Acqua", "Novizio", "2", "8 m", "Attiva (2 RES)", "Nessuna", "Una pioggia torrenziale su una piccola area. Spegne ogni fuoco.", "Base"],
  ["Controllare Acque", "Incantesimo", "Acqua", "Novizio", "5", "10 m", "Attiva (2 RES)", "CD del narratore", "Comanda la direzione e la forza di una massa d'acqua.", "Base"],
  ["Grandinata di Carys", "Incantesimo", "Acqua", "Novizio", "3", "5 m", "Istantanea", "Schivare o Bloccare", "Chicchi di ghiaccio scagliati come proiettili. Lo inventò Carys di Cintra, e a Cintra lo sanno tutti.", "Base"],
  ["Lastra di Ghiaccio", "Incantesimo", "Acqua", "Novizio", "2", "10 m", "2d10 round", "Schivare", "Un tratto di terreno diventa ghiaccio: chi ci mette il piede rischia di cadere.", "Base"],
  ["Maledizione di Sedna", "Incantesimo", "Acqua", "Novizio", "5", "12 m", "Attiva (2 RES)", "Schivare", "Un vortice nell'acqua che risucchia nuotatori e barche piccole.", "Base"],
  ["Nebbia di Dormyn", "Incantesimo", "Acqua", "Novizio", "3", "Raggio di 10 m", "Attiva (2 RES)", "Nessuna", "Una nebbia fitta che nasconde tutto attorno all'incantatore.", "Base"],
  ["Puro Dwr", "Incantesimo", "Acqua", "Novizio", "2", "4 m", "1d10 round", "Nessuna", "Purifica l'acqua da veleni e malattie.", "Base"],
  ["Rhewi", "Incantesimo", "Acqua", "Novizio", "2", "8 m", "1d10 round", "Schivare", "Una crosta di ghiaccio imprigiona il bersaglio.", "Base"],
  ["Illusione", "Incantesimo", "Misto", "Esperto", "8", "20 m", "Attiva (4 RES)", "Resistere alla Magia", "Qualsiasi immagine l'incantatore desideri, abbastanza vera da ingannare chi non resiste.", "Base"],
  ["Tecnica di Eilhart", "Incantesimo", "Misto", "Esperto", "12", "3 m", "Istantanea", "Resistere alla Magia", "Scava nella mente del bersaglio e ne strappa ricordi e segreti. Brutale, e vietata alla Torre.", "Base"],
  ["Teletrasporto", "Incantesimo", "Misto", "Esperto", "10", "-", "Istantanea", "Nessuna", "L'incantatore svanisce e ricompare in un luogo che conosce. Da solo.", "Base"],
  ["Rhwystr Graig", "Incantesimo", "Terra", "Esperto", "15", "20 m", "Istantanea", "Nessuna", "Una parete di roccia alzata dal nulla, che resta finché non viene abbattuta.", "Base"],
  ["Teoria di Elgan", "Incantesimo", "Terra", "Esperto", "10", "8 m", "2d10 round", "Nessuna", "Magnetizza un oggetto di metallo: spade, elmi e fibbie vicine ci si attaccano.", "Base"],
  ["Terremoto di Stammelford", "Incantesimo", "Terra", "Esperto", "12", "30 m", "1d10 round", "Schivare", "Il suolo si spacca e frana: restare in piedi diventa un'impresa.", "Base"],
  ["Gwynt Troelli", "Incantesimo", "Aria", "Esperto", "12", "Raggio di 10 m", "Attiva (4 RES)", "Nessuna", "Una barriera di vento che devia frecce e dardi.", "Base"],
  ["Soffocare", "Incantesimo", "Aria", "Esperto", "14", "10 m", "Attiva (4 RES)", "Resistere alla Magia", "Toglie l'aria ai polmoni del bersaglio, finché l'incantatore non viene interrotto.", "Base"],
  ["Tuono di Alzur", "Incantesimo", "Aria", "Esperto", "15", "25 m", "Istantanea", "Schivare", "Una folgore che squarcia l'aria. Pochi sopravvivono a un colpo pieno.", "Base"],
  ["Moto di Demetia Crest", "Incantesimo", "Fuoco", "Esperto", "12", "10 m", "Attiva (4 RES)", "Nessuna", "Uno scudo di fuoco che blocca i colpi e brucia chi lo tocca.", "Base"],
  ["Seirff Haul", "Incantesimo", "Fuoco", "Esperto", "10", "10 m", "2d10 round", "Schivare", "Serpenti di fuoco avvolgono il bersaglio e lo stringono, bruciando.", "Base"],
  ["Vortice Fiammeggiante", "Incantesimo", "Fuoco", "Esperto", "15", "Raggio di 10 m", "Attiva (4 RES)", "Schivare", "Un tornado di fiamme che l'incantatore guida sul campo.", "Base"],
  ["Anialwch", "Incantesimo", "Acqua", "Esperto", "8", "10 m", "Istantanea", "Resistere alla Magia", "Risucchia l'acqua dal corpo del bersaglio, ferendolo e sfinendolo.", "Base"],
  ["Grandine di Merigold", "Incantesimo", "Acqua", "Esperto", "15", "Raggio di 30 m", "Attiva (4 RES)", "Schivare", "Una tempesta di grandine su un intero campo di battaglia. Porta il nome di una maga del Nord.", "Base"],
  ["Ondate della Naglfar", "Incantesimo", "Acqua", "Esperto", "10", "Raggio di 3 m", "Istantanea", "Schivare o Bloccare", "Un'onda di ghiaccio magico che si allarga dall'incantatore e congela chi tocca.", "Base"],
  ["Comando Mentale", "Incantesimo", "Misto", "Maestro", "25", "10 m", "Fino a ordine eseguito", "Resistere alla Magia", "Pianta un ordine nella mente del bersaglio, che lo eseguirà alla lettera.", "Base"],
  ["Trasmutazione", "Incantesimo", "Terra", "Maestro", "25", "2 m", "Permanente", "Nessuna", "Muta un metallo o un minerale in un altro. Il sogno di ogni alchimista, alla portata di pochissimi.", "Base"],
  ["Portale", "Incantesimo", "Misto", "Maestro", "22", "10 m", "Attiva (6 RES)", "Nessuna", "Una porta sospesa nell'aria verso un luogo conosciuto. Ci passa chiunque, finché resta aperta.", "Base"],
  ["Polimorfismo", "Incantesimo", "Terra", "Maestro", "22", "Personale", "Fino a nuovo lancio", "Nessuna", "L'incantatore diventa un serpente, un gatto, un uccello o un cane.", "Base"],
  ["Derviscio", "Incantesimo", "Aria", "Maestro", "22", "Raggio di 2 m", "Attiva (6 RES)", "Schivare", "Un tornado avvolge l'incantatore, devia i colpi e trascina via chi si avvicina.", "Base"],
  ["Tempesta di Fulmini", "Incantesimo", "Aria", "Maestro", "25", "Area", "Attiva (6 RES)", "Schivare o scudo magico", "Una tempesta che scarica fulmini su tutta l'area.", "Base"],
  ["Effetto Specchio", "Incantesimo", "Fuoco", "Maestro", "25", "20 m", "2d6 round", "Schivare o Bloccare", "Un raggio di luce accecante, capace di fondere uno scudo.", "Base"],
  ["Fuoco dai Cieli", "Incantesimo", "Fuoco", "Maestro", "25", "Raggio di 40 m", "2d6 round", "Schivare o Bloccare", "Fuoco che cade dall'alto su un'area enorme. Fu usato nelle guerre, e nessuno lo ha dimenticato.", "Base"],
  ["Dividere le Acque", "Incantesimo", "Acqua", "Maestro", "25", "Raggio di 10 m", "Attiva (6 RES)", "Nessuna", "Apre un passaggio asciutto in mezzo a un lago, un fiume o il mare.", "Base"],
  ["Tryferi Gaeaf", "Incantesimo", "Acqua", "Maestro", "22", "20 m", "1d10 round", "Schivare o Bloccare", "Una salva di lance di ghiaccio, tante quanta è l'abilità dell'incantatore.", "Base"],
  ["Immobilizzare Lingua", "Incantesimo", "Misto", "Novizio", "5", "10 m", "10 minuti", "Resistere alla Magia", "Sigilla le labbra e la lingua del bersaglio: niente parole, niente formule.", "Tomo del Caos"],
  ["Cercare Linee", "Incantesimo", "Misto", "Novizio", "5", "1,6 km", "Istantanea", "Nessuna", "Un impulso di Caos che rivela la linea geomantica più vicina.", "Tomo del Caos"],
  ["Macchia", "Incantesimo", "Misto", "Novizio", "5", "4 m", "1d6 ore", "Resistere alla Magia", "Un'illusione piccola e disgustosa sul corpo del bersaglio. Molto usata alle feste delle Case.", "Tomo del Caos"],
  ["Recupero Alchemico", "Incantesimo", "Misto", "Novizio", "3", "2 m", "Istantanea", "Nessuna", "Ridà forza a una sostanza alchemica già usata.", "Tomo del Caos"],
  ["Riaprire Portale", "Incantesimo", "Misto", "Novizio", "6", "2 m", "1 round", "Nessuna", "Trova un portale chiuso da poco e lo riapre per un istante.", "Tomo del Caos"],
  ["Schermo Magico", "Incantesimo", "Misto", "Novizio", "3", "4 m", "Istantanea", "Nessuna", "Un'illusione precisa che nasconde un piccolo spazio: una porta, un baule, una persona accucciata.", "Tomo del Caos"],
  ["Acuire Sensi", "Incantesimo", "Aria", "Novizio", "2", "Personale", "30 minuti", "Nessuna", "Vista, olfatto e udito dell'incantatore diventano quelli di un witcher.", "Tomo del Caos"],
  ["Pilastro di Terra", "Incantesimo", "Terra", "Novizio", "4", "10 m", "Istantanea", "Nessuna", "Un cubo di terra spunta dal suolo: un riparo improvvisato.", "Tomo del Caos"],
  ["Piedi Leggeri", "Incantesimo", "Aria", "Novizio", "2", "Personale", "Attiva (2 RES)", "Nessuna", "Un soffio di vento alle spalle, e l'incantatore corre più veloce.", "Tomo del Caos"],
  ["Velo di Polvere", "Incantesimo", "Aria", "Novizio", "3", "20 m", "Attiva (2 RES)", "Nessuna", "Una nube di pulviscolo che acceca e copre una fuga.", "Tomo del Caos"],
  ["Fiamma Innocua", "Incantesimo", "Fuoco", "Novizio", "3", "8 m", "10 minuti", "Nessuna", "Rende una fiamma sicura da toccare, per un poco.", "Tomo del Caos"],
  ["Velo di Fuoco", "Incantesimo", "Fuoco", "Novizio", "3", "2 m", "1 ora", "Nessuna", "Un oggetto diventa infiammabile come paglia secca, senza che nessuno se ne accorga.", "Tomo del Caos"],
  ["Getto d'Acqua", "Incantesimo", "Acqua", "Novizio", "5", "8 m", "Istantanea", "Schivare o Bloccare", "Un geyser da qualsiasi fonte d'acqua, abbastanza forte da tagliare.", "Tomo del Caos"],
  ["Ragnatela di Ghiaccio", "Incantesimo", "Acqua", "Novizio", "2", "2 m", "1 giorno", "Nessuna", "Una ragnatela di ghiaccio sottile su una superficie: chi la rompe, l'incantatore lo sa.", "Tomo del Caos"],
  ["Camera di Dormyn", "Incantesimo", "Misto", "Esperto", "18", "10 m", "Attiva (8 RES)", "Schivare", "Una bolla traslucida imprigiona una creatura.", "Tomo del Caos"],
  ["Manto", "Incantesimo", "Misto", "Esperto", "16", "Personale", "Attiva (2 RES)", "Nessuna", "L'incantatore e tutto ciò che porta diventano invisibili.", "Tomo del Caos"],
  ["Laccio Spettrale", "Incantesimo", "Misto", "Esperto", "8", "10 m", "Attiva (4 RES)", "Resistere alla Magia", "Un cappio magico costringe uno spettro a restare nella sua forma materiale.", "Tomo del Caos"],
  ["Rafforzare", "Incantesimo", "Misto", "Esperto", "12", "Personale", "1 minuto", "Nessuna", "Più energia in ogni incantesimo. Più potenza, più rischio.", "Tomo del Caos"],
  ["Frana di Bekker", "Incantesimo", "Terra", "Esperto", "13", "10 m", "Istantanea", "Schivare", "Strappa un macigno dal suolo e lo scaglia.", "Tomo del Caos"],
  ["Sciame di Javed", "Incantesimo", "Terra", "Esperto", "10", "6 m", "10 minuti", "Nessuna", "Gli insetti dei dintorni obbediscono all'incantatore.", "Tomo del Caos"],
  ["Fulmine Globulare", "Incantesimo", "Aria", "Esperto", "14", "20 m", "5 round", "Schivare", "Una sfera di fulmine che insegue il bersaglio.", "Tomo del Caos"],
  ["Nastro Invisibile", "Incantesimo", "Aria", "Esperto", "15", "10 m", "Istantanea", "Schivare o Bloccare", "Un filo d'aria affilato come una lama.", "Tomo del Caos"],
  ["Forgia del Mago", "Incantesimo", "Fuoco", "Esperto", "12", "2 m", "1 giorno", "Nessuna", "Una fiamma magica che purifica il metallo: armi e armature migliori.", "Tomo del Caos"],
  ["Tocco del Fabbro", "Incantesimo", "Fuoco", "Esperto", "10", "2 m", "Attiva (10 RES)", "Nessuna", "Il metallo diventa morbido sotto le mani nude dell'incantatore.", "Tomo del Caos"],
  ["Arrugginire", "Incantesimo", "Acqua", "Esperto", "14", "4 m", "Permanente", "Schivare", "Un getto d'acqua che ossida all'istante qualsiasi metallo.", "Tomo del Caos"],
  ["Essenza della Pozione", "Incantesimo", "Acqua", "Esperto", "12", "2 m", "Permanente", "Nessuna", "Chiude l'effetto di una pozione in un'essenza acquatica, da usare dopo.", "Tomo del Caos"],
  ["Invaerne", "Incantesimo", "Acqua", "Esperto", "14", "50 m", "1 ora", "Nessuna", "Una bufera di neve su un'area enorme.", "Tomo del Caos"],
  ["Rubare Incantesimo", "Incantesimo", "Misto", "Maestro", "20", "10 m", "Istantanea", "Lanciare Incantesimi", "Prende il controllo dell'incantesimo di un altro e lo rivolge contro un nuovo bersaglio.", "Tomo del Caos"],
  ["Specchio Oscuro di Bekker", "Incantesimo", "Misto", "Maestro", "25", "10 m", "1 mese", "Resistere alla Magia", "Intrappola il riflesso di una creatura in uno specchio, e con il riflesso un pezzo della sua forza.", "Tomo del Caos"],
  ["Modellare Terra", "Incantesimo", "Terra", "Maestro", "25", "6 m", "Permanente", "Nessuna", "Crea una piccola struttura usando la terra e la pietra del luogo.", "Tomo del Caos"],
  ["Stasi Cristallina", "Incantesimo", "Terra", "Maestro", "25", "6 m", "Attiva (6 RES)", "Resistere alla Magia", "Ricopre il bersaglio di cristalli e lo ferma nel tempo.", "Tomo del Caos"],
  ["Gwyntog", "Incantesimo", "Aria", "Maestro", "24", "20 m", "Istantanea", "Nessuna", "Una bufera localizzata che spazza tutto in un grande raggio.", "Tomo del Caos"],
  ["Piena di Ys", "Incantesimo", "Acqua", "Maestro", "24", "40 m", "Istantanea", "Schivare", "Un'ondata d'acqua dal nulla che travolge ogni cosa.", "Tomo del Caos"],

  ["Acque di Limpidezza", "Invocazione", "Predicatore", "Novizio", "1", "5 m", "Istantanea", "Resistere alla Magia", "Fa passare all'istante l'ubriacatura.", "Base"],
  ["Benedizione d'Amore", "Invocazione", "Predicatore", "Novizio", "2", "5 m", "1d10 round", "Nessuna", "Il prete diventa più affascinante e più persuasivo.", "Base"],
  ["Benedizione della Buona Sorte", "Invocazione", "Predicatore", "Novizio", "1", "10 m", "Finché non viene spesa", "Nessuna", "Dona al bersaglio un po' di Fortuna in più.", "Base"],
  ["Cripte del Sapere", "Invocazione", "Predicatore", "Novizio", "3", "Personale", "Istantanea", "Nessuna", "Il prete ritrova nella memoria qualsiasi cosa abbia mai letto o sentito.", "Base"],
  ["Luce Sacra", "Invocazione", "Predicatore", "Novizio", "1", "Personale", "3d10 round", "Nessuna", "Una luce senza calore, come una torcia che non brucia.", "Base"],
  ["Rete di Menzogne", "Invocazione", "Predicatore", "Novizio", "3", "8 m", "Fino a un tiro di INT riuscito", "Resistere alla Magia", "Confonde i ricordi del bersaglio e gli fa credere il falso.", "Base"],
  ["Fortificazione Sacra", "Invocazione", "Predicatore", "Esperto", "5", "10 m", "Istantanea", "Nessuna", "Dà al bersaglio una seconda possibilità contro paura e controllo mentale.", "Base"],
  ["Fuoco Purificatore", "Invocazione", "Predicatore", "Esperto", "6", "10 m", "Finché il fuoco non si spegne", "Resistere alla Magia", "Il bersaglio prende fuoco. Il Fuoco Eterno la ama.", "Base"],
  ["Luce della Verità", "Invocazione", "Predicatore", "Esperto", "4", "5 m", "Attiva (2 RES)", "Resistere alla Magia", "Una luce bianca che costringe il bersaglio a non mentire.", "Base"],
  ["Portale Divino", "Invocazione", "Predicatore", "Maestro", "12", "-", "1 round", "Nessuna", "Un portale che resta aperto per un solo istante.", "Base"],
  ["Saggezza Divina", "Invocazione", "Predicatore", "Maestro", "10", "50 m", "Attiva (5 RES)", "Nessuna", "Un presagio che risponde a una domanda. Non svela il futuro.", "Base"],
  ["Arma Benedetta", "Invocazione", "Predicatore", "Novizio", "2", "2 m", "30 minuti", "Nessuna", "Una runa luminosa su un'arma da mischia, che colpisce più forte i mostri.", "Tomo del Caos"],
  ["Ispirazione Divina", "Invocazione", "Predicatore", "Novizio", "2", "8 m", "10 minuti", "Nessuna", "Una mente più acuta, per un poco. La amano gli inquisitori e gli artisti.", "Tomo del Caos"],
  ["Presenza del Divino", "Invocazione", "Predicatore", "Novizio", "3", "10 m", "10 minuti", "Nessuna", "Il prete appare circonfuso dalla sua divinità. Chi lo guarda lo ascolta.", "Tomo del Caos"],
  ["Benedizione dell'Abbondanza", "Invocazione", "Predicatore", "Esperto", "6", "Personale", "1 giorno", "Nessuna", "Per un giorno il prete trova cibo, riparo e aiuto più facilmente.", "Tomo del Caos"],
  ["Sagitta Aurea", "Invocazione", "Predicatore", "Maestro", "14", "20 m", "Istantanea", "Schivare", "Una lancia di luce dorata scagliata dal dio.", "Tomo del Caos"],
  ["Riposo Guaritore", "Invocazione", "Arciprete", "Arciprete", "16", "5 m", "1 giorno", "Nessuna", "Con il potere di Melitele, un gruppo di persone dorme e si sveglia guarito.", "Base"],
  ["Audacia di Freya", "Invocazione", "Arciprete", "Arciprete", "16", "Raggio di 20 m", "20 round", "Nessuna", "Lo spirito di Freya scende nel prete e ispira chi gli sta attorno.", "Base"],
  ["Fiamma Bianca", "Invocazione", "Arciprete", "Arciprete", "16", "Raggio di 10 m", "1 ora", "Resistere alla Magia", "L'aura del Grande Sole: una luce bianca che brucia i nemici.", "Base"],
  ["Fortuna del Padre", "Invocazione", "Arciprete", "Arciprete", "16", "Personale", "1 ora", "Nessuna", "Kreve guarda il prete, e per un'ora la sorte è dalla sua parte.", "Base"],
  ["Banchetto della Signora", "Invocazione", "Arciprete", "Arciprete", "16", "2 m", "Istantanea", "Nessuna", "Un banchetto benedetto per almeno venti commensali. Alla Fiera dell'Abbondanza non manca mai.", "Tomo del Caos"],
  ["Sigillo dei Celati", "Invocazione", "Druido", "Novizio", "2", "Personale", "Finché non viene dissipato", "Nessuna", "Rami e foglie coprono un'area e chi ci sta dentro.", "Base"],
  ["Amico delle Bestie", "Invocazione", "Druido", "Novizio", "1", "8 m", "1d6 ore", "VOL x3 del bersaglio", "Gli animali si fidano del druido, e quelli spaventati si calmano.", "Base"],
  ["Dono della Natura", "Invocazione", "Druido", "Novizio", "Variabile", "8 m", "Istantanea", "Nessuna", "Un piccolo cespo di piante commestibili nasce dal terreno.", "Base"],
  ["Infermità Maledetta", "Invocazione", "Druido", "Novizio", "Variabile", "8 m", "Fino a un tiro di Tempra riuscito", "Resistere alla Magia", "Fa ammalare il bersaglio, più o meno gravemente.", "Base"],
  ["Sangue Bollente", "Invocazione", "Druido", "Novizio", "3", "8 m", "1d10 round", "VOL x3 del bersaglio", "Un animale o una bestia vicina si scaglia contro il bersaglio scelto.", "Base"],
  ["Vista della Natura", "Invocazione", "Druido", "Novizio", "2", "Personale", "Attiva (1 RES)", "Nessuna", "Il druido vede le creature che non appartengono al mondo naturale.", "Base"],
  ["Sigillo d'Abbondanza", "Invocazione", "Druido", "Novizio", "1", "2 m", "10 minuti", "Nessuna", "Rinvigorisce un campo, un orto, un albero da frutto. I contadini della Valle lo chiedono a ogni primavera.", "Tomo del Caos"],
  ["Ragnatela di Radici", "Invocazione", "Druido", "Novizio", "2", "10 m", "Attiva (1 RES)", "Schivare", "Le radici di un albero vicino afferrano il bersaglio.", "Tomo del Caos"],
  ["Benedizione di Guarigione", "Invocazione", "Druido", "Esperto", "5", "2 m", "Attiva (3 RES)", "Nessuna", "Il bersaglio guarisce più in fretta, finché il druido lo sostiene.", "Base"],
  ["Sorgente Primordiale", "Invocazione", "Druido", "Esperto", "6", "5 m", "2d6 round", "Resistere alla Magia", "Risveglia la bestia nel bersaglio: colpisce più forte, pensa meno.", "Base"],
  ["Fili della Vita", "Invocazione", "Druido", "Esperto", "4", "10 m", "Attiva (2 RES)", "Nessuna", "Il druido vede i fili di vita che legano le creature attorno a lui.", "Base"],
  ["Canto dei Cieli", "Invocazione", "Druido", "Maestro", "10", "50 m", "Attiva (5 RES)", "Nessuna", "Cambia il tempo atmosferico: pioggia, sole, vento, nebbia.", "Base"],
  ["Plasmare la Natura", "Invocazione", "Druido", "Maestro", "12", "10 m", "1d10 round", "Nessuna", "Un alberello diventa un golem di legno al servizio del druido.", "Base"],
  ["Ombra di Bleobheris", "Invocazione", "Ierofante", "Ierofante", "16", "Raggio di 50 m", "1 giorno", "Nessuna", "La grande quercia placa i cuori di persone e animali.", "Tomo del Caos"],

  ["Aard", "Segno", "Fondamentale", "Novizio", "Variabile", "Cono di 2 m", "Istantanea", "Schivare", "Un'onda di forza che spinge, sbilancia e abbatte.", "Base"],
  ["Axii", "Segno", "Fondamentale", "Novizio", "Variabile", "8 m", "Finché il bersaglio non resiste", "Resistere alla Magia", "Stordisce la mente di un avversario, o la calma.", "Base"],
  ["Igni", "Segno", "Fondamentale", "Novizio", "Variabile", "Cono di 2 m", "Istantanea", "Schivare o Bloccare", "Un'ondata di fuoco e scintille, con buone probabilità di appiccare l'incendio.", "Base"],
  ["Quen", "Segno", "Fondamentale", "Novizio", "Variabile", "Personale", "10 round o fino a esaurimento", "Nessuna", "Uno scudo luminoso che assorbe i colpi.", "Base"],
  ["Yrden", "Segno", "Fondamentale", "Novizio", "Variabile", "Raggio di 3 m", "5 round", "Nessuna", "Un cerchio magico a terra che rallenta e rende visibili gli spettri.", "Base"],
  ["Getto di Fiamme", "Segno", "Alternativo", "Esperto", "Variabile", "3 m", "Attiva", "Schivare o Bloccare", "Igni diventa un getto continuo di fuoco.", "Base"],
  ["Marionetta", "Segno", "Alternativo", "Esperto", "Variabile", "8 m", "Finché il bersaglio non resiste", "Resistere alla Magia", "Axii piega la mente del bersaglio, che combatte dalla parte del witcher.", "Base"],
  ["Onda d'Urto", "Segno", "Alternativo", "Esperto", "Variabile", "Raggio di 4 m", "Istantanea", "Schivare", "Aard esplode in tutte le direzioni attorno al witcher.", "Base"],
  ["Bolla di Quen", "Segno", "Alternativo", "Esperto", "Variabile", "Personale", "Attiva", "Nessuna", "Quen diventa una bolla che protegge da ogni lato.", "Base"],
  ["Trappola Magica", "Segno", "Alternativo", "Esperto", "Variabile", "Raggio di 3 m", "1 round per RES", "Schivare o Bloccare", "Yrden diventa una trappola che colpisce chi ci entra.", "Base"],
  ["Somne", "Segno", "Avanzato", "Maestro", "Variabile", "8 m", "8 ore", "Resistere alla Magia", "Fa addormentare il bersaglio. Molto amato dai Leoni per i contratti in città.", "Tomo del Caos"],
  ["Supirre", "Segno", "Avanzato", "Maestro", "Variabile", "Variabile", "Breve", "Nessuna", "Tracciato su una superficie, proietta i sensi del witcher oltre il muro.", "Tomo del Caos"],

  ["Idromanzia", "Rituale", "Divinazione", "Novizio", "5", "-", "Attiva (2 RES)", "-", "In una bacinella d'acqua si vede un evento lontano o passato.", "Base"],
  ["Piromanzia", "Rituale", "Divinazione", "Novizio", "5", "-", "Attiva (4 RES)", "-", "Lo stesso, ma nel fuoco: visioni più vivide e più pericolose.", "Base"],
  ["Messaggio Magico", "Rituale", "Comunicazione", "Novizio", "3", "-", "Permanente", "-", "Un messaggio di pochi minuti chiuso in una gemma, che si ascolta toccandola.", "Base"],
  ["Rituale della Magia", "Rituale", "Protezione", "Novizio", "3", "-", "Un uso entro 5 ore", "-", "Un cerchio che prepara il corpo a reggere più Caos.", "Base"],
  ["Rituale Purificatore", "Rituale", "Protezione", "Novizio", "3", "-", "Istantanea", "-", "Purifica il corpo da veleni e malattie.", "Base"],
  ["Telecomunicazione", "Rituale", "Comunicazione", "Novizio", "3", "-", "1 ora", "-", "Due telecomunicatori, due maghi, una conversazione a qualsiasi distanza.", "Base"],
  ["Seduta Spiritica", "Rituale", "Comunicazione", "Novizio", "5", "-", "Permanente", "-", "Richiama lo spirito di un morto. Non sempre se ne va quando gli si chiede.", "Base"],
  ["Vaso d'Incantesimi", "Rituale", "Creazione", "Novizio", "5", "-", "1d6 giorni", "-", "Chiude un vortice di magia in un vaso di coccio, da rompere al momento giusto.", "Base"],
  ["Barriera Magica", "Rituale", "Protezione", "Esperto", "10", "-", "Attiva (2 RES)", "-", "Un cerchio di forza pura che nessuno attraversa finché regge.", "Base"],
  ["Consacrare", "Rituale", "Protezione", "Esperto", "12", "-", "Variabile", "-", "Un cerchio che tiene lontani i mostri per un po'.", "Base"],
  ["Rituale della Vita", "Rituale", "Protezione", "Esperto", "5", "-", "Un uso", "-", "Un cerchio che aiuta il corpo a guarire.", "Base"],
  ["Oniromanzia", "Rituale", "Divinazione", "Esperto", "8", "-", "1d10 round", "-", "Un sogno che rivela segreti del passato e del presente. Un'arte rara.", "Base"],
  ["Compressione in Manufatto", "Rituale", "Creazione", "Maestro", "16", "-", "Finché non viene invertito", "-", "Rimpicciolisce una creatura e la imprigiona in un oggetto.", "Base"],
  ["Costruire Golem", "Rituale", "Creazione", "Maestro", "15", "-", "Permanente", "-", "Crea un golem fedele al suo creatore fino alla morte.", "Base"],
  ["Illusione Interattiva", "Rituale", "Creazione", "Maestro", "12", "-", "Finché non viene dissipata", "-", "Un'illusione che si vede, si sente, si annusa e si tocca.", "Base"],
  ["Tiromanzia", "Rituale", "Divinazione", "Novizio", "2", "-", "Istantanea", "-", "Divinazione con il formaggio. Ridicola, e stranamente affidabile.", "Tomo del Caos"],
  ["Sogno Blu di Hanmarvyn", "Rituale", "Divinazione", "Maestro", "16", "-", "10 minuti", "-", "Vivere gli ultimi istanti di un morto attraverso i suoi occhi.", "Tomo del Caos"],

  ["La Fattura delle Ombre", "Fattura", "Pericolo basso", "Novizio", "4", "-", "Fino a rottura", "Resistere alla Magia", "Sussurri nel buio e ombre negli angoli: la vittima non dorme più tranquilla.", "Base"],
  ["Il Prurito Perenne", "Fattura", "Pericolo basso", "Novizio", "4", "-", "Fino a rottura", "Resistere alla Magia", "Un prurito che non uccide, ma rovina la vita sociale.", "Base"],
  ["La Fortuna del Diavolo", "Fattura", "Pericolo medio", "Esperto", "8", "-", "Fino a rottura", "Resistere alla Magia", "Sfortuna continua, soprattutto quando conta.", "Base"],
  ["L'Incubo", "Fattura", "Pericolo medio", "Esperto", "8", "-", "Fino a rottura", "Resistere alla Magia", "Lo stesso incubo, ogni notte, finché la vittima non crolla.", "Base"],
  ["Il Bacio della Pesta", "Fattura", "Pericolo alto", "Maestro", "12", "-", "Fino a rottura", "Resistere alla Magia", "Ogni malattia attecchisce sulla vittima.", "Base"],
  ["La Fattura della Bestia", "Fattura", "Pericolo alto", "Maestro", "12", "-", "Fino a rottura", "Resistere alla Magia", "Animali e bestie odiano la vittima e la attaccano a vista.", "Base"],
  ["Fattura Odiosa", "Fattura", "Pericolo basso", "Novizio", "4", "-", "Fino a rottura", "Resistere alla Magia", "La vittima diventa sgradevole agli occhi di tutti.", "Tomo del Caos"],
  ["Malocchio", "Fattura", "Pericolo medio", "Esperto", "8", "-", "Fino a rottura", "Resistere alla Magia", "Una rete di sfortuna su ogni gesto della vittima.", "Tomo del Caos"],
  ["Ossa di Vetro", "Fattura", "Pericolo alto", "Maestro", "12", "-", "Fino a rottura", "Resistere alla Magia", "Le ossa della vittima diventano fragili come vetro.", "Tomo del Caos"],

  ["Aura di Paura", "Dono", "Minore", "Dono", "1", "4 m", "Breve", "Coraggio", "Un dono minore: chi è vicino sente un brivido di paura senza sapere perché.", "Tomo del Caos"],
  ["Calmare Bestie", "Dono", "Minore", "Dono", "1", "Vicino", "Breve", "-", "Un dono minore: un animale innocuo si calma e si fida.", "Tomo del Caos"],
  ["Germoglio", "Dono", "Minore", "Dono", "1", "Tocco", "Istantanea", "-", "Un dono minore: un seme diventa pianta. Comune tra i bambini della Valle.", "Tomo del Caos"],
  ["Gelo", "Dono", "Maggiore", "Dono", "2", "Vicino", "Breve", "-", "Un dono maggiore: congela un po' d'acqua, o le mani di qualcuno.", "Tomo del Caos"],
  ["Fiutare Veleni", "Dono", "Maggiore", "Dono", "2", "Tocco", "Istantanea", "-", "Un dono maggiore: un'annusata, e si sa se il vino è avvelenato. Molto richiesto alle cene delle Case.", "Tomo del Caos"],
  ["Accendere e Spegnere", "Dono", "Maggiore", "Dono", "2", "8 m", "Istantanea", "-", "Un dono maggiore: accende o spegne un fuoco con un gesto.", "Tomo del Caos"],
  ["Percepire Aure", "Dono", "Maggiore", "Dono", "2", "8 m", "Breve", "-", "Un dono maggiore: si sentono le creature vicine, anche quelle nascoste.", "Tomo del Caos"],
];
/* la Bottega. componenti: [nome, categoria, sostanza, rarita', dove, prezzo in corone, nota] */
var SUB = ["Vitriolo", "Rebis", "Etere", "Quebrith", "Hydragenum", "Vermiglio", "Sol", "Caelum", "Fulgur"];
var CO = [
  ["Ginestrella", "Erba", "Vitriolo", "Comune", "Prati della Valle", 6, "Fiori gialli lungo ogni sentiero. Gli speziali la comprano a ceste."],
  ["Celidonia", "Erba", "Vitriolo", "Comune", "Muri vecchi della Città Bassa", 8, "Cresce nelle crepe. Il succo arancione brucia la pelle."],
  ["Foglie di uvaspina", "Erba", "Vitriolo", "Comune", "Valle dell'Abbondanza", 4, "Le foglie amare della pianta più amata di Cintra."],
  ["Fiore di sangue", "Erba", "Rebis", "Comune", "Campi di Marnadal", 9, "Rosso scuro. Dicono che cresca meglio dove si è combattuto."],
  ["Bacche di sorbo", "Erba", "Rebis", "Comune", "Boschi a nord della foce", 5, "Le raccolgono i bambini, le comprano gli alchimisti."],
  ["Muscaria", "Erba", "Rebis", "Insolito", "Sottobosco della Valle", 14, "Un fungo bello e cattivo. Mai mangiarlo crudo."],
  ["Lillà di scogliera", "Erba", "Etere", "Insolito", "Isola della Torre Lilla", 18, "Cresce solo sulla roccia attorno alla Torre. Le novizie lo raccolgono di nascosto."],
  ["Eufrasia", "Erba", "Etere", "Comune", "Pascoli alti", 7, "La pianta degli occhi chiari."],
  ["Pelle di lumaca", "Erba", "Etere", "Comune", "Orti della Valle, dopo la pioggia", 3, "Per i witcher è un ingrediente. Per gli ortolani è un sollievo."],
  ["Zolfo", "Minerale", "Quebrith", "Comune", "Vicolo degli Speziali", 10, "Puzza, brucia, serve a tutto ciò che deve esplodere."],
  ["Salnitro", "Minerale", "Quebrith", "Insolito", "Cantine del Borgo della Foce", 16, "Si gratta dai muri umidi. Chi lo vende fa domande, chi lo compra no."],
  ["Corno di nekker", "Mostro", "Quebrith", "Comune", "Nidi di nekker, Valle", 12, "Piccolo, duro, si macina facilmente."],
  ["Argento vivo", "Minerale", "Hydragenum", "Raro", "Torre Lilla, con Patente", 40, "Il mercurio degli alchimisti. Velenoso da respirare."],
  ["Perla di fiume", "Minerale", "Hydragenum", "Insolito", "Foce dello Yaruga", 25, "Le pescano i ragazzi del porto, a fondo, trattenendo il fiato."],
  ["Squame di sirena", "Mostro", "Hydragenum", "Raro", "Scogli a sud del porto", 45, "Luccicano anche al buio. Le sirene non le cedono volentieri."],
  ["Verbena", "Erba", "Vermiglio", "Comune", "Orti del Tempio di Melitele", 6, "La pianta delle sacerdotesse, del coraggio e dei giuramenti."],
  ["Radice di mandragora", "Erba", "Vermiglio", "Raro", "Boschi più fitti della Valle", 50, "Urla quando la si estrae. Si estrae con le orecchie tappate."],
  ["Sangue di grifone", "Mostro", "Vermiglio", "Raro", "Scogliere di Kaer Leòn", 60, "Caldo anche dopo giorni. I Leoni lo tengono sotto chiave."],
  ["Camomilla di Cintra", "Erba", "Sol", "Comune", "Ovunque, d'estate", 3, "Fiori bianchi, profumo di miele. La infusione dei bambini e dei vecchi."],
  ["Miele della Valle", "Varie", "Sol", "Comune", "Apiari dei Dunbrae", 5, "Chiaro, quasi trasparente. Il migliore del Continente, dicono i Dunbrae."],
  ["Polvere di fata", "Mostro", "Sol", "Leggendario", "Nessuno lo sa", 250, "Si dice che si trovi dove sono cadute le luci della Valle. Nessuno ne ha mai vista."],
  ["Belladonna", "Erba", "Caelum", "Insolito", "Margini dei boschi", 15, "Nera e lucida. Gli occhi si allargano, il cuore rallenta."],
  ["Aconito", "Erba", "Caelum", "Insolito", "Valli ombrose", 18, "Il veleno dei lupi. Serve anche ai rituali."],
  ["Polvere di spettro", "Mostro", "Caelum", "Raro", "Rovine e cimiteri", 55, "Quello che resta di uno spettro dissolto. È freddo al tatto."],
  ["Ambra", "Minerale", "Fulgur", "Insolito", "Spiagge dopo le tempeste", 20, "Strofinata, attira le piume. Gli alchimisti sanno perché."],
  ["Ali di fiammifero", "Mostro", "Fulgur", "Comune", "Paludi della foce", 9, "Ali di un insetto palustre che crepitano se si piegano."],
  ["Cuore di elementale", "Mostro", "Fulgur", "Leggendario", "Dove muore un elementale", 300, "Pulsa ancora per giorni. Vale una piccola fortuna alla Torre."],
  ["Mutageno minore", "Mostro", "-", "Insolito", "Ogni mostro adulto", 40, "La sostanza che rende possibili i decotti. Si estrae con Bestiario."],
  ["Mutageno superiore", "Mostro", "-", "Raro", "Mostri potenti", 120, "Più denso, più scuro, più pericoloso."],
  ["Acqua di Kaer Leòn", "Varie", "-", "Insolito", "Fonte sotto la fortezza", 20, "Acqua di una sorgente su una linea di terra. I Leoni la usano per tutto."],
  ["Alcolico forte", "Varie", "-", "Comune", "Qualsiasi taverna", 4, "La base di ogni pozione: il vodka di Skellige è il preferito."],
  ["Lingotto di ferro", "Metallo", "-", "Comune", "Strada dei Martelli", 12, "Ferro buono delle miniere di Mahakam."],
  ["Acciaio di Cintra", "Metallo", "-", "Insolito", "Forge della Strada dei Martelli", 30, "L'acciaio temperato delle forge cintrane, con la venatura viola del fuoco."],
  ["Lingotto d'argento", "Metallo", "-", "Insolito", "Loggia degli Ostrade", 50, "L'argento puro che serve per le lame contro i mostri."],
  ["Ferro meteorico", "Metallo", "-", "Raro", "Collezionisti, a caro prezzo", 120, "Caduto dal cielo. Le spade dei witcher migliori ne hanno un'anima."],
  ["Dimeritium", "Metallo", "-", "Raro", "Torre Lilla, Corona", 150, "Il metallo che blocca la magia. Il commercio è controllato dalla Corona."],
  ["Pelle conciata", "Tessuto", "-", "Comune", "Concerie della Foce", 8, "La puzza delle concerie si sente fino al porto."],
  ["Cuoio indurito", "Tessuto", "-", "Comune", "Concerie della Foce", 14, "Cuoio bollito nella cera, duro come legno."],
  ["Pelle di drowner", "Mostro", "-", "Comune", "Moli e canali", 10, "Viscida e impermeabile: i marinai ne fanno stivali."],
  ["Tela cerata", "Tessuto", "-", "Comune", "Gilda dei velai", 6, "Le vele vecchie del porto diventano mantelli."],
  ["Seta viola", "Tessuto", "-", "Insolito", "Tessitori della Città Bassa", 35, "Il colore di Cintra, tinto con il murice. Costa quanto pesa."],
  ["Legno di frassino", "Legno", "-", "Comune", "Boschi della Valle", 5, "Per le aste e gli archi."],
  ["Legno di tasso", "Legno", "-", "Insolito", "Boschi antichi a nord", 18, "Il legno degli archi elfici."],
  ["Corda di budello", "Varie", "-", "Comune", "Gilda dei cordai", 4, "Per archi, balestre e strumenti musicali."],
  ["Gemma grezza", "Minerale", "-", "Insolito", "Orafi del Colle", 60, "Per i rituali e per i manufatti magici."],
];
/* formule e schemi: [nome, tipo, livello, CD, tempo, ingredienti {nome: quantita'}, effetto, tossicita'/durata, valore] */
var RE = [
  ["Rondine", "Pozione da witcher", "Novizio", 15, "1 ora", { Vitriolo: 2, Sol: 1, "Alcolico forte": 1 }, "Il witcher recupera più in fretta i Punti Salute per una ventina di round.", "Tossicità 50%", 60],
  ["Gatto", "Pozione da witcher", "Novizio", 15, "1 ora", { Etere: 2, Caelum: 1, "Alcolico forte": 1 }, "Vista perfetta al buio per due ore. Le illusioni si notano.", "Tossicità 25%", 55],
  ["Tuono", "Pozione da witcher", "Esperto", 16, "1 ora", { Vermiglio: 2, Quebrith: 1, "Alcolico forte": 1 }, "Colpi più forti, difesa più debole.", "Tossicità 75%", 80],
  ["Bufera di Neve", "Pozione da witcher", "Esperto", 18, "1 ora", { Fulgur: 2, Etere: 1, "Alcolico forte": 1 }, "Riflessi fulminei: il mondo sembra rallentare.", "Tossicità 75%", 110],
  ["Gufo Fulvo", "Pozione da witcher", "Novizio", 15, "1 ora", { Vitriolo: 1, Fulgur: 1, "Alcolico forte": 1 }, "La Resistenza si recupera molto più in fretta.", "Tossicità 50%", 60],
  ["Miele Bianco", "Pozione da witcher", "Esperto", 16, "1 ora", { Sol: 2, Hydragenum: 1, "Alcolico forte": 1 }, "Neutralizza la tossicità delle altre pozioni.", "Tossicità 0%", 90],
  ["Sangue Nero", "Pozione da witcher", "Esperto", 18, "1 ora", { Rebis: 2, Caelum: 1, "Alcolico forte": 1 }, "Il sangue del witcher diventa veleno per chi lo beve. I vampiri lo imparano in fretta.", "Tossicità 25%", 100],
  ["Orca Assassina", "Pozione da witcher", "Novizio", 14, "1 ora", { Etere: 1, Hydragenum: 1, "Alcolico forte": 1 }, "Fiato lungo e vista chiara sott'acqua. Molto usata al porto.", "Tossicità 25%", 50],
  ["Rigogolo Dorato", "Pozione da witcher", "Novizio", 14, "1 ora", { Sol: 1, Vitriolo: 1, "Alcolico forte": 1 }, "Protegge dai veleni e li espelle.", "Tossicità 50%", 55],
  ["Luna Piena", "Pozione da witcher", "Maestro", 20, "2 ore", { Vermiglio: 2, Rebis: 2, "Mutageno minore": 1 }, "Più Punti Salute per mezz'ora.", "Tossicità 75%", 150],
  ["Foresta di Maribor", "Pozione da witcher", "Esperto", 17, "1 ora", { Vitriolo: 2, Vermiglio: 1, "Alcolico forte": 1 }, "Più Resistenza per i Segni.", "Tossicità 75%", 95],
  ["Filtro di Petri", "Pozione da witcher", "Maestro", 20, "2 ore", { Etere: 2, Sol: 2, "Mutageno minore": 1 }, "I Segni colpiscono più forte.", "Tossicità 75%", 160],
  ["Decotto di Grifone", "Decotto", "Esperto", 16, "½ ora", { "Mutageno minore": 1, Vermiglio: 2, "Sangue di grifone": 1 }, "La pelle si indurisce come un'armatura in ogni punto del corpo.", "Dura ore", 180],
  ["Decotto di Nekker", "Decotto", "Novizio", 14, "½ ora", { "Mutageno minore": 1, Quebrith: 1, "Corno di nekker": 1 }, "Più agile, più forte negli scontri a terra.", "Dura ore", 90],
  ["Decotto di Lupo Mannaro", "Decotto", "Maestro", 18, "½ ora", { "Mutageno superiore": 1, Rebis: 2, Vermiglio: 1 }, "Le ferite si chiudono da sole durante la lotta.", "Dura ore", 260],
  ["Decotto di Katakan", "Decotto", "Esperto", 16, "½ ora", { "Mutageno superiore": 1, Rebis: 2 }, "Il witcher si nutre del sangue dei nemici che ferisce.", "Dura ore", 220],
  ["Decotto di Arachas", "Decotto", "Esperto", 16, "½ ora", { "Mutageno minore": 1, Fulgur: 1, Vitriolo: 1 }, "Più forte e più pesante: difficile da spostare.", "Dura ore", 150],
  ["Olio Anti-Necrofagi", "Olio", "Novizio", 16, "15 minuti", { Vitriolo: 1, Caelum: 1, "Alcolico forte": 1 }, "+5 danni contro i necrofagi per mezz'ora.", "30 minuti", 40],
  ["Olio Anti-Spettri", "Olio", "Novizio", 16, "15 minuti", { Sol: 1, Caelum: 1, "Alcolico forte": 1 }, "+5 danni contro gli spettri per mezz'ora.", "30 minuti", 45],
  ["Olio Anti-Ibridi", "Olio", "Novizio", 16, "15 minuti", { Vermiglio: 1, Etere: 1, "Alcolico forte": 1 }, "+5 danni contro gli ibridi per mezz'ora.", "30 minuti", 45],
  ["Olio Anti-Insettoidi", "Olio", "Novizio", 14, "15 minuti", { Quebrith: 1, Vitriolo: 1, "Alcolico forte": 1 }, "+5 danni contro gli insettoidi per mezz'ora.", "30 minuti", 35],
  ["Olio Anti-Vampiri", "Olio", "Esperto", 16, "15 minuti", { Sol: 2, Rebis: 1, "Alcolico forte": 1 }, "+5 danni contro i vampiri per mezz'ora.", "30 minuti", 60],
  ["Olio Anti-Maledetti", "Olio", "Esperto", 16, "15 minuti", { Sol: 1, Hydragenum: 1, "Alcolico forte": 1 }, "+5 danni contro i maledetti per mezz'ora.", "30 minuti", 55],
  ["Olio Anti-Orchi", "Olio", "Novizio", 15, "15 minuti", { Vermiglio: 1, Quebrith: 1, "Alcolico forte": 1 }, "+5 danni contro troll, nekker e altri ogroidi per mezz'ora.", "30 minuti", 40],
  ["Olio Anti-Dragonidi", "Olio", "Esperto", 16, "15 minuti", { Fulgur: 1, Vermiglio: 1, "Alcolico forte": 1 }, "+5 danni contro viverne, basilischi e altri dragonidi per mezz'ora.", "30 minuti", 60],
  ["Olio Anti-Relitti", "Olio", "Maestro", 16, "15 minuti", { Sol: 1, Caelum: 1, Etere: 1, "Alcolico forte": 1 }, "+5 danni contro leshen, demoni e altri relitti per mezz'ora.", "30 minuti", 75],
  ["Olio Anti-Costrutti", "Olio", "Esperto", 16, "15 minuti", { Fulgur: 1, Vitriolo: 1, "Alcolico forte": 1 }, "+5 danni contro golem e altri costrutti per mezz'ora.", "30 minuti", 55],
  ["Olio Anti-Elementali", "Olio", "Esperto", 16, "15 minuti", { Sol: 1, Fulgur: 1, "Alcolico forte": 1 }, "+5 danni contro gli elementali per mezz'ora.", "30 minuti", 60],
  ["Veleno dell'Impiccato", "Olio", "Esperto", 16, "15 minuti", { Caelum: 2, Vitriolo: 1, "Alcolico forte": 1 }, "+5 danni contro gli umanoidi. Ai Leoni è vietato usarlo in città.", "30 minuti", 50],
  ["Samum", "Bomba", "Novizio", 15, "½ ora", { Quebrith: 2, Fulgur: 1 }, "Un lampo accecante e un tuono che stordisce.", "Un uso", 45],
  ["Mitraglia", "Bomba", "Esperto", 17, "½ ora", { Quebrith: 3, "Lingotto di ferro": 1 }, "Esplode in schegge. Pericolosa per chiunque sia vicino.", "Un uso", 70],
  ["Vento del Nord", "Bomba", "Esperto", 17, "½ ora", { Caelum: 2, Fulgur: 1, Etere: 1 }, "Una nube gelida che congela chi ci sta dentro.", "Un uso", 80],
  ["Polvere Lunare", "Bomba", "Esperto", 16, "½ ora", { Sol: 2, "Lingotto d'argento": 1 }, "Polvere d'argento che impedisce ai mostri di trasformarsi o di svanire.", "Un uso", 90],
  ["Sogno di Drago", "Bomba", "Maestro", 18, "1 ora", { Quebrith: 2, Hydragenum: 2 }, "Una nube di gas che esplode al primo fuoco.", "Un uso", 110],
  ["Bomba di Dimeritium", "Bomba", "Maestro", 20, "1 ora", { Dimeritium: 1, Quebrith: 2 }, "Una nube che blocca la magia. La Corona sa sempre chi l'ha fatta.", "Un uso", 260],
  ["Erbe Anestetiche", "Rimedio", "Novizio", 12, "5 round", { Caelum: 1, Sol: 1 }, "Calmano il dolore: un medico può operare senza che il paziente urli.", "1 ora", 18],
  ["Fluido Sterilizzante", "Rimedio", "Novizio", 12, "5 round", { Vitriolo: 1, "Alcolico forte": 1 }, "Pulisce le ferite e tiene lontana l'infezione.", "Un uso", 33],
  ["Polvere Coagulante", "Rimedio", "Novizio", 12, "5 round", { Rebis: 1, Vitriolo: 1 }, "Ferma un'emorragia in pochi istanti.", "Un uso", 30],
  ["Sali da Fiuto", "Rimedio", "Novizio", 14, "10 minuti", { Quebrith: 1, Etere: 1 }, "Svegliano chi è svenuto. Molto richiesti alle feste delle Case.", "Un uso", 37],
  ["Inchiostro Invisibile", "Varie", "Novizio", 11, "5 round", { Hydragenum: 1, Caelum: 1 }, "Si legge solo scaldando la carta. Le lettere dei Corvaith sono tutte così.", "Permanente", 22],
  ["Allucinogeno", "Veleno", "Novizio", 12, "5 round", { Rebis: 1, Hydragenum: 1 }, "Visioni, paure, risate senza motivo.", "1 ora", 47],
  ["Lacrime di Moglie", "Rimedio", "Novizio", 14, "10 minuti", { Sol: 1, Etere: 1 }, "Fa passare la sbornia all'istante. Il nome è una storia lunga.", "Un uso", 28],
  ["Respiro di Succube", "Veleno", "Novizio", 14, "10 minuti", { Hydragenum: 2 }, "Un afrodisiaco potente. Usarlo su qualcuno senza dirlo è un reato a Cintra.", "1 ora", 30],
  ["Cloroformio", "Veleno", "Esperto", 16, "15 minuti", { Caelum: 2, Etere: 1 }, "Un panno sul viso, e il bersaglio dorme.", "Un uso", 54],
  ["Colla Alchemica", "Varie", "Esperto", 15, "10 minuti", { Vitriolo: 1, Vermiglio: 1, Rebis: 1 }, "Incolla qualsiasi cosa a qualsiasi cosa.", "Permanente", 52],
  ["Fuoco Rapido", "Bomba", "Esperto", 16, "15 minuti", { Quebrith: 2, Fulgur: 1 }, "Un liquido che prende fuoco a contatto con l'aria.", "Un uso", 67],
  ["Soluzione Acida", "Veleno", "Esperto", 16, "15 minuti", { Vitriolo: 2, Quebrith: 1 }, "Scioglie serrature, catene e pelle.", "Un uso", 84],
  ["Veleno Nero", "Veleno", "Esperto", 15, "10 minuti", { Caelum: 1, Vitriolo: 1, Rebis: 1 }, "Un veleno lento, quasi impossibile da riconoscere.", "Un uso", 67],
  ["Fisstech", "Veleno", "Maestro", 18, "30 minuti", { Hydragenum: 2, Fulgur: 1, Etere: 1 }, "La droga bianca dei porti. A Cintra è vietata, e si trova ovunque.", "Un uso", 120],
  ["Fuoco Zerrikaniano", "Bomba", "Maestro", 17, "15 minuti", { Quebrith: 3, Sol: 1 }, "Un fuoco che l'acqua non spegne.", "Un uso", 97],
  ["Lacrime di Talgar", "Veleno", "Maestro", 20, "30 minuti", { Caelum: 2, Hydragenum: 1, "Belladonna": 1 }, "Il veleno dei re. Nessuno sapeva che fosse nella coppa.", "Un uso", 118],
  ["Elisir di Pantagran", "Rimedio", "Maestro", 17, "15 minuti", { Sol: 2, Vitriolo: 1, Vermiglio: 1 }, "Cura quasi ogni malattia conosciuta.", "Un uso", 100],
  ["Spada di ferro cintrana", "Schema d'arma", "Novizio", 14, "1 giorno", { "Lingotto di ferro": 3, "Pelle conciata": 1 }, "La spada della Guardia del Leone. Vedi le armi.", "Arma", 200],
  ["Lama di Kaer Leòn", "Schema d'arma", "Maestro", 20, "4 giorni", { "Acciaio di Cintra": 3, "Ferro meteorico": 1, "Pelle conciata": 1 }, "La spada d'acciaio dei Leoni. Si forgia solo a Kaer Leòn.", "Arma", 900],
  ["Zanna d'argento del Leone", "Schema d'arma", "Maestro", 20, "4 giorni", { "Lingotto d'argento": 3, "Acciaio di Cintra": 1, "Pelle conciata": 1 }, "La spada d'argento dei Leoni, con la testa di leone sul pomolo.", "Arma", 1100],
  ["Balestra a mano", "Schema d'arma", "Esperto", 16, "2 giorni", { "Lingotto di ferro": 1, "Legno di frassino": 1, "Corda di budello": 1 }, "Piccola, precisa, da nascondere sotto il mantello.", "Arma", 300],
  ["Arco lungo di tasso", "Schema d'arma", "Esperto", 16, "2 giorni", { "Legno di tasso": 2, "Corda di budello": 1 }, "Un arco elfico, alto quanto chi lo usa.", "Arma", 350],
  ["Brigantina", "Schema d'armatura", "Esperto", 16, "3 giorni", { "Lingotto di ferro": 3, "Cuoio indurito": 2, "Tela cerata": 1 }, "Placche cucite dentro una giubba. L'armatura dei mercenari del porto.", "Armatura", 400],
  ["Giubba del Leone", "Schema d'armatura", "Maestro", 18, "4 giorni", { "Acciaio di Cintra": 2, "Cuoio indurito": 2, "Pelle di drowner": 1 }, "L'armatura media dei witcher di Kaer Leòn, leggera e resistente.", "Armatura", 800],
  ["Mantello di seta viola", "Schema d'oggetto", "Esperto", 15, "2 giorni", { "Seta viola": 2 }, "Il mantello di chi vuole farsi notare alla Rocca.", "Abito", 160],
  ["Telecomunicatore", "Schema d'oggetto", "Maestro", 20, "1 settimana", { "Gemma grezza": 2, "Argento vivo": 1 }, "Lo strumento dei maghi per parlarsi a distanza. Serve la Patente.", "Oggetto", 600],
];
/* armi: [nome, categoria, danno, tipo, affidabilita', mani, prezzo, nota] */
var AR = [
  ["Pugnale", "Lame corte", "1d6+2", "Perforazione", 10, "1", 50, "Libero in città. Tutti ne hanno uno."],
  ["Stiletto dei Corvaith", "Lame corte", "1d6+4", "Perforazione", 10, "1", 180, "Sottile come un ago. Si nasconde in una manica."],
  ["Coltello da marinaio", "Lame corte", "1d6+1", "Taglio", 15, "1", 30, "Per le corde. E per tutto il resto."],
  ["Spada di ferro cintrana", "Spade", "2d6+2", "Taglio", 10, "1", 200, "La spada d'ordinanza della Guardia del Leone."],
  ["Sciabola di Skellige", "Spade", "2d6+4", "Taglio", 10, "1", 300, "Curva e pesante, per gli arrembaggi."],
  ["Spada lunga delle Case", "Spade", "3d6", "Taglio", 15, "1-2", 600, "Una spada da cavaliere, con lo stemma della casata inciso alla guardia."],
  ["Spada di Toussaint", "Spade", "2d6+3", "Perforazione", 10, "1", 450, "Elegante, sottile, da duello. Di moda sul Colle."],
  ["Lama di Kaer Leòn", "Spade dei witcher", "4d6", "Taglio", 15, "1-2", 900, "La spada d'acciaio dei Leoni, contro uomini e bestie."],
  ["Zanna d'argento del Leone", "Spade dei witcher", "1d6+2 (4d6 ai mostri)", "Taglio", 10, "1-2", 1100, "La spada d'argento dei Leoni. Contro i mostri è letale, contro gli uomini quasi inutile."],
  ["Spada d'argento antica", "Spade dei witcher", "1d6+2 (3d6+2 ai mostri)", "Taglio", 10, "1-2", 1300, "Delle scuole antiche. Ne restano poche, e hanno tutte un nome."],
  ["Ascia da battaglia", "Asce e mazze", "3d6", "Taglio", 10, "2", 250, "L'arma dei mercenari skelligesi."],
  ["Mazza ferrata", "Asce e mazze", "2d6+3", "Botta", 15, "1", 160, "Non taglia, ma l'armatura non la ferma."],
  ["Martello da guerra", "Asce e mazze", "4d6", "Botta", 15, "2", 400, "Pesante e lento. Un colpo basta."],
  ["Bastone ferrato", "Armi in asta", "1d6+3", "Botta", 15, "2", 40, "L'arma dei viandanti, dei druidi e dei maghi."],
  ["Lancia", "Armi in asta", "3d6", "Perforazione", 10, "2", 120, "Tiene il nemico a distanza."],
  ["Alabarda della Guardia", "Armi in asta", "3d6+3", "Taglio", 15, "2", 300, "L'arma dei mantelli viola alle porte della città."],
  ["Arco corto", "Archi", "2d6", "Perforazione", 10, "2", 100, "Per la caccia nella Valle."],
  ["Arco lungo di tasso", "Archi", "4d6", "Perforazione", 10, "2", 350, "Elfico, potente, difficile da tendere."],
  ["Balestra a mano", "Balestre", "2d6+2", "Perforazione", 10, "1", 300, "Piccola, precisa, da nascondere."],
  ["Balestra pesante", "Balestre", "4d6+2", "Perforazione", 15, "2", 500, "Trapassa le piastre. Si ricarica in eterno."],
  ["Coltelli da lancio", "Da lancio", "1d6", "Perforazione", 5, "1", 15, "Prezzo a coltello. I bardi li usano nei numeri da fiera."],
  ["Pugni", "Rissa", "1d6", "Botta", 0, "-", 0, "Più la FIS del personaggio."],
];
/* armature: [nome, dove, PA, ingombro, prezzo, nota] */
var AM = [
  ["Cappuccio di feltro", "Testa", 2, "0", 30, "Tiene il freddo, ferma poco altro."],
  ["Elmo aperto", "Testa", 8, "0", 150, "L'elmo della Guardia del Leone, con la cresta viola."],
  ["Elmo chiuso", "Testa", 14, "-1", 500, "Da cavaliere. Non si vede niente, non si sente niente."],
  ["Giubba imbottita", "Torso", 3, "0", 60, "Lino a strati. La indossano tutti, sotto tutto."],
  ["Giaco di cuoio", "Torso", 5, "0", 120, "Leggero e silenzioso: lo preferiscono ladri e bardi."],
  ["Brigantina", "Torso", 10, "-1", 400, "Placche cucite in una giubba. L'armatura dei mercenari."],
  ["Cotta di maglia", "Torso", 12, "-1", 600, "Anelli di ferro, dalle spalle alle ginocchia."],
  ["Giubba del Leone", "Torso", 12, "0", 800, "L'armatura media dei witcher di Kaer Leòn: protegge come la maglia, pesa come il cuoio."],
  ["Corazza a piastre", "Torso", 18, "-2", 1500, "Dei cavalieri delle Case. Chi la porta non corre e non nuota."],
  ["Brache di cuoio", "Gambe", 4, "0", 80, "Per cavalcare e camminare."],
  ["Gambali di maglia", "Gambe", 10, "-1", 350, "Con le ginocchiere di ferro."],
  ["Schinieri a piastre", "Gambe", 16, "-2", 900, "Da abbinare alla corazza, per chi può permetterseli."],
  ["Brocchiere", "Scudo", 8, "0", 60, "Piccolo e rotondo, si porta alla cintura."],
  ["Scudo a goccia", "Scudo", 14, "-1", 180, "Con il leone dipinto sopra, per la Guardia."],
  ["Mantello di seta viola", "Abito", 0, "0", 160, "Non protegge da niente, ma alla Rocca apre le porte."],
];
/* le Sette Case: chiave, nome, campo, carica, motto, sede, carica nel regno, capo, persone, alleati, rivali, testo */
var HO = [
  ["leonmar", "Leonmar", "#1f2c40", "#d9dbe2", "lions", "Dal mare, il ruggito", "La Rocca di Cintra", "La Corona",
    "La regina Elowen I, ventisei anni",
    "Il duca Cassian Leonmar, zio della regina ed ex Lord Protettore; la principessa Ysmay, sorella minore, quindici anni e già troppo popolare",
    "Morvenna, Ardael", "Varn",
    "La casa reale. Discendono dalla vecchia stirpe di Cintra per un ramo cadetto: quando la linea principale si spense, nel 1263, i Leonmar erano in esilio alle Skellige. Tornarono con le navi nella Notte dei Leoni. Tre leoni d'argento in campo viola: uno per la terra, uno per il mare, uno per il popolo."],
  ["morvenna", "Morvenna", "#24504c", "#d9dbe2", "ship", "Il mare non dimentica", "La Torre delle Maree, sul Molo Alto", "L'Ammiragliato",
    "L'ammiraglia Sigrun Morvenna",
    "Il capitano Ivar Morvenna, figlio maggiore, che non ha mai perso una nave e una scommessa; Brenna Morvenna, vedova di guerra e cassiera della flotta",
    "Leonmar, le Skellige", "Ostrade",
    "Metà sangue cintrano e metà skelligese, comandano la flotta e il porto. Furono le loro navi a portare a casa i Leonmar nel 1296. Ricchi di onore e di debiti, sono amatissimi dai moli e trattati da pirati sul Colle."],
  ["dunbrae", "Dunbrae", "#e4e1d8", "#5f7f32", "gooseberry", "Chi semina, resta", "Villa Uvaspina, nella Valle dell'Abbondanza", "Il Granaio del Regno",
    "Lady Maelis Dunbrae",
    "Ser Tobiah Dunbrae, cugino e capo delle guardie della Valle; Rhosyn Dunbrae, giovane erede, appassionata di erbe e di alchimia più del dovuto",
    "Ardael, la gilda dei mercanti di grano", "Corvaith",
    "Signori della Valle dell'Abbondanza: grano, frutteti, vigne e uvaspina. Sfamano Cintra e lo ricordano a tutti. La Fiera dell'Abbondanza, a fine estate, è la loro festa, e dal 1325 le luci sopra la Valle sono il loro problema."],
  ["corvaith", "Corvaith", "#e4e1d8", "#1c1a20", "raven", "Vediamo, e taciamo", "Il Palazzo delle Chiavi, sul Colle", "La Cancelleria e la Giustizia",
    "Il cancelliere Oswin Corvaith",
    "Dama Liesel Corvaith, che dirige gli archivi e non dimentica una data; Aldric Corvaith, giudice della Corte Alta; e molti nipoti di cui nessuno conosce il mestiere",
    "Leonmar, finché conviene", "Dunbrae, Varn",
    "Tengono i sigilli, i tribunali e gli archivi. Ufficialmente custodiscono la legge; ufficiosamente sanno tutto di tutti. Il loro corvo nero sta su campo d'argento, e a Cintra si dice che ogni corvo sul tetto lavori per loro."],
  ["ardael", "Ardael", "#1c1a20", "#d9dbe2", "lilac", "Fiorisce due volte", "I Giardini di Ardael, ai margini dei Tigli", "La Diplomazia e le Arti",
    "Dama Isolde aep Ardael, mezzelfa, centoquaranta anni",
    "Caerwyn Ardael, ambasciatore a Dol Blathanna; Sefa Ardael, magistra della Torre Lilla e sua patrona segreta",
    "Leonmar, Dunbrae, la Torre Lilla", "Varn",
    "Una casa con sangue elfico nelle vene, legata da secoli al Popolo Antico. Hanno pagato la Torre Lilla, proteggono il Quartiere dei Tigli e organizzano le feste più belle del regno. Il ramo di lillà sul loro stemma ha dato il colore alla Torre."],
  ["varn", "Varn", "#6e2626", "#d9dbe2", "tower", "Né un passo indietro", "La Fortezza di Marnadal, sulla Marca del Sud", "La Marca e l'Esercito",
    "Il margravio Darek Varn",
    "Dama Agnieszka Varn, comandante della cavalleria; Teodor Varn, figlio cadetto, mandato a Kaer Leòn a dodici anni e tornato witcher",
    "Nessuno, dichiaratamente", "Ardael, Corvaith, Leonmar",
    "Custodi della frontiera meridionale, sull'Amell, contro Nilfgaard. Hanno combattuto ogni giorno della Guerra del Leone e non perdonano a nessuno di non averlo fatto. Nel 1317 persero l'Ammiragliato per una storia di grano venduto all'Impero: dicono che fosse una calunnia."],
  ["ostrade", "Ostrade", "#24324f", "#d9dbe2", "scales", "Ogni debito si paga", "La Loggia Ostrade, nel Quartiere delle Logge", "Il Tesoro",
    "Madonna Beatrix Ostrade",
    "Matteo Ostrade, il figlio che gestisce le cambiali con i nani; Lavinia Ostrade, nipote, sposata con un Morvenna per motivi che nessuno ha capito",
    "Le banche naniche, la gilda degli orafi", "Morvenna",
    "La casa più giovane: mercanti di Novigrad trasferiti a Cintra dopo il Grande Incendio del 1311, nobilitati nel 1314 per aver prestato alla Corona l'oro della ricostruzione. Metà della nobiltà ha un debito con loro, e l'altra metà lo avrà."],
];
/* i quartieri di Cintra: chiave, nome, sezione, testo, luoghi */
var DI = [
  ["rocca", "La Rocca", "65123541", "Il castello in cima alla scogliera, con la Sala dei Leoni dove siede il Consiglio. Torri di pietra chiara, stendardi viola, la Guardia Reale.", "Sala dei Leoni, Giardino della Regina, Torre del Sigillo, Prigioni Vecchie"],
  ["colle", "Il Colle delle Case", "65123541", "I palazzi delle Sette Case, uno accanto all'altro, ognuno con il suo stemma sul portone e le sue spie alle finestre.", "Palazzo delle Chiavi, Torre delle Maree (vista dal Colle), Loggia dei Balli, Piazza delle Fontane"],
  ["tempio", "Il Tempio di Melitele", "65123542", "Il tempio più grande del Continente, con l'Ospitale dove si curano i poveri e i witcher feriti.", "Ospitale, Orti delle Sacerdotesse, Cappella dei Marinai"],
  ["citta", "La Città Bassa", "65123542", "Il cuore della città: mercati, gilde, taverne e la Borsa del grano dove si riunisce l'Assemblea delle Piazze.", "Piazza del Leone, Borsa del grano, Strada dei Martelli, Vicolo degli Speziali, Mercato del Lunedì, Locanda dei Tre Leoni"],
  ["logge", "Il Quartiere delle Logge", "65123542", "Banche, case di cambio, notai e uffici delle compagnie mercantili. Nato dopo il Grande Incendio di Novigrad.", "Loggia Ostrade, Banco Giancardi, Casa dei Notai"],
  ["tigli", "Il Quartiere dei Tigli", "65123542", "Il quartiere elfico, all'ombra di tigli vecchi di secoli. La Carta del Leone, qui, è scritta anche in Lingua Antica.", "Giardini di Ardael, Vicolo dei Tigli, la Fontana delle Rondini"],
  ["porto", "Il Porto e i Moli", "65123542", "Navi di ogni regno, scaricatori, marinai di Skellige, la bacheca dei contratti alla Porta del Mare.", "Porta del Mare, Molo Alto, Molo Nero, Taverna dell'Ancora Storta, Mercato del Pesce"],
  ["foce", "Il Borgo della Foce", "65123542", "Dove lo Yaruga incontra il mare: concerie, palafitte, contrabbandieri e la bottega della Vedova Merle. La Guardia ci viene in coppia.", "Concerie, Bottega della Vedova Merle, Palafitte, il Ponte Marcio"],
  ["porta", "Il Borgo della Porta", "65123542", "La porta di terra, con le stalle, le locande delle carovane e la strada per la Valle e per il Sud.", "Porta di Terra, Stalle Reali, Locanda del Viandante, Strada della Valle"],
  ["torre", "L'Isola della Torre Lilla", "65123543", "L'accademia di magia, su uno scoglio nella baia, collegata alla città dal ponte dei Dodici Archi che si alza al tramonto.", "Ponte dei Dodici Archi, i Tre Chiostri, la Biblioteca (quarto piano chiuso), il Faro"],
  ["kaer", "Kaer Leòn", "65123544", "A mezza giornata di cavallo verso nord, sulle scogliere: la Scuola del Leone.", "Cortile delle Prove, Sentiero dei Pendoli, Fonte di Kaer Leòn, la Sala dei Medaglioni"],
  ["valle", "La Valle dell'Abbondanza", "65123545", "Verso l'interno, lungo lo Yaruga: campi, frutteti, uvaspina, villaggi e, da un anno, luci nel cielo.", "Villa Uvaspina, Marnadal, il Cerchio di Pietre, il Bosco di Gwyn, i villaggi di Orzo e Merla"],
];
/* il bestiario: nome, famiglia, minaccia, dove, debolezze, cosa se ne ricava, testo, nota a margine */
var BE = [
  ["Affogatore", "Necrofagi", "Bassa", "Moli, canali, la Foce", "Olio Anti-Necrofagi, Igni, bomba Samum", "Pelle di drowner, Mutageno minore", "Cadaveri d'annegato diventati cacciatori. Escono dall'acqua al tramonto, in branco.", "Mai combatterli con i piedi in acqua. Mai."],
  ["Ghoul", "Necrofagi", "Media", "Campi di Marnadal, cimiteri", "Olio Anti-Necrofagi, Aard", "Mutageno minore, Corno di nekker", "Si nutrono dei morti dei campi di battaglia. Dopo la Guerra del Leone, Marnadal ne era piena.", "Quando urlano, chiamano gli altri."],
  ["Nekker", "Orchi", "Bassa", "Boschi e grotte della Valle", "Olio Anti-Orchi, bomba Mitraglia", "Corno di nekker, Mutageno minore", "Piccoli, svelti, vivono in colonie sotto terra. Uno è un fastidio, venti sono un funerale.", "Si brucia il nido, o tornano."],
  ["Spettro di mezzogiorno", "Spettri", "Media", "Campi della Valle, d'estate", "Yrden, Olio Anti-Spettri, Polvere Lunare", "Polvere di spettro", "Lo spirito di una sposa morta il giorno delle nozze. Appare nei campi quando il sole è a picco.", "Cerca l'oggetto che la lega al mondo. Poi, argento."],
  ["Spettro di mezzanotte", "Spettri", "Media", "Cimiteri, rovine, la Rocca Vecchia", "Yrden, Olio Anti-Spettri", "Polvere di spettro", "La sorella notturna dello spettro di mezzogiorno. Si mostra solo alla luce della luna.", "Senza Yrden non la tocchi nemmeno."],
  ["Sirena", "Ibridi", "Media", "Scogli a sud del porto", "Aard (le fa cadere in acqua), Olio Anti-Ibridi", "Squame di sirena", "Bellissime da lontano, terribili da vicino. Cantano ai marinai, e i marinai ci cascano.", "Tapparsi le orecchie è inutile: cantano anche nella testa."],
  ["Grifone", "Ibridi", "Alta", "Scogliere a nord, attorno a Kaer Leòn", "Aard per abbatterlo, balestre, Olio Anti-Ibridi", "Sangue di grifone, Mutageno superiore", "Metà leone e metà aquila. Il simbolo di una vecchia scuola, e la prova finale di molti allievi del Leone.", "Mira alle ali. Un grifone a terra è mezzo grifone."],
  ["Arpia", "Ibridi", "Bassa", "Rupi lungo la costa", "Frecce, Olio Anti-Ibridi", "Mutageno minore", "Rubano tutto ciò che luccica. Una colonia di arpie è una gazza moltiplicata per cinquanta.", "Si combattono al riparo."],
  ["Arachas", "Insettoidi", "Alta", "Paludi della Foce", "Igni, Olio Anti-Insettoidi, bomba Vento del Nord", "Ali di fiammifero, Mutageno minore", "Un ragno corazzato grande come un carro. Il veleno uccide in un'ora.", "Rigogolo Dorato prima di entrare nella palude."],
  ["Viverna", "Dragonidi", "Alta", "Montagne a sud, verso la Marca", "Balestre, Olio Anti-Dragonidi", "Mutageno superiore", "Un drago piccolo, stupido e affamato. Non sputa fuoco, ma la coda è avvelenata.", "Tenersi sotto, mai davanti."],
  ["Basilisco", "Dragonidi", "Alta", "Rovine e cantine abbandonate", "Igni, Quen, specchi", "Mutageno superiore", "Il suo veleno trasforma il sangue in pietra. La storia dello sguardo è una leggenda, il veleno no.", "Le cantine della Rocca Vecchia andrebbero controllate."],
  ["Bruxa", "Vampiri", "Mortale", "Ovunque ci siano feste e sangue", "Olio Anti-Vampiri, Sangue Nero, Polvere Lunare", "Mutageno superiore", "Un vampiro superiore che sembra una bella donna. Ama i giovani, le feste e la musica.", "Se il padrone di casa non mangia mai al banchetto, fai attenzione."],
  ["Katakan", "Vampiri", "Alta", "Borgo della Foce, di notte", "Olio Anti-Vampiri, Polvere Lunare", "Mutageno superiore", "Un vampiro che diventa invisibile. Uccide in silenzio e lascia i corpi asciutti.", "Polvere Lunare, e poi resta schiena al muro."],
  ["Lupo mannaro", "Maledetti", "Alta", "Villaggi della Valle", "Olio Anti-Maledetti, argento, la luna", "Mutageno superiore", "Un uomo maledetto che diventa bestia. Di giorno è un vicino qualunque.", "Prima di ucciderlo, chiediti se si può spezzare la maledizione."],
  ["Striga", "Maledetti", "Mortale", "Nessuno lo sa, ancora", "Argento, resistere fino all'alba", "Mutageno superiore", "Una bambina maledetta prima di nascere, che diventa mostro. A Cintra non se ne vede una da cent'anni.", "Una notte nel suo sepolcro, e la maledizione si spezza. Forse."],
  ["Leshen", "Relitti", "Mortale", "Il Bosco di Gwyn, nella Valle", "Olio Anti-Relitti, fuoco, trovare il suo segno", "Mutageno superiore, Legno di tasso", "Lo spirito del bosco, con il cranio di cervo e i corvi. Protegge il suo bosco da chi lo taglia.", "Ha sempre un marchiato tra la gente del villaggio. Trova lui."],
  ["Demonio", "Relitti", "Mortale", "Boschi profondi a nord", "Olio Anti-Relitti, Quen", "Mutageno superiore", "Un relitto enorme con le corna e un terzo occhio che ipnotizza.", "Spegnere il terzo occhio prima di tutto il resto."],
  ["Golem", "Costrutti", "Alta", "Torre Lilla, rovine di maghi", "Olio Anti-Costrutti, Dimeritium", "Cuore di elementale", "Un servo di pietra o di ferro creato con un rituale. Obbedisce, e non si stanca.", "Il suo padrone è il vero problema."],
  ["Elementale di terra", "Elementali", "Mortale", "Dove un mago ha sbagliato qualcosa", "Dimeritium, Olio Anti-Elementali", "Cuore di elementale", "Pietra viva, chiamata da un rituale. Da un anno ne sono apparsi due nella Valle.", "La bomba di Dimeritium lo spegne. Una sola, se va bene."],
  ["Troll di roccia", "Orchi", "Media", "Ponti e guadi dello Yaruga", "Olio Anti-Orchi, birra", "Mutageno minore", "Grande, lento, parla male e conta peggio. Molti troll non sono cattivi: chiedono solo il pedaggio.", "Prima di combattere, prova a contrattare."],
  ["Doppler", "Ibridi", "Media", "In città, nei panni di chiunque", "Argento, Polvere Lunare", "Niente: un doppler non si fa a pezzi", "Un mutaforma che prende l'aspetto di chi vuole. A Cintra ce n'è almeno uno, dice la Guardia.", "Ce n'è uno che fa il mercante di stoffe alle Logge. Non lo dire a nessuno."],
  ["Le luci della Valle", "Sconosciuto", "Sconosciuta", "Cielo sopra la Valle dell'Abbondanza", "Nessuno lo sa", "Polvere di fata?", "Dal 1325, nelle notti senza luna, luci pallide scendono sulla Valle. Il bestiame si agita, i bambini sognano, qualcuno scompare.", "Non sono fuochi fatui. Non sono spettri. Il Vecchio Leone dice di non averle mai viste in cento anni."],
];
/* Lingua Antica: si accende nei messaggi */
var EL = [
  ["Aen Seidhe", "gli elfi del Continente"], ["Aen Elle", "gli elfi di un altro mondo"], ["Dh'oine", "umani (detto dagli elfi)"],
  ["Vatt'ghern", "witcher"], ["Gwynbleidd", "Lupo Bianco"], ["Zireael", "rondine"], ["Hen Ichaer", "Sangue Antico"],
  ["Tedd Deireadh", "il Tempo della Fine"], ["Dol Blathanna", "la Valle dei Fiori"], ["Glaeddyv", "spada"], ["Va faill", "addio"],
  ["Cáemm", "vieni"], ["Bloede", "maledetto (imprecazione)"], ["Scoia'tael", "gli Scoiattoli"], ["Seidhe", "elfo"],
];
/* le professioni: chiave (come in vill.js), abilita' esclusiva [nome, stat, testo], vigore, abilita', rami [[nome, gradini]], a Cintra, inizio magico */
var PR = {
  armigero: [["Duro come una Roccia", "FIS", "Quando i Punti Salute arrivano a zero, l'armigero può restare in piedi e combattere ancora."], 0,
    ["5 abilità di combattimento a scelta", "Sopravvivenza", "Coraggio", "Prestanza", "Intimidire", "Eludere"],
    [["Il Tiratore", "Gittata Superiore, Tiro Doppio, Mira Precisa"], ["Il Cacciatore di Taglie", "Segugio, Tranelli, Accortezza Tattica"], ["Il Massacratore", "Furia, Zweihand, Irriducibile"]],
    "La Guardia del Leone, le compagnie del porto, le guardie delle Case, i veterani della Marca.", ""],
  artigiano: [["Riparare", "MAN", "Rimette in sesto armi e armature rotte, anche senza una forgia vera."], 0,
    ["Manifattura", "Commercio", "Atletica", "Tempra", "Prestanza", "Scaltrezza", "Belle Arti", "Alchimia", "Istruzione", "Persuasione"],
    [["Il Mastro di Forgia", "Ampio Catalogo, Qualificato, Mastro Artigiano"], ["L'Alchimista", "Farmacia Mentale, Doppia Dose, Assuefazione"], ["Il Perfezionatore", "Miglioramento, Rivestimento d'Argento, Localizzare"]],
    "Le quattordici gilde, la Strada dei Martelli, il Vicolo degli Speziali.", ""],
  bardo: [["Artista di Strada", "EMP", "Un'esibizione in piazza: monete, notizie, e ogni tanto un ammiratore."], 0,
    ["Carisma", "Inganno", "Esibirsi", "Lingua (una a scelta)", "Sensibilità", "Persuasione", "Scaltrezza", "Belle Arti", "Seduzione", "Etichetta"],
    [["La Fama", "Grande Ritorno, Attrarre la Folla, Buon Amico"], ["L'Informatore", "Confondersi, Diffondere la Parola, Adattarsi"], ["Il Manipolatore", "Avvelenare il Pozzo, Pungolare, Tu Quoque Brute"]],
    "Le taverne dei moli, le feste del Colle, i cantastorie della Piazza del Leone.", ""],
  criminale: [["Paranoico Esperto", "INT", "Sente quando qualcosa non va: un'imboscata, una trappola, uno sguardo di troppo."], 0,
    ["Rapidità di Mano", "Scassinare", "Scaltrezza", "Falsificare", "Inganno", "Nascondersi", "Intimidire", "Lame Corte", "Atletica", "Accortezza"],
    [["Il Ladro", "Tastare l'Area, Chiave Mentale, Stare Basso"], ["Il Capobanda", "Punto Debole, Marchiato, Adunare"], ["L'Assassino", "Mira Accurata, Occhio Cavato, Colpo dell'Assassino"]],
    "Il Borgo della Foce, i contrabbandieri di Skellige, chi lavora per i Corvaith e chi contro.", ""],
  mago: [["Arte del Mago", "INT", "Riconosce la magia, i maghi e gli oggetti incantati, e sa da dove vengono."], 5,
    ["Sensibilità", "Lanciare Incantesimi", "Intessere Fatture", "Resistere alla Magia", "Armi in Asta", "Istruzione", "Officiare Rituali", "Etichetta", "Seduzione", "Eleganza"],
    [["Il Politico", "Intrigo, Malelingue, Risorse"], ["Lo Scienziato", "Ingegneria Inversa, Distillazione, Mutare"], ["L'Arcimago", "In Contatto, Immutabile, Magia Ampliata"]],
    "La Torre Lilla, le corti delle Sette Case, e chi si nasconde senza Patente.", "5 incantesimi da novizio, 1 rituale da novizio, 1 fattura di pericolo basso"],
  medico: [["Mani Guaritrici", "MAN", "Cura le ferite critiche e opera dove un altro farebbe solo danni."], 0,
    ["Resistere a Coercizioni", "Carisma", "Etichetta", "Coraggio", "Sensibilità", "Sopravvivenza", "Commercio", "Deduzione", "Lame Corte", "Alchimia"],
    [["Il Chirurgo", "Diagnosi, Analisi, Chirurgia Efficace"], ["L'Erborista", "Tenda Sanatorio, Improvvisare, Rimedio Erboristico"], ["L'Anatomista", "Ferita Sanguinante, Macello Pratico, Menomare"]],
    "L'Ospitale di Melitele, i barbieri del porto, i medici di corte.", ""],
  mercante: [["Cosmopolita", "INT", "Conosce qualcuno in ogni città, e sa che cosa si vende e dove."], 0,
    ["Carisma", "Lame Corte", "Istruzione", "Lingue (due a scelta)", "Scaltrezza", "Commercio", "Persuasione", "Sensibilità", "Gioco d'Azzardo", "Resistere a Coercizioni"],
    [["Il Sensale", "Opzioni, Cattivo Affare, Promessa"], ["Il Contatto", "Uccellini, Informatore, Mappa del Tesoro"], ["Lo Havekar", "Ammanicato, Ricettazione, Debito del Guerriero"]],
    "La Loggia degli Ostrade, le carovane per il Sud, i banchi del Mercato del Lunedì.", ""],
  prete: [["Iniziato degli Dei", "EMP", "La gente del suo culto lo ascolta, lo aiuta e lo protegge."], 2,
    ["Officiare Rituali", "Autorità", "Coraggio", "Sensibilità", "Intessere Fatture", "Pronto Soccorso", "Carisma", "Sopravvivenza", "Insegnamento", "Lanciare Incantesimi"],
    [["Il Predicatore", "Potere Divino, Sovranità Divina, Precognizione"], ["Il Druido", "Sintonia con la Natura, Leggere la Natura, Patto Animale"], ["Il Fanatico", "Rituali di Sangue, Fervore, Parola di Dio"]],
    "Il Tempio di Melitele, le cappelle dei marinai, i predicatori del Fuoco Eterno.", "2 invocazioni da novizio, 1 rituale da novizio"],
  druido: [["Rito della Quercia e del Vischio", "INT", "Un rito che lega il druido al suo bosco e ai suoi Circoli."], 2,
    ["Accortezza", "Bestiario", "Insegnamento", "Intessere Fatture", "Lanciare Incantesimi", "Officiare Rituali", "Persuasione", "Pronto Soccorso", "Sopravvivenza", "Tempra"],
    [["Il Saggio Mistico", "Guaritore di Bestie, Leggere la Natura, Bosco Sacro"], ["Il Militante", "Sangue e Ossa, Patto Animale, Guardiano del Bosco"], ["Il Custode del Sapere", "Sintonia con la Natura e i gradini del Circolo"]],
    "I Circoli della Valle dell'Abbondanza, il Bosco di Gwyn, il Cerchio di Pietre.", "2 invocazioni da novizio, 2 rituali da novizio, 2 fatture di pericolo basso"],
  witcher: [["Arte del Witcher", "INT", "Il sapere dei witcher: tracce, mostri, pozioni e medaglione."], 2,
    ["Accortezza", "Deduzione", "Lanciare Incantesimi", "Alchimia", "Eludere", "Sopravvivenza", "Scherma", "Atletica", "Nascondersi", "Cavalcare"],
    [["Il Guerriero Magico", "Meditazione, Fonte Magica, Eliotropo"], ["Il Mutante", "Stomaco di Ferro, Frenesia, Trasmutazione"], ["Lo Sterminatore", "Parare Frecce, Colpo Repentino, Turbine"]],
    "Kaer Leòn, i Contratti della Corona, la Porta del Mare.", "I cinque Segni fondamentali"],
};
/* le abilita' per statistica */
var SK = {
  INT: ["Accortezza", "Bestiario", "Commercio", "Deduzione", "Etichetta", "Insegnamento", "Istruzione", "Lingua Antica", "Lingua Comune", "Lingua Nanica", "Scaltrezza", "Sopravvivenza", "Tattica"],
  RIF: ["Armi in Asta", "Cavalcare", "Eludere", "Lame Corte", "Mischia", "Navigazione", "Rissa", "Scherma"],
  DES: ["Archi", "Atletica", "Balestre", "Nascondersi", "Rapidità di Mano"],
  FIS: ["Prestanza", "Tempra"],
  EMP: ["Autorità", "Belle Arti", "Carisma", "Eleganza", "Esibirsi", "Gioco d'Azzardo", "Inganno", "Persuasione", "Seduzione", "Sensibilità"],
  MAN: ["Alchimia", "Camuffare", "Costruire Trappole", "Falsificare", "Manifattura", "Pronto Soccorso", "Scassinare"],
  VOL: ["Coraggio", "Intessere Fatture", "Intimidire", "Lanciare Incantesimi", "Officiare Rituali", "Resistere a Coercizioni", "Resistere alla Magia"],
};
var RA = {
  umano: ["Umano", "Affidabile, Ingegno, Cocciuto"],
  elfo: ["Elfo", "Occhio d'artista, Arcieri nati, Legame con la natura"],
  nano: ["Nano", "Duro come la roccia, Occhio da mercante, Forza e muscoli"],
  witcher: ["Witcher", "Sensi potenziati, Smorzamento emotivo, Riflessi fulminei"],
};
  function o(a, keys) {
    return a.map(function (r) {
      var x = {};
      keys.forEach(function (k, i) {
        x[k] = r[i];
      });
      return x;
    });
  }
  window.WZ_DATA = {
    spells: o(SP, ["n", "t", "g", "lv", "c", "r", "d", "def", "x", "src"]),
    subs: SUB,
    comps: o(CO, ["n", "cat", "s", "r", "w", "p", "x"]),
    recipes: o(RE, ["n", "t", "lv", "cd", "tm", "ing", "x", "dur", "p"]),
    weapons: o(AR, ["n", "cat", "dmg", "ty", "rel", "h", "p", "x"]),
    armour: o(AM, ["n", "loc", "pa", "enc", "p", "x"]),
    houses: o(HO, ["k", "n", "field", "charge", "glyph", "motto", "seat", "office", "head", "people", "allies", "rivals", "x"]),
    districts: o(DI, ["k", "n", "f", "x", "places"]),
    beasts: o(BE, ["n", "fam", "th", "w", "weak", "loot", "x", "note"]),
    elder: EL,
    profs: PR,
    skills: SK,
    races: RA,
  };
})();

/* =====================================================================
   LILAC & GOOSEBERRIES - il Tomo a diapositive e i suoi strumenti
   Ogni capitolo del manuale e' una discussione nella sezione Il Tomo. Il primo messaggio si
   scrive in BBCode normale: [b]Titolo[/b] su una riga da sola apre una diapositiva,
   "- [b]Voce[/b]: testo" diventa una scheda, "> testo" una nota, {{nome}} uno strumento.
   Il testo resta un messaggio qualunque: si modifica come sempre, la grafica fa il resto.
   Strumenti: mappa, casate, costruttore, professioni, statistiche, abilita, dadi,
   catalogo (incantesimi, segni, rituali, fatture, componenti, ricette, armi, armature),
   banco, cambio, bestiario, glossario.
   Ovunque nel forum: [tomo=capitolo#parte]testo[/tomo], [lettera=...], [contratto=...],
   [canzone=...] e le parole in Lingua Antica che si accendono al passaggio.
   ===================================================================== */
(function () {
  "use strict";
  var d = document,
    H = d.documentElement,
    B = d.body,
    C = window.WG_CONFIG || {},
    T = C.tomo || {},
    D = window.WZ_DATA || {};
  if (!B || H.classList.contains("lg-tomo-on")) return;
  H.classList.add("lg-tomo-on");
  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII"];
  function q(s, r) {
    return (r || d).querySelector(s);
  }
  function qa(s, r) {
    return Array.prototype.slice.call((r || d).querySelectorAll(s));
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function slug(s) {
    return String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
  function photo(id, w) {
    return id ? "https://images.unsplash.com/photo-" + id + "?w=" + (w || 900) + "&q=60&auto=format&fit=crop" : "";
  }
  function store(k, v) {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null");
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
    return null;
  }
  var CH = (T.chapters || []).map(function (c, i) {
    return { t: String(c[0]), s: c[1], title: c[2], kick: c[3], img: c[4], n: i + 1 };
  });
  var BY = {};
  CH.forEach(function (c) {
    BY[c.s] = c;
  });
  function chapterHref(sl, an) {
    var c = BY[sl];
    return c ? "/?t=" + c.t + (an ? "#" + an : "") : "/?f=" + (T.section || "");
  }
  function tid() {
    return (location.search.match(/[?&]t=(\d+)/) || [])[1] || "";
  }
  var CUR = null;
  CH.forEach(function (c) {
    if (c.t === tid()) CUR = c;
  });

  /* ---------- gli stemmi delle Sette Case, disegnati in codice ---------- */
  function lionHead(cx, cy, r, f, c) {
    var o = "";
    for (var i = 0; i < 11; i++) {
      var a = (Math.PI * 2 * i) / 11 - Math.PI / 2;
      o += '<circle cx="' + (cx + Math.cos(a) * r * 0.68).toFixed(1) + '" cy="' + (cy + 0.6 + Math.sin(a) * r * 0.68).toFixed(1) + '" r="' + (r * 0.36).toFixed(1) + '" fill="' + c + '"/>';
    }
    var e = r * 0.2;
    return (
      o +
      '<circle cx="' + (cx - r * 0.42) + '" cy="' + (cy - r * 0.46) + '" r="' + (r * 0.16).toFixed(1) + '" fill="' + f + '"/>' +
      '<circle cx="' + (cx + r * 0.42) + '" cy="' + (cy - r * 0.46) + '" r="' + (r * 0.16).toFixed(1) + '" fill="' + f + '"/>' +
      '<ellipse cx="' + cx + '" cy="' + (cy + r * 0.08) + '" rx="' + (r * 0.5).toFixed(1) + '" ry="' + (r * 0.56).toFixed(1) + '" fill="' + f + '"/>' +
      '<circle cx="' + (cx - e) + '" cy="' + (cy - r * 0.06) + '" r="' + (r * 0.07).toFixed(2) + '" fill="' + c + '"/><circle cx="' + (cx + e) + '" cy="' + (cy - r * 0.06) + '" r="' + (r * 0.07).toFixed(2) + '" fill="' + c + '"/>' +
      '<path d="M' + (cx - r * 0.13) + " " + (cy + r * 0.16) + "h" + (r * 0.26).toFixed(2) + "l-" + (r * 0.13).toFixed(2) + " " + (r * 0.14).toFixed(2) + 'z" fill="' + c + '"/>' +
      '<path d="M' + cx + " " + (cy + r * 0.3) + "v" + (r * 0.1).toFixed(2) + "M" + (cx - r * 0.2) + " " + (cy + r * 0.46) + "q" + (r * 0.2).toFixed(2) + " -" + (r * 0.1).toFixed(2) + " " + (r * 0.4).toFixed(2) + ' 0" stroke="' + c + '" stroke-width="' + (r * 0.07).toFixed(2) + '" fill="none" stroke-linecap="round"/>'
    );
  }
  var GLYPH = {
    lions: function (f, c) {
      return lionHead(22, 23, 9, f, c) + lionHead(42, 23, 9, f, c) + lionHead(32, 42, 9, f, c);
    },
    ship: function (f, c) {
      return (
        '<path d="M14 38h36l-6 8H20z" fill="' + c + '"/><path d="M32 12v26" stroke="' + c + '" stroke-width="2"/>' +
        '<path d="M34 15c9 6 9 14 0 20z" fill="' + c + '"/><path d="M30 17c-8 5-8 12 0 17z" fill="' + c + '" opacity=".75"/>' +
        '<path d="M12 52c4-3 6-3 10 0s6 3 10 0 6-3 10 0 6 3 10 0" fill="none" stroke="' + c + '" stroke-width="2"/>'
      );
    },
    gooseberry: function (f, c) {
      var b = function (x, y, r) {
        return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/><path d="M' + x + " " + (y - r + 1.5) + "v" + (r * 2 - 3) + "M" + (x - r * 0.55) + " " + (y - r * 0.6) + "q" + r * 0.4 + " " + r * 0.6 + " 0 " + r * 1.2 + "M" + (x + r * 0.55) + " " + (y - r * 0.6) + "q-" + r * 0.4 + " " + r * 0.6 + " 0 " + r * 1.2 + '" stroke="' + f + '" stroke-width=".9" fill="none" opacity=".8"/>';
      };
      return (
        '<path d="M32 10c-1 8 2 14 0 22M32 22c-5 3-8 8-8 12M32 22c5 2 8 7 8 10" stroke="' + c + '" stroke-width="2" fill="none"/>' +
        '<path d="M33 15c6-6 14-5 17 0-6 4-12 4-17 0z" fill="' + c + '"/>' + b(24, 40, 7) + b(40, 38, 7) + b(32, 51, 6.5)
      );
    },
    raven: function (f, c) {
      return (
        '<path d="M12 42c7-1 11-7 16-10l3-8c2-4 6-6 10-4l7 3-7 2c1 6-2 12-8 15l7 11-4 1-7-10c-6 2-12 2-17 0z" fill="' + c + '"/>' +
        '<circle cx="39" cy="22.5" r="1.3" fill="' + f + '"/>'
      );
    },
    lilac: function (f, c) {
      var o = '<path d="M32 50V18M32 44c-6-1-10 2-12 6 5 1 9 0 12-6zM32 40c6-1 10 2 12 6-5 1-9 0-12-6z" stroke="' + c + '" stroke-width="2" fill="' + c + '"/>',
        rows = [[13, 1], [18.5, 2], [24, 3], [29.5, 2], [35, 1]];
      rows.forEach(function (r) {
        for (var i = 0; i < r[1]; i++) o += '<circle cx="' + (32 + (i - (r[1] - 1) / 2) * 6.2) + '" cy="' + r[0] + '" r="3.1" fill="' + c + '"/>';
      });
      return o;
    },
    tower: function (f, c) {
      return (
        '<path d="M22 54V26h-3v-9h5v4h4v-4h8v4h4v-4h5v9h-3v28z" fill="' + c + '"/>' +
        '<path d="M28.5 54v-8a3.5 3.5 0 0 1 7 0v8z" fill="' + f + '"/><rect x="30.5" y="29" width="3" height="6" rx="1.5" fill="' + f + '"/>'
      );
    },
    scales: function (f, c) {
      return (
        '<path d="M32 14v34M15 22h34M24 52h16M17 22l-6 14M17 22l6 14M47 22l-6 14M47 22l6 14" stroke="' + c + '" stroke-width="2" fill="none"/>' +
        '<path d="M9 36h16a8 5 0 0 1-16 0zM39 36h16a8 5 0 0 1-16 0z" fill="' + c + '"/><circle cx="32" cy="13" r="2.5" fill="' + c + '"/>'
      );
    },
  };
  function arms(h, size) {
    var f = h.field,
      c = h.charge,
      shield = "M6 5h52v28c0 15-11 23-26 27C17 56 6 48 6 33z";
    return (
      '<svg class="lg-arms" viewBox="0 0 64 64" width="' + (size || 64) + '" height="' + (size || 64) + '" aria-hidden="true">' +
      '<path d="' + shield + '" fill="' + f + '"/>' +
      (GLYPH[h.glyph] ? GLYPH[h.glyph](f, c) : "") +
      '<path d="' + shield + '" fill="none" stroke="#b9bcc6" stroke-width="2"/><path d="M9.5 8.5h45v24.5c0 13-9.5 20-22.5 23.6C19 53 9.5 46 9.5 33z" fill="none" stroke="#b9bcc6" stroke-width=".6" opacity=".7"/></svg>'
    );
  }
  window.WZ_ARMS = arms;

  /* =====================================================================
     1. IL CAPITOLO A DIAPOSITIVE
     ===================================================================== */
  function lines(cell) {
    var out = [],
      cur = "";
    function push() {
      out.push({ h: cur });
      cur = "";
    }
    Array.prototype.slice.call(cell.childNodes).forEach(function (n) {
      if (n.nodeType === 3) cur += esc(n.nodeValue);
      else if (n.nodeName === "BR") push();
      else if (n.nodeType === 1 && /^(DIV|TABLE|PRE|BLOCKQUOTE|UL|OL|P|H\d)$/.test(n.nodeName)) {
        if (cur.replace(/&nbsp;|\s/g, "")) push();
        else cur = "";
        if (n.nodeName === "P") {
          out.push({ h: n.innerHTML });
          return;
        }
        out.push({ raw: n });
      } else if (n.nodeType === 1) cur += n.outerHTML;
    });
    if (cur) push();
    return out;
  }
  function plain(h) {
    var t = d.createElement("div");
    t.innerHTML = h;
    return (t.textContent || "").replace(/\s+/g, " ").trim();
  }
  function build(cell) {
    var L = lines(cell),
      secs = [],
      s = null,
      intro = { parts: [] };
    function part(p) {
      (s || intro).parts.push(p);
    }
    L.forEach(function (l) {
      if (l.raw) return part({ raw: l.raw });
      var h = l.h.replace(/^\s+|\s+$/g, ""),
        t = plain(h);
      if (!t) return part({ gap: 1 });
      var hm = h.match(/^<b>([\s\S]+)<\/b>$/i);
      if (hm && plain(hm[1]) === t && t.length < 70) {
        s = { title: t, id: slug(t), parts: [] };
        secs.push(s);
        return;
      }
      var wm = t.match(/^\{\{\s*([a-zà-ù]+)(?:\s+([a-zà-ù ]+?))?\s*\}\}$/i);
      if (wm) return part({ w: wm[1].toLowerCase(), a: (wm[2] || "").toLowerCase() });
      if (/^(-|•)\s+/.test(t)) return part({ li: h.replace(/^(\s|&nbsp;)*(-|•)\s+/, "") });
      if (/^(&gt;|>)\s?/.test(h)) return part({ note: h.replace(/^(&gt;|>)\s?/, "") });
      part({ p: h });
    });
    return { intro: intro, secs: secs };
  }
  function partsHtml(parts) {
    var h = "",
      list = [];
    function flush() {
      if (!list.length) return;
      var terms = list.every(function (x) {
        return /^<b>[^<]{1,70}<\/b>\s*:/.test(x);
      });
      if (terms && list.length > 1) {
        var years = list.every(function (x) {
          return /^<b>\d{3,4}<\/b>/.test(x);
        });
        h +=
          '<div class="lg-terms' + (years ? " is-years" : "") + '">' +
          list
            .map(function (x) {
              var m = x.match(/^<b>([^<]+)<\/b>\s*:\s*([\s\S]*)$/);
              return '<div class="lg-term" data-t="' + esc(slug(m[1])) + '"><b>' + m[1] + "</b><p>" + m[2] + "</p></div>";
            })
            .join("") +
          "</div>";
      } else
        h +=
          '<ul class="lg-list">' +
          list
            .map(function (x) {
              return "<li>" + x + "</li>";
            })
            .join("") +
          "</ul>";
      list = [];
    }
    parts.forEach(function (p) {
      if (p.li) return list.push(p.li);
      flush();
      if (p.gap) return;
      if (p.w) h += '<div class="lg-w" data-w="' + esc(p.w) + '" data-a="' + esc(p.a) + '"></div>';
      else if (p.note) h += '<p class="lg-note">' + p.note + "</p>";
      else if (p.p) h += "<p>" + p.p + "</p>";
      else if (p.raw) {
        var box = d.createElement("div");
        box.className = "lg-raw";
        box.appendChild(p.raw.cloneNode(true));
        h += box.outerHTML;
      }
    });
    flush();
    return h;
  }
  function strip(cur) {
    return (
      '<nav class="lg-tm-strip" aria-label="Tutti i capitoli del Tomo">' +
      CH.map(function (c) {
        return (
          '<a class="' + (cur && c.t === cur.t ? "is-on" : "") + '" href="/?t=' + c.t + '" style="--img:url(\'' + esc(photo(c.img, 420)) + "')\">" +
          "<span>" + ROMAN[c.n] + "</span><b>" + esc(c.title) + "</b><small>" + esc(c.kick) + "</small></a>"
        );
      }).join("") +
      "</nav>"
    );
  }
  function inTomo() {
    return T.section && new RegExp("(^|\\s)f" + T.section + "(\\s|$)").test(B.className);
  }
  function chapter() {
    if (B.id !== "topic" || !inTomo()) return;
    var li = q(".topic li.post");
    if (!li || li.classList.contains("lg-tm-post")) return;
    var tbl = q("tr.center > td.right table.color", li) || q("table.color", li);
    if (!tbl) return;
    var cell = qa("td", tbl).sort(function (a, b) {
      return (b.textContent || "").length - (a.textContent || "").length;
    })[0];
    if (!cell || !(cell.textContent || "").trim()) return;
    var c = CUR || { n: 0, title: "", kick: "", img: "", s: "" },
      doc = build(cell),
      title = c.title || ((q(".mtitle h1, h1.mtitle") || {}).textContent || "Il Tomo").trim();
    if (!doc.secs.length) doc.secs.push({ title: title, id: "inizio", parts: doc.intro.parts.splice(0) });
    var n = doc.secs.length,
      i0 = CH.indexOf(c),
      prev = i0 > 0 ? CH[i0 - 1] : null,
      next = i0 >= 0 && i0 < CH.length - 1 ? CH[i0 + 1] : null;
    var h =
      '<div class="lg-tomo" data-ch="' + esc(c.s) + '">' +
      '<header class="lg-tm-hero"' + (c.img ? " style=\"--img:url('" + esc(photo(c.img, 1800)) + "')\"" : "") + ">" + CLAW +
      '<p class="lg-tm-tc"><span>Il Tomo</span>' + (c.n ? "<span>Capitolo " + ROMAN[c.n] + " di " + ROMAN[CH.length] + "</span>" : "") + "<span>" + n + (n === 1 ? " parte" : " parti") + "</span></p>" +
      '<div class="lg-tm-t"><h2>' + esc(title) + "</h2>" + (c.kick ? '<p class="lg-tm-sub">' + esc(c.kick) + "</p>" : "") + "</div></header>" +
      (doc.intro.parts.length ? '<div class="lg-tm-intro">' + partsHtml(doc.intro.parts) + "</div>" : "") +
      '<div class="lg-tm-body">' +
      '<nav class="lg-tm-idx" aria-label="Le parti del capitolo"><p>Le parti</p><ol>' +
      doc.secs
        .map(function (s, i) {
          return '<li><a href="#' + s.id + '" data-i="' + i + '"><span>' + String(i + 1).padStart(2, "0") + "</span>" + esc(s.title) + "</a></li>";
        })
        .join("") +
      "</ol></nav>" +
      '<div class="lg-tm-deck" tabindex="-1">' +
      doc.secs
        .map(function (s, i) {
          return '<section class="lg-tm-slide" id="' + s.id + '" data-i="' + i + '"><p class="lg-tm-num">' + sign(SIGN_K[i % 5]) + String(i + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0") + "</p><h3>" + esc(s.title) + "</h3>" + partsHtml(s.parts) + "</section>";
        })
        .join("") +
      '<div class="lg-tm-ctrl"><button type="button" class="is-prev" aria-label="Parte precedente"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg><span>Indietro</span></button>' +
      '<div class="lg-tm-prog"><b class="lg-tm-c">01</b><i><s></s></i><b>' + String(n).padStart(2, "0") + "</b></div>" +
      '<button type="button" class="is-next" aria-label="Parte successiva"><span>Avanti</span><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>' +
      "</div></div>" +
      '<footer class="lg-tm-foot">' +
      (prev ? '<a class="is-prev" href="/?t=' + prev.t + '"><small>&larr; Capitolo ' + ROMAN[prev.n] + "</small><b>" + esc(prev.title) + "</b></a>" : "<span></span>") +
      (next ? '<a class="is-next" href="/?t=' + next.t + '"><small>Capitolo ' + ROMAN[next.n] + " &rarr;</small><b>" + esc(next.title) + "</b></a>" : "<span></span>") +
      "</footer>" + strip(c) + "</div>";
    li.classList.add("lg-tm-post", "al3-is-sheet");
    var wrap = d.createElement("div");
    wrap.className = "lg-tm-wrap";
    wrap.innerHTML = h;
    tbl.parentNode.insertBefore(wrap, tbl);
    tbl.style.display = "none";
    tbl.classList.add("al3-hide");
    H.classList.add("lg-tm-on");
    links(wrap);
    mountAll(wrap);
    deck(wrap);
  }
  function deck(root) {
    var slides = qa(".lg-tm-slide", root),
      idx = qa(".lg-tm-idx a", root),
      dk = q(".lg-tm-deck", root),
      cnt = q(".lg-tm-c", root),
      bar = q(".lg-tm-prog s", root),
      bp = q(".lg-tm-ctrl .is-prev", root),
      bn = q(".lg-tm-ctrl .is-next", root),
      cur = -1;
    function go(i, how) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      if (i === cur) return;
      var dir = i > cur ? "is-fwd" : "is-back";
      slides.forEach(function (s, k) {
        s.classList.toggle("is-on", k === i);
        s.classList.remove("is-fwd", "is-back");
        if (k === i && cur >= 0 && !RM) s.classList.add(dir);
        s.setAttribute("aria-hidden", k === i ? "false" : "true");
      });
      idx.forEach(function (a, k) {
        a.classList.toggle("is-on", k === i);
        if (k === i) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
      cur = i;
      cnt.textContent = String(i + 1).padStart(2, "0");
      bar.style.transform = "scaleX(" + ((i + 1) / slides.length).toFixed(3) + ")";
      bp.disabled = i === 0;
      bn.disabled = i === slides.length - 1;
      if (how !== "init" && history.replaceState) history.replaceState(null, "", "#" + slides[i].id);
      if (how && how !== "init") {
        var r = dk.getBoundingClientRect();
        if (r.top < 60 || r.top > innerHeight * 0.6) window.scrollTo({ top: scrollY + r.top - 90, behavior: RM ? "auto" : "smooth" });
      }
    }
    function byId(id) {
      for (var k = 0; k < slides.length; k++) if (slides[k].id === id) return k;
      /* un'ancora dentro una diapositiva (per esempio una casata) */
      var el = id ? q('[id="' + id.replace(/"/g, "") + '"], [data-t="' + id.replace(/"/g, "") + '"]', root) : null,
        s = el && el.closest ? el.closest(".lg-tm-slide") : null;
      return s ? +s.getAttribute("data-i") : -1;
    }
    root.lgGo = function (id) {
      var k = byId(id);
      if (k >= 0) {
        go(k, "link");
        var el = q('[data-t="' + id + '"]', slides[k]) || q('[data-hk="' + id + '"]', slides[k]);
        if (el && el.click && el.hasAttribute("data-hk")) el.click();
      }
      return k >= 0;
    };
    idx.forEach(function (a, k) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        go(k, "idx");
      });
    });
    bp.addEventListener("click", function () {
      go(cur - 1, "btn");
    });
    bn.addEventListener("click", function () {
      go(cur + 1, "btn");
    });
    d.addEventListener("keydown", function (e) {
      var t = e.target;
      if (e.altKey || e.ctrlKey || e.metaKey || (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.nodeName)))) return;
      if (e.key === "ArrowRight") go(cur + 1, "key");
      else if (e.key === "ArrowLeft") go(cur - 1, "key");
    });
    var sx = 0,
      sy = 0;
    dk.addEventListener(
      "touchstart",
      function (e) {
        sx = e.touches[0].clientX;
        sy = e.touches[0].clientY;
      },
      { passive: true },
    );
    dk.addEventListener(
      "touchend",
      function (e) {
        var t = e.changedTouches[0],
          dx = t.clientX - sx,
          dy = t.clientY - sy;
        if (Math.abs(dx) > 70 && Math.abs(dy) < 45 && !(e.target.closest && e.target.closest(".lg-w"))) go(cur + (dx < 0 ? 1 : -1), "swipe");
      },
      { passive: true },
    );
    window.addEventListener("hashchange", function () {
      var k = byId(location.hash.slice(1));
      if (k >= 0) go(k, "hash");
    });
    var k0 = byId(decodeURIComponent(location.hash.slice(1)));
    go(k0 >= 0 ? k0 : 0, "init");
    if (k0 >= 0) root.lgGo(decodeURIComponent(location.hash.slice(1)));
  }

  /* la pagina della sezione: la pellicola dei capitoli in cima */
  function index() {
    if (B.id !== "forum" || !T.section || !new RegExp("[?&]f=" + T.section + "(&|$)").test(location.search) || q(".lg-tm-index")) return;
    var host = q(".forum") || q(".mainbg");
    if (!host || !CH.length) return;
    var box = d.createElement("section");
    box.className = "lg-tm-index";
    box.innerHTML =
      '<header><p class="lg-tm-tc"><span>Il Tomo</span><span>' + CH.length + ' capitoli</span><span>da leggere prima di entrare in scena</span></p><h2>Il manuale di Cintra</h2><p>Ogni capitolo si sfoglia come una sequenza di diapositive: frecce, tastiera o un dito sullo schermo.</p></header>' +
      strip(null);
    host.parentNode.insertBefore(box, host);
  }

  /* =====================================================================
     2. I CODICI NEI MESSAGGI: [tomo], [lettera], [contratto], [canzone]
     ===================================================================== */
  var TAGS = /\[(tomo|lettera|contratto|canzone)(?:=([^\]]*))?\]/i;
  function bbcodes() {
    if (B.id !== "topic" && B.id !== "send" && B.id !== "board") return;
    qa("li.post, .lg-tomo, .wz-home, .preview, #preview").forEach(function (root) {
      var w = d.createTreeWalker(root, NodeFilter.SHOW_TEXT),
        t,
        hosts = [];
      while ((t = w.nextNode())) {
        if (!TAGS.test(t.nodeValue)) continue;
        var el = t.parentNode,
          m = t.nodeValue.match(TAGS),
          close = "[/" + m[1].toLowerCase() + "]";
        while (el && el !== root.parentNode && (el.textContent || "").toLowerCase().indexOf(close) < 0) el = el.parentNode;
        if (el && hosts.indexOf(el) < 0 && !(el.closest && el.closest("textarea, pre, code, .code, .lg-raw"))) hosts.push(el);
      }
      hosts.forEach(function (el) {
        var h = el.innerHTML,
          o = h;
        h = h.replace(/\[tomo=([a-z0-9-]+)(?:#([a-z0-9-]+))?\]([\s\S]*?)\[\/tomo\]/gi, function (_, s, a, txt) {
          return '<a class="lg-tl" href="' + chapterHref(s.toLowerCase(), a) + '" data-s="' + esc(s.toLowerCase()) + '" data-a="' + esc(a || "") + '">' + txt + "</a>";
        });
        h = h.replace(/\[lettera(?:=([^\]|]*)(?:\|([^\]]*))?)?\]([\s\S]*?)\[\/lettera\]/gi, function (_, to, at, txt) {
          return (
            '<div class="lg-letter"><div class="lg-letter-p">' +
            (at ? '<p class="lg-letter-at">' + at + "</p>" : "") +
            (to ? '<p class="lg-letter-to">' + to + "</p>" : "") +
            '<div class="lg-letter-x">' + txt.replace(/^(\s|<br\s*\/?>)+|(\s|<br\s*\/?>)+$/gi, "") + '</div></div><span class="lg-seal" aria-hidden="true"></span></div>'
          );
        });
        h = h.replace(/\[contratto(?:=([^\]|]*)(?:\|([^\]]*))?)?\]([\s\S]*?)\[\/contratto\]/gi, function (_, ti, pay, txt) {
          return (
            '<div class="lg-contract"><p class="lg-ct-k">Contratto &middot; Porta del Mare</p><h4>' + (ti || "Cercasi witcher") + "</h4>" +
            '<div class="lg-ct-x">' + txt.replace(/^(\s|<br\s*\/?>)+|(\s|<br\s*\/?>)+$/gi, "") + "</div>" +
            (pay ? '<p class="lg-ct-pay"><small>Ricompensa</small><b>' + pay + "</b></p>" : "") + '<i class="lg-ct-nail" aria-hidden="true"></i></div>'
          );
        });
        h = h.replace(/\[canzone(?:=([^\]]*))?\]([\s\S]*?)\[\/canzone\]/gi, function (_, ti, txt) {
          return '<div class="lg-song">' + (ti ? "<h4>" + ti + "</h4>" : "") + '<div class="lg-song-x">' + txt.replace(/^(\s|<br\s*\/?>)+|(\s|<br\s*\/?>)+$/gi, "") + "</div></div>";
        });
        if (h !== o) {
          el.innerHTML = h;
          links(el);
        }
      });
    });
  }
  function links(root) {
    qa("a.lg-tl", root).forEach(function (a) {
      if (a.getAttribute("data-on")) return;
      a.setAttribute("data-on", "1");
      a.addEventListener("click", function (e) {
        var s = a.getAttribute("data-s"),
          an = a.getAttribute("data-a"),
          tm = a.closest(".lg-tomo");
        if (tm && tm.getAttribute("data-ch") === s && tm.lgGo) {
          e.preventDefault();
          if (!an || !tm.lgGo(an)) tm.lgGo(q(".lg-tm-slide", tm).id);
        }
      });
    });
  }

  /* le parole in Lingua Antica si accendono al passaggio (solo nei messaggi) */
  var ELR = null;
  function elder() {
    if (B.id !== "topic" || !D.elder) return;
    if (!ELR)
      ELR = new RegExp(
        "(^|[^\\wÀ-ÿ'’])(" +
          D.elder
            .map(function (e) {
              return e[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/'/g, "['’]");
            })
            .sort(function (a, b) {
              return b.length - a.length;
            })
            .join("|") +
          ")(?![\\wÀ-ÿ])",
        "i",
      );
    var map = {};
    D.elder.forEach(function (e) {
      map[e[0].toLowerCase().replace(/’/g, "'")] = e[1];
    });
    qa("li.post .color td, li.post .lg-tm-slide, li.post [class*='story'], li.post [class*='post-text']").forEach(function (root) {
      if (root.getAttribute("data-el")) return;
      root.setAttribute("data-el", "1");
      var w = d.createTreeWalker(root, NodeFilter.SHOW_TEXT),
        t,
        list = [];
      while ((t = w.nextNode())) if (ELR.test(t.nodeValue) && !(t.parentNode.closest && t.parentNode.closest("a, abbr, code, pre, textarea, .lg-term b, h2, h3, h4, button"))) list.push(t);
      list.forEach(function (tn) {
        var s = tn.nodeValue,
          frag = d.createDocumentFragment(),
          m,
          guard = 0;
        while ((m = s.match(ELR)) && guard++ < 20) {
          var i = m.index + m[1].length;
          frag.appendChild(d.createTextNode(s.slice(0, i)));
          var ab = d.createElement("abbr");
          ab.className = "lg-el";
          ab.title = "Lingua Antica: " + (map[m[2].toLowerCase().replace(/’/g, "'")] || "");
          ab.textContent = m[2];
          frag.appendChild(ab);
          s = s.slice(i + m[2].length);
        }
        frag.appendChild(d.createTextNode(s));
        tn.parentNode.replaceChild(frag, tn);
      });
    });
  }

  /* =====================================================================
     3. GLI STRUMENTI
     ===================================================================== */
  function mountAll(root) {
    qa(".lg-w", root).forEach(function (w) {
      if (w.getAttribute("data-on")) return;
      w.setAttribute("data-on", "1");
      var f = W[w.getAttribute("data-w")];
      if (!f) {
        w.innerHTML = '<p class="lg-w-miss">Strumento non trovato: ' + esc(w.getAttribute("data-w")) + "</p>";
        return;
      }
      try {
        f(w, w.getAttribute("data-a") || "");
      } catch (e) {
        w.innerHTML = '<p class="lg-w-miss">Questo strumento non si &egrave; caricato. Ricarica la pagina.</p>';
      }
    });
  }
  function chip(t, cls) {
    return '<span class="lg-chip' + (cls ? " " + cls : "") + '">' + t + "</span>";
  }
  function sel(name, label, opts) {
    return (
      '<label class="lg-f"><small>' + label + '</small><select data-f="' + name + '"><option value="">Tutti</option>' +
      opts
        .map(function (o) {
          return '<option value="' + esc(o) + '">' + esc(o) + "</option>";
        })
        .join("") +
      "</select></label>"
    );
  }
  function uniq(a) {
    var o = [];
    a.forEach(function (x) {
      if (x != null && x !== "" && o.indexOf(x) < 0) o.push(x);
    });
    return o;
  }
  function sectionHref(f) {
    return f ? "/?f=" + f : "#";
  }
  var W = {};

  /* ---------- la mappa di Cintra ---------- */
  var MAP = {
    rocca: "M118 92 L210 70 L268 96 L262 168 L196 186 L128 168 Z",
    colle: "M268 96 L388 84 L430 120 L418 196 L330 206 L262 168 Z",
    tempio: "M430 120 L528 112 L556 158 L530 222 L418 196 Z",
    tigli: "M528 112 L640 120 L664 196 L620 246 L540 236 L530 222 L556 158 Z",
    porta: "M640 120 L790 118 L816 202 L760 252 L664 196 Z",
    citta: "M196 186 L262 168 L330 206 L418 196 L530 222 L540 236 L520 318 L408 340 L292 326 L230 286 Z",
    logge: "M540 236 L620 246 L664 196 L760 252 L728 316 L620 336 L520 318 Z",
    porto: "M128 168 L196 186 L230 286 L292 326 L408 340 L398 392 L250 404 L150 362 L104 268 Z",
    foce: "M408 340 L520 318 L620 336 L728 316 L780 370 L700 430 L560 440 L430 420 L398 392 Z",
  };
  var LBL = { rocca: [192, 128], colle: [344, 146], tempio: [486, 166], tigli: [594, 184], porta: [728, 186], citta: [386, 266], logge: [630, 290], porto: [214, 330], foce: [590, 384] };
  W.mappa = function (w) {
    var DI = D.districts || [],
      by = {};
    DI.forEach(function (x) {
      by[x.k] = x;
    });
    var svg =
      '<svg class="lg-map-svg" viewBox="0 0 900 600" role="img" aria-label="Mappa di Cintra">' +
      '<defs><pattern id="lgw" width="16" height="8" patternUnits="userSpaceOnUse"><path d="M0 4q4-3 8 0t8 0" fill="none" class="lg-map-wv"/></pattern></defs>' +
      '<rect class="lg-map-sea" x="0" y="0" width="900" height="600"/><rect x="0" y="0" width="900" height="600" fill="url(#lgw)" opacity=".5"/>' +
      '<path class="lg-map-land" d="M90 40 L900 30 L900 330 L820 360 L780 370 L700 430 L560 440 L430 420 L398 392 L250 404 L150 362 L104 268 L80 160 Z"/>' +
      '<path class="lg-map-river" d="M900 250 C840 270 820 320 790 350 C760 380 740 410 720 470 C700 520 700 560 690 600"/>' +
      '<path class="lg-map-road" d="M790 160 L900 140"/><path class="lg-map-road" d="M210 70 L180 0"/>' +
      '<path class="lg-map-bridge" d="M170 380 L150 470"/>' +
      Object.keys(MAP)
        .map(function (k) {
          return '<path class="lg-map-d" data-k="' + k + '" d="' + MAP[k] + '" tabindex="0" role="button" aria-label="' + esc((by[k] || {}).n || k) + '"/>';
        })
        .join("") +
      '<g class="lg-map-d is-isle" data-k="torre" tabindex="0" role="button" aria-label="Isola della Torre Lilla"><ellipse cx="138" cy="500" rx="58" ry="40"/><circle cx="138" cy="492" r="9" class="lg-map-tw"/></g>' +
      Object.keys(LBL)
        .map(function (k) {
          return '<text class="lg-map-l" x="' + LBL[k][0] + '" y="' + LBL[k][1] + '">' + esc(((by[k] || {}).n || k).replace(/^(Il|La|L'|I) /, "")) + "</text>";
        })
        .join("") +
      '<text class="lg-map-l is-i" x="138" y="556">Torre Lilla</text>' +
      '<g class="lg-map-out" data-k="kaer" tabindex="0" role="button"><path d="M150 34 L180 6 L210 34" /><text x="220" y="26">Kaer Le&ograve;n &middot; mezza giornata a nord</text></g>' +
      '<g class="lg-map-out" data-k="valle" tabindex="0" role="button"><path d="M842 120 L878 140 L842 160"/><text x="836" y="104" text-anchor="end">Valle dell&rsquo;Abbondanza &rarr;</text></g>' +
      '<text class="lg-map-sea-l" x="430" y="520">Mare</text><text class="lg-map-sea-l is-r" x="770" y="520" transform="rotate(-62 770 520)">Yaruga</text>' +
      '<g class="lg-map-rose" transform="translate(830 520)"><circle r="26"/><path d="M0-24L5 0 0 24-5 0z"/><text y="-30">N</text></g>' +
      "</svg>";
    w.className += " lg-map";
    w.innerHTML = '<div class="lg-map-fig">' + svg + '</div><aside class="lg-map-info" aria-live="polite"><p class="lg-map-k">Tocca un quartiere</p><h4>Cintra</h4><p>Nove quartieri sulla scogliera, un&rsquo;isola nella baia e due strade che escono dalla citt&agrave;.</p></aside>';
    var info = q(".lg-map-info", w);
    function show(k) {
      var x = by[k];
      if (!x) return;
      qa("[data-k]", w).forEach(function (p) {
        p.classList.toggle("is-on", p.getAttribute("data-k") === k);
      });
      info.innerHTML =
        '<p class="lg-map-k">' + (k === "kaer" || k === "valle" ? "Fuori citt&agrave;" : k === "torre" ? "Nella baia" : "Quartiere") + "</p><h4>" + esc(x.n) + "</h4><p>" + esc(x.x) + "</p>" +
        '<p class="lg-map-pl"><small>Luoghi</small>' + x.places.split(", ").map(function (p) {
          return chip(esc(p));
        }).join("") + "</p>" +
        '<a class="lg-btn" href="' + sectionHref(x.f) + '">Gioca qui &rarr;</a>';
    }
    qa("[data-k]", w).forEach(function (p) {
      p.addEventListener("click", function () {
        show(p.getAttribute("data-k"));
      });
      p.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          show(p.getAttribute("data-k"));
        }
      });
    });
  };

  /* ---------- le Sette Case ---------- */
  W.casate = function (w) {
    var HO = D.houses || [];
    w.className += " lg-houses";
    w.innerHTML =
      '<div class="lg-hs-row">' +
      HO.map(function (h) {
        return '<button type="button" class="lg-hs-b" data-hk="' + h.k + '" id="' + h.k + '" aria-label="Casa ' + esc(h.n) + '">' + arms(h, 72) + "<b>" + esc(h.n) + "</b><small>" + esc(h.office) + "</small></button>";
      }).join("") +
      '</div><article class="lg-hs-card"></article>';
    var card = q(".lg-hs-card", w);
    function show(k) {
      var h = HO.filter(function (x) {
        return x.k === k;
      })[0];
      if (!h) return;
      qa(".lg-hs-b", w).forEach(function (b) {
        b.classList.toggle("is-on", b.getAttribute("data-hk") === k);
      });
      card.style.setProperty("--hf", h.field);
      card.style.setProperty("--hc", h.charge);
      card.innerHTML =
        '<div class="lg-hs-ban">' + arms(h, 120) + '<div><p class="lg-hs-k">Casa</p><h4>' + esc(h.n) + '</h4><p class="lg-hs-m">&ldquo;' + esc(h.motto) + "&rdquo;</p></div></div>" +
        '<div class="lg-hs-tx"><p>' + esc(h.x) + "</p>" +
        '<dl class="lg-dl"><div><dt>Sede</dt><dd>' + esc(h.seat) + "</dd></div><div><dt>Carica</dt><dd>" + esc(h.office) + "</dd></div><div><dt>Capo casata</dt><dd>" + esc(h.head) + "</dd></div><div><dt>Nella casa</dt><dd>" + esc(h.people) + "</dd></div><div><dt>Alleati</dt><dd>" + esc(h.allies) + "</dd></div><div><dt>Rivali</dt><dd>" + esc(h.rivals) + "</dd></div></dl>" +
        '<p class="lg-hs-pc" data-hs-pc="' + h.k + '"><small>Personaggi della casa</small><span>si contano&hellip;</span></p></div>';
      pcs(h);
    }
    function pcs(h) {
      var box = q("[data-hs-pc]", card);
      if (!window.OLF_PG || !box) return;
      window.OLF_PG.all()
        .then(function (l) {
          var mine = (l || []).filter(function (c) {
            return c && c.nome && String(c.casata || "").toLowerCase().indexOf(h.n.toLowerCase()) >= 0;
          });
          var sp = q("span", box);
          if (!sp) return;
          sp.innerHTML = mine.length
            ? mine
                .map(function (c) {
                  return '<a class="lg-chip" href="/?t=' + esc(c.tid || c.t || "") + '">' + esc(c.nome) + "</a>";
                })
                .join("")
            : "Nessuno, per ora. Il posto &egrave; libero.";
        })
        .catch(function () {});
    }
    qa(".lg-hs-b", w).forEach(function (b) {
      b.addEventListener("click", function () {
        show(b.getAttribute("data-hk"));
      });
    });
    show((HO[0] || {}).k);
  };

  /* ---------- le professioni ---------- */
  function vill(k) {
    var V = (window.NR && window.NR.VILL) || [];
    return (
      V.filter(function (v) {
        return v.k === k;
      })[0] || { k: k, name: k, c: "#888", svg: "" }
    );
  }
  function vIcon(v) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (v.svg || "") + "</svg>";
  }
  W.professioni = function (w) {
    var P = D.profs || {},
      keys = Object.keys(P);
    w.className += " lg-profs";
    w.innerHTML =
      '<div class="lg-pf-row">' +
      keys
        .map(function (k) {
          var v = vill(k);
          return '<button type="button" class="lg-pf-b" data-k="' + k + '" style="--vc:' + v.c + '"><i>' + vIcon(v) + "</i><b>" + esc(v.name) + "</b><small>Vigore " + P[k][1] + "</small></button>";
        })
        .join("") +
      '</div><article class="lg-pf-card"></article>';
    var card = q(".lg-pf-card", w);
    function show(k) {
      var p = P[k],
        v = vill(k);
      qa(".lg-pf-b", w).forEach(function (b) {
        b.classList.toggle("is-on", b.getAttribute("data-k") === k);
      });
      card.style.setProperty("--vc", v.c);
      card.innerHTML =
        '<header><i>' + vIcon(v) + '</i><div><p class="lg-hs-k">Professione</p><h4>' + esc(v.name) + "</h4><p>" + esc(v.land) + "</p></div></header>" +
        '<div class="lg-pf-ex"><small>Abilit&agrave; esclusiva &middot; ' + p[0][1] + "</small><b>" + esc(p[0][0]) + "</b><p>" + esc(p[0][2]) + "</p></div>" +
        '<div class="lg-pf-g"><div><small>Abilit&agrave; di professione</small><p>' + p[2].map(function (s) {
          return chip(esc(s));
        }).join("") + "</p></div>" +
        "<div><small>I rami</small>" + p[3].map(function (r, i) {
          return '<p class="lg-pf-br"><b>' + ROMAN[i + 1] + " &middot; " + esc(r[0]) + "</b><span>" + esc(r[1]) + "</span></p>";
        }).join("") + "</div></div>" +
        '<dl class="lg-dl"><div><dt>Vigore</dt><dd>' + p[1] + "</dd></div>" + (p[5] ? "<div><dt>Magia iniziale</dt><dd>" + esc(p[5]) + "</dd></div>" : "") + "<div><dt>A Cintra</dt><dd>" + esc(p[4]) + "</dd></div></dl>";
    }
    qa(".lg-pf-b", w).forEach(function (b) {
      b.addEventListener("click", function () {
        show(b.getAttribute("data-k"));
      });
    });
    show(keys[0]);
  };

  /* ---------- statistiche e abilita' ---------- */
  var STATS = [
    ["INT", "Intelligenza", "Sapere, memoria, ragionamento"],
    ["RIF", "Riflessi", "Combattere da vicino, schivare, cavalcare"],
    ["DES", "Destrezza", "Mira, agilità, mani leste"],
    ["FIS", "Fisico", "Forza e resistenza del corpo"],
    ["VEL", "Velocità", "Correre, saltare, arrivare primi"],
    ["EMP", "Empatia", "Capire e convincere le persone"],
    ["MAN", "Manualità", "Costruire, curare, falsificare"],
    ["VOL", "Volontà", "Coraggio, magia, resistere"],
    ["FOR", "Fortuna", "Punti da spendere sui tiri"],
  ];
  W.statistiche = function (w) {
    var SK = D.skills || {};
    w.className += " lg-stats";
    w.innerHTML =
      '<div class="lg-st-row">' +
      STATS.map(function (s) {
        return '<button type="button" class="lg-st-b" data-k="' + s[0] + '"><b>' + s[0] + "</b><span>" + s[1] + "</span><small>" + s[2] + "</small></button>";
      }).join("") +
      '</div><p class="lg-st-out">Tocca una statistica per vedere quali abilit&agrave; ci si appoggiano.</p>';
    var out = q(".lg-st-out", w);
    qa(".lg-st-b", w).forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-k");
        qa(".lg-st-b", w).forEach(function (x) {
          x.classList.toggle("is-on", x === b);
        });
        out.innerHTML = (SK[k] || []).length
          ? "<small>Abilit&agrave; di " + k + "</small>" + SK[k].map(function (s) {
              return chip(esc(s));
            }).join("")
          : k === "FOR"
            ? "La Fortuna non ha abilit&agrave;: si spende sui tiri, un punto alla volta, e torna a ogni giocata."
            : "La Velocit&agrave; non ha abilit&agrave;: decide quanto corri e quanto salti.";
      });
    });
  };
  W.abilita = function (w) {
    var SK = D.skills || {};
    w.className += " lg-skills";
    w.innerHTML =
      '<label class="lg-f is-wide"><small>Cerca un&rsquo;abilit&agrave;</small><input type="search" placeholder="per esempio: Seduzione" data-f="q"></label>' +
      '<div class="lg-sk-g">' +
      Object.keys(SK)
        .map(function (k) {
          return '<div class="lg-sk-c"><b>' + k + "</b><p>" + SK[k].map(function (s) {
            return '<span class="lg-chip" data-n="' + esc(s.toLowerCase()) + '">' + esc(s) + "</span>";
          }).join("") + "</p></div>";
        })
        .join("") +
      "</div>";
    q("input", w).addEventListener("input", function (e) {
      var v = e.target.value.toLowerCase().trim();
      qa(".lg-chip", w).forEach(function (c) {
        c.classList.toggle("is-dim", !!v && c.getAttribute("data-n").indexOf(v) < 0);
        c.classList.toggle("is-hit", !!v && c.getAttribute("data-n").indexOf(v) >= 0);
      });
    });
  };

  /* ---------- i dadi ---------- */
  function d10() {
    return 1 + Math.floor(Math.random() * 10);
  }
  function rollTest(base) {
    var f = [d10()],
      tot = f[0],
      note = "";
    if (f[0] === 10) {
      note = "critico";
      var x;
      do {
        x = d10();
        f.push(x);
        tot += x;
      } while (x === 10 && f.length < 8);
    } else if (f[0] === 1) {
      note = "disastro";
      var y = d10();
      f.push(-y);
      tot = 1 - y;
    }
    return { f: f, tot: tot + base, note: note };
  }
  W.dadi = function (w) {
    w.className += " lg-dice";
    w.innerHTML =
      '<div class="lg-dc-in"><label class="lg-f"><small>Base (statistica + abilit&agrave;)</small><input type="number" min="0" max="40" value="12" data-f="b"></label>' +
      '<label class="lg-f"><small>CD</small><select data-f="cd"><option value="">nessuna</option><option>10</option><option selected>14</option><option>18</option><option>20</option><option>30</option></select></label>' +
      '<label class="lg-f"><small>Abilit&agrave; (facoltativa)</small><input type="text" maxlength="30" placeholder="Accortezza" data-f="n"></label>' +
      '<button type="button" class="lg-btn is-main" data-do="roll">Tira il d10</button></div>' +
      '<div class="lg-dc-show"><div class="lg-die" aria-live="polite"><b>&middot;</b></div><div class="lg-dc-res"><p class="lg-dc-t">Prova un tiro: qui il dado &egrave; solo per esercizio.</p><p class="lg-dc-code"><code>[tira 1d10+12 cd 14]</code><button type="button" class="lg-mini" data-do="copy">Copia il codice</button></p></div></div>' +
      '<ol class="lg-dc-log"></ol>';
    var inB = q('[data-f="b"]', w),
      inC = q('[data-f="cd"]', w),
      inN = q('[data-f="n"]', w),
      die = q(".lg-die", w),
      res = q(".lg-dc-t", w),
      code = q("code", w),
      log = q(".lg-dc-log", w);
    function cd() {
      var b = Math.max(0, +inB.value || 0),
        c = inC.value,
        n = inN.value.trim().replace(/[\[\]]/g, "");
      code.textContent = "[tira 1d10+" + b + (c ? " cd " + c : "") + (n ? " " + n : "") + "]";
    }
    [inB, inC, inN].forEach(function (x) {
      x.addEventListener("input", cd);
    });
    q('[data-do="roll"]', w).addEventListener("click", function () {
      var b = Math.max(0, +inB.value || 0),
        c = +inC.value || 0,
        R = rollTest(b);
      die.classList.remove("is-spin");
      void die.offsetWidth;
      die.classList.add("is-spin");
      die.innerHTML = "<b>" + R.f[0] + "</b>";
      var ok = c ? R.tot >= c : null;
      die.className = "lg-die is-spin" + (R.note === "critico" ? " is-crit" : R.note === "disastro" ? " is-fumble" : "") + (ok === true ? " is-ok" : ok === false ? " is-ko" : "");
      res.innerHTML =
        "<b>" + R.tot + "</b> <span>= " + R.f.join(" ").replace(/ -/g, " &minus; ") + " + " + b + "</span>" +
        (R.note ? ' <em class="is-' + (R.note === "critico" ? "crit" : "fumble") + '">' + (R.note === "critico" ? "il dieci esplode" : "l&rsquo;uno tradisce") + "</em>" : "") +
        (c ? "<small>" + (ok ? "riuscito" : "fallito") + " contro CD " + c + "</small>" : "");
      var li = d.createElement("li");
      li.innerHTML = "<b>" + R.tot + "</b>" + (c ? (ok ? " &#10003;" : " &#10007;") : "");
      log.insertBefore(li, log.firstChild);
      while (log.children.length > 8) log.removeChild(log.lastChild);
    });
    q('[data-do="copy"]', w).addEventListener("click", function (e) {
      var t = code.textContent,
        b = e.target;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(
        function () {
          b.textContent = "Copiato";
          setTimeout(function () {
            b.textContent = "Copia il codice";
          }, 1600);
        },
        function () {
          b.textContent = "Selezionalo e copia";
        },
      );
    });
    cd();
  };

  /* ---------- i cataloghi ---------- */
  function lvN(x) {
    return { Novizio: 1, Esperto: 2, Maestro: 3, Arciprete: 4, Ierofante: 4, Dono: 9 }[x] || 0;
  }
  var CAT = {
    incantesimi: {
      data: function () {
        return (D.spells || []).filter(function (s) {
          return /Incantesimo|Invocazione|Dono/.test(s.t);
        });
      },
      f: [["t", "Tipo"], ["g", "Elemento o ordine"], ["lv", "Livello"], ["src", "Fonte"]],
      sort: function (a, b) {
        return lvN(a.lv) - lvN(b.lv) || a.n.localeCompare(b.n);
      },
      card: spellCard,
    },
    segni: { data: function () { return (D.spells || []).filter(function (s) { return s.t === "Segno"; }); }, f: [["g", "Forma"]], card: spellCard },
    rituali: { data: function () { return (D.spells || []).filter(function (s) { return s.t === "Rituale"; }); }, f: [["g", "Scopo"], ["lv", "Livello"]], card: spellCard },
    fatture: { data: function () { return (D.spells || []).filter(function (s) { return s.t === "Fattura"; }); }, f: [["g", "Pericolo"]], card: spellCard },
    componenti: {
      data: function () {
        return D.comps || [];
      },
      f: [["cat", "Categoria"], ["s", "Sostanza"], ["r", "Rarità"]],
      card: function (c) {
        return {
          h: c.n,
          k: [c.cat, c.s !== "-" ? c.s : "", c.r],
          big: c.p + " cr",
          x: c.x,
          dl: [["Dove", c.w], ["Sostanza", c.s !== "-" ? c.s : "nessuna: si usa come materiale"]],
          cls: "r-" + slug(c.r),
        };
      },
    },
    ricette: {
      data: function () {
        return D.recipes || [];
      },
      f: [["t", "Tipo"], ["lv", "Livello"]],
      sort: function (a, b) {
        return a.t.localeCompare(b.t) || lvN(a.lv) - lvN(b.lv) || a.n.localeCompare(b.n);
      },
      card: function (r) {
        return {
          h: r.n,
          k: [r.t, r.lv],
          big: "CD " + r.cd,
          x: r.x,
          dl: [["Componenti", ingTxt(r.ing)], ["Tempo", r.tm], ["Durata", r.dur], ["Valore", r.p + " corone"], ["Si tira", /Schema/.test(r.t) ? "Manifattura" : "Alchimia"]],
        };
      },
    },
    armi: {
      data: function () {
        return D.weapons || [];
      },
      f: [["cat", "Categoria"], ["ty", "Danno"]],
      card: function (a) {
        return { h: a.n, k: [a.cat, a.ty], big: a.dmg, x: a.x, dl: [["Affidabilità", a.rel], ["Mani", a.h], ["Prezzo", a.p + " corone"]] };
      },
    },
    armature: {
      data: function () {
        return D.armour || [];
      },
      f: [["loc", "Dove si porta"]],
      card: function (a) {
        return { h: a.n, k: [a.loc, a.enc !== "0" ? "ingombro " + a.enc : "leggera"], big: "PA " + a.pa, x: a.x, dl: [["Prezzo", a.p + " corone"]] };
      },
    },
  };
  function ingTxt(ing) {
    return Object.keys(ing)
      .map(function (k) {
        return ing[k] + " &times; " + esc(k);
      })
      .join(", ");
  }
  function spellCard(s) {
    return {
      h: s.n,
      k: [s.t === "Incantesimo" ? s.g : s.t + (s.g ? " &middot; " + s.g : ""), s.lv !== "Dono" ? s.lv : ""],
      big: (s.c === "Variabile" ? "var." : s.c) + " RES",
      x: s.x,
      dl: [["Portata", s.r], ["Durata", s.d], ["Difesa", s.def], ["Fonte", s.src === "Base" ? "manuale base" : s.src]],
      cls: "el-" + slug(s.g),
    };
  }
  W.catalogo = function (w, kind) {
    var K = CAT[kind] || CAT.incantesimi,
      all = K.data().slice();
    if (K.sort) all.sort(K.sort);
    w.className += " lg-cat";
    w.innerHTML =
      '<div class="lg-cat-bar"><label class="lg-f is-wide"><small>Cerca</small><input type="search" data-f="q" placeholder="un nome, una parola"></label>' +
      K.f
        .map(function (f) {
          return sel(f[0], f[1], uniq(all.map(function (x) {
            return x[f[0]];
          })));
        })
        .join("") +
      '<p class="lg-cat-n"><b>' + all.length + "</b> voci</p></div>" +
      '<div class="lg-cat-g"></div>';
    var g = q(".lg-cat-g", w),
      nb = q(".lg-cat-n b", w);
    function draw() {
      var v = (q('[data-f="q"]', w).value || "").toLowerCase().trim(),
        fs = {};
      qa("select[data-f]", w).forEach(function (s) {
        if (s.value) fs[s.getAttribute("data-f")] = s.value;
      });
      var list = all.filter(function (x) {
        for (var k in fs) if (String(x[k]) !== fs[k]) return false;
        return !v || (x.n + " " + (x.x || "")).toLowerCase().indexOf(v) >= 0;
      });
      nb.textContent = list.length;
      g.innerHTML = list.length
        ? list
            .map(function (x) {
              var c = K.card(x);
              return (
                '<article class="lg-card ' + (c.cls || "") + '" tabindex="0"><header><b>' + esc(c.h) + '</b><span class="lg-card-big">' + c.big + "</span></header>" +
                '<p class="lg-card-k">' + c.k.filter(Boolean).join(" &middot; ") + "</p>" +
                '<p class="lg-card-x">' + esc(c.x) + "</p>" +
                '<dl class="lg-dl is-mini">' + c.dl.map(function (r) {
                  return "<div><dt>" + r[0] + "</dt><dd>" + (r[0] === "Componenti" ? r[1] : esc(r[1])) + "</dd></div>";
                }).join("") + "</dl></article>"
              );
            })
            .join("")
        : '<p class="lg-empty">Niente da mostrare con questi filtri.</p>';
    }
    q('[data-f="q"]', w).addEventListener("input", draw);
    qa("select[data-f]", w).forEach(function (s) {
      s.addEventListener("change", draw);
    });
    g.addEventListener("click", function (e) {
      var c = e.target.closest(".lg-card");
      if (c) c.classList.toggle("is-open");
    });
    g.addEventListener("keydown", function (e) {
      var c = e.target.closest(".lg-card");
      if (c && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        c.classList.toggle("is-open");
      }
    });
    draw();
  };

  /* ---------- il banco: che cosa posso fare con quello che ho ---------- */
  W.banco = function (w) {
    var CO = D.comps || [],
      RE = D.recipes || [],
      SUB = D.subs || [],
      bag = store("wg-bisaccia") || {};
    w.className += " lg-bench";
    var cats = uniq(CO.map(function (c) {
      return c.cat;
    }));
    w.innerHTML =
      '<div class="lg-bn-bag"><header><b>La bisaccia</b><button type="button" class="lg-mini" data-do="clear">Svuota</button></header>' +
      cats
        .map(function (cat) {
          return (
            '<details class="lg-bn-cat"' + (cat === "Erba" ? " open" : "") + "><summary>" + esc(cat) + "</summary>" +
            CO.filter(function (c) {
              return c.cat === cat;
            })
              .map(function (c) {
                return '<div class="lg-bn-i" data-n="' + esc(c.n) + '"><span><b>' + esc(c.n) + "</b><small>" + (c.s !== "-" ? esc(c.s) : esc(c.r)) + '</small></span><button type="button" data-d="-1" aria-label="Togli">&minus;</button><output>0</output><button type="button" data-d="1" aria-label="Aggiungi">+</button></div>';
              })
              .join("") +
            "</details>"
          );
        })
        .join("") +
      '</div><div class="lg-bn-out"><div class="lg-bn-subs"></div><div class="lg-bn-res"></div></div>';
    function count(n) {
      return +bag[n] || 0;
    }
    function subs() {
      var s = {};
      SUB.forEach(function (x) {
        s[x] = 0;
      });
      CO.forEach(function (c) {
        if (c.s && c.s !== "-") s[c.s] += count(c.n);
      });
      return s;
    }
    function draw() {
      store("wg-bisaccia", bag);
      qa(".lg-bn-i", w).forEach(function (i) {
        var n = count(i.getAttribute("data-n"));
        q("output", i).textContent = n;
        i.classList.toggle("is-have", n > 0);
      });
      var S = subs();
      q(".lg-bn-subs", w).innerHTML =
        "<small>Sostanze in bisaccia</small><p>" +
        SUB.map(function (x) {
          return '<span class="lg-subst s-' + slug(x) + (S[x] ? " is-have" : "") + '"><b>' + S[x] + "</b>" + esc(x) + "</span>";
        }).join("") +
        "</p>";
      var ready = [],
        near = [];
      RE.forEach(function (r) {
        var miss = [],
          gap = 0;
        Object.keys(r.ing).forEach(function (k) {
          var need = r.ing[k],
            have = SUB.indexOf(k) >= 0 ? S[k] : count(k);
          if (have < need) {
            miss.push(need - have + " &times; " + esc(k));
            gap += need - have;
          }
        });
        if (!miss.length) ready.push(r);
        else if (gap <= 2) near.push([r, miss]);
      });
      q(".lg-bn-res", w).innerHTML =
        '<h5>Puoi preparare <b>' + ready.length + "</b></h5>" +
        (ready.length
          ? ready.map(function (r) {
              return '<div class="lg-bn-r is-ok"><b>' + esc(r.n) + "</b><small>" + esc(r.t) + " &middot; CD " + r.cd + " &middot; " + esc(r.tm) + "</small><p>" + esc(r.x) + "</p></div>";
            }).join("")
          : '<p class="lg-empty">Ancora niente. Aggiungi componenti alla bisaccia.</p>') +
        '<h5>Ti manca poco per <b>' + near.length + "</b></h5>" +
        near
          .slice(0, 12)
          .map(function (x) {
            return '<div class="lg-bn-r"><b>' + esc(x[0].n) + "</b><small>" + esc(x[0].t) + "</small><p>Manca: " + x[1].join(", ") + "</p></div>";
          })
          .join("");
    }
    w.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      if (b.getAttribute("data-do") === "clear") {
        bag = {};
        return draw();
      }
      var i = b.closest(".lg-bn-i");
      if (!i) return;
      var n = i.getAttribute("data-n");
      bag[n] = Math.max(0, Math.min(99, count(n) + +b.getAttribute("data-d")));
      if (!bag[n]) delete bag[n];
      draw();
    });
    draw();
  };

  /* ---------- il cambiavalute ---------- */
  var COINS = [
    ["corona", "Corona di Cintra", 1],
    ["oren", "Oren redano", 0.85],
    ["fiorino", "Fiorino nilfgaardiano", 1.25],
    ["ducato", "Ducato nanico", 2.5],
    ["soldo", "Soldo", 0.1],
    ["bezzo", "Bezzo di rame", 0.01],
  ];
  W.cambio = function (w) {
    w.className += " lg-fx";
    w.innerHTML =
      '<div class="lg-fx-in"><label class="lg-f"><small>Quanto</small><input type="number" min="0" step="1" value="100" data-f="v"></label>' +
      '<label class="lg-f"><small>Di che moneta</small><select data-f="c">' + COINS.map(function (c) {
        return '<option value="' + c[0] + '">' + c[1] + "</option>";
      }).join("") + "</select></label></div>" +
      '<div class="lg-fx-out"></div><p class="lg-fx-note">Cambi della Loggia Ostrade, questa luna. I cambiavalute del porto prendono un soldo ogni dieci corone.</p>';
    function draw() {
      var v = Math.max(0, +q('[data-f="v"]', w).value || 0),
        c = q('[data-f="c"]', w).value,
        base = v * COINS.filter(function (x) {
          return x[0] === c;
        })[0][2];
      q(".lg-fx-out", w).innerHTML = COINS.map(function (x) {
        var n = base / x[2];
        return '<div class="' + (x[0] === c ? "is-on" : "") + '"><b>' + (n >= 100 ? Math.round(n) : Math.round(n * 100) / 100).toLocaleString("it-IT") + "</b><small>" + x[1] + "</small></div>";
      }).join("");
    }
    qa("[data-f]", w).forEach(function (x) {
      x.addEventListener("input", draw);
      x.addEventListener("change", draw);
    });
    draw();
  };

  /* ---------- il bestiario: un quaderno da sfogliare ---------- */
  W.bestiario = function (w) {
    var BE = D.beasts || [],
      fams = uniq(BE.map(function (b) {
        return b.fam;
      })),
      i = 0;
    w.className += " lg-book";
    w.innerHTML =
      '<nav class="lg-bk-tabs">' + fams.map(function (f) {
        return '<button type="button" data-fam="' + esc(f) + '">' + esc(f) + "</button>";
      }).join("") + "</nav>" +
      '<div class="lg-bk-spread"></div>' +
      '<div class="lg-bk-nav"><button type="button" class="lg-mini" data-d="-1">&larr; pagina prima</button><span class="lg-bk-pg"></span><button type="button" class="lg-mini" data-d="1">pagina dopo &rarr;</button></div>';
    var sp = q(".lg-bk-spread", w),
      pg = q(".lg-bk-pg", w);
    function th(t) {
      return { Bassa: 1, Media: 2, Alta: 3, Mortale: 4 }[t] || 0;
    }
    function draw(dir) {
      var b = BE[i];
      sp.className = "lg-bk-spread" + (dir && !RM ? (dir > 0 ? " is-fwd" : " is-back") : "");
      var n = th(b.th);
      sp.innerHTML =
        '<div class="lg-bk-l"><p class="lg-bk-fam">' + esc(b.fam) + '</p><span class="lg-bk-init" aria-hidden="true">' + esc(b.n.charAt(0)) + "</span>" +
        '<p class="lg-bk-th"><small>Minaccia</small><span>' + [1, 2, 3, 4].map(function (k) {
          return '<i class="' + (k <= n ? "is-on" : "") + '"></i>';
        }).join("") + "</span><b>" + esc(b.th) + "</b></p>" +
        '<p class="lg-bk-note">' + esc(b.note) + "</p></div>" +
        '<div class="lg-bk-r"><h4>' + esc(b.n) + "</h4><p>" + esc(b.x) + "</p>" +
        '<dl class="lg-dl"><div><dt>Dove</dt><dd>' + esc(b.w) + "</dd></div><div><dt>Punti deboli</dt><dd>" + esc(b.weak) + "</dd></div><div><dt>Se ne ricava</dt><dd>" + esc(b.loot) + "</dd></div></dl></div>";
      pg.textContent = i + 1 + " / " + BE.length;
      qa(".lg-bk-tabs button", w).forEach(function (t) {
        t.classList.toggle("is-on", t.getAttribute("data-fam") === b.fam);
      });
    }
    w.addEventListener("click", function (e) {
      var t = e.target.closest("button");
      if (!t) return;
      if (t.hasAttribute("data-fam")) {
        var f = t.getAttribute("data-fam");
        for (var k = 0; k < BE.length; k++)
          if (BE[k].fam === f) {
            var dir = k > i ? 1 : -1;
            i = k;
            return draw(dir);
          }
      }
      if (t.hasAttribute("data-d")) {
        var dd = +t.getAttribute("data-d");
        i = (i + dd + BE.length) % BE.length;
        draw(dd);
      }
    });
    draw(0);
  };

  /* ---------- il glossario: cerca tra le voci del capitolo ---------- */
  W.glossario = function (w) {
    var root = w.closest(".lg-tomo") || d,
      terms = qa(".lg-term", root).map(function (t) {
        return { b: (q("b", t) || {}).textContent || "", p: (q("p", t) || {}).innerHTML || "" };
      });
    w.className += " lg-gloss";
    w.innerHTML = '<label class="lg-f is-wide"><small>Cerca una parola</small><input type="search" placeholder="per esempio: Voce, Caed, Patente"></label><div class="lg-gl-out"></div>';
    var out = q(".lg-gl-out", w);
    q("input", w).addEventListener("input", function (e) {
      var v = e.target.value.toLowerCase().trim();
      if (!v) return (out.innerHTML = "");
      var hit = terms.filter(function (t) {
        return (t.b + " " + t.p).toLowerCase().indexOf(v) >= 0;
      });
      out.innerHTML = hit.length
        ? hit.slice(0, 12).map(function (t) {
            return '<div class="lg-term"><b>' + esc(t.b) + "</b><p>" + t.p + "</p></div>";
          }).join("")
        : '<p class="lg-empty">Nessuna parola trovata.</p>';
    });
  };

  /* ---------- il costruttore del personaggio ---------- */
  W.costruttore = function (w) {
    var P = D.profs || {},
      RA = D.races || {},
      SK = D.skills || {},
      st = store("wg-costruttore") || {};
    st.s = st.s || { INT: 6, RIF: 6, DES: 6, FIS: 6, VEL: 6, EMP: 6, MAN: 6, VOL: 6, FOR: 6 };
    st.r = st.r || "umano";
    st.p = st.p || "armigero";
    st.lv = st.lv || 70;
    st.k = st.k || {};
    st.x = st.x || {};
    var allSk = [];
    Object.keys(SK).forEach(function (k) {
      SK[k].forEach(function (s) {
        allSk.push(s);
      });
    });
    allSk.sort();
    w.className += " lg-build";
    w.innerHTML =
      '<div class="lg-bd-top">' +
      '<label class="lg-f"><small>Nome</small><input type="text" maxlength="60" data-b="nome" placeholder="Nome e cognome"></label>' +
      '<label class="lg-f"><small>Razza</small><select data-b="r">' + Object.keys(RA).map(function (k) {
        return '<option value="' + k + '">' + RA[k][0] + "</option>";
      }).join("") + "</select></label>" +
      '<label class="lg-f"><small>Professione</small><select data-b="p">' + Object.keys(P).map(function (k) {
        return '<option value="' + k + '">' + esc(vill(k).name) + "</option>";
      }).join("") + "</select></label>" +
      '<label class="lg-f"><small>Livello</small><select data-b="lv"><option value="60">Gente comune (60)</option><option value="70">Esperto (70)</option><option value="75">Eccezionale (75)</option></select></label></div>' +
      '<div class="lg-bd-g"><section class="lg-bd-st"><header><b>Statistiche</b><span class="lg-bd-left"></span></header><div class="lg-bd-sg"></div><div class="lg-bd-der"></div></section>' +
      '<section class="lg-bd-sk"><header><b>Abilit&agrave; di professione</b><span class="lg-bd-pool"></span></header><p class="lg-bd-ex"></p><div class="lg-bd-pl"></div>' +
      '<header><b>Abilit&agrave; libere</b><span class="lg-bd-free"></span></header><div class="lg-bd-fx"></div>' +
      '<label class="lg-f is-wide"><small>Aggiungi un&rsquo;abilit&agrave; libera</small><select data-b="add"><option value="">scegli&hellip;</option>' + allSk.map(function (s) {
        return '<option value="' + esc(s) + '">' + esc(s) + "</option>";
      }).join("") + "</select></label></section></div>" +
      '<div class="lg-bd-out"><header><b>La scheda pronta</b><button type="button" class="lg-btn is-main" data-do="copy">Copia la scheda</button></header><textarea readonly rows="12"></textarea><p class="lg-fx-note">Incollala in una nuova discussione in Schede in revisione, poi completa aspetto, carattere, storia e legami. Il costruttore ricorda le tue scelte su questo dispositivo.</p></div>';
    var STK = STATS.map(function (s) {
      return s[0];
    });
    function profSk() {
      return P[st.p][2].filter(function (s) {
        return !/a scelta/.test(s);
      });
    }
    function spent() {
      return STK.reduce(function (a, k) {
        return a + st.s[k];
      }, 0);
    }
    function der() {
      var b = Math.floor((st.s.FIS + st.s.VOL) / 2),
        run = st.s.VEL * 3;
      return [["PS", b * 5], ["RES", b * 5], ["REC", b], ["GRI", b], ["Corsa", run + " m"], ["Balzo", Math.floor(run / 5) + " m"], ["Ingombro", st.s.FIS * 10 + " kg"], ["Vigore", P[st.p][1]]];
    }
    function txt() {
      var nm = (q('[data-b="nome"]', w).value || "").trim(),
        ps = profSk()
          .map(function (s) {
            return s + " " + (+st.k[s] || 0);
          })
          .filter(function (s) {
            return !/ 0$/.test(s);
          }),
        fx = Object.keys(st.x).map(function (s) {
          return s + " " + st.x[s];
        });
      return [
        "Nome: " + nm,
        "Ritratto: https://",
        "Volto:",
        "Soprannome:",
        "Età:",
        "Razza: " + RA[st.r][0],
        "Professione: " + vill(st.p).name,
        "Patria:",
        "Famiglia:",
        "Rango:",
        "Scuola:" + (st.r === "witcher" ? " Scuola del Leone" : st.p === "mago" ? " Torre Lilla" : ""),
        "Fede:",
        "Livello: " + { 60: "Gente comune (60 punti)", 70: "Esperto (70 punti)", 75: "Eccezionale (75 punti)" }[st.lv],
        "Statistiche: " + STK.map(function (k) {
          return k + " " + st.s[k];
        }).join(", "),
        "Abilità esclusiva: " + P[st.p][0][0] + " " + (+st.k.__ex || 0),
        "Abilità: " + ps.concat(fx).join(", "),
        "Magia:" + (P[st.p][5] ? " (" + P[st.p][5] + ")" : ""),
        "Armi:",
        "Equipaggiamento:",
        "Paura:",
        "Ciò che vuole:",
        "Citazione:",
        "Moodboard: https:// https:// https://",
        "PE: 0",
        "Interpretato da:",
        "",
        "[b]Aspetto[/b]",
        "",
        "[b]Carattere[/b]",
        "",
        "[b]Storia[/b]",
        "",
        "[b]Segreti[/b]",
        "",
        "[b]Legami[/b]",
        "- Nome: chi è per il tuo personaggio.",
      ].join("\n");
    }
    function draw() {
      store("wg-costruttore", st);
      q('[data-b="r"]', w).value = st.r;
      q('[data-b="p"]', w).value = st.p;
      q('[data-b="lv"]', w).value = String(st.lv);
      var left = st.lv - spent();
      q(".lg-bd-left", w).innerHTML = "<b>" + left + "</b> punti da spendere";
      q(".lg-bd-left", w).classList.toggle("is-ko", left < 0);
      q(".lg-bd-sg", w).innerHTML = STATS.map(function (s) {
        return '<div class="lg-bd-s" data-k="' + s[0] + '"><span><b>' + s[0] + "</b><small>" + s[1] + '</small></span><button type="button" data-d="-1" aria-label="Meno ' + s[0] + '">&minus;</button><output>' + st.s[s[0]] + '</output><button type="button" data-d="1" aria-label="Più ' + s[0] + '">+</button></div>';
      }).join("");
      q(".lg-bd-der", w).innerHTML = der()
        .map(function (x) {
          return "<span><small>" + x[0] + "</small><b>" + x[1] + "</b></span>";
        })
        .join("");
      var pool = 44 - profSk().reduce(function (a, s) {
        return a + (+st.k[s] || 0);
      }, 0) - (+st.k.__ex || 0);
      q(".lg-bd-pool", w).innerHTML = "<b>" + pool + "</b> di 44 punti";
      q(".lg-bd-pool", w).classList.toggle("is-ko", pool < 0);
      var ex = P[st.p][0];
      q(".lg-bd-ex", w).innerHTML = "";
      q(".lg-bd-pl", w).innerHTML =
        '<div class="lg-bd-k is-ex" data-s="__ex"><span><b>' + esc(ex[0]) + "</b><small>esclusiva &middot; " + ex[1] + '</small></span><button type="button" data-d="-1">&minus;</button><output>' + (+st.k.__ex || 0) + '</output><button type="button" data-d="1">+</button></div>' +
        profSk()
          .map(function (s) {
            return '<div class="lg-bd-k" data-s="' + esc(s) + '"><span><b>' + esc(s) + '</b></span><button type="button" data-d="-1">&minus;</button><output>' + (+st.k[s] || 0) + '</output><button type="button" data-d="1">+</button></div>';
          })
          .join("") +
        (/a scelta/.test(P[st.p][2].join()) ? '<p class="lg-fx-note">L&rsquo;armigero sceglie anche cinque abilit&agrave; di combattimento: aggiungile tra le libere, pagandole con questi punti.</p>' : "");
      var free = st.s.INT + st.s.RIF - Object.keys(st.x).reduce(function (a, s) {
        return a + st.x[s];
      }, 0);
      q(".lg-bd-free", w).innerHTML = "<b>" + free + "</b> di " + (st.s.INT + st.s.RIF) + " (INT + RIF)";
      q(".lg-bd-free", w).classList.toggle("is-ko", free < 0);
      q(".lg-bd-fx", w).innerHTML = Object.keys(st.x)
        .map(function (s) {
          return '<div class="lg-bd-k is-x" data-x="' + esc(s) + '"><span><b>' + esc(s) + '</b></span><button type="button" data-d="-1">&minus;</button><output>' + st.x[s] + '</output><button type="button" data-d="1">+</button></div>';
        })
        .join("");
      q("textarea", w).value = txt();
    }
    w.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      if (b.getAttribute("data-do") === "copy") {
        var ta = q("textarea", w);
        ta.select();
        (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).then(
          function () {
            b.textContent = "Copiata";
            setTimeout(function () {
              b.textContent = "Copia la scheda";
            }, 1800);
          },
          function () {
            try {
              d.execCommand("copy");
              b.textContent = "Copiata";
            } catch (x) {}
          },
        );
        return;
      }
      var dd = +b.getAttribute("data-d");
      if (!dd) return;
      var s = b.closest(".lg-bd-s"),
        k = b.closest(".lg-bd-k");
      if (s) {
        var key = s.getAttribute("data-k");
        st.s[key] = Math.max(2, Math.min(10, st.s[key] + dd));
      } else if (k && k.hasAttribute("data-x")) {
        var xs = k.getAttribute("data-x");
        st.x[xs] = Math.min(6, st.x[xs] + dd);
        if (st.x[xs] <= 0) delete st.x[xs];
      } else if (k) {
        var ks = k.getAttribute("data-s");
        st.k[ks] = Math.max(0, Math.min(6, (+st.k[ks] || 0) + dd));
      }
      draw();
    });
    w.addEventListener("change", function (e) {
      var t = e.target,
        b = t.getAttribute("data-b");
      if (b === "r") {
        st.r = t.value;
        if (st.r === "witcher") st.p = "witcher";
      } else if (b === "p") {
        st.p = t.value;
        st.k = {};
      } else if (b === "lv") st.lv = +t.value;
      else if (b === "add" && t.value) {
        if (!st.x[t.value]) st.x[t.value] = 1;
        t.value = "";
      }
      draw();
    });
    q('[data-b="nome"]', w).addEventListener("input", function () {
      q("textarea", w).value = txt();
    });
    draw();
  };


  /* =====================================================================
     4. IL SAPORE DEL CONTINENTE: medaglione, Segni, graffi, nebbia, luci
     ===================================================================== */
  var MID = 0;
  /* il medaglione della Scuola del Leone: argento, la testa di leone in rilievo, l'anello per la catena */
  function medal(size) {
    var id = "lgm" + MID++;
    return (
      '<svg class="lg-medal-svg" viewBox="0 0 100 118" width="' + size + '" height="' + Math.round(size * 1.18) + '" aria-hidden="true">' +
      '<defs><radialGradient id="' + id + 'a" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#f6f7fa"/><stop offset=".45" stop-color="#c3c6cf"/><stop offset=".8" stop-color="#7d818d"/><stop offset="1" stop-color="#b5b8c2"/></radialGradient>' +
      '<radialGradient id="' + id + 'b" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#9da1ac"/><stop offset="1" stop-color="#5d616c"/></radialGradient></defs>' +
      '<circle cx="50" cy="9" r="6.5" fill="none" stroke="url(#' + id + 'a)" stroke-width="3"/>' +
      '<circle cx="50" cy="64" r="44" fill="url(#' + id + 'a)"/>' +
      '<circle cx="50" cy="64" r="38" fill="url(#' + id + 'b)"/>' +
      '<circle cx="50" cy="64" r="38" fill="none" stroke="#eef0f4" stroke-opacity=".5" stroke-width="1"/>' +
      '<circle cx="50" cy="64" r="41" fill="none" stroke="#3f424b" stroke-opacity=".55" stroke-width="1.4" stroke-dasharray="1.2 3.2"/>' +
      '<g transform="translate(17 33) scale(1.08)">' +
      '<path fill="#e9ebf0" d="M30 10L18 14L8 22L6 28L18 30L16 35L20 31L22 36L10 40L16 46L26 45L24 52L32 50L34 58L42 53L46 60L48 50L56 52L50 43L60 40L51 33L61 26L50 22L57 13L46 15L47 5L38 9L34 0Z"/>' +
      '<path fill="#3f424b" d="M7.5 29L19 31L21 35L11 39Z"/>' +
      '<path fill="#f6f7fa" d="M9 29.4L11 33L12.6 29.7ZM12.5 38.5L13.6 35.2L15.6 37.6Z"/>' +
      '<circle cx="22" cy="19" r="1.7" fill="#3f424b"/>' +
      '<path d="M17 16.5Q22 14 27 16.5M28 24Q32 30 30 38M36 14Q40 22 40 30M42 34Q46 40 44 46" fill="none" stroke="#6a6e79" stroke-width="1.1" stroke-linecap="round"/></g>' +
      '<circle cx="50" cy="64" r="44" fill="none" stroke="#4a4d57" stroke-opacity=".6" stroke-width="1.2"/></svg>'
    );
  }
  window.WZ_MEDAL = medal;
  /* i cinque Segni, disegnati a modo nostro */
  var SIGNS = {
    aard: "M4 6h16L12 20zM8 10h8",
    igni: "M12 3l9 16H3zM12 9v6",
    yrden: "M12 3a9 9 0 1 0 0.01 0zM12 6l6 10H6z",
    quen: "M12 3l8 5v8l-8 5-8-5V8zM12 8v8",
    axii: "M12 4l8 14H4zM6 12h12",
  };
  var SIGN_K = ["aard", "igni", "yrden", "quen", "axii"];
  function sign(k, cls) {
    return '<svg class="lg-sign ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + SIGNS[k] + '"/></svg>';
  }
  window.WZ_SIGN = sign;
  /* i graffi: tre artigli, dietro i titoli */
  var CLAW =
    '<svg class="lg-claw" viewBox="0 0 420 300" aria-hidden="true" preserveAspectRatio="none">' +
    '<path d="M34 284Q196 168 398 14Q180 150 34 284Z"/>' +
    '<path d="M84 298Q238 196 414 58Q222 176 84 298Z"/>' +
    '<path d="M4 236Q150 128 336 4Q132 106 4 236Z"/></svg>';
  function brand() {
    var b = q(".wg-topbar .al-brand");
    if (!b || q(".lg-brand-medal", b)) return;
    var m = d.createElement("span");
    m.className = "lg-brand-medal";
    m.innerHTML = medal(26);
    b.insertBefore(m, b.firstChild);
  }
  function heroFx() {
    var h = q(".lg-hero") || q(".lg-p-pic");
    if (!h || h.getAttribute("data-fx")) return;
    h.setAttribute("data-fx", "1");
    var t = q(".lg-hero-t", h);
    if (t) t.insertAdjacentHTML("afterbegin", CLAW);
    else h.insertAdjacentHTML("afterbegin", CLAW);
    h.insertAdjacentHTML(
      "beforeend",
      '<div class="lg-mist is-1" aria-hidden="true"></div><div class="lg-mist is-2" aria-hidden="true"></div><canvas class="lg-motes" aria-hidden="true"></canvas>' +
        '<button type="button" class="lg-hero-medal" aria-label="Il medaglione della Scuola del Leone"><span class="lg-hm-in">' + medal(104) + '</span><span class="lg-hm-tip">Il medaglione vibra: c&rsquo;&egrave; magia nei paraggi</span></button>',
    );
    qa(".lg-subs a", h).forEach(function (a, i) {
      var sm = q("small", a);
      if (sm) sm.insertAdjacentHTML("afterend", sign(SIGN_K[i % 5]));
    });
    var md = q(".lg-hero-medal", h);
    function hum() {
      if (RM || !md) return;
      md.classList.remove("is-hum");
      void md.offsetWidth;
      md.classList.add("is-hum");
    }
    md.addEventListener("click", hum);
    if (!RM)
      (function loop() {
        setTimeout(function () {
          hum();
          loop();
        }, 14000 + Math.random() * 16000);
      })();
    motes(q(".lg-motes", h), h);
  }
  /* le luci della Valle: puntini d'argento e di brace che salgono piano, dentro il quadro */
  function motes(cv, host) {
    if (!cv || RM || !cv.getContext) return;
    var c = cv.getContext("2d"),
      P = [],
      on = true,
      W = 0,
      Hh = 0;
    function size() {
      W = cv.width = cv.clientWidth || host.clientWidth;
      Hh = cv.height = cv.clientHeight || host.clientHeight;
    }
    size();
    window.addEventListener("resize", size);
    for (var i = 0; i < 34; i++)
      P.push({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.8, s: 0.00012 + Math.random() * 0.00035, w: Math.random() * 6.28, l: Math.random() < 0.35 });
    if ("IntersectionObserver" in window)
      new IntersectionObserver(function (es) {
        on = es[0].isIntersecting;
        if (on) requestAnimationFrame(tick);
      }).observe(host);
    function tick() {
      if (!on) return;
      c.clearRect(0, 0, W, Hh);
      P.forEach(function (p) {
        p.y -= p.s;
        p.w += 0.01;
        if (p.y < -0.02) {
          p.y = 1.02;
          p.x = Math.random();
        }
        var x = (p.x + Math.sin(p.w) * 0.01) * W,
          y = p.y * Hh,
          a = Math.min(1, (1 - p.y) * 1.4) * (0.35 + 0.35 * Math.sin(p.w * 3));
        c.beginPath();
        c.fillStyle = p.l ? "rgba(236,176,120," + (a * 0.85).toFixed(3) + ")" : "rgba(233,235,240," + (a * 0.7).toFixed(3) + ")";
        c.shadowColor = p.l ? "rgba(214,120,70,.9)" : "rgba(255,255,255,.6)";
        c.shadowBlur = 8;
        c.arc(x, y, p.r, 0, 6.29);
        c.fill();
      });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  /* le categorie: un Segno accanto al numero dell'atto */
  function catSigns() {
    qa(".board>li.skin_tbl .mback_center").forEach(function (m, i) {
      if (q(".lg-cat-sign", m)) return;
      var s = d.createElement("span");
      s.className = "lg-cat-sign";
      s.innerHTML = sign(SIGN_K[i % 5]) + "<b>Atto " + esc(m.getAttribute("data-k") || ROMAN[i + 1] || "") + "</b>";
      m.insertBefore(s, m.firstChild);
    });
  }
  /* le scene della homepage: un Segno davanti a ogni titoletto */
  function kickers() {
    qa(".lg-home .lg-kk").forEach(function (k, i) {
      if (k.getAttribute("data-sg")) return;
      k.setAttribute("data-sg", "1");
      k.insertAdjacentHTML("afterbegin", sign(SIGN_K[i % 5]));
    });
  }
  /* la creatura della luna: cambia ogni giorno, presa dal bestiario */
  function beast() {
    var box = q("[data-wz-beast]");
    if (!box || box.getAttribute("data-on") || !(D.beasts || []).length) return;
    box.setAttribute("data-on", "1");
    var dt = new Date(),
      n = Math.floor((Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()) / 86400000) % D.beasts.length),
      b = D.beasts[n],
      th = { Bassa: 1, Media: 2, Alta: 3, Mortale: 4 }[b.th] || 0;
    box.innerHTML =
      '<p class="lg-kk">La creatura del giorno</p><div class="lg-bs-card"><span class="lg-bs-init" aria-hidden="true">' + esc(b.n.charAt(0)) + "</span>" +
      '<div><p class="lg-bs-fam">' + esc(b.fam) + "</p><h4>" + esc(b.n) + '</h4><p class="lg-bs-th">' + [1, 2, 3, 4].map(function (k) {
        return '<i class="' + (k <= th ? "is-on" : "") + '"></i>';
      }).join("") + "<small>minaccia " + esc(b.th.toLowerCase()) + "</small></p></div></div>" +
      "<p>" + esc(b.x) + "</p>" +
      '<dl class="lg-dl is-mini"><div><dt>Dove</dt><dd>' + esc(b.w) + "</dd></div><div><dt>Punti deboli</dt><dd>" + esc(b.weak) + "</dd></div></dl>" +
      '<p class="lg-bs-note">' + esc(b.note) + "</p>" +
      '<a class="lg-more" href="' + chapterHref("bestiario", "il-quaderno") + '">Il quaderno dei Leoni &rarr;</a>';
  }

  /* =====================================================================
     5. IL PORTALE: icone incise, stemmi delle sezioni, la homepage come il pannello di un gioco
     ===================================================================== */
  var ICO = {
    book: "M3 5.5c3-1 6-1 9 1 3-2 6-2 9-1v13c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6.5v13",
    calendar: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h2M12 14h2M16 14h2M8 17h2M12 17h2",
    swords: "M4 4l10.5 10.5M12 17l5-5M15.5 15.5L19 19M20 4L9.5 14.5M7 12l5 5M8.5 15.5L5 19",
    quill: "M19 3C11 4 7 10 6 18l-1 3M19 3c-1 6-5 10-11 12M9 11h4",
    link: "M9.5 14.5l5-5M8 11l-2.5 2.5a3.5 3.5 0 0 0 5 5L13 16M16 13l2.5-2.5a3.5 3.5 0 0 0-5-5L11 8",
    portrait: "M5 4h14v16H5zM12 7.5a2.5 2.5 0 1 0 .01 0M8 17c.8-2.4 2.2-3.5 4-3.5s3.2 1.1 4 3.5",
    crown: "M4 18h16M4 18L3 8l5 4 4-7 4 7 5-4-1 10M12 14h.01",
    houses: "M3 20h18M4 20v-8l4-3 4 3v8M12 20V9l4-4 4 4v11M7 20v-3h2v3M15 12h2",
    tower: "M8 21V9h8v12M7 9h10M8 9V6h2v1.5h1.5V6h1v1.5H14V6h2v3M11 21v-4a1 1 0 0 1 2 0v4M12 1.8v2.4M10.8 3h2.4",
    shield: "M12 3l7 2.6v5.2c0 4.7-3 8-7 10.2-4-2.2-7-5.5-7-10.2V5.6zM12 7v10M9.5 9.5h5",
    berries: "M12 3v3M12 6c-2 0-3-1-4-2M9 9.5a2 2 0 1 0 .01 0M15 9.5a2 2 0 1 0 .01 0M12 13a2 2 0 1 0 .01 0M9 16.5a2 2 0 1 0 .01 0M15 16.5a2 2 0 1 0 .01 0",
    gate: "M4 21V9l2-2 2 2v12M16 21V9l2-2 2 2v12M8 11h8v10M10 21v-4a2 2 0 0 1 4 0v4M8 14h8",
    fleur: "M12 3c-2 2-2 5 0 8 2-3 2-6 0-8zM12 11c-1.5-3-5-3-6-1s1 4 3 3M12 11c1.5-3 5-3 6-1s-1 4-3 3M8 14h8M12 14v7M10 18h4",
    mountain: "M3 19l6-10 3 4 3-5 6 11zM7.5 11.5l1.5 1 1.2-1.3M15 8l1.3 2 1.2-.8",
    river: "M3 14l4-6 3 4 4-7 7 9M3 19c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0",
    ship: "M4 16h16l-2 4H6zM12 3v13M12 5l6 8h-6M12 7l-5 6h5",
    coins: "M4 7c0-1.1 2.2-2 5-2s5 .9 5 2-2.2 2-5 2-5-.9-5-2zM4 7v4c0 1.1 2.2 2 5 2s5-.9 5-2V7M10 14c0-1.1 2.2-2 5-2s5 .9 5 2-2.2 2-5 2-5-.9-5-2zM10 14v4c0 1.1 2.2 2 5 2s5-.9 5-2v-4",
    hammer: "M13 4l7 7-2 2-7-7zM12 7l-8 8 2 2 8-8M3 21h8",
    tree: "M12 21v-7M12 15l-3-3M12 17l3-3M12 3c-4 0-7 3-7 6.5S8 15 12 15s7-2 7-5.5S16 3 12 3z",
    sun: "M12 8a4 4 0 1 0 .01 0M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1",
    flag: "M5 21V4M5 4h12l-2.5 4L17 12H5",
    signpost: "M12 3v18M12 5h7l2 2-2 2h-7M12 11H5l-2 2 2 2h7M9 21h6",
    compass: "M12 3a9 9 0 1 0 .01 0M15.5 8.5l-2 5-5 2 2-5zM12 3v2M12 19v2M3 12h2M19 12h2",
    tankard: "M5 8h10v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM15 11h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2M5 8c0-2 1.5-3 3-3 .8-1 2.2-1.2 3-.5 1-.7 3-.3 3.5 1.2 1 .3 1 1.3.5 2.3M8.5 12v5M11.5 12v5",
    dice: "M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10M12 6.6h.01M7.6 13.4h.01M9.4 16.6h.01M16.4 13.4h.01M14.6 16.6h.01",
    candle: "M9 10h6v11H9zM12 10V8M12 8c-1.5-1.5-1-3.5 0-5 1 1.5 1.5 3.5 0 5zM7 21h10",
    notice: "M5 5h14v15H5zM12 2.5v4M8.5 10h7M8.5 13h7M8.5 16h4",
    scales: "M12 4v16M8 20h8M5 7h14M5 7l-3 6c0 1.7 1.3 3 3 3s3-1.3 3-3zM19 7l-3 6c0 1.7 1.3 3 3 3s3-1.3 3-3z",
    star: "M12 3l2.2 6.3H21l-5.4 3.9 2.1 6.3L12 15.6l-5.7 3.9 2.1-6.3L3 9.3h6.8z",
    flask: "M10 3h4M10 3v5L5 18a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3L14 8V3M7.5 14h9",
    claws: "M6 4c2 5 2 11 0 16M11.5 3c2 6 2 12 0 18M17 4c2 5 2 11 0 16",
    contract: "M6 3h10l3 3v15H6zM16 3v3h3M9 9h7M9 12h7M14 15.5a1.8 1.8 0 1 0 .01 0M13 17.2l-.8 2.8 1.8-1 1.8 1-.8-2.8",
    mail: "M3 6h18v12H3zM3 6l9 7 9-7",
    users: "M9 8a3 3 0 1 0 .01 0M3.5 19c.8-3.2 2.8-5 5.5-5s4.7 1.8 5.5 5M16 5.5a2.5 2.5 0 1 1 0 5M17.5 13.5c2 .4 3.2 2 3.7 4.5",
    witcher: "M12 3a9 9 0 1 0 .01 0M12 6.5v11M9.2 9h5.6M12 17.5l-1.2-1.5h2.4z",
    search: "M10.5 4a6.5 6.5 0 1 0 .01 0M15.5 15.5L20 20",
    mask: "M4 6c3 1.5 13 1.5 16 0 0 7-3 12-8 12S4 13 4 6zM8 10.5c1-.8 2-.8 3 0M13 10.5c1-.8 2-.8 3 0M10 14.5c1.2.8 2.8.8 4 0",
    eye: "M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12zM12 9.2a2.8 2.8 0 1 0 .01 0",
    sunrise: "M3 19h18M6.5 19a5.5 5.5 0 0 1 11 0M12 3v6M9.5 5.5L12 3l2.5 2.5M4.5 12.5l1.6 1M19.5 12.5l-1.6 1",
    sunset: "M3 19h18M6.5 19a5.5 5.5 0 0 1 11 0M12 3v6M9.5 6.5L12 9l2.5-2.5M4.5 12.5l1.6 1M19.5 12.5l-1.6 1",
    cloud: "M7 18h10a4 4 0 0 0 .4-7.98A6 6 0 0 0 6.2 11 3.5 3.5 0 0 0 7 18z",
    moon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z",
    drop: "M12 3c3 4.5 5 7.3 5 10a5 5 0 0 1-10 0c0-2.7 2-5.5 5-10z",
    tracks: "M6.5 3.5c1.4 0 1.9 1.8 1.5 3.4S5.9 8.6 5.5 7 5.1 3.5 6.5 3.5zM4 9.5l1.5.6M7.8 9.4l1.2-.9M15.5 11.5c1.4 0 1.9 1.8 1.5 3.4s-2.1 1.7-2.5.1-.4-3.5 1-3.5zM13 17.5l1.5.6M16.8 17.4l1.2-.9",
    skull: "M12 3a7 7 0 0 0-7 7c0 2.6 1.3 4.3 3 5.3V19h8v-3.7c1.7-1 3-2.7 3-5.3a7 7 0 0 0-7-7zM9.5 10.5h.01M14.5 10.5h.01M10.5 19v-2M13.5 19v-2",
  };
  function ico(k, cls) {
    return '<svg class="lg-ico ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (ICO[k] || ICO.shield) + '"/></svg>';
  }
  window.WZ_ICO = ico;
  /* lo stemma di ogni sezione: per numero, poi per nome */
  var EMB = {
    65102892: "notice", 65102893: "quill", 65102894: "link", 65102896: "book", 65123466: "portrait",
    65123541: "crown", 65123542: "houses", 65123543: "tower", 65123544: "shield", 65123545: "berries",
    65123467: "gate", 65123468: "fleur", 65123469: "mountain", 65123470: "river", 65123471: "ship", 65123472: "coins",
    65123473: "hammer", 65123474: "tree", 65123475: "sun", 65123476: "flag", 65123477: "signpost", 65123478: "compass",
    65123479: "tankard", 65123480: "dice", 65123481: "candle", 65123482: "portrait", 65123483: "quill", 65123484: "mask", 65123485: "link",
  };
  var EMB_RX = [
    [/tomo|regol|manual/i, "book"], [/sched|registro/i, "portrait"], [/volt/i, "mask"], [/richiest|legam|allean/i, "link"],
    [/presenta/i, "quill"], [/bachec|avvis/i, "notice"], [/locanda|chiacch/i, "tankard"], [/gioc|contest/i, "dice"], [/conclus|archiv/i, "candle"],
    [/corte|rocca|regn/i, "crown"], [/torre|magi/i, "tower"], [/leon|witcher|scuola/i, "shield"], [/mare|isol|port/i, "ship"],
  ];
  function embKey(li) {
    var a = q('a[href*="?f="]', li),
      m = a && (a.getAttribute("href") || "").match(/[?&]f=(\d+)/);
    if (m && EMB[m[1]]) return EMB[m[1]];
    var t = a ? a.textContent : "";
    for (var i = 0; i < EMB_RX.length; i++) if (EMB_RX[i][0].test(t)) return EMB_RX[i][1];
    return "shield";
  }
  function emblems() {
    qa(".big_list>li.wg-card").forEach(function (li) {
      if (q(".lg-emb", li) || li.classList.contains("lg-atlas")) return;
      li.classList.add("lg-row");
      li.insertAdjacentHTML("afterbegin", '<span class="lg-emb" aria-hidden="true">' + ico(embKey(li)) + "</span>");
    });
  }
  function pad3(n) {
    return ("00" + n).slice(-3);
  }
  function cast2() {
    return window.OLF_PG && window.OLF_PG.all
      ? window.OLF_PG.all()
          .then(function (l) {
            return (l || []).filter(function (c) {
              return c && c.nome;
            });
          })
          .catch(function () {
            return [];
          })
      : Promise.resolve([]);
  }
  /* chi vive a Cintra, in numeri */
  function counts(list) {
    var box = q("[data-wz-count]");
    if (!box) return;
    var rows = [
      ["wit", "Witcher", "witcher"],
      ["mag", "Maghi e maghe", "star"],
      ["nob", "Le Sette Case", "crown"],
      ["ant", "Elfi e nani", "tree"],
      ["com", "Gente comune", "houses"],
    ];
    var n = { wit: 0, mag: 0, nob: 0, ant: 0, com: 0 },
      HO = (window.WZ_DATA || {}).houses || [];
    list.forEach(function (c) {
      var s = window.excSide ? window.excSide(c) : null,
        k = s && s.k,
        v = window.NR && window.NR.villageOf ? window.NR.villageOf(c) || {} : {},
        mage = /mag/i.test((v.k || "") + " " + (c.villaggio || "")),
        noble = HO.some(function (h) {
          return String(c.casata || "").toLowerCase().indexOf(h.n.toLowerCase()) >= 0;
        });
      if (k === "wit") n.wit++;
      if (mage) n.mag++;
      if (noble) n.nob++;
      if (k === "elf" || k === "nan") n.ant++;
      if (k !== "wit" && !mage && !noble) n.com++;
    });
    box.innerHTML = rows
      .map(function (r) {
        return '<li data-k="' + r[0] + '">' + ico(r[2]) + "<span>" + r[1] + "</span><b>" + pad3(n[r[0]]) + "</b></li>";
      })
      .join("");
    qa("[data-wz-pg]").forEach(function (t) {
      t.textContent = list.length;
    });
  }
  /* gli ultimi arrivati: le schede piu' recenti */
  function arrivals(list) {
    var box = q("[data-wz-new]");
    if (!box) return;
    var l = list.slice().sort(function (a, b) {
      return (+b.t || 0) - (+a.t || 0);
    }).slice(0, 5);
    box.innerHTML = l.length
      ? l.map(function (c) {
          var v = (window.NR && window.NR.villageOf && window.NR.villageOf(c)) || {};
          return (
            '<li><a href="/?t=' + esc(c.t) + '"><span class="lg-p-crest">' + (window.OLF_GLYPH && v.k ? window.OLF_GLYPH(v) : esc(c.nome.charAt(0))) + "</span>" +
            "<span><b>" + esc(c.nome) + "</b><small>" + esc([v.short || c.villaggio, c.natale].filter(Boolean).join(" · ")) + "</small></span></a></li>"
          );
        }).join("")
      : '<li class="is-none">Nessuno, per ora: il primo nome &egrave; il tuo.</li>';
  }
  /* le frasi sotto il rametto: cambiano a ogni visita */
  var SAYS = [
    ["Il contratto dice “un mostro”. Non dice quale.", "Radomir di Ard Carraigh, maestro d’armi"],
    ["La magia non è un dono. È un debito, e gli interessi li paga il corpo.", "Zofia Wierzba, magistra della Torre"],
    ["A Cintra anche le pietre ricordano chi le ha messe.", "detto della Città Bassa"],
    ["Sette case, sette verità, e un seggio vuoto che le ascolta tutte.", "un usciere della Sala dei Leoni"],
    ["Chi ha visto le luci sopra la Valle non ne parla. Chi ne parla, non le ha viste.", "un vignaiolo di Uvaspina"],
    ["La pace è una tregua che ha imparato le buone maniere.", "un diplomatico di Ardael"],
    ["L’argento per i mostri, l’acciaio per gli uomini, la pazienza per tutti gli altri.", "proverbio di Kaer Leòn"],
  ];
  function says() {
    var box = q("[data-wz-say]");
    if (!box || box.getAttribute("data-on")) return;
    box.setAttribute("data-on", "1");
    var s = SAYS[Math.floor(Math.random() * SAYS.length)];
    box.innerHTML = "<q>" + esc(s[0]) + "</q><cite>" + esc(s[1]) + "</cite>";
  }

  /* ---------- l'almanacco di Cintra: l'ora, l'alba, il tramonto, la minaccia dei mostri ---------- */
  var LAT = 54.35,
    LNG = 18.65;
  function sunMin(dt, rise) {
    var rad = Math.PI / 180,
      start = new Date(dt.getFullYear(), 0, 0),
      doy = Math.floor((dt - start) / 864e5),
      g = ((2 * Math.PI) / 365) * (doy - 1),
      eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g)),
      de = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g),
      c = Math.cos(90.833 * rad) / (Math.cos(LAT * rad) * Math.cos(de)) - Math.tan(LAT * rad) * Math.tan(de),
      ha = Math.acos(Math.max(-1, Math.min(1, c))) / rad,
      utc = 720 - 4 * LNG - eq + (rise ? -4 : 4) * ha;
    return new Date(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate(), 0, Math.round(utc)));
  }
  function hhmm(t) {
    return ("0" + t.getHours()).slice(-2) + ":" + ("0" + t.getMinutes()).slice(-2);
  }
  function dayPart(now, r, s) {
    var h = now.getHours() + now.getMinutes() / 60,
      rh = r.getHours() + r.getMinutes() / 60,
      sh = s.getHours() + s.getMinutes() / 60;
    if (h < 3) return "l'ora dei lupi";
    if (h < rh - 0.5) return "prima dell'alba";
    if (h < rh + 1) return "l'alba";
    if (h < 11.5) return "mattina";
    if (h < 13.5) return "mezzogiorno";
    if (h < sh - 0.75) return "pomeriggio";
    if (h < sh + 0.75) return "il vespro";
    if (h < 22) return "sera";
    return "notte fonda";
  }
  function almanac(p) {
    var box = q("[data-wz-alm]", p);
    if (!box) return;
    function tick() {
      var now = new Date(),
        r = sunMin(now, true),
        s = sunMin(now, false);
      qa('[data-alm="clock"]', box).forEach(function (e) {
        e.textContent = hhmm(now);
      });
      qa('[data-alm="part"]', box).forEach(function (e) {
        e.textContent = "ora di Cintra · " + dayPart(now, r, s);
      });
      qa('[data-alm="rise"]', box).forEach(function (e) {
        e.textContent = hhmm(r);
      });
      qa('[data-alm="set"]', box).forEach(function (e) {
        e.textContent = hhmm(s);
      });
      var night = now < r || now > s;
      d.documentElement.classList.toggle("lg-night", night);
    }
    tick();
    setInterval(tick, 30000);
    qa("[data-lgi]", box).forEach(function (e) {
      if (!q(".lg-ico", e)) e.insertAdjacentHTML("afterbegin", ico(e.getAttribute("data-lgi")));
    });
    var th = q('[data-alm="threat"]', box);
    if (th && (D.beasts || []).length) {
      var dt = new Date(),
        n = Math.floor((Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()) / 86400000) % D.beasts.length),
        b = D.beasts[n],
        lv = { Bassa: 1, Media: 2, Alta: 3, Mortale: 4 }[b.th] || 1,
        word = ["", "Bassa", "Media", "Alta", "Mortale"][lv],
        note = ["", "Le strade sono tranquille, per quanto possono esserlo.", "Qualcosa si muove fuori dalle mura. Si viaggia in compagnia.", "I contratti si moltiplicano. Chi ha l'argento, lo affili.", "Le campane del porto suonano a stormo."][lv];
      th.innerHTML =
        '<p class="lg-alm-tk">Minaccia dei mostri</p><div class="lg-alm-tr"><span class="lg-alm-dm">' +
        [1, 2, 3, 4].map(function (k) {
          return '<i class="' + (k <= lv ? "is-on" : "") + '"></i>';
        }).join("") +
        "</span><div><b>" + word + "</b><small>" + esc(note) + "</small></div></div>";
    }
  }
  /* ---------- i sensi del witcher: il cursore rivela le tracce nel quadro ---------- */
  var CLUES = [
    [22, 78, "tracks", "Impronte nel fango, a quattro dita: un ghoul, forse due."],
    [41, 54, "claws", "Tre graffi sulla corteccia, troppo larghi per un lupo."],
    [63, 84, "drop", "Sangue scuro e freddo. Non &egrave; umano."],
    [33, 30, "eye", "Una luce bassa tra le torri, dove non dovrebbe esserci nessuno."],
  ];
  function senses(p) {
    var h = q(".lg-p-hero", p),
      pic = h && q(".lg-p-pic", h);
    if (!pic || q(".lg-sense", pic)) return;
    var layer = d.createElement("div");
    layer.className = "lg-sense";
    layer.setAttribute("aria-hidden", "true");
    layer.innerHTML = CLUES.map(function (c, i) {
      return '<span class="lg-clue" data-i="' + i + '" style="left:' + c[0] + "%;top:" + c[1] + '%">' + ico(c[2]) + "<em>" + c[3] + "</em></span>";
    }).join("");
    pic.appendChild(layer);
    var tags = d.createElement("div");
    tags.className = "lg-sense-tags";
    tags.setAttribute("aria-live", "polite");
    tags.innerHTML = layer.innerHTML;
    pic.appendChild(tags);
    pic.insertAdjacentHTML("beforeend", '<i class="lg-sense-ring" aria-hidden="true"></i>');
    var wel = q(".lg-p-wel", h);
    if (wel)
      wel.insertAdjacentHTML(
        "beforeend",
        '<button type="button" class="lg-sense-btn" aria-pressed="false">' + ico("eye") + '<span><b>Sensi da witcher</b><small>passa il cursore sul quadro e cerca le tracce</small></span><i class="lg-sense-n">0 / ' + CLUES.length + "</i></button>" +
          '<p class="lg-sense-msg" hidden>Tutte le tracce trovate. C&rsquo;&egrave; un contratto che fa per te: <a href="/?f=65123545">Corna tra gli alberi &rarr;</a></p>',
      );
    var btn = q(".lg-sense-btn", h),
      cnt = q(".lg-sense-n", h),
      msg = q(".lg-sense-msg", h),
      found = {},
      md = null;
    function hum() {
      md = md || q(".lg-hero-medal", h);
      if (!md || RM) return;
      md.classList.remove("is-hum");
      void md.offsetWidth;
      md.classList.add("is-hum");
    }
    function mark(i) {
      if (found[i]) return;
      found[i] = 1;
      qa('.lg-clue[data-i="' + i + '"]', pic).forEach(function (el) {
        el.classList.add("is-found");
      });
      hum();
      var n = Object.keys(found).length;
      if (cnt) cnt.textContent = n + " / " + CLUES.length;
      if (n === CLUES.length && msg) msg.hidden = false;
    }
    function look(x, y) {
      var r = pic.getBoundingClientRect(),
        lx = x - r.left,
        ly = y - r.top;
      h.style.setProperty("--mx", lx + "px");
      h.style.setProperty("--my", ly + "px");
      CLUES.forEach(function (c, i) {
        var dx = (c[0] / 100) * r.width - lx,
          dy = (c[1] / 100) * r.height - ly;
        if (dx * dx + dy * dy < 55 * 55) mark(i);
      });
    }
    pic.addEventListener("pointermove", function (e) {
      h.classList.add("is-sense");
      look(e.clientX, e.clientY);
    });
    pic.addEventListener("pointerleave", function () {
      if (!h.classList.contains("is-lit")) h.classList.remove("is-sense");
    });
    if (btn)
      btn.addEventListener("click", function () {
        var on = !h.classList.contains("is-lit");
        h.classList.toggle("is-lit", on);
        h.classList.toggle("is-sense", on);
        btn.setAttribute("aria-pressed", String(on));
        if (on) {
          hum();
          CLUES.forEach(function (c, i) {
            setTimeout(function () {
              mark(i);
            }, 500 + i * 450);
          });
        }
      });
  }
  /* ---------- la nebbia e le braci dietro la pagina ---------- */
  function atmo() {
    if (q(".lg-atmo") || !B) return;
    var a = d.createElement("div");
    a.className = "lg-atmo";
    a.setAttribute("aria-hidden", "true");
    a.innerHTML = '<i class="lg-fog is-1"></i><i class="lg-fog is-2"></i><i class="lg-vig"></i>';
    B.insertBefore(a, B.firstChild);
  }

  /* ---------- le sezioni di gioco: il taccuino del viandante ---------- */
  /* id sezione: [regione, effetto, pericolo 1-4, luoghi (vuoto = dai quartieri di Cintra), creature, voci] */
  var ZONES = {
    65123541: ["Cintra · la Rocca", "dust", 1, "", ["Spettro di mezzanotte", "Doppler", "Bruxa"], ["Il duca Cassian riceve troppe visite di notte, e nessuna dalla porta principale.", "Nella Torre del Sigillo manca una chiave da tre giorni. Il capitano dice di no.", "La principessa Ysmay è stata vista al porto vestita da mozzo."]],
    65123542: ["Cintra · la Città Bassa", "rain", 2, "", ["Affogatore", "Katakan", "Doppler", "Arachas"], ["Alla Borsa del grano l’Assemblea delle Piazze vota contro il dazio nuovo: il Colle non ha gradito.", "Al Molo Nero le gru lavorano anche di notte. Nessuno dice per chi.", "La Vedova Merle vende di tutto, tranne quello che le chiedi ad alta voce."]],
    65123543: ["Cintra · l’isola della Torre", "sparks", 2, "", ["Golem", "Elementale di terra"], ["Il ponte dei Dodici Archi si è alzato un’ora prima del tramonto, ieri. Nessuno l’ha ordinato.", "Al quarto piano della Biblioteca qualcuno gira le pagine. Il quarto piano è chiuso.", "Una studentessa del secondo anno ha acceso una candela con lo sguardo. Era spenta da cento anni."]],
    65123544: ["Cintra · le scogliere del nord", "embers", 3, "", ["Grifone", "Arpia"], ["Al Sentiero dei Pendoli si è rotta una corda. L’allievo è caduto in piedi.", "La Sala dei Medaglioni ha un chiodo vuoto in più da questa primavera.", "Un grifone ha fatto il nido sopra la Fonte. I maestri dicono di lasciarlo stare. Per ora."]],
    65123545: ["Cintra · la Valle dell’Abbondanza", "lights", 3, "", ["Leshen", "Lupo mannaro", "Nekker", "Spettro di mezzogiorno", "Le luci della Valle"], ["Al Cerchio di Pietre l’erba è bruciata in un anello perfetto. Non c’è stato nessun fuoco.", "I boscaioli di Merla lasciano il pane sulla soglia del Bosco di Gwyn. Il pane sparisce.", "Le luci sono scese più basse, la notte del raccolto. I cani di Orzo non hanno abbaiato."]],
    65123467: ["Il Nord · Redania", "ash", 2, "Novigrad e le rovine dell’Incendio, Oxenfurt e l’Accademia, Tretogor, il porto vecchio", ["Affogatore", "Ghoul", "Doppler"], ["A Novigrad ricostruiscono il Tempio del Fuoco Eterno. Nessuno vuole lavorarci.", "All’Accademia di Oxenfurt un professore insegna a leggere la Lingua Antica. Ha pochi studenti e molte guardie."]],
    65123468: ["Il Nord · Temeria", "mist", 3, "Vizima, Maribor, le paludi di Velen, Ellander", ["Ghoul", "Spettro di mezzanotte", "Arachas", "Lupo mannaro"], ["Nelle paludi di Velen c’è di nuovo qualcuno che vende miracoli a pagamento.", "Il re di Temeria chiede grano a Cintra. Lo chiede gentilmente, per ora."]],
    65123469: ["Il Nord · Kaedwen", "snow", 3, "Ard Carraigh, Ban Ard, le Montagne Azzurre, le rovine di Kaer Morhen", ["Demonio", "Troll di roccia", "Grifone"], ["Sulla strada per Kaer Morhen c’è di nuovo fumo, d’inverno. Nessuno sa chi accenda il fuoco.", "A Ban Ard i maghi del re fanno domande sulla Torre Lilla. Troppe domande."]],
    65123470: ["Il Nord · Aedirn, Lyria e Rivia", "dust", 2, "Vengerberg, il lago di Rivia, Lyria, le valli del Pontar", ["Viverna", "Troll di roccia", "Ghoul"], ["Sul lago di Rivia una barca torna a riva vuota ogni luna nuova.", "A Vengerberg la gilda dei vetrai fa specchi che non riflettono gli elfi."]],
    65123471: ["Il Nord · le Isole Skellige", "snow", 3, "Kaer Trolde, Ard Skellig, Hindarsfjall, il mare di mezzo", ["Sirena", "Arpia", "Lupo mannaro"], ["Tre clan hanno giurato di nuovo amicizia a Cintra. Il quarto ha mandato una nave senza bandiera.", "Sulle scogliere di Hindarsfjall si canta di un drakkar che naviga senza vento."]],
    65123472: ["Il Nord · Kovir e Poviss", "snow", 1, "Pont Vanis, Lan Exeter, le miniere di Poviss", ["Troll di roccia", "Elementale di terra"], ["A Pont Vanis i banchieri prestano oro a tutti i regni. Anche a quelli in guerra tra loro.", "Nelle miniere di Poviss si è aperta una galleria che nessuno ha scavato."]],
    65123473: ["Le Terre Antiche · Mahakam", "embers", 2, "le Grandi Forge, le gallerie delle gilde, il passo di Mahakam", ["Troll di roccia", "Basilisco", "Elementale di terra"], ["Le forge di Mahakam lavorano per Cintra. I nani dicono che è per l’oro. Non solo.", "Un anziano dei clan ha chiuso la propria galleria e non dice perché."]],
    65123474: ["Le Terre Antiche · Dol Blathanna e Brokilon", "lights", 3, "la Valle dei Fiori, Duén Canell, i confini di Brokilon", ["Leshen", "Demonio", "Nekker"], ["Le driadi lasciano passare i viandanti di Cintra. Solo quelli di Cintra. Nessuno sa perché.", "Nella Valle dei Fiori un elfo vecchio chiede chi abbia acceso le luci sopra la Valle."]],
    65123475: ["Il Sud · oltre l’Amell", "dust", 2, "la Città d’Oro, il Palazzo del Sole, Vicovaro, le rive dell’Amell", ["Bruxa", "Basilisco", "Viverna"], ["L’imperatrice non ha ancora un erede. A Cintra c’è chi conta i giorni.", "A Vicovaro si studiano le luci della Valle. Con grande interesse."]],
    65123476: ["Il Sud · le Marche libere", "dust", 3, "Sodden, Brugge, Verden, i passi dell’Amell", ["Viverna", "Ghoul", "Bruxa"], ["A Sodden ogni villaggio ha un signore diverso, e tutti chiedono un pedaggio.", "Sui passi dell’Amell i disertori nilfgaardiani vendono spade a peso."]],
    65123477: ["Strade e confini · il Sentiero", "mist", 3, "i guadi del Pontar, le locande di strada, i crocevia, i boschi senza nome", ["Nekker", "Troll di roccia", "Ghoul", "Lupo mannaro"], ["Al guado del Pontar qualcuno lascia lanterne accese. Nessuno sa chi.", "Le locande di strada hanno ricominciato a chiudere le porte prima del tramonto."]],
    65123478: ["Strade e confini · oltre le mappe", "mist", 4, "Zerrikania, Ofier, l’Estremo Nord, le isole senza nome", ["Striga", "Demonio", "Basilisco"], ["Una nave da Ofier ha portato a Cintra spezie, sete e un uomo che non dorme mai.", "In Zerrikania dicono che le luci della Valle si vedevano anche da lì. Mille anni fa."]],
  };
  var ZONE_TH = ["", "Bassa", "Media", "Alta", "Mortale"];
  function zoneFx(cv, host, kind, k) {
    if (!cv || RM || !cv.getContext) return;
    var c = cv.getContext("2d"),
      P = [],
      W = 0,
      H = 0,
      on = true,
      n = { rain: 140, snow: 90, embers: 46, lights: 34, ash: 70, sparks: 50, dust: 60, mist: 0 }[kind] || 0
    n = Math.round(n * (k || 1));
    if (!n) return;
    function size() {
      W = cv.width = cv.clientWidth || host.clientWidth;
      H = cv.height = cv.clientHeight || host.clientHeight;
    }
    size();
    window.addEventListener("resize", size);
    function mk(fresh) {
      var p = { x: Math.random() * W, y: fresh ? Math.random() * H : kind === "embers" || kind === "sparks" || kind === "lights" ? H + 10 : -10, r: 0.6 + Math.random() * 1.8, s: 0.3 + Math.random(), w: Math.random() * 6.28, a: 0.2 + Math.random() * 0.6 };
      return p;
    }
    for (var i = 0; i < n; i++) P.push(mk(true));
    if ("IntersectionObserver" in window)
      new IntersectionObserver(function (es) {
        on = es[0].isIntersecting;
        if (on) requestAnimationFrame(tick);
      }).observe(host);
    function tick() {
      if (!on) return;
      c.clearRect(0, 0, W, H);
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        p.w += 0.02;
        if (kind === "rain") {
          p.x += -1.4 * p.s;
          p.y += 9 * p.s + 4;
          c.strokeStyle = "rgba(200,210,222," + (p.a * 0.45).toFixed(3) + ")";
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(p.x, p.y);
          c.lineTo(p.x + 3, p.y - 14 * p.s - 6);
          c.stroke();
        } else {
          var col, rr = p.r, up = kind === "embers" || kind === "sparks" || kind === "lights";
          if (kind === "snow") (p.y += 0.6 * p.s + 0.3), (p.x += Math.sin(p.w) * 0.5), (col = "236,240,245");
          else if (kind === "ash") (p.y += 0.4 * p.s + 0.2), (p.x += Math.sin(p.w) * 0.6 + 0.2), (col = "170,170,168");
          else if (kind === "dust") (p.x += 0.25 * p.s + 0.1), (p.y += Math.sin(p.w) * 0.2), (col = "230,205,150");
          else if (kind === "embers") (p.y -= 0.7 * p.s + 0.3), (p.x += Math.sin(p.w * 1.5) * 0.6), (col = "255,140,70");
          else if (kind === "sparks") (p.y -= 0.4 * p.s + 0.15), (p.x += Math.sin(p.w) * 0.4), (col = "200,215,255");
          else (p.y -= 0.25 * p.s + 0.08), (p.x += Math.sin(p.w * 0.7) * 0.7), (col = p.r > 1.6 ? "220,255,210" : "190,235,255"), (rr = p.r * 1.4);
          var al = p.a * (up ? 0.55 + 0.45 * Math.sin(p.w * 3) : 0.8);
          c.beginPath();
          c.fillStyle = "rgba(" + col + "," + Math.max(0, al).toFixed(3) + ")";
          c.shadowColor = "rgba(" + col + ",.9)";
          c.shadowBlur = up ? 10 : 0;
          c.arc(p.x, p.y, rr, 0, 6.29);
          c.fill();
          c.shadowBlur = 0;
        }
        if (p.y > H + 20 || p.y < -20 || p.x < -20 || p.x > W + 20) P[i] = mk(false);
        if (kind === "dust" && P[i] !== p) P[i].x = -5, (P[i].y = Math.random() * H);
        if ((kind === "rain" || kind === "snow" || kind === "ash") && P[i] !== p) P[i].x = Math.random() * (W + 60);
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  function zoneWx(kind, reg) {
    try {
      var w = JSON.parse(sessionStorage.getItem("wz:wx") || "null"),
        code = w && w.j && w.j.current ? w.j.current.weather_code : -1;
      if (/^Cintra/.test(reg)) {
        if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return "rain";
        if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
      }
    } catch (e) {}
    return kind;
  }
  function zoneHunt(id, box) {
    var key = "wz:lg-notices",
      c = null;
    try {
      c = JSON.parse(sessionStorage.getItem(key) || "null");
    } catch (e) {}
    function paint(list) {
      var mine = (list || []).filter(function (x) {
        return x.f === String(id);
      });
      if (!mine.length) return;
      box.hidden = false;
      q(".lg-zone-nt", box).innerHTML = mine
        .map(function (x) {
          return '<a class="lg-notice" href="' + esc(x.h) + '"><i class="lg-ct-nail" aria-hidden="true"></i><small>' + x.s + "</small><b>" + x.b + "</b><span>" + x.t + "</span><em>" + x.e + "</em></a>";
        })
        .join("");
    }
    if (c && Date.now() - c.at < 18e5) return paint(c.l);
    if (!window.fetch || !window.DOMParser) return;
    fetch("/", { credentials: "same-origin" })
      .then(function (r) {
        return r.arrayBuffer();
      })
      .then(function (buf) {
        var txt;
        try {
          txt = new TextDecoder(d.characterSet || "windows-1252").decode(buf);
        } catch (e) {
          txt = new TextDecoder("utf-8").decode(buf);
        }
        var doc = new DOMParser().parseFromString(txt, "text/html"),
          l = Array.prototype.map.call(doc.querySelectorAll(".lg-notice"), function (a) {
            var m = (a.getAttribute("href") || "").match(/[?&]f=(\d+)/);
            function h(s) {
              var e = a.querySelector(s);
              return e ? e.innerHTML : "";
            }
            return { f: m ? m[1] : "", h: a.getAttribute("href") || "#", s: h("small"), b: h("b"), t: h("span"), e: h("em") };
          });
        try {
          sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), l: l }));
        } catch (e) {}
        paint(l);
      })
      .catch(function () {});
  }
  function zonePlaces(id, Z) {
    id = String(id);
    var places = Z[3]
      ? Z[3].split(/,\s*/)
      : (D.districts || []).filter(function (x) {
          return String(x.f || x.sec || x[2]) === id;
        }).map(function (x) {
          return x.n || x.name || x[1];
        });
    if (!Z[3] && D.districts) {
      var extra = [];
      D.districts.forEach(function (x) {
        if (String(x.f || x.sec) === id && x.places) extra = extra.concat(String(x.places).split(/,\s*/));
      });
      places = places.concat(extra);
    }
    return places.filter(Boolean);
  }
  function zone() {
    if (B.id !== "forum" || q(".lg-zone")) return;
    var m = String(B.className).match(/(^|\s)f(\d+)(\s|$)/),
      id = m && m[2],
      Z = id && ZONES[id];
    if (!Z) return;
    var head = q(".container>.wg-sec-head");
    if (!head) return;
    var places = zonePlaces(id, Z).slice(0, 8);
    var beasts = (D.beasts || []).filter(function (b) {
        return Z[4].indexOf(b.n) >= 0;
      }),
      name = (q("h2", head) || {}).textContent || "",
      lv = Z[2],
      rum = Z[5],
      ri = Math.floor(Math.random() * rum.length),
      newT = q('a[href*="CODE=00"]'),
      newH = newT ? newT.getAttribute("href") : "/?act=Post&CODE=00&f=" + id;
    var tx = q(".wg-sec-text", head);
    if (tx && !q(".lg-zone-k", tx)) tx.insertAdjacentHTML("afterbegin", '<p class="lg-zone-k">' + esc(Z[0]) + "</p>");
    var acts = q(".wg-sec-acts", head);
    if (acts && !q(".lg-zone-go", acts)) acts.insertAdjacentHTML("afterbegin", '<a class="lg-zone-go" href="' + esc(newH) + '">' + ico("quill") + "<span>Apri una giocata</span></a>");
    var kind = zoneWx(Z[1], Z[0]);
    head.classList.add("lg-zone-head", "is-" + kind);
    head.insertAdjacentHTML("afterbegin", '<canvas class="lg-zone-fx" aria-hidden="true"></canvas><i class="lg-zone-fog" aria-hidden="true"></i>');
    zoneFx(q(".lg-zone-fx", head), head, kind);
    var box = d.createElement("section");
    box.className = "lg-zone";
    box.setAttribute("aria-label", "Il taccuino del viandante");
    box.innerHTML =
      '<div class="lg-zone-g">' +
      '<div class="lg-zt is-sky"><p class="lg-p-kick">Il cielo sulla zona</p><div class="lg-zt-clock"><b data-zone="clock">--:--</b><small data-zone="part">&nbsp;</small></div>' +
      '<div class="lg-wx" data-wz-wx="1"><div class="lg-wx-row"><i class="wz-i wz-wx-i" data-ico="cloud"></i><div><b class="wz-wx-t">--&deg;</b><span class="wz-wx-d">si guarda il cielo&hellip;</span></div><small>vento <i class="wz-wx-w">&ndash;</i></small></div><p class="wz-hunt"><i></i><span>&nbsp;</span></p></div></div>' +
      '<div class="lg-zt is-danger"><p class="lg-p-kick">Pericolo nella zona</p><div class="lg-alm-tr"><span class="lg-alm-dm">' +
      [1, 2, 3, 4].map(function (k) {
        return '<i class="' + (k <= lv ? "is-on" : "") + '"></i>';
      }).join("") +
      "</span><div><b>" + ZONE_TH[lv] + "</b><small>" + (beasts.length ? "Si aggirano: " + beasts.map(function (b) {
        return esc(b.n);
      }).join(", ") + "." : "Niente di noto. Il che non vuol dire niente.") + '</small></div></div><a class="lg-more" href="' + chapterHref("bestiario") + '">Il quaderno dei Leoni &rarr;</a></div>' +
      '<div class="lg-zt is-rumor"><p class="lg-p-kick">Si dice in giro</p><q data-zone="rum">' + esc(rum[ri]) + '</q><button type="button" class="lg-zt-more" data-zone="next">' + ico("tankard") + "<span>Un&rsquo;altra voce</span></button></div>" +
      '<div class="lg-zt is-places"><p class="lg-p-kick">I luoghi della zona</p><ul>' + places.map(function (p) {
        return "<li>" + ico("signpost") + esc(p) + "</li>";
      }).join("") + "</ul></div>" +
      "</div>" +
      '<div class="lg-zone-ct" hidden><p class="lg-p-kick">Avvisi alla bacheca della zona</p><div class="lg-zone-nt lg-notices"></div></div>';
    head.parentNode.insertBefore(box, head.nextSibling);
    function tick() {
      var now = new Date(),
        r = sunMin(now, true),
        s = sunMin(now, false);
      var ck = q('[data-zone="clock"]', box),
        pt = q('[data-zone="part"]', box);
      if (ck) ck.textContent = hhmm(now);
      if (pt) pt.textContent = dayPart(now, r, s);
      head.classList.toggle("is-night", now < r || now > s);
    }
    tick();
    setInterval(tick, 30000);
    var nb = q('[data-zone="next"]', box);
    if (nb)
      nb.addEventListener("click", function () {
        ri = (ri + 1) % rum.length;
        var qq = q('[data-zone="rum"]', box);
        if (qq) {
          qq.classList.remove("is-in");
          void qq.offsetWidth;
          qq.textContent = rum[ri];
          qq.classList.add("is-in");
        }
      });
    zoneHunt(id, q(".lg-zone-ct", box));
    qa(".forum .big_list>li.wg-trow").forEach(function (li) {
      if (q("a", li) || q(".lg-zone-first", li)) return;
      li.classList.add("lg-zone-empty");
      li.insertAdjacentHTML("beforeend", '<span class="lg-zone-msg">Ancora nessuna giocata qui. La prima storia di questa terra tocca a te.</span><a class="lg-zone-first" href="' + esc(newH) + '">' + ico("quill") + "<span>Apri la prima giocata</span></a>");
    });
    d.documentElement.classList.add("lg-in-zone");
  }
  function portal() {
    var p = q(".lg-portal");
    if (!p) return;
    var slot = q("[data-wz-board]", p),
      b = q(".container > ul.board") || q("ul.board");
    if (slot && b && !slot.contains(b)) slot.appendChild(b);
    d.documentElement.classList.add("lg-is-portal");
    if (p.getAttribute("data-lgp")) return;
    p.setAttribute("data-lgp", "1");
    qa("[data-lgi]", p).forEach(function (e) {
      if (!e.closest("#lg-side")) e.insertAdjacentHTML("afterbegin", ico(e.getAttribute("data-lgi")));
    });
    qa("[data-lg-search]", p).forEach(function (bt) {
      if (bt.closest("#lg-side")) return;
      bt.addEventListener("click", function () {
        var t = q(".wg-fn-trigger");
        if (t) t.click();
      });
    });
    qa("[data-wz-arms]", p).forEach(function (e) {
      var h = ((window.WZ_DATA || {}).houses || []).filter(function (x) {
        return x.k === e.getAttribute("data-wz-arms");
      })[0];
      if (h && window.WZ_ARMS) e.innerHTML = window.WZ_ARMS(h, +e.getAttribute("data-size") || 96);
    });
    says();
    cast2().then(function (l) {
      counts(l);
      arrivals(l);
    });
    var img = q(".lg-p-pic[data-img]", p);
    if (img && /^https?:\/\//.test(img.getAttribute("data-img"))) q(".lg-p-hero", p).style.setProperty("--hero-img", 'url("' + img.getAttribute("data-img").replace(/"/g, "") + '")');
    almanac(p);
    senses(p);
    qa(".lg-p-chron li[data-sign]", p).forEach(function (li) {
      if (!q(".lg-chr-dot", li)) li.insertAdjacentHTML("afterbegin", '<i class="lg-chr-dot" aria-hidden="true">' + sign(li.getAttribute("data-sign")) + "</i>");
    });
  }

  /* =====================================================================
     AVVIO
     ===================================================================== */
  /* in homepage: la pellicola dei capitoli */
  function homeStrip() {
    var box = q("[data-wz-tomo]");
    if (!box || box.getAttribute("data-on") || !CH.length) return;
    box.setAttribute("data-on", "1");
    box.innerHTML = strip(null);
  }
  /* sulla pagina principale le categorie si alternano: avorio, banda nera, avorio */
  function bands() {
    if (q(".lg-portal")) return;
    qa(".board>li.skin_tbl").forEach(function (li, i) {
      li.classList.toggle("lg-dark", i % 2 === 1);
    });
  }

  /* ---------- l'atlante: in homepage le sezioni di gioco sono luoghi, non righe ---------- */
  var AT_SPAN = { 1: [6], 2: [3, 3], 3: [2, 2, 2], 4: [3, 3, 3, 3], 5: [3, 3, 2, 2, 2], 6: [2, 2, 2, 2, 2, 2] };
  var AT_WX = { rain: "pioggia", snow: "neve", embers: "braci nel vento", lights: "luci nel cielo", ash: "cenere", sparks: "scintille", dust: "vento secco", mist: "nebbia" };
  var atClock = 0;
  function atlasNight() {
    var now = new Date(),
      n = now < sunMin(now, true) || now > sunMin(now, false);
    qa(".lg-atlas").forEach(function (li) {
      li.classList.toggle("is-night", n);
    });
  }
  function atlas() {
    var lists = [];
    qa(".big_list>li.wg-card").forEach(function (li) {
      if (li.classList.contains("lg-atlas")) return;
      var a = q(".wg-card-title a", li),
        m = a && (a.getAttribute("href") || "").match(/[?&]f=(\d+)/),
        id = m && m[1],
        Z = id && ZONES[id];
      if (!Z) return;
      var kind = zoneWx(Z[1], Z[0]),
        lv = Z[2],
        rx = new RegExp("[?&]f=" + id + "(\\D|$)"),
        nts = qa(".lg-notice").filter(function (n) {
          return rx.test(n.getAttribute("href") || "");
        }),
        np = zonePlaces(id, Z).length,
        reg = Z[0].split(" · ")[0];
      li.classList.remove("lg-row");
      var em = q(".lg-emb", li);
      if (em) em.parentNode.removeChild(em);
      li.classList.add("lg-atlas", "is-" + kind);
      li.setAttribute("data-zone", id);
      li.setAttribute("data-lv", lv);
      var nt = nts[0] ? (q("b", nts[0]) || nts[0]).textContent : "";
      li.insertAdjacentHTML(
        "afterbegin",
        '<i class="lg-at-img" aria-hidden="true"></i><canvas class="lg-at-fx" aria-hidden="true"></canvas><i class="lg-at-fog" aria-hidden="true"></i><i class="lg-at-shade" aria-hidden="true"></i><i class="lg-at-frame" aria-hidden="true"></i>' +
          '<span class="lg-at-dg" title="Pericolo nella zona: ' + ZONE_TH[lv] + '"><span class="lg-alm-dm">' +
          [1, 2, 3, 4].map(function (k) {
            return '<i class="' + (k <= lv ? "is-on" : "") + '"></i>';
          }).join("") +
          "</span><b>" + ZONE_TH[lv] + "</b></span>" +
          (nt ? '<a class="lg-at-ct" href="' + esc(nts[0].getAttribute("href")) + '">' + ico("notice") + "<small>" + (nts.length > 1 ? nts.length + " avvisi" : "Avviso") + "</small><b>" + esc(nt) + "</b></a>" : "")
      );
      var top = q(".wg-card-top", li);
      if (top && !q(".lg-at-k", top))
        top.insertAdjacentHTML("afterbegin", '<p class="lg-at-k">' + esc(reg) + " &middot; " + AT_WX[kind] + (np ? " &middot; " + np + (np === 1 ? " luogo" : " luoghi") : "") + "</p>");
      zoneFx(q(".lg-at-fx", li), li, kind, 0.38);
      var ul = li.parentNode;
      if (lists.indexOf(ul) < 0) lists.push(ul);
    });
    lists.forEach(function (ul) {
      var cards = qa(":scope>li.lg-atlas", ul),
        sp = AT_SPAN[cards.length] || [];
      ul.classList.add("lg-atlas-list");
      cards.forEach(function (li, i) {
        li.classList.add("is-w" + (sp[i] || 2));
      });
      var cat = ul.closest("li.skin_tbl"),
        head = cat && q(".mback_center", cat);
      if (cat) cat.classList.add("lg-atlas-cat");
      if (head && !q(".lg-at-sum", head)) {
        var nn = 0,
          mx = 0;
        cards.forEach(function (li) {
          nn += qa(".lg-notice", d).filter(function (n) {
            return new RegExp("[?&]f=" + li.getAttribute("data-zone") + "(\\D|$)").test(n.getAttribute("href") || "");
          }).length;
          mx = Math.max(mx, +li.getAttribute("data-lv") || 0);
        });
        head.insertAdjacentHTML(
          "beforeend",
          '<span class="lg-at-sum">' + cards.length + (cards.length === 1 ? " terra" : " terre") + (nn ? " &middot; " + nn + (nn === 1 ? " avviso in bacheca" : " avvisi in bacheca") : "") + " &middot; pericolo massimo: " + ZONE_TH[mx].toLowerCase() + "</span>"
        );
      }
    });
    if (lists.length) {
      atlasNight();
      if (!atClock) atClock = setInterval(atlasNight, 30000);
    }
  }
  function run() {
    try {
      atmo();
    } catch (e) {}
    try {
      portal();
    } catch (e) {}
    try {
      if (window.WG && window.WG.ready) zone();
    } catch (e) {}
    try {
      if (window.WG && window.WG.ready) atlas();
    } catch (e) {}
    try {
      emblems();
    } catch (e) {}
    try {
      bands();
    } catch (e) {}
    try {
      homeStrip();
    } catch (e) {}
    try {
      brand();
    } catch (e) {}
    try {
      heroFx();
    } catch (e) {}
    try {
      catSigns();
    } catch (e) {}
    try {
      beast();
    } catch (e) {}
    try {
      kickers();
    } catch (e) {}
    try {
      chapter();
    } catch (e) {}
    try {
      index();
    } catch (e) {}
    try {
      bbcodes();
    } catch (e) {}
    try {
      elder();
    } catch (e) {}
    try {
      mountAll(d);
    } catch (e) {}
  }
  run();
  if (window.WG && window.WG.ready) (window.WG.after = window.WG.after || []).push(run);
  else
    (window.WG_PLUGINS = window.WG_PLUGINS || []).push(function (W0) {
      W0.after = W0.after || [];
      W0.after.push(run);
    });
  var tm = 0,
    until = Date.now() + 15000;
  if ("MutationObserver" in window)
    new MutationObserver(function () {
      if (Date.now() > until) return;
      clearTimeout(tm);
      tm = setTimeout(run, 220);
    }).observe(B, { childList: true, subtree: true });
  setTimeout(run, 1200);
})();
