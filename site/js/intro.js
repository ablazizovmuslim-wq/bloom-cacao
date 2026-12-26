/* Bloom & Cacao — the welcome clip: a chocolate splash, a bonbon that comes apart into layers, a gift box and Shirin's hello.
   The pictures were rendered once in Blender (render/intro.py). Every movement is one CSS transform/opacity animation per element,
   so the clip runs on the graphics chip and does not wait for the page that loads underneath.
   First visit: the whole clip. Next visits: only the last shot. bloomcacao.uz/?klip shows the whole clip again. */
(function () {
  'use strict';
  var D = document, W = window, H = D.documentElement, ld = D.getElementById('loader'), out;
  var I = W.INTRO = { on: false, done: null }; I.done = new Promise(function (ok) { out = ok; });
  function get(s, k) { try { return W[s].getItem(k); } catch (e) { return null; } }
  function put(s, k, v) { try { W[s].setItem(k, v); } catch (e) {} }
  var force = /[?&]klip\b/.test(location.search), seen = get('sessionStorage', 'bc_intro') === '1' && !force; put('sessionStorage', 'bc_intro', '1');
  if (!ld || seen) { H.classList.add('seen', 'introd'); if (ld) ld.remove(); out(); return; }
  var pref = get('localStorage', 'mavi_anim') || 'auto', still = pref === 'off', coarse = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
  var lite = pref === 'lite' || (pref !== 'full' && (coarse || (navigator.hardwareConcurrency || 8) <= 4)), again = get('localStorage', 'bc_klip') === '1' && !force; put('localStorage', 'bc_klip', '1');
  var lang = { uz: 0, ru: 1, en: 2 }[get('localStorage', 'mavi_lang') || (/^ru/.test(navigator.language) ? 'ru' : 'uz')] || 0, brand = (get('localStorage', 'bc_brand') || 'Bloom & Cacao').slice(0, 40);
  var X = {      // [small line, big golden words]
    a: [['Assalomu', 'alaykum!'], ['Мы рады', 'вас видеть!'], ['So glad', 'you are here!']],
    b: [['Qatlam-qatlam', 'mehr'], ['Слой за слоем', 'нежность'], ['Layer by layer', 'with love']],
    c: [['Hammasi', 'siz uchun'], ['И всё это', 'для вас'], ['And all of it', 'for you']],
    // the welcome itself is always in Uzbek, in every language of the site (text and voice)
    d: [[brand, 'Xush kelibsiz!'], [brand, 'Xush kelibsiz!'], [brand, 'Xush kelibsiz!']], e: [[brand, 'Yana xush kelibsiz!'], [brand, 'Yana xush kelibsiz!'], [brand, 'Yana xush kelibsiz!']],
    l: [['Malina', 'Pista', 'Shokolad'], ['Малина', 'Фисташка', 'Шоколад'], ['Raspberry', 'Pistachio', 'Chocolate']], enter: ['Saytga kirish', 'Войти на сайт', 'Enter the site']
  };
  I.on = I.ran = true; H.classList.add('introing');
  var $ = function (s) { return ld.querySelector(s); }, end = false;
  function finish() { if (end) return; end = true; loops.forEach(function (x) { x.cancel(); }); I.on = false; H.classList.remove('introing'); H.classList.add('introd'); ld.remove(); out(); setTimeout(function () { snd.close(); }, 1500); }

  /* ---------- sound: composed here, no files. Browsers allow it only after a touch: the "enter the site" button is that touch,
     so the welcome is always spoken at the moment of entering ---------- */
  var snd = (function () {
    var AC = W.AudioContext || W.webkitAudioContext, ac = null, bus, pan, nb, cues = [], vo = {}, raw = {}, said = [], KEY = again ? 'w_e' : 'w_d', me = { cues: cues }, off = get('localStorage', 'bc_sound') === 'off' || still;
    function tone(t, f, d, g, type, to) { var o = ac.createOscillator(), a = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d * .8); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + .012); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a); a.connect(bus); o.start(t); o.stop(t + d + .05); }
    function air(t, d, g, f0, f1, q) { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); for (var c = nb.getChannelData(0), i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } var s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = nb; s.loop = true; b.type = 'bandpass'; b.Q.value = q || 1; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + d * .35); a.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(a); a.connect(bus); s.start(t); s.stop(t + d + .05); }
    me.F = {
      boom: function (t) { tone(t, 150, .5, .5, 'sine', 42); air(t, .16, .18, 900, 200); }, splash: function (t) { tone(t, 170, .35, .4, 'sine', 55); air(t, .55, .22, 500, 2600, .7); [520, 700, 610, 880].forEach(function (f, i) { tone(t + .12 + i * .07, f, .1, .07, 'sine', f * 1.7); }); },
      whoosh: function (t) { air(t, .5, .16, 300, 3200, 1.2); }, pop: function (t, k) { var f = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568][k]; tone(t, f, .35, .13); tone(t, f * 2, .2, .05, 'triangle'); }, key: function (t) { air(t, .045, .3, 2600, 1800, 1.2); tone(t, 170, .06, .08, 'sine', 70); },
      say: function (t, k) { var b = vo[k]; if (!b) return; var s = ac.createBufferSource(), a = ac.createGain(); a.gain.value = 1.1; s.buffer = b; s.connect(a); a.connect(ac.destination); s.start(t); said.push(s); bus.gain.setTargetAtTime(.3, t - .02, .05); bus.gain.setTargetAtTime(.75, t + b.duration, .12); },
      ding: function (t) { [1318.5, 1976].forEach(function (f, i) { tone(t + i * .06, f, .9, .1); }); }, chord: function (t, k) { [[262, 330, 392], [220, 330, 440], [175, 262, 349], [262, 392, 523, 659, 784]][k].forEach(function (f, i) { tone(t + i * .035, f, k === 3 ? 2.6 : 1.7, .085, 'triangle'); tone(t + i * .035, f * 2, 1.2, .03); }); }
    };
    function newBus() { if (bus) bus.gain.setTargetAtTime(0, ac.currentTime, .02); bus = ac.createGain(); bus.gain.value = .8; bus.connect(pan || ac.destination); }
    function plan(words) { var now = I.time(), t = ac.currentTime + .03; cues.forEach(function (c) { var d = (c[0] - now) * SP; if (d >= -.02 && (words || c[1] !== 'say')) me.F[c[1]](t + Math.max(0, d), c[2]); }); }
    // the welcome right now: at the tap on the button
    function welcome() { newBus(); said.forEach(function (x) { try { x.stop(); } catch (e) {} }); said = []; plan(false); if (I.time() > 5.4) me.F.chord(ac.currentTime + .03, 3); me.F.say(ac.currentTime + .05, KEY); I.heard = !!vo[KEY]; }
    // Shirin's words for the clip: fetched with the pictures, decoded when the sound is switched on
    me.words = function (l, ks) { if (off || get('localStorage', 'bc_voice') === 'off' ) return; ks.forEach(function (k) { var u = /w_[de]/.test(k) ? 'uz' : l; if (u === 'en') return; raw[k] = fetch('voice/s2/' + u + '/' + k + '.mp3').then(function (r) { return r.ok ? r.arrayBuffer() : null; }).catch(function () { return null; }); }); };
    function ready() { var all = Promise.all(Object.keys(raw).map(function (k) { return raw[k].then(function (b) { return b && new Promise(function (ok) { ac.decodeAudioData(b.slice(0), function (x) { vo[k] = x; ok(); }, ok); }); }); })); return Promise.race([all, new Promise(function (ok) { setTimeout(ok, 500); })]); }
    function go() { if (me.live || !I.time || end) return; me.live = true; ready().then(function () { if (end) return; if (me.now) welcome(); else { if (I.time() < 5.5) I.heard = !!vo[KEY]; plan(true); } }); }
    me.start = function (now) {      // now: say the welcome at once; otherwise the sound joins the clip where it is
      if (off || !AC) return; if (now) me.now = true; if (me.live) { if (now) welcome(); return; }
      try { if (!ac) { ac = new AC(); pan = ac.createStereoPanner ? ac.createStereoPanner() : null; if (pan) { var l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = .28; lg.gain.value = .55; l.connect(lg); lg.connect(pan.pan); l.start(); pan.connect(ac.destination); } newBus(); } } catch (e) { return; }
      if (ac.state === 'running') go(); else ac.resume().then(go).catch(function () {});
    };
    me.close = function () { if (ac) ac.close().catch(function () {}); }; return me;
  })();

  if (still) { ld.classList.add('calm'); $('.lword').textContent = brand; setTimeout(finish, 1300); return; }

  /* ---------- pictures ---------- */
  var P = 'img/r/', BB = ['oq', 'pista', 'qora', 'asal', 'malina', 'moviy', 'pista', 'bodom', 'oq'], first = ['i_sp', 'i_sf', 'i_base', 'i_front', 'i_cream', 'i_jam', 'i_top'], both = ['i_it', 'i_box', 'i_lid', 'i_rib', 'i_drip', 'g_wave'].concat(BB.filter(function (b, i) { return BB.indexOf(b) === i; }).map(function (b) { return 'bb_' + b; })), pics = {};
  var need = (again ? [] : first).concat(both), got = 0, bar = $('.lline');
  var net = navigator.connection || {}, slow = net.saveData || /2g/.test(net.effectiveType || '');
  var all = slow ? Promise.reject() : Promise.all(need.map(function (n) { return new Promise(function (ok, bad) { var i = new Image(); i.fetchPriority = 'high'; i.alt = ''; i.onload = function () { (i.decode ? i.decode() : Promise.resolve()).catch(function () {}).then(function () { got++; bar.style.transform = 'scaleX(' + (got / need.length) + ')'; ok(); }); }; i.onerror = bad; i.src = P + n + '.webp'; pics[n] = i; }); }));
  var min = new Promise(function (ok) { setTimeout(ok, again ? 250 : 1050); }), late = new Promise(function (_, bad) { setTimeout(bad, 4200); });
  var fonts = D.fonts && D.fonts.load ? Promise.race([Promise.all([D.fonts.load('700 40px "Playfair Display"', 'Xush Доб'), D.fonts.load('italic 500 30px "Cormorant Garamond"', 'Asa')]), new Promise(function (ok) { setTimeout(ok, 1500); })]).catch(function () {}) : null;
  Promise.race([Promise.all([all, min, fonts]), late]).then(function () { play(true); }, function () { min.then(function () { play(false); }); }).catch(function (e) { console.warn('intro', e); finish(); });

  /* ---------- the clip ---------- */
  var SP = .92, TT = 8.3, OUT = 7.1, anims = [], outs = [], loops = [];      // SP: real seconds per clip second
  function el(cls, html, par) { var e = D.createElement('div'); e.className = cls; if (html) e.innerHTML = html; (par || cam).appendChild(e); return e; }
  function size(e, w, h) { e.style.width = w + 'px'; e.style.height = h + 'px'; e.style.margin = (-h / 2) + 'px 0 0 ' + (-w / 2) + 'px'; return e; }
  function T(x, y, s, r, sy) { return 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + (r || 0) + 'deg) scale(' + s + ',' + (sy == null ? s : sy) + ')'; }
  function tl(e, k) {         // k: [time, transform, opacity, easing of the way to the next key]
    var last = k[k.length - 1]; if (k[0][0] > 0) k.unshift([0, k[0][1], k[0][2]]); if (last[0] < TT) k.push([TT, last[1], last[2]]);
    var a = e.animate(k.map(function (q) { var o = { offset: Math.min(1, q[0] / TT), transform: q[1], easing: q[3] || 'linear' }; if (q[2] != null) o.opacity = q[2]; return o; }), { duration: TT * SP * 1000, fill: 'both' }); a.pause(); anims.push(a); return a;
  }
  var IN = 'cubic-bezier(.6,0,.9,.4)', OU = 'cubic-bezier(.12,.75,.25,1)', IO = 'cubic-bezier(.65,0,.3,1)', BK = 'cubic-bezier(.25,1.45,.4,1)', cam, sd = 7;
  function rnd() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
  function strip(e, img, n, rows, fw, fh, t0, dt, seq) {      // film: n frames in a row, jumps from frame to frame
    var i = pics[img]; i.style.cssText = 'position:absolute;left:0;top:0;height:' + rows * 100 + '%;width:' + n * 100 + '%;max-width:none;will-change:transform'; e.appendChild(i); var k = [];
    seq.forEach(function (f, j) { var x = 'translate3d(' + (-(f % n) * fw) + 'px,' + (-Math.floor(f / n) * fh) + 'px,0)'; k.push([t0 + j * dt, x], [Math.min(TT, t0 + (j + 1) * dt - .001), x]); }); tl(i, k);
  }
  function item(kind, w, blur, par) { var e = size(el('it' + (blur ? ' bl0' : ''), '', par), w, w); e.style.backgroundPosition = (kind / 7 * 100) + '% ' + (blur ? '100%' : '0'); return e; }

  function play(ok) {
    if (end) return; var vw = innerWidth, vh = innerHeight, u = Math.min(vw, vh * .62), wide = vw > vh * 1.15, full = ok && !again, big = Math.max(vw, vh), i;
    var from = !ok ? 5.3 : again ? 4.42 : 0;
    ld.classList.add('go'); if (wide) ld.classList.add('wide'); var pan = el('ipan', '<div class="ibg"></div>', ld); cam = el('icam', '', pan); ld.insertBefore(pan, ld.firstChild);
    var ray = size(el('iray'), big * 1.5, big * 1.5), glow = size(el('iglow'), u * 1.9, u * 1.9), back = el('iw back'), deep = el('ilay'), behind = el('ilay'), sp = el('ilay'), obj = el('ilay'), front = el('ilay'), fr = el('iw');
    var q = snd.cues;

    // words: a small line, then the golden words land one by one
    function words(w, t0, t1, host, side, typed) {
      var b = el('iwb' + (side ? ' side' : ''), '<span class="il"></span><span class="ik"></span>', host), l = b.firstChild, k = b.lastChild, mx = side ? (typed ? vw * .47 : vw * .5 - u * .76 - vw * .06) : Math.min(vw * .9, u * 1.75), ws = w[1].split(' ');
      l.textContent = w[0]; k.innerHTML = ws.map(function () { return '<b></b>'; }).join(' '); ws.forEach(function (x, j) { k.children[j].textContent = x; });
      k.style.fontSize = '100px'; var fs = Math.min(100 * mx / (k.offsetWidth || 1), side ? (typed ? vh * .2 : 150) : vh * (wide ? .15 : .115)); k.style.fontSize = fs.toFixed(1) + 'px'; l.style.fontSize = Math.max(22, Math.min(fs * .46, 46)).toFixed(1) + 'px';
      if (!typed) tl(l, [[t0, T(0, 26, 1), 0, OU], [t0 + .32, T(0, 0, 1), 1], [t1, T(0, -6, 1), 1, IN], [t1 + .16, T(0, -40, 1), 0]]);
      for (var j = 0; j < ws.length; j++) { var t = t0 + (typed ? 0 : .26) + j * .2; var wk = [[t, T(0, 0, 1.55, j % 2 ? 4 : -4), 0, OU], [t + .26, T(0, 0, 1), 1]]; if (!typed) wk.push([t1 + j * .04, T(0, 0, 1.05), 1, IN], [Math.min(TT, t1 + .2 + j * .04), T(0, -30, 1.3), 0]); tl(k.children[j], wk); }
      return b;
    }

    if (full) {
      /* 1. a drop falls, the crown rises, the bonbon jumps out of it */
      var lg = $('.lmid'); tl(lg, [[0, 'translate3d(0,-50%,0) scale(1)', 1, IN], [.2, 'translate3d(0,-20%,0) scale(.12,.3)', 0]]); lg.style.position = 'absolute'; pan.appendChild(lg);
      var sw = u * 1.15, sh = sw * 600 / 760, sy = u * .13, S = size(el('isp', '', sp), sw, sh), F = size(el('isp', '', front), sw, sh), fall = [[0, T(0, sy, 1), 0], [.42, T(0, sy, .72), 0], [.425, T(0, sy, .74), 1, OU], [.75, T(0, sy, 1), 1], [1.2, T(0, sy + u * .05, 1.04), 1, IN], [1.68, T(0, sy + vh * .72, 1.25), 1], [1.7, T(0, sy + vh * .72, 1.25), 0]], fr14 = []; for (i = 0; i < 14; i++) fr14.push(i);
      strip(S, 'i_sp', 7, 2, sw, sh, .42, .062, fr14); strip(F, 'i_sf', 7, 2, sw, sh, .42, .062, fr14); tl(S, fall.slice()); tl(F, fall.slice());
      var dr = item(7, u * .2, 0, obj); tl(dr, [[.06, T(0, -u * .16, .1), 0], [.16, T(0, -u * .14, .9), 1, IN], [.42, T(0, u * .3, .8, 0, 1.15), 1], [.43, T(0, u * .3, .8), 0]]);
      q.push([.42, 'splash'], [.5, 'chord', 0]);
      var bw = u * .62, bh = bw * 709 / 907, bon = size(el('ibon', '', obj), bw, bh), L = {};
      // whole bonbon: up from the crown, held while it is apart, pressed together, then down into its cell
      var BW = u * .92, BU = BW / 4, BHH = BW * 3.8186 / 4, by = u * .08, cy = by + .0867 * BU, bs = .253 / .62;
      tl(bon, [[.5, T(0, u * .34, .3, -26), 0], [.52, T(0, u * .33, .34, -26), 1, OU], [1.12, T(0, -u * .06, 1.06, 5), 1, IO], [1.62, T(0, u * .02, 1, 0), 1], [3.44, T(0, u * .02, 1.05, 0), 1], [3.5, T(0, u * .02, 1.16, 0, .9), 1, OU], [3.62, T(0, 0, 1.05), 1, IO], [4.0, T(0, cy - .02 * u, bs), 1], [4.04, T(0, cy, bs), 0]]);
      [['base', 0, 58], ['cream', -4, 16], ['jam', -13, -22], ['front', 0, 58], ['top', -17, -60]].forEach(function (y, n) {
        var e = L[y[0]] = pics['i_' + y[0]]; e.className = 'ily'; bon.appendChild(e); var a = 'translate3d(0,' + y[1] + '%,0)', o = 'translate3d(0,' + y[2] + '%,0)', o2 = 'translate3d(0,' + (y[2] * 1.07) + '%,0)', w = n * .02;
        tl(e, [[1.72 + w, a, 1, BK], [2.22 + w, o, 1], [3.26, o2, 1, IN], [3.46, a, 1]]);
      });
      var burst = [[0, u * .52, -u * .30, .2, -20], [1, -u * .50, -u * .13, .18, 15], [2, u * .46, u * .47, .19, 30], [6, -u * .46, -u * .34, .17, 0], [3, -u * .44, u * .40, .16, -30], [4, u * .47, u * .10, .16, 40]];
      burst.forEach(function (p, n) { if (vw < 480 && Math.abs(p[1]) > u * .45) p[1] *= .84; var e = item(p[0], u * p[3], 0, n % 2 ? behind : front), t = 1.76 + n * .03; tl(e, [[t, T(0, 0, .2, p[4] - 120), 0, BK], [t + .5, T(p[1], p[2], 1, p[4]), 1], [3.22, T(p[1] * 1.06, p[2] * 1.05, 1.05, p[4] + 22), 1, IN], [3.46, T(0, 0, .2, p[4] + 160), 0]]); });
      // ingredients fly past the lens
      for (i = 0; i < (lite ? 12 : 20); i++) { var a = i * 2.39996 + .4, far = i % 4 === 0, w = u * (far ? .62 : .24 + .16 * rnd()), t = 1.6 + 1.5 * (i / (lite ? 12 : 20)), du = far ? .75 : .95 + .3 * rnd(), rx = Math.cos(a), ry = Math.sin(a), R0 = u * .16, R1 = big * .62 + w, r0 = rnd() * 360, it = item([0, 1, 4, 2, 6, 5, 3][i % 7], w, far, far ? front : behind); tl(it, [[t, T(rx * R0, ry * R0, .06, r0), 0, IN], [t + du * .3, T(rx * (R0 + (R1 - R0) * .12), ry * (R0 + (R1 - R0) * .12), .22, r0 + 40), 1, IN], [Math.min(3.5, t + du), T(rx * R1, ry * R1, 1, r0 + 190), 1], [Math.min(3.51, t + du + .01), T(rx * R1, ry * R1, 1, r0 + 190), 0]]); }
      // names of the layers
      [[1, -26, 0], [-1, 13, 1], [1, 58, 2]].forEach(function (p, n) { var e = el('ilb ' + (p[0] > 0 ? 'r' : 'l'), '<i></i><span></span>', front), t = 2.2 + n * .12, x = p[0] * bw * (vw < 480 ? .43 : .47), y = u * .02 + bh * p[1] / 100; e.lastChild.textContent = X.l[lang][p[2]]; tl(e, [[t, T(x - p[0] * 20, y, 1), 0, OU], [t + .3, T(x, y, 1), 1], [3.1, T(x + p[0] * 5, y, 1), 1], [3.22, T(x - p[0] * 16, y, 1), 0]]); });
      q.push([1.7, 'whoosh'], [1.8, 'chord', 1], [2.2, 'pop', 2], [2.32, 'pop', 4], [2.44, 'pop', 6], [3.12, 'whoosh'], [3.48, 'boom']);
      var ring = size(el('iring', '', behind), u * 1.5, u * 1.5); tl(ring, [[3.46, T(0, 0, .2), 0], [3.48, T(0, 0, .25), .9, OU], [4.0, T(0, 0, 1.25), 0]]);
      words(X.a[lang], .56, 1.6, fr); words(X.b[lang], 1.9, 3.2, wide ? fr : back, wide); words(X.c[lang], 3.72, 4.86, fr);
    } else { $('.lmid').remove(); }

    if (ok) {
      /* 2. the box: bonbons land, the lid and the ribbon close it; 3. it bursts open */
      var bx = u * .92, U4 = bx / 4, bhh = bx * 3.8186 / 4, y0 = u * .08, y1 = u * .47, x1 = wide ? vw * .22 : 0, sc = wide ? .82 : .74, box = size(el('ibox', '', obj), bx, bhh), EL = .61566, EC = .78801, HH = 3.8186;
      tl(box, [[3.5, T(0, vh * .7, .8), 0], [3.52, T(0, vh * .7, .8), 1, OU], [3.98, T(0, y0, 1), 1], [4.68, T(0, y0, 1), 1], [4.72, T(0, y0 + 9, 1.03, 0, .95), 1, OU], [4.88, T(0, y0, 1), 1], [4.98, T(0, y0, 1), 1, IO], [5.04, T(-7, y0, 1, -2), 1, IO], [5.1, T(7, y0, 1, 2), 1, IO], [5.16, T(-8, y0, 1.02, -2.5), 1, IO], [5.24, T(0, y0 + 10, 1.05, 0, .9), 1, OU], [5.62, T(x1, y1, sc), 1]]);
      var pb = pics.i_box; pb.className = 'ily'; box.appendChild(pb);
      [4, 0, 8, 2, 6, 1, 7, 3, 5].forEach(function (c, n) {
        var e = (BB.indexOf(BB[c]) === c ? pics['bb_' + BB[c]] : pics['bb_' + BB[c]].cloneNode()), x = c % 3 - 1, y = 1 - Math.floor(c / 3); e.className = 'ibb'; e.style.cssText = 'width:25%;left:' + ((x + 2) / 4 * 100 - 12.5) + '%;top:' + ((HH / 2 - (y * EL - .11 * EC)) / HH * 100) + '%;margin-top:-12.5%'; e.style.zIndex = Math.floor(c / 3); box.appendChild(e);
        var t = n ? 3.94 + n * .058 : 4.0; tl(e, n ? [[t, T(x * u * .25, -u * .5, 1.5, x * 60), 0, 'cubic-bezier(.5,0,.75,.75)'], [t + .06, T(x * u * .2, -u * .38, 1.4, x * 50), 1, 'cubic-bezier(.5,0,.75,.75)'], [t + .24, T(0, 0, 1), 1, OU], [t + .3, T(0, 0, 1.1, 0, .86), 1, OU], [t + .4, T(0, 0, 1), 1]] : [[3.98, T(0, 0, 1), 0], [4.02, T(0, 0, 1), 1]]); if (!again) q.push([t + .24, 'pop', n]);
      });
      var shut = -.36 * EC / HH * bhh, lid = pics.i_lid, rib = pics.i_rib; lid.className = rib.className = 'ily lid'; box.appendChild(lid); box.appendChild(rib);
      tl(lid, [[4.44, T(0, -vh * .8, 1.1, -14), 0], [4.45, T(0, -vh * .8, 1.1, -14), 1, IN], [4.7, T(0, shut, 1), 1], [5.26, T(0, shut, 1), 1, OU], [5.95, T(-vw * .18, -vh * 1.1, 1.1, -58), 1], [5.96, T(-vw * .18, -vh * 1.1, 1.1, -58), 0]]);
      tl(rib, [[4.6, T(0, -vh * .8, 1.2, 12), 0], [4.61, T(0, -vh * .8, 1.2, 12), 1, IN], [4.86, T(0, shut * 1.02, 1, 0, .97), 1, OU], [4.94, T(0, shut, 1), 1], [5.26, T(0, shut, 1), 1, OU], [5.95, T(vw * .22, -vh * 1.15, 1.1, 74), 1], [5.96, T(vw * .22, -vh * 1.15, 1.1, 74), 0]]);
      q.push([4.7, 'boom'], [4.88, 'ding'], [5.24, 'whoosh'], [5.28, 'boom'], [5.3, 'chord', 3]);
      var gw = u * (wide ? .80 : .70), gh = gw * 470 / 396, g = size(el('isp igl', '', behind), gw, gh), gy = -u * (wide ? .08 : .03), seq = [0, 1, 2, 3, 4, 3, 2, 1]; tl(g, [[5.3, T(0, u * .3, .4, 0), 0], [5.32, T(0, u * .28, .45, 0), 1, OU], [5.68, T(x1, gy - u * .06, 1.03, 0, 1.06), 1, IO], [5.9, T(x1, gy + 4, 1, 0, .985), 1, IO], [6.05, T(x1, gy, 1), 1, IO], [6.7, T(x1, gy - 5, 1, 1.4), 1, IO], [7.4, T(x1, gy, 1, -1), 1]]);
      strip(g, 'g_wave', 5, 1, gw, gh, 5.3, .092, Array.from({ length: 32 }, function (_, n) { return seq[n % 8]; }));
      // everything flies out of the box, then petals keep falling
      for (i = 0; i < (lite ? 20 : 34); i++) { var an = -Math.PI / 2 + (rnd() - .5) * 2.7, v = (.45 + .75 * rnd()) * u, k = [4, 6, 5, 0, 4, 1, 5, 6, 2, 4][i % 10], w2 = u * (.09 + .10 * rnd()), t2 = 5.27 + .1 * rnd(), dx = Math.cos(an) * v * (wide ? 1.35 : 1), dy = Math.sin(an) * v, ro = rnd() * 360, p2 = item(k, w2, 0, Math.abs(dx) < u * .5 || i % 2 ? deep : front), t3 = Math.min(TT, t2 + 1.9 + rnd()); tl(p2, [[t2, T(0, u * .3, .1, ro), 0, OU], [t2 + .06, T(x1 * .15 + dx * .1, u * .3 + dy * .15, .3, ro), 1, OU], [t2 + .6, T(x1 + dx * .85, u * .22 + dy, 1, ro + 200), 1, 'cubic-bezier(.45,0,.8,.6)'], [t3, T(x1 + dx * 1.25, vh * .62, 1, ro + 420), 1]]); }
      pics.i_drip.className = 'idr'; var hang = el('ihang', '', pan); hang.appendChild(pics.i_drip); outs.push([pics.i_drip, [{ transform: 'translate3d(-50%,0,0) scaleY(.5)', easing: OU }, { transform: 'translate3d(-50%,0,0) scaleY(1.45)', offset: .5, easing: IO }, { transform: 'translate3d(-50%,0,0) scaleY(1)' }]]);
    }

    snd.words(['uz', 'ru', 'en'][lang], full ? ['w_a', 'w_b', 'w_c', 'w_d'] : [again ? 'w_e' : 'w_d']); if (full) q.push([.6, 'say', 'w_a'], [1.98, 'say', 'w_b'], [3.72, 'say', 'w_c']); q.push([5.46, 'say', again ? 'w_e' : 'w_d']);

    /* the name: typed letter by letter under the welcome */
    var wd = words(X[again ? 'e' : 'd'][lang], 5.42, TT, fr, wide, true), nm = wd.firstChild; wd.classList.add('fin'); nm.innerHTML = '<span class="iname"></span><i class="icar"></i>'; var ns = nm.firstChild, car = nm.lastChild, ck = [[5.7, T(0, 0, 1), 0]];
    Array.from(brand).forEach(function (c, n) { var s = D.createElement('span'); s.textContent = c === ' ' ? '\u00a0' : c; ns.appendChild(s); });
    Array.from(ns.children).forEach(function (s, n) { var t = 5.86 + n * .055, x = s.offsetLeft + s.offsetWidth; tl(s, [[t, 'none', 0], [t + .001, 'none', 1]]); ck.push([t, ck[ck.length - 1][1], 1], [t + .001, T(x, 0, 1), 1]); if (brand[n] !== ' ') q.push([t, 'key']); });
    var lt = ck[ck.length - 1]; [.25, .5, .75, 1.0].forEach(function (d, n) { ck.push([lt[0] + d, lt[1], n % 2], [lt[0] + d + .001, lt[1], (n + 1) % 2]); }); tl(car, ck);

    /* camera, light, flashes, curtain */
    var X1 = wide && ok ? vw * .22 : 0;
    tl(cam, [[0, T(0, 0, 1.12)], [.42, T(0, 0, 1.06), null, OU], [.46, T(0, 10, 1.1, .6), null, OU], [.56, T(0, -5, 1.05, -.4), null, IO], [1.6, T(0, 0, 1, 0), null, IO], [1.75, T(0, 0, .98, -1.5)], [3.3, T(0, 0, 1.05, 1.5), null, IN], [3.47, T(0, 0, 1.1, 0), null, OU], [3.52, T(-9, 6, 1.07, -.8)], [3.58, T(7, -5, 1.05, .6)], [3.66, T(0, 0, 1), null, 'linear'], [4.68, T(0, 0, 1.03), null, OU], [4.73, T(0, 9, 1.05)], [4.82, T(0, -3, 1.03)], [5.24, T(0, 0, 1.08), null, OU], [5.32, T(0, 12, .98, -.7), null, OU], [5.44, T(0, -6, 1.01, .5), null, IO], [5.7, T(0, 0, 1)], [TT, T(0, 0, 1.03)]]);
    tl(ray, [[1.7, T(0, 0, .8, 0), 0], [2.1, T(0, 0, 1, 12), .30], [3.3, T(0, 0, 1, 40), .30], [3.7, T(0, 0, 1, 48), .10], [5.24, T(0, 0, .8, 80), .10, OU], [5.5, T(X1, 0, 1.15, 92), .75], [TT, T(X1, 0, 1.15, 160), .5]]);
    tl(glow, [[0, T(0, 0, .5), .5], [.42, T(0, 0, .6), .6, OU], [.6, T(0, 0, 1.1), 1], [3.44, T(0, 0, 1), .75, OU], [3.52, T(0, 0, 1.35), 1], [4.0, T(0, 0, 1), .7], [5.24, T(0, 0, .8), .6, OU], [5.36, T(X1 * .5, 0, 1.6), 1], [6.2, T(X1, 0, 1.2), .85]]);
    var fl = el('ifl', '', pan); tl(fl, [[.41, 'none', 0], [.43, 'none', .22, OU], [.62, 'none', 0], [3.45, 'none', 0], [3.48, 'none', .5, OU], [3.8, 'none', 0], [5.24, 'none', 0], [5.28, 'none', .8, OU], [5.75, 'none', 0]]);
    if (!ok) el('ihang', '', pan);
    outs.push([pan, [{ transform: 'translate3d(0,0,0)', easing: 'cubic-bezier(.7,0,.25,1)' }, { transform: 'translate3d(0,-' + (vh * 1.16 + pan.querySelector('.ihang').offsetHeight * 1.5).toFixed(0) + 'px,0)' }]]);

    /* one button from the first second: "enter the site". A tap on it bursts the box open, Shirin says the welcome and the curtain rises.
       A tap anywhere else only joins the sound in. Nobody has to wait for the end of the clip. */
    var ui = el('iui', '<button type="button" class="ient"><span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button>', ld), clk = anims[0], entered = false, held = 0, y0t = null;
    ui.querySelector('span').textContent = X.enter[lang];
    I.time = function () { return (clk.currentTime || 0) / 1000 / SP; };
    I.seek = function (t) { anims.forEach(function (x) { x.pause(); x.currentTime = t * SP * 1000; }); };     // used by the tests
    function show() { H.classList.remove('introing'); }
    function run(at) { var t0 = D.timeline.currentTime; anims.forEach(function (x) { x.currentTime = at * SP * 1000; x.play(); }); if (t0 != null) anims.forEach(function (x) { try { x.startTime = t0 - at * SP * 1000; } catch (e) {} }); }
    function curtain(ms) { entered = true; clearTimeout(held); ui.classList.add('off'); setTimeout(function () { var last; if (end) return; show(); outs.forEach(function (o) { last = o[0].animate(o[1], { duration: 920, fill: 'both' }); }); last.finished.then(finish, finish); setTimeout(finish, 2500); }, ms); }
    function enter(tap) {
      if (entered || end) return; entered = true; var early = I.time() < 5.15, told = I.heard && I.time() > 5.5; if (early) run(5.2);
      setTimeout(show, early ? 700 : 0); if (tap && !told) snd.start(true); curtain(early ? 1550 : tap && !told ? 650 : 60);
    }
    // the last picture stays alive while it waits for the visitor
    function hold() {
      if (ok) {
        loops.push(pics.g_wave.animate([0, 1, 2, 3, 4, 3, 2, 1].reduce(function (a, f, n) { var x = 'translate3d(' + (-f * gw) + 'px,0,0)'; a.push({ offset: n / 8, transform: x }, { offset: Math.min(1, (n + .999) / 8), transform: x }); return a; }, []), { duration: 740, iterations: Infinity }));
        loops.push(g.animate([{ transform: T(x1, gy, 1, -1) }, { transform: T(x1, gy - 7, 1, 1.4) }], { duration: 950, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }));
        for (var n = 0; n < (lite ? 6 : 11); n++) { var f = item(n % 3 ? 4 : 5, u * (.08 + .07 * rnd()), 0, deep), x = (rnd() - .5) * vw * .95, a = rnd() * 360; f.style.opacity = 1; loops.push(f.animate([{ transform: T(x, -vh * .62, 1, a) }, { transform: T(x + u * .2 * (rnd() - .5), vh * .62, 1, a + 260) }], { duration: 5200 + 3000 * rnd(), delay: 700 * n, iterations: Infinity, fill: 'both' })); }
      }
      loops.push(ray.animate([{ transform: T(X1, 0, 1.15, 160) }, { transform: T(X1, 0, 1.15, 520) }], { duration: 52000, iterations: Infinity })); held = setTimeout(function () { enter(false); }, 15000);
    }
    ui.querySelector('.ient').addEventListener('click', function (e) { e.stopPropagation(); enter(true); });
    ld.addEventListener('pointerdown', function (e) { y0t = e.clientY; });
    ['pointerup', 'click', 'touchend'].forEach(function (n) { ld.addEventListener(n, function (e) { if (entered || e.target.closest('.ient')) return; if (held || (n === 'pointerup' && y0t != null && Math.abs(e.clientY - y0t) > 40)) enter(true); else snd.start(); }); });      // a swipe also enters
    ld.addEventListener('wheel', function () { enter(false); }, { passive: true }); addEventListener('keydown', function (e) { if (!end && /^(Escape|Enter| |ArrowDown|PageDown)$/.test(e.key)) enter(true); });
    if (W.INTRO_HOLD) { I.seek(from); return; }
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (!entered) { run(from); snd.start(); } }); });      // one frame to upload the pictures, then everything starts together
    var iv = setInterval(function () {
      if (end || entered) { clearInterval(iv); return; } var t = I.time(); if (t > 6.35) show();
      if (t > OUT && I.heard) { clearInterval(iv); curtain(0); } else if (t > OUT && !ui.classList.contains('wait')) ui.classList.add('wait'); if (t >= TT - .06) { clearInterval(iv); hold(); }
    }, 50);
  }
})();
