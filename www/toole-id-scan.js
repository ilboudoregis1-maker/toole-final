/* TÕÕLé ID — scanner dans l'app (plugin @capacitor-mlkit/barcode-scanning). Charger après toole-id-more.js. */
(function(){
  function T(m){(window.TooleIDToast||function(x){console.log(x)})(m)}
  function token(v){try{var u=new URL(v);var t=u.searchParams.get('t');if(t)return t}catch(e){}
    var m=String(v).match(/[0-9a-f]{32}/);return m?m[0]:null}
  function real(n){return n&&!/^(joueur|player|utilisateur)$/i.test(String(n).trim())?n:null}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function show(d){
    var nm=real(d.name)||d.pseudo||'Utilisateur',ini=esc(nm.trim().slice(0,2).toUpperCase());
    var ov=document.createElement('div');ov.className='tid-ov';ov.style.cssText='position:fixed;inset:0;z-index:2147483000;background:rgba(10,20,50,.6);display:flex;align-items:center;justify-content:center;padding:22px;font-family:system-ui,sans-serif';
    var row=function(i,t){return t?'<div style="margin:8px 0;font-size:15px;color:#0a2a66">'+i+' '+esc(t)+'</div>':''};
    ov.innerHTML='<div style="background:#fff;border-radius:26px;padding:26px 22px;max-width:380px;width:100%;text-align:center;color:#0a2a66">'+
      '<div style="width:84px;height:84px;border-radius:50%;background:#1565FF;color:#fff;font-size:30px;font-weight:800;display:flex;align-items:center;justify-content:center;margin:0 auto 10px">'+ini+'</div>'+
      '<div style="font-size:21px;font-weight:800">'+esc(nm)+(d.certified?' ✓':(d.verified?' ✓':''))+'</div>'+(d.pseudo&&real(d.name)?'<div style="color:#5b6b85">@'+esc(d.pseudo)+'</div>':'')+
      '<div style="margin:10px 0;font-family:monospace;font-size:12px;color:#5b6b85">'+esc(d.id_number)+'</div>'+
      (d.bio?'<div style="margin:8px 0;font-size:15px">'+esc(d.bio)+'</div>':'')+row('💼',[d.job,d.company].filter(Boolean).join(' · '))+row('📞',d.phone)+row('✉️',d.email)+
      '<div class="tid-xx" style="margin-top:18px;padding:15px;border-radius:16px;background:#1565FF;color:#fff;font-weight:800;cursor:pointer">Fermer</div></div>';
    document.body.appendChild(ov);ov.querySelector('.tid-xx').onclick=function(){ov.remove()}}
  async function scan(){
    var C=window.Capacitor;
    if(!(C&&C.isNativePlatform&&C.isNativePlatform()))return T("Le scanner marche seulement dans l'app");
    var BS=(C.Plugins&&C.Plugins.BarcodeScanner)||(C.registerPlugin?C.registerPlugin('BarcodeScanner'):null);
    if(!BS)return T('Scanner indisponible : mets à jour l\'app');
    try{var a=await BS.isGoogleBarcodeScannerModuleAvailable();
      if(!a.available){await BS.installGoogleBarcodeScannerModule();return T('Module de scan en installation. Réessaie dans quelques secondes.')}}catch(e){}
    try{var p=await BS.requestPermissions();if(p.camera!=='granted'&&p.camera!=='limited')return T('Autorise la caméra pour scanner');
      var r=await BS.scan();var raw=r.barcodes&&r.barcodes[0]&&r.barcodes[0].rawValue;if(!raw)return;
      var t=token(raw);if(!t)return T("Ce QR n'est pas un TÕÕLé ID");
      var d=await TooleID.fetchPublic(t);if(!d||!d.id_number)return T('TÕÕLé ID introuvable ou suspendu');
      show(d);
    }catch(e){var m=String(e&&e.message||e);if(!/cancel|dismiss/i.test(m))T('Erreur : '+m)}
  }
  window.TooleIDScan=scan;
})();
