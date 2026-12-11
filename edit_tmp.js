window.snapImport=function(ev){
  try{
    ev.forEach(function(e){
      var isT=e.kind==="text";
      S.texts.push({t:e.txt,a:e.t,b:e.t+(e.dur||3),p:e.y,x:e.x,s:isT?34:110,c:e.c||"#ffffff",st:1,an:2})});
    if(ev.length){layout();draw();toast("Effets caméra importés : modifiables dans Texte",3500)}
  }catch(e){}};
