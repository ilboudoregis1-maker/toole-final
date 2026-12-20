(function () {
  "use strict";
  if (window.__tca) return; window.__tca = 1;
  var D = document, H = D.documentElement;

  /* ================= réglages ================= */
  function g(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function s(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  var RM = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var LITE = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 2;
  var STY = [
    ["fly", "Envol", "Le message s’envole depuis la saisie", "🚀"],
    ["spring", "Ressort", "Rebond élastique, très vivant", "🪀"],
    ["slide", "Glisse", "Glissade rapide et nette", "💨"],
    ["zoom", "Zoom", "Jaillit du centre", "🔍"],
    ["bounce", "Rebond", "Chute avec rebonds", "🏀"],
    ["flip", "Bascule", "Se retourne en 3D", "🔄"],
    ["fade", "Fondu", "Apparition douce", "🌫️"],
    ["random", "Surprise", "Un style différent à chaque message", "🎲"]
  ];
  var NAME = {}; STY.forEach(function (a) { NAME[a[0]] = a[1]; });
  var INT = { soft: ["Discret", .8, .6], normal: ["Normal", 1, 1], strong: ["Intense", 1.25, 1.8] };
  function style() { var v = g("toole_anim_style", "fly"); return NAME[v] ? v : "fly"; }
  function inten() { var v = g("toole_anim_int", "strong"); return INT[v] ? v : "strong"; }
  function flag(k) { return g(k, "1") !== "0"; }
  function on() { return flag("toole_anim") && !RM; }
  function fxOn() { return on() && flag("toole_anim_fx"); }
  function attr() {
    H.setAttribute("data-tca", on() ? style() : "off");
    var i = INT[inten()]; H.style.setProperty("--tcd", i[1]); H.style.setProperty("--tck", i[2]);
  }
  function vib(n) {
    if (!flag("toole_anim_hap")) return;
    try { var P = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Haptics; if (P && P.impact) { P.impact({ style: "LIGHT" }); return; } } catch (e) { }
    try { if (navigator.vibrate) navigator.vibrate(n || 8); } catch (e) { }
  }
  function pick() {
    var st = style();
    if (st === "random") { var a = STY.slice(0, 7); st = a[(Math.random() * a.length) | 0][0]; }
    return st;
  }
  attr();

  /* ================= utilitaires ================= */
  var EMO = /^(?:\p{Extended_Pictographic}[\uFE0F\u200D\u{1F3FB}-\u{1F3FF}]*\s*){1,3}$/u;
  function textOf(el) {
    var c = el.cloneNode(true), x;
    [".t", ".gn", ".trq", ".rx", ".rxrow"].forEach(function (k) { while ((x = c.querySelector(k))) x.remove(); });
    return (c.textContent || "").trim();
  }
  function decorate(el) {
    if (el.dataset.tcb) return; el.dataset.tcb = "1";
    if (!flag("toole_anim_big") || (el.textContent || "").length > 26) return;
    var t = textOf(el);
    if (t && t.length <= 14 && EMO.test(t)) el.classList.add("tca-big");
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function isMe(el) { return el.classList.contains("me"); }
  function pt(el) { if (!el) return null; var r = el.getBoundingClientRect(); if (!r.width && !r.height) return null; return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }

  /* ================= envol (vol depuis la saisie / l'avatar) ================= */
  function flyFrom(el, src, delay) {
    if (!el.animate || !src) return false;
    var r = el.getBoundingClientRect();
    if (r.bottom < -40 || r.top > innerHeight + 40) return false;
    var k = INT[inten()], dm = k[1], kk = k[2];
    var dx = src.x - (r.left + r.width / 2), dy = src.y - (r.top + r.height / 2);
    var big = el.classList.contains("tca-big");
    try {
      el.animate([
        { transform: "translate3d(" + dx + "px," + dy + "px,0) scale(.2) rotate(" + (isMe(el) ? 8 : -8) + "deg)", opacity: 0, offset: 0 },
        { opacity: 1, offset: .22 },
        { transform: "translate3d(0," + (-12 * kk) + "px,0) scale(" + (big ? 1.4 : 1 + .06 * kk) + ") rotate(0)", opacity: 1, offset: .76 },
        { transform: "translate3d(0," + (3 * kk) + "px,0) scale(.98)", offset: .9 },
        { transform: "none", opacity: 1, offset: 1 }
      ], { duration: 680 * dm, delay: delay || 0, easing: "cubic-bezier(.22,.8,.3,1)", fill: "backwards" });
    } catch (e) { return false; }
    return true;
  }
  function srcFor(el, c) {
    var sc = c.closest("section");
    if (isMe(el)) {
      var bar = sc && sc.querySelector(".bar"), sb = bar && bar.querySelector("#send,#gSend");
      return pt(sb) || pt(bar);
    }
    return pt(D.getElementById(c.id === "chat" ? "peerAv" : "gTt")) || { x: innerWidth / 2, y: 40 };
  }

  /* ================= état par discussion ================= */
  var ST = {}, near = {}, unread = 0, queued = {};
  function keyOf(c) {
    if (c.id === "chat") { try { return "u" + peer.id; } catch (e) { return "u"; } }
    var t = D.getElementById("gTt"); return "g" + (t ? t.textContent : "");
  }
  function stOf(c) { return ST[c.id] || (ST[c.id] = { key: "", seen: Object.create(null), init: false, at: 0, pend: [] }); }
  function idOf(el) { return el.dataset.mid ? "i" + el.dataset.mid : null; }

  function enter(el, delay, c) {
    var st = el.classList.contains("tca-big") ? "big" : pick();
    var dm = INT[inten()][1];
    if (st === "fly" && flyFrom(el, srcFor(el, c), delay)) {
      el.classList.add("tf-still");
      if (isMe(el) && inten() !== "soft") ring(el, 560 * dm + (delay || 0));
      return;
    }
    if (st === "fly") st = "spring";
    el.setAttribute("data-tcs", st);
    el.classList.add("tca-in");
    if (isMe(el) && st !== "big" && !LITE && inten() !== "soft") el.classList.add("tca-sheen");
    if (delay) el.style.animationDelay = delay + "ms";
    setTimeout(function () {
      el.classList.remove("tca-in", "tca-sheen"); el.classList.add("tf-still"); el.style.animationDelay = "";
    }, 1500 * dm + (delay || 0));
  }
  function ring(el, wait) {
    if (LITE) return;
    setTimeout(function () {
      el.classList.add("tca-ring");
      setTimeout(function () { el.classList.remove("tca-ring"); }, 900);
    }, wait);
  }

  function scan(c) {
    if (!on()) return;
    var S = stOf(c), k = keyOf(c);
    if (S.key !== k) { S.key = k; S.seen = Object.create(null); S.init = false; S.pend = []; }
    var els = [].filter.call(c.children, function (n) { return n.classList && n.classList.contains("m"); });
    var fresh = [], now = Date.now();
    els.forEach(function (el) {
      decorate(el);
      var id = idOf(el);
      if (!id) {
        var pk = "p" + (isMe(el) ? "m" : "t") + textOf(el).slice(0, 60);
        if (S.seen[pk] && S.seen[pk] > now - 20000) { el.classList.add("tf-still"); return; }
        S.seen[pk] = now; S.pend.push({ t: textOf(el).slice(0, 60), at: now }); fresh.push(el); return;
      }
      if (S.seen[id]) { if (!el.classList.contains("tca-in")) el.classList.add("tf-still"); return; }
      S.seen[id] = 1;
      if (isMe(el)) {
        var tx = textOf(el).slice(0, 60);
        for (var i = 0; i < S.pend.length; i++) {
          if (S.pend[i].t === tx && S.pend[i].at > now - 20000) { S.pend.splice(i, 1); el.classList.add("tf-still"); return; }
        }
      }
      fresh.push(el);
    });
    if (!fresh.length) return;
    if (!S.init) {
      S.init = true; S.at = now;
      var casc = flag("toole_anim_casc"), step = 44 * INT[inten()][1];
      fresh.slice(-12).forEach(function (el, i) {
        if (!casc) { el.classList.add("tf-still"); return; }
        el.setAttribute("data-tcs", "rise"); el.classList.add("tca-in");
        el.style.animationDelay = (i * step) + "ms";
        setTimeout(function () { el.classList.remove("tca-in"); el.classList.add("tf-still"); el.style.animationDelay = ""; }, 1200 + i * step);
      });
      fresh.slice(0, -12).forEach(function (el) { el.classList.add("tf-still"); });
      return;
    }
    var calm = now - S.at > 2500;
    fresh.forEach(function (el, i) {
      enter(el, Math.min(i, 4) * 80, c);
      if (!isMe(el)) { vib(6); if (near[c.id] === false) { unread++; badge(); } }
      if (calm) { var t = textOf(el); if (t) { var f = fxFor(t); if (f) fire(f); } }
    });
    bgPulse();
  }
  function queue(c) {
    if (!c || queued[c.id]) return; queued[c.id] = 1;
    requestAnimationFrame(function () { queued[c.id] = 0; try { scan(c); } catch (e) { } });
  }

  /* ================= effets plein écran ================= */
  var FX = [
    [/no[eë]l|🎄|🎅|🎁/i, "xmas"],
    [/🎉|🥳|🎊|f[ée]licitation|bravo|joyeux anniversaire|bonne ann[ée]e|bonne f[êe]te|congrat/i, "confetti"],
    [/❤|💕|😍|🥰|💖|💗|💘|je t['’]aime|i love you|mon amour/i, "hearts"],
    [/❄|⛄|☃|neige/i, "snow"],
    [/⭐|🌟|✨|[ée]toile/i, "stars"],
    [/🔥/, "fire"]
  ];
  function fxFor(t) { for (var i = 0; i < FX.length; i++) if (FX[i][0].test(t)) return FX[i][1]; return ""; }
  var layer = null, layerTimer = 0;
  function getLayer() { if (!layer) { layer = D.createElement("div"); layer.id = "tca-fx"; D.body.appendChild(layer); } return layer; }
  function fire(kind, force) {
    if (!(force ? on() : fxOn()) || D.hidden) return;
    var L = getLayer(); L.innerHTML = "";
    var n = LITE ? 12 : 28, i, p, dur;
    var COL = ["#ff4d6d", "#ffb703", "#06d6a0", "#118ab2", "#9b5de5", "#fb5607"];
    var EMJ = { hearts: ["❤️", "💖", "💕", "💗"], snow: ["❄️", "❄", "❅"], stars: ["⭐", "✨", "🌟"], fire: ["🔥", "✨"], xmas: ["🎄", "❄️", "⭐", "🎁", "✨"] };
    for (i = 0; i < n; i++) {
      p = D.createElement("i"); dur = rnd(2.2, 3.8);
      p.style.setProperty("--x", rnd(2, 96).toFixed(1) + "vw");
      p.style.setProperty("--dx", rnd(-60, 60).toFixed(0) + "px");
      p.style.setProperty("--r", rnd(-540, 540).toFixed(0) + "deg");
      p.style.animationDuration = dur.toFixed(2) + "s";
      p.style.animationDelay = rnd(0, .7).toFixed(2) + "s";
      if (kind === "confetti") {
        p.className = "c fall"; p.style.background = COL[(Math.random() * COL.length) | 0];
        p.style.setProperty("--w", rnd(6, 11).toFixed(0) + "px");
      } else {
        var list = EMJ[kind] || EMJ.stars;
        p.textContent = list[(Math.random() * list.length) | 0];
        p.className = "e " + ((kind === "hearts" || kind === "fire") ? "rise" : "fall");
        p.style.fontSize = rnd(18, 34).toFixed(0) + "px";
      }
      L.appendChild(p);
    }
    clearTimeout(layerTimer);
    layerTimer = setTimeout(function () { L.innerHTML = ""; }, 5200);
  }
  function burstAt(x, y, emo, force, cnt) {
    if (!force && !fxOn()) return;
    var L = D.createElement("div"); L.className = "tca-burst"; D.body.appendChild(L);
    var n = cnt || (LITE ? 6 : 11);
    for (var i = 0; i < n; i++) {
      var p = D.createElement("i"), a = rnd(-Math.PI * .95, -Math.PI * .05), r = rnd(80, 170);
      p.textContent = emo; p.style.left = x + "px"; p.style.top = y + "px";
      p.style.setProperty("--bx", (Math.cos(a) * r).toFixed(0) + "px");
      p.style.setProperty("--by", (Math.sin(a) * r).toFixed(0) + "px");
      p.style.fontSize = rnd(16, 30).toFixed(0) + "px";
      p.style.animationDelay = rnd(0, .08).toFixed(2) + "s";
      L.appendChild(p);
    }
    setTimeout(function () { if (L.parentNode) L.parentNode.removeChild(L); }, 1300);
  }

  /* ================= gestes ================= */
  var lastMsg = null;
  D.addEventListener("pointerdown", function (e) {
    var m = e.target.closest && e.target.closest(".m[data-mid]"); if (m) lastMsg = m;
    if (m && on()) {
      m.__tcp = setTimeout(function () { m.classList.add("tca-press"); }, 140);
      var off = function () { clearTimeout(m.__tcp); m.classList.remove("tca-press"); D.removeEventListener("pointerup", off, true); D.removeEventListener("pointercancel", off, true); D.removeEventListener("pointermove", off, true); };
      D.addEventListener("pointerup", off, true); D.addEventListener("pointercancel", off, true); D.addEventListener("pointermove", off, true);
    }
  }, true);
  D.addEventListener("click", function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var rb = t.closest(".rxrow button");
    if (rb) {
      var r = rb.getBoundingClientRect(), emo = rb.textContent, m = lastMsg;
      burstAt(r.left + r.width / 2, r.top + r.height / 2, emo); vib(12);
      setTimeout(function () {
        if (!m) return; var sp = m.querySelectorAll(".rx span.on"); if (!sp.length) sp = m.querySelectorAll(".rx span");
        if (sp.length) sp[sp.length - 1].classList.add("tca-pop");
      }, 160);
      return;
    }
    var sb = t.closest("#scrChat .bar button, #scrGroup .bar button");
    if (sb && (/send/i.test(sb.id) || /envoy|send/i.test(sb.getAttribute("aria-label") || "")) && on()) {
      vib(10); bgPulse(); sb.classList.remove("tca-fly"); void sb.offsetWidth; sb.classList.add("tca-fly");
      setTimeout(function () { sb.classList.remove("tca-fly"); }, 800);
    }
  }, true);
  D.addEventListener("input", function (e) {
    var t = e.target, bar = t && t.closest && t.closest("#scrChat .bar, #scrGroup .bar"); if (!bar) return;
    var v = (t.value !== undefined ? t.value : t.textContent) || "";
    var sb = bar.querySelector("#send,#gSend"); if (sb) sb.classList.toggle("tca-ready", v.trim().length > 0);
  }, true);

  /* ================= bouton « descendre » ================= */
  var btn = D.createElement("button");
  btn.id = "tca-down"; btn.setAttribute("aria-label", "Aller aux derniers messages");
  btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg><b></b>';
  function badge() { var b = btn.querySelector("b"); b.textContent = unread > 99 ? "99+" : String(unread); b.style.display = unread ? "grid" : "none"; if (unread) { b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop"); } }
  function activeBox() {
    var a = D.getElementById("scrChat"), b = D.getElementById("scrGroup");
    if (a && !a.classList.contains("hide")) return D.getElementById("chat");
    if (b && !b.classList.contains("hide")) return D.getElementById("gMsgs");
    return null;
  }
  function upd() {
    var c = activeBox();
    if (!c) { btn.classList.remove("show"); return; }
    var gap = c.scrollHeight - c.scrollTop - c.clientHeight;
    near[c.id] = gap < 140;
    btn.classList.toggle("show", gap > 260 && on() && flag("toole_anim_down"));
    if (gap < 140 && unread) { unread = 0; badge(); }
  }
  btn.addEventListener("click", function () {
    var c = activeBox(); if (!c) return; vib(8);
    try { c.scrollTo({ top: c.scrollHeight, behavior: "smooth" }); } catch (e) { c.scrollTop = c.scrollHeight; }
    unread = 0; badge();
  });
  D.addEventListener("scroll", function (e) { var t = e.target; if (t && (t.id === "chat" || t.id === "gMsgs")) { upd(); parallax(t); } }, true);

  /* ================= FOND ANIMÉ ================= */
  var BG = [
    ["none", "Aucun", "Fond classique", "🚫"],
    ["bubbles", "Bulles", "Bulles qui montent", "🫧"],
    ["aurora", "Aurore", "Lueurs qui ondulent", "🌌"],
    ["stars", "Étoiles", "Ciel qui scintille", "✨"],
    ["fireflies", "Lucioles", "Points lumineux", "🪲"],
    ["snow", "Neige", "Flocons légers", "❄️"]
  ];
  var BGN = {}; BG.forEach(function (a) { BGN[a[0]] = a[1]; });
  function bgType() { var v = g("toole_anim_bg", "bubbles"); return BGN[v] ? v : "bubbles"; }
  function bgCount(base) { var f = inten() === "soft" ? .6 : inten() === "strong" ? 1.4 : 1; return Math.max(3, Math.round(base * f * (LITE ? .55 : 1))); }
  function sv(e, k, v) { e.style.setProperty(k, v); }
  function fillBg(L, type, H) {
    L.innerHTML = ""; L.setAttribute("data-bg", type); sv(L, "--H", (H || 700) + "px");
    if (type === "none") return;
    var w = D.createElement("div"); w.className = "in"; L.appendChild(w);
    var i, e, n;
    if (type === "aurora") {
      var C = ["53,160,255", "155,93,229", "6,214,160"];
      for (i = 0; i < 3; i++) { e = D.createElement("i"); sv(e, "--c", C[i]); sv(e, "--dl", (-i * 5) + "s"); sv(e, "--x", (i * 30 - 12) + "%"); sv(e, "--d", (15 + i * 4) + "s"); w.appendChild(e); }
      return;
    }
    n = bgCount({ bubbles: 13, stars: 28, fireflies: 14, snow: 26 }[type] || 12);
    for (i = 0; i < n; i++) {
      e = D.createElement("i");
      sv(e, "--x", rnd(0, 96).toFixed(1) + "%"); sv(e, "--dl", (-rnd(0, 16)).toFixed(1) + "s");
      if (type === "bubbles") { sv(e, "--s", rnd(18, 70).toFixed(0) + "px"); sv(e, "--d", rnd(9, 17).toFixed(1) + "s"); sv(e, "--sw", rnd(14, 38).toFixed(0) + "px"); }
      else if (type === "stars") { sv(e, "--s", rnd(2, 4.5).toFixed(1) + "px"); sv(e, "--y", rnd(0, 98).toFixed(1) + "%"); sv(e, "--d", rnd(1.8, 4.5).toFixed(1) + "s"); }
      else if (type === "fireflies") {
        sv(e, "--s", rnd(4, 8).toFixed(1) + "px"); sv(e, "--y", rnd(4, 94).toFixed(1) + "%"); sv(e, "--d", rnd(6, 12).toFixed(1) + "s");
        ["--a", "--b", "--c", "--e"].forEach(function (k) { sv(e, k, rnd(-90, 90).toFixed(0) + "px"); });
      } else if (type === "snow") { sv(e, "--s", rnd(4, 9).toFixed(1) + "px"); sv(e, "--d", rnd(7, 14).toFixed(1) + "s"); sv(e, "--sw", rnd(10, 30).toFixed(0) + "px"); }
      w.appendChild(e);
    }
    if (type === "stars") w.appendChild(D.createElement("u"));
  }
  var bgL = D.createElement("div"); bgL.id = "tca-bg"; bgL.className = "tcb"; var bgKey = "";
  function placeBg() {
    var c = activeBox(), t = bgType();
    if (!c || !on() || t === "none") { bgL.style.display = "none"; return; }
    var r = c.getBoundingClientRect();
    if (r.height < 60) { bgL.style.display = "none"; return; }
    bgL.style.display = "block";
    bgL.style.left = r.left + "px"; bgL.style.top = r.top + "px"; bgL.style.width = r.width + "px"; bgL.style.height = r.height + "px";
    var key = t + "|" + inten();
    if (key !== bgKey) { bgKey = key; fillBg(bgL, t, r.height); } else sv(bgL, "--H", r.height + "px");
  }
  function bgPulse() {
    if (!on() || bgL.style.display !== "block") return;
    var t = bgType(), w = bgL.firstChild; if (!w) return;
    if (t === "bubbles") {
      for (var i = 0; i < (LITE ? 3 : 6); i++) {
        var e = D.createElement("i"); e.className = "p";
        sv(e, "--x", rnd(0, 94).toFixed(1) + "%"); sv(e, "--s", rnd(16, 44).toFixed(0) + "px"); sv(e, "--d", rnd(2.4, 3.6).toFixed(1) + "s");
        sv(e, "--dl", (i * .08).toFixed(2) + "s"); sv(e, "--sw", rnd(10, 26).toFixed(0) + "px");
        w.appendChild(e); (function (x) { setTimeout(function () { if (x.parentNode) x.parentNode.removeChild(x); }, 4200); })(e);
      }
    } else { bgL.classList.remove("flash"); void bgL.offsetWidth; bgL.classList.add("flash"); }
  }
  var pxq = 0;
  function parallax(c) {
    if (pxq || bgL.style.display !== "block") return; pxq = 1;
    requestAnimationFrame(function () { pxq = 0; var w = bgL.firstChild; if (w) w.style.transform = "translate3d(0," + ((c.scrollTop * .12) % 120).toFixed(1) + "px,0)"; });
  }
  D.addEventListener("visibilitychange", function () { bgL.classList.toggle("paused", D.hidden); });

  /* ================= JEU : éclater les bulles ================= */
  var G = null;
  function best() { return parseInt(g("toole_anim_best", "0"), 10) || 0; }
  function canShare() { return !!activeBox(); }
  function playGame() {
    if (G) return;
    var el = D.createElement("div"); el.id = "tcg";
    el.innerHTML = '<div class="hud"><button type="button" class="x" aria-label="Fermer">✕</button><div class="sc"><b>0</b><small>points</small></div><div class="cb"></div><div class="bs">Record ' + best() + '</div></div><div class="tm"><i></i></div><div class="field"></div><div class="cd"></div>';
    D.body.appendChild(el); void el.offsetWidth; el.classList.add("open");
    var f = el.querySelector(".field"); sv(f, "--H", innerHeight + "px");
    G = { el: el, f: f, score: 0, combo: 0, pops: 0, on: false, t0: 0, next: 0, timers: [], raf: 0 };
    var me = G;
    el.querySelector(".x").onclick = function () { stopGame(me); closeGame(me); };
    var cd = el.querySelector(".cd"), n = 3;
    (function tick() {
      if (G !== me) return;
      if (n === 0) { cd.textContent = "Go !"; cd.classList.remove("hop"); void cd.offsetWidth; cd.classList.add("hop"); me.timers.push(setTimeout(function () { if (cd.parentNode) cd.parentNode.removeChild(cd); }, 600)); startRound(me); return; }
      cd.textContent = n; cd.classList.remove("hop"); void cd.offsetWidth; cd.classList.add("hop"); vib(8); n--;
      me.timers.push(setTimeout(tick, 750));
    })();
  }
  function startRound(me) {
    me.on = true; me.t0 = Date.now(); me.next = me.t0 + 200;
    me.f.addEventListener("pointerdown", function (e) { onTap(me, e); });
    var DUR = 30000, tm = me.el.querySelector(".tm i");
    (function loop() {
      if (G !== me || !me.on) return;
      var now = Date.now(), p = (now - me.t0) / DUR;
      if (p >= 1) { tm.style.transform = "scaleX(0)"; endGame(me); return; }
      tm.style.transform = "scaleX(" + (1 - p).toFixed(3) + ")";
      if (now >= me.next) { spawn(me, p); me.next = now + (640 - 360 * p) * rnd(.7, 1.2); }
      me.raf = requestAnimationFrame(loop);
    })();
  }
  function spawn(me, p) {
    var r = Math.random(), kind = r < .08 ? "gold" : (r < .16 ? "bomb" : "n");
    var sz = kind === "gold" ? 60 : (kind === "bomb" ? 62 : rnd(58, 108));
    var b = D.createElement("div"), s2 = D.createElement("s");
    b.className = "b " + kind; b.dataset.k = kind;
    b.style.width = b.style.height = sz + "px"; b.style.bottom = (-sz) + "px"; b.style.left = rnd(4, Math.max(10, innerWidth - sz - 4)).toFixed(0) + "px";
    var d = rnd(3.6, 5.6) * (1 - .38 * p); if (kind === "gold") d *= .72;
    b.style.animationDuration = d.toFixed(2) + "s";
    if (kind === "n") sv(s2, "--h", (Math.random() * 360) | 0);
    s2.textContent = kind === "gold" ? "⭐" : (kind === "bomb" ? "💣" : "");
    b.appendChild(s2);
    b.addEventListener("animationend", function () { if (b.parentNode) b.parentNode.removeChild(b); });
    me.f.appendChild(b);
  }
  function hudUp(me) {
    me.el.querySelector(".sc b").textContent = me.score;
    var mult = Math.min(4, 1 + Math.floor(me.combo / 5));
    me.el.querySelector(".cb").textContent = me.combo >= 5 ? "×" + mult + " · série " + me.combo : "";
  }
  function onTap(me, e) {
    if (G !== me || !me.on) return;
    var b = e.target.closest && e.target.closest(".b");
    if (!b) { if (me.combo) { me.combo = 0; hudUp(me); } return; }
    if (b.classList.contains("dead")) return; b.classList.add("dead"); b.style.animationPlayState = "paused";
    var k = b.dataset.k, mult = Math.min(4, 1 + Math.floor(me.combo / 5)), pts = k === "gold" ? 5 : (k === "bomb" ? -3 : 1);
    if (pts > 0) { me.combo++; pts *= mult; me.pops++; } else { me.combo = 0; me.el.classList.remove("sh"); void me.el.offsetWidth; me.el.classList.add("sh"); }
    me.score = Math.max(0, me.score + pts);
    var r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var fl = D.createElement("div"); fl.className = "fl" + (pts < 0 ? " neg" : ""); fl.textContent = (pts > 0 ? "+" : "") + pts;
    fl.style.left = cx + "px"; fl.style.top = cy + "px"; me.el.appendChild(fl); setTimeout(function () { if (fl.parentNode) fl.parentNode.removeChild(fl); }, 850);
    burstAt(cx, cy, k === "bomb" ? "💥" : (k === "gold" ? "⭐" : "🫧"), true, 7);
    vib(k === "bomb" ? 25 : 6);
    b.firstChild.classList.add("pop"); setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 280);
    hudUp(me);
  }
  function stopGame(me) { me.on = false; cancelAnimationFrame(me.raf); me.timers.forEach(clearTimeout); }
  function closeGame(me) {
    if (G !== me) return; G = null; var el = me.el; el.classList.remove("open");
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 320);
    var bs = D.querySelector("#tca-page .tca-best"); if (bs) bs.textContent = "Record : " + best() + " · 30 secondes";
  }
  function shareScore(n) {
    var sc = D.getElementById("scrChat"), inp = null;
    if (sc && !sc.classList.contains("hide")) inp = D.getElementById("txt");
    else inp = D.querySelector("#scrGroup .bar input,#scrGroup .bar textarea,#scrGroup .bar [contenteditable]");
    if (!inp) return false;
    var txt = "🫧 J’ai éclaté " + n + " points aux bulles en 30 s ! Tu peux faire mieux ?";
    try { if ("value" in inp) inp.value = txt; else inp.textContent = txt; inp.dispatchEvent(new Event("input", { bubbles: true })); inp.focus(); } catch (e) { return false; }
    return true;
  }
  function endGame(me) {
    stopGame(me);
    var sc = me.score, bst = best(), rec = sc > bst; if (rec) s("toole_anim_best", String(sc));
    me.f.innerHTML = "";
    var title = sc < 10 ? "Échauffement 🙂" : sc < 25 ? "Pas mal ! 👍" : sc < 45 ? "Excellent ! 🔥" : "Maître des bulles 🧙";
    var e = D.createElement("div"); e.className = "end";
    e.innerHTML = '<div class="card"><em>🫧</em><h2>' + title + '</h2><div class="big">' + sc + '</div><p>' + (rec && sc > 0 ? "🏆 Nouveau record !" : "Record : " + bst) + " · " + me.pops + ' bulles éclatées</p><button type="button" class="pl">Rejouer</button>' + (canShare() ? '<button type="button" class="sh2">Envoyer mon score</button>' : "") + '<button type="button" class="cl">Fermer</button></div>';
    me.el.appendChild(e);
    e.querySelector(".pl").onclick = function () { closeGame(me); setTimeout(playGame, 360); };
    var sb = e.querySelector(".sh2"); if (sb) sb.onclick = function () { if (shareScore(sc)) { closeGame(me); } };
    e.querySelector(".cl").onclick = function () { closeGame(me); };
    if (rec && sc > 0) fire("confetti", true);
    vib(20);
  }

  /* ================= PARAMÈTRES : page dédiée ================= */
  var page = null, mockTimers = [];
  var SWITCHES = [
    ["toole_anim", "Animations", "Active toutes les animations de discussion"],
    ["toole_anim_fx", "Effets plein écran", "Confettis, cœurs, neige… selon le message"],
    ["toole_anim_big", "Gros emojis", "Un message d’emojis seuls s’affiche en grand"],
    ["toole_anim_casc", "Cascade à l’ouverture", "Les messages montent un à un"],
    ["toole_anim_down", "Bouton « descendre »", "Avec compteur de nouveaux messages"],
    ["toole_anim_hap", "Vibration légère", "Retour tactile à l’envoi et à la réception"]
  ];
  var TRY = [["🎉", "Confettis", "confetti"], ["❤️", "Cœurs", "hearts"], ["❄️", "Neige", "snow"], ["🎄", "Noël", "xmas"], ["⭐", "Étoiles", "stars"], ["🔥", "Feu", "fire"]];

  function summary() { return NAME[style()] + " · " + INT[inten()][0]; }
  function refreshEntry() { var b = D.getElementById("tca-cur"); if (b) b.textContent = on() ? summary() : "Désactivées"; }

  function buildEntry() {
    if (D.getElementById("tca-entry")) return true;
    var pk = D.getElementById("thPick"); if (!pk) return false;
    var grp = pk.closest(".grp"); if (!grp) return false;
    var box = D.createElement("div"); box.className = "grp"; box.id = "tca-entry";
    box.innerHTML = '<div class="gt">Discussions</div><div class="card"><button class="row" id="tca-open" type="button"><span>Animations et effets</span><span style="display:flex;align-items:center;gap:6px"><b id="tca-cur"></b><span class="chev">›</span></span></button></div>';
    grp.insertAdjacentElement("afterend", box);
    box.querySelector("#tca-open").addEventListener("click", openPage);
    refreshEntry(); return true;
  }

  function buildPage() {
    page = D.createElement("div"); page.id = "tca-page";
    var sw = SWITCHES.map(function (a) {
      return '<label class="tca-r"><span><b>' + a[1] + "</b><small>" + a[2] + '</small></span><input type="checkbox" class="tca-sw" data-k="' + a[0] + '"></label>';
    }).join("");
    var cards = STY.map(function (a) {
      return '<button type="button" class="tca-c" data-st="' + a[0] + '"><i>' + a[3] + "</i><b>" + a[1] + "</b><small>" + a[2] + '</small><em>✓</em></button>';
    }).join("");
    var ints = Object.keys(INT).map(function (k) { return '<button type="button" data-in="' + k + '">' + INT[k][0] + "</button>"; }).join("");
    var tries = TRY.map(function (a) { return '<button type="button" data-fx="' + a[2] + '"><i>' + a[0] + "</i>" + a[1] + "</button>"; }).join("");
    page.innerHTML =
      '<div class="tca-top"><button type="button" class="tca-bk" aria-label="Retour"><svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg></button><span>Animations des discussions</span></div>' +
      '<div class="tca-sc">' +
      '<div class="tca-prev"><div class="tca-mock"><div class="mh"><u></u><b>Aperçu en direct</b></div><div class="mb">' +
      '<span class="tca-mb">Salut ! Tu es dispo ce soir ? 👋</span><span class="tca-mb me">Oui, on se retrouve à 19h 🔥</span><span class="tca-mb">Parfait, bravo 🎉</span><div class="tcb mbg" id="tca-mbg"></div></div>' +
      '<div class="mi"><i>Écrire un message</i><u></u></div></div><button type="button" class="tca-play">▶ Rejouer l’aperçu</button></div>' +
      '<h3>Style d’entrée</h3><div class="tca-grid">' + cards + "</div>" +
      '<h3>Fond animé</h3><div class="tca-grid">' + BG.map(function (a) { return '<button type="button" class="tca-c" data-bg="' + a[0] + '"><i>' + a[3] + "</i><b>" + a[1] + "</b><small>" + a[2] + "</small><em>✓</em></button>"; }).join("") + "</div>" +
      "<h3>Intensité</h3><div class=\"tca-seg\">" + ints + "</div>" +
      "<h3>Options</h3><div class=\"tca-box\">" + sw + "</div>" +
      "<h3>Essayer un effet plein écran</h3><div class=\"tca-try\">" + tries + "</div>" +
      '<h3>Jeu</h3><div class="tca-game"><i>🫧</i><span><b>Éclater les bulles</b><small class="tca-best"></small></span><button type="button" class="tca-go">Jouer</button></div>' +
      '<button type="button" class="tca-reset">Rétablir les réglages par défaut</button><div style="height:calc(env(safe-area-inset-bottom,0px) + 28px)"></div></div>';
    D.body.appendChild(page);
    try { if (window.toolFondPage) window.toolFondPage(page); } catch (e) { }

    page.querySelector(".tca-bk").addEventListener("click", closePage);
    page.querySelector(".tca-play").addEventListener("click", function () { vib(8); playMock(); });
    [].forEach.call(page.querySelectorAll("[data-st]"), function (b) {
      b.addEventListener("click", function () { s("toole_anim_style", b.dataset.st); if (!on()) { s("toole_anim", "1"); } sync(); vib(10); playMock(); });
    });
    [].forEach.call(page.querySelectorAll("[data-bg]"), function (b) {
      b.addEventListener("click", function () { s("toole_anim_bg", b.dataset.bg); if (!on()) s("toole_anim", "1"); sync(); vib(10); });
    });
    page.querySelector(".tca-go").addEventListener("click", function () { vib(10); playGame(); });
    [].forEach.call(page.querySelectorAll("[data-in]"), function (b) {
      b.addEventListener("click", function () { s("toole_anim_int", b.dataset.in); sync(); vib(10); playMock(); });
    });
    [].forEach.call(page.querySelectorAll("input[data-k]"), function (i) {
      i.addEventListener("change", function () { s(i.dataset.k, i.checked ? "1" : "0"); sync(); vib(8); if (i.dataset.k === "toole_anim" && i.checked) playMock(); });
    });
    [].forEach.call(page.querySelectorAll("[data-fx]"), function (b) {
      b.addEventListener("click", function () { vib(10); fire(b.dataset.fx, true); });
    });
    page.querySelector(".tca-reset").addEventListener("click", function () {
      ["toole_anim", "toole_anim_style", "toole_anim_int", "toole_anim_fx", "toole_anim_big", "toole_anim_casc", "toole_anim_down", "toole_anim_hap", "toole_anim_bg"].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { } });
      sync(); vib(12); playMock();
    });
  }
  function sync() {
    attr(); refreshEntry(); if (!page) return;
    [].forEach.call(page.querySelectorAll("[data-st]"), function (b) { b.classList.toggle("on", b.dataset.st === style()); });
    [].forEach.call(page.querySelectorAll("[data-in]"), function (b) { b.classList.toggle("on", b.dataset.in === inten()); });
    [].forEach.call(page.querySelectorAll("input[data-k]"), function (i) { i.checked = flag(i.dataset.k); });
    [].forEach.call(page.querySelectorAll("[data-bg]"), function (b) { b.classList.toggle("on", b.dataset.bg === bgType()); });
    var mg = page.querySelector("#tca-mbg"), mbx = page.querySelector(".mb");
    if (mg && mbx && page.style.display !== "none") fillBg(mg, on() ? bgType() : "none", mbx.clientHeight || 180);
    var bs = page.querySelector(".tca-best"); if (bs) bs.textContent = "Record : " + best() + " · 30 secondes";
    page.classList.toggle("tca-off", !flag("toole_anim"));
    placeBg();
  }
  function playMock() {
    if (!page) return;
    mockTimers.forEach(clearTimeout); mockTimers = [];
    var bs = page.querySelectorAll(".tca-mb"), mb = page.querySelector(".mb"), mock = page.querySelector(".tca-mock");
    [].forEach.call(bs, function (b) { b.classList.remove("tca-in", "show"); b.style.visibility = "hidden"; b.removeAttribute("data-tcs"); });
    if (!on()) { [].forEach.call(bs, function (b) { b.style.visibility = "visible"; }); return; }
    [].forEach.call(bs, function (b, i) {
      mockTimers.push(setTimeout(function () {
        b.style.visibility = "visible";
        var st = pick();
        if (st === "fly") {
          var src = isMe(b) ? pt(mock.querySelector(".mi u")) : pt(mock.querySelector(".mh u"));
          if (flyFrom(b, src, 0)) { if (isMe(b) && inten() !== "soft") ring(b, 520); vib(6); return; }
          st = "spring";
        }
        b.setAttribute("data-tcs", st); b.classList.remove("tca-in"); void b.offsetWidth; b.classList.add("tca-in"); vib(6);
        if (i === 2 && fxOn()) fire("confetti");
      }, 260 + i * 900));
    });
  }
  function openPage() {
    if (!page) buildPage();
    sync(); page.style.display = "block"; void page.offsetWidth; page.classList.add("open");
    var sc = page.querySelector(".tca-sc"); if (sc) sc.scrollTop = 0;
    setTimeout(playMock, 380);
  }
  function closePage() {
    if (!page) return; page.classList.remove("open"); mockTimers.forEach(clearTimeout);
    setTimeout(function () { if (!page.classList.contains("open")) page.style.display = "none"; }, 320);
  }

  /* ================= démarrage ================= */
  function start() {
    D.body.appendChild(btn); D.body.appendChild(bgL); badge();
    window.addEventListener("resize", placeBg);
    ["chat", "gMsgs"].forEach(function (id) { var c = D.getElementById(id); if (c && window.ResizeObserver) new ResizeObserver(placeBg).observe(c); });
    setTimeout(placeBg, 400);
    ["chat", "gMsgs"].forEach(function (id) {
      var c = D.getElementById(id); if (!c) return;
      new MutationObserver(function () { queue(c); }).observe(c, { childList: true });
    });
    ["scrChat", "scrGroup"].forEach(function (id) {
      var sc = D.getElementById(id); if (!sc) return;
      new MutationObserver(function () {
        if (sc.classList.contains("hide")) { var S = ST[id === "scrChat" ? "chat" : "gMsgs"]; if (S) { S.init = false; S.key = ""; } unread = 0; badge(); }
        upd(); placeBg();
      }).observe(sc, { attributes: true, attributeFilter: ["class"] });
    });
    /* entrée dans le menu « 3 points » des discussions (privée et groupe) */
    var armed = 0;
    D.addEventListener("click", function (e) {
      var b = e.target && e.target.closest && e.target.closest("#rqMore,#gMenu");
      if (b) armed = Date.now();
    }, true);
    new MutationObserver(function (ms) {
      if (!armed || Date.now() - armed > 1500) return;
      ms.forEach(function (m) {
        [].forEach.call(m.addedNodes, function (n) {
          if (n.nodeType !== 1) return;
          var sht = n.classList && n.classList.contains("sht") ? n : (n.querySelector && n.querySelector(".sht"));
          if (!sht) return;
          var sh = sht.parentNode; if (!sh || sh.querySelector("#tca-menu-btn")) return;
          var b = D.createElement("button"); b.className = "sa"; b.id = "tca-menu-btn"; b.type = "button";
          b.textContent = "✨ Animations et effets";
          b.onclick = function () { try { if (typeof closeSheet === "function") closeSheet(); } catch (e) { } setTimeout(openPage, 120); };
          var cc = sh.querySelector(".sa.cc"); if (cc) sh.insertBefore(b, cc); else sh.appendChild(b);
          var gb = D.createElement("button"); gb.className = "sa"; gb.id = "tca-game-btn"; gb.type = "button";
          gb.textContent = "🎮 Jeu : éclater les bulles";
          gb.onclick = function () { try { if (typeof closeSheet === "function") closeSheet(); } catch (e) { } setTimeout(playGame, 150); };
          sh.insertBefore(gb, cc || null);
          armed = 0;
        });
      });
    }).observe(D.body, { childList: true, subtree: true });
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", start); else start();
  window.toolAnim = { style: function (v) { if (v && NAME[v]) { s("toole_anim_style", v); attr(); } return style(); }, fx: function (k) { fire(k, true); }, open: openPage, game: playGame };
})();
