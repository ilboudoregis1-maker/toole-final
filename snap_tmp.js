/* Studio Pro : caméra type Snapchat ; les effets sont sauvegardés pour être modifiables dans le montage */
(function(){
if(window.__snap)return;window.__snap=1;
var comp=null,cx=null,items=[],raf=0,actx=null,mixDst=null,musicFile=null,curA=null,W0=540;
var events=[],evStart=0,recOn=false;
var SHAPES=["heart","star","spark","ring","burst"];
var TXT=["Je suis là","Trop bien","Abonne-toi","TÕÕLé"];
var EMO={heart:"♥",star:"★",spark:"✦",ring:"◎",burst:"✸"};
var IC={
 fx:'<path d="M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
 txt:'<path d="M5 6V4h14v2M12 4v16M8.5 20h7"/>',
 mus:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>'};
function svg(p,s){return '<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'" fill="none" stroke="#7fe3ff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 4px rgba(0,229,255,.8))">'+p+'</svg>'}
function src(){return document.querySelector("#tzCam .cv")}
function ensure(){
  var s=src();if(!s)return null;
  if(!comp||!comp.isConnected){
    comp=document.createElement("canvas");cx=comp.getContext("2d");
    comp.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;z-index:1";
    s.parentNode.appendChild(comp)}
  if(comp.width!==s.width||comp.height!==s.height){comp.width=s.width;comp.height=s.height}
  return s}
function path(k,r){
  cx.beginPath();
  if(k==="heart"){cx.moveTo(0,r*.35);cx.bezierCurveTo(-r,-r*.45,-r*.55,-r*1.1,0,-r*.45);cx.bezierCurveTo(r*.55,-r*1.1,r,-r*.45,0,r*.35);cx.closePath();return}
  if(k==="star"||k==="spark"){var n=k==="star"?5:4,i,a,rr;for(i=0;i<n*2;i++){a=Math.PI*i/n-Math.PI/2;rr=i%2?r*(k==="star"?.42:.18):r;cx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}cx.closePath();return}
  if(k==="ring"){cx.arc(0,0,r,0,Math.PI*2);return}
  if(k==="burst"){var j,b;for(j=0;j<12;j++){b=Math.PI*2*j/12;cx.moveTo(Math.cos(b)*r*.6,Math.sin(b)*r*.6);cx.lineTo(Math.cos(b)*r,Math.sin(b)*r)}}}
function loop(){
  var s=ensure();
  if(s){
    var W=comp.width,H=comp.height,now=performance.now();
    cx.clearRect(0,0,W,H);cx.drawImage(s,0,0,W,H);
    items=items.filter(function(it){return now-it.t0<it.life});
    items.forEach(function(it){
      var t=(now-it.t0)/it.life,a=t<.8?1:(1-t)/.2,pop=Math.min(1,(now-it.t0)/260),sc=.4+.6*(1-Math.pow(1-pop,3));
      var y=it.y*H-t*H*.06;
      cx.save();cx.globalAlpha=a;cx.translate(it.x*W,y);cx.rotate(it.r+t*.6);cx.scale(sc,sc);
      cx.strokeStyle=it.col;cx.fillStyle=it.col;cx.lineWidth=3;cx.shadowColor=it.col;cx.shadowBlur=18;
      if(it.kind==="text"){cx.font="700 "+it.size+"px sans-serif";cx.textAlign="center";cx.textBaseline="middle";var m=cx.measureText(it.t).width+it.size*.9;cx.shadowBlur=0;cx.fillStyle="rgba(5,11,24,.6)";cx.strokeStyle="#00e5ff";cx.lineWidth=2;cx.beginPath();cx.roundRect?cx.roundRect(-m/2,-it.size*.75,m,it.size*1.5,it.size*.75):cx.rect(-m/2,-it.size*.75,m,it.size*1.5);cx.fill();cx.stroke();cx.fillStyle="#fff";cx.fillText(it.t,0,0)}
      else{path(it.t,it.size);if(it.t==="ring"||it.t==="burst")cx.stroke();else{cx.fill();cx.stroke()}}
      cx.restore()})}
  raf=requestAnimationFrame(loop)}
function add(kind,t,rel,col){
  var W=comp?comp.width:W0,size=Math.round(W*rel),x=.2+Math.random()*.6,y=.3+Math.random()*.4,r=(Math.random()-.5)*.5;
  items.push({kind:kind,t:t,size:size,col:col||"#00e5ff",x:x,y:y,r:r,t0:performance.now(),life:6000});
  if(recOn)events.push({kind:kind,txt:kind==="text"?t:(EMO[t]||"✦"),x:x,y:y,c:"#ffffff",t:(performance.now()-evStart)/1000,dur:6})}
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
  tray.style.cssText="position:absolute;left:10px;right:10px;bottom:150px;z-index:6;display:flex;flex-direction:column;gap:8px;align-items:center";
  var row=document.createElement("div");
  row.style.cssText="display:none;gap:10px;overflow-x:auto;max-width:100%;padding:10px;border-radius:18px;background:rgba(5,11,24,.7);border:1px solid rgba(0,229,255,.35)";
  var bar=document.createElement("div");bar.style.cssText="display:flex;gap:8px";
  function btn(html,fn,title){
    var b=document.createElement("button");b.innerHTML=html;b.title=title||"";
    b.style.cssText="border:1px solid rgba(0,229,255,.45);border-radius:16px;padding:8px 12px;background:rgba(5,11,24,.7);color:#7fe3ff;font:700 12px sans-serif;white-space:nowrap;display:flex;align-items:center;gap:6px";
    b.onclick=function(e){e.stopPropagation();fn(b)};return b}
  function fill(list,mk){row.innerHTML="";list.forEach(function(x){row.appendChild(mk(x))});row.style.display="flex"}
  var fi=document.createElement("input");fi.type="file";fi.accept="audio/*";fi.style.display="none";
  fi.onchange=function(){musicFile=fi.files[0]||null;if(musicFile)note("Musique prête : elle démarre à l'enregistrement")};
  bar.appendChild(btn(svg(IC.fx,18)+"Effets",function(){fill(SHAPES,function(k){return btn(svg(shapeIcon(k),24),function(){add("shape",k,.12,"#00e5ff")},k)})}));
  bar.appendChild(btn(svg(IC.txt,18)+"Texte",function(){fill(TXT,function(t){return btn(t,function(){add("text",t,.05,"#00e5ff")})})}));
  bar.appendChild(btn(svg(IC.mus,18)+"Musique",function(){fi.click()}));
  bar.appendChild(btn(svg(IC.x,18),function(){row.style.display="none"},"Fermer"));
  tray.appendChild(row);tray.appendChild(bar);tray.appendChild(fi);cam.appendChild(tray)}
function shapeIcon(k){
  if(k==="heart")return '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>';
  if(k==="star")return '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>';
  if(k==="spark")return '<path d="M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2z"/>';
  if(k==="ring")return '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>';
  return '<path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3L6.3 17.7"/>'}
setInterval(buildTray,700);
})();
