/* TÕÕLé icônes caméra */
(function(){"use strict";var D=document;
var I={Effets:'<path d="M11 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 15v6M16 18h6"/>',Filtres:'<circle cx="12" cy="8" r="5"/><circle cx="8" cy="15" r="5"/><circle cx="16" cy="15" r="5"/>',"Beauté":'<circle cx="12" cy="12" r="9"/><path d="M8 14q4 4 8 0M9 9h.01M15 9h.01"/>',Zoom:'<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5M8 11h6M11 8v6"/>',Rotation:'<path d="M20 12a8 8 0 1 1-3-6.2M18 2v5h-5"/>',Grille:'<path d="M4 4h16v16H4zM4 9.5h16M4 15h16M9.5 4v16M15 4v16"/>',Minuteur:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',Galerie:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.500" cy="9.500" r="1.5"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',flip:'<path d="M4 9a8 8 0 0 1 14-3l2 2M20 3v5h-5M20 15a8 8 0 0 1-14 3l-2-2M4 21v-5h5"/>'};
function u(p){return 'url("data:image/svg+xml,'+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'>"+p.replace(/"/g,"'")+"</svg>")+'")'}
var c="#tzCam video.cv{object-fit:contain!important;background:#000}#tzCam [data-ic]>i,#tzCam button[data-ic=flip]{font-size:0!important}"
+"#tzCam [data-ic]>i::after,#tzCam button[data-ic=flip]::after{content:'';display:block;margin:auto;width:26px;height:26px;background:#fff}"
+"#tzCam .tp-pause{position:absolute;right:18%;bottom:48px;width:64px!important;height:48px;margin:0;border-radius:24px;background:#fff;color:#0b1d3a;font-weight:800;font-size:13px;z-index:9;display:none}#tzCam.rc .tp-pause{display:block}";
for(var k in I)c+='#tzCam [data-ic="'+k+'"]>i::after,#tzCam button[data-ic="'+k+'"]::after{-webkit-mask:'+u(I[k])+' center/contain no-repeat;mask:'+u(I[k])+' center/contain no-repeat}';
var s=D.createElement("style");s.textContent=c;D.head.appendChild(s);
setInterval(function(){D.querySelectorAll("#tzCam button").forEach(function(b){if(b.dataset.ic)return;var l=b.querySelector("span"),t=l?l.textContent.trim():"";if(I[t])b.dataset.ic=t;else if(b.textContent.trim()==="🔄")b.dataset.ic="flip"})},300);
})();
