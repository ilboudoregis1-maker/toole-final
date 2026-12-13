(function(){
var SVG='<svg viewBox="0 0 40 40" width="38" height="38" style="display:block"><defs><linearGradient id="tzg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00c2e0"/><stop offset="1" stop-color="#2f6fe0"/></linearGradient></defs><circle cx="20" cy="20" r="19" fill="url(#tzg2)"/><path fill="#fff" d="M19 9l2.6 7.4L29 19l-7.4 2.6L19 29l-2.6-7.4L9 19l7.4-2.6z"/><path fill="#fff" fill-opacity=".9" d="M29 24l1.1 3 3 1.1-3 1.1L29 32.2l-1.1-3-3-1.1 3-1.1z"/></svg>';
var st=document.createElement("style");
st.textContent="html body #scrList .hdr .zd-ic{display:none!important}";
document.head.appendChild(st);
function go(){
  var z=document.querySelector("#scrList .hdr .zd-ic");if(!z)return;
  var b=document.getElementById("tzNew");
  if(!b||b.parentNode!==z.parentNode){
    if(b)b.remove();
    b=document.createElement("button");b.id="tzNew";b.type="button";b.setAttribute("aria-label","Nouveautés");
    b.style.cssText="flex:none;position:relative;width:44px;height:44px;border:0;padding:0;margin:0 4px;background:none;display:flex;align-items:center;justify-content:center;order:"+(getComputedStyle(z).order||3);
    b.innerHTML=SVG+'<span id="tzBd" style="display:none;position:absolute;top:0;right:0;min-width:18px;height:18px;border-radius:9px;background:#e53935;color:#fff;font-size:11px;font-weight:800;align-items:center;justify-content:center;padding:0 4px"></span>';
    b.onclick=function(e){e.preventDefault();e.stopPropagation();var q=document.querySelector("#scrList .hdr .zd-ic");if(q)q.click()};
    z.parentNode.insertBefore(b,z);
  }
  var d=z.querySelector(".dc-badge"),bd=document.getElementById("tzBd"),n=d?d.textContent.trim():"";
  if(bd){if(d&&d.style.display!=="none"&&n&&n!=="0"){bd.textContent=n;bd.style.display="flex"}else bd.style.display="none"}
}
setInterval(function(){try{go()}catch(e){}},300);
})();
