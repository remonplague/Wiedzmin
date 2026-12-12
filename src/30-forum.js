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
