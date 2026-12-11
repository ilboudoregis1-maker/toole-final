import glob, io, os, shutil, sys
files = [p for p in glob.glob("www/*.js") + glob.glob("www/js/*.js") if "TÕÕLé ID v4" in io.open(p, encoding="utf-8").read()]
if len(files) != 1:
    sys.exit("Fichier introuvable, rien n'a ete modifie.")
P = files[0]
s = io.open(P, encoding="utf-8").read()
if "tx-stage" in s:
    sys.exit("Deja installe.")
a = s.find("  async function card(id){")
b = s.find("  function openFiche(token){")
if a < 0 or b < a:
    sys.exit("Fichier different, rien n'a ete modifie.")

NEW = r'''  // ---------- Mise en page et ouverture rapide (le dessin de la carte n'est pas modifié)
  if(!document.getElementById('tid-css2')){var s2=document.createElement('style');s2.id='tid-css2';s2.textContent=
   '.tid-scr.tx{display:flex;flex-direction:column}.tid-scr.tx>.bd{display:flex;flex-direction:column;flex:1 0 auto}'+
   '.tid-scr.tx .tid-card{padding:18px 16px;flex:none}.tid-scr.tx .tid-qr{width:min(200px,54vw);margin:12px auto}'+
   '.tid-scr.tx .tid-card .tx-sh{position:absolute;z-index:2;top:0;bottom:0;width:45%;left:-60%;background:linear-gradient(105deg,transparent,rgba(255,255,255,.22),transparent);animation:txShine 4.5s ease-in-out .6s infinite;pointer-events:none}'+
   '@keyframes txShine{0%{left:-60%}35%,100%{left:130%}}'+
   '.tx-t{font-size:12px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#7a8bab;margin:18px 6px 8px}'+
   '.tx-box{background:#fff;border-radius:20px;box-shadow:0 6px 18px rgba(10,42,102,.08);overflow:hidden}'+
   '.tid-scr.tx .tx-box .tid-row{margin:0;border-radius:0;box-shadow:none;border-bottom:1px solid #eef3ff}.tid-scr.tx .tx-box .tid-row:last-child{border:0}'+
   '.tx-stage{border-radius:28px;padding:30px 16px;background:radial-gradient(120% 100% at 50% 0%,#2a6be8,#0a2a8a 60%,#061a55);box-shadow:0 18px 36px rgba(10,42,138,.35);perspective:900px}'+
   '.tx-stage canvas{animation:txFlip .6s cubic-bezier(.2,.8,.2,1) both}@keyframes txFlip{from{opacity:0;transform:rotateX(35deg) translateY(24px)}to{opacity:1;transform:none}}'+
   '.tx-wait{aspect-ratio:1011/638;border-radius:16px;background:linear-gradient(100deg,rgba(255,255,255,.12) 30%,rgba(255,255,255,.3) 50%,rgba(255,255,255,.12) 70%);background-size:200% 100%;animation:txW 1.1s linear infinite}@keyframes txW{to{background-position:-200% 0}}'+
   '.tx-themes{display:flex;gap:10px;margin:2px 0}.tx-th{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:7px;padding:12px 4px;border-radius:18px;background:#fff;border:2px solid transparent;box-shadow:0 4px 14px rgba(10,42,102,.08);font-size:13px;font-weight:800;text-align:center;cursor:pointer}'+
   '.tx-th i{width:30px;height:30px;border-radius:50%;display:block}.tx-th:active{transform:scale(.96)}'+
   '.tx-steps{display:flex;gap:10px;margin-top:18px}.tx-steps div{flex:1;text-align:center;font-size:12px;font-weight:700;color:#5b6b85;line-height:1.35}.tx-steps b{display:flex;width:32px;height:32px;margin:0 auto 6px;border-radius:50%;background:#e3edff;color:#1565FF;align-items:center;justify-content:center;font-size:14px}';
   document.head.appendChild(s2)}

  var DEF_TPL=[{id:1,accent:'#1565FF',name:'Bleu classique'}],MEM={};
  function ckey(){return 'tid_cardcache_'+me()}
  function cached(){if(MEM[ckey()])return MEM[ckey()];try{return JSON.parse(localStorage.getItem(ckey())||'null')}catch(e){return null}}
  function load(){
    var k=ckey();
    return Promise.all([
      api('/rest/v1/toole_card_templates?select=*&active=eq.true&order=id'),
      api('/rest/v1/profiles?select=pseudo,name&id=eq.'+me()),
      myVis()
    ]).then(function(r){var p=(r[1]||[])[0]||{},v=r[2];
      var o={tpl:r[0]&&r[0].length?r[0]:DEF_TPL,pseudo:p.pseudo,name:v.show_name===false?null:(v.full_name||real(p.name))};
      MEM[k]=o;try{localStorage.setItem(k,JSON.stringify(o))}catch(e){}return o})}

  var cardOpen=null;
  function card(id,pre){
    if(cardOpen&&cardOpen.isConnected)return;
    var h='<div class="tx-stage"><div class="tid-pv"><div class="tx-wait"></div></div></div><div class="tx-t">Choisis ton style</div><div class="tx-themes"></div>'+
      '<div class="tx-steps"><div><b>1</b>Télécharge<br>le PDF</div><div><b>2</b>Imprime<br>10 cartes</div><div><b>3</b>Découpe<br>et partage</div></div>';
    var ov=screen('Ma carte',h,'<button class="tid-btn tid-d1">Télécharger ma carte (PDF)</button>'),pv=ov.querySelector('.tid-pv'),box=ov.querySelector('.tx-themes');
    ov.classList.add('tx');cardOpen=ov;
    var data=null,d=null,cur=null,cv=null,turn=0,drawn='';
    function mark(){box.querySelectorAll('.tx-th').forEach(function(b){var on=b.dataset.t==cur.id;b.style.borderColor=on?b.dataset.a:'transparent';b.style.color=on?b.dataset.a:'#0a2a66'})}
    async function show(){
      var key=JSON.stringify([cur.accent,d]);mark();if(key===drawn)return;
      var n=++turn,c=await drawCard(d,cur.accent);if(n!==turn)return;
      drawn=key;cv=c;c.style.cssText='width:100%;border-radius:16px;box-shadow:0 14px 28px rgba(0,0,0,.35);display:block';pv.innerHTML='';pv.appendChild(c)}
    function use(o){
      data=o;d={id_number:id.id_number,token:id.public_token,pseudo:o.pseudo,name:o.name};
      var old=cur&&cur.id;cur=o.tpl.filter(function(t){return t.id===old})[0]||o.tpl[0];
      box.innerHTML=o.tpl.map(function(t){return '<div class="tx-th" data-t="'+esc(t.id)+'" data-a="'+esc(t.accent)+'"><i style="background:'+esc(t.accent)+'"></i>'+esc(t.name)+'</div>'}).join('');
      box.querySelectorAll('.tx-th').forEach(function(b){b.onclick=function(){cur=data.tpl.filter(function(t){return t.id==b.dataset.t})[0];show().catch(fail)}});
      return show()}
    function fail(e){toast('Erreur : '+(e.message||e))}
    var old=cached();if(old)use(old).catch(fail);
    var fresh=(pre||load()).then(use).catch(function(e){if(!data){pv.innerHTML='';fail(e)}});
    ov.querySelector('.tid-d1').onclick=async function(){
      try{toast('Préparation du PDF…');await fresh;if(!d)return toast('Vérifie ta connexion');
        var c=await drawCard(d,cur.accent),L=[];for(var i=0;i<10;i++)L.push(c);
        await saveFile(pdfCards(L),'ma-carte-toole-id.pdf')}
      catch(e){if(!/cancel|dismiss/i.test(String(e&&(e.message||e))))fail(e)}}}

  var hubBusy=false;
  async function hub(){
    if(hubBusy)return;hubBusy=true;
    try{
    var id=await TooleID.myId();if(!id)return toast('TÕÕLé ID indisponible pour ce compte');
    var pre=load();pre.catch(function(){});
    var p={},vz={};try{var r=await Promise.all([api('/rest/v1/profiles?select=pseudo,name&id=eq.'+me()),myVis()]);p=(r[0]||[])[0]||{};vz=r[1]}catch(e){}p.name=vz.full_name||p.name;
    var link=SITE+'id.html?t='+id.public_token,off=id.status==='suspendu';
    function row(c,i,t){return '<div class="tid-row '+c+'"><span class="tid-rl"><span class="tid-ri">'+ico(i)+'</span>'+t+'</span><span class="tid-cv">'+ico('chev')+'</span></div>'}
    var h='<div class="tid-card"><i class="tx-sh"></i><span class="tid-chip">'+ico('shield')+(off?'SUSPENDU':'TÕÕLé ID · ACTIF')+'</span><div class="tid-qr">'+TooleID.qrSvg(id.public_token)+'</div>'+
      '<div style="font-size:21px;font-weight:800">'+esc(real(p.name)||p.pseudo||'')+'</div>'+(p.pseudo&&real(p.name)?'<div style="opacity:.85;margin-top:2px">@'+esc(p.pseudo)+'</div>':'')+
      '<div style="margin-top:8px;font-family:monospace;font-size:13px;opacity:.9">'+esc(id.id_number)+'</div></div>'+
      '<div class="tid-tiles"><div class="tid-tile tid-a1"><span class="tid-ic">'+ico('share')+'</span>Partager</div>'+
      '<div class="tid-tile tid-a2"'+(window.TooleIDScan?'':' style="opacity:.4"')+'><span class="tid-ic">'+ico('scan')+'</span>Scanner</div>'+
      '<div class="tid-tile tid-a3"><span class="tid-ic">'+ico('card')+'</span>Ma carte</div></div>'+
      '<div><div class="tx-t" style="margin-top:2px">Mon profil</div><div class="tx-box">'+row('tid-a4','edit','Mes informations')+row('tid-a5','eye','Voir ma fiche comme les autres')+'</div></div>'+
      '<div><div class="tx-t">Sécurité</div><div class="tx-box">'+row('d tid-a7','refresh','Remplacer mon QR Code')+'</div></div>';
    var ov=screen('TÕÕLé ID',h);ov.classList.add('tx');function on(c,f){var e=ov.querySelector(c);if(e)e.onclick=f}
    on('.tid-a1',function(){shareLink(link)});on('.tid-a2',function(){if(window.TooleIDScan)window.TooleIDScan()});on('.tid-a3',function(){card(id,pre);pre=null});on('.tid-a4',function(){pre=null;privacy()});on('.tid-a5',function(){openFiche(id.public_token)});
    on('.tid-a7',async function(){if(!(await ask("L'ancien QR ne fonctionnera plus. Les cartes déjà imprimées seront à refaire. Continuer ?",'Remplacer')))return;
      try{await TooleID.rotateQR();ov.remove();hub();toast('QR remplacé ✓')}catch(e){toast('Erreur : '+(e.message||e))}})
    }finally{hubBusy=false}}

'''
shutil.copy(P, os.path.basename(P) + ".bak")
io.open(P, "w", encoding="utf-8").write(s[:a] + NEW + s[b:])
print("OK, fichier modifie : " + P)
