(function(){"use strict";
function P(){return window.Capacitor&&window.Capacitor.Plugins}
function b64(bl){return new Promise(function(ok,ko){var r=new FileReader();r.onload=function(){ok(String(r.result).split(",")[1])};r.onerror=ko;r.readAsDataURL(bl)})}
function dims(f){return new Promise(function(ok){var v=document.createElement("video"),u=URL.createObjectURL(f),t=0;
function end(){clearTimeout(t);var r={w:v.videoWidth||0,h:v.videoHeight||0};try{URL.revokeObjectURL(u);v.removeAttribute("src");v.load()}catch(e){}ok(r)}
v.preload="metadata";v.muted=true;v.onloadedmetadata=end;v.onerror=end;t=setTimeout(end,3000);v.src=u})}
function msg(m){var d=document.createElement("div");d.textContent=m;d.style.cssText="position:fixed;left:16px;right:16px;bottom:130px;z-index:2147483600;padding:12px;border-radius:14px;background:#0f172a;color:#fff;font:600 14px sans-serif;text-align:center";document.body.appendChild(d);return d}
window.__tprep=async function(f){
var note=null;
try{
var pl=P();if(!pl||!pl.Filesystem||!pl.VideoEditor||!f||f.__prep)return f;
var i=await dims(f);
var lourd=Math.max(i.w,i.h)>854||f.size>10*1048576||/webm/.test(f.type||"");
if(!lourd)return f;
note=msg("Préparation de la vidéo pour un montage fluide…");
var FS=pl.Filesystem,VE=pl.VideoEditor,name="tp_"+Date.now()+".mp4",CH=3*1048576,first=true;
for(var o=0;o<f.size;o+=CH){var d=await b64(f.slice(o,o+CH));
if(first){await FS.writeFile({path:name,directory:"CACHE",data:d});first=false}
else await FS.appendFile({path:name,directory:"CACHE",data:d})}
var u=await FS.getUri({path:name,directory:"CACHE"});
var res=await VE.edit({path:u.uri,transcode:{width:720,height:720,keepAspectRatio:true,fps:30}});
var p=res&&res.file&&res.file.path;if(!p)throw new Error("sortie");
var r=await fetch(window.Capacitor.convertFileSrc(p.indexOf("file://")===0?p:"file://"+p));
if(!r.ok)throw new Error("lecture");
var b=await r.blob();
try{await FS.deleteFile({path:name,directory:"CACHE"})}catch(e){}
if(!b||b.size<1000)throw new Error("vide");
var g=new File([b],"montage-"+Date.now()+".mp4",{type:"video/mp4"});
g.__prep=1;if(f.__snap)g.__snap=f.__snap;
return g}
catch(e){return f}
finally{if(note)note.remove()}};
})();
