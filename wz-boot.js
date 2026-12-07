/* Wiedzmin - avvio (witcherprove.forumfree.it). Codice di Skylark. Tutti i diritti riservati.
   Si carica per primo dal riquadro "in cima": prepara i dati salvati, il tema e l'ingresso riservato:
   chi non ha un account vede solo il Crocevia, di notte, con la nebbia e un cartello inchiodato al palo. */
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
  H.classList.add('olf-skin', 'inc-skin', 'wz-skin');
  /* tema: l'argento della notte (predefinito) o l'acciaio del giorno */
  try { if (localStorage.getItem('wg-theme') === 'light') H.classList.add('wg-light'); } catch (e) {}
  /* ingresso riservato: chi non ha un account vede solo il Crocevia */
  var b = document.body;
  if (!b || !/(^|\s)guest(\s|$)/.test(b.className)) return;
  if (/[?&]act=(Login|Reg|Lost_?Pass|Activate|Privacy)/i.test(location.search)) return;
  H.classList.add('al-locked');
  var css = document.createElement('style');
  css.textContent =
    '#al-gate{display:none}' +
    'html.al-locked body>*:not(#al-gate){display:none!important}' +
    'html.al-locked body{overflow:hidden!important;padding:0!important;background:#0b0d0c!important}' +
    'html.al-locked body::before,html.al-locked body::after{content:none!important}' +
    'html.al-locked #al-gate{display:block;position:fixed;inset:0;z-index:9;overflow:hidden;background:#0b0d0c;font-family:"Alegreya",Georgia,serif;color:#e6e2d6}' +
    /* il bosco di notte: un sentiero, la nebbia bassa, la luna dietro gli alberi */
    '#al-gate .cv-sky{position:absolute;inset:-4%;background:linear-gradient(180deg,rgba(11,13,12,.5),rgba(11,13,12,.15) 45%,rgba(11,13,12,.95) 100%),url("https://images.unsplash.com/photo-1650464179774-caf42373dc17?w=2000&q=60&auto=format&fit=crop") center 55%/cover no-repeat;filter:grayscale(.5) brightness(.5) contrast(1.12) hue-rotate(-8deg);animation:cv-drift 50s ease-in-out infinite alternate}' +
    '@keyframes cv-drift{from{transform:scale(1.03)}to{transform:scale(1.09) translateY(-1%)}}' +
    '#al-gate .cv-moon{position:absolute;right:16%;top:12%;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle at 42% 40%,#f4f1e6,#cfd3cf 55%,#9ea5a3 100%);box-shadow:0 0 60px 18px rgba(220,230,226,.22),0 0 180px 60px rgba(160,190,185,.12);opacity:.85;filter:blur(.3px)}' +
    '#al-gate .cv-glow{position:absolute;inset:0;background:radial-gradient(ellipse 50% 40% at 50% 92%,rgba(196,150,82,.18),transparent 70%),radial-gradient(ellipse 95% 75% at 50% 45%,transparent 40%,rgba(5,6,6,.88))}' +
    '#al-gate .cv-fog{position:absolute;left:-40%;right:-40%;height:42%;bottom:-4%;background:radial-gradient(ellipse 35% 45% at 25% 60%,rgba(210,220,216,.18),transparent 70%),radial-gradient(ellipse 30% 40% at 65% 55%,rgba(210,220,216,.14),transparent 70%),radial-gradient(ellipse 40% 35% at 90% 70%,rgba(210,220,216,.12),transparent 70%);filter:blur(8px);animation:cv-fog 34s ease-in-out infinite alternate}' +
    '#al-gate .cv-fog.is-2{bottom:10%;height:30%;opacity:.7;animation-duration:46s;animation-direction:alternate-reverse}' +
    '@keyframes cv-fog{to{transform:translateX(14%)}}' +
    '#al-gate .cv-wisp{position:absolute;width:6px;height:6px;border-radius:50%;background:#d6efe7;box-shadow:0 0 14px 6px rgba(150,215,200,.45);opacity:0;animation:cv-wisp 9s ease-in-out infinite}' +
    '#al-gate .cv-wisp:nth-child(1){left:18%;top:70%;animation-delay:.4s}#al-gate .cv-wisp:nth-child(2){left:76%;top:64%;animation-delay:2.6s}#al-gate .cv-wisp:nth-child(3){left:58%;top:80%;animation-delay:5.1s}#al-gate .cv-wisp:nth-child(4){left:32%;top:84%;animation-delay:7s}' +
    '@keyframes cv-wisp{0%,100%{opacity:0;transform:translate(0,0)}30%{opacity:.9}50%{transform:translate(18px,-14px)}70%{opacity:.6}}' +
    '.cv-wisps{position:absolute;inset:0;pointer-events:none}' +
    /* il contenuto: un avviso inchiodato al palo del crocevia */
    '#al-gate .cv-box{position:absolute;left:50%;top:46%;z-index:3;width:min(560px,88vw);transform:translate(-50%,-50%);text-align:center;opacity:0;animation:cv-in 1.6s cubic-bezier(.2,.8,.2,1) .3s forwards}' +
    '@keyframes cv-in{from{opacity:0;transform:translate(-50%,-44%)}to{opacity:1;transform:translate(-50%,-50%)}}' +
    '#al-gate .cv-k{margin:0 0 16px;font:700 12px/1.4 "Alegreya Sans SC","Alegreya Sans",sans-serif;letter-spacing:.3em;color:rgba(230,226,214,.72)}' +
    '#al-gate .cv-k b{color:#d9b56e;font-weight:700}' +
    '#al-gate h1{margin:0;font:400 clamp(52px,9vw,98px)/.95 "Uncial Antiqua",Georgia,serif;color:#eef0ec;letter-spacing:.02em;text-shadow:0 4px 40px rgba(0,0,0,.9),0 0 50px rgba(170,200,196,.18)}' +
    '#al-gate .cv-s{margin:16px 0 0;font:600 17px/1 "Cormorant Garamond",Georgia,serif;font-style:italic;letter-spacing:.12em;color:#c9ced4}' +
    '#al-gate .cv-note{position:relative;margin:26px auto 26px;max-width:430px;padding:20px 26px 18px;background:linear-gradient(180deg,#d8cdb3,#c7b996);color:#2b241a;transform:rotate(-1.2deg);box-shadow:0 18px 40px rgba(0,0,0,.6),inset 0 0 40px rgba(110,80,40,.25);font:italic 400 18px/1.5 "Alegreya",Georgia,serif;text-align:left}' +
    '#al-gate .cv-note::before{content:"";position:absolute;top:8px;left:50%;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#9aa0a3,#3c4144 70%);box-shadow:0 2px 3px rgba(0,0,0,.5)}' +
    '#al-gate .cv-note b{display:block;margin-bottom:6px;font:700 13px/1 "Alegreya Sans SC",sans-serif;font-style:normal;letter-spacing:.22em;color:#6b2a22;text-align:center}' +
    '#al-gate .cv-act{display:flex;gap:12px;justify-content:center}' +
    '#al-gate a.cv-btn{flex:1;max-width:190px;display:inline-block;padding:15px 16px 14px;font:700 14px/1 "Alegreya Sans SC","Alegreya Sans",sans-serif;letter-spacing:.24em;text-decoration:none;color:#e6e2d6;background:rgba(11,13,12,.55);border:1px solid rgba(201,206,212,.4);border-radius:2px;transition:background .25s,color .25s,border-color .25s}' +
    '#al-gate a.cv-btn.is-main{background:linear-gradient(180deg,#e7eaec,#aeb5ba);border-color:#e7eaec;color:#141716}' +
    '#al-gate a.cv-btn:hover{background:#9e3a31;border-color:#9e3a31;color:#f4efe4}' +
    '#al-gate small.cv-f{display:block;margin-top:26px;font:700 11px/1.5 "Alegreya Sans SC",sans-serif;letter-spacing:.2em;color:rgba(230,226,214,.5)}' +
    '@media (prefers-reduced-motion:reduce){#al-gate .cv-sky,#al-gate .cv-fog,#al-gate .cv-wisp{animation:none}#al-gate .cv-box{animation:none;opacity:1}}';
  document.head.appendChild(css);
  var g = document.createElement('div');
  g.id = 'al-gate';
  g.innerHTML = '<div class="cv-sky"></div><div class="cv-moon"></div><div class="cv-glow"></div><div class="cv-fog"></div><div class="cv-fog is-2"></div>' +
    '<div class="cv-wisps" aria-hidden="true"><i class="cv-wisp"></i><i class="cv-wisp"></i><i class="cv-wisp"></i><i class="cv-wisp"></i></div>' +
    '<div class="cv-box"><p class="cv-k">GDR play by forum &middot; <b>The Witcher</b> &middot; personaggi originali</p>' +
    '<h1>Wiedzmin</h1><p class="cv-s">il Crocevia</p>' +
    '<div class="cv-note"><b>Avviso</b>La strada si divide in tre, la nebbia sale dal fosso e sul palo c&rsquo;&egrave; un foglio inchiodato: <i>cercasi gente con fegato, pagamento alla consegna</i>. Per proseguire basta un account: accedi, oppure registrati.</div>' +
    '<div class="cv-act"><a class="cv-btn is-main" href="/?act=Login">Accedi</a>' +
    '<a class="cv-btn" href="https://accounts.forumfree.it/?act=Reg&amp;cid=1087346">Registrati</a></div>' +
    '<small class="cv-f">il Continente &middot; mostri, maghi e witcher &middot; vietato ai minori</small></div>';
  b.appendChild(g);
})();
