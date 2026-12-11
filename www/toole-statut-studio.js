/* TÕÕLé — studio statut + icônes des chansons */
(function(){"use strict";if(window.__tps)return;window.__tps=1;
var D=document;
function S(p,n){return '<svg viewBox="0 0 24 24" width="'+(n||22)+'" height="'+(n||22)+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:none;vertical-align:middle">'+p+'</svg>'}
var P={
 afro:'<ellipse cx="12" cy="9" rx="8" ry="3"/><path d="M4 9v8c0 1.7 3.600 3 8 3s8-1.300 8-3V9M8 12l2 7M16 12l-2 7"/>',
 tam:'<ellipse cx="12" cy="5" rx="7" ry="2.500"/><path d="M5 5c0 5 4 6 4 9s-2 4-2 6h10c0-2-2-3-2-6s4-4 4-9M6.500 8l3 5 2.500-5 2.500 5 3-5"/>',
 piano:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M9 5v14M15 5v14M8 5v7h2V5M14 5v7h2V5"/>',
 trap:'<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 1.500 1.500 2.500 1.500 3.500C12 10 13 7 12 3z"/>',
 doux:'<path d="M3 18h18M6 18a6 6 0 0 1 12 0M12 5v4M4.500 10l2.500 2M19.500 10L17 12"/>',
 non:'<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>',
 fichier:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 note:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
 video:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
 photo:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.500" cy="9" r="1.500"/><path d="M21 16l-5-5L5 20"/>',
 stk:'<path d="M20 12a8 8 0 1 1-8-8c0 4.500 3.500 8 8 8zM12 4l8 8M9 14c1.500 1.500 3.500 1.500 5 0"/>',
 txt:'<path d="M5 7V5h14v2M12 5v14M9 19h6"/>',
 cut:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.500 15.500M20 20L8.500 8.500"/>'
};
var NOMS=[["Afro Vibes","afro"],["Tam-Tam Faso","tam"],["Amapiano Chill","piano"],["Hype Trap","trap"],["Douceur","doux"],["Sans musique","non"],["Aucune","non"],["Ma musique","fichier"],["Mon fichier","fichier"]];
function icones(){
  D.querySelectorAll("#tzEd button,#tcp button,#tsM #tsMn").forEach(function(b){
    if(b.querySelector("svg"))return;var t=b.textContent;
    if(b.id==="tsMn"){if(t.indexOf("🎵")===0)b.innerHTML=S(P.note,16)+" "+esc(t.slice(2));return}
    if(!/^\s*(🥁|🪘|🎹|🔥|🌅|🚫|📁)\s+\S/.test(t))return;
    for(var i=0;i<NOMS.length;i++)if(t.indexOf(NOMS[i][0])>=0){var n=t.replace(/^\s*\S+\s+/,"");b.innerHTML=S(P[NOMS[i][1]],18)+"&nbsp; "+esc(n);return}
  });
  [["cV","video"],["cP","photo"],["cT","txt"]].forEach(function(k){var b=D.getElementById(k[0]),i=b&&b.querySelector("i");if(i&&!i.querySelector("svg")){i.innerHTML=S(P[k[1]],28);i.style.color="#0097a7"}});
}
function esc(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;")}

/* chansons par défaut pour le statut : synthèse en fichier WAV */
var TR=[
 {n:"Afro Vibes",i:"afro",bpm:104,root:45,k:[0,6,10],s:[4,12],h:[0,2,4,6,8,10,12,14],t:[[3,200],[7,160],[11,200],[15,240]],b:[[0,0,3],[6,0,2],[8,5,2],[10,3,2],[14,0,2]],l:[[0,12,2],[3,15,1],[6,19,2],[10,17,2],[12,15,2]],p:[0,5,3,7],w:"sawtooth"},
 {n:"Tam-Tam Faso",i:"tam",bpm:96,root:43,k:[0,8],s:[],h:[2,6,10,14],t:[[0,110],[2,180],[3,220],[4,150],[6,200],[7,260],[8,110],[10,180],[11,220],[12,150],[14,200],[15,300]],b:[[0,0,4],[8,7,4]],l:[],p:[0,0,5,5],w:"sine"},
 {n:"Amapiano Chill",i:"piano",bpm:112,root:41,k:[0,8],s:[4,12],h:[2,6,10,14],t:[],b:[[0,0,2],[3,0,1],[6,7,2],[10,5,2],[13,3,2]],l:[[0,24,4],[4,22,2],[8,19,4],[12,17,2]],p:[0,3,5,2],w:"sine"},
 {n:"Hype Trap",i:"trap",bpm:140,root:36,k:[0,3,10],s:[8],h:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],t:[],b:[[0,0,3],[3,0,1],[10,3,3]],l:[[0,24,2],[6,27,2],[10,24,2],[14,22,2]],p:[0,0,5,3],w:"square"},
 {n:"Douceur",i:"doux",bpm:78,root:48,k:[0,10],s:[8],h:[4,12],t:[],b:[[0,0,6],[8,7,6]],l:[[0,12,4],[4,16,4],[8,19,4],[12,16,4]],p:[0,5,7,3],w:"triangle"}
];
function synth(tr,dur){
  var C=window.OfflineAudioContext||window.webkitOfflineAudioContext,R=22050,ac=new C(1,Math.ceil(R*dur),R),out=ac.createGain();out.gain.value=.7;out.connect(ac.destination);
  var nb=ac.createBuffer(1,R,R),d=nb.getChannelData(0);for(var i=0;i<R;i++)d[i]=Math.random()*2-1;
  function env(t,len,pk){var g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(pk,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+len);g.connect(out);return g}
  function ton(t,f,len,pk,type,f2){var o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+Math.min(.25,len));o.connect(env(t,len,pk));o.start(t);o.stop(t+len+.05)}
  function bruit(t,hp,len,pk){var s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=nb;f.type="highpass";f.frequency.value=hp;s.connect(f);f.connect(env(t,len,pk));s.start(t);s.stop(t+len+.05)}
  function fq(m){return 440*Math.pow(2,(m-69)/12)}
  var sd=60/tr.bpm/4;
  for(var n=0,t=0;t<dur;n++,t=n*sd){var s=n%16,pr=tr.p[Math.floor(n/16)%tr.p.length];
    if(tr.k.indexOf(s)>=0)ton(t,160,.3,.9,"sine",45);
    if(tr.s.indexOf(s)>=0)bruit(t,1400,.17,.4);
    if(tr.h.indexOf(s)>=0)bruit(t,7000,.05,.12);
    tr.t.forEach(function(x){if(x[0]===s)ton(t,x[1],.28,.5,"sine",x[1]*.6)});
    tr.b.forEach(function(x){if(x[0]===s)ton(t,fq(tr.root+pr+x[1]),x[2]*sd,.4,"sine")});
    tr.l.forEach(function(x){if(x[0]===s)ton(t,fq(tr.root+pr+x[1]),Math.max(.12,x[2]*sd),.16,"triangle")});
  }
  return new Promise(function(ok,ko){ac.oncomplete=function(e){ok(wav(e.renderedBuffer))};try{var p=ac.startRendering();if(p&&p.catch)p.catch(ko)}catch(e){ko(e)}});
}
function wav(buf){var d=buf.getChannelData(0),R=buf.sampleRate,v=new DataView(new ArrayBuffer(44+d.length*2));
  function w(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))}
  w(0,"RIFF");v.setUint32(4,36+d.length*2,true);w(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,R,true);v.setUint32(28,R*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,d.length*2,true);
  for(var i=0;i<d.length;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,d[i]))*32767,true);
  return v.buffer}
function donner(ed,file){var a=window.__tpick;window.__tpick=function(x,cb){cb(file);return true};
  try{ed.querySelector("#tsBm").click()}finally{window.__tpick=a}
  setTimeout(function(){var p=ed.querySelector("#tsMp");if(p)p.click()},500)}
function feuille(ed){
  var o=D.createElement("div");o.className="tps-f";o.onclick=function(e){if(e.target===o)o.remove()};
  var c=D.createElement("div");o.appendChild(c);
  function ligne(ic,nom,fn){var b=D.createElement("button");b.type="button";b.innerHTML="<i>"+S(P[ic])+"</i><span>"+nom+"</span>";b.onclick=fn;c.appendChild(b);return b}
  TR.forEach(function(tr){var b=ligne(tr.i,tr.n,function(){b.disabled=true;b.lastChild.textContent="Préparation…";
    var dur=(ed.querySelector("#tsMi")&&window.__tvDur&&ed.getAttribute("data-photo")!=="1"?window.__tvDur():15)+2;
    synth(tr,dur).then(function(a){if(!o.isConnected)return;donner(ed,new File([a],tr.n+".wav",{type:"audio/wav"}));o.remove()})
    .catch(function(){b.disabled=false;b.lastChild.textContent="Indisponible"})})});
  ligne("fichier","Ma musique",function(){o.remove();ed.querySelector("#tsBm").click()});
  ed.appendChild(o);
}

/* habillage du studio statut */
function habiller(){
  var ed=D.getElementById("tsEd");if(!ed||ed.__tps||!ed.querySelector("#tsS"))return;ed.__tps=1;
  var bv=ed.querySelector("#tsBv"),photo=bv.textContent.indexOf("Photo")>=0;
  ed.classList.add("tps");ed.setAttribute("data-photo",photo?"1":"0");bv.parentNode.style.display="none";
  var col=D.createElement("div");col.className="tps-col";
  function outil(ic,nom,fn){var b=D.createElement("button");b.type="button";b.innerHTML="<i>"+S(P[ic])+"</i><span>"+nom+"</span>";b.onclick=fn;col.appendChild(b)}
  var K=ed.querySelector("#tsK");
  outil(photo?"photo":"video",photo?"Photo":"Vidéo",function(){bv.click()});
  outil("note","Son",function(){feuille(ed)});
  outil("stk","Stickers",function(){ed.querySelector("#tsBs").click();if(K.style.display!=="none")K.scrollIntoView({behavior:"smooth",block:"end"})});
  outil("txt","Texte",function(){K.style.display="block";var i=ed.querySelector("#tsTx");i.scrollIntoView({block:"center"});i.focus()});
  if(!photo)outil("cut","Rogner",function(){if(!ed.querySelector("#tsV").src)return bv.click();ed.classList.toggle("trim")});
  ed.appendChild(col);
  var u=ed.querySelector("#tsU"),bas=D.createElement("div");bas.className="tps-bas";bas.appendChild(u);ed.appendChild(bas);u.textContent="Publier ›";
  ed.querySelector("#tsH").onclick=function(){bv.click()};
}
var E="html body #tsEd.tps";
var st=D.createElement("style");st.textContent=[
 E+"{background:#000!important;color:#fff!important;padding-bottom:90px!important}",
 E+">div:first-child:not(.tsp){background:#000!important;box-shadow:none!important}",
 E+" b,"+E+" #tsX,"+E+" #tsP{color:#fff!important}",
 E+">#tsS{height:min(62vh,calc((100vw - 76px)*16/9))!important;margin:0 auto!important;border-radius:18px!important;background:#0d1426!important;border:1px solid rgba(0,229,255,.35)!important;box-shadow:0 0 30px rgba(0,229,255,.18)!important}",
 E+" #tsH{color:#7ff3ff!important}",
 E+" .tsp{background:#111a2e!important;border:0!important;color:#fff!important}",
 E+" #tsTr{display:none!important}",E+".trim #tsTr{display:block!important}",
 E+" .tsb{background:rgba(255,255,255,.14)!important;color:#fff!important;border:0!important}",
 E+" .tps-col{position:fixed;right:6px;top:calc(env(safe-area-inset-top,0px) + 74px);display:flex;flex-direction:column;gap:9px;z-index:6;background:none!important;box-shadow:none!important}",
 E+" .tps-col button{width:54px;margin:0;padding:0;border:0;background:none;color:#fff;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11px;font-weight:700;text-shadow:0 1px 5px #000}",
 E+" .tps-col i{width:42px;height:42px;border-radius:50%;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.25);box-shadow:0 0 12px rgba(0,229,255,.35);display:grid;place-items:center}",
 E+" .tps-bas{position:fixed;left:0;right:0;bottom:0;padding:10px 14px calc(env(safe-area-inset-bottom,0px) + 12px);background:#111a2e!important;z-index:7;display:flex}",
 E+" .tps-bas #tsU{flex:1!important;padding:14px!important;border-radius:16px!important;font-size:16px!important;background:linear-gradient(135deg,#00e5ff,#2f6fe0)!important}",
 E+" .tps-f{position:fixed;inset:0;z-index:20;display:flex;align-items:flex-end;background:rgba(0,0,0,.55)!important}",
 E+" .tps-f>div{width:100%;max-height:70vh;overflow:auto;background:#111a2e;border-radius:22px 22px 0 0;padding:14px}",
 E+" .tps-f button{display:flex;align-items:center;gap:12px;width:100%;margin:0 0 8px;padding:12px;border:0;border-radius:14px;background:rgba(255,255,255,.08);color:#fff;font-size:15px;font-weight:700;text-align:left}",
 E+" .tps-f i{display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:linear-gradient(135deg,#00b8d9,#2f6fe0)}"
].join("");D.head.appendChild(st);
var attente=0;function passer(){attente=0;habiller();icones()}
new MutationObserver(function(){if(!attente){attente=1;requestAnimationFrame(passer)}}).observe(D.body,{childList:true,subtree:true});
})();
