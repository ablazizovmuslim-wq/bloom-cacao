/* Bloom & Cacao — live 3D (three.js).
   ONE WebGL renderer draws every 3D piece on a single fixed transparent layer, each into the
   screen rectangle of its placeholder element (scissor). No per-piece contexts, no pixel read-backs,
   so it stays smooth. Placeholders: [data-b3d="type"] for big scenes, canvas[data-b3i="key"] for icons.
   Everything falls back to the existing SVG/CSS pictures when WebGL is missing or animations are off. */
const W = window, D = document;
let pref = 'auto'; try { pref = localStorage.getItem('mavi_anim') || 'auto'; } catch (e) {}
const LITE = pref === 'lite' || (pref !== 'full' && (matchMedia('(max-width: 820px), (pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4));

function glOK() {
  try { const c = D.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}

let T = null, loading = null, R = null, ENV = null, layer = null, PR = 1;
const views = new Map();      // mount type -> View
const icons = new Set();      // placeholder canvases with data-b3i

if (pref !== 'off' && glOK()) start();

function start() {
  const near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { near.disconnect(); ensure(); } }, { rootMargin: '900px 0px' });
  const scan = () => {
    if (!T) { D.querySelectorAll('[data-b3d],canvas[data-b3i]').forEach(el => near.observe(el)); return; }
    D.querySelectorAll('[data-b3d]').forEach(mountView);
    D.querySelectorAll('canvas[data-b3i]').forEach(el => icons.add(el));
    icons.forEach(el => { if (!el.isConnected) icons.delete(el); });
  };
  let q = 0;
  new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; scan(); }); }).observe(D.body, { childList: true, subtree: true });
  scan();
  W.B3D = { rescan: scan, views };
  function ensure() {
    if (loading) return loading;
    loading = import('./vendor/three-0.170.0.module.min.js').then(m => (W.INTRO ? W.INTRO.done : Promise.resolve()).then(() => m)).then(m => {      // no shader work while the welcome clip plays
      T = m;
      try { initLayer(); } catch (e) { console.warn('3D off', e); return; }
      D.documentElement.classList.add('b3d'); scan(); requestAnimationFrame(frame);
    }).catch(e => { console.warn('3D off', e); });
    return loading;
  }
}
function initLayer() {
  layer = D.createElement('canvas'); layer.id = 'b3dLayer'; layer.setAttribute('aria-hidden', 'true'); D.body.appendChild(layer);
  R = new T.WebGLRenderer({ canvas: layer, antialias: true, alpha: true, stencil: true, powerPreference: 'high-performance' });
  PR = Math.min(W.devicePixelRatio || 1, LITE ? 1.25 : 1.5); R.setPixelRatio(PR);
  R.setSize(D.documentElement.clientWidth, innerHeight, false);
  R.autoClear = false; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  R.outputColorSpace = T.SRGBColorSpace; R.localClippingEnabled = true; R.setClearColor(0x000000, 0);
  layer.addEventListener('webglcontextlost', e => { e.preventDefault(); D.documentElement.classList.remove('b3d'); D.querySelectorAll('.has3d').forEach(x => x.classList.remove('has3d')); });
  ENV = makeEnv(R);
}
function mountView(el) {
  const type = el.dataset.b3d, K = KINDS[type]; if (!K) return;
  let v = views.get(type);
  try {
    if (!v) { v = new K(); views.set(type, v); }
    if (v.mount !== el) v.attach(el); else if (v.sync) v.sync(el);
  } catch (e) { console.warn('3D view failed', type, e); el.classList.remove('has3d'); views.delete(type); }
}

/* ---------------- shared helpers ---------------- */
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const easeOutBack = t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// warm "chocolate studio" environment for glossy reflections
function makeEnv(r) {
  const s = new T.Scene();
  const g = new T.SphereGeometry(10, 32, 16);
  const cols = new Float32Array(g.attributes.position.count * 3), c = new T.Color();
  for (let i = 0; i < g.attributes.position.count; i++) {
    const y = g.attributes.position.getY(i) / 10;
    c.set(y > 0 ? 0x5a3626 : 0x1a0d08).lerp(new T.Color(y > 0.5 ? 0x9a7048 : 0x2a160c), Math.abs(y)); c.toArray(cols, i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(cols, 3));
  s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  const panel = (col, x, y, z, w, h, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(0xfff3dc, -5, 6, 5, 6, 3, 3.2);     // key softbox
  panel(0xffd9a0, 6, 2, 3, 3, 6, 2.0);      // warm rim
  panel(0xffffff, 0, 4, -7, 8, 2, 1.4);     // back strip
  panel(0xe6c277, -6, -1, -3, 3, 3, 1.2);   // gold bounce
  const pm = new T.PMREMGenerator(r), tex = pm.fromScene(s, 0.035).texture; pm.dispose();
  return tex;
}
function lights(scene) {
  scene.add(new T.HemisphereLight(0xfff1dd, 0x2a160c, 0.9));
  const d = new T.DirectionalLight(0xfff0d8, 1.6); d.position.set(-3, 5, 4); scene.add(d);
  const r = new T.DirectionalLight(0xffc98a, 0.9); r.position.set(4, 2, -3); scene.add(r);
}
function choc(color, o = {}) {
  return new T.MeshPhysicalMaterial(Object.assign({ color, roughness: 0.32, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.1 }, o));
}
function shadowTex() {
  const c = D.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); return t;
}
function blob(size, op = 1) {
  const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false, opacity: op }));
  m.rotation.x = -Math.PI / 2; return m;
}
function sparkTex() {
  const c = D.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,248,220,1)'); gr.addColorStop(.25, 'rgba(255,220,140,.8)'); gr.addColorStop(1, 'rgba(255,200,100,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c);
}
function sparkles(n, radius, color = 0xffe2a0, size = 0.08) {
  const g = new T.BufferGeometry(), p = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, r = radius * (0.5 + rnd() * 0.6); p[i * 3] = Math.cos(a) * r; p[i * 3 + 1] = (rnd() - 0.3) * radius; p[i * 3 + 2] = Math.sin(a) * r; seed[i] = rnd(); }
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  const pts = new T.Points(g, new T.PointsMaterial({ map: sparkTex(), color, size, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
  pts.userData = { base: p.slice(), seed, radius };
  pts.tick = t => {
    const a = g.attributes.position.array, b = pts.userData.base;
    for (let i = 0; i < n; i++) { const s = seed[i], ang = t * (0.25 + s * 0.4) + s * 20; const x = b[i * 3], z = b[i * 3 + 2], r = Math.hypot(x, z), a0 = Math.atan2(z, x) + ang * 0.5;
      a[i * 3] = Math.cos(a0) * r; a[i * 3 + 2] = Math.sin(a0) * r; a[i * 3 + 1] = b[i * 3 + 1] + Math.sin(t * 1.5 + s * 9) * 0.08; }
    g.attributes.position.needsUpdate = true;
    pts.material.opacity = 0.65 + Math.sin(t * 3) * 0.25;
  };
  return pts;
}
// merge duplicate vertices so extruded/lathe shapes shade smoothly; adds spherical UVs
function smooth(geo, keepUV) {
  geo = geo.index ? geo.toNonIndexed() : geo;
  const pos = geo.attributes.position, map = new Map(), idx = [], P = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), k = Math.round(x * 1e4) + '_' + Math.round(y * 1e4) + '_' + Math.round(z * 1e4);
    let j = map.get(k); if (j === undefined) { j = P.length / 3; map.set(k, j); P.push(x, y, z); } idx.push(j);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(idx);
  g.computeBoundingBox(); const bb = g.boundingBox, uv = [];
  for (let i = 0; i < P.length; i += 3) uv.push(Math.atan2(P[i + 2], P[i]) / (Math.PI * 2) + 0.5, (P[i + 1] - bb.min.y) / (bb.max.y - bb.min.y || 1));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

/* ---------------- bon-bon shapes ---------------- */
function shape2D(id) {
  const s = new T.Shape();
  if (id === 'heart') {
    s.moveTo(0, -0.95); s.bezierCurveTo(-0.35, -0.6, -1.05, -0.25, -1.0, 0.25); s.bezierCurveTo(-0.95, 0.8, -0.3, 0.95, 0, 0.5);
    s.bezierCurveTo(0.3, 0.95, 0.95, 0.8, 1.0, 0.25); s.bezierCurveTo(1.05, -0.25, 0.35, -0.6, 0, -0.95);
  } else if (id === 'square') {
    const r = 0.22, a = 0.82; s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.quadraticCurveTo(a, -a, a, -a + r); s.lineTo(a, a - r); s.quadraticCurveTo(a, a, a - r, a);
    s.lineTo(-a + r, a); s.quadraticCurveTo(-a, a, -a, a - r); s.lineTo(-a, -a + r); s.quadraticCurveTo(-a, -a, -a + r, -a);
  } else if (id === 'flower') {
    const n = 6; for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, r = 0.72 + 0.24 * Math.cos(n * a); const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? s.lineTo(x, y) : s.moveTo(x, y); }
  } else { // star
    for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.48 : 1.0; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? s.lineTo(x, y) : s.moveTo(x, y); }
  }
  return s;
}
const SHAPES = {};
// "puffy" solid over any star-shaped outline: R(θ) from the 2D shape, a superellipse profile from base to top
function puffy(Rf, H, n, N = 128, M = 30) {
  const prof = [];   // [s (0..1 of R), y]
  prof.push([0, 0]); for (let i = 1; i <= 5; i++) { const a = i / 5 * Math.PI / 2; prof.push([0.9 + 0.1 * Math.sin(a), 0.07 * (1 - Math.cos(a))]); }
  for (let i = 1; i <= M; i++) { const a = i / M * Math.PI / 2, c = Math.cos(a), sn = Math.sin(a); prof.push([Math.pow(c, 2 / n), 0.07 + (H - 0.07) * Math.pow(sn, 2 / n)]); }
  const P = [], U = [], I = [], rows = prof.length;
  for (let j = 0; j < rows; j++) for (let k = 0; k < N; k++) { const th = k / N * Math.PI * 2, R = Rf(th) * prof[j][0]; P.push(Math.cos(th) * R, prof[j][1], Math.sin(th) * R); U.push(k / N, prof[j][1] / H); }
  for (let j = 0; j < rows - 1; j++) for (let k = 0; k < N; k++) { const a = j * N + k, b = j * N + (k + 1) % N, c = a + N, d = b + N; I.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  // the first ring (s=0) and last ring (top, s=0) collapse to points; that's fine for shading
  return g;
}
function outlineR(shape) {
  const pts = shape.getSpacedPoints(480);
  return th => {
    const dx = Math.cos(th), dy = -Math.sin(th); let best = 1e9;   // z maps to -y of the 2D shape
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], ex = q.x - p.x, ey = q.y - p.y, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
      const t = (p.x * ey - p.y * ex) / den, u = (p.x * dy - p.y * dx) / den; if (t > 0 && u >= 0 && u <= 1 && t < best) best = t;
    }
    return best < 1e8 ? best : 0.5;
  };
}
function bonbonGeo(id) {
  if (SHAPES[id]) return SHAPES[id];
  let g;
  if (id === 'sphere') { g = new T.SphereGeometry(0.85, 48, 32); g.translate(0, 0.85, 0); }
  else if (id === 'dome') g = puffy(() => 0.98, 1.08, 2);
  else if (id === 'gem') {
    const pts = [new T.Vector2(0, 0), new T.Vector2(0.55, 0.02), new T.Vector2(0.95, 0.42), new T.Vector2(1.0, 0.52), new T.Vector2(0.62, 0.95), new T.Vector2(0, 0.95)];
    g = new T.LatheGeometry(pts, 10); g = g.toNonIndexed(); g.computeVertexNormals();
    g.computeBoundingBox(); const bb = g.boundingBox, P = g.attributes.position.array, uv = [];
    for (let i = 0; i < P.length; i += 3) uv.push(Math.atan2(P[i + 2], P[i]) / (Math.PI * 2) + 0.5, (P[i + 1] - bb.min.y) / (bb.max.y - bb.min.y));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.userData.flat = true;
  } else {
    const o = { heart: [0.82, 2.6, 1.05], square: [0.72, 5, 1.0], flower: [0.78, 2.6, 1.08], star: [0.62, 2.2, 1.05] }[id] || [0.8, 2.6, 1];
    const R = outlineR(shape2D(id)); g = puffy(th => R(th) * o[2], o[0], o[1]);
  }
  g.computeBoundingBox(); SHAPES[id] = g; return g;
}
// finish textures (splash / marble / ombre) painted on a canvas
const TEX = {};
function finishTex(finish, color, shell) {
  const key = finish + color + shell; if (TEX[key]) return TEX[key];
  const c = D.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = color; g.fillRect(0, 0, 512, 256);
  if (finish === 'splash') {
    for (let i = 0; i < 260; i++) { g.fillStyle = ['#f6e3a8', '#e6c277', '#ffffff', shell][i % 4]; g.globalAlpha = 0.55 + rnd() * 0.45; g.beginPath(); g.arc(rnd() * 512, rnd() * 256, 1 + rnd() * rnd() * 9, 0, 7); g.fill(); }
  } else if (finish === 'marble') {
    g.globalAlpha = 0.5; g.lineCap = 'round';
    for (let k = 0; k < 14; k++) { g.strokeStyle = k % 2 ? '#fff6e6' : shell; g.lineWidth = 2 + rnd() * 7; g.beginPath(); let x = rnd() * 512, y = rnd() * 256; g.moveTo(x, y);
      for (let j = 0; j < 8; j++) { x += 30 + rnd() * 60; y += (rnd() - 0.5) * 90; g.quadraticCurveTo(x - 20, y + (rnd() - 0.5) * 80, x, y); } g.stroke(); }
  } else if (finish === 'ombre') {
    const gr = g.createLinearGradient(0, 256, 0, 0); gr.addColorStop(0, shell); gr.addColorStop(0.55, color); gr.addColorStop(1, '#ffffff'); g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 4; TEX[key] = t; return t;
}
function bonbonMat(cfg) {
  const s = SET();
  const shell = (find(s.shells, cfg.shell) || { color: '#3b2216' }).color;
  const col = (find(s.colors, cfg.color) || {}).color || shell;
  const f = cfg.finish || 'gloss';
  const o = { color: f === 'gloss' || f === 'metal' ? col : '#ffffff' };
  if (f === 'metal') Object.assign(o, { metalness: 0.85, roughness: 0.26, clearcoat: 0.6 });
  if (f === 'splash' || f === 'marble' || f === 'ombre') o.map = finishTex(f, col, shell);
  const m = choc(o.color, o); if (o.map) m.map = o.map;
  m.flatShading = !!bonbonGeo(cfg.shape || 'dome').userData.flat;
  return m;
}
function SET() { const M = W.MAVI; const s = M && M.set && M.set(); return (s && s.bonbon) || { shells: [], colors: [], l1: [], l2: [], dust: [] }; }
function find(list, id) { return (list || []).find(x => x.id === id); }

// dust / sprinkles on top of a bon-bon
function dustFor(geo, color, n = 70) {
  if (!color || color === 'transparent') return null;
  const pos = geo.attributes.position, nor = geo.attributes.normal, h = geo.boundingBox.max.y;
  const m = new T.InstancedMesh(new T.IcosahedronGeometry(0.035, 0), new T.MeshStandardMaterial({ color, roughness: 0.35, metalness: /e6c277/i.test(color) ? 0.9 : 0.1 }), n);
  const dm = new T.Object3D(); let k = 0, guard = 0;
  while (k < n && guard++ < 20000) {
    const i = Math.floor(rnd() * pos.count); if (pos.getY(i) < h * 0.62 || nor.getY(i) < 0.35) continue;
    dm.position.set(pos.getX(i), pos.getY(i), pos.getZ(i)).addScaledVector(new T.Vector3(nor.getX(i), nor.getY(i), nor.getZ(i)), 0.012);
    dm.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); const sc = 0.5 + rnd() * 1.1; dm.scale.set(sc, sc * 0.5, sc); dm.updateMatrix(); m.setMatrixAt(k++, dm.matrix);
  }
  m.count = k; m.userData.drop = 0; return m;
}
function wholeBonbon(cfg) {
  const g = new T.Group(), geo = bonbonGeo(cfg.shape || 'dome');
  const body = new T.Mesh(geo, bonbonMat(cfg)); g.add(body);
  const dc = (find(SET().dust, cfg.dust) || {}).color; const d = dustFor(geo, dc, 40); if (d) g.add(d);
  return g;
}

/* ---------------- base view: a scene drawn into its placeholder's rectangle ---------------- */
class View {
  constructor() { this.scene = new T.Scene(); this.scene.environment = ENV; lights(this.scene); this.camera = new T.PerspectiveCamera(35, 1, 0.05, 60); this.t = 0; this.mx = 0; this.my = 0; this.build(); }
  attach(el) {
    this.mount = el; el.classList.add('has3d');
    el.addEventListener('pointermove', e => { const b = el.getBoundingClientRect(); this.mx = (e.clientX - b.left) / b.width - 0.5; this.my = (e.clientY - b.top) / b.height - 0.5; });
    el.addEventListener('pointerleave', () => { this.mx = this.my = 0; });
    if (this.onAttach) this.onAttach(el);
    if (this.sync) this.sync(el);
  }
}
/* ---------------- AI orb: gift box opens, glowing bon-bon floats out ---------------- */
class Orb extends View {
  build() {
    const s = this.scene; this.camera.position.set(0, 1.9, 7.6); this.camera.lookAt(0, 1.05, 0); this.camera.fov = 30; this.camera.updateProjectionMatrix();
    const box = new T.Group(); s.add(box); this.box = box;
    const rb = (w, h, d, r) => { const sh = new T.Shape(), x = w / 2, z = d / 2; sh.moveTo(-x + r, -z); sh.lineTo(x - r, -z); sh.quadraticCurveTo(x, -z, x, -z + r); sh.lineTo(x, z - r); sh.quadraticCurveTo(x, z, x - r, z); sh.lineTo(-x + r, z); sh.quadraticCurveTo(-x, z, -x, z - r); sh.lineTo(-x, -z + r); sh.quadraticCurveTo(-x, -z, -x + r, -z);
      const g = new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3, curveSegments: 6 }); g.rotateX(-Math.PI / 2); return g; };
    const ruby = choc(0x6b1027, { roughness: 0.4, clearcoat: 0.7, sheen: 1, sheenColor: new T.Color(0xc2185b), sheenRoughness: 0.5 });
    const gold = new T.MeshPhysicalMaterial({ color: 0xe6c277, metalness: 1, roughness: 0.22, clearcoat: 1 });
    const base = new T.Mesh(rb(1.6, 1.0, 1.6, 0.12), ruby); box.add(base);
    const rv = new T.Mesh(new T.BoxGeometry(0.22, 1.02, 1.66), gold); rv.position.y = 0.5; box.add(rv);
    const rh = new T.Mesh(new T.BoxGeometry(1.66, 1.02, 0.22), gold); rh.position.y = 0.5; box.add(rh);
    const lid = new T.Group(); box.add(lid); this.lid = lid;
    const lm = new T.Mesh(rb(1.78, 0.32, 1.78, 0.14), ruby); lid.add(lm);
    const l1 = new T.Mesh(new T.BoxGeometry(0.22, 0.34, 1.84), gold); l1.position.y = 0.16; lid.add(l1);
    const l2 = new T.Mesh(new T.BoxGeometry(1.84, 0.34, 0.22), gold); l2.position.y = 0.16; lid.add(l2);
    const loop = new T.TorusGeometry(0.26, 0.07, 12, 32);
    [-1, 1].forEach(k => { const b = new T.Mesh(loop, gold); b.position.set(0.24 * k, 0.48, 0); b.rotation.set(-0.4, 0, 0.5 * k); b.scale.set(1, 0.7, 1); lid.add(b); });
    const knot = new T.Mesh(new T.SphereGeometry(0.11, 16, 12), gold); knot.position.y = 0.42; lid.add(knot);
    lid.position.y = 1.0;
    const glow = new T.Group(); s.add(glow); this.glow = glow;
    const bb = new T.Mesh(bonbonGeo('heart'), choc(0xd4a53a, { metalness: 0.75, roughness: 0.2, emissive: new T.Color(0x6a4a10), emissiveIntensity: 0.5 }));
    bb.scale.setScalar(0.42); bb.position.y = -0.15; glow.add(bb); this.bb = bb;
    const halo = new T.Sprite(new T.SpriteMaterial({ map: sparkTex(), color: 0xffd98a, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
    halo.scale.setScalar(2.4); glow.add(halo); this.halo = halo;
    this.sp = sparkles(60, 1.6, 0xffe2a0, 0.12); this.sp.position.y = 1.2; s.add(this.sp);
    const ringM = new T.MeshBasicMaterial({ color: 0xe6c277, transparent: true, opacity: 0.55 });
    this.rings = [1.55, 1.9].map((r, i) => { const m = new T.Mesh(new T.TorusGeometry(r, 0.012, 6, 120), ringM); m.rotation.x = Math.PI / 2 + (i ? 0.35 : -0.25); m.position.y = 0.8; s.add(m); return m; });
    const sh = blob(3.2, 0.8); sh.position.y = -0.02; s.add(sh);
  }
  update(t) {
    const open = (Math.sin(t * 0.9) * 0.5 + 0.5);            // breathing open / close
    const o = ss(0.15, 1, open);
    this.lid.position.y = 1.0 + o * 0.9; this.lid.rotation.z = -o * 0.35; this.lid.position.x = o * 0.35;
    this.glow.position.y = 0.55 + o * 1.25; this.bb.rotation.y = t * 1.6; this.bb.rotation.z = Math.sin(t * 2) * 0.15;
    this.halo.material.opacity = 0.25 + o * 0.6; this.halo.scale.setScalar(1.6 + o * 1.2);
    this.box.rotation.y = Math.sin(t * 0.5) * 0.5 + 0.6 + this.mx * 0.8;
    this.rings[0].rotation.z = t * 0.4; this.rings[1].rotation.z = -t * 0.3;
    this.sp.tick(t);
  }
}

/* ---------------- story: cacao pod → powder → melted chocolate → bon-bon + live pistachios → box ---------------- */
class Story extends View {
  build() {
    const s = this.scene; this.p = 0; this.camera.position.set(0, 1.6, 7.4); this.camera.lookAt(0, 0.2, 0);
    this.root = new T.Group(); s.add(this.root);
    this.buildPod(); this.buildBowl(); this.buildMould(); this.buildBox();
    this.sh = blob(4.4, 0.7); this.sh.position.y = -1.46; s.add(this.sh);
    this.sp = sparkles(50, 2.4, 0xffe2a0, 0.09); s.add(this.sp);
  }
  buildPod() {
    const g = new T.Group(); this.root.add(g); this.pod = g;
    const prof = []; for (let i = 0; i <= 40; i++) { const t = i / 40, y = -1.25 + t * 2.5; const r = 0.82 * Math.pow(Math.sin(Math.PI * t), 0.75) * (1 - 0.18 * t); prof.push(new T.Vector2(Math.max(0.001, r), y)); }
    const ridge = geo => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.07 * Math.pow(Math.abs(Math.cos(5 * a)), 3) + 0.02 * Math.sin(37 * a + p.getY(i) * 9); p.setX(i, x * k); p.setZ(i, z * k); } geo.computeVertexNormals(); return geo; };
    const outer = new T.MeshPhysicalMaterial({ color: 0xb0561f, roughness: 0.55, clearcoat: 0.4, sheen: 0.6, sheenColor: new T.Color(0xf0a050) });
    const inner = new T.MeshStandardMaterial({ color: 0xf3e4c8, roughness: 0.8, side: T.BackSide });
    this.halves = [0, 1].map(k => {
      const h = new T.Group(); g.add(h);
      const geo = ridge(new T.LatheGeometry(prof, 36, k * Math.PI, Math.PI));
      h.add(new T.Mesh(geo, outer)); h.add(new T.Mesh(geo, inner)); return h;
    });
    // beans (white pulp → roasted brown)
    this.beans = []; const bg = new T.SphereGeometry(0.17, 20, 14); bg.scale(1, 1.35, 0.8);
    for (let i = 0; i < 12; i++) {
      const m = new T.Mesh(bg, new T.MeshPhysicalMaterial({ color: 0xf4ead6, roughness: 0.45, clearcoat: 0.5 }));
      const col = i % 3 - 1, row = Math.floor(i / 3); m.userData.home = new T.Vector3(col * 0.26, -0.75 + row * 0.5, (i % 2) * 0.05);
      const a = i / 12 * Math.PI * 2; m.userData.fly = new T.Vector3(Math.cos(a) * 1.75, -0.2 + Math.sin(a * 2) * 0.6, Math.sin(a) * 0.8 + 0.4);
      g.add(m); this.beans.push(m);
    }
    // cocoa powder
    const n = 900, pg = new T.BufferGeometry(), arr = new Float32Array(n * 3); this.pw = { n, start: [], end: [], d: [] };
    for (let i = 0; i < n; i++) { this.pw.start.push(i % 12, (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3); const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 1.2; this.pw.end.push(Math.cos(a) * r, -0.25, Math.sin(a) * r * 0.6); this.pw.d.push(rnd()); }
    pg.setAttribute('position', new T.BufferAttribute(arr, 3));
    const pt = D.createElement('canvas'); pt.width = pt.height = 32; const c2 = pt.getContext('2d'); const gr = c2.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(120,64,34,1)'); gr.addColorStop(1, 'rgba(90,45,20,0)'); c2.fillStyle = gr; c2.fillRect(0, 0, 32, 32);
    this.powder = new T.Points(pg, new T.PointsMaterial({ map: new T.CanvasTexture(pt), size: 0.09, transparent: true, depthWrite: false, color: 0xb07040 })); this.root.add(this.powder);
  }
  buildBowl() {
    const g = new T.Group(); this.root.add(g); this.bowl = g; g.position.y = -0.5;
    const prof = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI / 2; prof.push(new T.Vector2(0.3 + Math.sin(a) * 1.25, -Math.cos(a) * 0.95)); }
    prof.unshift(new T.Vector2(0, -0.95)); prof.push(new T.Vector2(1.6, 0.02));
    const bowl = new T.Mesh(new T.LatheGeometry(prof, 64), new T.MeshPhysicalMaterial({ color: 0xf2e8d8, roughness: 0.25, clearcoat: 1, side: T.DoubleSide })); g.add(bowl);
    const rim = new T.Mesh(new T.TorusGeometry(1.58, 0.035, 10, 96), new T.MeshPhysicalMaterial({ color: 0xe6c277, metalness: 1, roughness: 0.25 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.02; g.add(rim);
    // chocolate surface: polar grid displaced each frame (swirl)
    const R = 24, S = 72, P = [], I = [];
    for (let r = 0; r <= R; r++) for (let k = 0; k < S; k++) { const rr = r / R, a = k / S * Math.PI * 2; P.push(Math.cos(a) * rr, 0, Math.sin(a) * rr); }
    for (let r = 0; r < R; r++) for (let k = 0; k < S; k++) { const a = r * S + k, b = r * S + (k + 1) % S, c = a + S, d = b + S; I.push(a, b, c, b, d, c); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); sg.setIndex(I); sg.computeVertexNormals();
    this.surf = new T.Mesh(sg, choc(0x4a2412, { roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.03 })); g.add(this.surf); this.surfR = { R, S };
    // spatula
    const sp = new T.Group(); g.add(sp); this.spat = sp;
    const wood = new T.MeshStandardMaterial({ color: 0xc9a06a, roughness: 0.6 });
    const stick = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 2.4, 12), wood); stick.position.y = 1.0; sp.add(stick);
    const head = new T.Mesh(new T.SphereGeometry(0.22, 16, 10), wood); head.scale.set(1, 0.35, 0.7); head.position.y = -0.15; sp.add(head);
    sp.rotation.z = 0.5;
    // melting chunks
    this.chunks = []; const cg = new T.BoxGeometry(0.32, 0.12, 0.26);
    for (let i = 0; i < 7; i++) { const m = new T.Mesh(cg, choc(0x5b2f18, { roughness: 0.4 })); const a = i / 7 * 6.28; m.userData.a = a; m.userData.r = 0.4 + rnd() * 0.7; m.rotation.set(rnd(), rnd() * 6, rnd() * 0.5); g.add(m); this.chunks.push(m); }
  }
  buildMould() {
    const g = new T.Group(); this.root.add(g); this.mould = g; g.position.y = -0.45;
    // coloured bon-bon shell (hemisphere cup) and the pistachio cream rising in it
    const shell = new T.Mesh(new T.SphereGeometry(1.0, 48, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), choc(0x1e88a8, { side: T.DoubleSide, roughness: 0.18 })); g.add(shell);
    const lip = new T.Mesh(new T.TorusGeometry(1.0, 0.06, 12, 80), choc(0x2a160c)); lip.rotation.x = Math.PI / 2; g.add(lip);
    this.cream = new T.Mesh(new T.CircleGeometry(1, 64), choc(0x9fbf55, { roughness: 0.35, clearcoat: 0.6 })); this.cream.rotation.x = -Math.PI / 2; g.add(this.cream);
    // piping bag
    const bag = new T.Mesh(new T.ConeGeometry(0.38, 1.1, 32, 1, true), new T.MeshPhysicalMaterial({ color: 0xf4ead2, roughness: 0.3, transmission: 0, opacity: 0.92, transparent: true, side: T.DoubleSide }));
    bag.rotation.x = Math.PI; bag.position.y = 2.55; g.add(bag); this.bag = bag;
    this.drops = [0, 1, 2].map(() => { const d = new T.Mesh(new T.SphereGeometry(0.09, 14, 10), choc(0x9fbf55)); d.scale.y = 1.4; g.add(d); return d; });
    // live pistachios
    this.pist = [];
    const kG = new T.SphereGeometry(0.2, 24, 16); kG.scale(1, 0.72, 1.45);
    const kc = []; for (let i = 0; i < kG.attributes.position.count; i++) { const z = kG.attributes.position.getZ(i) / 0.29, y = kG.attributes.position.getY(i); const c = new T.Color(0x8db33a).lerp(new T.Color(0x7a3550), Math.max(0, y * 3.5 - 0.1) * 0.5 + Math.max(0, -z) * 0.25); kc.push(c.r, c.g, c.b); }
    kG.setAttribute('color', new T.Float32BufferAttribute(kc, 3));
    const kM = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, clearcoat: 0.3 });
    const shG = new T.SphereGeometry(0.235, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); shG.scale(1, 0.62, 1.5);
    const shM = new T.MeshStandardMaterial({ color: 0xe9d6b0, roughness: 0.7, side: T.DoubleSide });
    for (let i = 0; i < 5; i++) {
      const p = new T.Group(); const k = new T.Mesh(kG, kM); p.add(k);
      const top = new T.Group(), bot = new T.Group(); top.add(new T.Mesh(shG, shM)); const bm = new T.Mesh(shG, shM); bm.rotation.x = Math.PI; bot.add(bm);
      top.position.z = -0.3; top.children[0].position.z = 0.3; bot.position.z = -0.3; bot.children[0].position.z = 0.3;   // hinge at the back
      p.add(top, bot); p.userData = { top, bot, ph: i * 1.3, a: i / 5 * Math.PI * 2 + 0.3 };
      g.add(p); this.pist.push(p);
    }
  }
  buildBox() {
    const g = new T.Group(); this.root.add(g); this.boxg = g; g.position.y = -1.17;
    const brown = choc(0x3b2216, { roughness: 0.45, clearcoat: 0.6 }), gold = new T.MeshPhysicalMaterial({ color: 0xe6c277, metalness: 1, roughness: 0.22 });
    const base = new T.Mesh(new T.BoxGeometry(2.9, 0.55, 1.6), brown); g.add(base);
    const edge = new T.Mesh(new T.BoxGeometry(2.96, 0.05, 1.66), gold); edge.position.y = 0.23; g.add(edge);
    const cols = [0xc2185b, 0x1e88a8, 0xc9a227, 0x8fae3e, 0x4a2a1a, 0xefe3c8, 0xc2185b, 0x6a3fa0];
    this.balls = cols.map((c, i) => { const m = new T.Mesh(new T.SphereGeometry(0.27, 32, 20), choc(c, { roughness: 0.16 })); m.scale.y = 0.8; m.userData.home = new T.Vector3(-1.05 + (i % 4) * 0.7, 0.2, i < 4 ? -0.36 : 0.36); g.add(m); return m; });
    const lid = new T.Group(); g.add(lid); this.lidg = lid;
    const lm = new T.Mesh(new T.BoxGeometry(3.05, 0.32, 1.75), [brown, brown, null, brown, brown, brown]);
    // top face with the brand name
    const c = D.createElement('canvas'); c.width = 1024; c.height = 600; const x = c.getContext('2d');
    x.fillStyle = '#3b2216'; x.fillRect(0, 0, 1024, 600); x.strokeStyle = '#c99a45'; x.lineWidth = 8; x.strokeRect(24, 24, 976, 552);
    x.fillStyle = '#e6c277'; x.textAlign = 'center'; x.font = '700 92px "Playfair Display", Georgia, serif'; x.fillText((W.MAVI && W.MAVI.brand && W.MAVI.brand()) || 'Bloom & Cacao', 440, 300);
    const tt = new T.CanvasTexture(c); tt.colorSpace = T.SRGBColorSpace; this.lidTex = tt; this.lidCanvas = c;
    lm.material[2] = new T.MeshStandardMaterial({ map: tt, roughness: 0.7, metalness: 0 }); lid.add(lm);
    const r1 = new T.Mesh(new T.BoxGeometry(0.22, 0.34, 1.8), gold); r1.position.x = 1.0; lid.add(r1);
    const r2 = new T.Mesh(new T.BoxGeometry(3.1, 0.34, 0.2), gold); r2.position.z = 0.5; lid.add(r2);
    const loop = new T.TorusGeometry(0.28, 0.07, 12, 32); this.bow = new T.Group(); lid.add(this.bow); this.bow.position.set(1.0, 0.3, 0.5);
    [-1, 1].forEach(k => { const b = new T.Mesh(loop, gold); b.position.set(0.26 * k, 0.08, 0); b.rotation.set(-0.45, 0, 0.55 * k); b.scale.set(1, 0.7, 1); this.bow.add(b); });
    const kn = new T.Mesh(new T.SphereGeometry(0.11, 16, 12), gold); this.bow.add(kn);
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(() => { x.fillStyle = '#3b2216'; x.fillRect(40, 190, 760, 170); x.fillStyle = '#e6c277'; x.fillText((W.MAVI && W.MAVI.brand && W.MAVI.brand()) || 'Bloom & Cacao', 440, 300); tt.needsUpdate = true; });
  }
  update(t, dt) {
    const target = (W.MAVI && typeof W.MAVI.storyP === 'number') ? W.MAVI.storyP : 0;
    if (target < this.p - 0.3) this.p = target;              // loop restarts: jump back to the pod
    this.p += (target - this.p) * Math.min(1, dt * 5); const p = this.p;
    this.root.rotation.y = this.mx * 0.4; this.root.rotation.x = this.my * 0.12;
    // 1. pod
    const podIn = 1 - ss(0.3, 0.36, p); this.pod.visible = podIn > 0.01;
    if (this.pod.visible) {
      const open = ss(0.13, 0.22, p), fly = ss(0.17, 0.27, p), crush = ss(0.26, 0.33, p);
      this.pod.position.y = 0.15 + Math.sin(t * 1.2) * 0.08; this.pod.rotation.y = t * 0.45 * (1 - open) + open * 0.6; this.pod.rotation.z = 0.25 * (1 - open);
      this.halves[0].position.x = open * 0.9; this.halves[0].rotation.z = -open * 0.5; this.halves[1].position.x = -open * 0.9; this.halves[1].rotation.z = open * 0.5;
      this.halves.forEach(h => { h.scale.setScalar(1 - ss(0.25, 0.32, p)); });
      this.beans.forEach((b, i) => {
        const d = b.userData, f = ss(0.17 + i * 0.006, 0.27 + i * 0.006, p);
        b.position.lerpVectors(d.home, d.fly, f); b.position.y += Math.sin(t * 2 + i) * 0.05 * f;
        b.rotation.set(t * (0.5 + i * 0.05) * f, i, t * 0.7 * f);
        b.material.color.set(0xf4ead6).lerp(new T.Color(0x6b3a1f), ss(0.2, 0.3, p));
        const sc = (1 - crush) * (open > 0.02 || fly > 0 ? 1 : 0.0001); b.scale.setScalar(Math.max(0.0001, sc)); b.visible = open > 0.02;
      });
      this.pod.scale.setScalar(podIn);
    }
    // powder: from the beans down into the bowl
    const pv = ss(0.25, 0.28, p) * (1 - ss(0.4, 0.45, p)); this.powder.visible = pv > 0.01;
    if (this.powder.visible) {
      const a = this.powder.geometry.attributes.position.array, P = this.pw; this.powder.material.opacity = pv;
      for (let i = 0; i < P.n; i++) {
        const b = this.beans[P.start[i * 4]], d = P.d[i], f = ss(0.27 + d * 0.06, 0.37 + d * 0.06, p);
        const sx = b.position.x + this.pod.position.x + P.start[i * 4 + 1], sy = b.position.y + this.pod.position.y + P.start[i * 4 + 2], sz = b.position.z + P.start[i * 4 + 3];
        a[i * 3] = lerp(sx, P.end[i * 3], f) + Math.sin(t * 3 + d * 40) * 0.04 * (1 - f); a[i * 3 + 1] = lerp(sy, P.end[i * 3 + 1] - 0.55, f) + Math.sin(f * Math.PI) * 0.5; a[i * 3 + 2] = lerp(sz, P.end[i * 3 + 2], f);
      }
      this.powder.geometry.attributes.position.needsUpdate = true;
    }
    // 2. bowl of melting / tempering chocolate
    const bowlIn = ss(0.24, 0.32, p) * (1 - ss(0.5, 0.56, p)); this.bowl.visible = bowlIn > 0.01;
    if (this.bowl.visible) {
      this.bowl.scale.setScalar(0.4 + bowlIn * 0.6); this.bowl.position.x = -ss(0.5, 0.56, p) * 3;
      const melt = ss(0.3, 0.46, p), level = -0.8 + melt * 0.62;
      const pos = this.surf.geometry.attributes.position, { R, S } = this.surfR;
      for (let r = 0; r <= R; r++) { const rr = r / R, rad = (0.3 + Math.sin(Math.acos(Math.min(1, Math.max(-1, -level / 0.95)))) * 1.25) * rr;
        for (let k = 0; k < S; k++) { const a = k / S * Math.PI * 2, i = r * S + k; const sw = a + rr * 3.2 - t * 1.6;
          pos.setXYZ(i, Math.cos(a) * rad, level + Math.sin(sw * 3) * 0.035 * rr * (1 - rr) * 4 + Math.sin(t * 2 + rr * 9) * 0.01, Math.sin(a) * rad); } }
      pos.needsUpdate = true; this.surf.geometry.computeVertexNormals();
      this.spat.position.set(Math.cos(t * 1.6) * 0.55, level + 0.05, Math.sin(t * 1.6) * 0.45); this.spat.rotation.y = -t * 1.6;
      this.chunks.forEach((c, i) => { const f = ss(0.29 + i * 0.012, 0.42 + i * 0.012, p); const a = c.userData.a + t * 0.8;
        c.position.set(Math.cos(a) * c.userData.r, lerp(1.6, level, Math.min(1, f * 1.6)), Math.sin(a) * c.userData.r * 0.7); c.scale.setScalar(Math.max(0.001, 1 - ss(0.5, 1, f))); c.rotation.y += dt; });
    }
    // 3. filling the bon-bon + live pistachios
    const mIn = ss(0.5, 0.58, p) * (1 - ss(0.74, 0.8, p)); this.mould.visible = mIn > 0.01;
    if (this.mould.visible) {
      this.mould.scale.setScalar(0.5 + mIn * 0.5); this.mould.position.x = (1 - ss(0.5, 0.58, p)) * 2.5 - ss(0.74, 0.8, p) * 2.5;
      this.mould.rotation.y = Math.sin(t * 0.6) * 0.2;
      const fill = ss(0.55, 0.72, p), lv = -0.92 + fill * 0.8, rr = Math.sqrt(Math.max(0, 1 - lv * lv));
      this.cream.position.y = lv; this.cream.scale.setScalar(Math.max(0.001, rr * 0.98)); this.cream.visible = fill > 0.01;
      this.bag.position.y = 2.4 + Math.sin(t * 3) * 0.05; this.bag.scale.y = 1 - fill * 0.25;
      this.drops.forEach((d, i) => { const ph = (t * 1.3 + i / 3) % 1; d.position.set(0, lerp(1.85, lv + 0.05, ph * ph), 0); d.visible = fill < 0.995 && fill > 0.001; d.scale.setScalar(1 - ph * 0.3); });
      this.pist.forEach((q, i) => {
        const u = q.userData, a = u.a + t * 0.35, hop = Math.abs(Math.sin(t * 2.6 + u.ph));
        q.position.set(Math.cos(a) * 1.85, -0.75 + hop * 0.55, Math.sin(a) * 1.0 + 0.4);
        q.rotation.set(Math.sin(t * 3 + u.ph) * 0.2, -a + Math.PI / 2, Math.sin(t * 2.6 + u.ph) * 0.25);
        const sq = 1 + (1 - hop) * 0.25; q.scale.set(1.25 * sq, 1.25 / sq, 1.25);        // squash on landing
        const chat = 0.25 + 0.55 * Math.max(0, Math.sin(t * 5 + u.ph * 2));            // shells open & close
        u.top.rotation.x = -chat; u.bot.rotation.x = chat * 0.35;
      });
    }
    // 4. packing the box
    const bIn = ss(0.74, 0.8, p); this.boxg.visible = bIn > 0.01;
    if (this.boxg.visible) {
      this.boxg.scale.setScalar(0.5 + bIn * 0.5); this.boxg.position.x = (1 - bIn) * 3; this.boxg.rotation.y = Math.sin(t * 0.5) * 0.25 - 0.15; this.boxg.rotation.x = 0.12;
      this.balls.forEach((b, i) => { const f = ss(0.78 + i * 0.012, 0.83 + i * 0.012, p), e = f < 1 ? f : 1;
        b.position.copy(b.userData.home); b.position.y += (1 - e) * 2.6 + Math.abs(Math.sin(e * Math.PI * 2)) * 0.12 * (1 - e); b.visible = f > 0.001; b.rotation.y = t + i; });
      const lidF = ss(0.88, 0.94, p);
      this.lidg.position.y = lerp(3.2, 0.45, lidF); this.lidg.visible = lidF > 0.001; this.lidg.rotation.z = (1 - lidF) * 0.3;
      const bw = ss(0.93, 0.98, p); this.bow.scale.setScalar(Math.max(0.001, easeOutBack(bw))); this.bow.rotation.y = Math.sin(t * 2) * 0.1;
    }
    this.sp.tick(t); this.sp.visible = !LITE;
  }
}

/* ---------------- bon-bon constructor: real 3D cut-away ---------------- */
class Bonbon extends View {
  build() {
    const s = this.scene; this.camera.position.set(0, 2.3, 5.2); this.camera.lookAt(0, 0.45, 0);
    this.stage = new T.Group(); s.add(this.stage);
    this.cutL = new T.Plane(new T.Vector3(0, 0, -1), 0); this.cut = this.cutL.clone();   // stage-local cut; the stage turns so we see body + section
    this.sh = blob(3, 0.7); this.sh.position.y = -0.4; s.add(this.sh);
    this.rotY = -0.6; this.vel = 0.5; this.drag = null;
    W.addEventListener('pointerup', () => { this.drag = null; });
    W.addEventListener('pointermove', e => { if (this.drag) { const now = performance.now(), dx = e.clientX - this.drag.x; this.vel = dx * 0.012 / Math.max(0.008, (now - this.drag.tm) / 1000); this.rotY += dx * 0.012; this.drag.x = e.clientX; this.drag.tm = now; } });
  }
  onAttach(el) { el.style.touchAction = 'pan-y'; el.addEventListener('pointerdown', e => { this.drag = { x: e.clientX, tm: performance.now() }; this.vel = 0; }); }
  sync(el) {
    let cfg = {}; try { cfg = JSON.parse(el.dataset.cfg || '{}'); } catch (e) {}
    const key = JSON.stringify(cfg); if (key === this.key) return; this.key = key;
    this.changed = el.dataset.changed || 'shape'; this.cfg = cfg; this.rebuild(); this.anim = 0;
  }
  rebuild() {
    const cfg = this.cfg, S = SET(), st = this.stage;
    while (st.children.length) st.remove(st.children[0]);
    const geo = bonbonGeo(cfg.shape || 'dome'), h = geo.boundingBox.max.y;
    const main = new T.Group(); st.add(main); this.main = main; main.position.y = -0.35;
    // outer coloured shell
    const outer = bonbonMat(cfg); outer.clippingPlanes = [this.cut]; outer.side = T.FrontSide;
    main.add(new T.Mesh(geo, outer));
    const shellCol = (find(S.shells, cfg.shell) || { color: '#3b2216' }).color;
    const l1 = (find(S.l1, cfg.l1) || { color: '#c98a3c' }).color, l2 = (find(S.l2, cfg.l2) || { color: '#cfe0b0' }).color;
    // solids: [geometry, scale, extra clip planes, cap colour]
    const inner = geo.clone(); const c = geo.boundingBox.getCenter(new T.Vector3());
    const sc = 0.8; inner.translate(-c.x, -0.05, -c.z); inner.scale(sc, sc * 0.88, sc); inner.translate(c.x, 0.05 + h * 0.06, c.z);
    this.split = h * 0.3;
    this.l1Plane = new T.Plane(new T.Vector3(0, 1, 0), 0);    // l1 above the split
    this.l1Ceil = new T.Plane(new T.Vector3(0, -1, 0), 99);   // lowered only while l1 "pours in"
    this.l2Plane = new T.Plane(new T.Vector3(0, -1, 0), 0);   // l2 below the split
    const solids = [[geo, [], shellCol, 1], [inner, [this.l2Plane], l2, 2], [inner, [this.l1Plane, this.l1Ceil], l1, 3]];
    solids.forEach(([g, extra, col, ord]) => {
      const planes = [this.cut].concat(extra);
      const base = { depthWrite: false, depthTest: false, colorWrite: false, stencilWrite: true, stencilFunc: T.AlwaysStencilFunc, clippingPlanes: planes };
      const back = new T.Mesh(g, new T.MeshBasicMaterial(Object.assign({}, base, { side: T.BackSide, stencilFail: T.IncrementWrapStencilOp, stencilZFail: T.IncrementWrapStencilOp, stencilZPass: T.IncrementWrapStencilOp })));
      const front = new T.Mesh(g, new T.MeshBasicMaterial(Object.assign({}, base, { side: T.FrontSide, stencilFail: T.DecrementWrapStencilOp, stencilZFail: T.DecrementWrapStencilOp, stencilZPass: T.DecrementWrapStencilOp })));
      back.renderOrder = front.renderOrder = ord * 2; main.add(back, front);
      const cap = new T.Mesh(new T.PlaneGeometry(6, 6), new T.MeshPhysicalMaterial({ color: col, roughness: ord === 1 ? 0.5 : 0.62, clearcoat: ord === 1 ? 0.2 : 0.5, clearcoatRoughness: 0.3,
        stencilWrite: true, stencilRef: 0, stencilFunc: T.NotEqualStencilFunc, stencilFail: T.ReplaceStencilOp, stencilZFail: T.ReplaceStencilOp, stencilZPass: T.ReplaceStencilOp }));
      cap.renderOrder = ord * 2 + 1; cap.userData.cap = ord; cap.position.z = 0.0008 * ord; st.add(cap);
    });
    this.caps = st.children.filter(o => o.userData.cap);
    const dc = (find(S.dust, cfg.dust) || {}).color; this.dust = dustFor(geo, dc, 110); if (this.dust) { this.dust.material.clippingPlanes = [this.cut]; main.add(this.dust); }
    // two whole bon-bons floating behind
    (this.back || []).forEach(b => this.scene.remove(b));
    this.back = [-1, 1].map(k => { const b = wholeBonbon(cfg); b.scale.setScalar(0.45); b.position.set(k * 1.85, 1.35, -1.8); this.scene.add(b); return b; });
  }
  update(t, dt) {
    if (!this.main) return;
    this.anim = Math.min(1, (this.anim || 0) + dt * 1.3); const a = this.anim, ch = this.changed;
    // smooth 360° spin; a flick with the finger/mouse spins it faster, then it eases back to its cruise speed
    if (!this.drag) { this.vel += (0.55 - this.vel) * Math.min(1, dt * 0.9); this.rotY += this.vel * dt; }
    const bob = Math.sin(t * 1.4) * 0.06;
    const pop = (ch === 'shape' || ch === 'color' || ch === 'finish' || ch === 'shell') ? easeOutBack(a) : 1;
    this.stage.rotation.y = this.rotY; this.main.position.y = -0.35 + bob; this.main.scale.setScalar(1.1 * (0.6 + 0.4 * pop));
    this.stage.updateMatrixWorld(true); this.cut.copy(this.cutL).applyMatrix4(this.stage.matrixWorld);
    // layer planes follow the bon-bon; a freshly chosen layer "pours in" from below
    const hW = new T.Vector3(0, this.split, 0).applyMatrix4(this.main.matrixWorld).y;
    const floor = new T.Vector3(0, 0, 0).applyMatrix4(this.main.matrixWorld).y, top = new T.Vector3(0, 1.3, 0).applyMatrix4(this.main.matrixWorld).y;
    this.l1Plane.constant = -hW; this.l2Plane.constant = hW; this.l1Ceil.constant = 99;
    if (ch === 'l2') this.l2Plane.constant = lerp(floor, hW, ss(0, 1, a));
    if (ch === 'l1') this.l1Ceil.constant = lerp(hW, top, ss(0, 1, a));
    if (this.dust) { this.dust.position.y = ch === 'dust' ? (1 - easeOutBack(a)) * 1.2 : 0; }
    this.back.forEach((b, i) => { b.rotation.y = t * 0.7 + i * 2; b.rotation.z = Math.sin(t * 0.9 + i) * 0.12; b.position.y = 1.3 + Math.sin(t * 1.1 + i * 3) * 0.1; });
  }
}
/* ---------------- shared gift box ---------------- */
function roundBox(w, h, d, r) {
  const sh = new T.Shape(), x = w / 2, z = d / 2;
  sh.moveTo(-x + r, -z); sh.lineTo(x - r, -z); sh.quadraticCurveTo(x, -z, x, -z + r); sh.lineTo(x, z - r); sh.quadraticCurveTo(x, z, x - r, z);
  sh.lineTo(-x + r, z); sh.quadraticCurveTo(-x, z, -x, z - r); sh.lineTo(-x, -z + r); sh.quadraticCurveTo(-x, -z, -x + r, -z);
  const g = new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 6 });
  g.rotateX(-Math.PI / 2); return g;
}
const GOLD = () => new T.MeshPhysicalMaterial({ color: 0xe6c277, metalness: 1, roughness: 0.22, clearcoat: 1 });
function giftBox(o = {}) {
  const w = o.w || 1.6, h = o.h || 1.0, d = o.d || 1.6;
  const body = choc(o.color || 0x3b2216, { roughness: 0.42, clearcoat: 0.6 }), gold = o.ribbon ? choc(o.ribbon, { roughness: 0.3 }) : GOLD();
  const g = new T.Group();
  g.add(new T.Mesh(roundBox(w, h, d, 0.1), body));
  const rv = new T.Mesh(new T.BoxGeometry(w * 0.14, h + 0.02, d + 0.06), gold); rv.position.y = h / 2; g.add(rv);
  const rh = new T.Mesh(new T.BoxGeometry(w + 0.06, h + 0.02, d * 0.14), gold); rh.position.y = h / 2; g.add(rh);
  const lid = new T.Group(); lid.position.y = h; g.add(lid);
  lid.add(new T.Mesh(roundBox(w + 0.16, h * 0.3, d + 0.16, 0.12), body));
  const l1 = new T.Mesh(new T.BoxGeometry(w * 0.14, h * 0.3 + 0.03, d + 0.2), gold); l1.position.y = h * 0.15; lid.add(l1);
  const l2 = new T.Mesh(new T.BoxGeometry(w + 0.2, h * 0.3 + 0.03, d * 0.14), gold); l2.position.y = h * 0.15; lid.add(l2);
  const loop = new T.TorusGeometry(w * 0.16, w * 0.045, 12, 32);
  [-1, 1].forEach(k => { const b = new T.Mesh(loop, gold); b.position.set(w * 0.15 * k, h * 0.3 + w * 0.11, 0); b.rotation.set(-0.4, 0, 0.5 * k); b.scale.set(1, 0.7, 1); lid.add(b); });
  const knot = new T.Mesh(new T.SphereGeometry(w * 0.07, 16, 12), gold); knot.position.y = h * 0.3 + w * 0.05; lid.add(knot);
  return { group: g, lid, h };
}

/* ---------------- flower tea in a glass teapot ---------------- */
class Tea extends View {
  build() {
    const s = this.scene; this.camera.position.set(0, 1.9, 6.4); this.camera.lookAt(0, 0.95, 0);
    const prof = []; for (let i = 0; i <= 30; i++) { const a = -Math.PI / 2 + i / 30 * Math.PI * 0.86; prof.push(new T.Vector2(Math.max(0.02, Math.cos(a) * 1.15), 0.95 + Math.sin(a) * 0.95)); }
    prof.unshift(new T.Vector2(0, 0)); prof.push(new T.Vector2(0.5, 1.85), new T.Vector2(0.52, 1.95));
    this.prof = prof;
    const glass = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.16, envMapIntensity: 2.2, side: T.DoubleSide, depthWrite: false });
    const pot = new T.Group(); s.add(pot); this.pot = pot;
    const body = new T.Mesh(new T.LatheGeometry(prof, 64), glass); body.renderOrder = 10; pot.add(body);
    const rim = new T.Mesh(new T.TorusGeometry(0.52, 0.03, 8, 64), glass); rim.rotation.x = Math.PI / 2; rim.position.y = 1.95; rim.renderOrder = 10; pot.add(rim);
    const spout = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-0.95, 0.7, 0), new T.Vector3(-1.45, 1.0, 0), new T.Vector3(-1.7, 1.55, 0), new T.Vector3(-1.95, 1.75, 0)]), 24, 0.13, 12), glass); spout.renderOrder = 10; pot.add(spout);
    const handle = new T.Mesh(new T.TorusGeometry(0.5, 0.07, 10, 40, Math.PI * 1.25), glass); handle.position.set(1.25, 1.05, 0); handle.rotation.z = -Math.PI * 0.62; handle.renderOrder = 10; pot.add(handle);
    // lid
    const lid = new T.Group(); pot.add(lid); this.lid = lid; lid.position.y = 1.95;
    const lm = new T.Mesh(new T.SphereGeometry(0.56, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2.6), glass); lm.scale.y = 0.45; lm.renderOrder = 11; lid.add(lm);
    const knob = new T.Mesh(new T.SphereGeometry(0.11, 16, 12), glass); knob.position.y = 0.3; knob.renderOrder = 11; lid.add(knob);
    // stand with tea-light
    const stand = new T.Mesh(new T.CylinderGeometry(0.95, 1.05, 0.22, 48, 1, true), glass); stand.position.y = -0.12; stand.renderOrder = 10; s.add(stand);
    const flame = new T.Sprite(new T.SpriteMaterial({ map: sparkTex(), color: 0xffb040, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); flame.position.set(0, -0.1, 0); flame.scale.set(0.35, 0.5, 1); s.add(flame); this.flame = flame;
    // water (clipped at the current level) + its surface
    this.level = new T.Plane(new T.Vector3(0, -1, 0), 0);
    const wprof = prof.map(v => new T.Vector2(Math.max(0, v.x - 0.04), v.y));
    this.waterMat = new T.MeshPhysicalMaterial({ color: 0xf0b850, roughness: 0.08, transparent: true, opacity: 0.5, clippingPlanes: [this.level], side: T.DoubleSide, depthWrite: false });
    const water = new T.Mesh(new T.LatheGeometry(wprof, 48), this.waterMat); water.renderOrder = 5; pot.add(water);
    this.surf = new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshPhysicalMaterial({ color: 0xffd480, roughness: 0.05, transparent: true, opacity: 0.55, depthWrite: false }));
    this.surf.rotation.x = -Math.PI / 2; this.surf.renderOrder = 6; pot.add(this.surf);
    this.stream = new T.Mesh(new T.CylinderGeometry(0.06, 0.05, 1, 12, 1, true), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.45, depthWrite: false })); pot.add(this.stream);
    // the flower: bud + 3 rings of petals + golden heart
    const fl = new T.Group(); pot.add(fl); this.flower = fl;
    const budG = new T.IcosahedronGeometry(0.34, 3); { const p = budG.attributes.position; for (let i = 0; i < p.count; i++) { const v = new T.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(1 + 0.08 * Math.sin(v.x * 30) * Math.sin(v.y * 27) * Math.sin(v.z * 25)); p.setXYZ(i, v.x, v.y, v.z); } budG.computeVertexNormals(); }
    this.bud = new T.Mesh(budG, new T.MeshStandardMaterial({ color: 0x5e6b2a, roughness: 0.9 })); fl.add(this.bud);
    const petalG = (len, wid) => { const g = new T.PlaneGeometry(wid, len, 4, 10); g.translate(0, len / 2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / len, x = p.getX(i) / wid; p.setX(i, p.getX(i) * Math.sin(Math.PI * Math.min(1, y * 1.1 + 0.05))); p.setZ(i, y * y * len * 0.35 - Math.abs(x) * 0.05); } g.computeVertexNormals(); return g; };
    const ring = (n, len, wid, c0, c1, open, tilt) => {
      const g = petalG(len, wid), cl = []; for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i) / len; const c = new T.Color(c0).lerp(new T.Color(c1), y); cl.push(c.r, c.g, c.b); }
      g.setAttribute('color', new T.Float32BufferAttribute(cl, 3));
      const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.55, emissive: 0x331018 });
      return Array.from({ length: n }, (_, i) => { const piv = new T.Group(); piv.rotation.y = i / n * Math.PI * 2 + tilt; const pm = new T.Mesh(g, m); pm.renderOrder = 7; piv.add(pm); fl.add(piv); return { piv, pm, open }; });
    };
    this.rings = [ring(12, 0.95, 0.32, 0x9a1f4e, 0xff5a8c, 1.25, 0), ring(10, 0.75, 0.3, 0xd94f78, 0xffb3cc, 0.85, 0.3), ring(14, 0.5, 0.12, 0xf0a818, 0xfff08a, 0.45, 0.1)];
    const heart = new T.Mesh(new T.SphereGeometry(0.13, 16, 12), new T.MeshStandardMaterial({ color: 0xffd23a, roughness: 0.4, emissive: 0x553300 })); heart.position.y = 0.12; fl.add(heart); this.heart = heart;
    // bubbles + steam
    this.bub = new T.InstancedMesh(new T.SphereGeometry(0.03, 8, 6), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, transparent: true, opacity: 0.6, depthWrite: false }), 30); pot.add(this.bub);
    this.bseed = Array.from({ length: 30 }, () => [rnd() * 6.28, Math.sqrt(rnd()) * 0.7, rnd()]);
    this.steam = sparkles(26, 0.5, 0xffffff, 0.2); this.steam.material.opacity = 0.3; this.steam.position.set(-1.95, 1.9, 0); s.add(this.steam);
    this.sh = blob(3.4, 0.6); this.sh.position.y = -0.24; s.add(this.sh);
    this.stepEls = null; this.lastStep = -1;
  }
  onAttach(el) { this.stepEls = Array.from((el.closest('section') || D).querySelectorAll('.step')); W.MAVI && (W.MAVI.tea3d = true); }
  update(t, dt) {
    const C = 13, c = t % C;                      // 0-3.5 ball drops · 3.5-6.5 water · 6.5-12.2 bloom · 12.2-13 reset
    const step = c < 3.5 ? 0 : c < 6.5 ? 1 : 2;
    if (step !== this.lastStep && this.stepEls) { this.lastStep = step; this.stepEls.forEach(e => e.classList.toggle('on', +e.dataset.s === step)); }
    const reset = ss(12.2, 13, c);
    this.pot.rotation.y = Math.sin(t * 0.3) * 0.35 + this.mx * 0.6;
    // lid lifts while the ball and water go in
    const lidUp = ss(0.2, 0.8, c) * (1 - ss(6.0, 6.8, c));
    this.lid.position.set(lidUp * 0.9, 1.95 + lidUp * 0.6, 0); this.lid.rotation.z = -lidUp * 0.6;
    // ball falls with a bounce
    const fall = ss(0.6, 1.9, c), bounce = Math.abs(Math.sin(ss(1.9, 3.2, c) * Math.PI * 2)) * (1 - ss(1.9, 3.2, c)) * 0.25;
    const lvl = 0.05 + ss(3.5, 6.3, c) * 1.25 * (1 - reset);
    const rise = ss(6.5, 8, c) * 0.35;
    const floatY = c < 3.5 ? lerp(3.4, 0.32, fall * fall) + bounce : 0.32 + rise + Math.sin(t * 1.3) * 0.04;
    this.flower.position.set(0, floatY, 0); this.flower.rotation.y += dt * (0.2 + ss(6.5, 9, c) * 0.4); this.flower.rotation.z = Math.sin(t * 0.9) * 0.06;
    const bloom = ss(6.8, 10.5, c) * (1 - reset);
    this.bud.scale.setScalar(Math.max(0.0001, (1 - bloom * 0.75) * (1 - reset * 0.9)));
    this.rings.forEach((r, k) => { const b = ss(k * 0.12, 0.7 + k * 0.12, bloom); r.forEach((p, i) => { p.pm.rotation.x = lerp(-0.05, r[0].open + Math.sin(t * 1.6 + i) * 0.05 * b, easeOutBack(b) * 0.98 + 0.02 * b); p.piv.scale.setScalar(Math.max(0.0001, 0.25 + 0.75 * b)); p.piv.visible = b > 0.001; }); });
    this.heart.scale.setScalar(Math.max(0.0001, bloom));
    // water
    this.level.constant = lvl + this.pot.position.y; this.surf.position.y = lvl;
    let rr = 0; for (let i = 1; i < this.prof.length; i++) { const a = this.prof[i - 1], b = this.prof[i]; if (lvl >= a.y && lvl <= b.y) { rr = lerp(a.x, b.x, (lvl - a.y) / ((b.y - a.y) || 1)); break; } }
    this.surf.scale.setScalar(Math.max(0.0001, rr - 0.04)); this.surf.visible = lvl > 0.08;
    const brew = ss(6.5, 11, c); this.waterMat.color.setRGB(lerp(0.97, 0.88, brew), lerp(0.85, 0.55, brew), lerp(0.55, 0.22, brew)); this.waterMat.opacity = 0.22 + brew * 0.2;
    const pour = c > 3.5 && c < 6.3;
    this.stream.visible = pour; if (pour) { const top = 3.8; this.stream.position.set(0.1, (top + lvl) / 2, 0); this.stream.scale.y = top - lvl; }
    const o = new T.Object3D();
    this.bseed.forEach((q, i) => { const y = ((t * (0.25 + q[2] * 0.3) + q[2]) % 1) * Math.max(0.05, lvl - 0.1) + 0.08; o.position.set(Math.cos(q[0] + t * 0.3) * q[1], y, Math.sin(q[0] + t * 0.3) * q[1]); o.scale.setScalar(lvl > 0.2 ? 0.6 + q[2] : 0.0001); o.updateMatrix(); this.bub.setMatrixAt(i, o.matrix); });
    this.bub.instanceMatrix.needsUpdate = true;
    this.steam.tick(t); this.steam.visible = brew > 0.2; this.steam.position.y = 1.9 + Math.sin(t) * 0.05;
    this.flame.scale.set(0.3 + Math.sin(t * 17) * 0.03, 0.45 + Math.sin(t * 13) * 0.05, 1);
  }
}

/* ---------------- daily treasure chest: shakes, lid swings open, coins fly ---------------- */
class Chest extends View {
  build() {
    const s = this.scene; this.camera.position.set(0, 2.2, 6.2); this.camera.lookAt(0, 0.65, 0);
    const wood = new T.MeshPhysicalMaterial({ color: 0x6b3a1f, roughness: 0.55, clearcoat: 0.5, clearcoatRoughness: 0.3 }), gold = GOLD();
    const g = new T.Group(); s.add(g); this.g = g;
    g.add(new T.Mesh(roundBox(2.2, 1.05, 1.3, 0.1), wood));
    [-0.75, 0.75].forEach(x => { const b = new T.Mesh(new T.BoxGeometry(0.14, 1.08, 1.36), gold); b.position.set(x, 0.53, 0); g.add(b); });
    const band = new T.Mesh(new T.BoxGeometry(2.26, 0.1, 1.36), gold); band.position.y = 0.55; g.add(band);
    const lock = new T.Mesh(new T.BoxGeometry(0.34, 0.42, 0.08), gold); lock.position.set(0, 0.8, 0.68); g.add(lock);
    const hole = new T.Mesh(new T.CircleGeometry(0.06, 16), new T.MeshBasicMaterial({ color: 0x2b1a0b })); hole.position.set(0, 0.78, 0.725); g.add(hole);
    // glowing gold inside
    const pile = new T.Mesh(new T.SphereGeometry(0.95, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshPhysicalMaterial({ color: 0xf2c94c, metalness: 1, roughness: 0.3, emissive: 0x6a4500, emissiveIntensity: 0.6 }));
    pile.scale.set(1.05, 0.28, 0.6); pile.position.y = 0.98; g.add(pile);
    // lid: half cylinder hinged at the back
    const lidP = new T.Group(); lidP.position.set(0, 1.05, -0.65); g.add(lidP); this.lid = lidP;
    const lm = new T.Mesh(new T.CylinderGeometry(0.65, 0.65, 2.2, 40, 1, false, 0, Math.PI), wood); lm.rotation.z = Math.PI / 2; lm.rotation.y = Math.PI / 2; lm.position.z = 0.65; lm.scale.set(1, 1, 1);
    lidP.add(lm);
    [-0.75, 0.75].forEach(x => { const b = new T.Mesh(new T.CylinderGeometry(0.67, 0.67, 0.14, 40, 1, true, 0, Math.PI), gold); b.rotation.z = Math.PI / 2; b.rotation.y = Math.PI / 2; b.position.set(x, 0, 0.65); b.material.side = T.DoubleSide; lidP.add(b); });
    const lk = new T.Mesh(new T.BoxGeometry(0.3, 0.26, 0.08), gold); lk.position.set(0, 0.02, 1.32); lidP.add(lk);
    this.beam = new T.Mesh(new T.CylinderGeometry(0.9, 0.5, 2.6, 32, 1, true), new T.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    this.beam.position.y = 2.3; g.add(this.beam);
    this.coins = new T.InstancedMesh(new T.CylinderGeometry(0.13, 0.13, 0.03, 20), GOLD(), 26); g.add(this.coins); this.cv = [];
    this.sp = sparkles(40, 1.4, 0xffe2a0, 0.12); this.sp.position.y = 1.4; g.add(this.sp);
    this.sh = blob(3.6, 0.7); this.sh.position.y = 0.01; s.add(this.sh);
    this.open = 0; this.openT = -1;
  }
  sync(el) { const o = el.classList.contains('open'); if (o && this.openT === -1) { this.openT = this.t; this.burst = false; } if (!o) this.openT = -1; }
  onAttach(el) { this.mo && this.mo.disconnect(); this.mo = new MutationObserver(() => this.sync(el)); this.mo.observe(el, { attributes: true, attributeFilter: ['class'] }); if (el.classList.contains('open')) { if (this.openT === -1) { this.openT = -99; this.burst = true; } } else this.openT = -1; }
  update(t, dt) {
    const since = this.openT < -50 ? 99 : this.openT < 0 ? -1 : t - this.openT;
    let ang = 0, shake = 0;
    if (since < 0) { const w = (t % 4.5); shake = w < 0.6 ? Math.sin(w * 40) * 0.04 * (1 - w / 0.6) : 0; ang = 0.05 + Math.max(0, Math.sin(t * 2)) * 0.06; }
    else { shake = since < 0.6 ? Math.sin(since * 50) * 0.07 : 0; const k = ss(0.55, 1.3, since); ang = k * 1.95 + Math.sin(Math.max(0, since - 1.3) * 9) * 0.12 * Math.exp(-Math.max(0, since - 1.3) * 3); }
    this.lid.rotation.x = -ang; this.g.rotation.z = shake; this.g.rotation.y = Math.sin(t * 0.5) * 0.35 + this.mx * 0.6; this.g.position.y = Math.sin(t * 1.5) * 0.04;
    this.beam.material.opacity = since < 0 ? 0 : ss(0.7, 1.4, since) * (0.35 + Math.sin(t * 3) * 0.08);
    this.sp.visible = since > 0.7; this.sp.tick(t);
    if (since > 0.7 && !this.burst) { this.burst = true; this.cv = Array.from({ length: 26 }, () => ({ p: new T.Vector3((rnd() - 0.5) * 1.2, 1.1, (rnd() - 0.5) * 0.6), v: new T.Vector3((rnd() - 0.5) * 3, 4 + rnd() * 3, (rnd() - 0.2) * 2.5), r: new T.Euler(rnd() * 6, rnd() * 6, 0), age: 0 })); }
    const o = new T.Object3D(); let n = 0;
    this.cv.forEach(c => { c.age += dt; if (c.age > 2.4) return; c.v.y -= 9.8 * dt; c.p.addScaledVector(c.v, dt); if (c.p.y < 0.05) { c.p.y = 0.05; c.v.y *= -0.35; c.v.x *= 0.7; c.v.z *= 0.7; } c.r.x += dt * 8; c.r.y += dt * 5;
      o.position.copy(c.p); o.rotation.copy(c.r); o.scale.setScalar(c.age > 2 ? (2.4 - c.age) / 0.4 : 1); o.updateMatrix(); this.coins.setMatrixAt(n++, o.matrix); });
    this.coins.count = n; this.coins.instanceMatrix.needsUpdate = true;
  }
}

/* ---------------- corporate gift box with the company logo, turning 360° ---------------- */
class Corp extends View {
  build() {
    const s = this.scene; this.camera.position.set(0, 2.4, 6.4); this.camera.lookAt(0, 0.85, 0);
    const b = giftBox({ w: 2.1, h: 1.35, d: 2.1, color: 0x3b2216 }); s.add(b.group); this.box = b;
    this.lc = D.createElement('canvas'); this.lc.width = 512; this.lc.height = 256; this.lt = new T.CanvasTexture(this.lc); this.lt.colorSpace = T.SRGBColorSpace; this.drawLogo(null);
    const pm = new T.MeshStandardMaterial({ map: this.lt, roughness: 0.5 });
    [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach(a => { const p = new T.Mesh(new T.PlaneGeometry(1.3, 0.65), pm); const piv = new T.Group(); piv.rotation.y = a; p.position.set(0, 0.6, 1.085); piv.add(p); b.group.add(piv); });
    this.sp = sparkles(40, 2, 0xffe2a0, 0.1); this.sp.position.y = 1.2; s.add(this.sp);
    this.sh = blob(4, 0.7); this.sh.position.y = 0.01; s.add(this.sh); this.logoSrc = null;
  }
  drawLogo(img) {
    const x = this.lc.getContext('2d'); x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 512, 256);
    if (img) { const k = Math.min(440 / img.width, 200 / img.height); x.drawImage(img, 256 - img.width * k / 2, 128 - img.height * k / 2, img.width * k, img.height * k); }
    else { x.fillStyle = '#8a6a3e'; x.textAlign = 'center'; x.font = '600 64px "Playfair Display", Georgia, serif'; x.fillText('LOGO', 256, 150); }
    this.lt.needsUpdate = true;
  }
  update(t) {
    const src = (W.MAVI && W.MAVI._corpLogo) || '';
    if (src !== this.logoSrc) { this.logoSrc = src; if (src) { const im = new Image(); im.onload = () => this.drawLogo(im); im.src = src; } else this.drawLogo(null); }
    this.box.group.rotation.y = t * 0.55 + this.mx * 0.8; this.box.group.position.y = Math.sin(t * 1.3) * 0.08;
    const up = Math.max(0, Math.sin(t * 0.8)); this.box.lid.position.y = this.box.h + Math.pow(up, 3) * 0.35; this.box.lid.rotation.z = Math.pow(up, 3) * 0.08;
    this.sp.tick(t);
  }
}

/* ---------------- Bloom Club side decorations ---------------- */
class ClubL extends View {
  build() {
    const s = this.scene; this.camera.position.set(0, 2.6, 8); this.camera.lookAt(0, 1.2, 0);
    const g = new T.Group(); s.add(g); this.g = g;
    this.boxes = [[0x6b1027, -0.95, 0, 1.4], [0x3b2216, 0.95, 0, 1.3], [0xc9a227, 0, 1.45, 1.1]].map(([c, x, y, sz], i) => {
      const b = giftBox({ w: sz, h: sz * 0.7, d: sz, color: c, ribbon: i === 2 ? 0x6b1027 : null }); b.group.position.set(x, y, i === 2 ? 0 : 0.1); b.group.rotation.y = i * 0.7; g.add(b.group); return b; });
    this.sp = sparkles(40, 2.2, 0xffe2a0, 0.12); this.sp.position.y = 1.5; s.add(this.sp);
    this.sh = blob(4.5, 0.6); s.add(this.sh);
  }
  update(t) {
    this.g.rotation.y = Math.sin(t * 0.4) * 0.6 + this.mx;
    this.boxes.forEach((b, i) => { b.group.position.y = (i === 2 ? 1.0 : 0) + Math.abs(Math.sin(t * 1.6 + i * 1.2)) * 0.15; b.group.rotation.y = i * 0.7 + Math.sin(t * 0.8 + i) * 0.3; b.lid.position.y = b.h + Math.pow(Math.max(0, Math.sin(t * 1.1 + i * 2)), 4) * 0.3; });
    this.sp.tick(t);
  }
}
class ClubR extends View {
  build() {
    const s = this.scene; this.camera.position.set(0, 2.4, 7.6); this.camera.lookAt(0, 0.9, 0);
    const c = giftBox({ w: 1.3, h: 0.9, d: 1.3, color: 0xc9a227, ribbon: 0x6b1027 }); c.group.position.y = 0.3; s.add(c.group); this.c = c;
    const cols = [0xc2185b, 0x1e88a8, 0xc9a227, 0x8fae3e, 0x4a2a1a, 0xefe3c8, 0xe889a8, 0x6a3fa0, 0xe07a2e];
    this.ring = new T.Group(); this.ring.position.y = 1.0; s.add(this.ring);
    this.balls = cols.map((col, i) => { const m = new T.Mesh(new T.SphereGeometry(0.24, 32, 20), choc(col, { roughness: 0.14 })); m.scale.y = 0.88; this.ring.add(m); return m; });
    this.sp = sparkles(40, 2.2, 0xffe2a0, 0.12); this.sp.position.y = 1.2; s.add(this.sp);
    this.sh = blob(4, 0.6); s.add(this.sh);
  }
  update(t) {
    this.balls.forEach((b, i) => { const a = i / this.balls.length * Math.PI * 2 + t * 0.6; b.position.set(Math.cos(a) * 1.75, Math.sin(a * 2 + t) * 0.25, Math.sin(a) * 0.9); b.rotation.y = t * 2 + i; });
    this.ring.rotation.z = Math.sin(t * 0.5) * 0.15;
    this.c.group.rotation.y = t * 0.7; this.c.lid.position.y = this.c.h + Math.pow(Math.max(0, Math.sin(t * 1.3)), 4) * 0.35;
    this.sp.tick(t);
  }
}
const KINDS = { orb: Orb, story: Story, bonbon: Bonbon, tea: Tea, chest: Chest, corp: Corp, clubL: ClubL, clubR: ClubR };

/* ---------------- small live icons (same renderer, one scene per key) ---------------- */
const iconScenes = new Map();
function iconScene(key) {
  let s = iconScenes.get(key); if (s) return s;
  s = new T.Scene(); s.environment = ENV; lights(s);
  const cam = new T.PerspectiveCamera(30, 1, 0.05, 30); s.userData.cam = cam;
  const [kind, a, b, c] = key.split('|');
  if (kind === 'bb') {          // glossy box bon-bon of a flavour colour
    const g = new T.Group(); s.add(g);
    const body = new T.Mesh(new T.SphereGeometry(0.8, 40, 28), choc(a, { roughness: 0.14 })); body.scale.y = 0.9; g.add(body);
    const sw = new T.Mesh(new T.TorusGeometry(0.62, 0.05, 10, 60, Math.PI * 1.3), choc(new T.Color(a).lerp(new T.Color(0xffffff), 0.45), { roughness: 0.2 }));
    sw.rotation.x = Math.PI / 2 - 0.5; sw.position.y = 0.32; g.add(sw);
    cam.position.set(0, 1.0, 3.6); cam.lookAt(0, 0, 0);
    s.userData.tick = t => { g.rotation.y = t * 0.9; g.position.y = Math.sin(t * 2) * 0.05; };
  } else if (kind === 'stk') {   // Telegram stickers, alive
    const g = new T.Group(); s.add(g); const n = +a;
    const black = new T.MeshStandardMaterial({ color: 0x2b1a0b, roughness: 0.3 }), blush = new T.MeshBasicMaterial({ color: 0xff8fae, transparent: true, opacity: 0.8 });
    const face = (parent, y, z, sc) => { const eyes = [-1, 1].map(k => { const e = new T.Mesh(new T.SphereGeometry(0.07 * sc, 16, 12), black); e.position.set(0.22 * k * sc, y, z); parent.add(e); return e; });
      const sm = new T.Mesh(new T.TorusGeometry(0.16 * sc, 0.03 * sc, 8, 24, Math.PI), black); sm.rotation.z = Math.PI; sm.position.set(0, y - 0.13 * sc, z); parent.add(sm);
      [-1, 1].forEach(k => { const c = new T.Mesh(new T.CircleGeometry(0.07 * sc, 16), blush); c.position.set(0.36 * k * sc, y - 0.1 * sc, z - 0.02); parent.add(c); }); return eyes; };
    let tick;
    if (n === 0) {
      const ball = new T.Mesh(new T.SphereGeometry(0.85, 48, 32), choc(0xc2185b, { roughness: 0.12 })); g.add(ball);
      const eyes = face(g, 0.05, 0.8, 1.3);
      tick = t => { const h = Math.abs(Math.sin(t * 3)); g.position.y = h * 0.35 - 0.1; const sq = 1 + (1 - h) * 0.12; g.scale.set(sq, 1 / sq, sq); g.rotation.y = Math.sin(t * 1.2) * 0.5; const bl = (t % 3.2) < 0.12 ? 0.15 : 1; eyes.forEach(e => e.scale.y = bl); };
    } else if (n === 1) {
      const hg = bonbonGeo('heart').clone(); hg.rotateX(Math.PI / 2); hg.computeBoundingBox(); const c = hg.boundingBox.getCenter(new T.Vector3()); hg.translate(-c.x, -c.y, -c.z);
      const h = new T.Mesh(hg, choc(0x4a2416, { roughness: 0.25 })); h.scale.setScalar(0.95); g.add(h);
      const cv = D.createElement('canvas'); cv.width = 256; cv.height = 96; const x = cv.getContext('2d'); x.fillStyle = '#e6c277'; x.textAlign = 'center'; x.font = '700 60px "Playfair Display", Georgia, serif'; x.fillText('Rahmat', 128, 66);
      const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace;
      const lab = new T.Mesh(new T.PlaneGeometry(1.15, 0.43), new T.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false })); lab.renderOrder = 9; lab.position.set(0, 0.0, 0.7); g.add(lab);
      tick = t => { const b = 1 + Math.pow(Math.max(0, Math.sin(t * 4.5)), 8) * 0.12; g.scale.setScalar(b); g.rotation.y = Math.sin(t * 0.9) * 0.6; };
    } else if (n === 2) {
      const cup = new T.Mesh(new T.LatheGeometry([new T.Vector2(0, -0.5), new T.Vector2(0.45, -0.5), new T.Vector2(0.75, 0.0), new T.Vector2(0.8, 0.35), new T.Vector2(0.76, 0.36)], 48), new T.MeshPhysicalMaterial({ color: 0xe8f6f0, roughness: 0.1, clearcoat: 1, side: T.DoubleSide })); g.add(cup);
      const hd = new T.Mesh(new T.TorusGeometry(0.24, 0.06, 10, 24), cup.material); hd.position.set(0.85, 0.05, 0); g.add(hd);
      const tea = new T.Mesh(new T.CircleGeometry(0.74, 40), new T.MeshPhysicalMaterial({ color: 0xe0a040, roughness: 0.05, clearcoat: 1 })); tea.rotation.x = -Math.PI / 2; tea.position.y = 0.28; g.add(tea);
      const fl = new T.Group(); fl.position.y = 0.32; g.add(fl);
      for (let i = 0; i < 8; i++) { const p = new T.Mesh(new T.SphereGeometry(0.13, 12, 8), new T.MeshStandardMaterial({ color: 0xf39bb4, roughness: 0.5 })); p.scale.set(1, 0.3, 0.55); const a2 = i / 8 * Math.PI * 2; p.position.set(Math.cos(a2) * 0.17, 0, Math.sin(a2) * 0.17); p.rotation.y = -a2; fl.add(p); }
      const ctr = new T.Mesh(new T.SphereGeometry(0.08, 12, 8), new T.MeshStandardMaterial({ color: 0xf7d36b })); fl.add(ctr);
      const st = sparkles(18, 0.35, 0xffffff, 0.16); st.position.y = 0.9; g.add(st);
      tick = t => { fl.rotation.y = t * 0.8; fl.position.y = 0.32 + Math.sin(t * 2) * 0.02; g.rotation.y = Math.sin(t * 0.7) * 0.5; st.tick(t); st.material.opacity = 0.35; };
    } else if (n === 3) {
      const b = giftBox({ w: 1.2, h: 0.85, d: 1.2, color: 0x5b3423 }); b.group.position.y = -0.55; g.add(b.group);
      tick = t => { const up = Math.pow(Math.max(0, Math.sin(t * 2.2)), 3); b.lid.position.y = b.h + up * 0.4; b.lid.rotation.z = up * 0.25; g.rotation.y = t * 0.8; g.position.y = Math.abs(Math.sin(t * 2.2)) * 0.08; };
    } else if (n === 4) {
      const gold = GOLD(), lotus = new T.Group(); g.add(lotus); lotus.position.y = -0.45;
      [[0, 1.15, 0], [-0.42, 0.95, 0.5], [0.42, 0.95, -0.5], [-0.75, 0.7, 0.95], [0.75, 0.7, -0.95]].forEach(([x, h, r]) => { const p = new T.Mesh(new T.SphereGeometry(0.2, 24, 16), gold); p.scale.set(1, h * 2.4, 0.45); p.position.set(x * 1.15, h * 0.45, 0); p.rotation.z = r * 0.75; lotus.add(p); });
      const base = new T.Mesh(new T.TorusGeometry(0.55, 0.05, 10, 40, Math.PI), gold); base.rotation.z = Math.PI; base.position.y = 0.05; lotus.add(base);
      const sp = sparkles(24, 0.9, 0xffe2a0, 0.12); sp.position.y = 0.4; g.add(sp);
      tick = t => { lotus.rotation.y = Math.sin(t * 0.9) * 0.7; lotus.scale.setScalar(1 + Math.sin(t * 2) * 0.04); sp.tick(t); };
    } else {
      const sh = new T.Mesh(new T.SphereGeometry(0.8, 40, 24), new T.MeshStandardMaterial({ color: 0xd9c29b, roughness: 0.7 })); sh.scale.set(1.25, 0.72, 0.75); g.add(sh);
      const k = new T.Mesh(new T.SphereGeometry(0.66, 40, 24), new T.MeshPhysicalMaterial({ color: 0x8fae3e, roughness: 0.45, clearcoat: 0.4 })); k.scale.set(1.2, 0.62, 0.62); k.position.z = 0.17; g.add(k);
      const fg = new T.Group(); fg.position.z = 0.6; g.add(fg); const eyes = face(fg, 0.07, 0, 1.0);
      tick = t => { g.rotation.z = Math.sin(t * 2.4) * 0.25; g.rotation.y = Math.sin(t * 1.1) * 0.5; g.position.y = Math.abs(Math.sin(t * 2.4)) * 0.12; const bl = ((t + 1.3) % 2.8) < 0.12 ? 0.15 : 1; eyes.forEach(e => e.scale.y = bl); };
    }
    cam.position.set(0, 0.5, 4.4); cam.lookAt(0, 0.05, 0);
    s.userData.tick = tick;
  } else if (kind === 'shape') { // constructor shape button
    const g = wholeBonbon({ shape: a, color: b, shell: c, finish: 'gloss', dust: 'none' }); s.add(g);
    const bb = bonbonGeo(a).boundingBox; g.position.y = -(bb.max.y) / 2;
    cam.position.set(0, 1.7, 3.6); cam.lookAt(0, 0, 0);
    s.userData.tick = t => { g.rotation.y = t * 0.8; };
  } else if (kind === 'cup') {  // kit cup: sauce / jam swirls, nuts and raisins jiggle
    const g = new T.Group(); s.add(g);
    const prof = [new T.Vector2(0, -0.6), new T.Vector2(0.55, -0.6), new T.Vector2(0.62, -0.55), new T.Vector2(0.78, 0.45), new T.Vector2(0.82, 0.5)];
    const cup = new T.Mesh(new T.LatheGeometry(prof, 48), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.38, side: T.DoubleSide, depthWrite: false }));
    cup.renderOrder = 2; g.add(cup);
    const rim = new T.Mesh(new T.TorusGeometry(0.8, 0.025, 8, 60), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.7 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.48; g.add(rim);
    const col = new T.Color(b);
    const liquid = /sous|qiyom|malina|olcha|sauce|jam|karamel/.test(a) && !/^(pista|bodom|yongoq|mayiz)$/.test(a);
    if (liquid) {
      const body = new T.Mesh(new T.LatheGeometry([new T.Vector2(0, -0.58), new T.Vector2(0.56, -0.58), new T.Vector2(0.72, 0.2), new T.Vector2(0, 0.2)], 48), choc(col, { roughness: 0.2 })); g.add(body);
      const sg = new T.CircleGeometry(0.72, 48, 0, Math.PI * 2); sg.rotateX(-Math.PI / 2); const surf = new T.Mesh(sg, choc(col, { roughness: 0.08, clearcoatRoughness: 0.02 })); surf.position.y = 0.2; g.add(surf);
      const swirl = new T.Mesh(new T.TorusGeometry(0.4, 0.035, 8, 60, Math.PI * 1.4), choc(col.clone().lerp(new T.Color(0xffffff), 0.35), { roughness: 0.1 })); swirl.rotation.x = Math.PI / 2; swirl.position.y = 0.215; g.add(swirl);
      const P0 = sg.attributes.position.array.slice();
      s.userData.tick = t => { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const x = P0[i * 3], z = P0[i * 3 + 2], r = Math.hypot(x, z); p.setY(i, Math.sin(r * 9 - t * 3) * 0.018 * r); } p.needsUpdate = true; sg.computeVertexNormals(); swirl.rotation.z = -t * 1.2; g.rotation.y = Math.sin(t * 0.8) * 0.3; };
    } else {
      const geoF = { pista: () => { const k = new T.SphereGeometry(0.13, 14, 10); k.scale(1, 0.75, 1.5); return k; }, bodom: () => { const k = new T.SphereGeometry(0.12, 14, 10); k.scale(0.75, 0.55, 1.7); return k; },
        yongoq: () => { const k = new T.IcosahedronGeometry(0.15, 2); const p = k.attributes.position; for (let i = 0; i < p.count; i++) { const v = new T.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(1 + 0.18 * Math.sin(v.x * 40) * Math.sin(v.z * 40)); p.setXYZ(i, v.x, v.y, v.z); } k.computeVertexNormals(); return k; },
        mayiz: () => { const k = new T.IcosahedronGeometry(0.1, 2); const p = k.attributes.position; for (let i = 0; i < p.count; i++) { const v = new T.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(1 + 0.15 * Math.sin(v.y * 70)); p.setXYZ(i, v.x, v.y * 0.8, v.z); } k.computeVertexNormals(); return k; } };
      const geo = (geoF[a] || geoF.bodom)(); let mat;
      if (a === 'pista') { const cl = []; for (let i = 0; i < geo.attributes.position.count; i++) { const y = geo.attributes.position.getY(i); const cc = new T.Color(0x8db33a).lerp(new T.Color(0x7a3550), Math.max(0, y * 6)); cl.push(cc.r, cc.g, cc.b); } geo.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); mat = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, clearcoat: 0.3 }); }
      else mat = new T.MeshPhysicalMaterial({ color: col, roughness: a === 'mayiz' ? 0.35 : 0.6, clearcoat: a === 'mayiz' ? 0.8 : 0.2 });
      const n = 16, im = new T.InstancedMesh(geo, mat, n), seeds = []; g.add(im);
      for (let i = 0; i < n; i++) { const ang = rnd() * 6.28, rr = Math.sqrt(rnd()) * 0.5; seeds.push([Math.cos(ang) * rr, -0.45 + (i / n) * 0.75, Math.sin(ang) * rr, rnd() * 6, rnd() * 6]); }
      const o = new T.Object3D();
      s.userData.tick = t => { seeds.forEach((q, i) => { const hop = Math.max(0, Math.sin(t * 3 + q[3])) * 0.06 * (q[1] > -0.05 ? 1 : 0.3); o.position.set(q[0], q[1] + hop, q[2]); o.rotation.set(q[3] + t * 0.3 * (i % 2 ? 1 : -1), q[4] + Math.sin(t + i) * 0.4, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; g.rotation.y = t * 0.5; };
    }
    const sh = blob(2, 0.6); sh.position.y = -0.62; s.add(sh);
    cam.position.set(0, 1.5, 3.3); cam.lookAt(0, -0.05, 0);
  }
  iconScenes.set(key, s); return s;
}


/* ---------------- frame loop: draw every visible piece into its rectangle ---------------- */
let prev = 0, lw = 0, lh = 0, slow = 0, fast = 0, idle = false;
const camAspect = (cam, a) => { if (Math.abs(cam.aspect - a) > 1e-3) { cam.aspect = a; cam.updateProjectionMatrix(); } };
function rectOf(el, vw, vh) {
  if (!el || !el.isConnected) return null;
  const r = el.getBoundingClientRect();
  if (r.width < 4 || r.height < 4 || r.bottom < -40 || r.top > vh + 40 || r.right < 0 || r.left > vw) return null;
  if (el.closest('.closed,[hidden],.rv:not(.in)')) return null;
  return r;
}
function draw(scene, cam, r, vh) {
  const x = r.left, y = vh - r.bottom, w = r.width, h = r.height;
  R.setViewport(x, y, w, h); R.setScissor(x, y, w, h); R.clear(false, true, true);
  camAspect(cam, w / h); R.render(scene, cam);
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - (prev || now)) / 1000); prev = now;
  if (D.hidden) return;
  const vw = D.documentElement.clientWidth, vh = innerHeight;
  if (vw !== lw || vh !== lh) { lw = vw; lh = vh; R.setSize(vw, vh, false); }
  let any = false; views.forEach(v => { if (!any && rectOf(v.mount, vw, vh)) any = true; }); if (!any) for (const el of icons) if (rectOf(el, vw, vh)) { any = true; break; }
  if (!any) { if (!idle) { idle = true; R.setScissorTest(false); R.clear(true, true, true); layer.style.visibility = 'hidden'; } return; }
  if (idle) { idle = false; layer.style.visibility = ''; }
  R.setScissorTest(false); R.clear(true, true, true); R.setScissorTest(true);
  views.forEach((v, k) => {
    const r = rectOf(v.mount, vw, vh); if (!r) return;
    try { v.t += dt; v.update(v.t, dt); draw(v.scene, v.camera, r, vh); } catch (e) { console.warn('3D', k, e); views.delete(k); v.mount && v.mount.classList.remove('has3d'); }
  });
  const ticked = new Set(), ts = now / 1000;
  icons.forEach(el => {
    const r = rectOf(el, vw, vh); if (!r) return;
    const key = el.dataset.b3i; let s;
    try { s = iconScene(key); } catch (e) { console.warn('icon', key, e); icons.delete(el); return; }
    if (!ticked.has(key)) { ticked.add(key); s.userData.tick && s.userData.tick(ts); }
    draw(s, s.userData.cam, r, vh);
    if (!el.classList.contains('on')) el.classList.add('on');
  });
  // keep it smooth on weaker graphics: lower the resolution a little if frames get slow, raise it back when there is room
  if (dt > 0.024) { slow++; fast = 0; } else if (dt < 0.0125) { fast++; slow = 0; }
  if (slow > 40 && PR > 0.75) { PR = Math.max(0.75, PR - 0.25); R.setPixelRatio(PR); R.setSize(vw, vh, false); slow = 0; }
  if (fast > 240 && PR < Math.min(W.devicePixelRatio || 1, 1.5)) { PR = Math.min(PR + 0.25, Math.min(W.devicePixelRatio || 1, 1.5)); R.setPixelRatio(PR); R.setSize(vw, vh, false); fast = 0; }
}
