
  /* ======================================================================
     AVVIO
     ====================================================================== */
  function start() {
    if (!d.body || H.classList.contains("um-locked")) return;
    H.classList.add("um-on");
    try { var an = $("#um-cfg [data-anno]"); if (an && +an.getAttribute("data-anno")) ANNO = +an.getAttribute("data-anno"); } catch (e) {}
    try { frame(); } catch (e) { if (W.console) console.warn("Lilac & Gooseberries: cornice", e); }
    $$(".big_list > li[id^=f]").forEach(function (li) { var s = secOf(li.id.slice(1)); if (s && s.col) li.style.setProperty("--c", s.col); });
    var run = [homePage, forumPage, topicPage, profilePage, pageBand, membersPage, topMenus, partners, credits];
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
