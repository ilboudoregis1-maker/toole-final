(function () {
  "use strict";
  if (window.__tca) return; window.__tca = 1;
  var D = document, H = D.documentElement;

  /* ---------- réglages ---------- */
  function g(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function s(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  var RM = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var LITE = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 2;
  var STYLES = ["spring", "slide", "zoom", "bounce", "fade", "flip", "random"];
  var NAMES = { spring: "Ressort", slide: "Glisse", zoom: "Zoom", bounce: "Rebond", fade: "Fondu", flip: "Bascule", random: "Surprise" };
  function style() { var v = g("toole_anim_style", "spring"); return STYLES.indexOf(v) > -1 ? v : "spring"; }
  function on() { return g("toole_anim", "1") !== "0" && !RM; }
  function fxOn() { return on() && g("toole_anim_fx", "1") !== "0"; }
  function hapOn() { return g("toole_anim_hap", "1") !== "0"; }
  function attr() { H.setAttribute("data-tca", on() ? style() : "off"); }
  function vib(n) {
    if (!hapOn()) return;
    try { var P = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Haptics; if (P && P.impact) { P.impact({ style: "LIGHT" }); return; } } catch (e) { }
    try { if (navigator.vibrate) navigator.vibrate(n || 8); } catch (e) { }
  }
  function pick() {
    var st = style();
    if (st === "random") { var a = STYLES.slice(0, 6); st = a[(Math.random() * a.length) | 0]; }
    return st;
  }
  attr();

  /* ---------- utilitaires message ---------- */
  var EMO = /^(?:\p{Extended_Pictographic}[\uFE0F\u200D\u{1F3FB}-\u{1F3FF}]*\s*){1,3}$/u;
  function textOf(el) {
    var c = el.cloneNode(true), x;
    [".t", ".gn", ".trq", ".rx", ".rxrow"].forEach(function (k) { while ((x = c.querySelector(k))) x.remove(); });
    return (c.textContent || "").trim();
  }
  function decorate(el) {
    if (el.dataset.tcb) return; el.dataset.tcb = "1";
    if ((el.textContent || "").length > 26) return;
    var t = textOf(el);
    if (t && t.length <= 14 && EMO.test(t)) el.classList.add("tca-big");
  }

  /* ---------- état par discussion ---------- */
  var ST = {}, near = {}, unread = 0, queued = {};
  function keyOf(c) {
    if (c.id === "chat") { try { return "u" + peer.id; } catch (e) { return "u"; } }
    var t = D.getElementById("gTt"); return "g" + (t ? t.textContent : "");
  }
  function stOf(c) { return ST[c.id] || (ST[c.id] = { key: "", seen: Object.create(null), init: false, at: 0, pend: [] }); }
  function isMe(el) { return el.classList.contains("me"); }
  function idOf(el) { return el.dataset.mid ? "i" + el.dataset.mid : null; }

  function enter(el, delay, forced) {
    var big = el.classList.contains("tca-big");
    el.setAttribute("data-tcs", big ? "big" : (forced || pick()));
    el.classList.add("tca-in");
    if (isMe(el) && !big && !LITE) el.classList.add("tca-sheen");
    if (delay) el.style.animationDelay = delay + "ms";
    setTimeout(function () {
      el.classList.remove("tca-in", "tca-sheen"); el.classList.add("tf-still"); el.style.animationDelay = "";
    }, 1300 + (delay || 0));
  }

  function scan(c) {
    if (!on()) return;
    var S = stOf(c), k = keyOf(c);
    if (S.key !== k) { S.key = k; S.seen = Object.create(null); S.init = false; S.pend = []; }
    var els = [].filter.call(c.children, function (n) { return n.classList && n.classList.contains("m"); });
    var fresh = [];
    var now = Date.now();
    els.forEach(function (el) {
      decorate(el);
      var id = idOf(el);
      if (!id) {
        /* message en cours d'envoi (pas encore d'id) */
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
      fresh.slice(-10).forEach(function (el, i, a) {
        el.setAttribute("data-tcs", "rise"); el.classList.add("tca-in");
        el.style.animationDelay = (i * 38) + "ms";
        setTimeout(function () { el.classList.remove("tca-in"); el.classList.add("tf-still"); el.style.animationDelay = ""; }, 1000 + i * 38);
      });
      fresh.slice(0, -10).forEach(function (el) { el.classList.add("tf-still"); });
      return;
    }
    var calm = now - S.at > 2500;
    fresh.forEach(function (el, i) {
      enter(el, Math.min(i, 4) * 70);
      if (!isMe(el)) {
        vib(6);
        if (near[c.id] === false) { unread++; badge(); }
      }
      if (calm) { var t = textOf(el); if (t) { var f = fxFor(t); if (f) fire(f); } }
    });
  }
  function queue(c) {
    if (!c || queued[c.id]) return; queued[c.id] = 1;
    requestAnimationFrame(function () { queued[c.id] = 0; try { scan(c); } catch (e) { } });
  }

  /* ---------- effets plein écran ---------- */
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
  function getLayer() {
    if (!layer) { layer = D.createElement("div"); layer.id = "tca-fx"; D.body.appendChild(layer); }
    return layer;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function fire(kind) {
    if (!fxOn() || D.hidden) return;
    var L = getLayer(); if (L.childNodes.length) return;
    var n = LITE ? 11 : 24, i, p, dur;
    var COL = ["#ff4d6d", "#ffb703", "#06d6a0", "#118ab2", "#9b5de5", "#fb5607"];
    var EMJ = { hearts: ["❤️", "💖", "💕", "💗"], snow: ["❄️", "❄", "❅"], stars: ["⭐", "✨", "🌟"], fire: ["🔥", "✨"], xmas: ["🎄", "❄️", "⭐", "🎁", "✨"] };
    for (i = 0; i < n; i++) {
      p = D.createElement("i"); dur = rnd(2.2, 3.8);
      p.style.setProperty("--x", rnd(2, 96).toFixed(1) + "vw");
      p.style.setProperty("--dx", rnd(-60, 60).toFixed(0) + "px");
      p.style.setProperty("--r", rnd(-540, 540).toFixed(0) + "deg");
      p.style.animationDuration = dur.toFixed(2) + "s";
      p.style.animationDelay = rnd(0, 0.7).toFixed(2) + "s";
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
  window.toolAnimFx = fire;

  /* burst d'emojis depuis un point (réactions) */
  function burstAt(x, y, emo) {
    if (!fxOn()) return;
    var L = D.createElement("div"); L.className = "tca-burst"; D.body.appendChild(L);
    var n = LITE ? 5 : 9;
    for (var i = 0; i < n; i++) {
      var p = D.createElement("i"), a = rnd(-Math.PI * 0.95, -Math.PI * 0.05), r = rnd(70, 150);
      p.textContent = emo; p.style.left = x + "px"; p.style.top = y + "px";
      p.style.setProperty("--bx", (Math.cos(a) * r).toFixed(0) + "px");
      p.style.setProperty("--by", (Math.sin(a) * r).toFixed(0) + "px");
      p.style.fontSize = rnd(16, 28).toFixed(0) + "px";
      p.style.animationDelay = rnd(0, .08).toFixed(2) + "s";
      L.appendChild(p);
    }
    setTimeout(function () { if (L.parentNode) L.parentNode.removeChild(L); }, 1300);
  }
  var lastMsg = null;
  D.addEventListener("pointerdown", function (e) {
    var m = e.target.closest && e.target.closest(".m[data-mid]"); if (m) lastMsg = m;
    /* appui long : léger assombrissement de la bulle */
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
        if (sp.length) { var x = sp[sp.length - 1]; x.classList.add("tca-pop"); }
      }, 160);
      return;
    }
    var sb = t.closest("#scrChat .bar button, #scrGroup .bar button");
    if (sb && (/send/i.test(sb.id) || /envoy|send/i.test(sb.getAttribute("aria-label") || "")) && on()) {
      vib(10); sb.classList.remove("tca-fly"); void sb.offsetWidth; sb.classList.add("tca-fly");
      setTimeout(function () { sb.classList.remove("tca-fly"); }, 700);
    }
  }, true);
  D.addEventListener("input", function (e) {
    var t = e.target, bar = t && t.closest && t.closest("#scrChat .bar, #scrGroup .bar"); if (!bar) return;
    var v = (t.value !== undefined ? t.value : t.textContent) || "";
    var sb = bar.querySelector("#send,#gSend"); if (sb) sb.classList.toggle("tca-ready", v.trim().length > 0);
  }, true);

  /* ---------- bouton « descendre » avec compteur ---------- */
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
    var far = gap > 260;
    btn.classList.toggle("show", far && on());
    if (gap < 140 && unread) { unread = 0; badge(); }
  }
  btn.addEventListener("click", function () {
    var c = activeBox(); if (!c) return; vib(8);
    try { c.scrollTo({ top: c.scrollHeight, behavior: "smooth" }); } catch (e) { c.scrollTop = c.scrollHeight; }
    unread = 0; badge();
  });
  D.addEventListener("scroll", function (e) { var t = e.target; if (t && (t.id === "chat" || t.id === "gMsgs")) upd(); }, true);

  /* ---------- Paramètres : choix du style ---------- */
  function buildSettings() {
    if (D.getElementById("tca-set")) return true;
    var pick0 = D.getElementById("thPick"); if (!pick0) return false;
    var grp = pick0.closest(".grp"); if (!grp) return false;
    var box = D.createElement("div"); box.className = "grp"; box.id = "tca-set";
    function chk(k, label) { return '<label class="row"><span>' + label + '</span><input type="checkbox" data-k="' + k + '"></label>'; }
    box.innerHTML = '<div class="gt">Animations des discussions</div><div class="card">' +
      chk("toole_anim", "Animations") + chk("toole_anim_fx", "Effets plein écran (confettis, cœurs…)") + chk("toole_anim_hap", "Vibration légère") +
      '<div class="tca-chips">' + STYLES.map(function (k) { return '<button type="button" data-st="' + k + '">' + NAMES[k] + "</button>"; }).join("") + "</div>" +
      '<div class="tca-demo"><span class="tca-db me">Salut, ça va ? 👋</span></div></div>';
    grp.insertAdjacentElement("afterend", box);
    [].forEach.call(box.querySelectorAll("input[data-k]"), function (i) {
      i.checked = g(i.dataset.k, "1") !== "0";
      i.addEventListener("change", function () { s(i.dataset.k, i.checked ? "1" : "0"); attr(); demo(); });
    });
    function mark() { [].forEach.call(box.querySelectorAll("[data-st]"), function (b) { b.classList.toggle("on", b.dataset.st === style()); }); }
    function demo() {
      var d = box.querySelector(".tca-db"); d.classList.remove("tca-in"); void d.offsetWidth;
      d.setAttribute("data-tcs", on() ? pick() : "off"); if (on()) d.classList.add("tca-in");
    }
    [].forEach.call(box.querySelectorAll("[data-st]"), function (b) {
      b.addEventListener("click", function () { s("toole_anim_style", b.dataset.st); attr(); mark(); demo(); vib(8); });
    });
    mark(); return true;
  }

  /* ---------- démarrage ---------- */
  function start() {
    D.body.appendChild(btn); badge();
    ["chat", "gMsgs"].forEach(function (id) {
      var c = D.getElementById(id); if (!c) return;
      new MutationObserver(function () { queue(c); }).observe(c, { childList: true });
    });
    ["scrChat", "scrGroup"].forEach(function (id) {
      var sc = D.getElementById(id); if (!sc) return;
      new MutationObserver(function () {
        if (sc.classList.contains("hide")) { var S = ST[id === "scrChat" ? "chat" : "gMsgs"]; if (S) { S.init = false; S.key = ""; } unread = 0; badge(); }
        upd();
      }).observe(sc, { attributes: true, attributeFilter: ["class"] });
    });
    var n = 0, t = setInterval(function () { if (buildSettings() || ++n > 40) clearInterval(t); }, 700);
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", start); else start();
  window.toolAnim = { style: function (v) { if (v) { s("toole_anim_style", v); attr(); } return style(); }, fx: fire };
})();
