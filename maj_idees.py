import io, shutil, sys
P = "www/toole-idees.js"
s = io.open(P, encoding="utf-8").read()
if "tidV" in s:
    sys.exit("Deja installe.")
a = s.find("  function chip(")
o = s.find("  function open()", a)
b = s.find("\n  }\n", o)
if a < 0 or o < 0 or b < 0:
    sys.exit("Structure inattendue, rien n'a ete modifie.")

NEW = r'''  /* Ecran plein en 3 etapes : relation > niveau > idees */
  var V = null, PG = 0, pushed = false, skip = false, bound = false;
  var TITLES = ["Votre relation", "Votre proximité", "Idées de conversation"];

  function tap(cls, a, v, inner) {
    return "<div role=\"button\" tabindex=\"0\" class=\"" + cls + "\" data-a=\"" + a + "\" data-v=\"" + v + "\">" + inner + "</div>";
  }
  function card(on, a, v, ico, label) {
    return tap("tx-card" + (on ? " on" : ""), a, v, "<span class=\"tx-ico\">" + ico + "</span><span class=\"tx-lab\">" + label + "</span><span class=\"tx-arr\">›</span>");
  }
  function body() {
    if (PG === 0) return RELS.map(function (r) { return card(S.rel === r[0], "rel", r[0], r[1], r[2]); }).join("");
    if (PG === 1) return LVLS.map(function (l, i) { return card(S.lvl === i, "lvl", i, l[0], l[1]); }).join("");
    var its = pool(), it = its[S.q[S.qi]], g = S.tab === "g", h = "";
    h += "<div class=\"tx-seg\">" + tap("tx-tab" + (g ? "" : " on"), "tab", "t", "💬 Sujets") + tap("tx-tab" + (g ? " on" : ""), "tab", "g", "🎲 Jeux") + "</div>";
    h += "<div class=\"tx-feat\"><div class=\"tx-small\">" + (g ? "Jeu du moment" : "Idée du moment · " + esc(it[0])) + "</div>";
    if (g) h += "<div class=\"tx-big\">" + esc(it[0]) + "</div><div class=\"tx-txt\">" + esc(it[1]) + "</div>";
    else {
      h += "<div class=\"tx-steps\">" + STEPS.map(function (x, i) { return tap("tx-step" + (S.step === i ? " on" : ""), "step", i, x); }).join("") + "</div>";
      h += "<div class=\"tx-big\">" + esc(it[1 + S.step]) + "</div><div class=\"tx-hint\">" + HINT[S.step] + "</div>";
    }
    h += "<div class=\"tx-act\">" + tap("tx-go", "use", "", "Utiliser") + tap("tx-more", "more", "", "↻ Autre idée") + "</div></div>";
    h += "<div class=\"tx-small tx-pad\">" + its.length + (g ? " jeux" : " conversations") + " · touche pour choisir</div>";
    h += its.map(function (x, i) {
      return tap("tx-item", "pick", i, "<b>" + esc((g ? "🎲 " : "") + x[0]) + "</b>" + (g ? "" : esc(x[1])));
    }).join("");
    return h;
  }
  function draw(dir) {
    if (!V) return;
    var main = V.querySelector(".tx-main"), top = main.scrollTop, nm = pName();
    V.querySelector(".tx-title").textContent = TITLES[PG];
    V.querySelector(".tx-with").textContent = nm ? "Avec " + nm : "";
    V.querySelector(".tx-dots").innerHTML = [0, 1, 2].map(function (i) { return "<i class=\"" + (i <= PG ? "on" : "") + "\"></i>"; }).join("");
    main.innerHTML = "<div class=\"tx-page" + (dir ? " " + dir : "") + "\">" + body() + "</div>";
    main.scrollTop = dir ? 0 : top;
  }
  function go(n) { var d = n > PG ? "next" : "prev"; PG = n; draw(d); }

  function close(fromPop) {
    if (!V) return;
    var old = V; V = null;
    old.classList.remove("show");
    setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 260);
    if (pushed && !fromPop) { skip = true; history.back(); }
    pushed = false;
  }
  function back() { if (PG > 0) go(PG - 1); else close(); }

  function onPop(e) {
    if (skip) { skip = false; e.stopImmediatePropagation(); return; }
    if (!V) return;
    e.stopImmediatePropagation();
    if (PG > 0) { go(PG - 1); history.pushState({ tid: 1 }, ""); }
    else close(true);
  }

  function put(text) {
    var t = $("txt");
    if (!t) return;
    var cur = t.value || "";
    t.value = cur ? (cur.replace(/\s+$/, "") + " " + text) : text;
    try { t.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) { }
    close();
    try { t.focus(); } catch (e) { }
  }

  function onClick(e) {
    var t = e.target;
    while (t && t !== V && !(t.getAttribute && t.getAttribute("data-a"))) t = t.parentNode;
    if (!t || t === V) return;
    var a = t.getAttribute("data-a"), v = t.getAttribute("data-v");
    if (a === "back") back();
    else if (a === "close") close();
    else if (a === "rel") { S.rel = v; save(); reset(); go(1); }
    else if (a === "lvl") { S.lvl = parseInt(v, 10) || 0; save(); reset(); go(2); }
    else if (a === "tab") { S.tab = v; reset(); draw(); }
    else if (a === "step") { S.step = parseInt(v, 10) || 0; draw(); }
    else if (a === "more") { nextIdea(); draw(); }
    else if (a === "pick") {
      var k = S.q.indexOf(parseInt(v, 10));
      if (k > -1) { S.qi = k; S.step = 0; draw(); V.querySelector(".tx-main").scrollTop = 0; }
    }
    else if (a === "use") {
      var it = pool()[S.q[S.qi]];
      if (it) put(S.tab === "g" ? it[1] : it[1 + S.step]);
    }
  }

  function viewCss() {
    if (document.getElementById("tidVCss")) return;
    var c = document.createElement("style");
    c.id = "tidVCss";
    c.textContent =
      "#tidV{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;background:#f5f9ff;color:#0b2a5b;transform:translateX(100%);transition:transform .26s ease;text-align:left}" +
      "#tidV.show{transform:none}" +
      "#tidV *{box-sizing:border-box}" +
      "#tidV [role=button]{cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent;transition:transform .12s}" +
      "#tidV [role=button]:active{transform:scale(.97)}" +
      "#tidV .tx-head{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;background:#fff;box-shadow:0 2px 10px rgba(47,111,224,.1)}" +
      "#tidV .tx-nav{width:40px;height:40px;flex:none;border-radius:50%;background:#e8f2ff;display:flex;align-items:center;justify-content:center;font-size:24px}" +
      "#tidV .tx-names{flex:1;min-width:0}" +
      "#tidV .tx-title{font-size:17px;font-weight:800;color:#0a7cff}" +
      "#tidV .tx-with{font-size:12px;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      "#tidV .tx-dots{display:flex;gap:6px;padding:10px 16px 4px}" +
      "#tidV .tx-dots i{flex:1;height:4px;border-radius:2px;background:#d6e4f7;transition:background .25s}" +
      "#tidV .tx-dots i.on{background:#1f9be0}" +
      "#tidV .tx-main{flex:1;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain}" +
      "#tidV .tx-page{padding:10px 14px calc(24px + env(safe-area-inset-bottom))}" +
      "#tidV .next{animation:txN .25s ease}#tidV .prev{animation:txP .25s ease}" +
      "@keyframes txN{from{opacity:0;transform:translateX(40px)}}" +
      "@keyframes txP{from{opacity:0;transform:translateX(-40px)}}" +
      "#tidV .tx-card{display:flex;align-items:center;gap:14px;padding:16px;margin-bottom:10px;border-radius:18px;background:#fff;border:2px solid transparent;box-shadow:0 3px 12px rgba(47,111,224,.08)}" +
      "#tidV .tx-card.on{border-color:#1f9be0;background:#e6f6ff}" +
      "#tidV .tx-ico{font-size:24px}#tidV .tx-lab{flex:1;font-size:16px;font-weight:700}#tidV .tx-arr{font-size:22px;opacity:.4}" +
      "#tidV .tx-seg{display:flex;gap:4px;padding:4px;border-radius:22px;background:#e3edfb;margin-bottom:12px}" +
      "#tidV .tx-tab{flex:1;text-align:center;padding:9px;border-radius:18px;font-weight:700}" +
      "#tidV .tx-tab.on,#tidV .tx-step.on,#tidV .tx-go{background:linear-gradient(135deg,#00c2e0,#2f6fe0);color:#fff}" +
      "#tidV .tx-feat{padding:16px;border-radius:20px;background:#e0f7fb;border:1px solid #9fe3f0}" +
      "#tidV .tx-small{font-size:12px;opacity:.65}#tidV .tx-pad{padding:14px 4px 8px}" +
      "#tidV .tx-steps{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}" +
      "#tidV .tx-step{padding:6px 12px;border-radius:16px;background:#fff;font-size:13px;font-weight:700}" +
      "#tidV .tx-big{font-size:17px;font-weight:700;line-height:1.4;margin-top:10px}" +
      "#tidV .tx-txt{font-size:14px;line-height:1.4;margin-top:4px}#tidV .tx-hint{font-size:12px;opacity:.65;margin-top:6px}" +
      "#tidV .tx-act{display:flex;gap:8px;margin-top:14px}" +
      "#tidV .tx-go,#tidV .tx-more{flex:1;text-align:center;padding:11px;border-radius:20px;font-weight:800}" +
      "#tidV .tx-more{background:#fff}" +
      "#tidV .tx-item{padding:12px 14px;margin-bottom:8px;border-radius:14px;background:#fff;font-size:14px;line-height:1.4}" +
      "#tidV .tx-item b{display:block;font-size:12px;color:#3d5f94;margin-bottom:2px}";
    document.head.appendChild(c);
  }

  function open() {
    var p = curPeer();
    if (!p || V) return;
    S.pid = String(p.id);
    load(); S.tab = "t"; reset(); PG = 0;
    viewCss();
    try { if (document.activeElement) document.activeElement.blur(); } catch (e) { }
    V = document.createElement("div");
    V.id = "tidV";
    V.innerHTML = "<div class=\"tx-head\">" + tap("tx-nav", "back", "", "‹") + "<div class=\"tx-names\"><div class=\"tx-title\"></div><div class=\"tx-with\"></div></div>" + tap("tx-nav", "close", "", "×") + "</div><div class=\"tx-dots\"></div><div class=\"tx-main\"></div>";
    V.onclick = onClick;
    document.body.appendChild(V);
    draw();
    void V.offsetWidth;
    V.classList.add("show");
    if (!bound) { window.addEventListener("popstate", onPop, true); bound = true; }
    history.pushState({ tid: 1 }, ""); pushed = true;
  }
'''
shutil.copy(P, "toole-idees.js.bak")
io.open(P, "w", encoding="utf-8").write(s[:a] + NEW + s[b + 5:])
print("OK, ecran mis a jour.")
