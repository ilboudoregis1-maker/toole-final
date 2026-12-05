/* TÕÕLé ID v3 — écran complet, confidentialité, carte à imprimer soi-même (PDF).
   Charger après toole-id.js. Remplace TooleID.open. */
(function(){
  var SITE='https://ilboudoregis1-maker.github.io/toole-officiel/';
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function J(o){return JSON.stringify(o)}
  function screen(title,body){
    var ov=document.createElement('div');
    ov.style.cssText='position:fixed;inset:0;z-index:99999;background:#fff;overflow:auto;padding:18px;font-family:sans-serif;color:#0a2a66';
    ov.innerHTML='<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><button class="x" style="border:0;background:#eef4ff;border-radius:12px;padding:8px 14px;font-size:16px">←</button><h2 style="margin:0;color:#1565FF;font-size:19px">'+title+'</h2></div><div class="bd">'+body+'</div>';
    document.body.appendChild(ov);ov.querySelector('.x').onclick=function(){ov.remove()};return ov}
  var BT='display:block;width:100%;margin:8px 0;padding:13px;border:0;border-radius:14px;background:#1565FF;color:#fff;font-weight:700;font-size:15px';
  var BS=BT.replace('background:#1565FF;color:#fff','background:#fff;color:#1565FF;border:2px solid #1565FF');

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
    var T=[['show_name','Mon nom'],['show_photo','Ma photo'],['show_bio','Ma description'],['show_phone','Mon téléphone'],['show_email','Mon e-mail'],['show_links','Mes liens'],['show_job','Ma profession / entreprise']];
    var F=[['bio','Description'],['phone','Téléphone'],['public_email','E-mail public'],['links','Liens'],['job','Profession'],['company','Entreprise']];
    var h='<p style="color:#5b6b85;font-size:14px">Choisis ce que voit une personne qui scanne ton QR. Rien n\'est affiché sans ton accord.</p>';
    T.forEach(function(t){h+='<label style="display:flex;justify-content:space-between;padding:12px 4px;border-bottom:1px solid #eef4ff"><span>'+t[1]+'</span><input type="checkbox" data-k="'+t[0]+'" '+(v[t[0]]?'checked':'')+' style="width:22px;height:22px"></label>'});
    h+='<h3 style="margin:18px 0 6px;font-size:16px">Informations à partager</h3>';
    F.forEach(function(f){h+='<input data-f="'+f[0]+'" placeholder="'+f[1]+'" value="'+esc(v[f[0]])+'" style="display:block;width:100%;margin:6px 0;padding:12px;border:1px solid #cfe0ff;border-radius:12px;font-size:15px">'});
    h+='<button class="sv" style="'+BT+'">Enregistrer</button>';
    var ov=screen('Confidentialité',h);
    ov.querySelector('.sv').onclick=async function(){var p={};
      ov.querySelectorAll('[data-k]').forEach(function(i){p[i.dataset.k]=i.checked});
      ov.querySelectorAll('[data-f]').forEach(function(i){p[i.dataset.f]=i.value.trim()||null});
      try{await TooleID.saveVisibility(p);alert('Enregistré');ov.remove()}catch(e){alert('Erreur : '+(e.message||e))}}}

  async function card(id){
    var tp=(await api('/rest/v1/toole_card_templates?select=*&active=eq.true&order=id'))||[],cur=tp[0]||{id:1,accent:'#1565FF'};
    var d=await myCardData(id);
    var h='<p style="color:#5b6b85;font-size:14px;margin-top:0">Télécharge ta carte en PDF puis imprime-la chez toi ou dans n\'importe quel secrétariat. Le PDF contient 10 cartes à découper.</p><div class="pv"></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">'+tp.map(function(t){return '<button data-t="'+t.id+'" style="flex:1;padding:10px;border-radius:12px;border:2px solid '+esc(t.accent)+';background:#fff;font-weight:700;color:'+esc(t.accent)+'">'+esc(t.name)+'</button>'}).join('')+'</div>'+
      '<button class="d1" style="'+BT+'">Télécharger ma carte (PDF)</button>';
    var ov=screen('Ma carte TÕÕLé ID',h),pv=ov.querySelector('.pv');
    async function show(){pv.innerHTML='';var c=await drawCard(d,cur.accent);c.style.cssText='width:100%;border-radius:12px;box-shadow:0 4px 14px rgba(0,0,0,.2)';pv.appendChild(c)}
    ov.querySelectorAll('[data-t]').forEach(function(b){b.onclick=function(){cur=tp.filter(function(t){return t.id==b.dataset.t})[0];show()}});
    ov.querySelector('.d1').onclick=async function(){var c=await drawCard(d,cur.accent),L=[];for(var i=0;i<10;i++)L.push(c);dlBlob(pdfCards(L),'ma-carte-toole-id.pdf')};
    show()}

  async function hub(){
    var id=await TooleID.myId();if(!id)return alert('TÕÕLé ID indisponible pour ce compte');
    var h='<div style="text-align:center"><div style="max-width:250px;margin:6px auto">'+TooleID.qrSvg(id.public_token)+'</div><b>'+esc(id.id_number)+'</b>'+(id.status==='suspendu'?'<p style="color:#c00">QR suspendu</p>':'')+'</div>'+
      '<button class="b1" style="'+BT+'">Partager mon QR Code</button>'+(window.TooleIDScan?'<button class="b2" style="'+BS+'">Scanner un TÕÕLé ID</button>':'')+
      '<button class="b3" style="'+BS+'">Ma carte (PDF à imprimer)</button><button class="b4" style="'+BS+'">Paramètres de confidentialité</button>'+
      '<button class="b7" style="'+BS+';border-color:#c00;color:#c00">Remplacer mon QR Code</button>';
    var ov=screen('TÕÕLé ID',h);function on(c,f){var e=ov.querySelector(c);if(e)e.onclick=f}
    on('.b1',function(){var u=SITE+'id.html?t='+id.public_token;navigator.share?navigator.share({title:'TÕÕLé ID',url:u}):prompt('Lien',u)});
    on('.b2',function(){window.TooleIDScan()});on('.b3',function(){card(id)});on('.b4',privacy);
    on('.b7',async function(){if(!confirm("L'ancien QR ne fonctionnera plus. Continuer ?"))return;try{await TooleID.rotateQR();ov.remove();hub()}catch(e){alert('Erreur : '+(e.message||e))}})}

  function wait(){if(window.TooleID){window.TooleID.open=function(){hub().catch(function(e){alert('Erreur : '+(e.message||e))})}}else setTimeout(wait,300)}
  wait();
})();
