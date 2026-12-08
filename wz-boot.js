/* Lilac & Gooseberries - avvio (witcherprove.forumfree.it). Codice di Skylark. Tutti i diritti riservati.
   Si carica per primo dal riquadro "in cima": prepara i dati salvati, il tema e l'ingresso riservato.
   Chi non ha un account vede solo il primo fotogramma: Cintra al tramonto, tra due bande nere,
   con il sottotitolo e le due porte (accedi, registrati). */
(function () {
  /* I dati salvati nel browser prendono il prefisso "wz:", cosi' non si mescolano con quelli
     di altri forum sulle pagine condivise di msg.forumfree.it */
  try {
    var P = /^(wg|al|olf)[-_]/, S = Storage.prototype;
    ['getItem', 'setItem', 'removeItem'].forEach(function (m) {
      var o = S[m];
      S[m] = function (k) {
        var a = [].slice.call(arguments);
        if (typeof k === 'string' && P.test(k)) a[0] = 'wz:' + k;
        return o.apply(this, a);
      };
    });
  } catch (e) {}
  var H = document.documentElement;
  /* segnale per la base di emergenza in "Colori e stili": la grafica completa e' arrivata */
  H.classList.add('olf-skin', 'inc-skin', 'wz-skin', 'lg-skin');
  /* tema: il giorno sulla baia (predefinito, avorio) o la notte (viola scuro). Si cambia dalla barra */
  try {
    /* una volta sola: chi veniva dalla versione precedente (notte predefinita) riparte dal giorno */
    if (!localStorage.getItem('wg-lgv')) { localStorage.removeItem('wg-theme'); localStorage.setItem('wg-lgv', '1'); }
    if (localStorage.getItem('wg-theme') !== 'dark') H.classList.add('wg-light');
  } catch (e) { H.classList.add('wg-light'); }
  /* ingresso riservato: chi non ha un account vede solo il primo fotogramma */
  var b = document.body;
  if (!b || !/(^|\s)guest(\s|$)/.test(b.className)) return;
  if (/[?&]act=(Login|Reg|Lost_?Pass|Activate|Privacy)/i.test(location.search)) return;
  H.classList.add('al-locked');
  var css = document.createElement('style');
  css.textContent =
    '#al-gate{display:none}' +
    'html.al-locked body>*:not(#al-gate){display:none!important}' +
    'html.al-locked body{overflow:hidden!important;padding:0!important;background:#10100f!important}' +
    'html.al-locked body::before,html.al-locked body::after{content:none!important}' +
    'html.al-locked #al-gate{display:block;position:fixed;inset:0;z-index:9;overflow:hidden;background:#10100f;font-family:"EB Garamond",Georgia,serif;color:#f3efe8}' +
    /* il fotogramma: Cintra al tramonto, lenta come un'inquadratura lunga */
    '#al-gate .cv-img{position:absolute;inset:0;background:url("https://images.unsplash.com/photo-1780872316351-5b30ceb42a67?w=2200&q=62&auto=format&fit=crop") center 60%/cover no-repeat;filter:saturate(.82) contrast(1.04) brightness(.86);animation:cv-push 60s ease-in-out infinite alternate}' +
    '@keyframes cv-push{from{transform:scale(1.02)}to{transform:scale(1.1) translate(-1%,-1%)}}' +
    '#al-gate .cv-tint{position:absolute;inset:0;background:linear-gradient(180deg,rgba(39,34,29,.18),rgba(39,34,29,.05) 40%,rgba(16,16,15,.78) 100%),radial-gradient(ellipse 80% 60% at 30% 40%,rgba(179,182,189,.22),transparent 70%)}' +
    /* le bande nere del cinema, che si aprono all'ingresso */
    '#al-gate .cv-bar{position:absolute;left:0;right:0;height:11vh;background:#10100f;z-index:2;animation:cv-bar 1.8s cubic-bezier(.7,0,.2,1) forwards}' +
    '#al-gate .cv-bar.is-t{top:0;transform-origin:top}#al-gate .cv-bar.is-b{bottom:0;transform-origin:bottom}' +
    '@keyframes cv-bar{from{height:50vh}to{height:11vh}}' +
    '#al-gate .cv-tc{position:absolute;top:calc(11vh - 30px);left:28px;z-index:3;font:600 11px/1 "Manrope",sans-serif;letter-spacing:.28em;text-transform:uppercase;color:rgba(243,239,232,.62)}' +
    '#al-gate .cv-tc b{color:#c9cbd0;font-weight:700}' +
    '#al-gate .cv-tc.is-r{left:auto;right:28px}' +
    '#al-gate .cv-box{position:absolute;left:7vw;bottom:calc(11vh + 6vh);z-index:3;width:min(640px,86vw);opacity:0;animation:cv-in 1.4s cubic-bezier(.2,.8,.2,1) 1.2s forwards}' +
    '@keyframes cv-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}' +
    '#al-gate .cv-k{margin:0 0 18px;font:700 11px/1.4 "Manrope",sans-serif;letter-spacing:.32em;text-transform:uppercase;color:rgba(243,239,232,.78)}' +
    '#al-gate .cv-k i{display:inline-block;width:28px;height:1px;margin:0 10px 3px;background:#b9bcc6;vertical-align:middle}' +
    '#al-gate h1{margin:0;font:400 clamp(46px,7.6vw,104px)/.92 "Cormorant Garamond",Georgia,serif;letter-spacing:-.01em;color:#f8f5ef;text-shadow:0 6px 50px rgba(16,16,15,.55)}' +
    '#al-gate h1 em{font-style:italic;color:#c9cbd0}' +
    '#al-gate .cv-sub{display:inline-block;margin:22px 0 0;padding:8px 14px 9px;background:rgba(16,16,15,.72);font:italic 400 19px/1.4 "EB Garamond",Georgia,serif;color:#f3efe8}' +
    '#al-gate .cv-sub::before{content:"\\2014\\00a0"}' +
    '#al-gate .cv-act{display:flex;gap:12px;margin-top:28px;flex-wrap:wrap}' +
    '#al-gate a.cv-btn{display:inline-block;padding:15px 26px 14px;font:700 12px/1 "Manrope",sans-serif;letter-spacing:.24em;text-transform:uppercase;text-decoration:none;color:#f3efe8;background:rgba(16,16,15,.45);border:1px solid rgba(220,222,230,.55);transition:background .25s,color .25s,border-color .25s}' +
    '#al-gate a.cv-btn.is-main{background:#f3efe8;border-color:#f3efe8;color:#1d1c1b}' +
    '#al-gate a.cv-btn:hover{background:#7f9a3e;border-color:#7f9a3e;color:#fff}' +
    '#al-gate small.cv-f{position:absolute;left:0;right:0;bottom:calc(11vh/2 - 6px);z-index:3;text-align:center;font:600 10px/1.4 "Manrope",sans-serif;letter-spacing:.3em;text-transform:uppercase;color:rgba(243,239,232,.45)}' +
    '@media (max-width:640px){#al-gate .cv-box{left:6vw;bottom:calc(11vh + 3vh)}#al-gate .cv-tc.is-r{display:none}}' +
    '@media (prefers-reduced-motion:reduce){#al-gate .cv-img,#al-gate .cv-bar{animation:none}#al-gate .cv-box{animation:none;opacity:1}}';
  document.head.appendChild(css);
  var y = new Date().getFullYear() - 700;
  var g = document.createElement('div');
  g.id = 'al-gate';
  g.innerHTML = '<div class="cv-img"></div><div class="cv-tint"></div><div class="cv-bar is-t"></div><div class="cv-bar is-b"></div>' +
    '<p class="cv-tc">Cintra &middot; anno <b>' + y + '</b></p><p class="cv-tc is-r">Scena prima &middot; la baia</p>' +
    '<div class="cv-box"><p class="cv-k">The Witcher<i></i>GDR play by forum<i></i>personaggi originali</p>' +
    '<h1>Lilac <em>&amp;</em> Gooseberries</h1>' +
    '<p class="cv-sub">Cintra &egrave; rinata. Il resto del Continente sta ancora decidendo se esserne felice.</p>' +
    '<div class="cv-act"><a class="cv-btn is-main" href="/?act=Login">Accedi</a>' +
    '<a class="cv-btn" href="https://accounts.forumfree.it/?act=Reg&amp;cid=1087346">Registrati</a></div></div>' +
    '<small class="cv-f">le Sette Case &middot; la Torre Lilla &middot; la Scuola del Leone &middot; vietato ai minori</small>';
  b.appendChild(g);
})();
