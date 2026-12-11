import io, shutil, sys
P = "www/toole-stkorg.js"
s = io.open(P, encoding="utf-8").read()
if "autoQ" in s:
    sys.exit("Deja corrige.")
R = [
 ('function fire(v){busy=true;q.value=v;q.dispatchEvent(new Event("input",{bubbles:true}));busy=false}',
  'var autoQ=null;function fire(v){busy=true;autoQ=v;q.value=v;q.style.color=/^zc\\d+z$/.test(v)?"transparent":"";q.dispatchEvent(new Event("input",{bubbles:true}));busy=false}\n'
  'q.addEventListener("focus",function(){if(autoQ!==null&&q.value===autoQ){q.value="";q.style.color=""}});'),
 ('function showHome(){fire(SENT);', 'function showHome(){fire(SENT);q.value="";'),
 ('if(busy)return;var v=q.value.trim();', 'if(busy)return;autoQ=null;q.style.color="";var v=q.value.trim();'),
]
for old, new in R:
    if s.count(old) != 1:
        sys.exit("Fichier different, rien n'a ete modifie.")
    s = s.replace(old, new)
shutil.copy(P, "toole-stkorg.js.bak")
io.open(P, "w", encoding="utf-8").write(s)
print("OK, recherche corrigee.")
