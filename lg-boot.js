/* Lilac & Gooseberries - avvio (witcherprove.forumfree.it). Codice di Skylark.
   Si carica per primo dal riquadro "in cima": tema (Acciaio o Pergamena), l'ora del Continente
   e le porte chiuse: chi non ha un account vede solo il portone. */
(function () {
  var H = document.documentElement, t = null, h = new Date().getHours();
  try { t = localStorage.getItem("um:tema"); } catch (e) {}
  if (h < 5) h += 24;
  H.classList.add("um-on", t === "candele" ? "um-candele" : "um-ossidiana");
  H.setAttribute("data-ora", h < 9 ? "alba" : h < 17 ? "giorno" : h < 21 ? "vespro" : "notte");
  var b = document.body;
  if (!b || !/(^|\s)guest(\s|$)/.test(b.className)) return;
  if (/[?&]act=(Login|Reg|Lost_?Pass|Activate|Privacy|Validate|Auth)/i.test(location.search)) return;
  H.classList.add("um-locked");
  var light = t === "candele", acc = light ? "#8e2f36" : "#d8676f";
  var css = document.createElement("style");
  css.textContent =
    "html.um-locked body>*:not(#um-gate){display:none!important}" +
    "html.um-locked,html.um-locked body{overflow:hidden!important;margin:0!important;padding:0!important;background:" + (light ? "#ece8e1" : "#101113") + "!important}" +
    "#um-gate{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;overflow:hidden;font-family:'IBM Plex Mono',monospace;color:" + (light ? "#3a3530" : "#cfcac2") + "}" +
    "#um-gate:before{content:'';position:absolute;inset:-30px;background:url('https://images.unsplash.com/photo-1668605105253-ed4a17efbfbc?auto=format&fit=crop&w=1600&q=60') center/cover;filter:grayscale(1) blur(3px) brightness(" + (light ? "1.25" : ".45") + ");opacity:" + (light ? ".35" : ".9") + "}" +
    "#um-gate:after{content:'';position:absolute;inset:0;background:radial-gradient(60% 55% at 50% 45%,transparent," + (light ? "rgba(236,232,225,.92)" : "rgba(16,17,19,.9)") + ")}" +
    "#um-gate .ug{position:relative;z-index:1;width:min(470px,88vw);padding:42px 38px 34px;text-align:center;border:1px solid " + (light ? "#cfc8bc" : "#33353a") + ";background:" + (light ? "rgba(250,248,244,.92)" : "rgba(20,21,24,.9)") + ";animation:ugIn .9s cubic-bezier(.2,.8,.2,1)}" +
    "#um-gate svg{width:64px;height:64px;fill:none;stroke:" + acc + ";stroke-width:2.2;stroke-linecap:round}" +
    "#um-gate svg circle.f{fill:" + acc + ";stroke:none}" +
    "#um-gate small{display:block;margin-top:16px;font-size:10.5px;letter-spacing:.3em;text-transform:uppercase;color:" + acc + "}" +
    "#um-gate h1{margin:10px 0 0;font:900 46px/.95 'Playfair Display',Georgia,serif;text-transform:uppercase;color:" + (light ? "#16130f" : "#f1ede6") + ";text-shadow:3px 3px 0 " + (light ? "#e2b4b8" : "#7a2a30") + "}" +
    "#um-gate h1 b{display:block;font-size:22px;letter-spacing:.06em}" +
    "#um-gate p{margin:20px 0 24px;font:italic 400 17px/1.6 'Source Serif 4',Georgia,serif}" +
    "#um-gate .ub{display:flex;gap:10px;justify-content:center}" +
    "#um-gate a{display:inline-flex;align-items:center;justify-content:center;min-width:132px;height:42px;font-size:11px;letter-spacing:.22em;text-transform:uppercase;text-decoration:none;color:" + (light ? "#16130f" : "#f1ede6") + ";border:1px solid " + (light ? "#b9b0a3" : "#45484e") + "}" +
    "#um-gate a.on,#um-gate a:hover{background:" + acc + ";color:#fff;border-color:" + acc + "}" +
    "@keyframes ugIn{from{opacity:0;transform:translateY(18px) scale(.98)}}@media (prefers-reduced-motion:reduce){#um-gate .ug{animation:none}}";
  document.head.appendChild(css);
  var g = document.createElement("div");
  g.id = "um-gate";
  g.innerHTML = '<div class="ug"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><path d="M27 73 66 30M66 30l3-9 4 4-9 3M73 73 34 30M34 30l-3-9-4 4 9 3"/><circle class="f" cx="50" cy="68" r="3.6"/><circle class="f" cx="44.5" cy="73.5" r="2.8"/><circle class="f" cx="55.5" cy="73.5" r="2.8"/></svg>' +
    "<small>Il Continente, 1262</small><h1><b>Lilac &amp;</b>Gooseberries</h1>" +
    "<p>Le porte sono chiuse.<br>La strada si sta preparando, e si entra solo su invito.</p>" +
    '<div class="ub"><a class="on" href="/?act=Login">Entra</a><a href="https://accounts.forumfree.it/?act=Reg&amp;cid=1087346">Registrati</a></div></div>';
  b.appendChild(g);
})();
