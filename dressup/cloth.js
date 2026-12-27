/* Kids Quiz House dress-up: fabric you can design, and every piece of clothing as a soft 3D shape cut to fit any body.
   A "piece" is plain data: {id, c, c2, p, art}. c main colour, c2 second colour, p pattern, art the child's own drawing. */
import {T, mat, put, ball, rod, pill, ring, turned, flat, soft, SHAPES, deco, RAINBOW} from "../3d/kit.js";

/* ---------- shapes */
/* a tube of cloth: rows of [radius, height] from top to bottom, going round the body. a = 0 is the front. */
export function wrap(pts, {n = 44, zs = 1, wave = 0, amp = 0, tile = .3, from = 0, to = Math.PI * 2, dz = 0, twist = 0} = {}) {
  const R = pts.length, W = n + 1, pos = new Float32Array(R * W * 3), uv = new Float32Array(R * W * 2), idx = [], full = to - from > 6.2;
  let len = 0, big = 0; for (const p of pts) big = Math.max(big, p[0]);
  const rep = Math.max(1, Math.round(big * (to - from) * (1 + zs) / 2 / tile));
  for (let i = 0; i < R; i++) {
    const [r, y, w = 0, z0 = 0, zk = zs] = pts[i]; if (i) len += Math.hypot(r - pts[i - 1][0], y - pts[i - 1][1]);
    for (let j = 0; j < W; j++) {
      const a = from + (to - from) * j / n + twist * i, k = r * (1 + (wave ? Math.cos(a * wave) * amp * w : 0)), q = (i * W + j);
      pos[q * 3] = Math.sin(a) * k; pos[q * 3 + 1] = y; pos[q * 3 + 2] = Math.cos(a) * k * zk + dz + z0; uv[q * 2] = j / n * rep; uv[q * 2 + 1] = -len / tile;
      if (i < R - 1 && j < n) idx.push(q, q + W, q + 1, q + 1, q + W, q + W + 1);
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("uv", new T.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (full) { const m = g.attributes.normal; for (let i = 0; i < R; i++) { const a = i * W, b = a + n, x = m.getX(a) + m.getX(b), y = m.getY(a) + m.getY(b), z = m.getZ(a) + m.getZ(b), l = Math.hypot(x, y, z) || 1; m.setXYZ(a, x / l, y / l, z / l); m.setXYZ(b, x / l, y / l, z / l); } }
  return g;
}
export const row = (n, fn) => Array.from({length: n + 1}, (_, i) => fn(i / n));
/* join every still mesh that shares a material into one, so an old iPad has little to draw */
export function bake(root) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), by = new Map(), gone = [];
  root.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.userData.live) return; for (let p = o.parent; p && p !== root; p = p.parent) if (p.userData.live) return; const k = o.material; if (!by.has(k)) by.set(k, []); by.get(k).push(o); });
  for (const [m, list] of by) {
    if (list.length < 2) continue;
    let nv = 0, ni = 0; for (const o of list) { nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), v = new T.Vector3(), M = new T.Matrix4(); let a = 0, b = 0, cast = false;
    for (const o of list) {
      M.multiplyMatrices(inv, o.matrixWorld); const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, flip = M.determinant() < 0, Q = M.clone().invert().transpose(), e = Q.elements; cast = cast || o.castShadow;
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); P.set([v.x, v.y, v.z], (a + i) * 3); const x = n.getX(i), y = n.getY(i), z = n.getZ(i); v.set(e[0] * x + e[4] * y + e[8] * z, e[1] * x + e[5] * y + e[9] * z, e[2] * x + e[6] * y + e[10] * z).normalize(); N.set([v.x, v.y, v.z], (a + i) * 3); if (u) U.set([u.getX(i), u.getY(i)], (a + i) * 2); }
      const c = g.index ? g.index.count : p.count; for (let i = 0; i < c; i += 3) for (let k = 0; k < 3; k++) { const q = i + (flip ? 2 - k : k); I[b++] = a + (g.index ? g.index.getX(q) : q); }
      a += p.count; gone.push(o);
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); g.setAttribute("uv", new T.BufferAttribute(U, 2)); g.setIndex(new T.BufferAttribute(I, 1));
    const o = new T.Mesh(g, m); o.castShadow = cast; root.add(o);
  }
  for (const o of gone) { o.parent.remove(o); o.geometry.dispose(); }
  return root;
}
export const mul = (c, k) => "#" + new T.Color(c).multiplyScalar(k).getHexString();
export const blend = (c, d, k = .5) => "#" + new T.Color(c).lerp(new T.Color(d), k).getHexString();

/* ---------- fabric */
export const DYES = [["#ff7ab8", "Pink"], ["#e0457b", "Berry"], ["#e8392f", "Red"], ["#ff8a1f", "Orange"], ["#ffc531", "Yellow"], ["#8bd450", "Lime"], ["#2bb673", "Green"], ["#17c1b4", "Mint"],
  ["#7fd0ff", "Sky"], ["#1fa6e0", "Blue"], ["#2f49c8", "Navy"], ["#7b5cff", "Purple"], ["#c9a3ff", "Lilac"], ["#ffffff", "White"], ["#f3e3c8", "Cream"], ["#a86b3c", "Brown"], ["#8d93a8", "Grey"], ["#2b2b3d", "Black"]];
export const PATTERNS = [["plain", "Plain"], ["stripes", "Stripes"], ["dots", "Dots"], ["stars", "Stars"], ["hearts", "Hearts"], ["flowers", "Flowers"], ["checks", "Squares"], ["zigzag", "Zigzag"], ["rainbow", "Rainbow"], ["clouds", "Clouds"], ["scales", "Scales"], ["glitter", "Sparkle"]];
const N = 256;
function starPath(x, cx, cy, r, inn = .48) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * inn : r; x[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); }
function heartPath(x, cx, cy, r) { x.beginPath(); x.moveTo(cx, cy + r * .9); x.bezierCurveTo(cx - r * 1.5, cy - r * .1, cx - r * .8, cy - r * 1.2, cx, cy - r * .4); x.bezierCurveTo(cx + r * .8, cy - r * 1.2, cx + r * 1.5, cy - r * .1, cx, cy + r * .9); x.closePath(); }
export function stamp(x, kind, cx, cy, r, c) {
  x.fillStyle = c;
  if (kind === "star") { starPath(x, cx, cy, r); x.fill(); }
  else if (kind === "heart") { heartPath(x, cx, cy, r); x.fill(); }
  else if (kind === "flower") { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; x.beginPath(); x.arc(cx + Math.cos(a) * r * .55, cy + Math.sin(a) * r * .55, r * .42, 0, 7); x.fill(); } x.fillStyle = c === "#ffc531" ? "#ffffff" : "#ffc531"; x.beginPath(); x.arc(cx, cy, r * .32, 0, 7); x.fill(); }
  else if (kind === "smile") { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.fillStyle = "#2b2340"; for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * r * .35, cy - r * .2, r * .13, 0, 7); x.fill(); } x.strokeStyle = "#2b2340"; x.lineWidth = r * .13; x.lineCap = "round"; x.beginPath(); x.arc(cx, cy + r * .02, r * .5, .35, Math.PI - .35); x.stroke(); }
  else if (kind === "bolt") { x.beginPath(); [[.25, -1], [-.55, .15], [-.05, .15], [-.25, 1], [.6, -.25], [.08, -.25]].forEach(([a, b], i) => x[i ? "lineTo" : "moveTo"](cx + a * r, cy + b * r)); x.closePath(); x.fill(); }
  else { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
}
/* draw a design (the child's own strokes and stamps) so that it repeats with no seams */
export function drawArt(x, art, size = N) {
  if (!art || !art.length) return; const k = size / 256;
  for (const op of art) for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) {
    if (op[0] === "l") { const p = op[3]; let a = 999, b = -999, c = 999, d = -999; for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); b = Math.max(b, p[i]); c = Math.min(c, p[i + 1]); d = Math.max(d, p[i + 1]); } const w = op[2]; if (b + ox < -w || a + ox > 256 + w || d + oy < -w || c + oy > 256 + w) continue;
      x.strokeStyle = x.fillStyle = op[1]; x.lineWidth = w * k; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo((p[0] + ox) * k, (p[1] + oy) * k); if (p.length < 3) x.lineTo((p[0] + ox + .1) * k, (p[1] + oy) * k); for (let i = 2; i < p.length; i += 2) x.lineTo((p[i] + ox) * k, (p[i + 1] + oy) * k); x.stroke(); }
    else { const [, kind, c, r, cx, cy] = op; if (cx + ox < -r || cx + ox > 256 + r || cy + oy < -r || cy + oy > 256 + r) continue; stamp(x, kind, (cx + ox) * k, (cy + oy) * k, r * k, c); }
  }
}
export function paintCloth(x, {c, c2, p, art}, n = N) {
  const k = n / 256; x.save(); x.scale(k, k); x.fillStyle = c; x.fillRect(0, 0, 256, 256); x.fillStyle = c2; x.strokeStyle = c2;
  const four = (fn) => { fn(64, 64); fn(192, 192); }, wrapAt = (fn) => { for (const a of [-256, 0, 256]) for (const b of [-256, 0, 256]) { x.save(); x.translate(a, b); fn(); x.restore(); } };
  if (p === "stripes") for (let i = 0; i < 4; i++) x.fillRect(0, i * 64 + 16, 256, 32);
  if (p === "dots") for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { x.beginPath(); x.arc(i * 64 + 32, j * 64 + 32, 19, 0, 7); x.fill(); }
  if (p === "stars") four((a, b) => { stamp(x, "star", a, b, 44, c2); stamp(x, "star", a + 128 > 256 ? a - 128 : a + 128, b, 20, c2); });
  if (p === "hearts") four((a, b) => { stamp(x, "heart", a, b, 38, c2); stamp(x, "heart", a + 128 > 256 ? a - 128 : a + 128, b, 18, c2); });
  if (p === "flowers") four((a, b) => { stamp(x, "flower", a, b, 46, c2); stamp(x, "dot", a + 128 > 256 ? a - 128 : a + 128, b, 11, c2); });
  if (p === "checks") for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) x.fillRect(i * 64, j * 64, 64, 64);
  if (p === "zigzag") { x.lineWidth = 24; x.lineJoin = "miter"; for (let r = -1; r < 5; r++) { x.beginPath(); for (let i = -1; i <= 9; i++) x[i < 0 ? "moveTo" : "lineTo"](i * 32, r * 64 + 32 + (i % 2 ? 20 : -20)); x.stroke(); } }
  if (p === "rainbow") RAINBOW.slice(0, 6).forEach((q, i) => { x.fillStyle = q; x.fillRect(0, i * 256 / 6, 256, 44); });
  if (p === "clouds") wrapAt(() => { for (const [a, b, s] of [[70, 80, 1], [200, 200, .8]]) for (const [dx, dy, r] of [[-34, 6, 22], [0, -8, 32], [34, 6, 24], [0, 14, 22]]) { x.beginPath(); x.arc(a + dx * s, b + dy * s, r * s, 0, 7); x.fill(); } });
  if (p === "scales") { x.lineWidth = 7; for (let r = -1; r < 6; r++) for (let i = -1; i < 6; i++) { x.beginPath(); x.arc(i * 64 + (r % 2 ? 32 : 0), r * 42.67, 32, 0, Math.PI); x.stroke(); } }
  if (p === "glitter") { let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 240; i++) { x.fillStyle = i % 3 ? "#ffffff" : c2; x.globalAlpha = .35 + rnd() * .65; const a = rnd() * 250 + 3, b = rnd() * 250 + 3, r = 1.2 + rnd() * 3; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } x.globalAlpha = 1; }
  x.restore(); drawArt(x, art, n);
}
export function clothTexture(piece, n = N) {
  const c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d"); paintCloth(x, piece, n);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.userData = {canvas: c}; return t;
}

/* ---------- the wardrobe. Each make(k) gets: k.d body sizes, k.J joints to hang things on, k.f main fabric, k.g second colour, k.u the body's own thickness as a ruler. */
const TAU = Math.PI * 2;
const M = (k, joint, geo, m, x, y, z, s) => { const o = put(k.on(joint), geo, typeof m === "string" ? k.m(m) : m, x, y, z, s); o.receiveShadow = true; return o; };
/* cloth that follows the body from height a up to height b (0 hips, 1 neck) */
function torso(k, a, b, off, o = {}) { const d = k.d, pts = row(o.rows || 18, (i) => { const t = b + (a - b) * i; return [d.bodyR(t) + k.u * off + (o.flare ? k.u * o.flare * i * i : 0), t * d.Th, i * i, 0, d.zAt(t)]; }); return M(k, "chest", wrap(pts, {zs: d.zs, tile: k.tile, ...o}), o.m || k.f); }
function hem(k, joint, r, y, w, m = k.g, zs = k.d.zAt(y / k.d.Th), z = 0) { const g = new T.TorusGeometry(r, w * k.u, 8, 40); const o = M(k, joint, g, m, 0, y, z, [1, zs, 1]); o.rotation.x = Math.PI / 2; return o; }
/* a skirt hanging from the waist */
function skirt(k, len, flare, o = {}) {
  const d = k.d, y0 = (o.top ?? .42) * d.Th, r0 = d.bodyR(o.top ?? .42) + k.u * (o.off ?? .1), r1 = r0 + flare, bell = o.bell ?? .6;
  const pts = row(o.rows || 16, (i) => [r0 + (r1 - r0) * Math.pow(i, bell), y0 - len * i, i]);
  const g = M(k, "skirt", wrap(pts, {zs: d.zs + (1 - d.zs) * .7, n: o.n || 64, wave: o.wave || 0, amp: o.amp || 0, tile: k.tile}), o.m || k.f);
  if (o.hem !== false) { const hp = row(2, (i) => [r1 + k.u * .02, y0 - len + k.u * (.16 - i * .2), 1]); M(k, "skirt", wrap(hp, {zs: d.zs + (1 - d.zs) * .7, n: o.n || 64, wave: o.wave || 0, amp: o.amp || 0}), o.trim || k.g); }
  k.long = Math.max(k.long || 0, len / d.L); return g;
}
const sides = (fn) => { fn("L", -1); fn("R", 1); };
/* sleeves: how is how far down the arm they go (1 = elbow, 2 = wrist) */
function sleeves(k, how, off = .1, o = {}) {
  const d = k.d; sides((s) => {
    const top = d.armR + k.u * off, up = Math.min(1, how), end = o.end ?? .02;
    M(k, "arm" + s, wrap([...row(5, (i) => [top * Math.sin(i * 1.4), d.armR * .12 + top * .92 * Math.cos(i * 1.4)]), ...row(7, (i) => [top * (1 + (o.puff || 0) * Math.sin(i * Math.PI)) + k.u * end * i, -d.armA * up * i])], {n: 22, tile: k.tile}), o.m || k.f);
    const r = top + k.u * end; if (how <= 1) { if (o.cuff !== false) hem(k, "arm" + s, r, -d.armA * up, .035, o.cuff || k.g, 1); }
    else { const q = how - 1; M(k, "elbow" + s, ball(r * .99, 14), o.m || k.f, 0, 0, 0); M(k, "elbow" + s, wrap([[r * .7, d.armR * .75], [r, d.armR * .35], ...row(6, (i) => [r + (o.bell || 0) * k.u * i * i, -d.armB * q * i])], {n: 22, tile: k.tile}), o.m || k.f); if (o.cuff !== false) hem(k, "elbow" + s, r + (o.bell || 0) * k.u, -d.armB * q, .045, o.cuff || k.g, 1); }
  });
}
/* trouser legs: how 1 = knee, 2 = ankle */
function legs(k, how, off = .12, o = {}) {
  const d = k.d; sides((s) => {
    const r = d.legR + k.u * off, up = Math.min(1, how);
    M(k, "leg" + s, wrap([[r * .5, d.legR * .9], [r * 1.02, d.legR * .35], ...row(6, (i) => [r + k.u * (o.end || 0) * i * (how <= 1 ? 1 : .4), -d.legA * up * i])], {n: 22, tile: k.tile, zs: 1.1}), o.m || k.f);
    if (how <= 1) { if (o.cuff !== false) hem(k, "leg" + s, r + k.u * (o.end || 0), -d.legA * up, .035, o.cuff || k.g, 1); }
    else { const q = how - 1, r2 = r + k.u * (o.end || 0) * .4; M(k, "knee" + s, ball(r2 * .99, 14), o.m || k.f, 0, 0, 0); M(k, "knee" + s, wrap([[r2 * .8, d.legR * .6], [r2, d.legR * .25], ...row(7, (i) => [r2 + k.u * ((o.end || 0) * .6 * i + (o.bell || 0) * i * i), -d.legB * q * i])], {n: 22, tile: k.tile}), o.m || k.f); if (o.cuff !== false) hem(k, "knee" + s, r2 + k.u * ((o.end || 0) * .6 + (o.bell || 0)), -d.legB * q, .05, o.cuff || k.g, 1); }
  });
}
const collar = (k, m = k.g, w = .07, t = .985) => hem(k, "chest", k.d.bodyR(t) + k.u * .05, t * k.d.Th, w, m);
const front = (k, t, off = .1) => (k.d.bodyR(t) + k.u * off) * k.d.zAt(t);
function badge(k, shape, t, s, m = k.g, x = 0) { const o = M(k, "chest", flat(SHAPES[shape](), .16, .08), m, x * k.u, t * k.d.Th, front(k, t, .1), s * k.u); o.rotation.x = -.06; return o; }
function buttons(k, ts, m = k.g, off = .1) { for (const t of ts) M(k, "chest", ball(.055 * k.u, 10), m, 0, t * k.d.Th, front(k, t, off), [1, 1, .6]); }
function petals(k, n, len, w, m, tilt, y = .42) { for (let i = 0; i < n; i++) { const a = i / n * TAU, h = k.on("skirt"), p = new T.Group(), r = k.d.bodyR(y) * .8; p.position.set(Math.sin(a) * r, y * k.d.Th, Math.cos(a) * r * k.d.zs); p.rotation.set(0, a, 0); const q = put(p, ball(1, 14), m, 0, -len * .48, len * tilt, [w, len * .56, w * .22]); q.rotation.x = -tilt * 1.05; q.receiveShadow = true; h.add(p); } k.long = Math.max(k.long || 0, len / k.d.L); }
function wings(k, kind, c, s = 1) {
  const m = new T.MeshStandardMaterial({color: c, roughness: .25, transparent: true, opacity: kind === "bee" ? .6 : .92, side: T.DoubleSide}); k.own.push(m); const J = k.on("chest");
  for (const e of [-1, 1]) { const p = new T.Group(); p.userData.live = 1; p.position.set(e * .12 * k.u, .72 * k.d.Th, -front(k, .7, .16)); J.add(p);
    if (kind === "bee") { for (const [a, l] of [[.6, 1.5], [-.35, 1.1]]) { const w = put(p, ball(1, 18), m, e * l * .5 * k.u * s, a * k.u * .8 * s, -.12 * k.u, [l * .55 * k.u * s, .34 * k.u * s, .03 * k.u]); w.rotation.z = e * a * .9; } }
    else { const w = put(p, flat(SHAPES.wing(), .03, .03), m, 0, 0, 0, [e * 1.45 * k.u * s, 1.45 * k.u * s, k.u]); w.castShadow = true; for (const [x, y, r] of [[.75, .55, .16], [.45, .3, .1], [.6, -.5, .12]]) put(p, ball(1, 12), k.g, e * x * 1.45 * k.u * s, y * 1.45 * k.u * s, .05 * k.u, [r * 1.45 * k.u * s, r * 1.45 * k.u * s, .05 * k.u]); }
    k.swing.push((t, go) => { p.rotation.y = e * (-.12 - Math.sin(t * (kind === "bee" ? 26 : 3.2 + go * 7)) * (kind === "bee" ? .28 : .3)); });
  }
}
function capeOn(k, m, len = 1.15, trim) {
  const d = k.d, p = new T.Group(); p.userData.live = 1; p.position.set(0, .93 * d.Th, 0); k.on("chest").add(p); const r = d.bodyR(.93) + k.u * .1, L = d.Th * .93 + d.L * (len - .5);
  const g = wrap(row(14, (i) => [r + k.u * (.75 * Math.sin(Math.min(1, i * 3) * 1.57) + .55 * i), -L * i, i]), {zs: d.zs, from: Math.PI * .52, to: Math.PI * 1.48, n: 34, wave: 9, amp: .05, tile: k.tile}); const o = put(p, g, m); o.receiveShadow = true;
  if (trim) { const c = put(k.on("chest"), new T.TorusGeometry(d.bodyR(.95) + k.u * .12, .07 * k.u, 8, 32), trim, 0, .95 * d.Th, 0, [1, d.zs, 1]); c.rotation.x = Math.PI / 2; }
  k.swing.push((t, go) => { p.rotation.x = .06 + go * .55 + Math.sin(t * (2 + go * 7)) * (.02 + go * .06); });
}
const suit = (k, off = .08, o = {}) => { torso(k, -.12, 1, off); sleeves(k, 2, off * .8, {cuff: o.cuff ?? false}); legs(k, 2, off, {cuff: o.cuff ?? false}); };
const boot = (k, h, m, sole = "#2b2b3d", o = {}) => sides((s) => { const d = k.d, r = d.legR * .82 + k.u * .1; M(k, "knee" + s, wrap(row(6, (i) => [r + k.u * (.08 * (1 - i)), -d.legB + h * d.legB * (1 - i)]), {n: 22, tile: k.tile}), m); hem(k, "knee" + s, r + k.u * .1, -d.legB + h * d.legB, .06, o.top || k.g, 1); foot(k, s, m, sole, o); });
/* the shape of a shoe */
function foot(k, s, m, sole, o = {}) { const d = k.d, w = d.legR * (o.w || 1.12), l = d.legR * (o.l || 1.95), z = d.legR * .62; M(k, "foot" + s, ball(1, 20), m, 0, d.legR * .32, z, [w, d.legR * (o.h || .82), l]); if (sole) M(k, "foot" + s, ball(1, 20), sole, 0, -d.legR * .16, z, [w * 1.07, d.legR * .3, l * 1.05]); }
const H = (k) => k.on("head");

/* puffy shorts under a petal skirt */
const bloom = (k) => { torso(k, -.13, .44, .1); legs(k, .42, .2, {end: .1}); };

export const WARDROBE = {
  dress: {n: "Dresses", say: "Dresses", items: [
    ["sun", "Sundress", "#ffc531", "#ffffff", "flowers", (k) => { torso(k, .4, .9, .1); for (const e of [-1, 1]) { const g = new T.TorusGeometry(k.d.Th * .15, .06 * k.u, 8, 20, Math.PI); const o = M(k, "chest", g, k.f, e * k.d.bodyR(.9) * .62, .86 * k.d.Th, 0); o.rotation.y = Math.PI / 2; } skirt(k, k.d.L * .62, k.u * 1.0, {wave: 10, amp: .05}); hem(k, "chest", k.d.bodyR(.42) + k.u * .11, .42 * k.d.Th, .07); }],
    ["party", "Party dress", "#ff7ab8", "#ffd9ea", "plain", (k) => { torso(k, .4, 1, .1); sleeves(k, .55, .16, {puff: .55}); collar(k); for (let i = 0; i < 3; i++) skirt(k, k.d.L * (.68 - i * .19), k.u * (1.5 - i * .35), {wave: 12, amp: .07, off: .12 + i * .03, m: i % 2 ? k.g : k.f, trim: i % 2 ? k.f : k.g}); const b = deco("bow", k.p.c2); b.scale.setScalar(.34 * k.u); b.position.set(0, .42 * k.d.Th, front(k, .42, .16)); k.on("chest").add(b); }],
    ["gown", "Ball gown", "#7b5cff", "#ffe08a", "glitter", (k) => { torso(k, .4, .96, .1); sleeves(k, .4, .2, {puff: .7}); skirt(k, k.d.L * 1.32, k.u * 2.1, {wave: 9, amp: .06, bell: .5}); skirt(k, k.d.L * .5, k.u * 1.25, {wave: 6, amp: .12, off: .16, bell: .5, m: k.g, trim: k.f}); hem(k, "chest", k.d.bodyR(.42) + k.u * .12, .42 * k.d.Th, .08); badge(k, "heart", .72, .2); }],
    ["pinafore", "Pinafore", "#1fa6e0", "#ffffff", "plain", (k) => { const w = k.m("#ffffff"); torso(k, .3, 1, .07, {m: w}); sleeves(k, .6, .1, {m: w, cuff: k.f}); torso(k, .4, .8, .13, {from: -1, to: 1, n: 20}); for (const e of [-1, 1]) { const o = M(k, "chest", new T.TorusGeometry(k.d.Th * .33, .08 * k.u, 6, 22, Math.PI), k.f, e * k.d.bodyR(.85) * .5, .66 * k.d.Th, 0, [k.d.zs * .92, 1.02, 1]); o.rotation.y = Math.PI / 2; M(k, "chest", ball(.09 * k.u, 12), "#ffc531", e * k.d.bodyR(.8) * .46, .76 * k.d.Th, front(k, .78, .1), [1, 1, .6]); } skirt(k, k.d.L * .58, k.u * .95, {wave: 14, amp: .035}); M(k, "chest", soft(.5 * k.u, .4 * k.u, .08 * k.u, .06 * k.u), k.g, 0, .56 * k.d.Th, front(k, .58, .17)); }],
    ["cosy", "Cosy dress", "#17c1b4", "#fff0b8", "zigzag", (k) => { torso(k, .3, 1, .13); sleeves(k, 1.9, .13); collar(k, k.g, .12); skirt(k, k.d.L * .55, k.u * .55, {off: .13, bell: .9}); }],
    ["petal", "Petal dress", "#ff8a1f", "#ffd23f", "plain", (k) => { torso(k, .4, .92, .1); for (const e of [-1, 1]) for (let i = 0; i < 3; i++) { const o = M(k, "arm" + (e < 0 ? "L" : "R"), ball(1, 14), i % 2 ? k.g : k.f, e * .1 * k.u, .02 * k.u, (i - 1) * .3 * k.u, [.42 * k.u, .16 * k.u, .3 * k.u]); o.rotation.z = -e * .6; } bloom(k); petals(k, 9, k.d.L * .78, k.u * .62, k.f, .5); petals(k, 9, k.d.L * .52, k.u * .5, k.g, .62, .44); hem(k, "chest", k.d.bodyR(.43) + k.u * .1, .43 * k.d.Th, .09, k.m("#2bb673")); }],
    ["lehenga", "Lehenga", "#e0457b", "#ffc531", "flowers", (k) => { torso(k, .3, .96, .1); sleeves(k, .75, .1); collar(k, k.g, .06, .95); skirt(k, k.d.L * 1.22, k.u * 1.75, {wave: 16, amp: .035, bell: .75}); hem(k, "chest", k.d.bodyR(.42) + k.u * .13, .42 * k.d.Th, .1); const pts = [[-.95, .9, -.35], [-.7, 1.0, .35], [-.1, .74, 1.02], [.6, .5, 1.0], [1.05, .34, .3], [1.1, .1, -.35]].map(([x, y, z]) => new T.Vector3(x * k.d.bodyR(Math.min(.8, y)) * 1.14, y * k.d.Th, z * k.d.bodyR(.6) * k.d.zs * 1.14 + z * .04 * k.u)); const c = new T.CatmullRomCurve3(pts); for (const q of [-1, 0, 1]) M(k, "chest", new T.TubeGeometry(c, 26, .12 * k.u, 8), q ? k.g : k.m(blend(k.p.c2, "#ff8a1f", .4)), 0, q * .13 * k.u, 0); }],
    ["tutudress", "Ballet dress", "#c9a3ff", "#ffffff", "plain", (k) => { torso(k, -.1, .9, .08); for (const e of [-1, 1]) { const o = M(k, "chest", new T.TorusGeometry(k.d.Th * .15, .05 * k.u, 8, 20, Math.PI), k.g, e * k.d.bodyR(.9) * .62, .86 * k.d.Th, 0); o.rotation.y = Math.PI / 2; } bloom(k); const net = k.net(k.p.c), net2 = k.net(k.p.c2); for (let i = 0; i < 4; i++) skirt(k, k.d.L * (.16 + i * .07), k.u * (2 - i * .12), {wave: 18, amp: .06, bell: .75, top: .32, m: i % 2 ? net2 : net, hem: false}); }],
  ]},
  top: {n: "Tops", say: "Tops", items: [
    ["tee", "T-shirt", "#1fa6e0", "#ffffff", "plain", (k) => { torso(k, k.tuck ? .36 : -.02, 1, .09, {flare: k.tuck ? 0 : .06}); sleeves(k, .72, .11, {end: .07}); collar(k); badge(k, "star", .6, .34); }],
    ["jumper", "Jumper", "#e0457b", "#ffe3ee", "hearts", (k) => { torso(k, -.02, 1, .16); sleeves(k, 1.95, .15); collar(k, k.g, .12); hem(k, "chest", k.d.bodyR(0) + k.u * .15, -.02 * k.d.Th, .1); }],
    ["hoodie", "Hoodie", "#7b5cff", "#ffc531", "plain", (k) => { torso(k, -.04, 1, .18); sleeves(k, 1.95, .16); hem(k, "chest", k.d.bodyR(0) + k.u * .16, -.04 * k.d.Th, .11); const h = M(k, "chest", wrap(row(9, (i) => [k.u * (.5 + .5 * Math.sin(.4 + i * 2.2)), k.d.Th * 1.05 - i * .62 * k.u]), {zs: .8, from: 1.2, to: TAU - 1.2, n: 26}), k.f, 0, 0, -.1 * k.u); h.rotation.x = .25; collar(k, k.f, .16, .99); M(k, "chest", soft(1.15 * k.u, .52 * k.u, .12 * k.u, .1 * k.u), k.g, 0, .24 * k.d.Th, front(k, .24, .2)); for (const e of [-1, 1]) M(k, "chest", pill(.03 * k.u, .34 * k.u, 6), "#ffffff", e * .2 * k.u, .8 * k.d.Th, front(k, .8, .2)); }],
    ["summer", "Summer top", "#ff8a1f", "#fff0b8", "stripes", (k) => { torso(k, k.tuck ? .36 : .06, .9, .09); for (const e of [-1, 1]) { const o = M(k, "chest", new T.TorusGeometry(k.d.Th * .15, .1 * k.u, 8, 20, Math.PI), k.f, e * k.d.bodyR(.9) * .62, .86 * k.d.Th, 0); o.rotation.y = Math.PI / 2; } const y = .14; if (!k.tuck) M(k, "chest", wrap(row(5, (i) => [k.d.bodyR(y) + k.u * (.1 + .3 * i), (y - .16 * i) * k.d.Th, i]), {zs: k.d.zs, wave: 12, amp: .08, n: 64}), k.g); }],
    ["shirt", "Shirt", "#7fd0ff", "#2f49c8", "checks", (k) => { torso(k, k.tuck ? .36 : -.06, 1, .11, {flare: k.tuck ? 0 : .05}); sleeves(k, 1.95, .11); for (const e of [-1, 1]) { const o = M(k, "chest", soft(.5 * k.u, .26 * k.u, .09 * k.u, .07 * k.u), "#ffffff", e * .27 * k.u, .97 * k.d.Th, front(k, .95, .1)); o.rotation.set(-.6, e * .35, e * -.45); } buttons(k, k.tuck ? [.52, .74] : [.14, .34, .54, .74], k.m("#ffffff"), .13); }],
    ["jacket", "Jacket", "#2f49c8", "#ffc531", "plain", (k) => { torso(k, .02, 1, .07, {m: k.m("#ffffff")}); torso(k, .02, 1, .2, {from: .42, to: TAU - .42, n: 40}); sleeves(k, 1.9, .17); for (const e of [-1, 1]) { const o = M(k, "chest", soft(.3 * k.u, .75 * k.u, .1 * k.u, .08 * k.u), k.g, e * .46 * k.u, .8 * k.d.Th, front(k, .8, .16)); o.rotation.z = e * .32; } collar(k, k.g, .13, .99); hem(k, "chest", k.d.bodyR(.02) + k.u * .19, .02 * k.d.Th, .08, k.f); for (const e of [-1, 1]) M(k, "chest", ball(.06 * k.u, 10), k.g, e * .62 * k.u, .36 * k.d.Th, front(k, .36, .1)); }],
    ["kurta", "Kurta", "#2bb673", "#ffe08a", "plain", (k) => { torso(k, .2, 1, .17); sleeves(k, 1.85, .14); collar(k, k.g, .1, 1); skirt(k, k.d.L * .62, k.u * .3, {top: .3, off: .175, bell: 1}); M(k, "chest", soft(.24 * k.u, .52 * k.d.Th, .07 * k.u, .05 * k.u), k.g, 0, .72 * k.d.Th, front(k, .72, .16)); buttons(k, [.55, .68, .81], k.m("#ffffff"), .22); }],
    ["knit", "Wrap top", "#c9a3ff", "#ffffff", "plain", (k) => { torso(k, .14, .98, .1); sleeves(k, 1.5, .11, {bell: .3}); const o = M(k, "chest", new T.TorusGeometry(k.d.bodyR(.5) + k.u * .1, .09 * k.u, 8, 36), k.g, 0, .62 * k.d.Th, 0, [1, k.d.zs, 1]); o.rotation.set(Math.PI / 2, .38, 0); hem(k, "chest", k.d.bodyR(.36) + k.u * .12, .36 * k.d.Th, .1); }],
  ]},
  bottom: {n: "Skirts and pants", say: "Skirts and pants", items: [
    ["twirl", "Twirly skirt", "#e0457b", "#ffffff", "dots", (k) => { skirt(k, k.d.L * .62, k.u * 1.35, {wave: 12, amp: .07}); k.under || hem(k, "chest", k.d.bodyR(.42) + k.u * .1, .42 * k.d.Th, .1); }],
    ["jeans", "Jeans", "#2f6fc8", "#ffc531", "plain", (k) => { torso(k, -.13, .42, .12); legs(k, 1.88, .13, {cuff: k.m("#bcd9f7"), end: .04}); if (k.under) return; hem(k, "chest", k.d.bodyR(.42) + k.u * .1, .42 * k.d.Th, .08, k.f); M(k, "chest", ball(.07 * k.u, 10), k.g, 0, .4 * k.d.Th, front(k, .4, .18)); for (const e of [-1, 1]) { const o = M(k, "chest", new T.TorusGeometry(.26 * k.u, .025 * k.u, 6, 14, Math.PI * .55), k.g, e * .55 * k.u, .38 * k.d.Th, front(k, .3, 0)); o.rotation.set(0, e * .5, Math.PI * (e < 0 ? 1.4 : 1.05)); } }],
    ["shorts", "Shorts", "#ff8a1f", "#ffffff", "plain", (k) => { torso(k, -.13, .42, .12); legs(k, .72, .17, {end: .1}); k.under || hem(k, "chest", k.d.bodyR(.42) + k.u * .11, .42 * k.d.Th, .1); }],
    ["tutu", "Tutu", "#ff7ab8", "#ffe3ee", "plain", (k) => { const a = k.net(k.p.c), b = k.net(k.p.c2); bloom(k); for (let i = 0; i < 4; i++) skirt(k, k.d.L * (.42 - i * .06), k.u * (1.55 + i * .1), {wave: 16, amp: .07, m: i % 2 ? b : a, hem: false, bell: .65}); k.under || hem(k, "chest", k.d.bodyR(.42) + k.u * .1, .42 * k.d.Th, .13, k.f); }],
    ["leggings", "Leggings", "#7b5cff", "#ffd23f", "stars", (k) => { torso(k, -.13, .42, .08); legs(k, 1.9, .06); }],
    ["wide", "Floaty pants", "#17c1b4", "#ffffff", "plain", (k) => { torso(k, -.13, .42, .13); legs(k, 1.95, .16, {end: .25, bell: .35}); k.under || hem(k, "chest", k.d.bodyR(.42) + k.u * .12, .42 * k.d.Th, .11); }],
    ["maxi", "Long skirt", "#2bb673", "#ffe08a", "flowers", (k) => { skirt(k, k.d.L * 1.22, k.u * 1.15, {wave: 10, amp: .05, bell: .8}); k.under || hem(k, "chest", k.d.bodyR(.42) + k.u * .1, .42 * k.d.Th, .1); }],
    ["dungarees", "Dungarees", "#ffc531", "#ffffff", "plain", (k) => { k.over = 1; torso(k, -.13, .44, .2); legs(k, 1.85, .16, {end: .05}); torso(k, .42, .78, .2, {from: -.85, to: .85, n: 18}); for (const e of [-1, 1]) { const o = M(k, "chest", new T.TorusGeometry(k.d.Th * .34, .08 * k.u, 6, 24, Math.PI), k.f, e * k.d.bodyR(.85) * .5, .66 * k.d.Th, 0, [k.d.zs * 1.06, 1.1, 1]); o.rotation.y = Math.PI / 2; M(k, "chest", ball(.09 * k.u, 12), "#ff7ab8", e * .42 * k.u, .74 * k.d.Th, front(k, .76, .22), [1, 1, .6]); } M(k, "chest", soft(.62 * k.u, .42 * k.u, .08 * k.u, .06 * k.u), k.g, 0, .58 * k.d.Th, front(k, .6, .25)); }],
  ]},
  costume: {n: "Costumes", say: "Costumes", items: [
    ["hero", "Superhero", "#e8392f", "#ffc531", "plain", (k) => { suit(k, .08); hem(k, "chest", k.d.bodyR(.34) + k.u * .1, .34 * k.d.Th, .13); badge(k, "star", .68, .42); capeOn(k, k.m("#2f49c8"), 1.2, k.g); k.shoe || boot(k, .55, k.g, "#c98a10"); sides((s) => M(k, "elbow" + s, wrap(row(3, (i) => [k.d.armR + k.u * (.16 - .05 * i), -k.d.armB * (.45 + .45 * i)]), {n: 20}), k.g)); }],
    ["space", "Astronaut", "#ffffff", "#ff8a1f", "plain", (k) => { torso(k, -.13, 1, .24); sleeves(k, 1.9, .24, {cuff: k.g}); legs(k, 1.85, .24, {cuff: k.g}); hem(k, "chest", k.d.bodyR(.4) + k.u * .24, .4 * k.d.Th, .08); M(k, "chest", soft(.85 * k.u, .6 * k.u, .2 * k.u, .1 * k.u), "#dfe6f3", 0, .64 * k.d.Th, front(k, .64, .28)); [["#e8392f", -.25], ["#ffc531", 0], ["#2bb673", .25]].forEach(([c, x]) => M(k, "chest", ball(.08 * k.u, 12), c, x * k.u, .68 * k.d.Th, front(k, .64, .42))); M(k, "chest", soft(1.2 * k.u, 1.5 * k.u, .6 * k.u, .2 * k.u), "#c9d3e6", 0, .62 * k.d.Th, -front(k, .6, .5)); if (!k.hat) { const g = new T.MeshStandardMaterial({color: "#cfeaff", roughness: .04, transparent: true, opacity: .2, depthWrite: false}); k.own.push(g); const o = put(H(k), ball(1.42, 40), g, 0, .02, 0); o.castShadow = false; o.userData.live = 1; const c = put(H(k), ring(1.0, .13, 44), k.g, 0, -1.02, 0); c.rotation.x = Math.PI / 2; } k.shoe || boot(k, .4, k.m("#dfe6f3"), "#8d93a8", {w: 1.3}); }],
    ["fairy", "Fairy", "#8bd450", "#ff7ab8", "plain", (k) => { torso(k, .36, .95, .1); sleeves(k, .35, .14, {puff: .8, m: k.g, cuff: k.f}); bloom(k); petals(k, 10, k.d.L * .6, k.u * .55, k.f, .75); petals(k, 10, k.d.L * .42, k.u * .42, k.g, .9, .45); wings(k, "fly", blend(k.p.c2, "#ffffff", .55), 1.6); if (!k.hat) for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 2.5, f = deco("flower", RAINBOW[i]); f.scale.setScalar(.24); f.position.set(Math.sin(a) * 1.06, .56, Math.cos(a) * 1.0); f.rotation.y = a; H(k).add(f); } if (!k.hand) k.hold = "wand"; }],
    ["dino", "Dinosaur", "#2bb673", "#ffc531", "scales", (k) => { suit(k, .18); const belly = M(k, "chest", ball(1, 26), k.g, 0, .42 * k.d.Th, front(k, .42, -.42), [.78 * k.u, .44 * k.d.Th, .72 * k.u]); belly.castShadow = false; const tail = new T.Group(); tail.userData.live = 1; tail.position.set(0, .02 * k.d.Th, -k.d.bodyR(.1) * k.d.zs * .8); k.on("hips").add(tail); let y = 0, z = 0; for (let i = 0; i < 6; i++) { const r = k.u * (.62 - i * .1); put(tail, ball(1, 16), k.f, 0, y, z, [r, r, r * 1.35]); const c = put(tail, new T.ConeGeometry(r * .4, r * .9, 8), k.g, 0, y + r * 1.15, z - r * .2); c.rotation.x = -.4; z -= r * 1.05; y += (i - 2) * k.u * .09; } k.swing.push((t, go) => { tail.rotation.y = Math.sin(t * (2 + go * 8)) * (.14 + go * .2); }); for (let i = 0; i < 4; i++) { const c = M(k, "chest", new T.ConeGeometry(.2 * k.u, .45 * k.u, 8), k.g, 0, (.25 + i * .22) * k.d.Th, -front(k, .25 + i * .22, .32)); c.rotation.x = -1.35; }
      if (!k.hat) { const q = H(k); put(q, wrap(row(12, (i) => [1.19 * Math.sin(.05 + i * 2.1), 1.19 * Math.cos(.05 + i * 2.1)]), {from: .98, to: TAU - .98, n: 44, tile: .9}), k.f); put(q, wrap(row(6, (i) => [1.19 * Math.sin(.02 + i * .85), 1.19 * Math.cos(.02 + i * .85)]), {from: -.99, to: .99, n: 30, tile: .9}), k.f); for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 1.7; const c = put(q, new T.ConeGeometry(.085, .2, 6), "#ffffff", Math.sin(a) * .93, .72, Math.cos(a) * .93); c.rotation.x = Math.PI; } for (let i = 0; i < 4; i++) { const a = .1 + i * .55, c = put(q, new T.ConeGeometry(.17, .38, 8), k.g, 0, Math.cos(a) * 1.3, -Math.sin(a) * 1.3); c.rotation.x = -a; } for (const e of [-1, 1]) { put(q, ball(.2, 18), "#ffffff", e * .42, 1.12, .34); put(q, ball(.11, 14), k.m("#2b2340"), e * .43, 1.16, .5); } k.hood = 1; } k.shoe || sides((s) => { foot(k, s, k.f, null, {w: 1.35, l: 2}); for (const x of [-.6, 0, .6]) M(k, "foot" + s, ball(1, 10), "#ffffff", x * k.d.legR, k.d.legR * .1, k.d.legR * 2.4, [k.d.legR * .3, k.d.legR * .26, k.d.legR * .3]); }); }],
    ["pirate", "Pirate", "#e8392f", "#ffffff", "stripes", (k) => { torso(k, -.02, 1, .08); sleeves(k, 1.4, .1, {end: .1, cuff: false}); const b = k.m("#4a3426"); torso(k, .1, .96, .18, {from: .6, to: TAU - .6, n: 36, m: b}); torso(k, -.13, .4, .11, {m: k.m("#2b2b3d")}); legs(k, 1.45, .13, {m: k.m("#2b2b3d"), cuff: false, end: .12}); const o = M(k, "chest", new T.TorusGeometry(k.d.bodyR(.36) + k.u * .1, .15 * k.u, 8, 36), "#ffc531", 0, .36 * k.d.Th, 0, [1, k.d.zs, 1]); o.rotation.x = Math.PI / 2; for (const x of [0, .16]) M(k, "chest", pill(.09 * k.u, .5 * k.u, 8), "#ffc531", (.7 + x) * k.u, .14 * k.d.Th, front(k, .2, -.05)).rotation.z = -.12 - x; if (!k.hat) { const q = H(k), h = k.m("#2b2b3d"); put(q, wrap(row(8, (i) => [1.12 * Math.sin(.05 + i * 1.35), .32 + .86 * Math.cos(.05 + i * 1.35)]), {n: 40}), h); for (const e of [0, Math.PI]) { const w = put(q, flat((() => { const s = new T.Shape(); s.moveTo(-1.5, 0); s.quadraticCurveTo(-1.1, .75, 0, .95); s.quadraticCurveTo(1.1, .75, 1.5, 0); s.quadraticCurveTo(0, .3, -1.5, 0); return s; })(), .08, .05), h, 0, .42, Math.cos(e) * 1.02); w.rotation.y = e; w.rotation.x = -.16; } put(q, flat(SHAPES.heart(), .1, .05), "#ff7ab8", 0, .98, 1.12, .2).rotation.x = -.16; } k.shoe || boot(k, .45, k.m("#6b3e1f"), "#2b1d14"); }],
    ["wizard", "Wizard", "#2f49c8", "#ffe08a", "stars", (k) => { torso(k, .3, 1, .14); sleeves(k, 1.85, .16, {bell: .55}); collar(k, k.g, .12); skirt(k, k.d.L * 1.26, k.u * .95, {top: .4, off: .14, bell: .85, wave: 8, amp: .05}); hem(k, "chest", k.d.bodyR(.4) + k.u * .15, .4 * k.d.Th, .09); if (!k.hat) { const q = H(k); put(q, wrap(row(3, (i) => [.98 + i * .72, .52 - Math.sin(i * 2) * .06]), {n: 44, tile: .9}), k.f).castShadow = true; put(q, wrap(row(12, (i) => [.04 + i * 1.0, 2.35 - i * 1.85, 0, -.55 * (1 - i) * (1 - i)]), {n: 36, tile: .9}), k.f); put(q, ring(1.0, .1, 44), k.g, 0, .6, 0).rotation.x = Math.PI / 2; put(q, flat(SHAPES.star(), .2, .08), k.g, 0, 2.42, -.55, .24); } if (!k.hand) k.hold = "wand"; }],
    ["mermaid", "Mermaid", "#17c1b4", "#c9a3ff", "scales", (k) => { const w = k.g; torso(k, .3, 1, .09, {m: w}); sleeves(k, .5, .12, {m: w, cuff: k.f}); const d = k.d, y0 = .42 * d.Th, len = d.L * 1.12; M(k, "skirt", wrap(row(20, (i) => [d.bodyR(.42) + k.u * (.1 + .28 * Math.sin(i * 2.2) * (1 - i) + (i > .72 ? Math.pow((i - .72) / .28, 1.6) * 1.0 : 0)), y0 - len * i, i > .72 ? (i - .72) / .28 : 0]), {zs: .86, wave: 5, amp: .16, n: 60, tile: k.tile}), k.f); k.long = 1.1; hem(k, "chest", d.bodyR(.42) + k.u * .12, y0, .11); for (const e of [-1, 0, 1]) M(k, "chest", ball(.11 * k.u, 14), "#fff6fb", e * .3 * k.u, (.86 - (e ? 0 : .05)) * d.Th, front(k, .86, .1)); if (!k.hat) { const s = deco("star", "#ff8a1f"); s.scale.setScalar(.42); s.position.set(.7, .78, .5); s.rotation.set(-.4, .8, .3); H(k).add(s); } }],
    ["bee", "Busy bee", "#ffc531", "#2b2b3d", "stripes", (k) => { torso(k, -.13, 1, .24); sleeves(k, 1.9, .1, {m: k.g, cuff: false}); legs(k, 1.95, .09, {m: k.g, cuff: false}); wings(k, "bee", "#eaf7ff", 1.1); collar(k, k.m("#ffffff"), .16); const st = M(k, "hips", new T.ConeGeometry(.16 * k.u, .5 * k.u, 12), k.g, 0, .08 * k.d.Th, -k.d.bodyR(.1) * k.d.zs - .38 * k.u); st.rotation.x = -1.9; if (!k.hat) { const q = H(k); put(q, new T.TorusGeometry(1.1, .07, 10, 40, Math.PI), k.g, 0, 0, -.02); for (const e of [-1, 1]) { const a = put(q, pill(.035, .5, 8), k.g, e * .42, 1.32, 0); a.rotation.z = -e * .3; put(q, ball(.13, 16), k.f, e * .52, 1.64, 0); } } k.shoe || sides((s) => foot(k, s, k.g, null)); }],
  ]},
  shoes: {n: "Shoes", say: "Shoes", items: [
    ["trainers", "Runners", "#e0457b", "#ffffff", "plain", (k) => sides((s) => { foot(k, s, k.f, k.m("#ffffff")); const r = k.d.legR; M(k, "foot" + s, ball(1, 14), k.g, 0, r * .42, r * 2.05, [r * .92, r * .5, r * .6]); for (const z of [.7, 1.15]) M(k, "foot" + s, pill(r * .09, r * .7, 6), "#ffffff", 0, r * (1.12 - z * .12), r * z).rotation.z = Math.PI / 2; hem(k, "foot" + s, r * .92, r * .72, .06, k.g, 1); })],
    ["wellies", "Gumboots", "#ffc531", "#e8392f", "plain", (k) => boot(k, .72, k.f, k.p.c2)],
    ["sandals", "Sandals", "#a86b3c", "#ffc531", "plain", (k) => sides((s) => { const r = k.d.legR; M(k, "foot" + s, ball(1, 18), k.f, 0, -r * .16, r * .62, [r * 1.12, r * .26, r * 2]); for (const [z, h] of [[1.35, .72], [.1, 1.0]]) { const o = M(k, "foot" + s, new T.TorusGeometry(r * .98, r * .13, 8, 20, Math.PI), k.f, 0, 0, r * z, [1, h, 1]); o.rotation.x = z > 1 ? .25 : -.1; } M(k, "foot" + s, ball(r * .24, 12), k.g, 0, r * .74, r * 1.45); })],
    ["ballet", "Ballet shoes", "#ff9cc8", "#ffffff", "plain", (k) => sides((s) => { const r = k.d.legR; foot(k, s, k.f, null, {h: .6, w: 1.06}); const b = deco("bow", k.p.c2); b.scale.setScalar(r * .62); b.position.set(0, r * .82, r * 1.35); b.rotation.x = -1; k.on("foot" + s).add(b); for (const y of [.22, .42]) { const o = M(k, "knee" + s, ring(r * .92, r * .08, 24), k.f, 0, -k.d.legB * (1 - y), 0); o.rotation.set(Math.PI / 2, y > .3 ? .35 : -.35, 0); } })],
    ["sparkle", "Sparkly shoes", "#e8392f", "#ffffff", "glitter", (k) => sides((s) => { const r = k.d.legR; foot(k, s, k.f, k.m("#fff0f5"), {h: .68}); const o = M(k, "foot" + s, new T.TorusGeometry(r * .95, r * .12, 8, 20, Math.PI), k.f, 0, r * .1, r * .55); o.rotation.x = -.1; M(k, "foot" + s, new T.OctahedronGeometry(r * .3), k.m("#ffffff", {r: .05, m: .3}), 0, r * .74, r * 1.55); })],
    ["skates", "Roller skates", "#17c1b4", "#ff7ab8", "plain", (k) => { k.lift = k.d.legR * .95; k.roll = 1; boot(k, .42, k.f, "#ffffff"); k.wheels = []; sides((s) => { const r = k.d.legR; for (const z of [-.45, 1.6]) for (const x of [-.7, .7]) { const w = M(k, "foot" + s, rod(r * .46, r * .46, r * .4, 16), k.g, x * r, -r * .68, z * r); w.rotation.z = Math.PI / 2; } }); }],
    ["snow", "Snow boots", "#7b5cff", "#ffffff", "plain", (k) => { boot(k, .5, k.f, "#4a4160", {w: 1.3, top: k.m("#ffffff")}); sides((s) => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = k.d.legR + k.u * .12; M(k, "knee" + s, ball(k.d.legR * .34, 10), "#ffffff", Math.sin(a) * r, -k.d.legB * .48, Math.cos(a) * r); } }); }],
    ["bunnies", "Bunny slippers", "#ffd1e6", "#ffffff", "plain", (k) => sides((s) => { const r = k.d.legR; foot(k, s, k.f, null, {w: 1.4, h: 1, l: 2.1}); for (const e of [-1, 1]) { const a = M(k, "foot" + s, pill(r * .26, r * .9, 10), k.f, e * r * .5, r * 1.45, r * 1.1, [1, 1, .6]); a.rotation.set(-.5, 0, -e * .25); M(k, "foot" + s, ball(r * .15, 10), k.m("#2b2340", {r: .2}), e * r * .45, r * .75, r * 2.38); } M(k, "foot" + s, ball(r * .17, 10), "#ff5c93", 0, r * .5, r * 2.68); })],
  ]},
  hat: {n: "Hats", say: "Hats", items: [
    ["cap", "Cap", "#1fa6e0", "#ffffff", "plain", (k) => { const q = H(k); put(q, wrap(row(9, (i) => [1.17 * Math.sin(.03 + i * 1.3), 1.17 * Math.cos(.03 + i * 1.3) + .1]), {n: 40, tile: 1}), k.f); const p = put(q, ball(1, 26), k.g, 0, .46, 1.08, [.82, .09, .72]); p.rotation.x = .1; put(q, ball(.11, 12), k.g, 0, 1.19, 0); }],
    ["beanie", "Beanie", "#e0457b", "#ffffff", "zigzag", (k) => { const q = H(k); put(q, wrap(row(10, (i) => [1.2 * Math.sin(.03 + i * 1.28), 1.28 * Math.cos(.03 + i * 1.28) + .04]), {n: 44, tile: .9}), k.f); put(q, wrap(row(4, (i) => [1.22 + .09 * Math.sin(i * Math.PI), .55 - i * .3]), {n: 60, wave: 30, amp: .012}), k.g).material; for (const [x, y, z] of [[0, 0, 0], [.14, .06, .1], [-.13, .05, .08], [0, .12, -.12], [.05, -.06, .15]]) put(q, ball(.24, 14), k.g, x, 1.46 + y, z); }],
    ["sunhat", "Sun hat", "#f3e3c8", "#ff7ab8", "plain", (k) => { const q = H(k); put(q, wrap(row(8, (i) => [1.16 * Math.sin(.03 + i * 1.32), 1.1 * Math.cos(.03 + i * 1.32) + .08]), {n: 40, tile: .9}), k.f); put(q, wrap(row(5, (i) => [1.12 + i * .85, .36 - i * i * .22, i]), {n: 64, wave: 6, amp: .03, tile: .9}), k.f); put(q, ring(1.15, .1, 44), k.g, 0, .44, 0).rotation.x = Math.PI / 2; const f = deco("flower", k.p.c2); f.scale.setScalar(.42); f.position.set(.72, .55, .92); f.rotation.y = .65; q.add(f); }],
    ["crown", "Crown", "#ffc531", "#ff5c93", "plain", (k) => { const g = deco("crown", k.p.c2); g.scale.setScalar(1.12); g.position.y = .74; H(k).add(g); }],
    ["bow", "Big bow", "#ff5c93", "#ffffff", "plain", (k) => { const g = deco("bow", k.p.c); g.scale.setScalar(1.05); g.position.set(0, 1.16, .16); H(k).add(g); }],
    ["blooms", "Flower crown", "#ff7ab8", "#ffc531", "plain", (k) => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, f = deco("flower", [k.p.c, k.p.c2, "#c9a3ff", "#ffffff"][i % 4]); f.scale.setScalar(.3); f.position.set(Math.sin(a) * 1.02, .68, Math.cos(a) * .98); f.rotation.set(0, a, 0); H(k).add(f); } }],
    ["ears", "Cat ears", "#2b2b3d", "#ff9cc8", "plain", (k) => { const q = H(k); put(q, new T.TorusGeometry(1.13, .07, 10, 40, Math.PI), k.f, 0, 0, 0); for (const e of [-1, 1]) { const a = put(q, new T.ConeGeometry(.32, .62, 4), k.f, e * .6, 1.2, 0, [1, 1, .5]); a.rotation.set(0, 0, -e * .42); const b = put(q, new T.ConeGeometry(.19, .4, 4), k.g, e * .59, 1.17, .1, [1, 1, .5]); b.rotation.z = -e * .42; } }],
    ["top", "Top hat", "#2b2b3d", "#7b5cff", "plain", (k) => { const q = H(k); put(q, wrap([[0, 1.9], [.86, 1.9], [.92, 1.84], ...row(6, (i) => [.92 - .1 * Math.sin(i * Math.PI), 1.8 - i * 1.2]), [1.5, .56], [1.56, .52], [1.5, .48], [.9, .5]], {n: 44, tile: .9}), k.f); put(q, ring(.9, .13, 44), k.g, 0, .76, 0).rotation.x = Math.PI / 2; }],
    ["phones", "Headphones", "#7b5cff", "#17c1b4", "plain", (k) => { const q = H(k); put(q, new T.TorusGeometry(1.2, .09, 10, 44, Math.PI), k.f, 0, 0, 0); for (const e of [-1, 1]) { put(q, rod(.34, .34, .24, 26), k.f, e * 1.18, -.08, 0).rotation.z = Math.PI / 2; put(q, rod(.24, .24, .3, 26), k.g, e * 1.2, -.08, 0).rotation.z = Math.PI / 2; } }],
    ["party", "Party hat", "#17c1b4", "#ff7ab8", "dots", (k) => { const q = H(k); put(q, wrap(row(8, (i) => [.02 + i * .62, 2.15 - i * 1.4]), {n: 32, tile: .9}), k.f); put(q, ring(.62, .08, 32), k.g, 0, .78, 0).rotation.x = Math.PI / 2; for (const [x, z] of [[0, 0], [.1, .08], [-.1, .05], [0, -.1]]) put(q, ball(.15, 12), k.g, x, 2.18 + x * .4, z); }],
  ]},
  extra: {n: "Extras", say: "Extras", items: [
    ["scarf", "Scarf", "#e8392f", "#ffffff", "stripes", (k) => { const o = M(k, "chest", wrap(row(8, (i) => [k.d.bodyR(.98) + k.u * (.2 + .2 * Math.sin(i * Math.PI)), (1.06 - i * .17) * k.d.Th]), {zs: k.d.zs + .1, tile: k.tile}), k.f); const p = new T.Group(); p.userData.live = 1; p.position.set(.32 * k.u, .92 * k.d.Th, front(k, .92, .2)); k.on("chest").add(p); put(p, soft(.4 * k.u, 1.5 * k.u, .14 * k.u, .08 * k.u), k.g, 0, -.7 * k.u, 0); for (let i = 0; i < 3; i++) put(p, soft(.42 * k.u, .16 * k.u, .16 * k.u, .06 * k.u), k.m(k.p.c), 0, (-.3 - i * .42) * k.u, .01 * k.u); k.swing.push((t, go) => { p.rotation.set(-.12 - go * .2 + Math.sin(t * (2 + go * 9)) * (.03 + go * .12), 0, .1); }); }, "neck"],
    ["beads", "Necklace", "#ff7ab8", "#ffc531", "plain", (k) => { for (let i = 0; i < 17; i++) { const a = (i / 16 - .5) * 4.4, r = k.d.bodyR(.92) + k.u * .16, dr = Math.cos(a) * .5 + .5, x = Math.sin(a) * r, y = (.97 - .17 * dr) * k.d.Th; M(k, "chest", ball((i === 8 ? .15 : .1) * k.u, 14), i % 2 ? k.f : k.g, x, y, Math.cos(a) * (k.d.bodyR(y / k.d.Th) + k.u * .16) * k.d.zs); } }, "neck"],
    ["wings", "Butterfly wings", "#ff8a1f", "#ffffff", "plain", (k) => wings(k, "fly", k.p.c, 1.75), "back"],
    ["cape", "Cape", "#7b5cff", "#ffc531", "stars", (k) => capeOn(k, k.f, 1.15, k.g), "back"],
    ["pack", "Backpack", "#2bb673", "#ffc531", "plain", (k) => { const z = -front(k, .55, .62); M(k, "chest", soft(1.35 * k.u, 1.6 * k.u, .85 * k.u, .3 * k.u), k.f, 0, .55 * k.d.Th, z); M(k, "chest", soft(.95 * k.u, .7 * k.u, .3 * k.u, .15 * k.u), k.g, 0, .4 * k.d.Th, z - .45 * k.u); for (const e of [-1, 1]) { const o = M(k, "chest", new T.TorusGeometry(k.d.Th * .3, .08 * k.u, 6, 26), k.g, e * k.d.bodyR(.8) * .62, .66 * k.d.Th, 0, [k.d.zs * 1.25, 1.12, 1]); o.rotation.y = Math.PI / 2; } }, "back"],
    ["shades", "Heart glasses", "#e0457b", "#2b2340", "plain", (k) => { const g = deco("shades", k.p.c); g.scale.setScalar(1.05); g.position.set(0, -.08, 1.04); H(k).add(g); }, "eyes"],
    ["specs", "Round glasses", "#7b5cff", "#ffffff", "plain", (k) => { const q = H(k); for (const e of [-1, 1]) { put(q, ring(.27, .035, 34), k.f, e * .35, -.05, 1.05).rotation.y = e * .18; put(q, rod(.025, .025, .95, 8), k.f, e * .8, -.02, .55).rotation.set(Math.PI / 2, 0, e * .3); } put(q, rod(.03, .03, .16, 8), k.f, 0, -.03, 1.09).rotation.z = Math.PI / 2; }, "eyes"],
    ["balloon", "Balloon", "#e8392f", "#ffffff", "plain", (k) => { k.arm = "up"; const p = new T.Group(); p.userData.live = 1; k.on("handR").add(p); const L = k.u * 5.2; put(p, rod(.018 * k.u, .018 * k.u, L, 6), "#ffffff", 0, L / 2, 0); put(p, turned([[0, -1.62 * k.u], [.16 * k.u, -1.58 * k.u], [.07 * k.u, -1.46 * k.u], ...row(16, (i) => { const a = .06 + i * (Math.PI - .06); return [1.2 * k.u * Math.sin(a) * (1 - .16 * Math.cos(a)), -1.42 * k.u * Math.cos(a)]; })], 28), k.m(k.p.c, {r: .18}), 0, L + 1.4 * k.u, 0); put(p, ball(1, 12), "#ffffff", -.42 * k.u, L + 1.85 * k.u, .86 * k.u, [.15 * k.u, .24 * k.u, .06 * k.u]); k.swing.push((t, go) => { p.rotation.set(-go * .35 + Math.sin(t * 1.3) * .05, 0, Math.sin(t * 1.7) * .08); }); k.upright = p; }, "hand"],
    ["brolly", "Umbrella", "#1fa6e0", "#ffc531", "plain", (k) => { k.arm = "up"; const p = new T.Group(); p.userData.live = 1; k.on("handR").add(p); const L = k.u * 5.4; put(p, rod(.05 * k.u, .05 * k.u, L, 8), k.g, 0, L * .4, 0); put(p, wrap(row(9, (i) => [k.u * 3.2 * Math.sin(.02 + i * 1.25), L * .9 + k.u * (1.35 * Math.cos(i * 1.25) - 1.3), i]), {n: 48, wave: 8, amp: .035, tile: k.tile * 2}), k.f); put(p, ball(.12 * k.u, 10), k.g, 0, L * .9 + .1 * k.u, 0); k.swing.push((t, go) => { p.rotation.set(-go * .2, 0, -.18 + Math.sin(t * 1.5) * .02); }); k.upright = p; }, "hand"],
    ["bag", "Handbag", "#ff8a1f", "#ffffff", "plain", (k) => { const J = k.on("handL"); put(J, soft(1.0 * k.u, .8 * k.u, .45 * k.u, .16 * k.u), k.f, 0, -1.05 * k.u, 0).rotation.y = Math.PI / 2; const o = put(J, new T.TorusGeometry(.36 * k.u, .055 * k.u, 8, 20, Math.PI), k.g, 0, -.66 * k.u, 0); o.rotation.y = Math.PI / 2; put(J, flat(SHAPES.heart(), .12, .06), k.g, -.26 * k.u, -1.05 * k.u, 0, .2 * k.u).rotation.y = -Math.PI / 2; }, "hand"],
    ["wand", "Magic wand", "#ffc531", "#ffffff", "plain", (k) => wand(k, k.f), "hand"],
  ]},
};
/* ---------- clothes a child makes from scratch. cut says the shape; colours, pattern and drawing work as on anything else.
   Every part: [key, name, picture, choices]. A choice's place in the list is what is saved, so only ever add at the end. x is a set: as many as you like. */
const SLEEVES = ["None", "Little puffs", "Short", "Long", "Floaty", "Big puffs"], NECKS = ["Round", "Collar", "High", "Frilly", "Beads"], SKIRTS = ["Short", "Knee", "Long", "To the floor"], PUFFS = ["Straight", "Swishy", "Puffy", "Super puffy"];
const EXTRAS = {bow: "Bow", sash: "Sash", heart: "Heart", star: "Star", flower: "Flower", buttons: "Buttons", blooms: "Flowers all round", pockets: "Pockets"};
export const CUTS = {
  dress: {n: "dress", cut: {len: 1, puff: 1, sleeve: 0, neck: 0, frill: 0, x: []}, parts: [["len", "Length", "📏", SKIRTS], ["puff", "Puffy", "🎈", PUFFS], ["sleeve", "Sleeves", "💪", SLEEVES], ["neck", "Neck", "📿", NECKS], ["frill", "Frills", "🌊", ["None", "Frilly edge", "Layers", "Floaty net"]], ["x", "Bows and bits", "🎀", ["bow", "sash", "heart", "star", "flower", "buttons", "blooms", "pockets"]]]},
  top: {n: "top", cut: {len: 1, sleeve: 2, neck: 0, frill: 0, x: []}, parts: [["len", "Length", "📏", ["Short", "Middle", "Long"]], ["sleeve", "Sleeves", "💪", SLEEVES], ["neck", "Neck", "📿", NECKS], ["frill", "Frills", "🌊", ["None", "Frilly edge"]], ["x", "Bows and bits", "🎀", ["bow", "heart", "star", "flower", "buttons", "pockets"]]]},
  bottom: {n: "skirt or pants", cut: {type: 0, len: 1, puff: 1, frill: 0, x: []}, parts: [["type", "Skirt or pants", "👖", ["Skirt", "Pants"]], ["len", "Length", "📏", SKIRTS], ["puff", "Puffy", "🎈", PUFFS], ["frill", "Frills", "🌊", ["None", "Frilly edge", "Layers", "Floaty net"]], ["x", "Bows and bits", "🎀", ["bow", "sash", "blooms", "pockets"]]]},
};
export const partName = (part, v) => part[0] === "x" ? EXTRAS[v] : part[3][v];
/* what to cut, whatever an older or odd save holds */
export function cutOf(q) { const C = CUTS[q.k], c = q.cut || {}, out = {}; for (const [key, , , l] of C.parts) out[key] = key === "x" ? l.filter((v) => Array.isArray(c.x) && c.x.includes(v)) : Number.isInteger(c[key]) && c[key] >= 0 && c[key] < l.length ? c[key] : C.cut[key]; return out; }
const waist = (k, w = .1, m = k.g, off = .13) => hem(k, "chest", k.d.bodyR(.42) + k.u * off, .42 * k.d.Th, w, m);
/* a wavy strip of cloth at a skirt's edge */
function frillAt(k, len, flare, off, m) { const d = k.d, y0 = .42 * d.Th, r0 = d.bodyR(.42) + k.u * off, at = (i) => r0 + flare * Math.pow(i, .6); M(k, "skirt", wrap(row(6, (i) => [at(.86 + i * .14) + k.u * (.05 + .3 * i), y0 - len * (.86 + i * .2), i]), {zs: d.zs + (1 - d.zs) * .7, n: 96, wave: 22, amp: .07}), m); }
function makeSkirt(k, c, off) {
  const d = k.d, len = d.L * [.56, .8, 1.04, 1.28][c.len], fl = k.u * ([.42, 1.05, 1.65, 2.2][c.puff] + c.len * .16), W = [{wave: 8, amp: .025}, {wave: 11, amp: .06}, {wave: 10, amp: .07}, {wave: 9, amp: .075}][c.puff], o = {...W, off, bell: [.8, .7, .58, .5][c.puff]};
  /* how far out the skirt is, so far down from the waist */
  const wide = c.frill === 3 ? 1.14 : 1, zz = d.zs + (1 - d.zs) * .7; k.out = (drop) => (d.bodyR(.42) + k.u * (off + .04) + fl * wide * Math.pow(Math.max(0, Math.min(1, drop / len)), o.bell)) * zz;
  if (!c.len) { torso(k, -.13, .42, .07, {m: k.g}); legs(k, .4, .08, {m: k.g, cuff: false}); }
  if (c.frill === 2) for (let i = 0; i < 3; i++) skirt(k, len * (1 - i * .29), fl * Math.pow(1 - i * .29, o.bell) + k.u * i * .17, {...o, off: off + i * .03, m: i % 2 ? k.g : k.f, trim: i % 2 ? k.f : k.g});
  else { skirt(k, len, fl, {...o, hem: c.frill !== 1}); if (c.frill === 1) frillAt(k, len, fl, off, k.g); if (c.frill === 3) { const a = k.net(k.p.c2), b = k.net(blend(k.p.c2, "#ffffff", .5)); for (let i = 0; i < 2; i++) skirt(k, len * (1.03 - i * .2), fl * (1.12 - i * .1) + k.u * .14, {wave: 15 + i, amp: .07, off: off + .05 + i * .02, bell: .55, m: i % 2 ? b : a, hem: false}); } }
}
function makeSleeves(k, n, off) {
  if (n === 1) sleeves(k, .42, off + .06, {puff: .6}); if (n === 2) sleeves(k, .75, off, {end: .05}); if (n === 3) sleeves(k, 1.92, off); if (n === 4) sleeves(k, 1.8, off, {bell: .5}); if (n === 5) { sleeves(k, .72, off + .12, {puff: 1.05}); }
}
function makeNeck(k, n, off) {
  const d = k.d; if (n === 0) collar(k, k.g, .06); if (n === 2) { collar(k, k.g, .13, .97); collar(k, k.g, .12, 1.02); }
  if (n === 1) { collar(k, k.g, .06); for (const e of [-1, 1]) { const o = M(k, "chest", ball(1, 18), k.g, e * .3 * k.u, .93 * d.Th, front(k, .92, off - .02), [.33 * k.u, .19 * k.u, .07 * k.u]); o.rotation.set(-.5, e * .3, e * -.42); } }
  if (n === 3) M(k, "chest", wrap(row(5, (i) => [d.bodyR(.985) + k.u * (.05 + .42 * i), (1.0 - i * .14) * d.Th + k.u * .06, i]), {zs: d.zAt(.95), wave: 13, amp: .1, n: 78}), k.g);
  if (n === 4) { collar(k, k.g, .04); for (let i = 0; i < 9; i++) { const a = (i - 4) * .2, t = .93 - Math.cos(a * 1.6) * .06, r = d.bodyR(t) + k.u * (off + .03); M(k, "chest", ball(.085 * k.u, 12), i % 2 ? k.g : k.m("#ffffff", {r: .2}), Math.sin(a) * r, t * d.Th, Math.cos(a) * r * d.zAt(t)); } }
}
function makeBits(k, x, off, chest) {
  const d = k.d, has = (v) => x.includes(v), out = k.out || (() => front(k, .42, off + .06)), zw = out(.2 * k.u) + .05 * k.u;
  if (chest) { const one = ["heart", "star", "flower"].filter(has); one.forEach((v, i) => badge(k, v, .7, one.length > 1 ? .2 : .3, k.g, (i - (one.length - 1) / 2) * .46)); if (has("buttons")) buttons(k, chest === "top" ? [.12, .3, .48] : [.5, .57].concat(one.length ? [] : [.66, .75]), k.m("#ffffff"), off + .02); }
  const y = chest === "top" ? .9 : .42; if (has("sash")) { waist(k, .17, k.g, off + .03); for (const e of [-1, 1]) { const o = M(k, "skirt", soft(.26 * k.u, 1.0 * k.u, .06 * k.u, .05 * k.u), k.g, e * .24 * k.u, .42 * d.Th - .55 * k.u, -out(.55 * k.u) - .1 * k.u); o.rotation.set(Math.atan2(out(1.0 * k.u) - out(.1 * k.u), .9 * k.u), 0, e * .16); } const b = deco("bow", k.p.c2); b.scale.setScalar(.75 * k.u); b.position.set(0, .44 * d.Th, -zw - .04 * k.u); b.rotation.y = Math.PI; k.on("chest").add(b); }
  if (has("bow")) { const b = deco("bow", chest === "top" || !has("sash") ? k.p.c2 : blend(k.p.c2, "#ffffff", .45)); b.scale.setScalar((chest === "top" ? .3 : .52) * k.u); b.position.set(0, (chest === "top" ? y : .46) * d.Th, chest === "top" ? front(k, y, off + .02) : zw); k.on("chest").add(b); }
  if (has("blooms")) for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + .28, r = d.bodyR(.42) + k.u * (off + .1), g = new T.Group(); g.position.set(Math.sin(a) * r, .42 * d.Th, Math.cos(a) * r * d.zAt(.42)); g.rotation.y = a; const c = ["#ff7ab8", "#ffffff", "#ffc531", "#7fd0ff"][i % 4]; put(g, flat(SHAPES.flower(), .12, .06), k.m(c), 0, 0, 0, .23 * k.u); put(g, ball(.08 * k.u, 10), k.m(c === "#ffc531" ? "#ffffff" : "#ffc531"), 0, 0, .09 * k.u); k.on("chest").add(g); }
  if (has("pockets")) for (const e of [-1, 1]) { const t = chest === "top" ? .24 : .2, z = k.out ? k.out(.22 * d.Th + .1 * k.u) * .97 : front(k, t, off), o = M(k, chest === "top" ? "chest" : "skirt", soft(.46 * k.u, .42 * k.u, .1 * k.u, .07 * k.u), k.g, e * .55 * k.u, t * d.Th, z); o.rotation.y = e * .5; }
}
const OWN = {
  dress(k) {
    const c = cutOf(k.p), d = k.d, strap = !c.sleeve && c.neck !== 1 && c.neck !== 2 && c.neck !== 3; torso(k, .4, strap ? .9 : 1, .1);
    if (strap) { for (const e of [-1, 1]) { const o = M(k, "chest", new T.TorusGeometry(d.Th * .15, .07 * k.u, 8, 20, Math.PI), k.f, e * d.bodyR(.9) * .62, .86 * d.Th, 0); o.rotation.y = Math.PI / 2; } hem(k, "chest", d.bodyR(.9) + k.u * .1, .9 * d.Th, .05); if (c.neck === 4) makeNeck(k, 4, .1); } else makeNeck(k, c.neck, .1);
    makeSleeves(k, c.sleeve, .11); makeSkirt(k, c, .11); if (!c.x.includes("sash")) waist(k, .07, k.g, .12); makeBits(k, c.x, .12, "dress");
  },
  top(k) {
    const c = cutOf(k.p), d = k.d, a = [k.tuck ? .36 : .28, c.frill ? .1 : -.02, .1][c.len], strap = !c.sleeve && c.neck === 0; torso(k, a, strap ? .9 : 1, c.len ? .16 : .1, {flare: c.len === 1 ? .04 : 0});
    if (strap) for (const e of [-1, 1]) { const o = M(k, "chest", new T.TorusGeometry(d.Th * .15, .1 * k.u, 8, 20, Math.PI), k.f, e * d.bodyR(.9) * .62, .86 * d.Th, 0); o.rotation.y = Math.PI / 2; } else makeNeck(k, c.neck, c.len ? .16 : .1);
    makeSleeves(k, c.sleeve, c.len ? .13 : .11);
    if (c.len === 2) { skirt(k, d.L * .5, k.u * .42, {top: .2, off: .165, bell: 1, wave: c.frill ? 14 : 0, amp: .05, hem: true}); if (c.frill) M(k, "skirt", wrap(row(5, (i) => [d.bodyR(.2) + k.u * (.6 + .3 * i), .2 * d.Th - d.L * (.46 + i * .14), i]), {zs: d.zs + (1 - d.zs) * .7, n: 96, wave: 20, amp: .07}), k.g); }
    else if (c.frill) M(k, "chest", wrap(row(5, (i) => [d.bodyR(a) + k.u * ((c.len ? .17 : .11) + .34 * i), (a - .15 * i) * d.Th + .02 * k.u, i]), {zs: d.zAt(a), wave: 13, amp: .08, n: 78}), k.g); else if (c.len) hem(k, "chest", d.bodyR(a) + k.u * .19, a * d.Th, .06);
    makeBits(k, c.x, c.len ? .17 : .1, "top");
  },
  bottom(k) {
    const c = cutOf(k.p), d = k.d; if (c.type === 0) makeSkirt(k, c, .11);
    else {
      const how = [.62, 1, 1.5, 1.92][c.len], end = [.03, .16, .4, .62][c.puff], bell = how > 1 ? [0, .12, .2, .3][c.puff] : 0, off = .13 + c.puff * .02; torso(k, -.13, .42, .12); legs(k, how, off, {end, bell, cuff: c.frill ? false : k.g});
      if (c.frill) sides((s) => { const lo = how > 1, j = (lo ? "knee" : "leg") + s, y = lo ? -d.legB * (how - 1) : -d.legA * how, r = d.legR + k.u * (off + (lo ? end * .4 + end * .6 + bell : end)), n = c.frill === 2 ? 2 : 1, m = c.frill === 3 ? k.net(k.p.c2) : k.g; for (let i = 0; i < n; i++) M(k, j, wrap(row(4, (q) => [r + k.u * (.02 + .24 * q), y + k.u * (.14 + i * .24 - q * .3), q]), {n: 60, wave: 12, amp: .1}), i ? k.f : m); });
    }
    if (k.under) return; if (!c.x.includes("sash")) waist(k, .1); makeBits(k, c.x, .13, "");
  },
};
/* a flat picture of a cut, for the maker's buttons: quick to draw, and it shows the child's own colours */
export function sketch(q) {
  const c = cutOf(q), a = q.c, b = q.c2, line = `stroke="#1d2340" stroke-opacity=".35" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`, P = (d, f, o = "") => `<path d="${d}" fill="${f}" ${line} ${o}/>`; let o = "";
  const has = (v) => c.x.includes(v), skirtTo = (y0, y1, w, i = 0) => `M41 ${y0}H59Q${59 + w * .35} ${y0 + 5} ${50 + 9 + w} ${y1}Q50 ${y1 + 5} ${41 - w} ${y1}Q${41 - w * .35} ${y0 + 5} 41 ${y0}Z`, top = q.k === "bottom" ? 18 : 42, low = q.k === "top" ? [45, 58, 76][c.len] : top + (q.k === "bottom" ? [24, 38, 54, 68] : [20, 29, 41, 52])[c.len], w = [3, 11, 19, 27][c.puff ?? 0];
  const zig = (y, l, r, f) => { const n = 8, st = (r - l) / n; let d = `M${l} ${y - 3}`; for (let i = 0; i < n; i++) d += `Q${l + st * (i + .5)} ${y + 9} ${l + st * (i + 1)} ${y - 1}`; return P(d + `V${y - 3}Z`, f); };
  if (q.k !== "bottom") {
    const S = c.sleeve, arm = (e) => { const x = (v) => 50 + e * v; if (S === 1) return P(`M${x(10)} 17Q${x(23)} 15 ${x(22)} 26Q${x(16)} 29 ${x(11)} 27Z`, a); if (S === 5) return P(`M${x(10)} 16Q${x(33)} 10 ${x(31)} 29Q${x(20)} 36 ${x(11)} 30Z`, a); if (S === 2) return P(`M${x(10)} 16L${x(24)} 27L${x(18)} 33L${x(11)} 27Z`, a); if (S === 3) return P(`M${x(10)} 16L${x(30)} 44L${x(24)} 48L${x(11)} 29Z`, a); if (S === 4) return P(`M${x(10)} 16L${x(37)} 42L${x(23)} 51L${x(11)} 29Z`, a); return ""; };
    o += arm(-1) + arm(1); const strap = !S && !(c.neck >= 1 && c.neck <= 3); if (strap) o += P("M41 23V13M59 23V13", "none", `style="stroke:${a};stroke-opacity:1;stroke-width:3.4"`);
  }
  if (q.k === "dress" || (q.k === "bottom" && !c.type)) {
    if (c.frill === 2) for (let i = 0; i < 3; i++) { const y = low - (low - top) * .3 * i; o += P(skirtTo(top, y, w * (1 - i * .2) + i * 1.5), i % 2 ? b : a); } else { o += P(skirtTo(top, low, w), a); if (c.frill === 1) o += zig(low, 41 - w, 59 + w, b); else if (c.frill === 3) o += P(skirtTo(top, low + 3, w + 5), b, 'fill-opacity=".55"'); else o += P(`M${41 - w} ${low}Q50 ${low + 5} ${59 + w} ${low}`, "none", `style="stroke:${b};stroke-opacity:1;stroke-width:3.4"`); }
  }
  if (q.k === "bottom" && c.type) for (const e of [-1, 1]) { const x = (v) => 50 + e * v, f = [0, 2, 5, 9][c.puff]; o += P(`M${x(0)} 18H${x(11)}L${x(13 + f)} ${low}H${x(3 - f * .3)}L${x(0)} 32Z`, a); if (c.frill) o += zig(low + 1, Math.min(x(3), x(14 + f)), Math.max(x(3), x(14 + f)), b); }
  if (q.k !== "bottom") { const y = q.k === "dress" ? 42 : low, x = q.k === "top" ? c.len * 2 : 0, sh = !c.sleeve && !(c.neck >= 1 && c.neck <= 3) ? 23 : 15; o += P(`M41 ${sh}Q50 ${sh + 5} 59 ${sh}L${59 + x} ${y}H${41 - x}Z`, a); if (q.k === "top" && c.frill) o += zig(y, 41 - x - 2, 59 + x + 2, b);
    if (sh === 15 && c.neck === 0) o += P("M44 15.5Q50 21 56 15.5", "none", `style="stroke:${b};stroke-opacity:1;stroke-width:2.6"`); if (c.neck === 1) o += P("M50 18L42 14L42 22Z M50 18L58 14L58 22Z", b); if (c.neck === 2) o += P("M44 9H56V17H44Z", b); if (c.neck === 3) o += zig(16, 40, 60, b); if (c.neck === 4) for (let i = 0; i < 7; i++) o += `<circle cx="${42 + i * 2.7}" cy="${sh + 2 + Math.sin(i / 6 * Math.PI) * 5}" r="1.9" fill="${b}" ${line}/>`; }
  const wy = q.k === "bottom" ? 18 : q.k === "top" ? 24 : 42; if (has("sash")) o += P(`M41 ${wy - 2}H59V${wy + 3}H41Z M58 ${wy}L70 ${wy + 9}L63 ${wy + 12}Z`, b); if (has("blooms")) for (let i = 0; i < 5; i++) o += `<circle cx="${41 + i * 4.5}" cy="${wy}" r="2.9" fill="${i % 2 ? "#ffffff" : "#ffc531"}" ${line}/>`;
  if (has("bow")) o += P(`M50 ${wy}L41 ${wy - 5}V${wy + 5}ZM50 ${wy}L59 ${wy - 5}V${wy + 5}Z`, b); if (has("buttons")) for (const y of [27, 32, 37]) o += `<circle cx="50" cy="${y}" r="1.7" fill="#fff" ${line}/>`;
  if (has("heart")) o += P("M50 36C42 30 44 25 50 28.5C56 25 58 30 50 36Z", b); if (has("star")) o += P("M50 25L52 30L57 30L53 33L54.500 38L50 35L45.500 38L47 33L43 30L48 30Z", b); if (has("flower")) o += [[0, -3.500], [3.300, -1], [2, 3], [-2, 3], [-3.300, -1]].map(([x, y]) => `<circle cx="${50 + x}" cy="${31 + y}" r="2.500" fill="${b}"/>`).join("") + '<circle cx="50" cy="31" r="2" fill="#ffc531"/>';
  if (has("pockets")) { const y = q.k === "bottom" ? 25 : q.k === "top" ? Math.min(low - 9, 46) : 48; for (const e of [-1, 1]) o += P(`M${50 + e * 7 - 3.500} ${y}h7v5q0 2 -2 2h-3q-2 0 -2 -2Z`, b); }
  return `<svg viewBox="14 6 72 94" aria-hidden="true">${o}</svg>`;
}
export function wand(k, m) { k.arm = "wand"; const J = k.on("handR"), g = new T.Group(); J.add(g); g.rotation.x = 1.75; put(g, rod(.05 * k.u, .06 * k.u, 1.7 * k.u, 10), k.m("#ffffff"), 0, .7 * k.u, 0); put(g, flat(SHAPES.star(), .22, .1), m, 0, 1.75 * k.u, 0, .42 * k.u); }
/* which part of the body each kind of clothing sits on */
/* tops that hang outside a waistband */
const LOOSE = ["jumper", "hoodie", "kurta", "jacket"];
export const loose = (q) => !!q && (LOOSE.includes(q.id) || (q.id === "own" && cutOf(q).len > 0));
export const slotOf = (kind, id) => kind === "costume" ? "dress" : kind === "extra" ? (WARDROBE.extra.items.find((i) => i[0] === id) || [])[6] || "neck" : kind;
const INDEX = {}; for (const kind in WARDROBE) for (const it of WARDROBE[kind].items) INDEX[kind + ":" + it[0]] = {kind, id: it[0], n: it[1], c: it[2], c2: it[3], p: it[4], make: it[5], slot: slotOf(kind, it[0])};
/* made-from-scratch pieces are found the same way, but are not on the wardrobe's own list */
for (const kind in OWN) INDEX[kind + ":own"] = {kind, id: "own", n: "My " + CUTS[kind].n, c: "#ff7ab8", c2: "#ffffff", p: "plain", make: OWN[kind], slot: kind};
export const findPiece = (key) => INDEX[key] || null;
/* a fresh piece, in its own colours */
export const newPiece = (kind, id) => { const w = INDEX[kind + ":" + id]; const q = {k: kind, id, c: w.c, c2: w.c2, p: w.p}; if (id === "own") q.cut = JSON.parse(JSON.stringify(CUTS[kind].cut)); return q; };
