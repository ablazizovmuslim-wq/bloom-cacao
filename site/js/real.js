/* Bloom & Cacao — photo-real layers: every box, bonbon, bar and kit comes apart into layers and closes again.
   The pictures were rendered once in Blender as light + gloss passes; the browser only tints them (a few ms),
   and all movement is CSS transform, so nothing heavy runs while the page is open. */
(function () {
  'use strict';
  var P = 'img/r/', cache = {}, R = window.REAL = {};
  R.img = function (n) { return cache[n] || (cache[n] = new Promise(function (ok, bad) { var i = new Image(); i.decoding = 'async'; i.onload = function () { ok(i); }; i.onerror = function () { delete cache[n]; bad(new Error(n)); }; i.src = P + n + '.webp'; })); };
  R.src = function (n) { return P + n + '.webp'; };
  // sRGB <-> linear tables
  var LIN = new Float32Array(256), SRGB = new Uint8ClampedArray(4097), i;
  for (i = 0; i < 256; i++) { var c0 = i / 255; LIN[i] = c0 <= .04045 ? c0 / 12.92 : Math.pow((c0 + .055) / 1.055, 2.4); }
  for (i = 0; i <= 4096; i++) { var l0 = i / 4096; SRGB[i] = 255 * (l0 <= .0031308 ? l0 * 12.92 : 1.055 * Math.pow(l0, 1 / 2.4) - .055); }
  function rgb(h) { h = String(h || '#888').replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(function (k) { return LIN[parseInt(h.slice(k, k + 2), 16) || 0]; }); }
  function tile(img, x, y, w, h) { var c = tile.c || (tile.c = document.createElement('canvas')); c.width = w; c.height = h; var g = c.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, w, h); g.drawImage(img, x, y, w, h, 0, 0, w, h); return g.getImageData(0, 0, w, h); }
  /* o: { s:[x,y], g:[x,y], w, h, tint, k, gk, mask:[x,y], tint2, mir:[x,y], mk } */
  R.tint = function (cv, img, o) {
    var w = o.w, h = o.h, S = tile(img, o.s[0], o.s[1], w, h), d = S.data, G = tile(img, o.g[0], o.g[1], w, h).data, M = o.mask ? tile(img, o.mask[0], o.mask[1], w, h).data : null, X = o.mir ? tile(img, o.mir[0], o.mir[1], w, h).data : null;
    var a = rgb(o.tint), b = o.tint2 ? rgb(o.tint2) : a, k = o.k || 1.25, gk = o.gk == null ? 1 : o.gk, mk = o.mk || 0;
    for (var p = 0; p < d.length; p += 4) {
      if (!d[p + 3]) continue;
      var s = LIN[d[p]] * k, g = LIN[G[p]] * gk, m = M ? M[p] / 255 : 0, x = X ? LIN[X[p]] * mk : 0;
      for (var c = 0; c < 3; c++) { var t = m ? a[c] * (1 - m) + b[c] * m : a[c], v = t * (s + x) + g; d[p + c] = SRGB[v >= 1 ? 4096 : (v * 4096) | 0]; }
    }
    cv.width = w; cv.height = h; cv.getContext('2d').putImageData(S, 0, 0);
  };

  /* ---------- open / closed loop: only while on screen; a tap switches it by hand ---------- */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._vis = e.isIntersecting; e.target.classList.toggle('pz', !e.isIntersecting); }); }, { rootMargin: '60px' });
  R.loop = function (el, openMs, shutMs) {
    if (el._lp) return; el._lp = 1; io.observe(el); var next = performance.now() + openMs;
    el._hold = function (ms) { el.classList.remove('shut'); next = performance.now() + (ms || openMs); };
    el.addEventListener('click', function (e) { if (e.target.closest('button')) return; el.classList.toggle('shut'); next = performance.now() + 9000; });
    var iv = setInterval(function () {
      if (!el.isConnected) { clearInterval(iv); io.unobserve(el); return; }
      if (!el._vis || document.hidden || (window.FX && FX.reduce) || performance.now() < next) return;
      var s = el.classList.toggle('shut'); next = performance.now() + (s ? shutMs : openMs);
    }, 400);
  };

  /* ================= gift box ================= */
  var EL = Math.sin(38 * Math.PI / 180), EC = Math.cos(38 * Math.PI / 180), DIM = { 6: [3, 2], 9: [3, 3], 12: [4, 3] };
  R.boxOk = function (n) { return !!DIM[n]; };
  R.box = function (el, b, rib, names) {     // b = {size, cells, pack}; draws into el, changing only what changed
    var d = DIM[b.size], c = d[0], r = d[1], W = c + 1, H = (r + .8) * EL + 1.75 * EC + .1, key = '' + c + r, top = r === 3 ? 2.5 : 1.9, pk = b.pack === 'premium' ? 'premium' : 'std';
    var pct = function (u) { return (u / H * 100).toFixed(2) + '%'; };
    if (el._k !== key) {
      el._k = key; el._c = []; el._pk = el._rib = null;
      var lift = r === 3 ? 2.86 : 2.24;
      el.style.aspectRatio = W + '/' + (H + top).toFixed(3);
      el.style.setProperty('--shut', '-' + pct(.36 * EC)); el.style.setProperty('--lift', '-' + pct(lift)); el.style.setProperty('--rlift', '-' + pct(lift + .42));
      var cells = ''; for (var i = 0; i < b.size; i++) {
        var x = i % c - (c - 1) / 2, y = (r - 1) / 2 - Math.floor(i / c);
        cells += '<button type="button" class="cell rcell" data-cell="' + i + '" style="left:' + ((x + W / 2) / W * 100).toFixed(2) + '%;top:' + ((H / 2 - (y * EL + (.24 + .2 - .55) * EC)) / H * 100).toFixed(2) + '%;width:' + (100 / W).toFixed(2) + '%"></button>';
      }
      el.innerHTML = '<div class="rin" style="aspect-ratio:' + W + '/' + H.toFixed(3) + '"><i class="rsh"></i><img class="rbase" alt=""><div class="rcells">' + cells + '</div><div class="rlid"><div class="rfl"><img alt=""></div></div><div class="rrib"><div class="rfl"><canvas></canvas></div></div></div>';
    }
    if (el._pk !== pk) { el._pk = pk; el.querySelector('.rbase').src = R.src('base_' + key + '_' + pk); el.querySelector('.rlid img').src = R.src('lid_' + key + '_' + pk); }
    if (el._rib !== rib) { el._rib = rib; var cv = el.querySelector('.rrib canvas'); R.img('rib_' + key).then(function (im) { if (el._rib === rib && el._k === key) R.tint(cv, im, { s: [0, 0], g: [im.width / 2, 0], w: im.width / 2, h: im.height, tint: rib, k: 1.35, gk: .8 }); }); }
    for (var q = 0; q < b.size; q++) {
      var f = b.cells[q] || null; if (el._c[q] === f) continue; el._c[q] = f;
      var bt = el.querySelector('[data-cell="' + q + '"]'); bt.innerHTML = f ? names(f).html : ''; bt.setAttribute('aria-label', f ? names(f).name : String(q + 1)); bt.classList.toggle('has', !!f);
    }
    var full = b.cells.filter(Boolean).length === b.size;
    if (full && !el._full) { el._full = true; clearTimeout(el._t); el._t = setTimeout(function () { el.classList.add('shut'); }, 650); }
    if (!full) { el._full = false; clearTimeout(el._t); el.classList.remove('shut'); }
    if (!el._tap) { el._tap = 1; io.observe(el); el.addEventListener('click', function (e) { if (el._full && !e.target.closest('.cell')) el.classList.toggle('shut'); }); }
  };
  var BB = ['pista', 'bodom', 'malina', 'asal', 'qora', 'oq', 'moviy'];
  R.bb = function (id, color) { return BB.indexOf(id) >= 0 ? '<img class="rbb" src="' + R.src('bb_' + id) + '" alt="" draggable="false">' : '<span class="bb" style="--c:' + color + '"></span>'; };

  /* ================= bonbon in layers ================= */
  var TW = 418, TH = 326, ROW = { base: 0, front: 1, cream: 2, jam: 3, syr: 4, top: 5, dust: 6 }, SHAPES = ['dome', 'sphere', 'heart', 'square', 'flower', 'star', 'gem'];
  R.bonbon = function (el, o, b, changed) {
    var f = function (l, id) { return ((l || []).find(function (x) { return x.id === id; }) || {}).color || ''; };
    var shape = SHAPES.indexOf(o.shape) >= 0 ? o.shape : 'dome', shell = f(b.shells, o.shell) || '#3b2216', l1 = f(b.l1, o.l1) || '#b3123b', l2 = f(b.l2, o.l2) || '#cfe0b0', paint = f(b.colors, o.color) || shell, dust = o.dust === 'none' ? '' : f(b.dust, o.dust), fin = o.finish || 'gloss';
    if (!el._b) { el._b = {}; el.innerHTML = '<i class="rsh"></i>' + ['base', 'cream', 'jam', 'front', 'top', 'dust', 'air'].map(function (n) { return '<div class="bl bl-' + n + '"><canvas></canvas></div>'; }).join(''); R.loop(el, 5600, 2600); }
    var want = { base: shape + shell, front: shape + shell, cream: shape + l2, jam: shape + l1 + (/^(malina|olcha)$/.test(o.l1) ? 'j' : 's'), top: shape + paint + fin + shell, dust: shape + dust, air: dust };
    el._want = want; if (changed) el._hold(6500);
    var draw = function (n, img, row, op) {
      if (el._b[n] === want[n] || el._want !== want) return; el._b[n] = want[n]; var box = el.querySelector('.bl-' + n), y = row * TH; box.style.visibility = (n === 'dust' || n === 'air') && !dust ? 'hidden' : '';
      R.tint(box.firstChild, img, Object.assign({ s: [0, y], g: [TW, y], w: TW, h: TH }, op)); if (changed && n !== 'front') { box.firstChild.classList.remove('sw'); void box.offsetWidth; box.firstChild.classList.add('sw'); }
    };
    R.img('bn_' + shape).then(function (im) {
      var y = ROW.top * TH, top = { tint: paint };
      if (fin === 'splash') top = { tint: paint, tint2: '#f0cd80', mask: [TW * 3, y] }; else if (fin === 'marble') top = { tint: paint, tint2: '#fff3e2', mask: [TW * 4, y] }; else if (fin === 'ombre') top = { tint: shell, tint2: paint, mask: [TW * 5, y] }; else if (fin === 'metal') top = { tint: paint, mir: [TW * 2, y], k: .35, mk: 1.15, gk: .5 };
      draw('base', im, ROW.base, { tint: shell, gk: .8 }); draw('front', im, ROW.front, { tint: shell, gk: .8 }); draw('cream', im, ROW.cream, { tint: l2 }); draw('jam', im, want.jam.slice(-1) === 'j' ? ROW.jam : ROW.syr, { tint: l1 }); draw('top', im, ROW.top, top);
      var gold = /e6c277/i.test(dust); draw('dust', im, ROW.dust, gold ? { tint: '#f2c45e', mir: [TW * 2, ROW.dust * TH], k: .5, mk: 1.2 } : { tint: dust || '#888888' });
      el.classList.add('rdy');
    }).catch(function () {});
    R.img('bn_air').then(function (im) { var gold = /e6c277/i.test(dust); draw('air', im, 0, gold ? { tint: '#f2c45e', mir: [TW * 2, 0], k: .5, mk: 1.2 } : { tint: dust || '#888888' }); }).catch(function () {});
  };

  R.thumbs = function (list, color) { R.img('bn_th').then(function (im) { list.forEach(function (c) { var i = SHAPES.indexOf(c.dataset.sh); if (i >= 0 && c._c !== color) { c._c = color; R.tint(c, im, { s: [i * 120, 0], g: [i * 120, 94], w: 120, h: 94, tint: color }); } }); }).catch(function () {}); };
  R.cups = function (list) { list.forEach(function (w) { var id = w.dataset.ci, col = w.dataset.cc; w.innerHTML = '<img src="' + R.src('k_cup') + '" alt=""><canvas></canvas>'; R.img(/^(choksous|karamel|malina|olcha)$/.test(id) ? 'k_sauce' : 'k_bits').then(function (im) { R.tint(w.lastChild, im, { s: [0, 0], g: [im.width / 2, 0], w: im.width / 2, h: im.height, tint: col }); }); }); };

  /* ================= chocolate bar ================= */
  var TOPS = ['pista', 'bodom', 'malina', 'mayiz', 'atirgul', 'oltin'];
  R.bar = function (el, color, tops, added) {
    if (!el._b) { el._b = { t: [] }; el.innerHTML = '<i class="rsh"></i><canvas class="brb"></canvas><div class="brt"></div>'; R.loop(el, 4200, 3600); }
    if (el._b.c !== color) { var first = !el._b.c; el._b.c = color; var cv = el.querySelector('.brb'); R.img('bar').then(function (im) { if (el._b.c !== color) return; R.tint(cv, im, { s: [0, 0], g: [im.width / 2, 0], w: im.width / 2, h: im.height, tint: color, k: 1.4, gk: .45 }); if (!first) { cv.classList.remove('pour'); void cv.offsetWidth; cv.classList.add('pour'); } }); }
    var host = el.querySelector('.brt'), ok = tops.filter(function (t) { return TOPS.indexOf(t) >= 0; });
    el._b.t.forEach(function (t) { if (ok.indexOf(t) < 0) { var x = host.querySelector('[data-t="' + t + '"]'); if (x) x.remove(); } });
    ok.forEach(function (t, k) { var x = host.querySelector('[data-t="' + t + '"]'); if (!x) { x = document.createElement('img'); x.alt = ''; x.dataset.t = t; x.src = R.src('t_' + t); host.appendChild(x); } x.style.setProperty('--n', k); });
    el._b.t = ok; if (added) { el._hold(1500); }
  };

  /* ================= experience kits ================= */
  R.kit = function (el, id, cups, changed) {      // cups: [{id, color}]
    if (!el._b) { el._b = []; el.innerHTML = '<i class="rsh"></i><img class="kl kl-base" src="' + R.src('k_base') + '" alt=""><img class="kl kl-in" src="' + R.src(id === 'kino' ? 'k_warmer' : 'k_mould') + '" alt=""><div class="kl kl-cups">' + cups.map(function (_, i) { return '<div class="kcup" style="--n:' + i + '"><img src="' + R.src('k_cup') + '" alt=""><canvas></canvas></div>'; }).join('') + '</div><img class="kl kl-lid" src="' + R.src('k_lid') + '" alt="">'; R.loop(el, 6000, 2200); }
    cups.forEach(function (c, i) {
      var k = c.id + c.color; if (el._b[i] === k) return; el._b[i] = k; var w = el.querySelectorAll('.kcup')[i]; if (!w) return; var kind = /^(choksous|karamel|malina|olcha)$/.test(c.id) ? 'k_sauce' : 'k_bits';
      R.img(kind).then(function (im) { if (el._b[i] !== k) return; R.tint(w.lastChild, im, { s: [0, 0], g: [im.width / 2, 0], w: im.width / 2, h: im.height, tint: c.color }); if (changed === i) { w.classList.remove('hop'); void w.offsetWidth; w.classList.add('hop'); } });
    });
    if (changed != null) el._hold(6000);
  };
  R.hasKit = function (id) { return id === 'bonbon' || id === 'kino'; };
})();
