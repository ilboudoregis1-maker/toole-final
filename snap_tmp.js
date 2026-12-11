/* Studio Pro : caméra type Snapchat, stickers, texte et musique enregistrés avec l'image */
(function(){
if(window.__snap)return;window.__snap=1;
var comp=null,cx=null,items=[],raf=0,actx=null,mixDst=null,curA=null;
var STK=["😂","🔥","❤️","⭐","😎","🎉","💯","👑","✨","🎵"];
var TXT=["Je suis là !","Trop bien","Abonne-toi","TÕÕLé"];
function src(){return document.querySelector("#tzCam .cv")}
function ensure(){
  var s=src();if(!s)return null;
  if(!comp||!comp.isConnected){
    comp=document.createElement("canvas");cx=comp.getContext("2d");
    comp.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;z-index:1";
    s.parentNode.appendChild(comp)}
  if(comp.width!==s.width||comp.height!==s.height){comp.width=s.width;comp.height=s.height}
  return s}
function loop(){
  var s=ensure();
  if(s){
    var W=comp.width,H=comp.height,now=performance.now();
    cx.clearRect(0,0,W,H);cx.drawImage(s,0,0,W,H);
    items=items.filter(function(it){return now-it.t0<it.life});
    items.forEach(function(it){
      var k=(now-it.t0)/it.life,a=k<.85?1:(1-k)/.15;
      cx.save();cx.globalAlpha=a;cx.font=it.font;cx.textAlign="center";cx.textBaseline="middle";
      cx.translate(it.x*W,it.y*H);cx.rotate(it.r);
      if(it.bg){var m=cx.measureText(it.t).width+it.size*.6;cx.fillStyle="rgba(0,0,0,.45)";cx.fillRect(-m/2,-it.size*.7,m,it.size*1.4)}
      cx.fillStyle="#fff";cx.fillText(it.t,0,0);cx.restore()})}
  raf=requestAnimationFrame(loop)}
function add(t,bg,rel){
  var W=comp?comp.width:540,size=Math.round(W*rel);
  items.push({t:t,bg:bg,size:size,font:size+"px sans-serif",x:.25+Math.random()*.5,y:.3+Math.random()*.4,r:(Math.random()-.5)*.4,t0:performance.now(),life:6000})}
function note(t){
  var d=document.createElement("div");d.textContent=t;
  d.style.cssText="position:absolute;left:50%;top:30%;transform:translateX(-50%);background:rgba(0,0,0,.7);color:#fff;padding:10px 16px;border-radius:14px;font:600 14px sans-serif;z-index:9;pointer-events:none";
  (document.querySelector("#tzCam")||document.body).appendChild(d);setTimeout(function(){d.remove()},2200)}
function audioCtx(){
  actx=actx||new(window.AudioContext||window.webkitAudioContext)();
  if(!mixDst)mixDst=actx.createMediaStreamDestination();
  return actx}
function music(f){
  if(!f)return;
  audioCtx();if(actx.state==="suspended")actx.resume();
  if(curA)curA.pause();
  curA=new Audio(URL.createObjectURL(f));curA.loop=true;
  var n=actx.createMediaElementSource(curA);n.connect(mixDst);n.connect(actx.destination);
  curA.play().catch(function(){});
  note("Musique ajoutée : elle sera dans ta vidéo")}
window.snapRecStream=function(stream){
  var s=ensure();if(!s||!comp||!comp.captureStream)return stream;
  if(!raf)loop();
  audioCtx();
  try{actx.createMediaStreamSource(stream).connect(mixDst)}catch(e){}
  var out=comp.captureStream(30);
  mixDst.stream.getAudioTracks().forEach(function(t){out.addTrack(t)});
  return out};
function buildTray(){
  var cam=document.querySelector("#tzCam");if(!cam||document.getElementById("snapTray"))return;
  var tray=document.createElement("div");tray.id="snapTray";
  tray.style.cssText="position:absolute;left:10px;right:10px;bottom:150px;z-index:6;display:flex;flex-direction:column;gap:8px;align-items:center";
  var row=document.createElement("div");
  row.style.cssText="display:none;gap:8px;overflow-x:auto;max-width:100%;padding:8px;border-radius:16px;background:rgba(0,0,0,.45)";
  var bar=document.createElement("div");bar.style.cssText="display:flex;gap:8px";
  function btn(label,fn){
    var b=document.createElement("button");b.textContent=label;
    b.style.cssText="border:0;border-radius:20px;padding:10px 14px;background:rgba(0,0,0,.55);color:#fff;font:700 13px sans-serif;white-space:nowrap";
    b.onclick=function(e){e.stopPropagation();fn(b)};return b}
  function fill(list,mk){row.innerHTML="";list.forEach(function(x){row.appendChild(mk(x))});row.style.display="flex"}
  var fi=document.createElement("input");fi.type="file";fi.accept="audio/*";fi.style.display="none";
  fi.onchange=function(){music(fi.files[0])};
  bar.appendChild(btn("😀 Stickers",function(){fill(STK,function(e){return btn(e,function(){add(e,false,.14)})})}));
  bar.appendChild(btn("Aa Texte",function(){fill(TXT,function(t){return btn(t,function(){add(t,true,.07)})})}));
  bar.appendChild(btn("🎵 Musique",function(){fi.click()}));
  bar.appendChild(btn("✕",function(){row.style.display="none"}));
  tray.appendChild(row);tray.appendChild(bar);tray.appendChild(fi);cam.appendChild(tray)}
setInterval(buildTray,700);
})();
