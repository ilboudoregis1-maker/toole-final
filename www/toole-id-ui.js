(function(){
  setInterval(function(){
    var pr=document.getElementById("scrProfil");
    var vis=pr&&pr.offsetHeight>0&&getComputedStyle(pr).display!=="none";
    var box=document.getElementById("tiBox");
    if(!vis||!window.TooleID){if(box)box.style.display="none";return}
    if(!box){
      box=document.createElement("div");box.id="tiBox";
      box.style.cssText="position:fixed;right:14px;bottom:96px;z-index:9000;display:flex;flex-direction:column;gap:8px";
      var b=document.createElement("button");b.id="tiBtn";b.textContent="TÕÕLé ID";
      b.style.cssText="padding:12px 18px;border:0;border-radius:24px;background:#1565FF;color:#fff;font-weight:700;font-size:15px;box-shadow:0 4px 14px rgba(21,101,255,.4)";
      b.onclick=function(){TooleID.open()};
      box.appendChild(b);document.body.appendChild(box);
    }
    box.style.display="flex";
  },600);
})();
