/* Wiedzmin - skin e script (witcherprove.forumfree.it). Codice di Skylark. Tutti i diritti riservati.
   GDR play by forum nel mondo di The Witcher: il Continente, con personaggi originali.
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
  title: "Wiedzmin",
  absenceTopic: "",
  minChars: 0,
  tagline: "Il Continente · GDR play by forum",
  banner: "",
  banners: [],
  nav: [
    { label: "Il Tomo", href: "/?f=65102896", icon: "book" },
    { label: "Schedario", href: "/?f=65123466", icon: "scroll" },
  ],
  railLogo: "",
  rail: [
    { group: "Wiedzmin" },
    { label: "Il Crocevia", href: "/", icon: "home" },
    { label: "Bacheca", href: "/?f=65102892", icon: "bell" },
    { label: "Il Tomo", href: "/?f=65102896", icon: "book" },
    { label: "Schedario", href: "/?f=65123466", icon: "scroll" },
    { group: "Il gioco" },
    { label: "Personaggi", href: "/?act=Members", icon: "users" },
    { label: "Prestavolti", href: "/?f=65123484", icon: "mask" },
    { label: "Richieste e legami", href: "/?f=65123485", icon: "tag" },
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
  /* il Tomo: i capitoli del manuale, in ordine (discussione, titolo, sottotitolo, foto) */
  codex: {
    section: "65102896",
    chapters: [
      ["81309212", "Regolamento", "Le regole del Crocevia", "1685478236078-959854960c08"],
      ["81309213", "Ambientazione", "Il Continente, i regni e i loro mostri", "1779293109155-2cda395601d1"],
      ["81309214", "Razze e professioni", "Chi sei, sul Continente", "1427805371062-cacdd21273f1"],
      ["81309215", "Il sistema", "Statistiche, abilità e tiri", "1774812855895-7f05397e6df2"],
      ["81309217", "La magia", "Il Caos, chi lo usa e quanto costa", "1545840716-c82e9eec6930"],
      ["81309218", "Il modello della scheda", "Da copiare, con un clic", "1685478236879-54b404c05b74"],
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
    Amministratore: { acc: "#C9CED4", motto: "Staff", icon: "crown" },
    Moderatore: { acc: "#C9CED4", motto: "Staff", icon: "help" },
    Staff: { acc: "#C9CED4", motto: "Staff", icon: "crown" },
    Players: { acc: "#B0413A", motto: "In cammino", icon: "users" },
    Readers: { acc: "#8C8A80", motto: "Viandanti", icon: "eye" },
  },
  registryTopic: "",
  doneSection: "65123481",
  sheetSections: ["65123482", "65123483"],
  /* quanti personaggi puo' avere un account (schede approvate e in revisione) */
  pgLimit: 6,
  turnSections: [
    "65123467", "65123468", "65123469", "65123470", "65123471", "65123472",
    "65123473", "65123474", "65123475", "65123476", "65123477", "65123478",
  ],
  hiddenUsers: [],
  credits: [
    ["Skin e codice", "Skylark"],
    ["Ambientazione", "Il Continente di The Witcher, con personaggi originali. Dai romanzi di Andrzej Sapkowski e dal gioco di ruolo di R. Talsorian Games (contenuto fan, non ufficiale)"],
    ["Sistema di gioco", "The Witcher - Gioco di Ruolo (R. Talsorian Games, edizione italiana Need Games): manuale base e Tomo del Caos"],
    ["Fotografie", "Unsplash"],
    ["Caratteri", "Uncial Antiqua, Cormorant Garamond, Alegreya e Alegreya Sans SC (Google Fonts)"],
    ["Piattaforma", "ForumFree"],
  ],
  /* gruppi di sezioni: sottotitolo e numero romano sull'insegna */
  catInfo: {
    "la locanda": ["Dove ci si siede, prima di partire", "I"],
    "la biblioteca": ["Il Tomo, le schede e i volti", "II"],
    "i regni del nord": ["Sei corone, nessuna pace", "III"],
    "le terre antiche": ["Prima degli uomini", "IV"],
    "l'impero di nilfgaard": ["Il Sole Bianco, a sud dello Yaruga", "V"],
    "strade e confini": ["Tutto ciò che sta in mezzo", "VI"],
    "fuori dal gioco": ["Davanti al fuoco, tra una storia e l’altra", "VII"],
  },
  /* sezioni: foto (Unsplash) e una battuta */
  sections: {
    f65102892: { img: olfPhoto("1685478236078-959854960c08"), quote: "Avvisi, eventi e assenze, inchiodati come incarichi sul legno della piazza." },
    f65102893: { img: olfPhoto("1427805371062-cacdd21273f1"), quote: "Abbassa il cappuccio e di' il tuo nome." },
    f65102894: { img: olfPhoto("1633434592891-97a8fc53a4a9"), quote: "Stendardi amici e strade che si incrociano." },
    f65102896: { img: olfPhoto("1796247221166-378db5fed8b5"), quote: "Regole, ambientazione e manuale: si legge prima di mettersi in cammino." },
    f65123466: { img: olfPhoto("1685478237597-4b55e1105baf"), quote: "Ogni viandante ha una storia. Alcune sono vere." },
    f65123482: { img: olfPhoto("1685478236879-54b404c05b74"), quote: "Il sigillo è di ceralacca, ma non si scioglie." },
    f65123483: { img: olfPhoto("1754905947355-53b3e9192031"), quote: "L’inchiostro è ancora fresco." },
    f65123484: { img: olfPhoto("1446553009413-64b9505cacb0"), quote: "Un volto per ogni personaggio." },
    f65123485: { img: olfPhoto("1788032008128-23291ef60c78"), quote: "Fratelli, rivali, compagni di strada e vecchie fiamme." },
    f65123467: { img: olfPhoto("1725796063405-cd44639736dd"), quote: "La città più libera del Nord. E quella che brucia più streghe." },
    f65123468: { img: olfPhoto("1705370560728-e605cbac888f"), quote: "A Velen la nebbia non si alza mai del tutto." },
    f65123469: { img: olfPhoto("1771131826177-3298b94eaacd"), quote: "Montagne, soldati e una fortezza in rovina che qualcuno chiama ancora casa." },
    f65123470: { img: olfPhoto("1696613025739-7d22980e9f3f"), quote: "Le prime terre a cadere, in ogni guerra." },
    f65123471: { img: olfPhoto("1570875450638-044bca38ec92"), quote: "Sul mare si giura una volta sola." },
    f65123472: { img: olfPhoto("1551309292-e185c0b6e22a"), quote: "La neutralità costa cara. Kovir può permettersela." },
    f65123473: { img: olfPhoto("1736664031253-d3581dbd9d07"), quote: "Sotto la montagna, la pazienza dei nani." },
    f65123474: { img: olfPhoto("1508246325515-244d9d3a2b08"), quote: "Chi entra a Brokilon senza invito non esce." },
    f65123475: { img: olfPhoto("1600324832899-4031cd16c99c"), quote: "Il Sole Bianco non tramonta mai sulla Città d’Oro." },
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
    god("armigero", 1, "A", "Armigero", "Soldati, mercenari, guardie e cavalieri", "#B4564A", /armiger|soldat|mercenar|guerrier|cavalier|guardia/, '<path d="M12 3l7 2.6v5.2c0 4.7-3 8-7 10.2-4-2.2-7-5.5-7-10.2V5.6z"/><path d="M12 7v9.5M9 10h6"/>', "Armigero", 0),
    god("artigiano", 2, "R", "Artigiano", "Fabbri, armaioli e costruttori", "#C48C52", /artigian|fabbr|armaiol|alchimist|costrutt/, '<path d="M4 20h16M7 20v-2.5h10V20M6 13.5h12l-2 4H8z"/><path d="M13.5 3.5l5 5-2 2-5-5zM12.5 5.5 6.5 11.5"/>', "Artigiano", 0),
    god("bardo", 3, "B", "Bardo", "Poeti, musici, attori e spie con il liuto", "#B985C9", /bard|music|poet|menestrel|attor|giullar/, '<path d="M14.5 3.5l3 3M16 5l-5.5 5.5"/><path d="M6.2 13.2a4.2 4.2 0 0 0 4.6 6.8 4.5 4.5 0 0 0 1-6.2 4.5 4.5 0 0 0-5.6-.6z"/><path d="M7.6 16.4l2 2"/>', "Bardo", 0),
    god("criminale", 4, "C", "Criminale", "Ladri, contrabbandieri e coltelli nel buio", "#8E9A7A", /crimin|ladr|ladro|contrabband|assassin|ricettat|brigant/, '<path d="M12 2.5l2 8.5h-4z"/><path d="M8 11h8M12 11v4M11 15h2v5l-1 2-1-2z"/>', "Criminale", 0),
    god("mago", 5, "M", "Mago", "Maghe e maghi, delle accademie o di nessuno", "#86A9DE", /^mag[oai]|\bmag[oai]\b|maghi|incantat|strega|stregone|sorcer/, '<path d="M6 21 15.5 8.5"/><path d="M15.5 8.5a3 3 0 1 0 4-4.2 3 3 0 0 0-4 4.2z"/><path d="M5 5.5l.8 1.7 1.7.8-1.7.8L5 10.5l-.8-1.7-1.7-.8 1.7-.8z"/>', "Mago", 5),
    god("medico", 6, "D", "Medico", "Cerusici, erboristi e levatrici", "#86BC94", /medic|cerusic|erborist|levatric|guarit|chirurg|dottor/, '<path d="M4 11h16c0 4.8-3.6 8-8 8s-8-3.2-8-8z"/><path d="M14 11l5-7.5M9 19v2h6v-2"/>', "Medico", 0),
    god("mercante", 7, "E", "Mercante", "Venditori, banchieri, osti e carovanieri", "#D6B45E", /mercant|banchier|commerc|oste|locandier|carovan/, '<path d="M12 3v18M7.5 21h9M5 6.5h14"/><path d="M5 6.5 2.5 12a2.6 2.6 0 0 0 5 0zM19 6.5 16.5 12a2.6 2.6 0 0 0 5 0z"/>', "Mercante", 0),
    god("prete", 8, "P", "Prete", "Sacerdoti dei culti del Continente", "#E0874A", /pret[ei]|sacerdot|monac|chierico|priest|clero/, '<path d="M12 2.5c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9.5z"/>', "Prete", 2),
    god("druido", 9, "U", "Druido", "Custodi dell’equilibrio e della foresta", "#7DA35E", /druid/, '<path d="M12 21v-8"/><path d="M12 13c-5 0-8-4-7-9.5 4 0 6 1.5 7 4.5 1-3 3-4.5 7-4.5 1 5.5-2 9.5-7 9.5z"/>', "Druido", 2),
    god("witcher", 10, "W", "Witcher", "Cacciatori di mostri delle Scuole", "#C9CED4", /witcher|strig/, '<path d="M4 20 14.5 9.5M14.5 9.5l1.6-4.6L20.5 3.5l-1.4 4.4z"/><path d="M6.5 14.5l3 3M20 20 9.5 9.5M9.5 9.5 7.9 4.9 3.5 3.5l1.4 4.4z"/><path d="M17.5 14.5l-3 3"/>', "Witcher", 2),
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
      '<span class="al-brand-plate al-mark" aria-hidden="true"></span><span class="al-brand-name"><span class="wz-wm">Wiedzmin</span><small>il Continente \u00b7 <span data-wz-ic="y">gdr play by forum</span></small></span>';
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
      /* scheda di Wiedzmin: una pagina del registro di un viandante. Ritratto, dati, le nove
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
        '<div class="ex-ds-id"><p class="ex-ds-k"><b>Registro dei viandanti</b><span>Pagina ' + num + "</span>" +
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
      el.setAttribute("aria-label", "Cerca su Wiedzmin");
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
        '<header class="al-sec-head"><span class="al-kick">Registro del Crocevia</span><h2 class="al-h2">Il Continente, in cifre</h2></header>' +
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
      ["f65123467", "I Regni del Nord", "III"],
      ["f65123473", "Le Terre Antiche", "IV"],
      ["f65123475", "Nilfgaard", "V"],
      ["f65123477", "Strade e confini", "VI"],
      ["f65123479", "Fuori dal gioco", "VII"],
      ["al-registry", "Il Continente, in cifre", "\u2726"],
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
      a.setAttribute("aria-label", "I personaggi di Wiedzmin");
      a.innerHTML =
        '<div class="al-side-head"><span>I personaggi di Wiedzmin</span><button type="button" class="al-side-x" aria-label="Chiudi">&times;</button></div><div class="al-cast-body"><p class="al-muted">Caricamento…</p></div>';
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
        '</span><div class="av-pop-tt"><small>Wiedzmin · ' +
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
        "</b> personaggi su Wiedzmin</p>" +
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
   WIEDZMIN - i dettagli
   Il medaglione nella barra (cambia tema: l'argento della notte, l'acciaio del giorno, e ogni
   tanto vibra), icone a linea, il calendario del Continente (la luna vera di stanotte e le
   feste dell'anno elfico), il cielo sopra Novigrad e la caccia, chi c'e' alla locanda,
   chi cammina sul Continente, i fuochi fatui, i tiri di dado nei messaggi.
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
    '<svg class="wz-medal-ico" viewBox="0 0 48 48" aria-hidden="true">' +
    '<circle class="r1" cx="24" cy="24" r="21"/><circle class="r2" cx="24" cy="24" r="16.5"/>' +
    '<g class="tk"><path d="M24 3.5v3M24 41.5v3M3.5 24h3M41.5 24h3M9.5 9.5l2.1 2.1M36.4 36.4l2.1 2.1M38.5 9.5l-2.1 2.1M11.6 36.4l-2.1 2.1"/></g>' +
    '<path class="mo" d="M28.5 13.5a10.5 10.5 0 1 0 0 21 8.2 8.2 0 0 1 0-21z"/>' +
    '<path class="sw" d="M24 11v24M21.2 30.5h5.6M24 35l-1.2 2.4h2.4z"/></svg>';
  function themeNames() {
    qa(".al-theme button, .al-theme a").forEach(function (b) {
      var t = isDay() ? "Sguaina l’argento (tema scuro)" : "Sguaina l’acciaio (tema chiaro)";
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
  /* l'anno di gioco lo scrive lo staff nel riquadro (data-wz-year): finche' e' vuoto, si aspetta */
  function year() {
    var box = q("[data-wz-year]"),
      y = box ? String(box.getAttribute("data-wz-year")).replace(/[^0-9]/g, "") : "";
    return y ? y : "";
  }
  function yearTxt() {
    var y = year();
    return y ? "anno " + y : "anno da decidere";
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

  /* ---------- il cielo sopra Novigrad (Open-Meteo, senza chiavi: il tempo vero di Danzica) e la caccia ---------- */
  var WX = [
    [[0], "Sereno", "sun", "moon"],
    [[1, 2], "Qualche nuvola", "partly", "nightc"],
    [[3], "Coperto", "cloud", "cloud"],
    [[45, 48], "Nebbia sul Pontar", "fog", "fog"],
    [[51, 53, 55, 56, 57], "Pioviggine", "rain", "rain"],
    [[61, 63, 65, 66, 67, 80, 81, 82], "Pioggia", "rain", "rain"],
    [[71, 73, 75, 77, 85, 86], "Neve", "snow", "snow"],
    [[95, 96, 99], "Temporale", "storm", "storm"],
  ];
  function hunt(code, day, temp) {
    var mo = moon(new Date());
    if ([95, 96, 99].indexOf(code) >= 0) return ["no", "Temporale: per strada c’è solo chi non ha scelta"];
    if ([45, 48].indexOf(code) >= 0) return ["no", "Nebbia: i necrofagi escono dalle paludi"];
    if (!day && /piena/i.test(mo.name)) return ["no", "Luna piena: notte di licantropi"];
    if ([71, 73, 75, 77, 85, 86].indexOf(code) >= 0) return ["mid", "Neve: tracce fresche, per chi sa leggerle"];
    if (temp != null && temp <= -5) return ["mid", "Gelo: i lupi si avvicinano ai villaggi"];
    if ([61, 63, 65, 66, 67, 80, 81, 82, 51, 53, 55, 56, 57].indexOf(code) >= 0) return ["mid", "Pioggia: le annegatrici risalgono le sponde"];
    if (!day) return ["mid", "Notte: meglio non viaggiare soli"];
    return ["ok", "Strade tranquille, per quanto possono esserlo"];
  }
  function wxPaint(j) {
    var cu = (j && j.current) || {},
      code = +cu.weather_code,
      day = +cu.is_day === 1,
      w = WX.filter(function (x) {
        return x[0].indexOf(code) >= 0;
      })[0] || [[], "Cielo del Nord", "cloud", "cloud"],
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
          x.textContent = "Il barcaiolo non ha ancora risposto";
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
      if (li.getAttribute("data-wz-roll")) return;
      li.setAttribute("data-wz-roll", "1");
      var pid = String(li.id || "").replace(/[^0-9]/g, ""),
        cell = q("tr.center > td.right table.color td", li) || q(".post .right .color td", li);
      if (!cell) return;
      var w = d.createTreeWalker(cell, NodeFilter.SHOW_TEXT),
        nodes = [],
        t;
      while ((t = w.nextNode())) if (/\[\s*tira\s/i.test(t.nodeValue)) nodes.push(t);
      var k = 0;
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
    "Il male è il male. Minore, maggiore, medio: è tutto uguale.",
    "I mostri non leggono i contratti. Li firmano col sangue degli altri.",
    "Ogni strada del Continente porta a una locanda. Quasi tutte, poi, a una palude.",
    "Il medaglione vibra. Non è mai una buona notizia.",
    "Gli dèi ascoltano tutti. Rispondono a pochissimi.",
    "Al Crocevia ci si ferma una notte. Le storie restano più a lungo.",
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

  /* ---------- i fuochi fatui: luci pallide che vagano sopra la palude ---------- */
  function wisps() {
    var cv = q("canvas.wz-wisps");
    if (!cv || cv.getAttribute("data-on")) return;
    cv.setAttribute("data-on", "1");
    var ctx = cv.getContext("2d"),
      W = 0,
      Hh = 0,
      dpr = Math.min(2, window.devicePixelRatio || 1),
      P = [],
      seen = true,
      last = 0;
    function spawn(p) {
      p.x = Math.random() * W;
      p.y = Hh * (0.45 + Math.random() * 0.5);
      p.r = Math.random() * 1.8 + 0.8;
      p.a = Math.random() * 6.28;
      p.s = Math.random() * 0.004 + 0.002;
      p.l = Math.random() * 0.6 + 0.3;
      p.o = Math.random() * 6.28;
      return p;
    }
    function size() {
      var r = cv.getBoundingClientRect();
      W = r.width;
      Hh = r.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(Hh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      P = [];
      var n = Math.max(8, Math.round((W * Hh) / 26000));
      for (var i = 0; i < n; i++) P.push(spawn({}));
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, Hh);
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        if (!RM) {
          p.a += p.s * 6;
          p.x += Math.cos(p.a) * 0.35;
          p.y += Math.sin(p.a * 0.7 + p.o) * 0.25;
          if (p.x < -20 || p.x > W + 20 || p.y < Hh * 0.3 || p.y > Hh + 20) spawn(p);
        }
        var pulse = 0.55 + 0.45 * Math.sin(t * 0.0015 + p.o),
          a = p.l * pulse;
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 9);
        g.addColorStop(0, "rgba(206,236,226," + (a * 0.9).toFixed(3) + ")");
        g.addColorStop(0.25, "rgba(140,205,190," + (a * 0.35).toFixed(3) + ")");
        g.addColorStop(1, "rgba(120,190,180,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 9, 0, 6.283);
        ctx.fill();
      }
    }
    function loop(t) {
      if (seen && t - last > 33) {
        draw(t);
        last = t;
      }
      if (!RM) requestAnimationFrame(loop);
    }
    size();
    draw(0);
    if (!RM) requestAnimationFrame(loop);
    window.addEventListener("resize", function () {
      size();
      draw(performance.now());
    });
    if ("IntersectionObserver" in window)
      new IntersectionObserver(function (e) {
        seen = e[0].isIntersecting;
      }).observe(cv);
  }

  /* ---------- il bosco: tre file di abeti disegnati in codice, dal piu' lontano al piu' vicino ---------- */
  var TREES = ["M-20 420L-20 318L1420 318L1420 420ZM-32 321L-57 319L-45 317L-50 311L-38 308L-51 303L-39 300L-49 295L-40 291L-48 287L-40 283L-43 279L-35 276L-42 270L-36 267L-39 262L-34 259L-37 254L-33 251L-37 246L-34 243L-35 238L-32 235L-33 230L-31 227L-31 221L-30 218L-29 208L-29 218L-29 221L-28 227L-27 230L-28 235L-26 238L-28 243L-25 246L-28 251L-23 254L-26 259L-22 262L-25 267L-17 270L-26 276L-18 279L-23 283L-15 287L-24 291L-15 295L-19 300L-10 303L-17 308L-8 311L-18 317L-6 319L-28 321ZM-6 320L-32 318L-16 314L-28 306L-14 300L-28 293L-18 289L-26 281L-13 276L-22 269L-13 264L-21 256L-13 251L-15 244L-10 238L-15 231L-8 225L-12 219L-7 214L-9 207L-6 201L-7 194L-6 190L-5 182L-5 176L-5 165L-3 176L-2 182L-2 190L-1 194L-1 201L3 207L0 214L3 219L3 225L8 231L1 238L8 244L3 251L13 256L4 264L14 269L3 276L14 281L5 289L17 293L10 300L21 306L14 314L29 318L-1 320ZM15 320L-12 318L6 314L-8 307L2 302L-4 296L8 292L0 285L10 282L0 274L11 270L4 263L11 258L6 252L10 247L8 241L13 236L9 230L14 227L9 219L13 214L12 208L15 204L13 197L15 194L15 186L16 182L17 169L17 182L18 186L18 194L20 197L18 204L21 208L20 214L23 219L20 227L25 230L20 236L25 241L22 247L27 252L23 258L29 263L27 270L35 274L23 282L33 285L26 292L34 296L30 302L40 307L27 314L42 318L19 320ZM51 318L30 316L44 312L31 307L45 304L38 298L44 295L38 289L45 284L39 279L45 275L40 270L47 267L44 261L49 257L46 252L50 248L46 243L50 240L49 234L51 231L50 224L52 220L52 215L52 212L52 197L54 212L54 215L54 220L55 224L55 231L58 234L56 240L59 243L58 248L61 252L57 257L63 261L58 267L65 270L59 275L67 279L60 284L68 289L60 295L72 298L63 304L71 307L61 312L72 316L55 318ZM82 320L64 318L73 315L64 311L72 308L69 304L76 300L71 296L76 293L70 289L76 286L75 282L79 279L76 274L81 271L77 267L81 264L78 260L81 256L79 252L82 250L81 245L82 242L83 238L83 235L85 220L84 235L85 238L85 242L87 245L86 250L88 252L87 256L90 260L87 264L90 267L88 271L94 274L89 279L95 282L90 286L98 289L92 293L100 296L93 300L101 304L93 308L102 311L93 315L103 318L85 320ZM108 322L88 320L102 316L86 311L101 308L91 302L100 298L93 293L100 290L95 284L103 282L96 275L105 271L100 267L106 263L101 258L105 253L102 249L106 246L104 240L107 236L106 231L109 227L108 222L109 219L109 213L110 210L109 198L111 210L112 213L112 219L113 222L113 227L115 231L113 236L116 240L115 246L119 249L116 253L121 258L116 263L122 267L115 271L122 275L116 282L123 284L122 290L130 293L118 298L129 302L121 308L129 311L123 316L137 320L112 322ZM132 317L108 315L123 309L106 299L122 292L109 283L126 277L113 267L126 260L121 251L128 245L122 234L130 229L126 218L131 213L130 202L133 196L132 186L133 181L136 161L136 181L137 186L138 196L140 202L138 213L144 218L140 229L147 234L141 245L151 251L142 260L152 267L147 277L160 283L152 292L166 299L150 309L169 315L137 317ZM168 323L142 321L154 317L145 308L156 303L148 295L161 289L154 282L165 277L155 269L161 264L157 255L164 250L160 242L165 236L162 229L167 223L165 216L169 211L167 203L168 197L169 189L170 183L169 167L172 183L172 189L173 197L174 203L174 211L176 216L173 223L178 229L175 236L183 242L178 250L183 255L178 264L187 269L179 277L188 282L179 289L193 295L184 303L196 308L186 317L198 321L173 323ZM187 324L168 322L180 317L170 310L181 305L171 298L179 294L175 286L184 281L177 274L184 269L179 262L184 258L182 250L186 244L184 238L187 234L187 226L188 222L189 206L189 222L190 226L190 234L192 238L191 244L195 250L191 258L196 262L193 269L200 274L194 281L201 286L197 294L205 298L199 305L210 310L197 317L209 322L190 324ZM217 316L195 314L210 311L199 305L210 302L201 296L209 292L201 287L209 283L207 278L213 275L209 269L214 266L210 260L215 257L211 251L216 248L214 242L216 239L216 233L217 229L217 224L218 220L220 211L219 220L220 224L220 229L222 233L221 239L223 242L223 248L226 251L223 257L227 260L224 266L230 269L224 275L230 278L224 283L232 287L225 292L234 296L229 302L240 305L232 311L243 314L221 316ZM233 319L214 317L224 312L212 304L225 298L215 291L227 286L218 278L225 272L223 266L230 261L226 253L231 248L228 240L232 236L230 227L233 222L233 214L234 211L236 194L236 211L237 214L237 222L239 227L238 236L242 240L239 248L244 253L243 261L249 266L243 272L250 278L244 286L254 291L243 298L254 304L244 312L256 317L237 319ZM267 315L253 313L262 311L256 305L262 301L254 297L262 294L258 288L264 286L259 280L263 277L263 272L266 268L264 263L267 260L265 255L267 252L267 247L268 243L268 230L269 243L269 247L270 252L271 255L270 260L272 263L271 268L275 272L272 277L278 280L272 286L279 288L275 294L280 297L275 301L283 305L275 311L282 313L269 315ZM288 326L270 324L283 320L275 315L282 312L277 306L284 302L278 297L284 292L279 287L284 284L283 278L285 275L284 269L287 265L286 260L288 257L288 251L289 247L289 232L290 247L291 251L291 257L293 260L293 265L295 269L293 275L297 278L295 284L300 287L296 292L300 297L296 302L305 306L296 312L306 315L296 320L306 324L291 326ZM314 323L293 321L307 316L298 308L307 304L298 296L306 293L303 284L311 280L304 272L310 268L304 260L311 256L308 248L313 244L310 236L313 230L312 224L314 218L314 212L315 206L315 192L317 206L317 212L317 218L319 224L318 230L321 236L319 244L323 248L322 256L326 260L323 268L328 272L324 280L331 284L324 293L333 296L327 304L336 308L325 316L341 321L318 323ZM350 323L326 321L338 316L327 306L341 300L334 292L343 287L335 278L344 271L340 263L347 258L341 249L347 243L345 234L349 229L347 220L349 213L350 205L351 200L352 184L353 200L355 205L355 213L358 220L355 229L359 234L359 243L364 249L359 258L365 263L359 271L368 278L361 287L375 292L362 300L379 306L368 316L379 321L355 323ZM383 326L361 324L374 320L361 312L372 307L364 300L377 294L368 287L378 282L371 275L377 271L373 262L379 257L374 250L380 244L378 238L382 232L380 225L383 220L381 213L383 207L384 201L384 196L384 181L386 196L387 201L387 207L388 213L387 220L390 225L389 232L393 238L390 244L394 250L392 257L396 262L392 271L398 275L393 282L404 287L392 294L402 300L395 307L409 312L396 320L406 324L387 326ZM401 322L386 320L397 316L385 311L394 308L387 302L395 298L389 293L395 289L393 284L397 281L394 274L398 272L396 265L400 262L396 256L399 253L398 247L401 243L400 238L401 233L401 229L402 225L403 213L403 225L404 229L404 233L406 238L405 243L407 247L406 253L408 256L407 262L410 265L407 272L411 274L407 281L413 284L410 289L416 293L408 298L416 302L409 308L417 311L413 316L422 320L404 322ZM419 328L405 326L413 324L409 320L414 317L408 314L416 313L410 309L414 306L412 303L415 300L412 297L417 295L414 291L417 289L415 285L418 283L415 280L417 278L417 274L418 272L417 268L418 266L418 262L419 259L419 256L419 254L421 244L420 254L420 256L420 259L421 262L421 266L422 268L421 272L423 274L422 278L425 280L423 283L426 285L422 289L427 291L425 295L428 297L424 300L427 303L423 306L429 309L425 313L432 314L425 317L431 320L425 324L432 326L421 328ZM444 319L416 317L434 311L421 303L437 297L418 289L430 283L422 275L437 271L429 261L440 256L430 248L438 241L433 234L440 229L437 220L441 214L439 206L443 200L442 192L444 187L444 179L445 172L445 160L447 172L448 179L448 187L450 192L450 200L453 206L451 214L455 220L453 229L460 234L454 241L462 248L456 256L464 261L460 271L470 275L455 283L472 289L458 297L477 303L461 311L482 317L449 319ZM462 324L440 322L454 318L444 309L457 303L447 295L455 291L450 282L458 276L453 268L458 263L454 255L461 249L458 241L462 236L461 228L462 221L463 214L464 209L464 195L466 209L467 214L467 221L469 228L467 236L472 241L470 249L474 255L470 263L480 268L473 276L479 282L476 291L486 295L474 303L489 309L478 318L491 322L467 324ZM500 324L469 322L483 315L478 305L488 296L482 287L494 280L483 269L493 262L486 251L496 243L490 233L497 228L493 215L498 207L497 198L500 192L500 180L501 174L503 155L503 174L504 180L505 192L508 198L507 207L511 215L509 228L516 233L510 243L518 251L512 262L523 269L516 280L527 287L513 296L527 305L522 315L537 322L505 324ZM535 325L515 323L529 320L519 314L529 310L518 304L526 301L522 295L529 292L522 286L530 283L527 277L532 274L526 268L531 265L529 259L532 255L531 250L534 247L534 240L535 237L535 231L536 228L535 216L537 228L538 231L538 237L540 240L538 247L542 250L540 255L544 259L541 265L547 268L543 274L548 277L542 283L549 286L543 292L552 295L544 301L555 304L544 310L557 314L547 320L557 323L538 325ZM559 323L541 321L549 318L546 312L555 307L549 303L556 300L549 293L555 289L551 284L555 282L555 275L558 272L556 266L558 263L557 257L559 254L559 248L560 245L562 229L561 245L562 248L562 254L564 257L563 263L566 266L563 272L567 275L564 282L569 284L565 289L571 293L566 300L573 303L570 307L577 312L569 318L580 321L562 323ZM573 315L547 313L560 309L556 305L567 300L556 296L567 293L558 287L567 284L558 278L566 275L559 270L566 265L561 261L568 257L565 252L571 249L566 243L570 240L569 235L573 230L570 226L573 222L572 217L574 214L573 208L574 205L574 194L576 205L576 208L576 214L578 217L577 222L580 226L577 230L581 235L579 240L583 243L580 249L585 252L580 257L585 261L582 265L591 270L585 275L593 278L584 284L594 287L587 293L596 296L583 300L597 305L583 309L598 313L577 315ZM593 316L567 314L585 310L568 302L583 298L575 290L586 285L579 277L587 273L581 265L588 260L584 253L589 249L587 240L592 236L588 228L592 224L591 216L593 212L593 203L594 199L596 184L596 199L597 203L597 212L599 216L598 224L601 228L598 236L604 240L600 249L606 253L601 260L611 265L606 273L614 277L607 285L617 290L604 298L615 302L608 310L619 314L597 316ZM617 323L598 321L610 317L598 310L611 305L600 300L611 296L604 290L611 286L603 279L612 276L607 269L613 265L606 259L612 255L609 248L615 245L611 238L614 234L613 228L616 224L615 217L617 214L616 207L618 203L618 197L618 193L620 178L619 193L620 197L620 203L621 207L620 214L623 217L621 224L625 228L622 234L627 238L624 245L628 248L625 255L630 259L627 265L633 269L627 276L636 279L625 286L633 290L627 296L635 300L632 305L642 310L630 317L640 321L621 323ZM631 323L611 321L624 316L615 311L624 307L617 301L623 297L618 290L627 286L618 280L626 276L621 270L627 265L624 259L629 256L627 249L630 245L627 239L631 235L630 229L631 224L632 218L633 213L634 198L634 213L635 218L635 224L636 229L637 235L639 239L637 245L641 249L638 256L643 259L639 265L645 270L639 276L647 280L643 286L650 290L642 297L650 301L644 307L657 311L645 316L656 321L635 323ZM665 315L634 313L649 308L637 298L655 293L644 283L656 276L646 268L657 262L653 254L662 248L654 239L662 232L657 224L662 218L662 209L664 203L665 194L666 188L668 174L668 188L670 194L670 203L673 209L672 218L675 224L672 232L678 239L673 248L681 254L679 262L689 268L679 276L689 283L678 293L696 298L682 308L698 313L670 315ZM694 325L677 323L688 319L677 313L689 309L676 302L688 297L681 292L689 287L684 281L690 277L685 271L690 266L687 260L692 256L687 250L692 246L690 239L694 235L691 229L693 225L693 218L694 213L694 208L695 204L696 189L696 204L697 208L697 213L698 218L697 225L700 229L698 235L702 239L700 246L704 250L700 256L705 260L701 266L706 271L701 277L709 281L701 287L710 292L702 297L711 302L705 309L714 313L706 319L716 323L698 325ZM731 316L706 314L722 309L705 299L716 292L711 284L720 278L716 269L726 263L720 254L727 249L723 239L728 233L725 224L729 218L729 209L731 202L731 194L732 188L733 172L735 188L735 194L735 202L739 209L737 218L741 224L738 233L745 239L739 249L749 254L742 263L754 269L742 278L752 284L747 292L757 299L748 309L763 314L736 316ZM749 322L732 320L741 317L732 310L744 306L733 299L744 295L736 289L743 284L740 278L746 273L741 268L746 263L742 257L746 252L745 247L748 242L746 236L748 231L747 226L749 222L749 215L750 212L750 200L751 212L752 215L752 222L753 226L753 231L754 236L754 242L756 247L754 252L758 257L756 263L760 268L756 273L763 278L757 284L763 289L757 295L766 299L759 306L766 310L762 317L770 320L752 322ZM770 319L749 317L764 312L753 306L762 301L757 295L766 290L757 283L766 278L761 272L766 269L763 261L767 256L765 250L768 246L767 238L770 234L769 227L770 223L771 216L771 212L772 199L773 212L774 216L773 223L775 227L774 234L777 238L775 246L778 250L778 256L783 261L778 269L783 272L778 278L787 283L781 290L787 295L781 301L790 306L784 312L792 317L774 319ZM797 324L776 322L787 317L776 307L788 300L778 292L790 284L782 277L790 271L785 262L793 257L790 247L795 241L793 231L796 225L795 216L797 210L797 201L798 197L800 178L800 197L801 201L802 210L804 216L803 225L806 231L806 241L810 247L806 257L811 262L805 271L816 277L810 284L820 292L812 300L824 307L811 317L822 322L801 324ZM822 316L800 314L814 310L800 305L815 301L802 295L813 291L803 285L814 281L810 275L816 272L810 266L818 262L812 256L819 251L815 246L820 242L817 236L820 232L818 227L821 222L821 217L823 213L823 207L823 204L823 192L825 204L825 207L825 213L827 217L827 222L830 227L827 232L832 236L828 242L832 246L829 251L836 256L831 262L836 266L831 272L838 275L833 281L841 285L836 291L845 295L835 301L849 305L836 310L847 314L826 316ZM848 328L823 326L839 321L821 315L838 310L823 304L837 300L829 293L841 289L832 283L841 278L833 272L840 269L835 261L844 257L839 250L846 246L838 240L844 234L843 229L847 224L845 218L848 215L846 207L849 202L849 197L850 193L849 179L851 193L852 197L852 202L854 207L852 215L856 218L855 224L859 229L855 234L860 240L859 246L865 250L859 257L868 261L858 269L871 272L863 278L873 283L864 289L875 293L862 300L877 304L865 310L878 315L868 321L884 326L853 328ZM881 323L857 321L869 318L861 312L874 309L863 303L873 300L862 294L874 291L866 285L876 281L865 275L877 272L870 266L876 263L873 257L878 254L875 248L879 244L876 239L880 236L878 230L881 227L880 221L882 217L882 212L883 208L885 196L884 208L884 212L885 217L886 221L885 227L888 230L886 236L889 239L888 244L893 248L889 254L894 257L890 263L899 266L891 272L898 275L891 281L900 285L893 291L907 294L897 300L908 303L896 309L912 312L897 318L908 321L885 323ZM912 329L897 327L906 323L899 320L908 317L901 313L906 310L900 306L906 304L904 299L908 296L904 292L910 290L907 286L910 283L907 279L910 277L908 272L910 269L910 265L911 263L911 258L912 256L911 252L912 249L913 245L913 241L913 234L914 241L914 245L914 249L915 252L915 256L916 258L915 263L918 265L915 269L918 272L917 277L920 279L916 283L920 286L918 290L922 292L920 296L924 299L919 304L927 306L920 310L928 313L920 317L930 320L919 323L931 327L915 329ZM930 314L917 312L924 308L919 304L924 301L919 296L926 292L922 287L927 284L923 279L928 275L924 270L928 267L926 262L929 258L927 254L929 251L929 245L930 243L930 237L931 233L931 224L932 233L932 237L933 243L934 245L933 251L935 254L934 258L937 262L935 267L938 270L936 275L940 279L936 284L941 287L936 292L944 296L938 301L944 304L936 308L944 312L932 314ZM951 314L925 312L937 308L924 300L936 295L929 287L942 281L930 275L943 270L932 262L941 256L935 250L943 244L937 237L947 232L941 224L946 220L942 212L949 206L944 199L949 193L947 187L950 180L950 174L951 168L951 161L952 155L952 145L954 155L954 161L955 168L956 174L955 180L958 187L956 193L960 199L957 206L963 212L960 220L965 224L958 232L969 237L960 244L971 250L964 256L974 262L961 270L972 275L963 281L976 287L965 295L979 300L967 308L979 312L955 314ZM968 326L943 324L959 320L945 311L959 305L950 298L961 291L953 284L962 280L953 271L963 266L959 258L966 252L962 244L967 239L964 231L968 226L967 217L969 212L969 204L970 198L972 184L972 198L973 204L973 212L975 217L975 226L978 231L976 239L982 244L975 252L983 258L978 266L987 271L977 280L989 284L984 291L995 298L987 305L999 311L984 320L996 324L973 326ZM987 323L955 321L970 314L965 305L981 300L967 289L976 283L968 272L977 266L969 256L978 251L974 240L982 235L977 224L983 218L980 208L985 202L981 192L986 185L985 176L987 169L988 160L989 155L988 137L990 155L991 160L991 169L994 176L993 185L995 192L996 202L1000 208L996 218L1003 224L996 235L1004 240L999 251L1006 256L1001 266L1014 272L998 283L1014 289L1008 300L1021 305L1005 314L1018 321L992 323ZM1007 315L993 313L1000 311L994 307L1000 305L997 301L1003 299L999 295L1003 293L998 289L1004 287L1001 283L1005 282L1001 277L1005 275L1003 272L1007 269L1004 266L1006 263L1005 260L1007 258L1006 254L1008 251L1007 248L1008 245L1008 232L1009 245L1009 248L1009 251L1010 254L1010 258L1012 260L1010 263L1012 266L1012 269L1015 272L1011 275L1015 277L1012 282L1017 283L1013 287L1019 289L1013 293L1018 295L1015 299L1022 301L1013 305L1020 307L1016 311L1024 313L1010 315ZM1043 321L1013 319L1026 314L1023 307L1034 302L1023 294L1036 289L1026 281L1038 275L1025 268L1037 263L1028 255L1038 249L1034 242L1039 236L1033 229L1039 224L1037 216L1041 211L1037 203L1042 199L1040 191L1043 186L1042 178L1044 172L1044 165L1045 159L1045 144L1046 159L1047 165L1047 172L1049 178L1048 186L1051 191L1048 199L1053 203L1050 211L1055 216L1050 224L1056 229L1052 236L1058 242L1054 249L1062 255L1052 263L1062 268L1057 275L1065 281L1054 289L1069 294L1061 302L1073 307L1060 314L1072 319L1048 321ZM1058 323L1029 321L1045 316L1026 308L1042 303L1028 295L1049 289L1037 282L1051 276L1040 268L1052 262L1040 255L1052 251L1041 242L1051 238L1044 229L1052 224L1049 216L1055 212L1050 203L1056 197L1053 190L1057 186L1056 177L1058 172L1059 164L1060 159L1062 146L1062 159L1063 164L1063 172L1065 177L1064 186L1068 190L1065 197L1070 203L1068 212L1074 216L1069 224L1075 229L1072 238L1081 242L1068 251L1080 255L1070 262L1082 268L1070 276L1084 282L1075 289L1088 295L1080 303L1094 308L1080 316L1101 321L1064 323ZM1076 323L1053 321L1063 316L1061 308L1070 304L1061 296L1070 290L1063 283L1071 279L1067 271L1072 266L1068 258L1074 254L1072 246L1075 240L1074 233L1076 228L1075 221L1077 217L1076 204L1078 217L1079 221L1080 228L1082 233L1081 240L1084 246L1081 254L1086 258L1083 266L1088 271L1085 279L1093 283L1086 290L1095 296L1085 304L1097 308L1089 316L1096 321L1079 323ZM1094 318L1076 316L1089 313L1078 305L1087 300L1080 295L1090 290L1083 284L1090 280L1083 273L1090 268L1086 262L1091 257L1088 251L1092 248L1090 241L1093 236L1092 230L1094 226L1094 219L1095 215L1097 203L1096 215L1096 219L1097 226L1099 230L1098 236L1101 241L1098 248L1101 251L1099 257L1103 262L1101 268L1107 273L1102 280L1109 284L1102 290L1111 295L1104 300L1112 305L1107 313L1117 316L1097 318ZM1117 317L1101 315L1108 312L1106 307L1111 304L1107 299L1113 295L1108 291L1114 288L1108 283L1114 280L1111 275L1115 271L1113 267L1116 263L1113 259L1116 255L1115 251L1117 248L1116 243L1117 240L1117 235L1118 231L1119 218L1119 231L1119 235L1120 240L1121 243L1120 248L1122 251L1122 255L1124 259L1121 263L1125 267L1122 271L1126 275L1123 280L1129 283L1123 288L1129 291L1124 295L1133 299L1124 304L1133 307L1124 312L1133 315L1120 317ZM1132 320L1100 318L1115 313L1107 306L1124 302L1108 295L1120 291L1110 284L1120 280L1112 272L1127 267L1116 261L1127 256L1118 249L1126 246L1122 238L1130 233L1123 226L1130 223L1127 215L1132 210L1129 204L1132 199L1132 192L1133 187L1133 181L1134 177L1135 160L1136 177L1137 181L1137 187L1139 192L1139 199L1142 204L1140 210L1144 215L1141 223L1146 226L1143 233L1148 238L1144 246L1152 249L1144 256L1153 261L1144 267L1155 272L1145 280L1159 284L1148 291L1164 295L1148 302L1166 306L1151 313L1172 318L1138 320ZM1151 321L1127 319L1139 316L1132 308L1144 303L1133 297L1141 291L1137 285L1145 281L1139 274L1146 270L1142 263L1147 258L1144 252L1149 248L1146 240L1149 235L1148 229L1150 225L1149 218L1151 212L1151 206L1152 201L1151 190L1153 201L1154 206L1154 212L1155 218L1156 225L1158 229L1156 235L1159 240L1156 248L1161 252L1159 258L1164 263L1158 270L1165 274L1158 281L1167 285L1161 291L1170 297L1160 303L1172 308L1161 316L1175 319L1154 321ZM1168 329L1150 327L1162 322L1147 313L1159 307L1154 299L1163 293L1156 286L1163 282L1159 272L1164 266L1162 259L1167 253L1163 245L1167 240L1166 232L1168 227L1168 218L1169 212L1169 198L1171 212L1172 218L1173 227L1175 232L1173 240L1177 245L1175 253L1179 259L1178 266L1183 272L1177 282L1187 286L1178 293L1185 299L1178 307L1188 313L1178 322L1191 327L1172 329ZM1203 325L1184 323L1197 319L1186 311L1197 306L1186 299L1198 294L1190 288L1198 282L1194 276L1200 271L1195 264L1201 260L1197 252L1202 247L1200 240L1202 237L1202 229L1204 225L1204 217L1204 213L1205 198L1206 213L1206 217L1207 225L1209 229L1208 237L1211 240L1208 247L1213 252L1211 260L1216 264L1210 271L1217 276L1214 282L1221 288L1214 294L1223 299L1212 306L1223 311L1216 319L1224 323L1207 325ZM1222 326L1208 324L1215 319L1209 313L1216 310L1211 303L1218 299L1214 293L1219 289L1216 282L1220 278L1217 272L1220 268L1219 261L1222 258L1221 251L1223 247L1222 241L1223 236L1225 224L1225 236L1225 241L1226 247L1227 251L1226 258L1229 261L1227 268L1230 272L1228 278L1232 282L1230 289L1235 293L1230 299L1237 303L1230 310L1239 313L1230 319L1241 324L1225 326ZM1255 326L1228 324L1243 319L1233 310L1244 303L1238 296L1250 289L1238 281L1249 275L1242 267L1250 262L1247 252L1252 247L1248 238L1254 233L1253 224L1255 217L1255 209L1257 204L1257 190L1259 204L1260 209L1260 217L1264 224L1263 233L1267 238L1263 247L1267 252L1263 262L1271 267L1265 275L1276 281L1269 289L1278 296L1268 303L1280 310L1273 319L1285 324L1260 326ZM1278 326L1258 324L1268 322L1260 317L1268 313L1264 310L1271 306L1266 302L1274 300L1269 295L1276 291L1270 287L1276 285L1272 280L1275 276L1273 272L1276 270L1275 265L1277 263L1276 257L1278 255L1278 250L1279 246L1279 243L1280 239L1281 231L1280 239L1281 243L1281 246L1282 250L1282 255L1283 257L1282 263L1286 265L1283 270L1286 272L1283 276L1288 280L1285 285L1290 287L1286 291L1293 295L1285 300L1292 302L1289 306L1296 310L1287 313L1298 317L1290 322L1301 324L1282 326ZM1299 315L1277 313L1288 309L1280 301L1291 298L1278 289L1293 285L1281 277L1293 273L1285 266L1295 262L1285 254L1293 249L1290 242L1296 236L1290 230L1295 225L1293 218L1297 213L1295 206L1298 200L1297 194L1299 189L1300 182L1300 176L1302 163L1302 176L1303 182L1302 189L1304 194L1304 200L1306 206L1305 213L1309 218L1307 225L1312 230L1306 236L1313 242L1306 249L1316 254L1307 262L1318 266L1308 273L1318 277L1311 285L1325 289L1312 298L1326 301L1312 309L1327 313L1303 315ZM1331 318L1315 316L1325 312L1318 308L1324 305L1320 300L1328 297L1323 292L1329 289L1323 284L1328 281L1323 276L1327 272L1326 268L1329 265L1326 260L1330 258L1328 253L1331 249L1329 245L1331 241L1330 237L1332 233L1332 229L1332 226L1333 216L1333 226L1334 229L1334 233L1335 237L1334 241L1335 245L1334 249L1337 253L1335 258L1338 260L1336 265L1340 268L1336 272L1342 276L1338 281L1342 284L1337 289L1345 292L1341 297L1347 300L1338 305L1347 308L1340 312L1346 316L1334 318ZM1368 329L1348 327L1359 324L1350 320L1363 317L1354 313L1360 309L1355 305L1363 302L1356 298L1362 295L1359 291L1365 288L1361 284L1366 281L1362 277L1366 273L1364 269L1367 266L1366 262L1369 259L1367 255L1369 252L1369 248L1370 245L1371 233L1371 245L1371 248L1372 252L1373 255L1372 259L1374 262L1372 266L1375 269L1374 273L1376 277L1374 281L1378 284L1373 288L1379 291L1375 295L1382 298L1376 302L1385 305L1378 309L1386 313L1378 317L1386 320L1379 324L1387 327L1372 329ZM1392 330L1380 328L1386 326L1379 322L1386 320L1380 317L1388 315L1381 312L1388 309L1385 306L1388 304L1385 301L1389 299L1385 295L1389 293L1386 290L1389 287L1388 284L1391 282L1389 279L1391 277L1390 274L1392 272L1391 268L1392 267L1392 263L1392 261L1394 248L1393 261L1393 263L1394 267L1395 268L1394 272L1395 274L1395 277L1397 279L1395 282L1397 284L1397 287L1399 290L1396 293L1400 295L1397 299L1402 301L1397 304L1403 306L1397 309L1404 312L1399 315L1406 317L1398 320L1408 322L1400 326L1406 328L1394 330ZM1419 328L1404 326L1414 323L1406 319L1413 315L1408 311L1413 307L1409 303L1416 299L1409 295L1414 292L1410 287L1416 284L1413 279L1417 275L1415 271L1417 269L1416 263L1419 261L1418 255L1419 252L1419 248L1420 245L1422 234L1421 245L1421 248L1421 252L1423 255L1422 261L1424 263L1424 269L1426 271L1424 275L1428 279L1424 284L1430 287L1425 292L1432 295L1428 299L1433 303L1427 307L1435 311L1428 315L1434 319L1430 323L1436 326L1422 328Z", "M-20 420L-20 360L1420 360L1420 420ZM-33 366L-56 364L-41 358L-60 350L-42 346L-58 337L-40 332L-50 324L-37 319L-47 311L-37 306L-48 297L-39 293L-46 284L-39 279L-44 271L-37 267L-42 257L-35 252L-37 244L-33 239L-35 231L-33 227L-33 218L-31 211L-31 204L-31 200L-30 184L-29 200L-29 204L-28 211L-26 218L-26 227L-24 231L-26 239L-22 244L-26 252L-21 257L-23 267L-17 271L-24 279L-16 284L-23 293L-15 297L-20 306L-10 311L-19 319L-5 324L-16 332L-6 337L-12 346L2 350L-12 358L2 364L-27 366ZM-8 366L-29 364L-15 360L-32 353L-21 348L-29 342L-19 337L-22 332L-14 327L-23 321L-16 316L-23 310L-15 307L-20 300L-12 296L-17 289L-11 286L-16 279L-11 275L-13 268L-9 264L-10 257L-8 254L-9 247L-8 242L-8 236L-7 232L-7 219L-6 232L-5 236L-5 242L-4 247L-4 254L-2 257L-4 264L0 268L-2 275L1 279L-0 286L5 289L-2 296L6 300L0 307L6 310L4 316L12 321L3 327L15 332L2 337L13 342L7 348L17 353L3 360L19 364L-4 366ZM38 357L11 355L26 349L13 342L25 338L16 329L31 325L17 317L29 311L18 304L32 298L22 291L31 287L24 279L34 273L27 266L34 260L32 253L36 248L33 241L37 236L35 228L38 222L37 215L39 211L39 203L40 196L42 182L41 196L42 203L42 211L44 215L44 222L46 228L44 236L48 241L45 248L50 253L47 260L52 266L46 273L54 279L49 287L56 291L49 298L62 304L49 311L62 317L55 325L64 329L55 338L69 342L53 349L72 355L43 357ZM68 371L46 369L59 363L52 354L62 349L54 340L64 334L54 325L62 319L57 310L63 305L60 296L65 290L63 281L67 275L65 266L67 261L68 252L69 247L71 231L71 247L72 252L72 261L74 266L74 275L76 281L74 290L79 296L77 305L83 310L77 319L84 325L79 334L89 340L78 349L89 354L82 363L92 369L72 371ZM111 367L87 365L101 360L86 354L101 350L94 344L103 341L95 334L104 330L97 323L108 318L96 313L106 309L98 303L108 298L103 292L108 287L104 282L110 277L107 272L111 268L109 261L111 257L110 251L112 246L112 241L113 237L113 220L115 237L115 241L115 246L117 251L116 257L120 261L118 268L121 272L118 277L123 282L119 287L125 292L120 298L128 303L123 309L132 313L126 318L134 323L124 330L135 334L124 341L135 344L125 350L141 354L125 360L138 365L116 367ZM144 363L115 361L135 356L125 349L137 344L125 337L139 332L130 326L139 321L129 314L136 309L134 302L142 297L138 290L142 285L140 278L144 274L142 267L144 261L145 255L146 249L145 235L147 249L148 255L149 261L151 267L150 274L153 278L151 285L155 290L153 297L161 302L153 309L163 314L157 321L168 326L153 332L166 337L155 344L168 349L158 356L179 361L149 363ZM168 359L144 357L159 353L148 347L158 343L151 337L163 333L155 327L162 323L156 316L162 311L160 306L166 301L161 296L166 292L163 286L166 282L164 276L167 271L166 265L168 261L168 255L169 251L170 240L170 251L171 255L171 261L173 265L172 271L174 276L174 282L177 286L176 292L180 296L176 301L181 306L176 311L185 316L175 323L185 327L181 333L190 337L180 343L189 347L183 353L193 357L172 359ZM199 370L178 368L191 362L178 353L190 348L184 338L192 332L184 324L193 319L188 309L195 302L190 294L196 289L194 280L197 275L196 265L199 259L199 251L200 245L202 232L202 245L203 251L203 259L205 265L206 275L209 280L206 289L213 294L208 302L214 309L209 319L216 324L208 332L221 338L212 348L224 353L216 362L229 368L203 370ZM224 365L202 363L213 357L207 350L217 344L209 336L218 331L212 323L220 316L213 309L221 304L217 295L221 289L220 282L223 276L221 268L223 263L224 255L225 249L227 233L226 249L227 255L227 263L229 268L228 276L231 282L231 289L235 295L230 304L238 309L235 316L241 323L231 331L239 336L235 344L247 350L237 357L251 363L227 365ZM261 365L229 363L247 358L238 351L251 345L240 338L254 333L241 326L255 321L244 314L253 309L247 302L254 296L250 290L257 285L252 277L259 273L254 265L260 260L257 253L261 247L258 241L261 236L261 229L262 224L262 216L263 211L262 195L264 211L265 216L266 224L267 229L266 236L269 241L267 247L271 253L268 260L275 265L269 273L276 277L269 285L277 290L274 296L283 302L272 309L282 314L275 321L286 326L274 333L286 338L276 345L289 351L279 358L299 363L266 365ZM291 368L266 366L277 361L267 352L278 346L269 338L281 332L277 323L287 319L279 309L287 305L282 295L289 289L284 281L289 274L287 267L291 260L289 252L292 247L291 238L293 231L294 219L295 231L296 238L296 247L298 252L297 260L302 267L299 274L305 281L300 289L306 295L301 305L312 309L302 319L312 323L303 332L319 338L304 346L317 352L306 361L323 366L296 368ZM333 361L311 359L324 354L314 345L325 340L319 332L328 326L320 319L327 312L325 305L330 299L326 292L330 287L328 279L331 272L331 265L332 260L333 252L334 246L333 234L335 246L336 252L336 260L338 265L337 272L341 279L339 287L343 292L341 299L346 305L342 312L349 319L341 326L353 332L344 340L352 345L343 354L354 359L336 361ZM372 369L354 367L363 364L355 357L363 352L354 347L367 343L360 337L367 333L359 327L368 323L361 317L369 313L364 306L368 302L366 296L371 293L368 286L371 283L370 276L372 272L371 266L373 263L373 256L373 252L376 237L375 252L375 256L375 263L377 266L376 272L378 276L378 283L381 286L377 293L381 296L377 302L383 306L381 313L386 317L382 323L389 327L382 333L391 337L382 343L394 347L383 352L395 357L386 364L394 367L376 369ZM416 359L392 357L403 352L395 347L405 343L396 338L408 334L401 328L411 323L404 319L411 316L405 309L411 305L408 300L413 296L409 290L415 287L411 281L415 276L413 271L416 267L415 262L417 259L417 252L417 248L417 236L418 248L419 252L419 259L421 262L420 267L422 271L421 276L424 281L423 287L427 290L423 296L428 300L424 305L429 309L427 316L433 319L428 323L437 328L429 334L437 338L429 343L441 347L427 352L442 357L420 359ZM447 366L425 364L435 358L426 352L437 347L432 340L443 335L431 328L439 322L434 315L440 311L437 303L444 298L440 291L444 286L442 279L445 273L444 267L447 262L446 255L448 251L448 243L449 238L449 225L450 238L451 243L451 251L453 255L452 262L455 267L453 273L457 279L453 286L459 291L455 298L462 303L456 311L464 315L460 322L467 328L463 335L473 340L459 347L471 352L461 358L475 364L452 366ZM491 357L465 355L479 351L471 344L481 340L471 333L483 329L474 321L484 317L479 310L486 306L479 299L485 295L482 287L488 284L482 276L488 272L485 265L489 261L488 254L490 250L489 242L491 237L491 231L492 226L492 214L493 226L494 231L494 237L496 242L494 250L497 254L496 261L500 265L496 272L500 276L497 284L504 287L499 295L504 299L499 306L508 310L500 317L508 321L504 329L512 333L503 340L514 344L504 351L518 355L495 357ZM514 370L502 368L508 364L502 360L510 357L503 353L510 349L505 345L511 341L507 337L511 334L509 329L513 326L509 322L512 318L510 314L513 310L512 306L514 302L513 298L514 295L514 291L515 288L516 273L516 288L516 291L516 295L517 298L517 302L518 306L518 310L520 314L519 318L522 322L520 326L523 329L519 334L524 337L522 341L527 345L523 349L529 353L520 357L528 360L521 364L528 368L517 370ZM536 364L511 362L522 358L512 352L523 347L515 341L526 337L519 331L527 327L522 320L532 317L521 310L532 306L522 300L532 296L527 289L533 284L529 279L534 275L530 268L535 265L534 258L536 253L535 247L537 242L537 237L537 232L537 221L539 232L540 237L540 242L542 247L541 253L544 258L542 265L545 268L542 275L548 279L545 284L551 289L546 296L553 300L545 306L553 310L546 317L555 320L550 327L561 331L553 337L563 341L549 347L569 352L554 358L565 362L541 364ZM573 367L545 365L558 358L549 345L561 339L549 325L565 316L551 305L563 298L555 285L568 275L562 265L570 256L567 244L570 236L570 224L573 216L573 204L574 195L575 176L577 195L578 204L579 216L583 224L581 236L587 244L581 256L588 265L586 275L595 285L584 298L596 305L592 316L604 325L595 339L607 345L593 358L612 365L578 367ZM595 366L578 364L587 362L580 358L589 356L583 352L590 349L585 345L590 343L587 339L593 337L586 332L593 329L589 326L593 324L590 320L594 317L591 313L594 311L592 307L594 305L594 301L595 299L594 294L596 291L596 288L596 286L597 278L597 286L598 288L598 291L599 294L599 299L600 301L599 305L602 307L600 311L603 313L600 317L605 320L601 324L604 326L600 329L605 332L603 337L608 339L604 343L610 345L602 349L609 352L603 356L611 358L604 362L613 364L598 366ZM645 364L621 362L638 358L624 354L634 350L627 345L636 342L629 337L636 333L631 329L638 326L634 321L640 317L636 313L642 308L638 304L641 301L638 296L642 293L641 288L644 284L643 280L645 277L644 271L645 267L646 263L646 260L646 251L647 260L648 263L648 267L649 271L649 277L651 280L649 284L652 288L650 293L654 296L651 301L656 304L651 308L658 313L654 317L660 321L654 326L661 329L656 333L663 337L657 342L663 345L658 350L669 354L656 358L670 362L649 364ZM685 359L655 357L675 352L663 344L677 338L663 331L673 327L668 318L677 314L669 305L677 300L671 292L680 288L674 279L681 275L677 266L682 262L680 253L684 248L683 240L685 236L686 228L686 223L688 205L689 223L690 228L689 236L692 240L690 248L693 253L691 262L696 266L693 275L700 279L694 288L702 292L694 300L703 305L698 314L709 318L699 327L713 331L697 338L713 344L701 352L717 357L690 359ZM732 371L708 369L725 366L711 360L723 356L716 350L726 347L715 341L726 337L719 331L726 327L720 322L728 318L724 312L729 309L727 303L731 300L729 293L731 289L731 284L733 280L733 274L734 271L733 260L735 271L736 274L736 280L738 284L738 289L740 293L737 300L741 303L739 309L744 312L742 318L749 322L740 327L747 331L743 337L753 341L745 347L757 350L743 356L760 360L744 366L758 369L737 371ZM782 359L759 357L771 352L754 340L769 334L757 323L770 316L764 307L775 298L766 290L776 282L772 273L778 265L774 256L781 248L778 239L781 232L781 222L783 216L782 205L784 197L785 181L786 197L787 205L788 216L790 222L790 232L793 239L789 248L795 256L792 265L797 273L795 282L804 290L793 298L802 307L796 316L810 323L803 334L816 340L805 352L820 357L787 359ZM830 367L807 365L819 358L807 350L822 343L809 334L823 327L812 319L823 313L818 303L827 296L819 288L827 280L824 272L828 265L826 257L829 252L828 241L830 236L830 226L831 220L832 204L833 220L834 226L834 236L837 241L834 252L838 257L836 265L843 272L838 280L845 288L838 296L849 303L842 313L849 319L843 327L855 334L843 343L859 350L842 358L857 365L834 367ZM865 364L839 362L856 357L845 348L854 341L846 333L854 328L849 319L860 313L853 305L861 298L855 290L861 284L859 276L864 270L862 261L865 256L865 247L866 242L867 226L868 242L869 247L869 256L872 261L870 270L874 276L873 284L879 290L872 298L880 305L875 313L884 319L877 328L887 333L878 341L891 348L881 357L891 362L869 364ZM905 360L875 358L893 352L876 344L892 340L878 330L898 326L880 316L895 312L881 303L894 297L886 289L897 283L891 275L902 269L891 261L898 255L897 247L902 243L899 233L903 228L901 220L905 214L904 206L906 200L907 192L908 187L909 171L909 187L910 192L910 200L913 206L911 214L915 220L914 228L919 233L915 243L923 247L914 255L922 261L917 269L928 275L919 283L933 289L919 297L929 303L919 312L937 316L923 326L940 330L926 340L942 344L929 352L948 358L912 360ZM930 363L907 361L918 356L909 349L920 345L915 338L925 332L916 326L924 322L918 314L924 309L919 302L925 298L922 291L928 285L924 279L927 274L926 267L929 263L928 255L930 250L930 243L931 240L932 223L933 240L933 243L933 250L936 255L935 263L937 267L935 274L938 279L936 285L943 291L936 298L942 302L940 309L947 314L940 322L949 326L940 332L949 338L946 345L956 349L942 356L955 361L934 363ZM951 357L935 355L943 351L932 345L944 343L938 336L947 333L939 327L945 323L940 318L948 313L944 309L948 304L944 299L950 295L947 290L950 287L949 281L951 278L950 272L951 268L952 263L952 258L954 244L953 258L954 263L954 268L955 272L954 278L957 281L956 287L959 290L957 295L960 299L959 304L963 309L958 313L967 318L959 323L965 327L963 333L970 336L962 343L969 345L959 351L971 355L954 357ZM999 359L968 357L984 352L974 343L987 337L971 328L987 321L980 314L994 308L984 299L991 294L985 285L992 280L987 270L994 264L990 256L997 250L995 241L998 235L997 227L999 222L1000 212L1001 207L1003 191L1003 207L1005 212L1004 222L1007 227L1005 235L1011 241L1008 250L1015 256L1010 264L1017 270L1010 280L1021 285L1011 294L1021 299L1014 308L1026 314L1015 321L1030 328L1016 337L1033 343L1019 352L1043 357L1005 359ZM1043 370L1018 368L1029 364L1019 357L1032 353L1021 346L1035 340L1024 334L1033 330L1027 323L1038 318L1031 312L1040 307L1029 300L1039 296L1033 289L1038 285L1034 278L1041 273L1038 266L1042 262L1040 255L1043 250L1042 244L1044 238L1044 232L1044 228L1046 216L1046 228L1047 232L1047 238L1049 244L1048 250L1051 255L1050 262L1053 266L1050 273L1055 278L1049 285L1056 289L1051 296L1060 300L1052 307L1063 312L1053 318L1064 323L1056 330L1067 334L1058 340L1072 346L1060 353L1070 357L1056 364L1076 368L1048 370ZM1076 368L1057 366L1066 363L1059 357L1068 353L1062 348L1069 345L1064 339L1070 334L1069 330L1073 326L1071 321L1074 317L1072 312L1075 308L1074 303L1076 299L1076 294L1077 290L1076 278L1078 290L1079 294L1079 299L1081 303L1080 308L1083 312L1082 317L1085 321L1081 326L1086 330L1082 334L1089 339L1084 345L1091 348L1085 353L1095 357L1088 363L1095 366L1079 368ZM1114 368L1092 366L1105 363L1093 357L1104 353L1097 348L1107 344L1101 338L1111 335L1104 329L1111 325L1103 320L1109 317L1107 310L1113 307L1109 301L1113 296L1111 292L1114 288L1113 282L1115 278L1115 273L1116 269L1115 255L1117 269L1118 273L1118 278L1120 282L1119 288L1122 292L1120 296L1124 301L1121 307L1125 310L1121 317L1127 320L1122 325L1132 329L1122 335L1130 338L1126 344L1135 348L1126 353L1139 357L1125 363L1138 366L1118 368ZM1157 357L1123 355L1140 349L1128 340L1148 335L1137 326L1147 320L1139 312L1149 306L1143 297L1150 292L1144 283L1150 276L1147 268L1153 264L1151 254L1156 249L1154 240L1158 234L1157 225L1159 220L1159 205L1161 220L1162 225L1162 234L1164 240L1163 249L1167 254L1166 264L1170 268L1164 276L1172 283L1170 292L1180 297L1169 306L1181 312L1171 320L1181 326L1175 335L1188 340L1176 349L1194 355L1162 357ZM1188 370L1158 368L1178 360L1162 352L1179 345L1160 336L1180 330L1164 320L1175 313L1171 304L1183 298L1174 288L1184 283L1176 272L1184 265L1183 256L1186 249L1185 240L1187 234L1188 224L1190 217L1193 202L1193 217L1194 224L1195 234L1198 240L1196 249L1201 256L1198 265L1206 272L1199 283L1207 288L1199 298L1214 304L1200 313L1214 320L1203 330L1219 336L1206 345L1229 352L1209 360L1232 368L1194 370ZM1225 370L1195 368L1212 363L1199 355L1210 348L1206 341L1220 337L1209 328L1221 324L1211 315L1221 310L1215 302L1222 298L1219 289L1225 283L1219 276L1224 272L1223 263L1226 258L1226 250L1227 246L1226 232L1229 246L1230 250L1230 258L1232 263L1231 272L1234 276L1234 283L1238 289L1233 298L1242 302L1236 310L1242 315L1237 324L1249 328L1239 337L1249 341L1238 348L1251 355L1247 363L1262 368L1230 370ZM1249 363L1231 361L1243 357L1233 352L1242 347L1235 342L1243 338L1235 332L1242 327L1240 322L1245 319L1240 313L1247 309L1242 303L1246 299L1244 293L1248 289L1247 283L1249 279L1248 274L1250 270L1250 264L1251 261L1250 249L1252 261L1252 264L1253 270L1254 274L1253 279L1255 283L1254 289L1258 293L1255 299L1259 303L1256 309L1262 313L1255 319L1263 322L1259 327L1266 332L1261 338L1268 342L1260 347L1268 352L1258 357L1271 361L1253 363ZM1273 361L1248 359L1259 353L1251 346L1261 341L1254 332L1267 327L1253 319L1267 315L1261 306L1267 300L1263 292L1268 286L1266 279L1271 274L1266 266L1272 261L1270 252L1272 246L1272 239L1274 234L1274 226L1275 219L1275 202L1277 219L1278 226L1277 234L1280 239L1278 246L1281 252L1281 261L1286 266L1281 274L1286 279L1283 286L1290 292L1283 300L1295 306L1288 315L1298 319L1284 327L1297 332L1288 341L1304 346L1293 353L1308 359L1278 361ZM1318 372L1298 370L1309 366L1299 361L1310 357L1303 353L1312 350L1304 345L1312 342L1308 336L1313 333L1311 328L1316 325L1313 320L1317 316L1313 311L1316 307L1315 303L1318 300L1316 295L1318 291L1319 286L1319 283L1321 273L1320 283L1321 286L1321 291L1322 295L1321 300L1324 303L1324 307L1327 311L1324 316L1328 320L1325 325L1329 328L1325 333L1332 336L1328 342L1335 345L1326 350L1334 353L1330 357L1340 361L1327 366L1340 370L1321 372ZM1347 372L1329 370L1339 367L1333 361L1341 357L1335 352L1342 349L1337 343L1342 341L1337 335L1343 330L1339 326L1344 323L1342 317L1346 312L1343 308L1346 304L1345 299L1347 295L1347 290L1348 286L1348 274L1349 286L1350 290L1350 295L1351 299L1350 304L1352 308L1351 312L1354 317L1353 323L1358 326L1353 330L1357 335L1353 341L1360 343L1355 349L1364 352L1355 357L1364 361L1355 367L1365 370L1350 372ZM1368 368L1337 366L1352 360L1347 353L1361 346L1342 339L1359 334L1350 326L1362 321L1350 312L1360 307L1356 298L1362 293L1358 285L1366 279L1361 271L1366 266L1366 258L1369 253L1368 244L1369 239L1370 221L1371 239L1372 244L1372 253L1375 258L1375 266L1379 271L1375 279L1380 285L1377 293L1383 298L1377 307L1386 312L1384 321L1393 326L1378 334L1391 339L1382 346L1394 353L1385 360L1404 366L1373 368ZM1393 367L1354 365L1379 356L1362 343L1377 332L1372 320L1386 312L1374 297L1387 287L1378 275L1386 266L1383 252L1390 245L1384 230L1390 221L1390 207L1394 196L1393 185L1395 174L1397 157L1398 174L1399 185L1399 196L1402 207L1402 221L1408 230L1401 245L1410 252L1406 266L1416 275L1405 287L1416 297L1415 312L1427 320L1412 332L1427 343L1415 356L1434 365L1399 367ZM1423 368L1405 366L1415 363L1407 359L1415 356L1409 352L1419 348L1410 344L1418 342L1410 337L1418 335L1413 330L1420 328L1414 323L1419 320L1416 316L1420 314L1418 309L1421 307L1419 302L1422 300L1421 295L1423 293L1422 288L1423 284L1424 281L1424 278L1426 265L1425 278L1426 281L1426 284L1427 288L1426 293L1428 295L1427 300L1430 302L1428 307L1432 309L1428 314L1433 316L1429 320L1434 323L1429 328L1435 330L1431 335L1438 337L1433 342L1442 344L1432 348L1444 352L1434 356L1444 359L1433 363L1445 366L1426 368Z", "M-20 420L-20 404L1420 404L1420 420ZM-32 409L-53 407L-39 402L-51 397L-38 393L-48 388L-38 384L-50 379L-41 375L-46 369L-39 366L-44 360L-38 357L-41 351L-36 347L-40 341L-34 338L-37 332L-33 328L-36 322L-32 320L-33 313L-32 310L-31 304L-31 300L-30 288L-29 300L-29 304L-29 310L-27 313L-27 320L-25 322L-25 328L-22 332L-25 338L-20 341L-25 347L-19 351L-24 357L-17 360L-21 366L-14 369L-20 375L-12 379L-20 384L-11 388L-17 393L-5 397L-16 402L-2 407L-28 409ZM35 402L-4 400L20 395L9 386L26 380L9 371L23 365L9 357L22 352L18 342L30 337L18 327L28 322L25 313L33 307L27 298L33 293L30 284L33 278L33 269L35 262L36 255L37 249L38 232L39 249L40 255L40 262L43 269L42 278L45 284L43 293L50 298L46 307L52 313L48 322L57 327L49 337L58 342L46 352L59 357L56 365L69 371L54 380L68 386L51 395L73 400L41 402ZM101 400L74 398L86 395L81 388L92 383L83 378L92 373L85 368L93 364L89 358L96 355L88 348L95 344L90 338L97 335L94 328L98 324L96 318L99 314L99 308L102 305L100 298L102 294L102 288L103 284L103 269L104 284L105 288L105 294L106 298L105 305L108 308L107 314L110 318L109 324L113 328L108 335L114 338L110 344L116 348L110 355L119 358L115 364L124 368L111 373L121 378L115 383L123 388L112 395L128 398L105 400ZM159 413L138 411L150 408L140 401L149 397L138 391L148 387L145 381L152 376L145 371L153 368L148 361L154 358L149 352L155 348L151 342L157 337L153 332L158 327L156 322L158 317L158 312L160 308L160 302L161 298L160 286L162 298L162 302L163 308L165 312L164 317L166 322L164 327L168 332L166 337L171 342L165 348L172 352L166 358L174 361L169 368L176 371L170 376L176 381L173 387L185 391L170 397L182 401L170 408L183 411L163 413ZM193 402L154 400L181 389L150 374L177 365L162 349L182 338L171 323L186 315L171 297L184 288L176 272L186 261L182 246L191 236L187 221L192 211L192 195L195 185L196 162L199 185L201 195L202 211L206 221L203 236L211 246L203 261L215 272L209 288L221 297L208 315L225 323L211 338L228 349L213 365L242 374L217 389L244 400L200 402ZM259 404L228 402L248 394L236 385L249 376L237 367L251 360L241 350L252 342L248 333L257 327L251 315L258 307L252 298L257 290L255 281L258 274L260 263L261 257L263 239L263 257L264 263L266 274L268 281L265 290L271 298L270 307L276 315L270 327L276 333L272 342L281 350L273 360L286 367L278 376L291 385L277 394L295 402L265 404ZM346 407L306 405L324 398L314 389L333 381L318 372L338 367L316 356L333 350L319 340L338 335L321 324L334 316L327 308L337 301L334 292L343 285L333 276L340 268L338 260L343 253L340 244L344 237L345 227L347 221L347 211L348 207L349 189L350 207L352 211L352 221L354 227L354 237L358 244L354 253L360 260L356 268L362 276L359 285L367 292L358 301L367 308L357 316L370 324L367 335L378 340L360 350L377 356L367 367L386 372L375 381L394 389L374 398L398 405L353 407ZM401 406L361 404L385 398L369 390L384 384L374 376L389 371L375 362L388 357L379 348L392 342L382 334L395 328L385 321L396 315L391 307L399 300L393 293L399 286L395 279L401 273L399 265L402 258L402 251L403 246L404 228L405 246L407 251L407 258L411 265L409 273L413 279L409 286L416 293L411 300L419 307L415 315L423 321L417 328L428 334L418 342L431 348L422 357L435 362L419 371L441 376L424 384L440 390L420 398L445 404L408 406ZM480 404L450 402L471 397L455 388L467 382L455 373L467 369L457 359L471 354L465 344L475 338L465 330L475 324L472 316L477 310L474 301L478 296L478 287L480 281L481 272L482 266L483 248L484 266L486 272L486 281L489 287L488 296L492 301L489 310L496 316L490 324L500 330L489 338L500 344L494 354L505 359L495 369L513 373L500 382L519 388L499 397L522 402L486 404ZM517 411L492 409L506 406L495 400L508 396L501 392L508 388L497 383L506 379L502 374L512 371L502 366L511 363L506 357L511 354L507 348L512 344L511 340L515 336L513 331L516 327L513 322L516 319L516 314L518 310L518 305L518 301L518 290L519 301L520 305L520 310L522 314L520 319L523 322L522 327L524 331L522 336L527 340L523 344L528 348L525 354L530 357L525 363L534 366L526 371L537 374L529 379L540 383L528 388L541 392L532 396L544 400L527 406L543 409L521 411ZM577 414L541 412L558 404L544 394L567 388L548 376L562 369L548 358L562 350L559 340L573 333L560 322L569 316L565 304L572 297L564 286L573 278L570 268L575 260L572 250L575 244L576 232L579 225L578 214L580 208L581 192L581 208L583 214L583 225L586 232L583 244L588 250L585 260L591 268L588 278L596 286L588 297L597 304L593 316L603 322L595 333L608 340L594 350L610 358L596 369L615 376L599 388L620 394L597 404L621 412L584 414ZM617 404L581 402L601 394L576 385L599 378L580 368L602 360L594 351L610 344L597 333L612 327L601 316L612 308L604 299L615 292L607 282L614 275L610 264L616 257L615 247L617 239L618 230L620 224L621 204L622 224L624 230L624 239L627 247L626 257L632 264L626 275L633 282L630 292L637 299L632 308L641 316L634 327L646 333L633 344L651 351L637 360L652 368L638 378L661 385L644 394L667 402L625 404ZM666 404L636 402L650 398L634 389L653 385L642 376L659 372L645 363L656 358L646 350L656 346L653 337L663 333L656 325L663 318L658 312L664 306L661 299L666 292L664 286L666 280L667 273L668 268L669 254L670 268L671 273L671 280L674 286L672 292L676 299L673 306L680 312L674 318L683 325L678 333L684 337L679 346L690 350L682 358L692 363L680 372L699 376L685 385L699 389L691 398L708 402L672 404ZM715 401L689 399L702 394L691 386L707 382L695 374L708 368L701 361L710 354L704 348L710 342L706 335L711 330L708 322L714 316L712 309L714 303L713 297L715 292L715 284L716 279L718 266L718 279L719 284L720 292L722 297L720 303L723 309L721 316L727 322L723 330L731 335L724 342L733 348L724 354L735 361L728 368L735 374L732 382L745 386L734 394L747 399L720 401ZM757 405L727 403L742 395L723 382L738 372L735 362L749 355L737 341L749 333L741 321L753 313L743 300L752 292L745 280L754 269L751 259L756 249L754 238L758 230L757 218L759 209L761 192L762 209L763 218L763 230L767 238L764 249L770 259L768 269L774 280L769 292L779 300L775 313L785 321L768 333L783 341L778 355L794 362L772 372L791 382L774 395L795 403L763 405ZM810 409L782 407L801 402L778 393L797 388L789 378L801 373L792 363L803 358L795 349L803 343L795 334L805 329L799 320L805 314L801 305L807 300L806 291L810 284L808 276L811 271L811 262L812 256L813 237L814 256L815 262L816 271L817 276L816 284L821 291L818 300L825 305L817 314L825 320L819 329L829 334L825 343L833 349L823 358L836 363L828 373L839 378L827 388L847 393L827 402L848 407L816 409ZM846 405L818 403L834 398L824 392L837 389L824 381L837 376L824 370L837 365L830 359L839 354L834 348L841 344L835 337L842 333L837 325L844 321L840 314L845 309L841 303L844 299L844 292L847 287L846 281L847 277L849 260L849 277L850 281L850 287L852 292L852 299L855 303L852 309L857 314L853 321L858 325L855 333L863 337L857 344L862 348L858 354L865 359L857 365L870 370L857 376L870 381L863 389L874 392L862 398L874 403L850 405ZM928 414L901 412L916 407L899 398L916 392L907 385L920 378L905 371L921 364L909 357L922 351L911 344L920 337L915 330L922 323L919 316L924 311L922 303L926 296L924 289L927 283L926 275L929 270L928 262L930 256L931 243L931 256L932 262L932 270L934 275L934 283L937 289L935 296L940 303L937 311L942 316L938 323L946 330L942 337L950 344L942 351L953 357L942 364L955 371L943 378L957 385L945 392L962 398L941 407L958 412L933 414ZM1004 405L968 403L989 394L971 385L987 380L974 368L993 362L978 351L991 344L986 334L996 326L986 316L995 310L991 299L1001 293L997 282L1002 274L999 265L1003 259L1002 247L1005 240L1005 230L1007 225L1009 207L1009 225L1010 230L1011 240L1014 247L1012 259L1018 265L1013 274L1022 282L1014 293L1025 299L1017 310L1031 316L1022 326L1034 334L1027 344L1041 351L1027 362L1041 368L1021 380L1042 385L1027 394L1044 403L1011 405ZM1039 407L1001 405L1020 399L1010 392L1028 387L1013 379L1027 374L1012 366L1028 361L1015 354L1026 348L1022 341L1033 336L1025 328L1034 324L1025 315L1032 309L1028 302L1037 298L1031 289L1038 283L1034 276L1038 272L1038 263L1041 257L1040 250L1041 245L1043 228L1043 245L1044 250L1045 257L1047 263L1046 272L1049 276L1046 283L1051 289L1047 298L1054 302L1050 309L1057 315L1053 324L1061 328L1051 336L1063 341L1055 348L1069 354L1061 361L1074 366L1054 374L1073 379L1058 387L1078 392L1059 399L1079 405L1046 407ZM1106 416L1077 414L1091 408L1079 400L1096 394L1082 387L1098 382L1084 373L1095 369L1084 360L1095 355L1091 346L1100 341L1092 333L1101 328L1097 319L1103 313L1098 306L1104 300L1103 292L1107 287L1104 279L1107 274L1107 265L1108 260L1109 246L1110 260L1111 265L1112 274L1114 279L1113 287L1117 292L1115 300L1120 306L1118 313L1125 319L1120 328L1128 333L1120 341L1128 346L1120 355L1131 360L1120 369L1140 373L1126 382L1145 387L1130 394L1146 400L1124 408L1150 414L1113 416ZM1175 416L1146 414L1160 409L1147 403L1159 398L1154 392L1167 388L1155 381L1166 378L1158 371L1171 367L1160 360L1171 355L1160 349L1168 346L1166 339L1174 334L1168 328L1173 323L1168 317L1172 312L1172 306L1175 301L1174 296L1176 292L1176 285L1177 281L1177 267L1179 281L1180 285L1180 292L1182 296L1181 301L1184 306L1181 312L1186 317L1184 323L1188 328L1185 334L1193 339L1185 346L1194 349L1185 355L1197 360L1187 367L1198 371L1192 378L1203 381L1192 388L1207 392L1193 398L1210 403L1195 409L1212 414L1181 416ZM1229 416L1192 414L1213 408L1200 400L1217 395L1201 386L1220 379L1205 372L1222 366L1208 357L1222 352L1211 343L1220 337L1214 329L1221 324L1217 315L1225 309L1221 301L1226 295L1225 287L1229 280L1227 273L1229 266L1229 258L1231 252L1231 236L1233 252L1234 258L1234 266L1236 273L1235 280L1240 287L1236 295L1242 301L1237 309L1246 315L1241 324L1248 329L1240 337L1249 343L1240 352L1254 357L1245 366L1261 372L1243 379L1261 386L1245 395L1264 400L1254 408L1269 414L1235 416ZM1299 402L1270 400L1284 394L1268 387L1283 381L1276 374L1290 368L1272 362L1291 357L1275 349L1290 344L1283 336L1292 332L1282 323L1291 318L1288 310L1296 306L1290 298L1295 292L1294 285L1297 280L1295 272L1299 268L1298 259L1300 253L1300 247L1301 242L1303 226L1303 242L1304 247L1304 253L1306 259L1305 268L1309 272L1308 280L1312 285L1309 292L1315 298L1309 306L1319 310L1309 318L1320 323L1311 332L1325 336L1313 344L1328 349L1314 357L1327 362L1314 368L1334 374L1318 381L1333 387L1320 394L1338 400L1305 402ZM1350 402L1311 400L1333 391L1313 379L1332 371L1319 358L1336 351L1327 337L1345 329L1331 316L1346 307L1335 296L1343 287L1338 275L1348 267L1341 254L1349 245L1346 233L1351 224L1351 212L1353 205L1354 184L1356 205L1357 212L1358 224L1363 233L1358 245L1365 254L1363 267L1372 275L1365 287L1377 296L1368 307L1377 316L1372 329L1387 337L1374 351L1393 358L1370 371L1397 379L1383 391L1406 400L1358 402Z"];
  function trees() {
    qa("[data-wz-trees]").forEach(function (x) {
      if (x.getAttribute("data-on")) return;
      x.setAttribute("data-on", "1");
      x.innerHTML = '<svg viewBox="0 0 1400 420" preserveAspectRatio="xMidYMax slice"><path class="t3" d="' + TREES[0] + '"/><path class="t2" d="' + TREES[1] + '"/><path class="t1" d="' + TREES[2] + '"/></svg>';
    });
  }

  /* ---------- il cartello del Crocevia: le assi oscillano un poco quando passi ---------- */
  function signpost() {
    var sp = q(".wz-post");
    if (!sp || sp.getAttribute("data-on")) return;
    sp.setAttribute("data-on", "1");
    qa(".wz-board", sp).forEach(function (b, i) {
      b.style.setProperty("--i", i);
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
    if (B.id !== "board") return;
    icons();
    calendar();
    weather();
    online();
    census();
    trees();
    wisps();
    signpost();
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
      '<iframe data-p="falo" title="La Locanda: la tagboard di Wiedzmin" hidden></iframe><iframe data-p="msg" title="Messaggi privati" hidden></iframe></div>' +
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

