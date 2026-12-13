(function(){
var st=document.createElement("style");
st.textContent="html body #scrList .hdr .zd-ic{background:none!important;background-image:none!important;box-shadow:none!important;filter:none!important;animation:none!important;border:0!important;padding:0!important;width:42px!important;height:42px!important;min-width:42px!important;display:flex!important;align-items:center;justify-content:center;position:relative!important}"
+"html body #scrList .hdr .zd-ic::before,html body #scrList .hdr .zd-ic::after{content:none!important;display:none!important;background:none!important}"
+"html body #scrList .hdr .zd-ic>*:not([data-tz]):not(.dc-badge){display:none!important}"
+"html body #scrList .hdr .zd-ic .dc-badge{position:absolute!important;top:-3px;right:-3px;z-index:3}";
document.head.appendChild(st);
var SVG='<span data-tz="1" style="display:flex;width:40px;height:40px"><svg viewBox="0 0 40 40" width="40" height="40"><defs><linearGradient id="tzg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00c2e0"/><stop offset="1" stop-color="#2f6fe0"/></linearGradient></defs><circle cx="20" cy="20" r="19" fill="url(#tzg)"/><path fill="#fff" d="M19 9l2.6 7.4L29 19l-7.4 2.6L19 29l-2.6-7.4L9 19l7.4-2.6z"/><path fill="#fff" fill-opacity=".9" d="M29 24l1.1 3 3 1.1-3 1.1L29 32.2l-1.1-3-3-1.1 3-1.1z"/></svg></span>';
function go(){
  var z=document.querySelector("#scrList .hdr .zd-ic");
  if(!z||z.querySelector("[data-tz]"))return;
  z.insertAdjacentHTML("afterbegin",SVG);
}
setInterval(function(){try{go()}catch(e){}},400);
})();
