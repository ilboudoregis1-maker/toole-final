(function(){
var st=document.createElement('style');
st.textContent=[
'.tid-sec{font-size:12px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;opacity:.55;margin:22px 6px 10px}',
'.tid-tiles{gap:12px!important}',
'.tid-tile{border-radius:20px!important;box-shadow:0 8px 22px rgba(11,59,122,.14);transition:transform .15s,box-shadow .15s}',
'.tid-tile:active{transform:scale(.94);box-shadow:0 3px 10px rgba(11,59,122,.12)}',
'.tid-row{border-radius:18px!important;box-shadow:0 4px 14px rgba(11,59,122,.10);transition:transform .15s}',
'.tid-row:active{transform:scale(.98)}',
'.tid-row.d{box-shadow:0 4px 14px rgba(220,60,60,.12)}'
].join('');
document.head.appendChild(st);
function lab(t){var d=document.createElement('div');d.className='tid-sec';d.textContent=t;return d}
function put(sel,t){var e=document.querySelector(sel);if(e&&e.parentNode)e.parentNode.insertBefore(lab(t),e)}
function deco(){
var t=document.querySelector('.tid-tiles');
if(!t||t.getAttribute('data-dec'))return;
t.setAttribute('data-dec','1');
put('.tid-tiles','Actions rapides');
put('.tid-a4','Mon profil ID');
put('.tid-a7','Sécurité');
}
new MutationObserver(deco).observe(document.body,{childList:true,subtree:true});
})();
