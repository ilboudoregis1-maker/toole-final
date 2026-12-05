/* TÕÕLé ID v4.1 — écran moderne, confidentialité, carte à imprimer soi-même (PDF).
   Charger après toole-id.js. Remplace TooleID.open. N'utilise ni alert() ni confirm() (illisibles dans l'app). */
(function(){
  var SITE='https://ilboudoregis1-maker.github.io/toole-officiel/';
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function J(o){return JSON.stringify(o)}
  function cap(){return window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()}
  function plug(n){var C=window.Capacitor;if(!C)return null;if(C.Plugins&&C.Plugins[n])return C.Plugins[n];try{return C.registerPlugin?C.registerPlugin(n):null}catch(e){return null}}

  // ---------- Style
  if(!document.getElementById('tid-css')){var st=document.createElement('style');st.id='tid-css';st.textContent=
   '.tid-scr{position:fixed;inset:0;z-index:99999;background:#f2f6ff;overflow:auto;font-family:system-ui,-apple-system,Roboto,sans-serif;color:#0a2a66;padding:calc(env(safe-area-inset-top,0px) + 16px) 16px 110px;box-sizing:border-box}'+
   '.tid-scr *{box-sizing:border-box}.tid-scr button,.tid-scr input,.tid-scr textarea{all:unset;box-sizing:border-box}'+
   '.tid-top{display:flex;align-items:center;gap:12px;margin-bottom:16px}'+
   '.tid-scr .tid-back{width:44px;height:44px;flex:none;border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(10,42,102,.12);display:flex;align-items:center;justify-content:center;cursor:pointer}'+
   '.tid-h{margin:0;font-size:21px;font-weight:800;color:#0a2a66}'+
   '.tid-card{border-radius:26px;padding:20px;background:linear-gradient(135deg,#1565FF,#0b2a8a);color:#fff;box-shadow:0 14px 30px rgba(21,101,255,.35);text-align:center}'+
   '.tid-qr{width:min(240px,70vw);margin:14px auto;padding:12px;background:#fff;border-radius:20px}.tid-qr svg{width:100%;height:auto;display:block}'+
   '.tid-chip{display:inline-block;padding:4px 12px;border-radius:20px;background:rgba(255,255,255,.2);font-size:12px;font-weight:700;letter-spacing:.5px}'+
   '.tid-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:16px 0}'+
   '.tid-tile{background:#fff;border-radius:18px;padding:14px 4px;text-align:center;font-size:13px;font-weight:700;box-shadow:0 2px 10px rgba(10,42,102,.08);cursor:pointer}'+
   '.tid-tile b{display:block;font-size:24px;margin-bottom:4px}'+
   '.tid-row{display:flex;align-items:center;justify-content:space-between;background:#fff;border-radius:16px;padding:16px;margin:10px 0;font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 2px 10px rgba(10,42,102,.06)}'+
   '.tid-row.d{color:#c4281c}.tid-row i{font-style:normal;opacity:.4;font-size:20px}'+
   '.tid-grp{background:#fff;border-radius:18px;padding:4px 16px;margin:10px 0 18px;box-shadow:0 2px 10px rgba(10,42,102,.06)}'+
   '.tid-sr{display:flex;align-items:center;justify-content:space-between;padding:14px 0;border-bottom:1px solid #eef3ff;font-size:15px;font-weight:600}.tid-sr:last-child{border:0}'+
   '.tid-sw{position:relative;width:48px;height:28px;flex:none}.tid-sw input{position:absolute;opacity:0;width:100%;height:100%;margin:0;cursor:pointer;z-index:2}'+
   '.tid-sw span{position:absolute;inset:0;border-radius:20px;background:#cdd8ee;transition:.2s}.tid-sw span:after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:.2s;box-shadow:0 1px 3px rgba(0,0,0,.3)}'+
   '.tid-sw input:checked+span{background:#1565FF}.tid-sw input:checked+span:after{left:23px}'+
   '.tid-lb{font-size:13px;font-weight:700;color:#5b6b85;margin:12px 2px 6px;display:block}'+
   '.tid-scr .tid-in{display:block;width:100%;padding:13px 14px;border:1.5px solid #cfe0ff;border-radius:14px;background:#fff;font-size:15px;color:#0a2a66;min-height:48px;-webkit-user-select:text;user-select:text;font-family:inherit}'+
   '.tid-scr .tid-ta{min-height:84px;overflow:auto;white-space:pre-wrap}'+
   '.tid-scr .tid-btn{display:block;width:100%;text-align:center;padding:16px;border-radius:16px;background:#1565FF;color:#fff;font-weight:800;font-size:16px;cursor:pointer;box-shadow:0 8px 18px rgba(21,101,255,.3)}'+
   '.tid-bar{position:fixed;left:0;right:0;bottom:0;padding:12px 16px calc(env(safe-area-inset-bottom,0px) + 14px);background:linear-gradient(transparent,#f2f6ff 35%)}'+
   '.tid-chips{display:flex;gap:8px;margin:14px 0}.tid-chp{flex:1;text-align:center;padding:11px 4px;border-radius:14px;border:2px solid;font-weight:800;font-size:14px;background:#fff;cursor:pointer}'+
   '.tid-hint{color:#5b6b85;font-size:14px;line-height:1.45;margin:0 0 14px}'+
   '.tid-toast{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 90px);transform:translateX(-50%);max-width:88vw;background:#0a2a66;color:#fff;padding:13px 20px;border-radius:30px;font:600 14px system-ui,sans-serif;z-index:2147483000;box-shadow:0 8px 24px rgba(0,0,0,.3);text-align:center}'+
   '.tid-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(10,20,50,.55);display:flex;align-items:center;justify-content:center;padding:24px}'+
   '.tid-dlg{background:#fff;border-radius:22px;padding:22px;max-width:360px;width:100%;color:#0a2a66;font-family:system-ui,sans-serif}'+
   '.tid-dlg p{margin:0 0 18px;font-size:16px;line-height:1.45;font-weight:600}.tid-dlg .r{display:flex;gap:10px}.tid-dlg button{all:unset;box-sizing:border-box;flex:1;text-align:center;padding:13px;border-radius:14px;font-weight:800;cursor:pointer}';
   document.head.appendChild(st)}

  function toast(m){var t=document.createElement('div');t.className='tid-toast';t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},3200)}
  window.TooleIDToast=toast;
  function ask(m,ok){return new Promise(function(res){var o=document.createElement('div');o.className='tid-ov';
    o.innerHTML='<div class="tid-dlg"><p>'+esc(m)+'</p><div class="r"><button class="tid-n" style="background:#eef3ff;color:#0a2a66">Annuler</button><button class="tid-y" style="background:#c4281c;color:#fff">'+esc(ok||'OK')+'</button></div></div>';
    document.body.appendChild(o);o.querySelector('.tid-n').onclick=function(){o.remove();res(false)};o.querySelector('.tid-y').onclick=function(){o.remove();res(true)}})}
  function screen(title,body,bar){
    var ov=document.createElement('div');ov.className='tid-scr';
    ov.innerHTML='<div class="tid-top"><button class="tid-back"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0a2a66" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><h2 class="tid-h">'+title+'</h2></div><div class="bd">'+body+'</div>'+(bar?'<div class="tid-bar">'+bar+'</div>':'');
    document.body.appendChild(ov);ov.querySelector('.tid-back').onclick=function(){ov.remove()};return ov}

  // ---------- Enregistrer / partager un fichier (le téléchargement direct ne marche pas dans l'app)
  function b64(blob){return new Promise(function(ok,ko){var r=new FileReader();r.onload=function(){ok(String(r.result).split(',')[1])};r.onerror=ko;r.readAsDataURL(blob)})}
  async function saveFile(blob,name){
    if(cap()){
      var FS=plug('Filesystem'),SH=plug('Share');if(!FS||!SH)throw new Error('plugin fichier indisponible');
      var w=await FS.writeFile({path:name,data:await b64(blob),directory:'CACHE'});
      await SH.share({title:name,url:w.uri,dialogTitle:'Enregistrer ou imprimer ma carte'});
    }else dlBlob(blob,name)}
  async function shareLink(u){
    try{
      if(cap()){var SH=plug('Share');if(!SH)throw new Error('partage indisponible');await SH.share({title:'Mon TÕÕLé ID',text:'Voici mon TÕÕLé ID',url:u,dialogTitle:'Partager mon TÕÕLé ID'})}
      else if(navigator.share){await navigator.share({title:'TÕÕLé ID',url:u})}
      else{await navigator.clipboard.writeText(u);toast('Lien copié')}
    }catch(e){if(!/cancel|abort|dismiss/i.test(String(e&&(e.message||e))))toast('Partage impossible : '+(e.message||e))}}

  // ---------- Carte physique (canvas 300 dpi : 1011 x 638 px = 85,6 x 54 mm)
  function img(src){return new Promise(function(ok,ko){var i=new Image();i.onload=function(){ok(i)};i.onerror=ko;i.src=src})}
  async function drawCard(d,accent){
    var W=1011,H=638,c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
    function rr(a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
    function wrap(t,px,py,mw,lh){var w=String(t||'').split(' '),l='';w.forEach(function(k){var n=l?l+' '+k:k;if(x.measureText(n).width>mw&&l){x.fillText(l,px,py);py+=lh;l=k}else l=n});if(l)x.fillText(l,px,py);return py+lh}
    var g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,accent||'#1565FF');g.addColorStop(1,'#0b2a8a');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle='#fff';x.font='bold 70px sans-serif';x.fillText('TÕÕLé',60,115);
    x.font='28px sans-serif';x.globalAlpha=.85;x.fillText('Mon identité, un scan suffit',60,160);x.globalAlpha=1;
    x.font='bold 52px sans-serif';var y=wrap(d.name||d.pseudo||'',60,300,520,60);
    x.font='34px sans-serif';if(d.pseudo)x.fillText('@'+d.pseudo,60,y+4);
    x.font='28px monospace';x.fillText(d.id_number||'',60,H-60);
    var q=qrcode(0,'M');q.addData(SITE+'id.html?t='+d.token);q.make();var qi=await img(q.createDataURL(10,0));
    x.fillStyle='#fff';rr(W-340,(H-290)/2,290,290,26);x.fill();x.drawImage(qi,W-340+20,(H-290)/2+20,250,250);
    return c}
  // PDF : plusieurs cartes par page A4 (2 x 5), recto seulement, traits de découpe
  function jpg(c){var b=atob(c.toDataURL('image/jpeg',0.95).split(',')[1]),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
  function pdfCards(canvases){
    var E=new TextEncoder(),parts=[],len=0,off={};
    function put(b){if(typeof b==='string')b=E.encode(b);parts.push(b);len+=b.length}
    var N=canvases.length,per=10,PG=Math.ceil(N/per),total=2+N+2*PG;
    var CW=242.64,CH=153.0,PW=595.28,PH=841.89,X0=(PW-2*CW)/2,Y0=(PH-5*CH)/2;
    put('%PDF-1.4\n');
    off[1]=len;put('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    var kids=[];for(var p=0;p<PG;p++)kids.push((3+N+2*p+1)+' 0 R');
    off[2]=len;put('2 0 obj\n<< /Type /Pages /Count '+PG+' /Kids ['+kids.join(' ')+'] >>\nendobj\n');
    canvases.forEach(function(c,i){var n=3+i,j=jpg(c);off[n]=len;
      put(n+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+c.width+' /Height '+c.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+j.length+' >>\nstream\n');put(j);put('\nendstream\nendobj\n')});
    for(var pg=0;pg<PG;pg++){var cn=3+N+2*pg,pn=cn+1,cs='',xo='';
      for(var k=0;k<per;k++){var idx=pg*per+k;if(idx>=N)break;var col=k%2,row=Math.floor(k/2),x=X0+col*CW,y=PH-Y0-(row+1)*CH;
        cs+='q '+CW+' 0 0 '+CH+' '+x.toFixed(2)+' '+y.toFixed(2)+' cm /Im'+(3+idx)+' Do Q\n0.6 G 0.4 w '+x.toFixed(2)+' '+y.toFixed(2)+' '+CW+' '+CH+' re S\n';xo+='/Im'+(3+idx)+' '+(3+idx)+' 0 R '}
      off[cn]=len;put(cn+' 0 obj\n<< /Length '+cs.length+' >>\nstream\n'+cs+'endstream\nendobj\n');
      off[pn]=len;put(pn+' 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PW+' '+PH+'] /Resources << /XObject << '+xo+'>> >> /Contents '+cn+' 0 R >>\nendobj\n')}
    var xr=len;put('xref\n0 '+(total+1)+'\n0000000000 65535 f \n');
    for(var n=1;n<=total;n++)put(String(off[n]).padStart(10,'0')+' 00000 n \n');
    put('trailer\n<< /Size '+(total+1)+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF');
    return new Blob(parts,{type:'application/pdf'})}
  function dlBlob(b,name){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove()}
  function dl(c,name){c.toBlob(function(b){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove()},'image/png')}

  async function myCardData(id){
    var p=((await api('/rest/v1/profiles?select=pseudo,name&id=eq.'+me()))||[])[0]||{};
    var v=((await api('/rest/v1/toole_id_visibility?select=*&user_id=eq.'+me()))||[])[0]||{};
    return {id_number:id.id_number,token:id.public_token,pseudo:p.pseudo,name:v.show_name===false?null:p.name,bio:v.show_bio?v.bio:null,
      phone:v.show_phone?v.phone:null,email:v.show_email?v.public_email:null,job:v.show_job?v.job:null,company:v.show_job?v.company:null}}

  // ---------- Écrans
  async function privacy(){
    var v=((await api('/rest/v1/toole_id_visibility?select=*&user_id=eq.'+me()))||[])[0]||{};
    var T=[['show_name','Mon nom'],['show_photo','Ma photo'],['show_bio','Ma description'],['show_phone','Mon téléphone'],['show_email','Mon e-mail'],['show_links','Mes liens'],['show_job','Ma profession et mon entreprise']];
    var F=[['bio','Description','ta'],['phone','Téléphone'],['public_email','E-mail public'],['links','Liens'],['job','Profession'],['company','Entreprise']];
    var h='<p class="tid-hint">Choisis ce que voit une personne qui scanne ton QR. Rien n\'est affiché sans ton accord.</p><div class="tid-grp">';
    T.forEach(function(t){h+='<div class="tid-sr"><span>'+t[1]+'</span><label class="tid-sw"><input type="checkbox" data-k="'+t[0]+'" '+(v[t[0]]?'checked':'')+'><span></span></label></div>'});
    h+='</div><div class="tid-h" style="font-size:17px;margin:6px 2px">Informations à partager</div>';
    F.forEach(function(f){h+='<label class="tid-lb">'+f[1]+'</label>'+(f[2]==='ta'?'<textarea data-f="'+f[0]+'" class="tid-in tid-ta">'+esc(v[f[0]])+'</textarea>':'<input data-f="'+f[0]+'" class="tid-in" value="'+esc(v[f[0]])+'">')});
    var ov=screen('Confidentialité',h,'<button class="tid-btn tid-sv">Enregistrer</button>');
    ov.querySelector('.tid-sv').onclick=async function(){var p={};
      ov.querySelectorAll('[data-k]').forEach(function(i){p[i.dataset.k]=i.checked});
      ov.querySelectorAll('[data-f]').forEach(function(i){var x=(i.value!==undefined?i.value:i.textContent)||'';p[i.dataset.f]=x.trim()||null});
      try{await TooleID.saveVisibility(p);toast('Enregistré ✓');ov.remove()}catch(e){toast('Erreur : '+(e.message||e))}}}

  async function card(id){
    var tp=(await api('/rest/v1/toole_card_templates?select=*&active=eq.true&order=id'))||[],cur=tp[0]||{id:1,accent:'#1565FF'};
    var d=await myCardData(id);
    var h='<p class="tid-hint">Télécharge ta carte en PDF, puis imprime-la chez toi ou dans n\'importe quel secrétariat. Le PDF contient 10 cartes à découper.</p><div class="tid-pv"></div><div class="tid-chips">'+
      tp.map(function(t){return '<div class="tid-chp" data-t="'+t.id+'" data-a="'+esc(t.accent)+'" style="border-color:'+esc(t.accent)+';color:'+esc(t.accent)+'">'+esc(t.name)+'</div>'}).join('')+'</div>';
    var ov=screen('Ma carte',h,'<button class="tid-btn tid-d1">Télécharger ma carte (PDF)</button>'),pv=ov.querySelector('.tid-pv');
    function mark(){ov.querySelectorAll('[data-t]').forEach(function(b){var on=b.dataset.t==cur.id;b.style.background=on?b.dataset.a:'#fff';b.style.color=on?'#fff':b.dataset.a})}
    async function show(){pv.innerHTML='';var c=await drawCard(d,cur.accent);c.style.cssText='width:100%;border-radius:16px;box-shadow:0 10px 24px rgba(10,42,102,.25);display:block';pv.appendChild(c);mark()}
    ov.querySelectorAll('[data-t]').forEach(function(b){b.onclick=function(){cur=tp.filter(function(t){return t.id==b.dataset.t})[0];show()}});
    ov.querySelector('.tid-d1').onclick=async function(){
      try{var c=await drawCard(d,cur.accent),L=[];for(var i=0;i<10;i++)L.push(c);
        toast('Préparation du PDF…');await saveFile(pdfCards(L),'ma-carte-toole-id.pdf')}
      catch(e){if(!/cancel|dismiss/i.test(String(e&&(e.message||e))))toast('Erreur : '+(e.message||e))}};
    show()}

  async function hub(){
    var id=await TooleID.myId();if(!id)return toast('TÕÕLé ID indisponible pour ce compte');
    var p={};try{p=((await api('/rest/v1/profiles?select=pseudo,name&id=eq.'+me()))||[])[0]||{}}catch(e){}
    var link=SITE+'id.html?t='+id.public_token,off=id.status==='suspendu';
    var h='<div class="tid-card"><span class="tid-chip">'+(off?'SUSPENDU':'TÕÕLé ID · ACTIF')+'</span><div class="tid-qr">'+TooleID.qrSvg(id.public_token)+'</div>'+
      '<div style="font-size:21px;font-weight:800">'+esc(p.name||p.pseudo||'')+'</div>'+(p.pseudo?'<div style="opacity:.85;margin-top:2px">@'+esc(p.pseudo)+'</div>':'')+
      '<div style="margin-top:10px;font-family:monospace;font-size:13px;opacity:.9">'+esc(id.id_number)+'</div></div>'+
      '<div class="tid-tiles"><div class="tid-tile tid-a1"><b>📤</b>Partager</div>'+(window.TooleIDScan?'<div class="tid-tile tid-a2"><b>📷</b>Scanner</div>':'<div class="tid-tile" style="opacity:.4"><b>📷</b>Scanner</div>')+'<div class="tid-tile tid-a3"><b>🪪</b>Ma carte</div></div>'+
      '<div class="tid-row tid-a4"><span>🔒 Confidentialité</span><i>›</i></div><div class="tid-row d tid-a7"><span>♻️ Remplacer mon QR Code</span><i>›</i></div>';
    var ov=screen('TÕÕLé ID',h);function on(c,f){var e=ov.querySelector(c);if(e)e.onclick=f}
    on('.tid-a1',function(){shareLink(link)});on('.tid-a2',function(){window.TooleIDScan()});on('.tid-a3',function(){card(id)});on('.tid-a4',privacy);
    on('.tid-a7',async function(){if(!(await ask("L'ancien QR ne fonctionnera plus. Les cartes déjà imprimées seront à refaire. Continuer ?",'Remplacer')))return;
      try{await TooleID.rotateQR();ov.remove();hub();toast('QR remplacé ✓')}catch(e){toast('Erreur : '+(e.message||e))}})}

  function wait(){if(window.TooleID){window.TooleID.open=function(){hub().catch(function(e){toast('Erreur : '+(e.message||e))})}}else setTimeout(wait,300)}
  wait();
})();
