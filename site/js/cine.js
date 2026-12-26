/* Bloom & Cacao — montage: section titles land word by word, once per section */
(function () {
  'use strict';
  if (FX.reduce) return;
  var seen = {}, io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('go'); var s = e.target.closest('section'); if (s) seen[s.id] = 1; });
  }, { threshold: .4 });
  function split(h) {
    var s = h.closest('section'); if (h._cin || !s || seen[s.id] || !h.textContent.trim()) return;
    h._cin = 1; var gold = h.classList.contains('gold'), tx = h.textContent.trim(); h.setAttribute('aria-label', tx); h.textContent = '';
    tx.split(/\s+/).forEach(function (w, i) { if (i) h.appendChild(document.createTextNode(' ')); var x = document.createElement('span'); x.className = 'cw' + (gold ? ' gold' : ''); x.style.setProperty('--i', i); x.setAttribute('aria-hidden', 'true'); x.textContent = w; h.appendChild(x); });
    if (gold) h.classList.remove('gold'); h.classList.add('cin'); io.observe(h);
  }
  var old = FX.observe;
  FX.observe = function (root) { FX.$$('section h2.serif:not(.title)', document).forEach(split); old(root); };
})();
