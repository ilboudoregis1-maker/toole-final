import io, shutil, sys
def rd(p): return io.open(p, encoding="utf-8").read()
C, H, N = "www/toole-capcut.js", "www/index.html", "www/toole-fin.js"
c, h = rd(C), rd(H)
if "toole-fin.js" in h:
    sys.exit("Deja installe.")

CSS = """#tcp{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;background:#0a0b10;color:#fff;font-family:system-ui,sans-serif;padding-top:env(safe-area-inset-top,0px);animation:tcpIn .25s ease}
@keyframes tcpIn{from{opacity:0;transform:translateY(30px)}}
#tcp *{box-sizing:border-box}
#tcp button{width:auto;margin:0;border:0;background:none;color:#fff;font:inherit;box-shadow:none;cursor:pointer}
#tcp button:active{transform:scale(.93)}
#tcp .vh{position:fixed;width:2px;height:2px;opacity:0;pointer-events:none}
#tcp .h{display:flex;align-items:center;gap:8px;padding:8px 12px;flex:none}
#tcp .h b{flex:1;font-size:13px;letter-spacing:2px;text-align:center;opacity:.8}
#tcp .h .bx{width:38px;height:38px;border-radius:50%;background:#1b1d26;font-size:17px}
#tcp .h .bs{padding:9px 12px;border-radius:20px;background:#1b1d26;font-size:12px;font-weight:700}
#tcp .h .ok{padding:9px 18px;border-radius:20px;background:linear-gradient(135deg,#00d4ff,#2f6fe0);font-size:14px;font-weight:800}
#tcp .pv{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:6px}
#tcp .pv canvas{height:100%;max-width:100%;object-fit:contain;border-radius:14px;background:#000}
#tcp .ctl{display:flex;align-items:center;justify-content:center;gap:14px;padding:6px;flex:none}
#tcp .ctl .pp{width:44px;height:44px;border-radius:50%;background:#fff;color:#0a0b10;font-size:16px}
#tcp .tt{font:700 13px monospace;color:#9fe8ff}
#tcp .tl{flex:none;overflow-x:auto;padding:6px 0;background:#12141c}
#tcp .trk{position:relative;display:flex;gap:3px;padding:0 40px 14px 12px;width:max-content;min-width:100%;height:76px}
#tcp .c{flex:none;height:58px;border-radius:10px;background:#263354 center/auto 100% repeat-x;border:2px solid transparent;padding:4px 6px;font-size:10px;font-weight:700;overflow:hidden;white-space:nowrap}
#tcp .c.on{border-color:#fff;box-shadow:0 0 0 2px #00d4ff}
#tcp .tx{position:absolute;bottom:3px;height:8px;border-radius:4px;background:#ffb020}
#tcp .tx.on{background:#fff}
#tcp .ph{position:absolute;left:0;top:-4px;bottom:0;width:2px;background:#fff;box-shadow:0 0 8px #00d4ff}
#tcp .rg{display:flex;gap:14px;padding:4px 14px;flex:none}
#tcp .rg label{flex:1;display:flex;align-items:center;gap:8px;font-size:11px;font-weight:700;color:#8b90a3}
#tcp .rg input{flex:1;min-width:0;accent-color:#00d4ff}
#tcp .sub{display:none;flex:none;gap:8px;overflow-x:auto;padding:8px 12px;background:#161922}
#tcp .sub.on{display:flex;animation:tcpIn .2s ease}
#tcp .sub button{flex:none;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 12px;border-radius:12px;background:#232734;font-size:12px;font-weight:700}
#tcp .sub button.on{background:#00d4ff;color:#04222b}
#tcp .sub button i{display:block;width:46px;height:60px;border-radius:8px;background:#394466 center/cover}
#tcp .tools{display:flex;overflow-x:auto;flex:none;padding:8px 6px calc(env(safe-area-inset-bottom,0px) + 10px);background:#0a0b10;border-top:1px solid #1d202b}
#tcp .tools button{flex:none;width:66px;display:flex;flex-direction:column;align-items:center;gap:5px;font-size:11px;font-weight:600;color:#d6d9e6}
#tcp .tools svg{width:23px;height:23px}
#tcp .pg{display:none;position:absolute;inset:0;z-index:5;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:rgba(5,6,10,.92);padding:30px;text-align:center}
#tcp .pg.on{display:flex}
#tcp .pg>div{width:80%;height:8px;border-radius:4px;background:#232734;overflow:hidden}
#tcp .pg i{display:block;height:100%;width:0;background:linear-gradient(90deg,#00d4ff,#2f6fe0)}
#tcp .pg .cx{padding:10px 22px;border-radius:20px;background:#232734}
#tcp .as{position:absolute;left:12px;right:12px;top:28%;z-index:6;display:flex;gap:8px;padding:12px;border-radius:16px;background:#1b1e29}
#tcp .as input{flex:1;min-width:0;border:0;border-radius:10px;padding:11px;font-size:16px}
#tcp .as .ok,#tcp .dg .ok{padding:10px 16px;border-radius:10px;background:#00d4ff;color:#04222b;font-weight:800}
#tcp .dg{position:absolute;inset:0;z-index:7;overflow:auto;background:#0a0b10;padding:60px 16px;display:flex;flex-direction:column;gap:10px}
#tcp .dg pre,#tcp .dbgp{white-space:pre-wrap;font-size:11px}"""

TOOLS = 'var T=[["plus","＋","Clip"],["cut","✂","Diviser"],["del","⌫","Suppr."],["dup","⧉","Dupl."],["un","↶","Annuler"],["sp","»","Vitesse"],["vo","♪","Volume"],["fl","◐","Filtre"],["tx","T","Texte"],["ft","▭","Format"]],tb=Q(".tools");'
ICONS = {
 "plus": '<path d="M12 5v14M5 12h14"/>',
 "cut": '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
 "del": '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
 "dup": '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
 "un": '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-4"/>',
 "sp": '<path d="M3 18a9 9 0 1 1 18 0"/><path d="m12 18 5-6"/>',
 "vo": '<path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
 "fl": '<circle cx="9" cy="9" r="6"/><circle cx="15" cy="15" r="6"/>',
 "tx": '<path d="M5 7V5h14v2M12 5v14M9 19h6"/>',
 "ft": '<rect x="6" y="3" width="12" height="18" rx="2"/>'}
BTN = 'b.innerHTML="<i>"+t[1]+"</i>"+t[2];'
NEWBTN = 'b.innerHTML=\'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">\'+TI[t[0]]+"</svg>"+t[2];'
LINK = 'l.href="toole-capcut.css?v=2";D.head.appendChild(l);'
ADD = 'S.clips.push({u:u,d:m.d,'
FIN = 'try{var f=await exp();if(!f)return;'
FIL = 'sub(F.map(function(f){return f[0]}),c.fl,function(i){snap();c.fl=i;draw();again()})'
G = 'if(PH&&G.length){'
if any(c.count(x) != 1 for x in (LINK, TOOLS, BTN, ADD, FIN, FIL, G)) or h.rfind("</body>") < 0:
    sys.exit("Fichiers differents, rien n'a ete modifie.")
import json
c = c.replace(LINK, 'var st=D.createElement("style");st.textContent=' + json.dumps(CSS, ensure_ascii=False) + ';D.head.appendChild(st);var SRC={};')
c = c.replace(TOOLS, "var TI=" + json.dumps(ICONS) + ";" + TOOLS)
c = c.replace(BTN, NEWBTN)
# bug : le montage restait bloque a la 2e ouverture
c = c.replace(G, 'if(PH&&G.length&&S.clips.length){')
c = c.replace(ADD, 'SRC[u]=f;' + ADD)
# video non modifiee : on envoie l'original, sans reencodage
c = c.replace(FIN, 'try{var c0=S.clips[0],o=c0&&SRC[c0.u],MB=window.__tvMax?window.__tvMax():18;'
  'var same=o&&S.clips.length===1&&!S.texts.length&&c0.in<.05&&c0.out>c0.d-.05&&c0.sp===1&&c0.vol===1&&!c0.fl&&S.fit==="fit"&&c0.d<=MAXS()+.3&&o.size<=MB*1048576;'
  'var f=same?o:await exp();if(!f)return;')
c = c.replace(FIL, FIL + ';[].forEach.call(Q(".sub").children,function(b,i){var p=E("i");if(c.th)p.style.backgroundImage="url("+c.th+")";p.style.filter=F[i][1]||"none";b.insertBefore(p,b.firstChild)})')

JS = r'''/* TÕÕLé — télécharger une vidéo de Découvrir avec la fermeture TÕÕLé à la fin */
(function () {
  "use strict";
  if (window.__tfin) return; window.__tfin = 1;
  var busy = false, OUT = 2.6;
  function E(t, css, x) { var e = document.createElement(t); if (css) e.style.cssText = css; if (x != null) e.textContent = x; return e; }
  function say(m) { var d = E("div", "position:fixed;left:16px;right:16px;bottom:90px;z-index:2147483600;padding:12px;border-radius:14px;background:#0f172a;color:#fff;font:600 14px sans-serif;text-align:center", m); document.body.appendChild(d); setTimeout(function () { d.remove(); }, 4000); }
  function get(path) {
    return Promise.resolve().then(function () { return fetch(window.tgUrl(path, "video")); }).then(function (r) { if (!r.ok) throw 1; return r.blob(); })
      .catch(function () { return fetch("https://res.cloudinary.com/mydh3xtz/video/upload/toole/" + path).then(function (r) { if (!r.ok) throw new Error("Vidéo introuvable"); return r.blob(); }); });
  }
  function outro(x, W, H, t, who) {
    var u = Math.min(W, H), k = Math.min(1, t / 0.6), e = 1 - Math.pow(1 - k, 3);
    var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#2a7bff"); g.addColorStop(1, "#06195a");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.translate(W / 2, H / 2); x.textAlign = "center";
    x.strokeStyle = "rgba(255,255,255," + (0.35 * (1 - Math.min(1, t / 1.4))) + ")"; x.lineWidth = u * 0.012;
    x.beginPath(); x.arc(0, 0, u * (0.1 + t * 0.35), 0, 7); x.stroke();
    x.globalAlpha = e; x.scale(0.7 + 0.3 * e, 0.7 + 0.3 * e);
    x.fillStyle = "#fff"; x.font = "900 " + (u * 0.18) + "px sans-serif"; x.fillText("TÕÕLé", 0, 0);
    x.globalAlpha = Math.max(0, Math.min(1, (t - 0.5) * 2));
    x.font = "600 " + (u * 0.042) + "px sans-serif"; x.fillText("La messagerie pensée pour le Burkina Faso", 0, u * 0.11);
    x.fillStyle = "#9fe8ff"; x.font = "800 " + (u * 0.055) + "px sans-serif"; x.fillText(who, 0, u * 0.23);
    x.restore();
  }
  function jingle(ac, dest) {
    [523, 784, 1047].forEach(function (f, i) {
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + 0.1 + i * 0.16;
      o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.connect(g); g.connect(dest); o.start(t); o.stop(t + 0.75);
    });
  }
  function build(blob, who, prog, ctl) {
    return new Promise(function (ok, ko) {
      var M = window.MediaRecorder; if (!M) return ko(new Error("Non disponible sur ce téléphone"));
      var v = document.createElement("video"), url = window.URL.createObjectURL(blob), ac = null, rec = null, raf = 0, done = false, chunks = [], wd = 0;
      v.playsInline = true; v.preload = "auto";
      function stop(err) {
        if (done) return; done = true; cancelAnimationFrame(raf); clearTimeout(wd);
        try { v.pause(); } catch (e) { }
        if (err) { try { rec && rec.stop(); } catch (e) { } clean(); ko(err); }
      }
      function clean() { try { ac && ac.close(); } catch (e) { } window.URL.revokeObjectURL(url); }
      ctl.cancel = function () { stop(new Error("abort")); };
      v.onerror = function () { stop(new Error("Vidéo illisible")); };
      v.onloadeddata = function () {
        v.onloadeddata = null;
        var s = Math.min(1, 960 / Math.max(v.videoWidth, v.videoHeight)), W = Math.round(v.videoWidth * s / 2) * 2 || 540, H = Math.round(v.videoHeight * s / 2) * 2 || 960;
        var cv = document.createElement("canvas"); cv.width = W; cv.height = H; var x = cv.getContext("2d");
        var tracks = cv.captureStream(30).getVideoTracks(), dest = null;
        try { var AC = window.AudioContext || window.webkitAudioContext; ac = new AC(); ac.resume(); dest = ac.createMediaStreamDestination(); ac.createMediaElementSource(v).connect(dest); tracks = tracks.concat(dest.stream.getAudioTracks()); } catch (e) { }
        var mime = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/webm;codecs=vp8,opus", "video/webm"].filter(function (m) { return M.isTypeSupported(m); })[0];
        if (!mime) return stop(new Error("Format non disponible"));
        rec = new M(new MediaStream(tracks), { mimeType: mime, videoBitsPerSecond: 2500000 });
        rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = function () { clean(); var type = mime.split(";")[0]; ok(new Blob(chunks, { type: type })); };
        var end = 0;
        function frame() {
          if (done) return;
          if (!end) {
            x.drawImage(v, 0, 0, W, H);
            x.font = "800 " + Math.round(W * 0.045) + "px sans-serif"; x.fillStyle = "rgba(255,255,255,.75)"; x.fillText("TÕÕLé " + who, W * 0.04, H * 0.05);
            if (isFinite(v.duration)) prog(v.currentTime / (v.duration + OUT));
            if (v.ended) { end = performance.now(); if (dest) jingle(ac, dest); }
          } else {
            var t = (performance.now() - end) / 1000; outro(x, W, H, t, who); prog(0.9 + 0.1 * t / OUT);
            if (t >= OUT) { done = true; clearTimeout(wd); rec.stop(); return; }
          }
          raf = requestAnimationFrame(frame);
        }
        wd = setTimeout(function () { stop(new Error("Trop long, réessaie")); }, ((isFinite(v.duration) ? v.duration : 120) + 30) * 1000);
        v.play().then(function () { rec.start(500); frame(); }).catch(function () { stop(new Error("Lecture refusée")); });
      };
      v.src = url;
    });
  }
  async function save(blob) {
    var name = "toole-video-" + Date.now() + (/mp4/.test(blob.type) ? ".mp4" : ".webm"), C = window.Capacitor;
    if (C && C.isNativePlatform && C.isNativePlatform()) {
      var P = C.Plugins || {}; if (!P.Filesystem || !P.Share) throw new Error("Enregistrement indisponible");
      var data = await new Promise(function (ok, ko) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(",")[1]); }; r.onerror = ko; r.readAsDataURL(blob); });
      var w = await P.Filesystem.writeFile({ path: name, data: data, directory: "CACHE" });
      await P.Share.share({ title: name, url: w.uri, dialogTitle: "Enregistrer la vidéo" });
    } else { var a = document.createElement("a"); a.href = window.URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  }
  async function download(path, who) {
    if (busy) return; busy = true;
    var ctl = { off: false, cancel: function () { ctl.off = true; } };
    var o = E("div", "position:fixed;inset:0;z-index:100070;background:rgba(5,10,25,.9);color:#fff;font:700 15px sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:30px;text-align:center");
    var t = E("div", "", "Chargement de la vidéo…"), bar = E("div", "width:80%;height:8px;border-radius:4px;background:#26304d;overflow:hidden"), f = E("div", "height:100%;width:0;background:linear-gradient(90deg,#00d4ff,#2f6fe0)"), c = E("div", "padding:10px 22px;border-radius:20px;background:#26304d", "Annuler");
    bar.appendChild(f); o.appendChild(t); o.appendChild(bar); o.appendChild(c); document.body.appendChild(o);
    c.onclick = function () { ctl.cancel(); o.remove(); };
    document.querySelectorAll("#tvScr video").forEach(function (v) { v.pause(); });
    try {
      var src = await get(path); if (ctl.off) return;
      var out = await build(src, who, function (p) { var n = Math.min(100, Math.round(p * 100)); f.style.width = n + "%"; t.textContent = "Préparation… " + n + " % · garde l'écran allumé"; }, ctl);
      o.remove(); await save(out);
    } catch (e) {
      o.remove(); if (!/abort|cancel|dismiss/i.test(String(e && (e.message || e)))) say("Téléchargement impossible : " + ((e && e.message) || e));
    } finally { busy = false; }
  }
  setInterval(function () {
    document.querySelectorAll("#tvScr .tvi").forEach(function (it) {
      var rail = it.querySelector(".tvr"); if (!rail || !it.__p || rail.querySelector(".tfin")) return;
      var b = E("button"); b.className = "tfin"; b.innerHTML = "<i>⬇️</i><span></span>";
      b.onclick = function (e) { e.stopPropagation(); var n = it.querySelector(".tvn b"); download(it.__p, n ? n.textContent : ""); };
      rail.appendChild(b);
    });
  }, 700);
})();
'''
shutil.copy(C, "toole-capcut.js.bak")
shutil.copy(H, "index.html.video.bak")
io.open(C, "w", encoding="utf-8").write(c)
io.open(N, "w", encoding="utf-8").write(JS)
i = h.rfind("</body>")
io.open(H, "w", encoding="utf-8").write(h[:i] + '<script src="toole-fin.js"></script>\n' + h[i:])
print("OK, video mise a jour.")
