/* Studio Pro : caméra Snapchat, 100 effets vectoriels, enregistrés pour le montage */
(function(){
if(window.__snap)return;window.__snap=1;
function star(n,inner){var p=[];for(var i=0;i<n*2;i++){var a=Math.PI*i/n-Math.PI/2,rr=i%2?inner:1;p.push([Math.cos(a)*rr,Math.sin(a)*rr])}return p}
function poly(c,p,r){c.beginPath();p.forEach(function(q,i){i?c.lineTo(q[0]*r,q[1]*r):c.moveTo(q[0]*r,q[1]*r)});c.closePath()}
var SH={
 heart:{o:0,f:function(c,r){c.beginPath();c.moveTo(0,r*.35);c.bezierCurveTo(-r,-r*.45,-r*.55,-r*1.1,0,-r*.45);c.bezierCurveTo(r*.55,-r*1.1,r,-r*.45,0,r*.35);c.closePath()}},
 star:{o:0,f:function(c,r){poly(c,star(5,.42),r)}},
 spark:{o:0,f:function(c,r){poly(c,star(4,.2),r)}},
 ring:{o:1,f:function(c,r){c.beginPath();c.arc(0,0,r,0,Math.PI*2)}},
 burst:{o:1,f:function(c,r){c.beginPath();for(var j=0;j<12;j++){var b=Math.PI*2*j/12;c.moveTo(Math.cos(b)*r*.6,Math.sin(b)*r*.6);c.lineTo(Math.cos(b)*r,Math.sin(b)*r)}}},
 bolt:{o:0,f:function(c,r){poly(c,[[0,-1],[.4,-.1],[.1,-.1],[.45,1],[-.35,.05],[-.05,.05]],r)}},
 drop:{o:0,f:function(c,r){c.beginPath();c.moveTo(0,-r);c.quadraticCurveTo(r*.9,r*.1,0,r*.6);c.quadraticCurveTo(-r*.9,r*.1,0,-r);c.closePath()}},
 diamond:{o:0,f:function(c,r){poly(c,[[0,-1],[.7,0],[0,1],[-.7,0]],r)}},
 hex:{o:1,f:function(c,r){var p=[];for(var i=0;i<6;i++){var a=Math.PI/3*i;p.push([Math.cos(a),Math.sin(a)])}poly(c,p,r)}},
 crown:{o:0,f:function(c,r){poly(c,[[-1,.6],[-1,-.6],[-.5,0],[0,-.9],[.5,0],[1,-.6],[1,.6]],r)}}
};
var KEYS=["heart","star","spark","ring","burst","bolt","drop","diamond","hex","crown"];
var COLS=["#00e5ff","#ff3d9a","#ffd166","#7CFF6B","#b388ff"];
var MOS=["float","spin"];
var FX=[];
KEYS.forEach(function(s){COLS.forEach(function(c,ci){MOS.forEach(function(m){FX.push({id:s+"-"+ci+"-"+m,s:s,c:c,m:m})})})});
window.SNAP_FX=FX;
function drawVec(c,vk,k,W,H,x,y){
  var sh=SH[vk.s];if(!sh)return;
  var a=k<.08?k/.08:(k>.85?Math.max(0,(1-k)/.15):1);
  var pop=Math.min(1,k/.08),sc=.35+.65*(1-Math.pow(1-pop,3));
  var rot=vk.m==="spin"?k*Math.PI*2:Math.sin(k*Math.PI*4)*.15;
  var r=W*.12;
  c.save();c.globalAlpha=a;c.translate(x*W,(y-k*.05)*H);c.rotate(rot);c.scale(sc,sc);
  c.fillStyle=vk.c;c.strokeStyle=vk.c;c.lineWidth=Math.max(2,W*.008);c.shadowColor=vk.c;c.shadowBlur=W*.03;
  sh.f(c,r);
  if(sh.o)c.stroke();else c.fill();
  c.restore()}
window.snapDrawFx=function(c,t,W,H,texts){
  (texts||[]).forEach(function(it){
    if(!it.vk||t<it.a||t>it.b)return;
    drawVec(c,it.vk,(t-it.a)/Math.max(.01,it.b-it.a),W,H,it.x,it.p)})};
var comp=null,cx=null,items=[],raf=0,actx=null,mixDst=null,musicFile=null,curA=null,W0=540;
var events=[],evStart=0,recOn=false;
var TXT=["Je suis là","Trop bien","Abonne-toi","TÕÕLé"];
var ICON={heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',star:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',spark:'<path d="M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2z"/>',ring:'<circle cx="12" cy="12" r="8"/>',burst:'<path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3L6.3 17.7"/>',bolt:'<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>',drop:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',diamond:'<path d="M12 3l8 9-8 9-8-9z"/>',hex:'<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/>',crown:'<path d="M3 18h18M4 7l4 4 4-6 4 6 4-4v9H4z"/>'};
function svg(p,col,s){return '<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'" fill="none" stroke="'+col+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 4px '+col+')">'+p+'</svg>'}
var IC={fx:'<path d="M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4z"/>',txt:'<path d="M5 6V4h14v2M12 4v16M8.5 20h7"/>',mus:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>'};
function src(){return document.querySelector("#tzCam .cv")}
function ensure(){
  var s=src();if(!s)return null;
  if(!comp||!comp.isConnected){
    comp=document.createElement("canvas");cx=comp.getContext("2d");
    comp.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;z-index:1";
    s.parentNode.appendChild(comp)}
  if(comp.width!==s.width||comp.height!==s.height){comp.width=s.width;comp.height=s.height}
  return s}
function drawText(c,t,W,x,y,a){
  var f=Math.round(W*.05);c.save();c.globalAlpha=a;c.font="700 "+f+"px sans-serif";c.textAlign="center";c.textBaseline="middle";
  var m=c.measureText(t).width+f*.9;c.fillStyle="rgba(5,11,24,.65)";c.strokeStyle="#00e5ff";c.lineWidth=2;
  c.beginPath();if(c.roundRect)c.roundRect(x-m/2,y-f*.75,m,f*1.5,f*.75);else c.rect(x-m/2,y-f*.75,m,f*1.5);
  c.fill();c.stroke();c.fillStyle="#fff";c.fillText(t,x,y);c.restore()}
function loop(){
  var s=ensure();
  if(s){
    var W=comp.width,H=comp.height,now=performance.now();
    cx.clearRect(0,0,W,H);cx.drawImage(s,0,0,W,H);
    items=items.filter(function(it){return now-it.t0<it.life});
    items.forEach(function(it){
      var k=(now-it.t0)/it.life;
      if(it.vk)drawVec(cx,it.vk,k,W,H,it.x,it.y);
      else drawText(cx,it.txt,W,it.x*W,(it.y-k*.05)*H,k<.85?1:(1-k)/.15)})}
  raf=requestAnimationFrame(loop)}
function addFx(vk){
  var x=.2+Math.random()*.6,y=.3+Math.random()*.4;
  items.push({vk:vk,x:x,y:y,t0:performance.now(),life:6000});
  if(recOn)events.push({vk:vk,x:x,y:y,t:(performance.now()-evStart)/1000,dur:6})}
function addText(t){
  var x=.25+Math.random()*.5,y=.3+Math.random()*.4;
  items.push({txt:t,x:x,y:y,t0:performance.now(),life:6000});
  if(recOn)events.push({txt:t,x:x,y:y,t:(performance.now()-evStart)/1000,dur:6})}
function note(t){
  var d=document.createElement("div");d.textContent=t;
  d.style.cssText="position:absolute;left:50%;top:30%;transform:translateX(-50%);background:rgba(5,11,24,.8);color:#7fe3ff;padding:10px 16px;border:1px solid #00e5ff;border-radius:14px;font:600 14px sans-serif;z-index:9;pointer-events:none";
  (document.querySelector("#tzCam")||document.body).appendChild(d);setTimeout(function(){d.remove()},2200)}
function startMusic(){
  if(!musicFile)return;
  try{
    if(!actx)actx=new(window.AudioContext||window.webkitAudioContext)();
    if(!mixDst)mixDst=actx.createMediaStreamDestination();
    if(curA)curA.pause();
    curA=new Audio(URL.createObjectURL(musicFile));curA.loop=true;
    var n=actx.createMediaElementSource(curA);n.connect(mixDst);n.connect(actx.destination);
    curA.play().catch(function(){});
  }catch(e){}}
window.snapRecStream=function(stream){
  try{
    var s=ensure();if(!s||!comp)return stream;
    if(!raf)loop();
    if(!actx)actx=new(window.AudioContext||window.webkitAudioContext)();
    if(!mixDst)mixDst=actx.createMediaStreamDestination();
    startMusic();
    try{actx.createMediaStreamSource(stream).connect(mixDst)}catch(e){}
    events=[];window.snapEvents=events;evStart=performance.now();recOn=true;
    var out=new MediaStream(),vt=stream.getVideoTracks()[0];
    if(vt)out.addTrack(vt);
    mixDst.stream.getAudioTracks().forEach(function(t){out.addTrack(t)});
    return out
  }catch(e){return stream}};
window.snapStop=function(){recOn=false;return events.slice()};
function buildTray(){
  var cam=document.querySelector("#tzCam");if(!cam||document.getElementById("snapTray"))return;
  var tray=document.createElement("div");tray.id="snapTray";
  tray.style.cssText="position:absolute;left:8px;right:8px;bottom:150px;z-index:6;display:flex;flex-direction:column;gap:8px;align-items:center";
  var row=document.createElement("div");
  row.style.cssText="display:none;gap:8px;max-width:100%;max-height:230px;overflow-y:auto;padding:10px;border-radius:18px;background:rgba(5,11,24,.75);border:1px solid rgba(0,229,255,.35);justify-content:center";
  var bar=document.createElement("div");bar.style.cssText="display:flex;gap:8px";
  function btn(html,fn,title){
    var b=document.createElement("button");b.innerHTML=html;b.title=title||"";
    b.style.cssText="border:1px solid rgba(0,229,255,.45);border-radius:14px;padding:8px 10px;background:rgba(5,11,24,.7);color:#7fe3ff;font:700 12px sans-serif;white-space:nowrap;display:flex;align-items:center;gap:6px";
    b.onclick=function(e){e.stopPropagation();fn(b)};return b}
  function fill(list,mk,wrap){row.innerHTML="";row.style.flexWrap=wrap?"wrap":"nowrap";list.forEach(function(x){row.appendChild(mk(x))});row.style.display="flex"}
  var fi=document.createElement("input");fi.type="file";fi.accept="audio/*";fi.style.display="none";
  fi.onchange=function(){musicFile=fi.files[0]||null;if(musicFile)note("Musique prête : elle démarre à l'enregistrement")};
  bar.appendChild(btn(svg(IC.fx,"#7fe3ff",18)+"Effets",function(){
    fill(FX,function(fx){
      var b=btn(svg(ICON[fx.s],fx.c,24),function(){addFx(fx)},fx.id);
      b.style.padding="6px";b.style.border="0";return b},true)}));
  bar.appendChild(btn(svg(IC.txt,"#7fe3ff",18)+"Texte",function(){fill(TXT,function(t){return btn(t,function(){addText(t)})})}));
  bar.appendChild(btn(svg(IC.mus,"#7fe3ff",18)+"Musique",function(){fi.click()}));
  bar.appendChild(btn(svg(IC.x,"#7fe3ff",18),function(){row.style.display="none"},"Fermer"));
  tray.appendChild(row);tray.appendChild(bar);tray.appendChild(fi);cam.appendChild(tray)}
setInterval(buildTray,700);
})();
