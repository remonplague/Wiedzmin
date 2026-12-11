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
