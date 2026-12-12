  /* ======================================================================
     LE GIOCATE: messaggi con il personaggio accanto, il d10 del gioco di ruolo,
     Punti Salute, Resistenza, orologi e la Bisaccia (i tag a portata di clic)
     ====================================================================== */
  function Giocata() { this.pg = {}; this.order = []; this.clocks = {}; }
  Giocata.prototype.get = function (c, key, name) {
    if (!this.pg[key]) {
      var D = c && c.dv ? c.dv : {};
      this.pg[key] = { key: key, c: c, name: name, psMax: D.ps || 0, ps: D.ps || 0, resMax: D.res || 0, res: D.res || 0, ferite: [], known: !!c };
      this.order.push(key);
    }
    return this.pg[key];
  };
  /* il d10: il 10 esplode (si ritira e si somma), l'1 è un fallimento critico (si ritira e si sottrae) */
  function rollD10(rnd) {
    var first = 1 + Math.floor(rnd() * 10), dice = [first], tot = first, kind = "";
    if (first === 10) { kind = "crit"; var x; do { x = 1 + Math.floor(rnd() * 10); dice.push(x); tot += x; } while (x === 10 && dice.length < 6); }
    else if (first === 1) { kind = "fumble"; var y; do { y = 1 + Math.floor(rnd() * 10); dice.push(y); tot -= y; } while (y === 10 && dice.length < 6); tot = Math.max(tot, -10); }
    return { dice: dice, tot: tot, kind: kind };
  }
  function rollN(n, f, rnd) {
    var dice = [], t = 0;
    for (var i = 0; i < n; i++) { var v = 1 + Math.floor(rnd() * f); dice.push(v); t += v; }
    return { dice: dice, tot: t };
  }
  function dieSVG(v, cls) {
    return '<svg class="um-die' + (cls ? " " + cls : "") + '" viewBox="0 0 100 100" aria-label="' + v + '"><path d="M50 4 94 40 80 92H20L6 40Z"/><path class="um-die-l" d="M50 4 30 52 50 66 70 52ZM6 40 30 52M94 40 70 52M50 66v26"/><text x="50" y="58">' + v + "</text></svg>";
  }
  function rollHTML(title, meta, dice, res, note) {
    return '<span class="um-roll um-roll-' + res[0] + '"><span class="um-roll-h"><b>' + esc(title) + "</b>" + (meta ? "<em>" + meta + "</em>" : "") + "</span>" +
      '<span class="um-roll-d">' + dice + "</span>" +
      '<span class="um-roll-o"><strong>' + res[1] + "</strong><small>" + res[2] + "</small>" + (note ? '<small class="um-roll-n">' + note + "</small>" : "") + "</span></span>";
  }
  function clockHTML(name, v, m) {
    return '<span class="um-oro">' + clockSVG(v, m) + '<span><b>' + esc(name) + "</b><small>" + v + "/" + m + (v >= m ? " · è successo" : "") + "</small></span></span>";
  }
  function psBar(p) {
    var pc = p.psMax ? Math.max(0, Math.min(100, Math.round(p.ps / p.psMax * 100))) : 0;
    return '<span class="um-hp' + (pc <= 25 ? " um-hp-low" : "") + '" title="Punti Salute ' + p.ps + "/" + p.psMax + '"><i style="width:' + pc + '%"></i></span>';
  }
  var TAG = /\[(tiro|tira|danni|ps|res|ferita|cura|orologio|fortuna|pg)\b([^\]\n]{0,120})\]/gi;
  function applyTag(kind, args, ctx) {
    var p = ctx.p, c = p.c, tk = String(args || "").replace(/ /g, " ").trim(), m;
    kind = kind.toLowerCase();
    if (kind === "pg") return "";
    /* il vecchio codice [tira 1d10+12 cd 14 Nome] e [tira 3d6+2] */
    if (kind === "tira") {
      var mt = tk.match(/^(\d+)\s*d\s*(\d+)\s*([+-]\s*\d+)?\s*(.*)$/i);
      if (mt && !(+mt[1] === 1 && +mt[2] === 10)) return applyTag("danni", mt[1] + "d" + mt[2] + (mt[3] ? mt[3].replace(/\s/g, "") : ""), ctx);
      var rest = mt ? mt[4] : tk, mc = rest.match(/\bcd\s*(\d+)/i), nm = rest.replace(/\bcd\s*\d+/i, "").trim();
      return applyTag("tiro", (mt && mt[3] ? mt[3].replace(/\s/g, "") + " " : "") + (mc ? "CD " + mc[1] + " " : "") + (findAbil(nm) ? "" : "") + "", { p: { c: null }, g: ctx.g, rnd: ctx.rnd, post: ctx.post, label: nm });
    }
    if (kind === "tiro") {
      var cd = null, mod = 0, words = [];
      tk.split(/\s+/).filter(Boolean).forEach(function (t) {
        var x = norm(t);
        if ((m = t.match(/^cd\s*(\d+)$/i))) cd = +m[1];
        else if (/^cd$/i.test(t)) cd = -1;
        else if (cd === -1 && /^\d+$/.test(t)) cd = +t;
        else if ((m = t.match(/^([+-]\d+)$/))) mod += +m[1];
        else if (x) words.push(t);
      });
      if (cd === -1) cd = null;
      var name = words.join(" "), ab = findAbil(name), st = !ab ? SK[norm(name)] : null, base = 0, meta = [];
      if (ab) {
        var sv = c && c.st[ab.s] != null ? c.st[ab.s] : 0, kv = c ? skillVal(c, ab.n) : 0;
        base = sv + kv;
        meta.push(SK[ab.s][1] + " " + sv + " + " + ab.n + " " + kv);
      } else if (st) {
        base = c && c.st[st[0]] != null ? c.st[st[0]] : 0;
        meta.push(st[2] + " " + base);
      }
      if (mod) meta.push((mod > 0 ? "+" : "") + mod);
      var r = rollD10(ctx.rnd), total = base + mod + r.tot;
      var dice = r.dice.map(function (v, i) { return dieSVG(v, i === 0 ? (r.kind === "crit" ? "hi" : r.kind === "fumble" ? "lo" : "") : "x"); }).join("") + '<b class="um-roll-t">' + total + "</b>";
      var res;
      if (cd != null) res = total >= cd ? ["ok", "Riuscito", "Totale " + total + " contro CD " + cd + (total - cd >= 7 ? ": un successo pieno." : ".")] : ["ko", "Fallito", "Totale " + total + " contro CD " + cd + "."];
      else res = ["mix", "Totale " + total, "Senza CD: decide chi narra, o il tiro contrario."];
      if (r.kind === "crit") res = [res[0] === "ko" ? "mix" : "crit", res[1] + " · il dado esplode", res[2]];
      if (r.kind === "fumble") res = ["ko", res[1] + " · fallimento critico", res[2] + " L'1 ha tolto " + (1 - r.tot) + "."];
      return rollHTML(ab ? ab.n : st ? st[2] : name || ctx.label || "Tiro", meta.join(" · ") + (cd != null ? " · CD " + cd : ""), dice, res, "");
    }
    if (kind === "danni") {
      m = tk.match(/(\d+)\s*d\s*(\d+)\s*([+-]\s*\d+)?/i);
      var n = m ? Math.min(12, +m[1]) : 1, f = m ? Math.min(20, Math.max(2, +m[2])) : 6, add = m && m[3] ? +m[3].replace(/\s/g, "") : 0;
      var rr = rollN(n, f, ctx.rnd), tot = rr.tot + add;
      return rollHTML("Danni", n + "d" + f + (add ? (add > 0 ? "+" : "") + add : ""), rr.dice.map(function (v) { return '<span class="um-pip">' + v + "</span>"; }).join("") + '<b class="um-roll-t">' + tot + "</b>",
        ["dmg", tot + " danni", "Prima l'armatura, poi i Punti Salute di chi li prende."], "");
    }
    if (kind === "ps" || kind === "ferita" || kind === "cura") {
      m = tk.match(/([+-]?\s*\d+)\s*(.*)$/);
      var dn = m ? +m[1].replace(/\s/g, "") : 0, tx = m ? m[2].trim() : tk;
      if (kind === "ferita") dn = -Math.abs(dn);
      if (kind === "cura") dn = Math.abs(dn);
      p.ps = Math.min(p.psMax || 999, p.ps + dn);
      if (dn < 0) p.ferite.push({ v: -dn, t: tx });
      var low = p.psMax && p.ps <= 0;
      return '<span class="um-chip ' + (dn < 0 ? "um-chip-f" : "um-chip-h") + '">' + icon(dn < 0 ? "drop" : "heart") + (dn < 0 ? "Ferita " + dn : "Cura +" + dn) + (tx ? ": " + esc(tx) : "") +
        (p.psMax ? " <b>PS " + p.ps + "/" + p.psMax + "</b>" : "") + (low ? "<small>A zero Punti Salute si sta morendo: servono cure, subito.</small>" : "") + "</span>";
    }
    if (kind === "res") {
      m = tk.match(/([+-]?\s*\d+)/);
      var rn = m ? +m[1].replace(/\s/g, "") : -1;
      p.res = Math.max(0, Math.min(p.resMax || 999, p.res + rn));
      return '<span class="um-chip um-chip-t">' + icon("bolt") + "Resistenza " + (rn >= 0 ? "+" : "") + rn + (p.resMax ? " <b>" + p.res + "/" + p.resMax + "</b>" : "") + "</span>";
    }
    if (kind === "fortuna") {
      m = tk.match(/(\d+)/);
      return '<span class="um-chip um-chip-s">' + icon("star") + "Spende " + (m ? m[1] : 1) + " Fortuna" + (c && c.st["for"] != null ? " <b>su " + c.st["for"] + "</b>" : "") + "</span>";
    }
    if (kind === "orologio") {
      m = tk.match(/^(.*?)\s*(\d+)\s*\/\s*(\d+)\s*$/);
      if (!m) return '<span class="um-chip">' + icon("clock") + esc(tk) + "</span>";
      var nm = m[1].trim() || "Orologio", v = +m[2], mx = Math.min(12, Math.max(2, +m[3]));
      ctx.g.clocks[nm] = { v: Math.min(v, mx), m: mx };
      return clockHTML(nm, Math.min(v, mx), mx);
    }
    return "";
  }
  function runPost(post, g, live) {
    var c = post.c, key = c ? "s" + c.tid : "n" + norm(post.nick);
    post.p = g.get(c, key, c ? c.nome : post.nick);
    var td = post.td;
    if (!td) return;
    var rnd = seeded("lg" + post.id), ctx = { p: post.p, g: g, rnd: rnd, post: post };
    if (!live) {
      (td.textContent.match(TAG) || []).forEach(function (t) { var mm = t.match(/\[(\w+)\b([^\]]*)\]/); applyTag(mm[1], mm[2], ctx); });
      return;
    }
    var walker = d.createTreeWalker(td, NodeFilter.SHOW_TEXT, null), nodes = [];
    while (walker.nextNode()) if (/\[(tiro|tira|danni|ps|res|ferita|cura|orologio|fortuna|pg)\b/i.test(walker.currentNode.nodeValue)) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var html = esc(node.nodeValue).replace(TAG, function (all, k, a) { return applyTag(k, a.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"'), ctx); });
      var span = el("span", "um-w", html);
      node.parentNode.replaceChild(span, node);
    });
    post.after = { ps: post.p.ps, res: post.p.res };
  }

  /* ---------- i messaggi ---------- */
  function topicSection() {
    var a = $$('ul.nav a[href*="f="]');
    return a.length ? param("f", a[a.length - 1].getAttribute("href")) : "";
  }
  function readPost(li) {
    var nk = $(".nick a", li), m = li.className.match(/box_m(\d+)/), av = $(".details .avatar img", li);
    return {
      li: li, id: (li.id.match(/\d+/) || [""])[0], td: postBody(li), uid: m ? m[1] : "",
      nick: nk ? nk.textContent.trim() : "", userHref: nk ? nk.getAttribute("href") : "",
      avatar: av ? av.getAttribute("src") : "", group: (($(".u_group dd", li) || {}).textContent || "").trim(),
      posts: (($(".u_posts dd", li) || {}).textContent || "").trim(),
      when: (($(".when", li) || {}).textContent || "").replace(/Inviato il/i, "").trim(), tools: $(".mini_buttons.rt", li) || $(".mini_buttons", li)
    };
  }
  /* il messaggio come in Avatar, Excelsior e nelle Cronache: la testata, il personaggio a sinistra, il racconto a destra */
  function cardShell(post, cls, aside, label) {
    var li = post.li, tbl = $(":scope > table", li);
    var head = el("div", "um-ph", '<span class="um-ph-w">' + (label ? label + " <i>✦</i> " : "Inviato il ") + esc(post.when) + "</span>" +
      '<span class="um-ph-r"><span class="um-pc-tools"></span></span>');
    if (post.tools) $(".um-pc-tools", head).appendChild(post.tools);
    li.insertBefore(head, tbl);
    if (aside) { var w = el("aside", "um-pa " + cls, aside); li.insertBefore(w, tbl); }
    li.classList.add("um-post");
    if (!aside) li.classList.add("um-post-wide");
    return head;
  }
  function staffOf(post) { return /amministr|moderat|staff/i.test(post.group || "") ? '<em>' + esc(/moderat/i.test(post.group) ? "Mod" : "Staff") + "</em>" : ""; }
  function accLine(post) {
    return '<a class="um-pa-acc" href="' + esc(post.userHref) + '">' + (post.avatar ? '<img src="' + esc(post.avatar) + '" alt="">' : "") +
      "<span>Interpretato da <b>" + esc(post.nick) + "</b></span>" + staffOf(post) + "</a>";
  }
  function accountCard(post) {
    cardShell(post, "um-pa-acc-only",
      '<a class="um-pa-pic um-pa-sq" href="' + esc(post.userHref) + '">' + (post.avatar ? '<img src="' + esc(post.avatar) + '" alt="" loading="lazy">' : "<b>" + esc(post.nick.charAt(0)) + "</b>") + "</a>" +
      '<div class="um-pa-n"><a href="' + esc(post.userHref) + '">' + esc(post.nick) + "</a><small>" + esc(post.group || "Viandante") + "</small></div>" +
      '<p class="um-pa-m">' + esc(post.posts || "0") + " messaggi" + staffOf(post) + "</p>");
  }
  function slimCard(post, what) {
    cardShell(post, "", "", esc(what || "Scritto da") + ' <a href="' + esc(post.userHref) + '">' + esc(post.nick) + "</a>");
  }
  function gameCard(post, idx, place) {
    var c = post.c, p = post.p, col = c ? charCol(c) : "", pa = c ? patriaOf(c) : null;
    var state = p && p.psMax ? { ps: post.after ? post.after.ps : p.ps, psMax: p.psMax, res: post.after ? post.after.res : p.res, resMax: p.resMax } : null;
    var top = c ? (c.ab || []).filter(function (a) { return a.v != null; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 3) : [];
    var aside = c ?
      '<a class="um-pa-pic" href="/?t=' + c.tid + '">' + (c.ritratto ? '<img src="' + esc(c.ritratto) + '" alt="" loading="lazy">' : "<b>" + esc(c.nome.charAt(0)) + "</b>") +
        '<span class="um-pa-crest" title="' + esc(pa ? pa.n : "Senza patria") + '">' + (pa ? "<b>" + esc(pa.n.charAt(0)) + "</b>" : emblem()) + "</span></a>" +
      '<div class="um-pa-n"><a href="/?t=' + c.tid + '">' + esc(c.nome) + "</a><small>" + esc([pa ? pa.n : c.patria, profName(c)].filter(Boolean).join(" · ")) + "</small></div>" +
      (c.titolo ? '<p class="um-pa-ti">' + esc(c.titolo) + "</p>" : "") +
      (hasStats(c) ? statGrid(c, true) : "") +
      (state ? '<div class="um-pa-hp"><span>PS</span>' + psBar({ ps: state.ps, psMax: state.psMax }) + "<b>" + state.ps + "/" + state.psMax + "</b></div>" +
        '<div class="um-pa-rs"><span>Resistenza <b>' + state.res + "/" + state.resMax + "</b></span>" + (c.dv && c.dv.vig ? "<span>Vigore <b>" + c.dv.vig + "</b></span>" : "") + "</div>" : "") +
      (top.length ? '<p class="um-pa-ab">' + top.map(function (a) { return "<span>" + esc(a.n) + " <b>" + a.v + "</b></span>"; }).join("") + "</p>" : "") +
      accLine(post)
      :
      '<a class="um-pa-pic" href="' + esc(post.userHref) + '">' + (post.avatar ? '<img src="' + esc(post.avatar) + '" alt="" loading="lazy">' : "<b>" + esc(post.nick.charAt(0)) + "</b>") + "</a>" +
      '<div class="um-pa-n"><a href="' + esc(post.userHref) + '">' + esc(post.nick) + "</a><small>Nessuna scheda approvata</small></div>" + accLine(post);
    cardShell(post, "um-pa-game", aside);
    if (col) post.li.style.setProperty("--c", col);
    var tc = post.td && post.td.closest("table.color");
    if (tc) {
      post.td.classList.add("um-narr");
      tc.parentNode.insertBefore(el("div", "um-pf", '<span class="um-pf-n">N° <b>' + idx + "</b></span><i></i>" + (place ? '<span class="um-pf-l">' + icon("pin") + esc(place) + "</span>" : "")), tc.nextSibling);
    }
  }
  /* il capolettera miniato: la prima lettera del racconto (dopo eventuali caporali o virgolette) */
  function illuminate(td) {
    if (!td || $(".um-ini", td)) return;
    var w = d.createTreeWalker(td, NodeFilter.SHOW_TEXT, null), n, own = td.closest("table");
    while ((n = w.nextNode())) {
      var par = n.parentNode;
      if (!par || par.closest("table") !== own || par.closest(".um-roll,.um-chip,.um-oro,.um-w,code,pre,.quote,.code,blockquote,small,sub,sup")) continue;
      var v = n.nodeValue, m = v.match(/[A-Za-zÀ-ÖØ-öø-ÿ]/);
      if (!m) { if (/[^\s«»“”"'‘’(—–\-.…]/.test(v)) return; continue; }
      if (/[^\s«“"'‘(—–\-…]/.test(v.slice(0, m.index))) return;
      var mid = n.splitText(m.index);
      mid.splitText(1);
      var sp = d.createElement("span");
      sp.className = "um-ini";
      sp.textContent = mid.nodeValue;
      mid.parentNode.replaceChild(sp, mid);
      return;
    }
  }
  /* le battute tra «caporali» o “virgolette” in chiaro, come nei romanzi */
  function voices(td) {
    if (!td) return;
    var w = d.createTreeWalker(td, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = w.nextNode())) if (/[«“"]/.test(n.nodeValue)) nodes.push(n);
    nodes.forEach(function (t) {
      var par = t.parentNode;
      if (!par || par.closest(".um-roll,.um-chip,.um-oro,a,code,pre,.quote,.code,.um-say")) return;
      var html = esc(t.nodeValue).replace(/(«[^»]{1,900}»|“[^”]{1,900}”|&quot;[^&\n]{1,900}?&quot;)/g, '<span class="um-say">$1</span>');
      if (html.indexOf("um-say") < 0) return;
      var sp = el("span", "", html);
      while (sp.firstChild) par.insertBefore(sp.firstChild, t);
      par.removeChild(t);
    });
  }
  function charOf(post, reg) {
    var list = reg.byUser[post.uid] || reg.byNick[norm(post.nick)] || [];
    var m = ((post.td && post.td.textContent) || "").match(/\[pg\s+([^\]]+)\]/i), pick = null;
    if (m) {
      var n = norm(m[1]);
      pick = list.filter(function (x) { var t = norm(x.title); return t === n || t.indexOf(n) >= 0 || n.indexOf(t) >= 0; })[0] || null;
    }
    if (!pick && list.length) {
      var nn = norm(post.nick);
      pick = list.filter(function (x) { return norm(x.title) === nn; })[0] || list[0];
    }
    return pick ? sheet(pick.tid) : Promise.resolve(null);
  }
  function prevPages(st) {
    var tid = param("t"), steps = $$('a[href*="st="]').map(function (a) { return +param("st", a.getAttribute("href")); }).filter(function (x) { return x > 0; });
    steps.push(st);
    var step = Math.min.apply(null, steps), list = [];
    for (var x = 0; x < st; x += step) list.push(x);
    return Promise.all(list.map(function (s) { return getDoc("/?t=" + tid + "&st=" + s).catch(function () { return null; }); }));
  }
  function statePanel(t, g, info) {
    var list = g.order.map(function (k) { return g.pg[k]; }).filter(function (p) { return p.known; });
    var clocks = Object.keys(g.clocks);
    var facts = [["pin", "Luogo", info.place || "—"], ["calendar", "Iniziata", info.first || "—"], ["feather", "Messaggi", String(info.count || 0)], ["clock", "Ultimo", info.last || "—"]];
    var box = el("section", "um-sum", '<header class="um-sum-h"><span class="um-badge">Riepilogo</span><h3>La scena</h3><small>I Punti Salute partono da quelli della scheda e cambiano con i tag dei messaggi.</small></header>' +
      '<div class="um-sum-f">' + facts.map(function (f) { return "<div>" + icon(f[0]) + "<span>" + f[1] + "</span><b>" + esc(f[2]) + "</b></div>"; }).join("") + "</div>" +
      (list.length ? '<div class="um-sum-who">' + list.map(function (p) {
        var pa = patriaOf(p.c);
        return '<a class="um-sum-p" href="/?t=' + p.c.tid + '" style="--c:' + charCol(p.c) + '"><span class="um-sum-pic">' + (p.c.ritratto ? '<img src="' + esc(p.c.ritratto) + '" alt="" loading="lazy">' : "") + "</span>" +
          '<span class="um-sum-id"><b>' + esc(p.name) + "</b><small>" + esc([pa ? pa.n : "", profName(p.c)].filter(Boolean).join(" · ")) + "</small>" +
          "<em>" + (info.per[p.key] || 0) + " " + ((info.per[p.key] || 0) === 1 ? "messaggio" : "messaggi") + "</em></span>" +
          '<span class="um-sum-st">' + (p.psMax ? "<span>PS " + p.ps + "/" + p.psMax + "</span>" + psBar(p) : "") +
          (p.ferite.length ? "<small>" + p.ferite.length + (p.ferite.length === 1 ? " ferita" : " ferite") + "</small>" : "") + (p.resMax ? "<small>RES " + p.res + "/" + p.resMax + "</small>" : "") + "</span></a>";
      }).join("") + "</div>" : "") +
      (clocks.length ? '<div class="um-sum-c"><span class="um-k">Gli orologi</span>' + clocks.map(function (k) { return clockHTML(k, g.clocks[k].v, g.clocks[k].m); }).join("") + "</div>" : ""));
    var list0 = $("ol.List, ol.list", t), host = list0 ? list0.closest(".skin_tbl") || list0 : null;
    if (host && host.parentNode) host.parentNode.insertBefore(box, host.nextSibling); else t.appendChild(box);
  }
  function topicHead(t, sec) {
    var h1 = $(".mback_center h1", t) || $(".mtitle h1", t);
    var title = h1 ? h1.textContent.trim() : d.title;
    var ds = $(".mback_center .desc, .mtitle .desc, .mback_center h2", t);
    var s = secOf(sec), r = s ? s.regno : null, fx = r ? fxOf(r, new Date()) : "", par = s && PARENT[s.k] ? SEC[PARENT[s.k]] : null;
    var hd = el("header", "um-th", '<div class="um-th-img" style="--img:url(\'' + (s ? s.img : CONTINENTE.img) + '\')"></div>' +
      '<div class="um-th-in"><div class="um-th-t"><p class="um-crumbs"><a href="/">Lilac &amp; Gooseberries</a>' + (par ? '<i>◆</i><a href="' + fHref(par.k) + '">' + esc(par.n) + "</a>" : "") + (s ? '<i>◆</i><a href="' + fHref(s.k) + '">' + esc(s.n) + "</a>" : "") + "<i>◆</i><b>" + esc(title) + "</b></p>" +
      "<h1>" + esc(title) + "</h1>" + (ds && ds.textContent.trim() ? "<p>" + esc(ds.textContent.trim()) + "</p>" : "") + (r ? pericolo(r.lv, true) : "") + "</div></div>");
    if (s && s.col) hd.style.setProperty("--c", s.col);
    /* a tutta larghezza, fuori dalla colonna */
    var cont = $(".container");
    if (cont && cont.parentNode) cont.parentNode.insertBefore(hd, cont); else t.insertBefore(hd, t.firstChild);
    if (fx) fxOn(hd, fx, 0.5);
  }
  function addCopy(root) {
    $$(".um-pre", root).forEach(function (pre) {
      if (pre.previousElementSibling && pre.previousElementSibling.classList.contains("um-copy")) return;
      var b = el("button", "um-btn um-copy", icon("copy") + " Copia");
      b.type = "button";
      b.onclick = function () {
        var done = function () { b.innerHTML = icon("seal") + " Copiato"; setTimeout(function () { b.innerHTML = icon("copy") + " Copia"; }, 1600); };
        if (navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(done, function () {}); else { var r = d.createRange(); r.selectNodeContents(pre); getSelection().removeAllRanges(); getSelection().addRange(r); }
      };
      pre.parentNode.insertBefore(b, pre);
    });
  }
  function topicPage() {
    var t = $(".topic");
    if (!t) return;
    var sec = topicSection(), st = +param("st") || 0, s = secOf(sec);
    H.classList.add("um-p-topic");
    H.setAttribute("data-um-sec", s ? s.k : sec);
    topicHead(t, sec);
    var posts = $$("ol.List > li.post, ol.list > li.post", t).map(readPost);
    if ((sec === S.libro || sec === S.attesa) && posts.length) {
      H.classList.add("um-p-sheet");
      posts.forEach(function (p, i) {
        if (i === 0 && st === 0 && p.td) {
          var h1 = $(".mback_center h1", t) || $(".mtitle h1", t);
          var c = parseSheet(p.td, h1 ? h1.textContent.trim() : "");
          c.tid = param("t");
          if (sec === S.libro) store.set("s3:" + c.tid, c);
          var raw = el("div", "um-raw");
          raw.hidden = true;
          while (p.td.firstChild) raw.appendChild(p.td.firstChild);
          p.td.innerHTML = goldPage(c, sec === S.libro, p.nick);
          p.td.appendChild(raw);
          bindTabs(p.td);
          p.li.classList.add("um-post-sheet");
          slimCard(p, sec === S.libro ? "Scheda approvata · scritta da" : "Scheda in revisione · scritta da");
        } else accountCard(p);
      });
      return;
    }
    if (!isGame(sec)) { posts.forEach(accountCard); return; }
    H.classList.add("um-game");
    gameTopic(t, posts, st);
  }
  function gameTopic(t, posts, st) {
    var g = new Giocata(), SEC0 = secOf(topicSection()), INFO = { place: SEC0 ? SEC0.n : "", per: {}, count: posts.length, first: "", last: "" };
    t.classList.add("um-loading");
    registry().then(function (reg) {
      return (st > 0 ? prevPages(st) : Promise.resolve([])).then(function (docs) {
        var older = [];
        docs.forEach(function (doc) { if (doc) $$("li.post", doc).forEach(function (li) { older.push(readPost(li)); }); });
        var everyone = older.concat(posts);
        return Promise.all(everyone.map(function (p) { return charOf(p, reg).then(function (c) { p.c = c; }); })).then(function () {
          older.forEach(function (p) { runPost(p, g, false); });
          var place = SEC0 ? SEC0.n : "";
          posts.forEach(function (p, i) { runPost(p, g, true); voices(p.td); illuminate(p.td); gameCard(p, st + i + 1, place); });
          everyone.forEach(function (p) { if (p.p) INFO.per[p.p.key] = (INFO.per[p.p.key] || 0) + 1; });
          INFO.count = everyone.length;
          INFO.first = everyone.length && st === 0 ? short(everyone[0].when) : older.length ? short(older[0].when) : "";
          INFO.last = everyone.length ? short(everyone[everyone.length - 1].when) : "";
        });
      });
    }).catch(function (e) {
      if (W.console) console.warn("Lilac & Gooseberries:", e);
      posts.forEach(function (p) { if (!p.li.classList.contains("um-post")) accountCard(p); });
    }).then(function () {
      t.classList.remove("um-loading");
      statePanel(t, g, INFO);
      ventaglio(g);
    });
  }

  /* ---------- la Bisaccia: i tag a portata di clic sopra la risposta ---------- */
  function insertAt(ta, text) {
    var s = ta.selectionStart != null ? ta.selectionStart : ta.value.length, e = ta.selectionEnd != null ? ta.selectionEnd : s;
    var before = ta.value.slice(0, s), pre = before && !/\s$/.test(before) ? " " : "";
    ta.value = before + pre + text + ta.value.slice(e);
    ta.focus();
    ta.selectionStart = ta.selectionEnd = s + pre.length + text.length;
    ta.dispatchEvent(new Event("input", { bubbles: true }));
  }
  var CDS = { "": "Senza CD", "10": "CD 10 · facile", "14": "CD 14 · impegnativo", "18": "CD 18 · difficile", "22": "CD 22 · quasi impossibile" };
  function ventaglio(g) {
    var ta = $("form[name=REPLIER] textarea[name=Post]") || $("textarea[name=Post]");
    var u = me();
    if (!ta || !u || $(".um-vt")) return;
    var box = el("div", "um-vt", '<header class="um-vt-h">' + icon("bag") + '<b>La Bisaccia</b><small class="um-vt-s">Apro lo Schedario…</small>' +
      '<a href="' + fHref("tomo") + '#c-sistema" data-um-book="sistema">' + icon("book") + " Come si tira</a>" +
      '<button type="button" class="um-vt-t" title="Apri o chiudi">' + icon("down") + '</button></header><div class="um-vt-b"></div>');
    ta.parentNode.insertBefore(box, ta);
    var opt = { cd: "" }, list = [], cur = null;
    var body = $(".um-vt-b", box), sum = $(".um-vt-s", box);
    try { if (localStorage.getItem("um:vt") === "0") box.classList.add("um-vt-closed"); } catch (e) {}
    function seg(k, vals) {
      return '<div class="um-seg" data-k="' + k + '">' + Object.keys(vals).map(function (v) { return '<button type="button" data-v="' + v + '"' + (opt[k] === v ? ' class="on"' : "") + ">" + vals[v] + "</button>"; }).join("") + "</div>";
    }
    function render() {
      var p = g && cur ? g.pg["s" + cur.tid] : null;
      sum.textContent = cur ? cur.nome + (p && p.psMax ? " · PS " + p.ps + "/" + p.psMax : "") : "Nessuna scheda approvata: per tirare scrivi tu il modificatore, per esempio [tiro +6].";
      var extra = [["[danni 2d6]", "Danni 2d6"], ["[ferita 5 descrizione]", "Ferita"], ["[cura 5]", "Cura"], ["[res -5]", "Resistenza -5"], ["[fortuna 1]", "Fortuna"], ["[orologio Nome 0/6]", "Orologio"]];
      if (cur && list.length > 1) extra.push(["[pg " + cur.nome + "]", "Scrive: " + cur.nome.split(" ")[0]]);
      var mine = cur ? (cur.ab || []).concat(cur.ex || []) : [];
      body.innerHTML =
        (list.length > 1 ? '<label class="um-vt-pg">Personaggio <select>' + list.map(function (x, i) { return '<option value="' + i + '"' + (x === cur ? " selected" : "") + ">" + esc(x.nome) + "</option>"; }).join("") + "</select></label>" : "") +
        '<div class="um-vt-o">' + seg("cd", CDS) + "</div>" +
        '<div class="um-vt-cols">' + STATS.filter(function (s) { return s[0] !== "for"; }).map(function (s) {
          var sk = ABIL.filter(function (a) { return a[1] === s[0]; }).map(function (a) {
            var v = cur ? skillVal(cur, a[0]) : 0;
            return { n: a[0], v: v, d: a[2] };
          }).filter(function (a) { return !cur || a.v > 0; });
          return '<div class="um-vt-col"><small class="um-k">' + s[1] + (cur && cur.st[s[0]] != null ? " " + cur.st[s[0]] : "") + "</small>" +
            '<button type="button" data-roll="' + s[1] + '" title="Solo la statistica"><span>' + s[2] + "</span></button>" +
            sk.map(function (a) { return '<button type="button" data-roll="' + esc(a.n) + '" title="' + esc(a.d) + '"><span>' + esc(a.n) + "</span>" + (cur ? "<b>" + a.v + "</b>" : "") + "</button>"; }).join("") + "</div>";
        }).join("") + "</div>" +
        (mine.length ? "" : "") +
        '<div class="um-vt-q">' + extra.map(function (x) { return '<button type="button" data-ins="' + esc(x[0]) + '">' + esc(x[1]) + "</button>"; }).join("") + "</div>";
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      e.preventDefault();
      if (b.classList.contains("um-vt-t")) { box.classList.toggle("um-vt-closed"); try { localStorage.setItem("um:vt", box.classList.contains("um-vt-closed") ? "0" : "1"); } catch (x) {} return; }
      var sg = b.closest(".um-seg");
      if (sg) { opt[sg.getAttribute("data-k")] = b.getAttribute("data-v"); render(); return; }
      if (b.hasAttribute("data-roll")) return insertAt(ta, "[tiro " + b.getAttribute("data-roll") + (opt.cd ? " CD " + opt.cd : "") + "]");
      if (b.hasAttribute("data-ins")) return insertAt(ta, b.getAttribute("data-ins"));
    });
    box.addEventListener("change", function (e) {
      if (e.target.tagName === "SELECT") { cur = list[+e.target.value]; render(); }
    });
    registry().then(function (reg) {
      var mine = reg.byUser[u.id] || reg.byNick[norm(u.nick)] || [];
      return Promise.all(mine.map(function (x) { return sheet(x.tid); }));
    }).then(function (ls) { list = (ls || []).filter(Boolean); cur = list[0] || null; render(); })
      .catch(function () { render(); });
  }
