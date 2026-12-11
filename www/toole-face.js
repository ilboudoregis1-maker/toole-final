(function(){
if(window.__face)return;window.__face=1;
var fl=null,st="Visage : chargement…",last=null,mode="none";
var ovl=null,octx=null;
function ui(){
  var cam=document.querySelector("#tzCam");if(!cam)return;
  if(document.getElementById("faceTray"))return;
  var t=document.createElement("div");t.id="faceTray";
  t.style.cssText="position:absolute;top:150px;left:0;right:0;z-index:7;display:flex;justify-content:center;gap:8px;pointer-events:auto";
  var b=document.createElement("div");b.id="faceBadge";
  b.style.cssText="position:absolute;top:-34px;left:50%;transform:translateX(-50%);background:rgba(5,11,24,.8);color:#7fe3ff;border:1px solid #00e5ff;border-radius:12px;padding:6px 12px;font:700 12px sans-serif;white-space:nowrap;pointer-events:none";
  t.appendChild(b);
  [["none","Aucun"],["glasses","Lunettes"],["ears","Oreilles"]].forEach(function(p){
    var x=document.createElement("button");x.textContent=p[1];x.dataset.m=p[0];
    x.style.cssText="border:1px solid rgba(0,229,255,.45);border-radius:14px;padding:8px 12px;background:rgba(5,11,24,.7);color:#7fe3ff;font:700 12px sans-serif";
    x.onclick=function(e){e.stopPropagation();mode=p[0]};
    t.appendChild(x)});
  cam.appendChild(t)}
function ensureOvl(){
  var cam=document.querySelector("#tzCam"),s=cam&&cam.querySelector(".cv");if(!s)return null;
  if(!ovl||!ovl.isConnected){ovl=document.createElement("canvas");octx=ovl.getContext("2d");
    ovl.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;z-index:2";
    s.parentNode.appendChild(ovl)}
  if(ovl.width!==s.width||ovl.height!==s.height){ovl.width=s.width;ovl.height=s.height}
  return {c:octx,W:ovl.width,H:ovl.height,v:document.querySelector("#tzCam video")}}
function map(p,vw,vh,W,H){
  var large=vw/vh>.62,s=large?Math.min(W/vw,H/vh):Math.max(W/vw,H/vh);
  return [W/2+(p.x*vw-vw/2)*s,H/2+(p.y*vh-vh/2)*s]}
function glasses(c,L,vw,vh,W,H){
  var P=function(i){return map(L[i],vw,vh,W,H)};
  var l=[(P(33)[0]+P(133)[0]+P(159)[0]+P(145)[0])/4,(P(33)[1]+P(133)[1]+P(159)[1]+P(145)[1])/4];
  var r=[(P(263)[0]+P(362)[0]+P(386)[0]+P(374)[0])/4,(P(263)[1]+P(362)[1]+P(386)[1]+P(374)[1])/4];
  var d=Math.hypot(r[0]-l[0],r[1]-l[1]),ang=Math.atan2(r[1]-l[1],r[0]-l[0]),R=d*.27;
  c.save();c.strokeStyle="#111";c.fillStyle="rgba(0,229,255,.18)";c.lineWidth=Math.max(3,d*.05);
  [l,r].forEach(function(e){c.beginPath();c.ellipse(e[0],e[1],R,R*.72,ang,0,Math.PI*2);c.fill();c.stroke()});
  c.beginPath();c.moveTo(l[0]+R,l[1]);c.lineTo(r[0]-R,r[1]);c.stroke();
  c.restore()}
function ears(c,L,vw,vh,W,H){
  var P=function(i){return map(L[i],vw,vh,W,H)};
  var a=P(234),b=P(454),top=P(10),cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2;
  var w=Math.hypot(b[0]-a[0],b[1]-a[1]),ang=Math.atan2(b[1]-a[1],b[0]-a[0]),h=w*.42;
  c.save();c.translate(top[0],top[1]);c.rotate(ang);c.fillStyle="#2b2b2b";c.strokeStyle="#ffb3d1";c.lineWidth=Math.max(2,w*.03);
  [-1,1].forEach(function(sx){c.beginPath();c.moveTo(sx*w*.22,0);c.lineTo(sx*w*.36,-h);c.lineTo(sx*w*.46,w*.02);c.closePath();c.fill();c.stroke()});
  c.restore()}
function draw(){
  var o=ensureOvl();
  if(o){
    o.c.clearRect(0,0,o.W,o.H);
    if(last&&last.length&&o.v&&o.v.videoWidth&&mode!=="none"){
      if(mode==="glasses")glasses(o.c,last,o.v.videoWidth,o.v.videoHeight,o.W,o.H);
      if(mode==="ears")ears(o.c,last,o.v.videoWidth,o.v.videoHeight,o.W,o.H);
    }
  }
  requestAnimationFrame(draw)}
async function init(){
  try{
    st="Visage : chargement du moteur…";
    var m=await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14");
    var fs=await m.FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
    st="Visage : chargement du modèle…";
    fl=await m.FaceLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:"models/face_landmarker.task",delegate:"CPU"},runningMode:"VIDEO",numFaces:1});
    st="Visage : prêt";
  }catch(e){st="Visage : erreur — "+String((e&&e.message)||e).slice(0,90)}}
init();
requestAnimationFrame(draw);
setInterval(function(){
  ui();
  var b=document.getElementById("faceBadge");if(b)b.textContent=st;
  var v=document.querySelector("#tzCam video");
  if(!fl||!v||!v.videoWidth||v.readyState<2)return;
  try{var r=fl.detectForVideo(v,performance.now());last=r.faceLandmarks&&r.faceLandmarks[0]||null;
    st="Visage : prêt — "+(last?1:0)+" visage(s)"}
  catch(e){st="Visage : détection — "+String((e&&e.message)||e).slice(0,80)}
},90);
})();
