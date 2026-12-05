/* TÕÕLé ID — scanner dans l'app (plugin @capacitor-mlkit/barcode-scanning). Charger après toole-id.js. */
(function(){
  function token(v){try{var u=new URL(v);var t=u.searchParams.get('t');if(t)return t}catch(e){}
    var m=String(v).match(/[0-9a-f]{32}/);return m?m[0]:null}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  async function scan(){
    if(!(window.Capacitor&&Capacitor.registerPlugin))return alert('Scanner disponible seulement dans l\'app');
    var BS=Capacitor.registerPlugin('BarcodeScanner');
    try{var a=await BS.isGoogleBarcodeScannerModuleAvailable();
      if(!a.available){await BS.installGoogleBarcodeScannerModule();return alert('Module de scan en cours d\'installation. Réessaie dans quelques secondes.')}}catch(e){}
    try{var p=await BS.requestPermissions();if(p.camera!=='granted'&&p.camera!=='limited')return alert('Autorise la caméra pour scanner');
      var r=await BS.scan();var raw=r.barcodes&&r.barcodes[0]&&r.barcodes[0].rawValue;if(!raw)return;
      var t=token(raw);if(!t)return alert('Ce QR n\'est pas un TÕÕLé ID');
      var d=await TooleID.fetchPublic(t);if(!d||!d.id_number)return alert('TÕÕLé ID introuvable ou suspendu');
      var nm=d.name||d.pseudo||'Utilisateur';
      var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:99999;background:#fff;padding:26px;text-align:center;font-family:sans-serif;overflow:auto';
      ov.innerHTML='<h2 style="color:#1565FF">TÕÕLé ID</h2><h1>'+esc(nm)+(d.certified?' ✓':'')+'</h1>'+(d.pseudo?'<p>@'+esc(d.pseudo)+'</p>':'')+'<p style="color:#666">'+esc(d.id_number)+'</p>'+(d.bio?'<p>'+esc(d.bio)+'</p>':'')+(d.phone?'<p>📞 '+esc(d.phone)+'</p>':'')+(d.email?'<p>✉️ '+esc(d.email)+'</p>':'')+'<button id="ts-x" style="margin-top:20px;padding:12px 28px">Fermer</button>';
      document.body.appendChild(ov);ov.querySelector('#ts-x').onclick=function(){ov.remove()};
    }catch(e){if(!/cancel/i.test(String(e&&e.message||e)))alert('Erreur : '+(e.message||e))}
  }
  window.TooleIDScan=scan;
  setInterval(function(){var pr=document.getElementById('scrProfil');
    if(!pr||document.getElementById('tsBtn')||!document.getElementById('tiBtn'))return;
    var b=document.createElement('button');b.id='tsBtn';b.textContent='Scanner un TÕÕLé ID';
    b.style.cssText='display:block;margin:0 auto 16px;padding:12px 22px;border:2px solid #1565FF;border-radius:14px;background:#fff;color:#1565FF;font-weight:700;font-size:15px';
    b.onclick=scan;document.getElementById('tiBtn').after(b)},800);
})();
