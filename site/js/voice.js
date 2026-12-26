/* Bloom & Cacao — Shirin's voice. Recordings are small mp3 files (site/voice), one per sentence, loaded only when she says them.
   Browsers allow sound only after the visitor has touched the page, so the first sentence waits for that touch. */
(function () {
  'use strict';
  var M = window.MAVI, ac = null, bufs = {}, list = {}, cur = null, pend = null, gen = 0, AC = window.AudioContext || window.webkitAudioContext, SS = window.speechSynthesis;
  Object.keys(window.BC_VOICES || {}).forEach(function (l) { list[l] = {}; BC_VOICES[l].split(' ').forEach(function (x) { var p = x.split(':'); list[l][p[0]] = +p[1] / 10; }); });
  function id(s) { var x = 2166136261; for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36); }
  var UZ = 'Xush kelibsiz!'; function at(p) { return p === UZ ? 'uz' : I18N.lang; }      // the welcome is spoken in Uzbek in every language
  var V = M.voice = { on: M.store('bc_voice') !== 'off' };
  function live() { return ac && ac.state === 'running'; }
  function open() { if (!ac && AC) try { ac = new AC(); } catch (e) { AC = null; } return ac; }
  function touch() {
    if (!open()) return; if (live()) return done(); ac.resume().then(done).catch(function () {});
  }
  function done() { if (!live()) return; ['pointerup', 'click', 'touchend', 'keydown'].forEach(function (e) { removeEventListener(e, touch, true); }); setTimeout(function () { var p = pend; pend = null; if (p && Date.now() - p.t < 20000) V.say(p.parts, p.start, p.end); else if (V.welcome && !cur) V.say(V.welcome()); }, 140); }
  ['pointerup', 'click', 'touchend', 'keydown'].forEach(function (e) { addEventListener(e, touch, { capture: true, passive: true }); });
  function load(l, k) { var u = (window.BC_VOICE_DIR || 'voice/') + l + '/' + k + '.mp3'; return bufs[u] || (bufs[u] = fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.arrayBuffer(); }).then(function (b) { return new Promise(function (ok, bad) { ac.decodeAudioData(b, ok, bad); }); }).catch(function (e) { delete bufs[u]; throw e; })); }
  // how long she will speak, in seconds (0 = no recording)
  V.len = function (parts) { var s = 0; if (!V.on) return 0; for (var i = 0; i < parts.length; i++) { var d = (list[at(parts[i])] || {})[id(parts[i])]; if (!d) return 0; s += d + .1; } return s; };
  V.say = function (parts, start, end) {
    V.stop(); if (!V.on || document.hidden) return; var my = gen, en = I18N.lang === 'en', rec = en ? parts.slice(0, 1) : parts, rest = en ? parts.slice(1) : [];
    if (en && parts[0] !== UZ) { if (SS && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) english(parts.join(' '), my, start, end); return; }
    if (!V.len(rec)) return;
    if (!live()) { open(); if (!live()) { pend = { parts: parts, start: start, end: end, t: Date.now() }; return; } }
    Promise.all(rec.map(function (p) { return load(at(p), id(p)); })).then(function (bs) {
      if (my !== gen || !live()) return; var g = ac.createGain(), t = ac.currentTime + .03, src = []; g.gain.value = 1; g.connect(ac.destination);
      bs.forEach(function (b, i) { var s = ac.createBufferSource(); s.buffer = b; s.connect(g); s.start(t); t += b.duration + .1; src.push(s); if (i === bs.length - 1) s.onended = function () { if (cur && cur.g === g) { cur = null; if (rest.length && SS) english(rest.join(' '), my, null, end); else if (end) end(); } }; });
      cur = { g: g, src: src, end: end }; V.welcome = null; if (start) start();
    }).catch(function () {});
  };
  function english(tx, my, start, end) {
    var u = new SpeechSynthesisUtterance(tx.replace(/[^\w\s.,!?'’:;—-]/g, '')), vs = SS.getVoices().filter(function (v) { return /^en/i.test(v.lang); }); u.lang = 'en-US'; u.pitch = 1.15;
    u.voice = vs.filter(function (v) { return /female|samantha|aria|jenny|zira|google us/i.test(v.name); })[0] || vs[0] || null;
    u.onstart = function () { if (my === gen && start) start(); }; u.onend = u.onerror = function () { if (my === gen && end) end(); }; SS.speak(u); cur = { tts: 1, end: end };
  }
  V.stop = function () {
    gen++; pend = null; var c = cur; cur = null; if (!c) return; if (c.tts) SS.cancel(); else try { c.g.gain.setTargetAtTime(0, ac.currentTime, .02); c.src.forEach(function (s) { s.onended = null; s.stop(ac.currentTime + .12); }); } catch (e) {} if (c.end) c.end();
  };
  V.set = function (on) { V.on = on; M.store('bc_voice', on ? 'on' : 'off'); if (!on) V.stop(); };
  document.addEventListener('visibilitychange', function () { if (document.hidden) V.stop(); });
})();
