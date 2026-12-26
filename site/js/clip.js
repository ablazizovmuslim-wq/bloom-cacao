/* Bloom & Cacao — the clip: a 30-second looping 3D film with lyric-style words and optional 8D music.
   Own small WebGL canvas, drawn only while it is on screen. The music is composed here in code (no recordings). */
const D = document, W = window, sec = D.getElementById('clip');
let pref = 'auto'; try { pref = localStorage.getItem('mavi_anim') || 'auto'; } catch (e) {}
const LITE = D.documentElement.classList.contains('lite');
const BPM = 96, BEAT = 60 / BPM, SHOT = 8 * BEAT, N = 6, LEN = SHOT * N;       // 6 shots of 8 beats = 30 s
// words: '*' marks the big golden word
const TXT = {
  uz: ['Hammasi bir dona *kakaodan boshlanadi', 'Eriydi, oqadi, *porlaydi', 'Bir tishlam — butun bir *bayram', 'Choynakda *gul uygʻonadi', 'Qoʻlda. Mehr bilan. *Siz *uchun.', '*Bloom *& *Cacao'],
  ru: ['Всё начинается с одного *какао-боба', 'Тает, течёт, *сияет', 'Один кусочек — целый *праздник', 'В чайнике просыпается *цветок', 'Руками. С любовью. *Для *вас.', '*Bloom *& *Cacao'],
  en: ['It all begins with one *cocoa bean', 'It melts, it flows, it *glows', 'One bite — a whole *celebration', 'A *flower wakes in the teapot', 'By hand. With love. *For you.', '*Bloom *& *Cacao']
};
const UI = { uz: ['🎧 8D ovoz', '🔊 8D ovoz yoqilgan', '⛶ Toʻliq ekran', 'Boks yigʻish'], ru: ['🎧 8D-звук', '🔊 8D-звук включён', '⛶ На весь экран', 'Собрать бокс'], en: ['🎧 8D sound', '🔊 8D sound on', '⛶ Full screen', 'Build a box'] };
const clamp = x => Math.min(1, Math.max(0, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
const back = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

if (sec && pref !== 'off') boot();

function boot() {
  sec.innerHTML = '<canvas aria-hidden="true"></canvas><div class="wipe" aria-hidden="true"></div><div class="lyr" aria-hidden="true"></div><div class="clipui"><button type="button" data-c8 aria-pressed="false"></button><button type="button" data-cfs></button><a href="#boks"></a></div><i class="clipbar" aria-hidden="true"></i>';
  const cv = sec.querySelector('canvas'), lyr = sec.querySelector('.lyr'), wipe = sec.querySelector('.wipe'), bar = sec.querySelector('.clipbar'), b8 = sec.querySelector('[data-c8]'), bf = sec.querySelector('[data-cfs]'), ba = sec.querySelector('a');
  const lang = () => (W.I18N && UI[W.I18N.lang] ? W.I18N.lang : 'uz');
  let film = null, vis = false, time = 0, prev = 0, shot = -1, lg = '', nWords = 0, starts = [], busy = false, raf = 0;
  const label = () => { const u = UI[lang()]; b8.textContent = snd.on ? u[1] : u[0]; b8.classList.toggle('on', snd.on); b8.setAttribute('aria-pressed', snd.on); bf.textContent = u[2]; ba.textContent = u[3]; };
  const fsOk = !!(sec.requestFullscreen || sec.webkitRequestFullscreen); bf.hidden = !fsOk; if (!fsOk) bf.style.display = 'none';
  const snd = music(); label();
  b8.addEventListener('click', () => { snd.on ? snd.stop() : snd.start(time); label(); });
  bf.addEventListener('click', () => { if (D.fullscreenElement) D.exitFullscreen(); else (sec.requestFullscreen || sec.webkitRequestFullscreen).call(sec); });
  function words(i) {
    const ws = TXT[lang()][i].split(' '); lyr.className = 'lyr'; lyr.dataset.p = i === 5 ? 2 : i % 2;
    lyr.innerHTML = ''; ws.forEach((w, k) => { const b = D.createElement('b'); if (w[0] === '*') { b.className = 'k'; w = w.slice(1); } b.textContent = w; if (k) lyr.append(' '); lyr.append(b); });
    nWords = ws.length; const st = Math.min(1, 5 / nWords); starts = ws.map((_, k) => (0.5 + k * st) * BEAT);   // one word per beat (faster when the line is long)
  }
  const io = new IntersectionObserver(async es => {
    const on = es[es.length - 1].isIntersecting;
    if (on && !film && !busy) { busy = true; try { if (W.INTRO) await W.INTRO.done; film = await makeFilm(cv); } catch (e) { console.warn('clip', e); sec.classList.add('nogl'); film = { draw() {}, size() {} }; } }
    vis = on; if (!vis && snd.on) { snd.stop(); label(); }
    if (vis && !raf && film) { prev = 0; raf = requestAnimationFrame(loop); }
  }, { rootMargin: '120px' }); io.observe(sec);
  D.addEventListener('visibilitychange', () => { if (D.hidden && snd.on) { snd.stop(); label(); } });
  addEventListener('resize', () => film && film.size());
  function loop(now) {
    raf = 0; if (!vis) return; raf = requestAnimationFrame(loop); if (D.hidden) { prev = 0; return; }
    const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now;
    time = snd.on ? snd.time() : time + dt; const T0 = time % LEN, i = Math.floor(T0 / SHOT), s = T0 - i * SHOT;
    if (lg !== lang()) { lg = lang(); label(); shot = -1; }
    if (i !== shot) { shot = i; words(i); wipe.classList.remove('go'); void wipe.offsetWidth; wipe.classList.add('go'); }
    for (let k = 0; k < nWords; k++) { const el = lyr.children[k]; if (el && s >= starts[k] && !el.classList.contains('on')) el.classList.add('on'); }
    if (s > SHOT - .35 && !lyr.classList.contains('out')) lyr.classList.add('out');
    bar.style.transform = 'scaleX(' + (T0 / LEN).toFixed(4) + ')';
    film.draw(i, s / SHOT, time, dt, Math.pow(1 - (time / BEAT) % 1, 3));
  }
  W.CLIP = { seek(t) { time = t; shot = -1; }, get film() { return film; } };
}

/* ================= the film ================= */
async function makeFilm(cv) {
  const T = await import('./vendor/three-0.170.0.module.min.js');
  const R = new T.WebGLRenderer({ canvas: cv, antialias: !LITE, alpha: false, powerPreference: 'high-performance' });
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.15; R.setClearColor(0x120905);
  let PR = Math.min(W.devicePixelRatio || 1, LITE ? 1.25 : 1.5), slow = 0;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, .1, 60); S.fog = new T.Fog(0x120905, 9, 24);
  // light studio for reflections
  { const e = new T.Scene(), c = (col, k, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.add(new T.Mesh(new T.SphereGeometry(12, 24, 12), new T.MeshBasicMaterial({ color: 0x2c160c, side: T.BackSide })));
    c(0xfff0d8, 5, -5, 6, 5, 7, 3); c(0xffcf8a, 3.5, 7, 1, 2, 2, 8); c(0xff8fae, 2, -7, -1, -3, 3, 5); c(0xffffff, 2.2, 0, 5, -8, 9, 2);
    const p = new T.PMREMGenerator(R); S.environment = p.fromScene(e, .03).texture; p.dispose(); }
  S.add(new T.HemisphereLight(0xfff0dd, 0x2a140a, .7)); const key = new T.DirectionalLight(0xffe6bd, 2.2); key.position.set(-4, 6, 5); S.add(key); const rim = new T.PointLight(0xff9dba, 30, 18); rim.position.set(5, 2, -4); S.add(rim);
  const choc = (c, o) => new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .24, clearcoat: 1, clearcoatRoughness: .08 }, o));
  const gold = new T.MeshStandardMaterial({ color: 0xe6b95e, metalness: 1, roughness: .22 });
  const O = new T.Object3D(), V = new T.Vector3(), g = Array.from({ length: N }, () => { const x = new T.Group(); x.visible = false; S.add(x); return x; });
  const put = (m, i, x, y, z, rx, ry, rz, s) => { O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.setScalar(Math.max(s, .0001)); O.updateMatrix(); m.setMatrixAt(i, O.matrix); };
  const inst = (geo, mat, n, grp) => { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; grp.add(m); return m; };
  // gold dust, everywhere
  const nd = LITE ? 160 : 420, dp = new Float32Array(nd * 3); for (let i = 0; i < nd; i++) { dp[i * 3] = (rnd() - .5) * 16; dp[i * 3 + 1] = (rnd() - .5) * 9; dp[i * 3 + 2] = (rnd() - .5) * 14; }
  const c2 = D.createElement('canvas'); c2.width = c2.height = 32; { const x = c2.getContext('2d'), q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff6dc'); q.addColorStop(.3, 'rgba(255,214,130,.7)'); q.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = q; x.fillRect(0, 0, 32, 32); }
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3)); const dust = new T.Points(dg, new T.PointsMaterial({ map: new T.CanvasTexture(c2), size: .09, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); S.add(dust);

  /* 1: a storm of cocoa beans */
  const bean = new T.SphereGeometry(.2, 18, 12); { const p = bean.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * .92 - Math.exp(-Math.pow(z / .05, 2)) * (x > 0 ? .035 : 0), y * 1.5, z * .8); } bean.computeVertexNormals(); }
  const nb = LITE ? 110 : 240, beans = inst(bean, new T.MeshStandardMaterial({ color: 0xffffff, roughness: .55 }), nb, g[0]), bs = Array.from({ length: nb }, () => [rnd() * 6.28, rnd(), rnd(), rnd() * 6]); { const c = new T.Color(); for (let i = 0; i < nb; i++) beans.setColorAt(i, c.set(0x43240f).lerp(new T.Color(0x7a4623), rnd())); }
  const hero = new T.Mesh(bean, new T.MeshPhysicalMaterial({ color: 0x5e341b, roughness: .62, clearcoat: .22, clearcoatRoughness: .5 })); hero.scale.setScalar(4.6); g[0].add(hero);
  /* 2: rivers of molten chocolate */
  const rib = [[0x3b1a0c, 0], [0x7a4422, 1], [0xf0dcba, 2]].map(([c, k]) => { const n = LITE ? 90 : 150, m = 12, geo = new T.BufferGeometry(), P = new Float32Array(n * m * 3), I = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; I.push(a, b, a + m, b, b + m, a + m); } geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setIndex(I); const me = new T.Mesh(geo, choc(c, { roughness: .12 })); me.frustumCulled = false; g[1].add(me); return { me, P, n, m, k }; });
  const drop = inst(new T.SphereGeometry(.16, 18, 12), choc(0x4a220f, { roughness: .1 }), 26, g[1]);
  const flow = (r, t, grow) => { const { P, n, m, k } = r; for (let i = 0; i < n; i++) { const u = i / (n - 1), x = (u - .5) * 15, a = u * 7 - t * 1.7 + k * 2.1, y = Math.sin(a) * .85 + (k - 1) * .75, z = Math.cos(a * .8) * 1.2, w = (.34 + .16 * Math.sin(u * 19 - t * 3 + k)) * ss(0, .16, grow * 1.2 - u); for (let j = 0; j < m; j++) { const q = j / m * 6.283, o = (i * m + j) * 3; P[o] = x + Math.sin(q) * .05; P[o + 1] = y + Math.cos(q) * w; P[o + 2] = z + Math.sin(q) * w * 1.5; } } r.me.geometry.attributes.position.needsUpdate = true; r.me.geometry.computeVertexNormals(); };
  /* 3: bonbons burst out */
  const dome = (() => { const p = []; p.push(new T.Vector2(0, 0), new T.Vector2(.9, 0), new T.Vector2(.98, .06)); for (let i = 1; i <= 16; i++) { const a = i / 16 * Math.PI / 2; p.push(new T.Vector2(Math.cos(a) + .0001, .1 + Math.sin(a) * .95)); } const q = new T.LatheGeometry(p, 40); q.translate(0, -.5, 0); return q; })();
  const heart = (() => { const s = new T.Shape(); s.moveTo(0, -.95); s.bezierCurveTo(-.35, -.6, -1.05, -.25, -1, .25); s.bezierCurveTo(-.95, .8, -.3, .95, 0, .5); s.bezierCurveTo(.3, .95, .95, .8, 1, .25); s.bezierCurveTo(1.05, -.25, .35, -.6, 0, -.95); const q = new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelThickness: .28, bevelSize: .16, bevelSegments: 8, curveSegments: 20 }); q.center(); return q; })();
  const COL = [0xc2185b, 0xe889a8, 0x1e88a8, 0x2e8b57, 0xd4a53a, 0x6a3fa0, 0x3b2216, 0xf1e9da, 0xe07a2e], nbb = LITE ? 40 : 84;
  const bbS = Array.from({ length: nbb }, (_, i) => { const y = 1 - (i + .5) / nbb * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r, rnd()]; });
  const bbm = choc(0xffffff), mk = grp => { const m = inst(dome, bbm, nbb, grp), c = new T.Color(); for (let i = 0; i < nbb; i++) m.setColorAt(i, c.set(COL[i % 9])); return m; };
  const bb3 = mk(g[2]), hrt = new T.Mesh(heart, choc(0xb3123b)); g[2].add(hrt);
  /* 4: a flower opens */
  const petal = (() => { const q = new T.PlaneGeometry(1, 1, 8, 14); q.translate(0, .5, 0); const p = q.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i) * Math.pow(Math.sin(Math.PI * Math.min(1, y * .84 + .155)), .7) * .72; p.setXYZ(i, x, y, y * y * .34 - x * x * 1.1 + .02); const k = .35 + y * .75; c.push(k, k, k); } q.setAttribute('color', new T.Float32BufferAttribute(c, 3)); q.computeVertexNormals(); return q; })();
  const pm = c => new T.MeshPhysicalMaterial({ color: c, vertexColors: true, side: T.DoubleSide, roughness: .5, sheen: 1, sheenColor: new T.Color(0xffc6d6), sheenRoughness: .4 });
  const rings = [[13, 2.5, 1.38, 0xff4f86], [11, 2.05, 1.05, 0xff7ea6], [9, 1.6, .74, 0xffa9c2], [7, 1.15, .42, 0xffd3a8]].map(([n, l, o, c]) => ({ n, l, o, m: inst(petal, pm(c), n, g[3]) }));
  const st = inst(new T.SphereGeometry(.07, 8, 6), gold, 60, g[3]), fly = inst(petal, pm(0xff9dba), LITE ? 26 : 60, g[3]), fs = Array.from({ length: 60 }, () => [rnd() * 14 - 7, rnd(), rnd() * 8 - 5, rnd() * 6]);
  const E = new T.Euler(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), M4 = new T.Matrix4(), SC = new T.Vector3();
  /* 5: the gift box */
  const box = new T.Group(); g[4].add(box); const wall = choc(0x6b1027, { roughness: .38, clearcoat: .6 }), pl = (w, h, d, x, y, z, m, p) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, y, z); (p || box).add(q); return q; };
  pl(3.6, .12, 3.6, 0, 0, 0, wall); pl(3.6, 1, .1, 0, .5, 1.75, wall); pl(3.6, 1, .1, 0, .5, -1.75, wall); pl(.1, 1, 3.6, 1.75, .5, 0, wall); pl(.1, 1, 3.6, -1.75, .5, 0, wall); pl(3.4, .06, 3.4, 0, .22, 0, gold);
  const lid = new T.Group(); box.add(lid); pl(3.8, .4, 3.8, 0, .2, 0, wall, lid); pl(.4, .42, 3.84, 0, .2, 0, gold, lid); pl(3.84, .42, .4, 0, .2, 0, gold, lid); [-1, 1].forEach(k => { const q = new T.Mesh(new T.TorusGeometry(.5, .11, 12, 36), gold); q.position.set(.44 * k, .72, 0); q.rotation.set(-.3, 0, .6 * k); q.scale.y = .72; lid.add(q); });
  const nine = inst(dome, bbm, 9, box); { const c = new T.Color(); for (let i = 0; i < 9; i++) nine.setColorAt(i, c.set(COL[(i * 4 + 1) % 9])); }
  const glow = new T.PointLight(0xffc870, 0, 8); glow.position.y = 1.2; box.add(glow);
  /* 6: everything orbits the name */
  const bb6 = mk(g[5]), ro = [2.9, 3.35, 3.9].map((r, i) => { const q = new T.Mesh(new T.TorusGeometry(r, .018, 8, 140), gold); q.userData.k = i; g[5].add(q); return q; });

  function size() { const w = cv.clientWidth || 1, h = cv.clientHeight || 1; R.setPixelRatio(PR); R.setSize(w, h, false); cam.aspect = w / h; const f = cam.userData.far = Math.max(1, Math.min(1.75, 1.15 / cam.aspect)); S.fog.near = 9 * f; S.fog.far = 24 * f; cam.updateProjectionMatrix(); }
  size();
  const look = (x, y, z, tx, ty, tz, roll) => { const f = cam.userData.far; cam.position.set(x * f, y * f, z * f); cam.lookAt(tx, ty, tz); cam.rotateZ(roll || 0); };
  const ACT = [
    (p, t, b) => { for (let i = 0; i < nb; i++) { const q = bs[i], a = q[0] + t * (.7 + q[1] * .8), r = 1.6 + q[2] * 4.4, y = ((q[1] * 9 + t * .7) % 9) - 4.5; put(beans, i, Math.cos(a) * r, y, Math.sin(a) * r, q[3] + t * 1.4, a, q[3], .7 + q[2] * .7); } beans.instanceMatrix.needsUpdate = true; hero.rotation.set(t * .5, t * .9, .5); hero.scale.setScalar(4.4 + b * .35); const a = p * 2.4 - .6; look(Math.sin(a) * lerp(9, 4.6, ss(0, .9, p)), lerp(3, .2, p), Math.cos(a) * lerp(9, 4.6, ss(0, .9, p)), 0, 0, 0, .12 - p * .2); },
    (p, t, b) => { rib.forEach(r => flow(r, t, ss(0, .45, p) * 1.05)); for (let i = 0; i < 26; i++) { const u = (i * .137 + t * .16) % 1; put(drop, i, Math.sin(i * 9) * 4.5, 3 - u * u * 7, Math.cos(i * 5) * 2, 0, 0, 0, (.5 + (i % 5) * .25) * ss(.1, .4, p)); } drop.instanceMatrix.needsUpdate = true; look(lerp(-4, 3.4, p), lerp(-.6, 1.6, p), lerp(4.6, 5.8, p) - b * .15, lerp(-1, .6, p), 0, 0, lerp(-.2, .16, p)); },
    (p, t, b) => { const e = back(p * 1.5) * 3.3; for (let i = 0; i < nbb; i++) { const q = bbS[i], a = t * .35, x = q[0] * Math.cos(a) - q[2] * Math.sin(a), z = q[0] * Math.sin(a) + q[2] * Math.cos(a), r = e * (.85 + q[3] * .5) + b * .22; put(bb3, i, x * r, q[1] * r, z * r, t * (1 + q[3]) + i, t + i, 0, .34 * ss(0, .2, p)); } bb3.instanceMatrix.needsUpdate = true; hrt.scale.setScalar(.95 * back(p * 2.6) + b * .13); hrt.rotation.set(0, Math.sin(t * 1.2) * .6, 0); const a = .8 - p * 1.8; look(Math.sin(a) * 8.6, 1.4 - p * 2, Math.cos(a) * 8.6 - ss(.6, 1, p) * 2.6, 0, 0, 0, p * .16 - .08); },
    (p, t, b) => { const o = ss(0, .72, p); rings.forEach((r, k) => { for (let i = 0; i < r.n; i++) { const op = back(clamp(o * 1.5 - k * .12)) * r.o + Math.sin(t * 1.5 + i + k) * .03; Q.setFromAxisAngle(Y, i / r.n * 6.283 + k * .37 + t * .12); Q2.setFromEuler(E.set(op, 0, 0)); Q.multiply(Q2); const s = r.l * (.35 + .65 * clamp(o * 1.5 - k * .1)); SC.set(s, s, s); M4.compose(V.set(0, 0, 0), Q, SC); r.m.setMatrixAt(i, M4); } r.m.instanceMatrix.needsUpdate = true; });
      for (let i = 0; i < 60; i++) { const a = i * 2.4, r = Math.sqrt(i / 60) * .46; put(st, i, Math.cos(a) * r, .34 + (.5 - r) * .5, Math.sin(a) * r, 0, 0, 0, ss(.35, .7, p) * (1 + b * .4)); } st.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < fly.count; i++) { const q = fs[i]; put(fly, i, q[0] + Math.sin(t + q[3]) * .5, 4.5 - ((q[1] * 9 + t * 1.1) % 9), q[2], t * 1.3 + q[3], t + q[3], q[3], .38); } fly.instanceMatrix.needsUpdate = true;
      const a = p * 1.7; look(Math.sin(a) * 5.4, lerp(6.4, 3.3, ss(0, 1, p)), Math.cos(a) * 5.4, 0, .5, 0, .1 - p * .16); },
    (p, t, b) => { const o = ss(.12, .5, p); lid.position.set(o * 2.6, 1 + o * 2.3, -o * 1.4); lid.rotation.set(-o * .5, o * .7, -o * 1.1); glow.intensity = o * 34 * (.8 + b * .35); for (let i = 0; i < 9; i++) { const u = back(clamp((p - .3 - i * .025) * 4)), hop = Math.sin(clamp((p - .3 - i * .03) * 2.2) * Math.PI) * 1.5; put(nine, i, (i % 3 - 1) * 1.08, .5 + hop, (Math.floor(i / 3) - 1) * 1.08, hop * 2, hop * 3, 0, .46 * u + .0001); } nine.instanceMatrix.needsUpdate = true; box.position.y = -.9; box.rotation.y = .6 + t * .22; look(lerp(-1.5, 1.2, p), lerp(3.2, 4.8, p), lerp(8.4, 6.4, ss(0, 1, p)), 0, .1, 0, .06 - p * .1); },
    (p, t, b) => { for (let i = 0; i < nbb; i++) { const q = bbS[i], k = i % 3, a = i / nbb * 6.283 * 3 + t * (.5 - k * .12) * (k % 2 ? -1 : 1), r = 3.6 + k * .9 + b * .1; put(bb6, i, Math.cos(a) * r, Math.sin(a * 2 + i) * .3 + Math.sin(a) * (k - 1) * 1.5, Math.sin(a) * r, t + i, t * .7 + i, 0, .3 * back(p * 3 - q[3])); } bb6.instanceMatrix.needsUpdate = true; ro.forEach(q => { const k = q.userData.k; q.rotation.set(1.57 + Math.sin(t * .5 + k) * .35, Math.cos(t * .4 + k * 2) * .35, 0); q.scale.setScalar(back(p * 3 - k * .2) + b * .02); }); const a = Math.sin(p * 3) * .35; look(Math.sin(a) * 9, 1.8 - p * 1.4, Math.cos(a) * 9 - p * .8, 0, 0, 0, Math.sin(p * 3) * .05); }
  ];
  // compile every shot once, so the first cut to it does not stutter
  g.forEach((x, i) => { g.forEach((y, j) => (y.visible = i === j)); ACT[i](.5, 1, 0); R.compile(S, cam); });
  return {
    size, R,
    draw(i, p, t, dt, beat) {
      g.forEach((x, j) => (x.visible = j === i)); ACT[i](p, t, beat);
      const cut = 1 - ss(0, .09, p), end = ss(.93, 1, p); cam.fov = 42 + cut * 26 + end * 16 - beat * .7; cam.updateProjectionMatrix();   // whip in, whip out, breathe with the beat
      R.toneMappingExposure = 1.15 + beat * .06; dust.rotation.y = t * .05; dust.rotation.x = Math.sin(t * .1) * .1;
      R.render(S, cam);
      if (dt > .024) slow++; else if (slow > 0) slow--; if (slow > 36 && PR > .7) { PR = Math.max(.7, PR - .2); slow = 0; size(); }
    }
  };
}

/* ================= 8D music: a small waltzing music box around your head ================= */
function music() {
  let ac = null, bus = null, pan = null, dry = null, t0 = 0, next = 0, timer = 0; const me = { on: false };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const CH = [[57, 60, 64, 69], [53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67], [57, 60, 64, 72], [53, 57, 60, 69], [50, 53, 57, 62], [52, 56, 59, 64]];   // one bar each: Am F C G Am F Dm E
  const AR = [0, 2, 1, 3, 2, 1, 3, 2], ME = [76, null, 72, null, 74, 76, null, 69, 72, null, null, 69, 67, null, 65, null, 67, null, 72, null, 76, null, 74, 72, 71, null, null, 74, 71, null, 67, null];   // melody, 1/8 notes
  function tone(f, at, len, vol, type, out) { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.value = f; a.gain.setValueAtTime(.0001, at); a.gain.exponentialRampToValueAtTime(vol, at + .008); a.gain.exponentialRampToValueAtTime(.0001, at + len); o.connect(a); a.connect(out); o.start(at); o.stop(at + len + .02); }
  function build() {
    ac = new (W.AudioContext || W.webkitAudioContext)(); const cp = ac.createDynamicsCompressor(); cp.connect(ac.destination);
    bus = ac.createGain(); bus.gain.value = .0001; bus.connect(cp); dry = ac.createGain(); dry.gain.value = .8; dry.connect(bus);
    pan = ac.createPanner(); pan.panningModel = 'HRTF'; pan.distanceModel = 'linear'; pan.rolloffFactor = 0; pan.connect(bus);
    const n = ac.sampleRate * 2.4, ir = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
    const cv = ac.createConvolver(), wet = ac.createGain(); cv.buffer = ir; wet.gain.value = .32; pan.connect(cv); cv.connect(wet); wet.connect(bus);
  }
  function place(at) { const a = (at - t0) * 6.283 / (16 * BEAT), x = Math.sin(a) * 2.2, z = -Math.cos(a) * 2.2, y = Math.sin(a * 2) * .5; if (pan.positionX) { pan.positionX.linearRampToValueAtTime(x, at); pan.positionY.linearRampToValueAtTime(y, at); pan.positionZ.linearRampToValueAtTime(z, at); } else pan.setPosition(x, y, z); }
  function step(n, at) {
    const e = n % 64, bar = Math.floor(e / 8), k = e % 8, c = CH[bar];
    place(at + BEAT / 2);
    tone(hz(c[AR[k]] + 12), at, .9, .13, 'sine', pan); tone(hz(c[AR[k]] + 24), at, .35, .03, 'triangle', pan);
    const m = ME[e % 32]; if (m && Math.floor(n / 64) % 2 + (e > 15 ? 1 : 0)) { tone(hz(m), at, 1.5, .15, 'triangle', pan); tone(hz(m + 12), at, .8, .045, 'sine', pan); }
    if (k === 0 || k === 5) tone(hz(c[0] - 24), at, .8, .3, 'sine', dry);
    if (k % 4 === 0) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.setValueAtTime(120, at); o.frequency.exponentialRampToValueAtTime(42, at + .12); a.gain.setValueAtTime(.34, at); a.gain.exponentialRampToValueAtTime(.0001, at + .24); o.connect(a); a.connect(dry); o.start(at); o.stop(at + .26); }
    if (k === 0) [0, 1, 2].forEach(i => tone(hz(c[i]), at, BEAT * 4.4, .035, 'triangle', dry));
  }
  function sched() { while (next * BEAT / 2 + t0 < ac.currentTime + .3) { const at = next * BEAT / 2 + t0; if (at > ac.currentTime - .02) step(next, Math.max(at, ac.currentTime + .005)); next++; } }
  me.time = () => Math.max(0, ac.currentTime - t0);
  me.start = pos => { try { if (!ac) build(); } catch (e) { return; } ac.resume(); me.on = true; t0 = ac.currentTime - pos; next = Math.ceil(pos / (BEAT / 2)); bus.gain.cancelScheduledValues(0); bus.gain.setValueAtTime(.0001, ac.currentTime); bus.gain.exponentialRampToValueAtTime(.85, ac.currentTime + .6); sched(); timer = setInterval(sched, 90); };
  me.stop = () => { me.on = false; clearInterval(timer); if (!ac) return; bus.gain.cancelScheduledValues(0); bus.gain.setTargetAtTime(.0001, ac.currentTime, .08); setTimeout(() => { if (!me.on) ac.suspend(); }, 500); };
  return me;
}
