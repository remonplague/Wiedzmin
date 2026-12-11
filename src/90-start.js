
  /* ======================================================================
     AVVIO
     ====================================================================== */
  function footer() {
    var f = $(".footer");
    var credit = el("div", "um-foot", emblem() + '<p><b>Lilac &amp; Gooseberries</b> · il Continente, ' + ANNO + "</p>" +
      '<p class="um-foot-s">Gioco amatoriale e non ufficiale ispirato alla saga di <i>The Witcher</i> di Andrzej Sapkowski. Sistema: <i>The Witcher - Gioco di Ruolo</i> (R. Talsorian Games), riassunto con parole nostre. ' +
      "Foto da Unsplash. Codice di Skylark.</p><button type=\"button\" class=\"um-theme\"></button>");
    if (f) f.parentNode.insertBefore(credit, f); else d.body.appendChild(credit);
  }
  function start() {
    if (!d.body || H.classList.contains("um-locked")) return;
    H.classList.add("um-on");
    try { var an = $("#um-cfg [data-anno]"); if (an && +an.getAttribute("data-anno")) ANNO = +an.getAttribute("data-anno"); } catch (e) {}
    try { frame(); } catch (e) { if (W.console) console.warn("Lilac & Gooseberries: cornice", e); }
    try { footer(); } catch (e) {}
    $$(".big_list > li[id^=f]").forEach(function (li) { var s = secOf(li.id.slice(1)); if (s && s.col) li.style.setProperty("--c", s.col); });
    var run = [homePage, forumPage, topicPage];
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
