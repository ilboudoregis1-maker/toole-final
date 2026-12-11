import io, shutil, sys
def rd(p): return io.open(p, encoding="utf-8").read()
U, B, S = "www/toole-boutique-ui.js", "www/toole-business.js", "www/toole-boutiques.js"
u, b, s = rd(U), rd(B), rd(S)
if "tbSpace" in u:
    sys.exit("Deja installe.")
FIX = ";width:auto!important;margin:0!important;flex:none;box-shadow:none"

NEW = r'''function page(id,title,t,icon){var o=E("div","position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147480000;display:flex;flex-direction:column;font-family:system-ui,-apple-system,sans-serif;padding-top:env(safe-area-inset-top,0px);background:"+t.bg+";color:"+t.tx+";animation:tbuipg .25s ease");o.id=id;
var h=E("div","display:flex;align-items:center;gap:8px;padding:10px 12px;background:"+t.card+";border-bottom:1px solid "+t.bd);
var k=E("button","border:0;background:transparent;font-size:24px;color:"+t.tx+";padding:2px 8px'''+FIX+r'''","←");k.type="button";k.onclick=function(){o.remove()};h.appendChild(k);
h.appendChild(E("div","font-weight:800;font-size:17px;flex:1;text-align:left",title));
if(icon){var s=E("button","border:0;border-radius:14px;height:42px;padding:0 12px;display:flex;align-items:center;background:"+t.soft+";color:#2f6fe0;font-size:20px'''+FIX+r'''",ic("store",24,0)||"🏪");s.type="button";s.setAttribute("aria-label","Mon espace boutique");s.onclick=space;h.appendChild(s)}
o.appendChild(h);var c=E("div","flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px;padding-bottom:calc(24px + env(safe-area-inset-bottom,0px))");o.appendChild(c);document.body.appendChild(o);return{o:o,c:c}}
function space(){if(document.getElementById("tbSpace"))return;var t=th(),p=page("tbSpace","Mon espace boutique",t,false);
var hero=E("div","position:relative;overflow:hidden;border-radius:26px;padding:22px 20px 20px;background:linear-gradient(135deg,#0a2a66 0%,#2f6fe0 58%,#00c2e0 100%);color:#fff",
"<div style='width:52px;height:52px;border-radius:17px;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;margin-bottom:14px'>"+ic("store",28,0)+"</div><div style='font-weight:800;font-size:26px'>Boutiques</div><div style='font-size:14px;line-height:1.45;opacity:.92;margin-top:6px'>Découvre les commerçants et créateurs de TÕÕLé, et commande en un seul message.</div>");
p.c.appendChild(hero);var body=E("div","margin-top:14px","<p style='opacity:.7'>Chargement…</p>");p.c.appendChild(body);
A("/rest/v1/business_accounts?select=user_id,shop_name,description&user_id=eq."+ME()).then(function(r){if(!Array.isArray(r))throw 1;var mine=r[0]||null;body.innerHTML="";
var cta=E("div","border-radius:22px;padding:16px;background:"+t.card+";border:1px solid "+t.bd+";box-shadow:"+t.sh);
if(mine){cta.appendChild(E("div","margin-bottom:12px","<div style='font-size:12px;font-weight:800;color:#2f6fe0'>MA BOUTIQUE</div><div style='font-weight:800;font-size:18px'>"+esc(mine.shop_name)+"</div>"));var g=btn(ic("bag",18,0)+"Gérer mes produits",t,true);g.onclick=function(){openShop(mine)};cta.appendChild(g)}
else{cta.appendChild(E("div","","<div style='font-weight:800;font-size:16px'>Ouvre ta boutique</div><div style='font-size:13px;color:"+t.sub+";margin-top:2px;line-height:1.4'>Présente tes produits et reçois des commandes.</div>"));cta.appendChild(E("div","margin:10px 0;padding:10px 12px;border-radius:12px;background:rgba(245,165,36,.14);border:1px solid rgba(245,165,36,.5);font-size:13px;line-height:1.45","<b>💳 Boutique payante</b><br>L’ouverture d’une boutique est payante : <b>1000 FCFA</b>, à régler une fois ta demande traitée."));var ob=btn("Ouvrir ma boutique",t,true);ob.onclick=openMine;cta.appendChild(ob)}
body.appendChild(cta);body.appendChild(E("div","margin-top:14px",steps(t)))}).catch(function(){body.innerHTML="<p>Connexion impossible. Reviens en arrière puis réessaie.</p>"})}
async function build(o,c,t){
c.innerHTML=skel(t);
var rows=null,cnt={};
try{rows=await A("/rest/v1/business_accounts?select=user_id,shop_name,description,avant_jusqua&order=created_at.desc&limit=100")}catch(e){rows=null}
if(!o.isConnected)return;
if(!Array.isArray(rows)){c.innerHTML="";var er=E("div","text-align:center;padding:30px 20px","<div style='font-weight:800;margin-bottom:12px'>Connexion impossible</div>");var rb=btn("Réessayer",t,true);rb.onclick=function(){build(o,c,t)};er.appendChild(rb);c.appendChild(er);return}
if(!rows.length){c.innerHTML="<div style='text-align:center;padding:40px 16px'>"+illus(t)+"<div style='font-weight:800;font-size:18px;margin-top:10px'>Aucune boutique pour le moment</div><div style='font-size:14px;color:"+t.sub+";margin-top:6px;line-height:1.5'>Touche l’icône boutique en haut pour ouvrir la tienne.</div></div>";return}
try{var PC=await A("/rest/v1/business_products?select=owner_id&active=eq.true&limit=1000");if(Array.isArray(PC))PC.forEach(function(x){cnt[x.owner_id]=(cnt[x.owner_id]||0)+1})}catch(e){}
if(!o.isConnected)return;
var now=Date.now(),uid=ME();
function feat(r){return r.avant_jusqua&&new Date(r.avant_jusqua).getTime()>now}
rows.sort(function(a,b){return(feat(b)?1:0)-(feat(a)?1:0)});
c.innerHTML="";
var q=E("input","display:block;width:100%;box-sizing:border-box;padding:13px 18px;border-radius:26px;border:1px solid "+t.bd+";background:"+t.card+";color:"+t.tx+";font-size:15px;outline:0");q.placeholder="Rechercher une boutique";q.type="search";c.appendChild(q);
var L=E("div","");c.appendChild(L);
function card(r,i){var f=feat(r),n=cnt[r.user_id]||0;var d=E("div","margin-top:12px;border-radius:22px;overflow:hidden;background:"+t.card+";border:1px solid "+(f?"#f5a524":t.bd)+";box-shadow:"+t.sh+";animation-delay:"+Math.min(i,8)*40+"ms");d.className="tbi tbc";
var top=E("div","display:flex;gap:12px;align-items:center;padding:14px");top.appendChild(ava(r.shop_name,58,24));
top.appendChild(E("div","flex:1;min-width:0;text-align:left","<div style='font-weight:800;font-size:17px'>"+esc(r.shop_name)+"</div><div style='font-size:12px;font-weight:700;color:#2f6fe0;margin-top:4px'>"+(f?"⭐ À la une · ":"")+(r.user_id===uid?"Ma boutique · ":"")+(n?n+" produit"+(n>1?"s":""):"Vitrine en préparation")+"</div>"));d.appendChild(top);
if(r.description)d.appendChild(E("div",CL+"-webkit-line-clamp:3;font-size:13px;color:"+t.sub+";padding:0 14px 12px;line-height:1.45;text-align:left",esc(r.description)));
d.appendChild(E("div","padding:11px 14px;border-top:1px solid "+t.bd+";font-weight:800;font-size:13px;color:#2f6fe0;text-align:center","Voir la boutique ›"));
d.onclick=function(){openShop(r)};return d}
function draw(){var f=q.value.trim().toLowerCase();var a=rows.filter(function(r){return!f||((r.shop_name||"")+" "+(r.description||"")).toLowerCase().indexOf(f)>-1});L.innerHTML="";
if(!a.length){L.appendChild(E("div","text-align:center;padding:34px 16px;color:"+t.sub,"Aucun résultat"));return}
a.forEach(function(r,i){L.appendChild(card(r,i))})}
q.oninput=draw;draw()}
window.__tbTab=function(){if(document.getElementById("tbTab"))return;sty();var t=th(),p=page("tbTab","Boutiques",t,true);
build(p.o,p.c,t).catch(function(){})};
})();
'''
i = u.find("async function build(o,c,t){")
A1 = '@keyframes tbuiin{'
B1 = ',b=E("button","border:0;background:transparent;font-size:24px;padding:2px 8px;color:inherit","←")'
C1 = 'var b=E("button","border:0;background:transparent;font-size:24px;color:"+t.tx+";padding:2px 8px","←")'
D1 = "-webkit-line-clamp:3;font-size:13px;opacity:.92;margin-top:3px"
if i < 0 or u.count(A1) != 1 or B1 not in b or C1 not in s:
    sys.exit("Fichiers differents, rien n'a ete modifie.")
u = u[:i].replace(A1, "@keyframes tbuipg{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:none}}" + A1) + NEW
b = b.replace(B1, B1.replace('color:inherit"', 'color:inherit' + FIX + '"'))
s = s.replace(C1, C1.replace('padding:2px 8px"', 'padding:2px 8px' + FIX + '"'))
s = s.replace(D1, "-webkit-line-clamp:unset;white-space:pre-line;font-size:13px;opacity:.92;margin-top:3px")
for p, t in ((U, u), (B, b), (S, s)):
    shutil.copy(p, p[4:] + ".bak")
    io.open(p, "w", encoding="utf-8").write(t)
print("OK, boutique mise a jour.")
