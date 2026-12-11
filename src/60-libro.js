
  /* ======================================================================
     IL TOMO: il manuale come un libro (testi in content/tomo.md), in una pagina o in una finestra
     ====================================================================== */
  var LIBRO = __LIBRO__;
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
