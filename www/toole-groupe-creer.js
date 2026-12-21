(function () {
  window.createGroup = async function () {
    var btn = document.getElementById("gCreate"), name = document.getElementById("gName").value.trim();
    var pseudos = (document.getElementById("gMem").value || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
    var msg = document.getElementById("gErr");
    if (!msg) { msg = document.createElement("div"); msg.id = "gErr"; msg.style.cssText = "margin:8px 0;font-size:13px;color:#c0182b"; btn.after(msg); }
    function say(t) { msg.textContent = t; }
    if (!name) return say("Donne un nom au groupe.");
    if (!window.__gPhoto) return say("Choisis une photo pour le groupe.");
    btn.disabled = true; say("Création en cours…");
    var step = "groupe";
    try {
      var id;
      try { id = await api("/rest/v1/rpc/toole_create_group", { method: "POST", body: JSON.stringify({ p_name: name }) }); }
      catch (e) {
        if (!/find the function|does not exist/i.test(e.message)) throw e;
        var rows = await api("/rest/v1/groups", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ name: name, created_by: me() }) });
        id = rows[0].id;
        step = "membre";
        await api("/rest/v1/group_members", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ group_id: id, user_id: me() }) });
      }
      var missed = [];
      try {
        var r = await fetch(URL + "/storage/v1/object/avatars/" + me() + "/g_" + id + ".jpg", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + sess().access_token, "Content-Type": "image/jpeg", "x-upsert": "true" }, body: window.__gPhoto });
        if (!r.ok) missed.push("la photo");
      } catch (e) { missed.push("la photo"); }
      for (var i = 0; i < pseudos.length; i++) {
        try {
          var uid = await api("/rest/v1/rpc/id_by_pseudo", { method: "POST", body: JSON.stringify({ p: pseudos[i] }) });
          if (!uid) throw 1;
          await api("/rest/v1/group_members", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ group_id: id, user_id: uid }) });
        } catch (e) { missed.push(pseudos[i]); }
      }
      closeSheet(); toast(missed.length ? "Groupe créé, sans : " + missed.join(", ") : "Groupe créé"); loadGroups();
    } catch (e) { btn.disabled = false; say("Échec (" + step + ") : " + e.message); }
  };
})();
