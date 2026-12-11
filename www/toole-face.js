(function(){
if(window.__face)return;window.__face=1;
var fl=null,st="Visage : chargement…";
function badge(){
  var cam=document.querySelector("#tzCam");if(!cam)return;
  var b=document.getElementById("faceBadge");
  if(!b){b=document.createElement("div");b.id="faceBadge";
    b.style.cssText="position:absolute;top:110px;left:50%;transform:translateX(-50%);z-index:7;background:rgba(5,11,24,.8);color:#7fe3ff;border:1px solid #00e5ff;border-radius:12px;padding:6px 12px;font:700 12px sans-serif;pointer-events:none";
    cam.appendChild(b)}
  b.textContent=st}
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
setInterval(function(){
  badge();
  var v=document.querySelector("#tzCam video");
  if(!fl||!v||!v.videoWidth||v.readyState<2)return;
  try{var r=fl.detectForVideo(v,performance.now());var n=r.faceLandmarks?r.faceLandmarks.length:0;
    st="Visage : prêt — "+n+" visage(s) détecté(s)"}
  catch(e){st="Visage : détection — "+String((e&&e.message)||e).slice(0,80)}
},500);
})();
