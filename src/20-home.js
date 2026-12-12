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
