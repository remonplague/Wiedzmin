
  /* ======================================================================
     GLI EFFETTI: il tempo sul Continente (uguale per tutti, cambia ogni sei ore),
     la pioggia, la neve, le braci e la nebbia sulle immagini dei luoghi,
     il pericolo e i mostri di ogni sezione, i sensi da witcher sulla prima pagina
     ====================================================================== */
  var RM = false;
  try { RM = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  /* il cielo sul Continente: [icona, nome, minima, massima, effetto sui luoghi] */
  var CIELO = {
    inverno: [["snow", "Neve leggera", -3, 1, "snow"], ["sun", "Cielo terso e gelo", -8, -2, ""], ["fog", "Nebbia sui fiumi", -2, 2, "mist"], ["wind", "Vento dal nord", -5, 0, ""], ["snow", "Neve fitta", -6, -1, "snow"]],
    primavera: [["rain", "Pioggia sottile", 8, 13, "rain"], ["sun", "Sole tra le nuvole", 12, 18, ""], ["cloud", "Nuvole basse", 9, 14, ""], ["wind", "Vento dal mare", 11, 16, ""], ["fog", "Foschia al mattino", 7, 12, "mist"]],
    estate: [["sun", "Sole pieno", 24, 31, ""], ["bolt", "Temporale sui monti", 19, 25, "rain"], ["sun", "Afa sui campi", 26, 33, ""], ["cloud", "Cielo velato", 21, 27, ""], ["wind", "Brezza dal mare", 20, 26, ""]],
    autunno: [["rain", "Pioggia", 7, 12, "rain"], ["fog", "Nebbia sul Pontar", 5, 10, "mist"], ["wind", "Vento di foglie", 8, 14, ""], ["cloud", "Grigio e quieto", 6, 11, ""], ["sun", "Sole basso e oro", 10, 16, ""]]
  };
  function cielo(now) {
    var st = stagioneDi(now), r = seeded("cielo" + now.toDateString() + Math.floor(now.getHours() / 6)), list = CIELO[st.k] || CIELO.inverno;
    var w = list[Math.floor(r() * list.length)], t = Math.round(w[2] + r() * (w[3] - w[2]));
    return { ic: w[0], n: w[1], t: t, fx: w[4] };
  }
  function luna(now) {
    var syn = 29.530588853, ph = ((now - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 % syn + syn) % syn / syn;
    var names = ["Luna nuova", "Falce crescente", "Primo quarto", "Gibbosa crescente", "Luna piena", "Gibbosa calante", "Ultimo quarto", "Falce calante"];
    return { n: names[Math.round(ph * 8) % 8], p: Math.round((1 - Math.cos(2 * Math.PI * ph)) / 2 * 100), piena: Math.round(ph * 8) % 8 === 4 };
  }
  function isNight(now) { var h = now.getHours(); return h >= 21 || h < 6; }
  /* l'effetto di un luogo: quello suo, ma nei regni del Nord temperato e lungo le strade comanda il cielo di oggi */
  function fxOf(r, now) {
    if (!r) return "";
    var c = cielo(now || new Date());
    if (r.meteo && c.fx) return c.fx;
    return r.fx || "";
  }
  var FXN = { rain: "pioggia", snow: "neve", embers: "braci nel vento", lights: "lucciole", ash: "cenere dei roghi", sparks: "scintille", dust: "polvere e vento", mist: "nebbia" };

  /* le particelle su una tela: pioggia, neve, braci, lucciole, cenere, polvere (la nebbia e' solo CSS) */
  function zoneFx(cv, host, kind, k) {
    if (!cv || RM || !cv.getContext) return;
    var c = cv.getContext("2d"), P = [], Wd = 0, Ht = 0, on = true,
      n = { rain: 140, snow: 90, embers: 46, lights: 34, ash: 70, sparks: 50, dust: 60, mist: 0 }[kind] || 0;
    n = Math.round(n * (k || 1));
    if (!n) return;
    function size() { Wd = cv.width = cv.clientWidth || host.clientWidth; Ht = cv.height = cv.clientHeight || host.clientHeight; }
    size();
    W.addEventListener("resize", size);
    var up = kind === "embers" || kind === "sparks" || kind === "lights";
    function mk(fresh) { return { x: Math.random() * Wd, y: fresh ? Math.random() * Ht : up ? Ht + 10 : -10, r: 0.6 + Math.random() * 1.8, s: 0.3 + Math.random(), w: Math.random() * 6.28, a: 0.2 + Math.random() * 0.6 }; }
    for (var i = 0; i < n; i++) P.push(mk(true));
    if ("IntersectionObserver" in W) new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on) requestAnimationFrame(tick); }).observe(host);
    function tick() {
      if (!on) return;
      c.clearRect(0, 0, Wd, Ht);
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        p.w += 0.02;
        if (kind === "rain") {
          p.x += -1.4 * p.s; p.y += 9 * p.s + 4;
          c.strokeStyle = "rgba(205,214,226," + (p.a * 0.45).toFixed(3) + ")"; c.lineWidth = 1;
          c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + 3, p.y - 14 * p.s - 6); c.stroke();
        } else {
          var col, rr = p.r;
          if (kind === "snow") { p.y += 0.6 * p.s + 0.3; p.x += Math.sin(p.w) * 0.5; col = "236,240,245"; }
          else if (kind === "ash") { p.y += 0.4 * p.s + 0.2; p.x += Math.sin(p.w) * 0.6 + 0.2; col = "176,172,168"; }
          else if (kind === "dust") { p.x += 0.25 * p.s + 0.1; p.y += Math.sin(p.w) * 0.2; col = "226,206,160"; }
          else if (kind === "embers") { p.y -= 0.7 * p.s + 0.3; p.x += Math.sin(p.w * 1.5) * 0.6; col = "255,140,70"; }
          else if (kind === "sparks") { p.y -= 0.4 * p.s + 0.15; p.x += Math.sin(p.w) * 0.4; col = "200,215,255"; }
          else { p.y -= 0.25 * p.s + 0.08; p.x += Math.sin(p.w * 0.7) * 0.7; col = p.r > 1.6 ? "232,255,190" : "210,245,170"; rr = p.r * 1.3; }
          var al = p.a * (up ? 0.55 + 0.45 * Math.sin(p.w * 3) : 0.8);
          c.beginPath();
          c.fillStyle = "rgba(" + col + "," + Math.max(0, al).toFixed(3) + ")";
          c.shadowColor = "rgba(" + col + ",.9)"; c.shadowBlur = up ? 10 : 0;
          c.arc(p.x, p.y, rr, 0, 6.29); c.fill(); c.shadowBlur = 0;
        }
        if (p.y > Ht + 20 || p.y < -20 || p.x < -20 || p.x > Wd + 20) {
          P[i] = mk(false);
          if (kind === "dust") { P[i].x = -5; P[i].y = Math.random() * Ht; }
          if (kind === "rain" || kind === "snow" || kind === "ash") P[i].x = Math.random() * (Wd + 60);
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  /* mette l'effetto su un'immagine: una tela per le particelle e un velo di nebbia */
  function fxOn(host, kind, k) {
    if (!host || !kind || $(".um-fx", host)) return;
    host.classList.add("um-fx-" + kind);
    host.insertAdjacentHTML("beforeend", '<canvas class="um-fx" aria-hidden="true"></canvas><i class="um-fog" aria-hidden="true"></i>');
    zoneFx($(".um-fx", host), host, kind, k);
  }
  /* il pericolo di un luogo: quattro rombi e una parola */
  function pericolo(lv, mini) {
    var s = "";
    for (var i = 1; i <= 4; i++) s += '<i class="' + (i <= lv ? "on" : "") + '"></i>';
    return '<span class="um-dg um-dg-' + lv + (mini ? " um-dg-s" : "") + '" title="Pericolo: ' + PERICOLO[lv] + '"><span class="um-dm">' + s + "</span><b>" + PERICOLO[lv] + "</b></span>";
  }

  /* ---------- i sensi da witcher: tracce nascoste nell'immagine della prima pagina ---------- */
  var TRACCE = [
    [56, 84, "tracks", "Impronte nel fango, a quattro dita: un ghoul, forse due."],
    [80, 46, "claws", "Tre graffi sulla corteccia, troppo larghi per un lupo."],
    [69, 70, "drop", "Sangue scuro e freddo. Non è umano."],
    [50, 34, "eye", "Una luce bassa tra gli alberi, dove non dovrebbe esserci nessuno."]
  ];
  function sensi(hero) {
    var pic = $(".um-hero-img", hero), box = $(".um-hero-t", hero);
    if (!pic || $(".um-sense", pic)) return;
    var clues = TRACCE.map(function (c, i) { return '<span class="um-clue" data-i="' + i + '" style="left:' + c[0] + "%;top:" + c[1] + '%">' + icon(c[2]) + "<em>" + esc(c[3]) + "</em></span>"; }).join("");
    pic.insertAdjacentHTML("beforeend", '<div class="um-sense" aria-hidden="true">' + clues + '</div><div class="um-sense-tags" aria-live="polite">' + clues + '</div><i class="um-sense-ring" aria-hidden="true"></i>');
    if (box) box.insertAdjacentHTML("beforeend", '<button type="button" class="um-sense-btn" aria-pressed="false">' + icon("eye") + '<span><b>Sensi da witcher</b><small>passa sull\'immagine e cerca le tracce</small></span><i class="um-sense-n">0 / ' + TRACCE.length + "</i></button>" +
      '<p class="um-sense-msg" hidden>Tutte le tracce trovate. Qualcuno ha appeso un contratto che fa per te: <a href="' + fHref("sentiero") + '">Il Sentiero ' + icon("arrow") + "</a></p>");
    var btn = $(".um-sense-btn", hero), cnt = $(".um-sense-n", hero), msg = $(".um-sense-msg", hero), found = {};
    function mark(i) {
      if (found[i]) return;
      found[i] = 1;
      $$('.um-clue[data-i="' + i + '"]', pic).forEach(function (x) { x.classList.add("on"); });
      var n = Object.keys(found).length;
      if (cnt) cnt.textContent = n + " / " + TRACCE.length;
      if (n === TRACCE.length && msg) msg.hidden = false;
    }
    function look(x, y) {
      var r = pic.getBoundingClientRect(), lx = x - r.left, ly = y - r.top;
      hero.style.setProperty("--mx", lx + "px");
      hero.style.setProperty("--my", ly + "px");
      TRACCE.forEach(function (c, i) { var dx = (c[0] / 100) * r.width - lx, dy = (c[1] / 100) * r.height - ly; if (dx * dx + dy * dy < 60 * 60) mark(i); });
    }
    pic.addEventListener("pointermove", function (e) { hero.classList.add("um-sensing"); look(e.clientX, e.clientY); });
    pic.addEventListener("pointerleave", function () { if (!hero.classList.contains("um-lit")) hero.classList.remove("um-sensing"); });
    if (btn) btn.addEventListener("click", function () {
      var on = !hero.classList.contains("um-lit");
      hero.classList.toggle("um-lit", on);
      hero.classList.toggle("um-sensing", on);
      btn.setAttribute("aria-pressed", String(on));
      if (on) TRACCE.forEach(function (c, i) { setTimeout(function () { mark(i); }, 500 + i * 450); });
    });
  }
