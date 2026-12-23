/* TÕÕLé — mise à jour obligatoire : message « Télécharger maintenant / Plus tard » + plus de déconnexion sur simple erreur */
(function(){"use strict";if(window.__tmo)return;window.__tmo=1;
var D=document,INFO=null,busy=0,chk=0,lastGo=0,manual=0;
var OK=/^https:\/\/jbjeqxubpqqypysfsubd\.supabase\.co\/storage\/v1\/object\/public\/apk\//;
function EN(){try{return localStorage.getItem("toole_lang")==="en"}catch(e){return false}}
function L(f,e){return EN()?e:f}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]})}
function say(m){try{if(typeof toast==="function")toast(m)}catch(e){}}
function logged(){try{var s=JSON.parse(localStorage.getItem("toole_session"));return !!(s&&s.refresh_token)}catch(e){return false}}
function dark(){return D.documentElement.getAttribute("data-theme")==="dark"}
function info(){if(INFO)return Promise.resolve(INFO);var C=window.Capacitor,A=C&&C.Plugins&&C.Plugins.App;
if(!A||!A.getInfo)return Promise.resolve({version:"?",build:0});
return A.getInfo().then(function(i){INFO={version:i.version||"?",build:parseInt(i.build,10)||0};return INFO}).catch(function(){return{version:"?",build:0}})}
var st=D.createElement("style");st.textContent="@keyframes tmoPulse{50%{transform:scale(1.07)}}@keyframes tmoIn{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:none}}";D.head.appendChild(st);
function rappel(v){try{localStorage.setItem("toole_maj_rappel",JSON.stringify({v:v,t:Date.now()+3600000}))}catch(e){}}
function enAttente(v){try{var r=JSON.parse(localStorage.getItem("toole_maj_rappel"));return !!(r&&r.v===v&&Date.now()<r.t)}catch(e){return false}}
function show(u){if(D.getElementById("tmoBox"))return;
var li=String(u.notes||"").split("\n").filter(function(x){return x.trim()}).slice(0,8).map(function(x){return "<li>"+esc(x)+"</li>"}).join("");
var bg=D.createElement("div");bg.id="tmoBox";
bg.style.cssText="position:fixed;left:0;right:0;top:0;bottom:0;z-index:2147483000;background:linear-gradient(160deg,#00c2e0,#2f6fe0 45%,#061433);color:#fff;overflow:auto;display:flex;font-family:system-ui,sans-serif;animation:tmoIn .35s both";
bg.innerHTML='<div style="margin:auto;width:100%;max-width:440px;box-sizing:border-box;padding:28px 24px;text-align:center">'
+'<div id="tmoRond" style="width:150px;height:150px;margin:0 auto 24px;border-radius:50%;padding:10px;box-sizing:border-box;background:rgba(255,255,255,.2);box-shadow:0 0 45px rgba(255,210,122,.55);animation:tmoPulse 2s infinite">'
+'<div id="tmoCentre" style="width:100%;height:100%;border-radius:50%;background:#fff;color:#0a2a66;display:grid;place-items:center;font-size:30px;font-weight:800">⬇</div></div>'
+'<div style="font-size:25px;font-weight:800">'+L("Mise à jour disponible","Update available")+'</div>'
+'<div style="margin:6px 0 18px;color:#ffd27a">TÕÕLé '+esc(u.version_name||"")+'</div>'
+(li?'<ul style="margin:0 0 18px;padding:14px 14px 14px 32px;border-radius:20px;background:rgba(255,255,255,.14);text-align:left;line-height:1.6;max-height:28vh;overflow:auto">'+li+'</ul>':"")
+'<div id="tmoMsg" style="min-height:20px;margin-bottom:12px;font-size:14px;color:#ffd27a"></div>'
+'<button id="tmoGo" style="display:block;width:100%;border:0;border-radius:30px;padding:16px;font-size:18px;font-weight:800;color:#0a2a66;background:#ffd27a">'+L("Mettre à jour","Update")+'</button>'
+(u.mandatory?"":'<button id="tmoLater" style="margin-top:12px;border:0;background:none;color:#fff;font-size:15px;padding:10px">⏰ '+L("Me rappeler dans 1 heure","Remind me in 1 hour")+'</button>')
+'</div>';
D.body.appendChild(bg);
function g(i){return D.getElementById(i)}
var go=g("tmoGo"),msg=g("tmoMsg"),rond=g("tmoRond"),centre=g("tmoCentre"),later=g("tmoLater");
if(later)later.onclick=function(){rappel(u.version_code);bg.remove()};
function bouton(actif,texte){go.disabled=!actif;go.style.opacity=actif?"1":".5";go.textContent=texte}
function anneau(p){rond.style.background="conic-gradient(#ffd27a "+p+"%,rgba(255,255,255,.2) 0)";centre.textContent=p+" %"}
window.__tmoProgress=anneau;
window.__tmoState=function(e){
if(e==="perm"){msg.textContent=L("Autorise l’installation, reviens ici puis touche le bouton.","Allow installs, come back, then tap the button.");bouton(true,L("Installer","Install"))}
else if(e==="install"){anneau(100);msg.textContent=L("Installation…","Installing…");bouton(true,L("Relancer","Try again"))}
else{msg.textContent=L("Échec du téléchargement, réessaie.","Download failed, try again.");bouton(true,L("Réessayer","Retry"))}};
go.onclick=function(){var url=u.url||"";if(!OK.test(url)){say(L("Lien de mise à jour invalide","Invalid update link"));return}
var N=window.TooleMaj;if(!N||typeof N.installUpdate!=="function"){say(L("Téléchargement…","Downloading…"));location.href=url;return}
msg.textContent="";anneau(0);bouton(false,L("Téléchargement…","Downloading…"));
try{N.installUpdate(url)}catch(e){window.__tmoState("error")}}}
function check(){if(busy||!logged()||typeof window.api!=="function"||D.getElementById("tmoBox"))return;busy=1;
Promise.all([info(),window.api("/rest/v1/rpc/latest_app_update",{method:"POST",body:"{}"})]).then(function(r){var i=r[0],u=r[1];if(Array.isArray(u))u=u[0];
if(u&&u.version_code&&i.build&&u.version_code>i.build&&OK.test(u.url||"")&&(u.mandatory||!enAttente(u.version_code)))show(u)}).catch(function(){}).then(function(){busy=0})}
setTimeout(check,3000);setInterval(check,300000);
D.addEventListener("visibilitychange",function(){if(!D.hidden)setTimeout(check,1500)});
/* ---- pas de déconnexion automatique sur une simple erreur : on ne déconnecte que si le serveur refuse vraiment la session ---- */
D.addEventListener("click",function(e){var t=e.target&&e.target.closest&&e.target.closest("#lgYes,#pAcOut,#pfOut,#tDelAcc");if(t)manual=Date.now()},true);
function verify(){return Promise.resolve().then(function(){return _rfOnce()}).then(function(){return "ok"},function(e){var m=String((e&&e.message)||e||"");
return /invalid refresh token|refresh token not found|already used|refresh_token|session expir|session_not_found/i.test(m)?"invalid":"unknown"})}
function guard(){var real=window.logout;if(typeof real!=="function"||real.__tmo)return;
var g=function(){var a=arguments,self=this;
if(Date.now()-manual<8000||!logged()||typeof _rfOnce!=="function")return real.apply(self,a);
if(chk)return;chk=1;
verify().then(function(s){chk=0;if(s==="invalid")return real.apply(self,a);
var sl=D.getElementById("scrList");if(sl&&!sl.classList.contains("hide")&&Date.now()-lastGo>20000&&typeof window.goList==="function"){lastGo=Date.now();try{window.goList()}catch(e){}}})};
g.__tmo=1;window.logout=g}
guard();setTimeout(guard,2000);
})();
