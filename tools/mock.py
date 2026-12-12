#!/usr/bin/env python3
"""Pagine finte di ForumFree per provare um.js e um.css in locale (senza rete)."""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sez = json.load(open(os.path.join(R, "tools", "sezioni.json")))
names = {"bacheca":"Bacheca","tomo":"Il Tomo","presentazioni":"Presentazioni","alleanze":"Alleanze","schedario":"Schedario","libro":"Schede approvate","attesa":"Schede in revisione","ritratti":"Prestavolti","legami":"Richieste e legami","cintra":"Cintra","fiume":"Sodden, Brugge e Verden","thanedd":"Thanedd e Aretuza","kaermorhen":"Kaer Morhen","tempi":"Altri tempi","redania":"Redania e Novigrad","temeria":"Temeria","kaedwen":"Kaedwen","aedirn":"Aedirn, Lyria e Rivia","skellige":"Le Isole Skellige","kovir":"Kovir e Poviss","mahakam":"Mahakam","brokilon":"Dol Blathanna e Brokilon","nilfgaard":"Nilfgaard","marche":"Le Marche del Sud","sentiero":"Il Sentiero","mappe":"Oltre le mappe","chiacchiere":"Chiacchiere","giochi":"Giochi e contest","concluse":"Giocate concluse"}
HEAD = """<!DOCTYPE html><html><head><meta charset="utf-8"><title>Lilac</title>
<style>body{font-family:Arial}.menuwrap ul{list-style:none}</style>
<link rel="stylesheet" href="../out/lg.css"></head><body id="board" class="user admin it">
<div class="Fixed"><div class="menuwrap Ghost"></div></div>
<div class="menuwrap"><ul class="left"><li class="menu"><a class="user13171140" href="/?act=Profile&MID=13171140"><span class="avatar"><img src="x.png"></span><span class="nick">Skylark</span></a><ul><li><a href="#">Profilo</a></li></ul></li>
<li class="menu"><a href="#">Messenger</a></li><li class="menu"><a href="#">Discussioni</a></li><li class="menu"><a href="#">Notifiche</a></li><li class="menu"><a href="#">Amministrazione</a></li></ul>
<ul class="right"><li class="menu icon"><a href="#"><span>N</span></a></li><li><form class="search"><input type="text"><input type="submit"></form></li></ul></div>
<script src="../out/lg-boot.js"></script>
"""
FOOT = """<div class="footer">ForumFree</div><script src="../out/lg.js"></script></body></html>"""
def board():
    cats = [["La Locanda",["bacheca","presentazioni","alleanze"]],["La Biblioteca",["tomo","schedario"]],["Il Sud",["cintra","fiume","tempi"]],["I Regni del Nord",["redania","temeria","kaedwen","aedirn","skellige","kovir"]],["Terre antiche",["mahakam","brokilon"]],["Il Sud e l'Impero",["nilfgaard","marche"]],["Strade",["sentiero","mappe"]],["Fuori dal gioco",["chiacchiere","giochi","concluse"]]]
    out = '<ul class="board List">'
    n = 0
    for c, ks in cats:
        out += '<li class="skin_tbl"><table class="mback"><tr><td class="mback_left"></td><td class="mback_center"><h2 class="mtitle">%s</h2></td><td class="mback_right"></td></tr></table><div class="mainbg"><ul class="big_list">' % c
        for k in ks:
            n += 1
            last = '<div class="zz"><div class="when">Oggi, 1%d:2%d</div><div class="where"><span>in</span> <a href="/?t=8130%d">Un valzer di troppo %d</a></div><div class="who"><span>di</span> <a href="#">Skylark</a></div></div>' % (n % 10, n % 6, n, n) if n % 3 else '<div class="zz"></div>'
            out += '<li id="f%s" class="%s"><div class="aa"><img src="x.png"></div><div class="bb"><h3 class="web"><a href="/?f=%s">%s</a></h3>%s</div><div class="yy"><div class="topics"><em>%d</em> <span>Discussioni</span></div><div class="replies"><em>%d</em> <span>Risposte</span></div></div>%s</li>' % (sez[k], "on" if n % 4 == 0 else "off", sez[k], names[k], ('<dl class="subs"><dt>Sottosezioni</dt>' + "".join('<dd id="f%s"><a href="/?f=%s">%s</a></dd>' % (sez[x], sez[x], names[x]) for x in {"schedario":["libro","attesa","ritratti","legami"],"temeria":["thanedd"],"kaedwen":["kaermorhen"]}[k]) + '</dl>') if k in ("schedario","temeria","kaedwen") else "", n % 5, n * 3, last)
        out += '</ul></div></li>'
    out += '</ul>'
    stats = '''<ul class="stats List"><li class="skin_tbl top"><table class="mback"><tr><td class="mback_center"><h2 class="mtitle">utenti attivi negli ultimi 15 minuti: <b>2</b></h2></td></tr></table><div class="mainbg"><ul class="list"><li><div class="zz right Sub Item"><span id="online_legends"><span class="online_guests"><b>3</b> visitatori,</span> <span class="online_members"><b>2</b> utenti pubblici,</span> <span class="online_anon"><b>0</b> utenti anonimi</span></span><ol class="users"><li><a href="#">Skylark</a></li><li><a href="#">malenkiy</a></li></ol></div></li></ul></div></li>
<li class="skin_tbl bottom"><table class="mback"><tr><td class="mback_center"><h2 class="mtitle">Statistiche</h2></td></tr></table><div class="mainbg"><div class="zz"><span><b>4</b> <span>Utenti iscritti</span></span><span><b>12</b> <span>Discussioni</span></span><span><b>31</b> <span>Messaggi</span></span><span><b>9</b> <span>Record di utenti online</span></span></div><dl class="lastreg"><dt>Ultimo iscritto</dt><dd><a href="#">Lady Ysolde</a></dd></dl></div></li></ul>'''
    return out + stats
home = HEAD + '<div class="container"><div id="ffHtmlLogoStart"></div><table><tr><td>logo</td></tr></table>' + open(os.path.join(R, "forumfree", "3-homepage.html"), encoding="utf-8").read() + board() + '</div>' + FOOT
open(os.path.join(R, "test", "home.html"), "w", encoding="utf-8").write(home.replace('<script src="../out/lg.js">', '<script>history.replaceState(null,"","?")</script><script src="../out/lg.js">'))
