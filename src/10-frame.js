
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
