(function(){
  setInterval(function(){
    var pr=document.getElementById("scrProfil");
    if(!pr||document.getElementById("tiBtn")||!window.TooleID)return;
    var b=document.createElement("button");
    b.id="tiBtn";
    b.textContent="TÕÕLé ID · Mon QR Code";
    b.style.cssText="display:block;margin:16px auto;padding:12px 22px;border:0;border-radius:14px;background:#1565FF;color:#fff;font-weight:700;font-size:15px";
    b.onclick=function(){TooleID.open()};
    pr.appendChild(b);
  },800);
})();
