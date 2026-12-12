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
