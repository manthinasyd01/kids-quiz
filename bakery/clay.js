/* Shapes for the bakery. Lots of little parts are joined into one coloured mesh as they are made, so an older iPad draws each cake in a few goes. */
import {T, ball, rod, pill, ring, turned, flat, SHAPES} from "../3d/kit.js";
export {T, ball, rod, pill, ring, turned, flat, SHAPES};
export const TAU = Math.PI * 2;
const up = new T.Vector3(0, 1, 0);
/* one material for everything painted part by part; clear() drops them when the bakery closes */
let mats = {};
export const paint = (r = .5, o = {}) => { const k = r + JSON.stringify(o); return mats[k] || (mats[k] = new T.MeshStandardMaterial({color: "#ffffff", vertexColors: true, roughness: r, metalness: o.m || 0, side: o.two ? T.DoubleSide : T.FrontSide})); };
export const clear = () => { for (const k in mats) mats[k].dispose(); mats = {}; };
export class Clay {
  constructor() { this.l = []; }
  /* s: a number or [x, y, z]; r: [x, y, z] turns, or a Quaternion */
  add(geo, c, x = 0, y = 0, z = 0, s = 1, r = null) {
    const q = r && r.isQuaternion ? r : new T.Quaternion(); if (r && !r.isQuaternion) q.setFromEuler(new T.Euler(...r));
    this.l.push([geo, new T.Matrix4().compose(new T.Vector3(x, y, z), q, Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s)), new T.Color(c || "#ffffff")]); return this;
  }
  /* the last thing added is a plate or a stand, not food (for eat/food3.js) */
  dish() { this.l.at(-1)[3] = 1; return this; }
  /* everything in another lump of clay, moved as one */
  join(o, x = 0, y = 0, z = 0, s = 1, r = null) { const n = this.l.length; this.add(null, null, x, y, z, s, r); const m = this.l[n][1]; this.l.length = n; for (const [g, a, c, dish] of o.l) this.l.push([g, m.clone().multiply(a), c, dish]); return this; }
  geo() {
    let nv = 0, ni = 0; for (const [g] of this.l) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni), v = new T.Vector3(), nm = new T.Matrix4(); let b = 0, k = 0;
    for (const [g, m, c] of this.l) {
      const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, gc = g.attributes.color, flip = m.determinant() < 0; nm.copy(m).invert().transpose();
      for (let i = 0; i < p.count; i++) { const j = (b + i) * 3; v.fromBufferAttribute(p, i).applyMatrix4(m); P[j] = v.x; P[j + 1] = v.y; P[j + 2] = v.z; v.fromBufferAttribute(n, i).transformDirection(nm); N[j] = v.x; N[j + 1] = v.y; N[j + 2] = v.z; C[j] = c.r * (gc ? gc.getX(i) : 1); C[j + 1] = c.g * (gc ? gc.getY(i) : 1); C[j + 2] = c.b * (gc ? gc.getZ(i) : 1); if (u) { U[(b + i) * 2] = u.getX(i); U[(b + i) * 2 + 1] = u.getY(i); } }
      const q = g.index ? g.index.count : p.count; for (let i = 0; i < q; i += 3) { const A = g.index ? g.index.getX(i) : i, B = g.index ? g.index.getX(i + 1) : i + 1, D = g.index ? g.index.getX(i + 2) : i + 2; I[k++] = b + A; I[k++] = b + (flip ? D : B); I[k++] = b + (flip ? B : D); }
      b += p.count;
    }
    let at = 0; const parts = this.l.map(([g, , , dish]) => { const n = g.attributes.position.count; at += n; return [at - n, n, dish ? 1 : 0, 0]; });
    const o = new T.BufferGeometry(); o.userData.parts = parts; o.setAttribute("position", new T.BufferAttribute(P, 3)); o.setAttribute("normal", new T.BufferAttribute(N, 3)); o.setAttribute("color", new T.BufferAttribute(C, 3)); o.setAttribute("uv", new T.BufferAttribute(U, 2)); o.setIndex(new T.BufferAttribute(I, 1));
    new Set(this.l.map((q) => q[0])).forEach((g) => { if (!g.keep) g.dispose(); }); return o;
  }
  mesh(m = paint(), shadow = true) { const o = new T.Mesh(this.geo(), m); o.castShadow = shadow; o.receiveShadow = true; return o; }
}
/* bakes on the shop's stand are small on screen, so they are made of fewer pieces */
let lod = 1; export const detail = (k) => { lod = k; };
/* an open or closed line of points becomes a soft rope. rad(t) is how thick it is; a0 to a1 is how much of the way round it goes (for icing that only covers the top) */
export function rope(pts, rad, {n = 80, m = 12, closed = false, flatY = 1, a0, a1, ridge = 0, twist = 0, lobes = 5, wave} = {}) {
  n = Math.max(3, Math.round(n * lod)); m = Math.max(4, Math.round(m * (lod < 1 ? .7 : 1)));
  const c = new T.CatmullRomCurve3(pts.map((p) => p.isVector3 ? p : new T.Vector3(...p)), closed), P = [], U = [], I = [], cap = a0 !== undefined, side = new T.Vector3(), nup = new T.Vector3(), len = c.getLength();
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = c.getPointAt(closed ? t % 1 : t), d = c.getTangentAt(closed ? t % 1 : t); side.crossVectors(d, up).normalize(); nup.crossVectors(side, d); const r = typeof rad === "function" ? rad(t) : rad, w = wave ? wave(t) : [0, 0];
    for (let j = 0; j <= m; j++) { const q = cap ? a0 - w[0] + (a1 + w[1] - a0 + w[0]) * j / m : j / m * TAU, k = r * (1 + ridge * Math.cos(lobes * q + twist * t)); P.push(p.x + side.x * Math.cos(q) * k + nup.x * Math.sin(q) * k * flatY, p.y + side.y * Math.cos(q) * k + nup.y * Math.sin(q) * k * flatY, p.z + side.z * Math.cos(q) * k + nup.z * Math.sin(q) * k * flatY); U.push(t * len * .6, j / m); }
  }
  const s = m + 1; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * s + j, b = a + 1, e = a + s, f = e + 1; I.push(a, e, b, b, e, f); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  // the seam along the rope, and the join of a ring, get the same light on both sides
  const N = g.attributes.normal, same = (a, b) => { const x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); };
  if (!cap) for (let i = 0; i <= n; i++) same(i * s, i * s + m); if (closed) for (let j = 0; j <= m; j++) same(j, n * s + j); return g;
}
/* a tin shape: rf(angle) is how far out the edge is; rows are [how far in from the edge, height], from the bottom up */
export function tin(rf, R, rows, {n = 80, cap = 4, bottom = false} = {}) {
  n = Math.max(12, Math.round(n * (lod < 1 ? .65 : 1)));
  const P = [], U = [], I = [], add = (a, r, y, top) => { P.push(Math.cos(a) * r, y, Math.sin(a) * r); top ? U.push(.5 + Math.cos(a) * r * .5, .5 + Math.sin(a) * r * .5) : U.push(a / TAU * 3, y); }, L = [...rows];
  const last = L.at(-1); for (let c = 1; c < cap; c++) L.push([last[0], last[1] + (rows.dome || 0) * (1 - (1 - c / cap) ** 2), 1 - c / cap]);
  for (const [d, y, k = 1] of L) for (let i = 0; i <= n; i++) { const a = i / n * TAU; add(a, Math.max(.01, rf(a) * R - (typeof d === "function" ? d(a) : d)) * k, typeof y === "function" ? y(a) : y, k < 1); }
  const s = n + 1; for (let j = 0; j < L.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * s + i, b = a + 1, c = a + s, d = c + 1; I.push(a, c, b, b, c, d); }
  const m = P.length / 3; P.push(0, (typeof last[1] === "function" ? last[1](0) : last[1]) + (rows.dome || 0), 0); U.push(.5, .5); const o = (L.length - 1) * s; for (let i = 0; i < n; i++) I.push(o + i, m, o + i + 1);
  if (bottom) { const q = P.length / 3; P.push(0, rows[0][1], 0); U.push(.5, .5); for (let i = 0; i < n; i++) I.push(i, i + 1, q); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal; for (let j = 0; j < L.length; j++) { const a = j * s, b = a + n, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } return g;
}
/* ---------- outlines, as distance from the middle at each angle. The front (towards you) is +z, so shapes stand the right way up seen from above */
const seen = {}, table = (key, f) => { if (seen[key]) return seen[key]; const n = 180, l = Array.from({length: n}, (_, i) => f(i / n * TAU)), L = l.map((_, i) => { let s = 0; for (let j = -4; j <= 4; j++) s += l[(i + j + n) % n]; return s / 9; }); return seen[key] = (a) => { const q = ((a / TAU % 1) + 1) % 1 * n, i = Math.floor(q); return L[i % n] + (L[(i + 1) % n] - L[i % n]) * (q - i); }; };
const cast = (pts) => (a) => { const ux = Math.cos(a), uy = -Math.sin(a); let best = .05; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length], ex = x2 - x1, ey = y2 - y1, den = ux * ey - uy * ex; if (Math.abs(den) < 1e-6) continue; const t = (x1 * ey - y1 * ex) / den, k = (x1 * uy - y1 * ux) / den; if (t > 0 && k >= -.001 && k <= 1.001) best = Math.max(best, t); } return best; };
const blobs = (list) => (a) => { const ux = Math.cos(a), uy = -Math.sin(a); let best = 0; for (const [x, y, r] of list) { const d = x * ux + y * uy, h = x * uy - y * ux; if (Math.abs(h) < r) best = Math.max(best, d + Math.sqrt(r * r - h * h)); } return best; };
const heartPts = Array.from({length: 90}, (_, i) => { const t = i / 90 * TAU; return [16 * Math.sin(t) ** 3 / 16.5, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2) / 16.5]; });
export const EDGE = {
  round: () => 1, heart: table("heart", cast(heartPts)), flower: (a) => .87 + .13 * Math.cos(6 * a), star: table("star", (a) => .76 + .24 * Math.cos(5 * (a + Math.PI / 2)) + .02 * Math.cos(10 * (a + Math.PI / 2))),
  square: table("square", (a) => .88 / (Math.abs(Math.cos(a)) ** 7 + Math.abs(Math.sin(a)) ** 7) ** (1 / 7)), cloud: table("cloud", blobs([[-.45, -.1, .5], [.45, -.12, .5], [0, .25, .6], [.0, -.25, .55]])),
};
export const box = (a, b, n = 5) => (q) => (Math.abs(Math.cos(q) / a) ** n + Math.abs(Math.sin(q) / b) ** n) ** (-1 / n);
/* ---------- cutters: outlines made of points, one unit across, y up */
const smooth = (p, k = 2) => { for (; k--;) { const o = []; for (let i = 0; i < p.length; i++) { const [a, b] = p[i], [c, d] = p[(i + 1) % p.length]; o.push([a * .75 + c * .25, b * .75 + d * .25], [a * .25 + c * .75, b * .25 + d * .75]); } p = o; } return p; };
const round = (f, n = 84) => Array.from({length: n}, (_, i) => { const a = -i / n * TAU, r = f(a); return [Math.cos(a) * r, -Math.sin(a) * r]; });
export const CUTS = {
  circle: ["Circle", () => round(() => .92)], heart: ["Heart", () => round(EDGE.heart)], star: ["Star", () => round((a) => EDGE.star(a) * 1.05)], flower: ["Flower", () => round(blobs([0, 1, 2, 3, 4, 5].map((i) => [Math.cos(i / 6 * TAU + .52) * .58, Math.sin(i / 6 * TAU + .52) * .58, .38])))],
  cat: ["Cat", () => round((a) => Math.max(blobs([[0, -.08, .8]])(a), cast([[-.78, .1], [-.72, .98], [-.1, .6]])(a), cast([[.78, .1], [.72, .98], [.1, .6]])(a)), 100)], bear: ["Bear", () => round(blobs([[0, -.08, .8], [-.6, .6, .33], [.6, .6, .33]]), 100)],
  bunny: ["Bunny", () => round(blobs([[0, -.38, .6], [-.27, .3, .24], [-.31, .55, .24], [-.34, .78, .22], [.27, .3, .24], [.31, .55, .24], [.34, .78, .22]]), 110)], fish: ["Fish", () => round((a) => Math.max(blobs([[-.12, 0, .56], [-.36, 0, .48], [.1, 0, .47]])(a), cast([[.2, .12], [.98, .6], [.84, 0], [.98, -.6], [.2, -.12]])(a)), 100)],
  butterfly: ["Butterfly", () => round(blobs([[-.52, .36, .47], [.52, .36, .47], [-.42, -.44, .37], [.42, -.44, .37], [0, 0, .3]]), 100)], moon: ["Moon", (d = 0) => { /* two circles; an inset just makes one smaller and the other bigger */ const R = .97 - d, r = .74 + d, cx = .1, dx = .47, x = (dx * dx + R * R - r * r) / (2 * dx), y = Math.sqrt(R * R - x * x), a0 = Math.atan2(y, x), b0 = Math.atan2(y, x - dx), o = []; for (let i = 1; i < 34; i++) { const a = a0 + (TAU - 2 * a0) * i / 34; o.push([cx + Math.cos(a) * R, Math.sin(a) * R]); } for (let i = 1; i < 26; i++) { const a = -b0 - (TAU - 2 * b0) * i / 26; o.push([cx + dx + Math.cos(a) * r, Math.sin(a) * r]); } return smooth(o, 1); }],
  dino: ["Dinosaur", () => smooth([[-1, -.35], [-.72, -.08], [-.45, .25], [-.1, .4], [.2, .35], [.36, .55], [.4, .85], [.62, .98], [.95, .86], [1, .62], [.72, .52], [.68, .2], [.54, -.2], [.54, -.78], [.22, -.78], [.18, -.42], [-.12, -.42], [-.17, -.78], [-.48, -.78], [-.5, -.36], [-.72, -.42]])], rocket: ["Rocket", () => smooth([[0, 1.08], [.3, .65], [.36, .1], [.36, -.25], [.72, -.55], [.68, -.9], [.3, -.68], [-.3, -.68], [-.68, -.9], [-.72, -.55], [-.36, -.25], [-.36, .1], [-.3, .65]])],
};
const inward = (p, d) => { let area = 0; p.forEach(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; area += x * b - a * y; }); const s = area > 0 ? 1 : -1; return p.map(([x, y], i) => { const [a, b] = p[(i + p.length - 1) % p.length], [c, e] = p[(i + 1) % p.length], tx = c - a, ty = e - b, l = Math.hypot(tx, ty) || 1; return [x - ty / l * d * s, y + tx / l * d * s]; }); };
/* a flat piece with soft edges */
export const slab = (shape, d, b) => { const g = new T.ExtrudeGeometry(shape, {depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: lod < 1 ? 1 : 3, curveSegments: lod < 1 ? 4 : 10}); g.translate(0, 0, -d / 2); return g; };
export function cutShape(id, d = 0) { const s = new T.Shape(); let p = id === "moon" ? CUTS.moon[1](d) : d ? inward(CUTS[id][1](), d) : CUTS[id][1](); if (lod < 1) p = p.filter((_, i) => i % 2 === 0); p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; }
export function cutLine(id) { return CUTS[id][1](); }
