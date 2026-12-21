(function () {
  var M = [["aucun", "Fond fixe"], ["aurore", "Aurore"], ["bulles", "Bulles"]];
  function get(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  var fx = get("tl_fx", "aucun"), stop = get("tl_stop", "0") === "1";
  function show() {
    document.body.dataset.fx = fx; document.body.classList.toggle("tl-stop", stop);
    var n = M.filter(function (m) { return m[0] === fx; })[0] || M[0];
    document.querySelectorAll(".tl-b-fx").forEach(function (b) { b.textContent = n[1]; });
    document.querySelectorAll(".tl-b-stop").forEach(function (b) { b.textContent = stop ? "▶ Animer" : "⏸ Arrêter"; });
  }
  function btn(c, f) {
    var b = document.createElement("span"); b.className = "tl-btn " + c; b.setAttribute("role", "button");
    b.onclick = function (e) { e.stopPropagation(); f(); show(); }; return b;
  }
  ["scrChat", "scrGroup"].forEach(function (id) {
    var s = document.getElementById(id); if (!s) return;
    var o = document.createElement("div"); o.className = "tl-fx"; s.appendChild(o);
    var bar = document.createElement("div"); bar.style.cssText = "display:flex;gap:8px;justify-content:flex-end;padding:4px 10px";
    bar.appendChild(btn("tl-b-fx", function () { var i = M.map(function (m) { return m[0]; }).indexOf(fx); fx = M[(i + 1) % M.length][0]; set("tl_fx", fx); }));
    bar.appendChild(btn("tl-b-stop", function () { stop = !stop; set("tl_stop", stop ? "1" : "0"); }));
    var h = s.querySelector(".chead, .hdr"); if (h) h.after(bar); else s.prepend(bar);
  });
  show();
})();
