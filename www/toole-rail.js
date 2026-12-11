(function () {
  var P = {
    effects: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16v5M16.500 18.500h5M5 3v4M3 5h4"/>',
    filters: '<circle cx="12" cy="8.500" r="5.500"/><circle cx="8.500" cy="14.500" r="5.500"/><circle cx="15.500" cy="14.500" r="5.500"/>',
    beauty: '<circle cx="11" cy="13" r="8"/><path d="M8 15.500q3 2.500 6 0M8.500 11h.01M13.500 11h.01M19 2v6M16 5h6"/>',
    zoom: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21M10.500 8v5M8 10.500h5"/>',
    rotate: '<path d="M20 12a8 8 0 1 1-2.5-5.800"/><path d="M20 3v5h-5"/>',
    grid: '<rect x="3.500" y="3.500" width="17" height="17" rx="3"/><path d="M9.200 3.500v17M14.800 3.500v17M3.500 9.200h17M3.500 14.800h17"/>'
  };
  var L = { effects:'effects', effets:'effects', filters:'filters', filtres:'filters',
    beauty:'beauty', 'beauté':'beauty', zoom:'zoom', rotation:'rotate', rotate:'rotate',
    grid:'grid', grille:'grid' };

  var css = document.createElement('style');
  css.textContent =
    '.tl-rail{background:linear-gradient(180deg,rgba(6,18,36,.72),rgba(6,18,36,.45))!important;' +
    'border:1px solid rgba(34,211,238,.35)!important;border-radius:28px!important;' +
    'box-shadow:0 0 18px rgba(34,211,238,.22),inset 0 0 12px rgba(34,211,238,.08)!important;' +
    'backdrop-filter:blur(14px)}' +
    '.tl-ico{display:flex!important;align-items:center;justify-content:center;' +
    'background:rgba(8,28,52,.75)!important;border:1px solid rgba(34,211,238,.55)!important;' +
    'color:#e6fbff!important;transition:transform .12s,box-shadow .12s}' +
    '.tl-ico svg{width:24px;height:24px;pointer-events:none;filter:drop-shadow(0 0 4px #22d3ee)}' +
    '.tl-item:active .tl-ico{transform:scale(.9);box-shadow:0 0 16px #22d3ee}';
  document.head.appendChild(css);

  function apply() {
    var found = [], all = document.body.getElementsByTagName('*');
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.childElementCount) continue;
      var k = L[(e.textContent || '').trim().toLowerCase()];
      if (k) found.push({ el: e, key: k });
    }
    found.forEach(function (f) {
      var rail = f.el.parentElement;
      for (var d = 0; d < 4 && rail && rail !== document.body; d++, rail = rail.parentElement) {
        var keys = {};
        found.forEach(function (g) { if (rail.contains(g.el)) keys[g.key] = 1; });
        if (Object.keys(keys).length >= 4) break;
      }
      if (!rail || rail === document.body || d === 4) return;
      var item = f.el;
      while (item.parentElement !== rail) item = item.parentElement;
      var ico = item.firstElementChild;
      if (!ico || ico === f.el || ico.contains(f.el)) return;
      rail.classList.add('tl-rail');
      item.classList.add('tl-item');
      ico.classList.add('tl-ico');
      if (!ico.querySelector('svg[data-tl]'))
        ico.innerHTML = '<svg data-tl viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + P[f.key] + '</svg>';
    });
  }
  var t;
  new MutationObserver(function () {
    if (!t) t = setTimeout(function () { t = 0; apply(); }, 150);
  }).observe(document.body, { childList: true, subtree: true });
  apply();
})();
