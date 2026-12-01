(function(){"use strict";
if(window.__tvente)return;window.__tvente=1;
var D=document,TM=null,SEEN={};
function ME(){try{return me()}catch(e){return null}}
function A(p,o){return window.api(p,o)}
function say(t){try{toast(t)}catch(e){}}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function E(t,css,h){var e=D.createElement(t);if(css)e.style.cssText=css;if(h!=null)e.innerHTML=h;return e}
function fmt(n){return Number(n||0).toLocaleString("fr-FR")+" FCFA"}
window.__noMsg=function(){return Promise.resolve([])};
var BTN="border:0;border-radius:14px;padding:12px 16px;font-weight:800;font-size:15px;background:#2563eb;color:#fff";
function shell(title,sub,onBack){
var o=E("div","position:fixed;inset:0;z-index:10000;display:flex;flex-direction:column;background:#f4f7fb;color:#0f172a;font-family:system-ui,sans-serif");
var h=E("div","display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 12px 10px;background:#fff;border-bottom:1px solid #e2e8f0");
var b=E("button","border:0;background:#eef2f7;color:#0f172a;flex:none;border-radius:12px;width:40px;height:40px;font-size:22px","‹");b.type="button";
b.onclick=function(){if(onBack)onBack();o.remove()};
h.appendChild(b);
h.appendChild(E("div","min-width:0;flex:1","<div style='font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'>"+esc(title)+"</div><div style='font-size:12px;opacity:.7'>"+esc(sub||"")+"</div>"));
o.appendChild(h);D.body.appendChild(o);return{o:o,h:h}}
function openConv(conv){
var buyer=conv.buyer_id===ME();
var sh=shell(conv.product_name+" · "+fmt(conv.price),(buyer?"Boutique : ":"Client · ")+(conv.shop_name||""),function(){clearInterval(TM)});
var o=sh.o,L=E("div","flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px");o.appendChild(L);
var bar=E("div","display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));background:#fff;border-top:1px solid #e2e8f0");
var inp=E("input","flex:1;min-width:0;width:auto;background:#fff;color:#0f172a;border:1px solid #cbd5e1;border-radius:14px;padding:12px;font-size:16px");inp.placeholder="Écrire un message";
var sd=E("button",BTN+";width:auto;flex:none","Envoyer");sd.type="button";bar.appendChild(inp);bar.appendChild(sd);o.appendChild(bar);
var pay=null;
if(buyer){
var ring=E("button","border:0;border-radius:999px;padding:8px 14px;font-weight:800;background:#16a34a;color:#fff;width:auto;flex:none","📞 Sonner");ring.type="button";
ring.onclick=async function(){ring.disabled=true;
try{await A("/rest/v1/vente_ring",{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({conv_id:conv.id,caller:ME(),callee:conv.seller_id,product_name:conv.product_name})});say("Ça sonne chez le vendeur…")}catch(e){say("Impossible de sonner")}
setTimeout(function(){ring.disabled=false},20000)};
sh.h.appendChild(ring);
pay=E("button","position:absolute;right:14px;bottom:calc(84px + env(safe-area-inset-bottom,0px));display:none;border:0;border-radius:999px;padding:12px 18px;font-weight:800;font-size:15px;width:auto;background:#f59e0b;color:#fff;box-shadow:0 6px 16px rgba(0,0,0,.25);z-index:2","💳 Payer");pay.type="button";
pay.onclick=function(){var T=window.TooleCmd&&window.TooleCmd.__orig;if(!T){say("Paiement indisponible");return}
T({user_id:conv.seller_id,shop_name:conv.shop_name},{id:conv.product_id,name:conv.product_name,price:conv.price})};
o.appendChild(pay)}
var n=-1;
async function load(){var r;
try{r=await A("/rest/v1/vente_msg?select=id,sender,body&conv_id=eq."+conv.id+"&order=id.asc&limit=300")}catch(e){return}
if(!Array.isArray(r)||r.length===n)return;n=r.length;L.innerHTML="";var theirs=false;
r.forEach(function(m){var mine=m.sender===ME();if(!mine)theirs=true;
L.appendChild(E("div","max-width:80%;padding:9px 12px;border-radius:16px;line-height:1.4;white-space:pre-wrap;word-break:break-word;align-self:"+(mine?"flex-end;background:#2563eb;color:#fff":"flex-start;background:#fff;border:1px solid #e2e8f0"),esc(m.body)))});
L.scrollTop=L.scrollHeight;if(pay)pay.style.display=theirs?"block":"none"}
async function send(){var t=inp.value.trim();if(!t)return;inp.value="";
try{await A("/rest/v1/vente_msg",{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({conv_id:conv.id,sender:ME(),body:t})});n=-1;load()}catch(e){inp.value=t;say("Message non envoyé")}}
sd.onclick=send;inp.onkeydown=function(e){if(e.key==="Enter")send()};
clearInterval(TM);TM=setInterval(load,3000);load()}
async function getConv(s,p){
var r=await A("/rest/v1/vente_conv?select=*&buyer_id=eq."+ME()+"&seller_id=eq."+s.user_id+"&product_id=eq."+p.id+"&limit=1");
if(Array.isArray(r)&&r[0])return r[0];
r=await A("/rest/v1/vente_conv",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify({buyer_id:ME(),seller_id:s.user_id,product_id:String(p.id),product_name:p.name,price:p.price,shop_name:s.shop_name})});
return Array.isArray(r)?r[0]:r}
async function start(s,p){
if(!ME()){say("Connecte-toi d'abord");return}
if(s.user_id===ME()){say("C'est ta propre boutique");return}
try{A("/rest/v1/business_interest",{method:"POST",headers:{Prefer:"resolution=ignore-duplicates,return=minimal"},body:JSON.stringify({product_id:p.id,user_id:ME()})}).catch(function(){});
var c=await getConv(s,p);if(!c||!c.id)throw 0;openConv(c)}catch(e){say("Conversation impossible, réessaie.")}}
async function list(){
var sh=shell("Conversations de vente","Achats et ventes"),L=E("div","flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px","Chargement…");sh.o.appendChild(L);var r;
try{r=await A("/rest/v1/vente_conv?select=*&or=(buyer_id.eq."+ME()+",seller_id.eq."+ME()+")&order=created_at.desc&limit=100")}catch(e){}
if(!Array.isArray(r)){L.textContent="Impossible de charger.";return}
if(!r.length){L.textContent="Aucune conversation.";return}
L.innerHTML="";
r.forEach(function(c){var b=E("button","text-align:left;display:block;width:100%;color:#0f172a;border:1px solid #e2e8f0;background:#fff;border-radius:14px;padding:12px","<b>"+esc(c.product_name)+"</b><div style='font-size:12px;opacity:.7'>"+(c.buyer_id===ME()?"Achat":"Vente")+" · "+esc(c.shop_name||"")+" · "+fmt(c.price)+"</div>");b.type="button";
b.onclick=function(){sh.o.remove();openConv(c)};L.appendChild(b)})}
function patch(id,s){A("/rest/v1/vente_ring?id=eq."+id,{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({status:s})}).catch(function(){})}
function incoming(r){
var o=E("div","position:fixed;inset:0;z-index:10001;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:rgba(15,23,42,.94);color:#fff;font-family:system-ui,sans-serif;text-align:center;padding:24px","<div style='font-size:54px'>📞</div><div style='font-size:20px;font-weight:800'>Un client veut le produit<br>"+esc(r.product_name||"")+"</div>");
var vib=setInterval(function(){try{if(navigator.vibrate)navigator.vibrate([400,200,400])}catch(e){}},1500);
var to=setTimeout(function(){close();patch(r.id,"missed")},45000);
function close(){clearInterval(vib);clearTimeout(to);o.remove()}
var ok=E("button",BTN+";background:#16a34a;width:220px","Répondre");ok.type="button";
var no=E("button",BTN+";background:#475569;width:220px","Ignorer");no.type="button";
ok.onclick=async function(){close();
try{await A("/rest/v1/vente_ring?id=eq."+r.id,{method:"PATCH",headers:{Prefer:"return=minimal"},body:JSON.stringify({status:"answered",answered_at:new Date().toISOString()})});
await A("/rest/v1/vente_msg",{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({conv_id:r.conv_id,sender:ME(),body:"Bien reçu ✅",kind:"auto"})});
var c=await A("/rest/v1/vente_conv?select=*&id=eq."+r.conv_id+"&limit=1");if(Array.isArray(c)&&c[0])openConv(c[0])}catch(e){say("Réponse impossible")}};
no.onclick=function(){close();patch(r.id,"missed")};
o.appendChild(ok);o.appendChild(no);D.body.appendChild(o)}
async function poll(){
if(!ME()||D.hidden)return;var r;
try{r=await A("/rest/v1/vente_ring?select=*&callee=eq."+ME()+"&status=eq.ring&created_at=gte."+encodeURIComponent(new Date(Date.now()-60000).toISOString())+"&order=id.desc&limit=1")}catch(e){return}
if(!Array.isArray(r)||!r[0]||SEEN[r[0].id])return;SEEN[r[0].id]=1;incoming(r[0])}
function fab(){
var shop=D.querySelector("#scrBoutique, #scrShop, [id*=outique]");
var vis=!!shop&&!shop.classList.contains("hide")&&shop.offsetParent!==null&&!!ME();
var b=D.getElementById("tvFab");
if(!vis){if(b)b.remove();return}
if(b)return;
b=E("button","position:fixed;right:14px;bottom:140px;z-index:9998;padding:9px 14px;border:0;border-radius:999px;background:#0f766e;color:#fff;font-weight:700;font-size:13px;width:auto;box-shadow:0 6px 16px rgba(0,0,0,.25)","💬 Ventes");
b.id="tvFab";b.type="button";b.onclick=list;D.body.appendChild(b)}
function hook(){var T=window.TooleCmd;if(T&&!T.__v){T.__orig=T.order;T.order=function(s,p){start(s,p)};T.__v=1}}
setInterval(hook,500);setInterval(fab,700);setInterval(poll,4000);hook();
try{var PN=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.PushNotifications;if(PN&&PN.createChannel)PN.createChannel({id:"sonnerie",name:"Sonnerie clients",description:"Un client veut un produit",importance:5,sound:"toole_ring.wav",visibility:1,vibration:true,lights:true})}catch(e){}
D.addEventListener("visibilitychange",function(){if(!D.hidden)setTimeout(poll,300)});
window.TooleVente={list:list,start:start};
})();
