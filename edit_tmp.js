window.snapImport=function(ev){
  try{
    ev.forEach(function(e){
      if(e.vk){S.texts.push({t:" ",vk:e.vk,a:e.t,b:e.t+(e.dur||6),x:e.x,p:e.y,s:34,c:"#ffffff",st:1,an:2})}
      else{S.texts.push({t:e.txt,a:e.t,b:e.t+(e.dur||6),p:e.y,x:e.x,s:34,c:"#ffffff",st:1,an:2})}
    });
    if(ev.length){layout();draw();toast("Effets caméra importés : modifiables dans le montage",3500)}
  }catch(e){}};
