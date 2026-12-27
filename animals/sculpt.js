/* Kids Quiz House animals: a little clay table. Give it blobs and it melts them into one smooth body with painted colours. */
import {T} from "../3d/kit.js";

const rgb = new Map(), tmp = new T.Color();
const col = (c) => { if (Array.isArray(c)) return c; if (!rgb.has(c)) { tmp.set(c); rgb.set(c, [tmp.r, tmp.g, tmp.b]); } return rgb.get(c); };
export const mix3 = (out, c, k) => { const b = col(c); k = k < 0 ? 0 : k > 1 ? 1 : k; out[0] += (b[0] - out[0]) * k; out[1] += (b[1] - out[1]) * k; out[2] += (b[2] - out[2]) * k; };
export const step01 = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* an egg shape: middle, three radii, colour, tilt (turns about x, y, z) */
export const egg = (p, r, c, tilt, k) => ({egg: 1, p, r: Array.isArray(r) ? r : [r, r, r], c, k, m: tilt ? new T.Matrix4().makeRotationFromEuler(new T.Euler(...tilt)).invert().elements : null});
/* a limb: from a to b, thickness at each end, colour */
export const limb = (a, b, r1, r2, c, k) => ({a, b, r1, r2, c, k});
/* the same thing on both sides */
export const both = (fn) => [fn(1), fn(-1)].flat();

function dist(o, x, y, z) {
  if (o.egg) {
    x -= o.p[0]; y -= o.p[1]; z -= o.p[2]; const m = o.m;
    if (m) { const X = m[0] * x + m[4] * y + m[8] * z, Y = m[1] * x + m[5] * y + m[9] * z; z = m[2] * x + m[6] * y + m[10] * z; x = X; y = Y; }
    const r = o.r, a = x / r[0], b = y / r[1], c = z / r[2], k0 = Math.sqrt(a * a + b * b + c * c);
    if (k0 < 1e-4) return -Math.min(r[0], r[1], r[2]);
    const d = a / r[0], e = b / r[1], f = c / r[2]; return k0 * (k0 - 1) / Math.sqrt(d * d + e * e + f * f);
  }
  const A = o.a, B = o.b, ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = x - A[0], vy = y - A[1], vz = z - A[2];
  let t = (vx * ux + vy * uy + vz * uz) / (ux * ux + uy * uy + uz * uz); t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(vx - ux * t, vy - uy * t, vz - uz * t) - (o.r1 + (o.r2 - o.r1) * t);
}
export function field(list, k = .12) {
  const n = list.length;
  const f = (x, y, z) => { let d = dist(list[0], x, y, z); for (let i = 1; i < n; i++) { const o = list[i], e = dist(o, x, y, z), q = o.k ?? k, h = q - Math.abs(d - e); d = Math.min(d, e) - (h > 0 ? h * h / (4 * q) : 0); } return d; };
  /* colour: the nearest blob wins, with a narrow soft edge */
  f.paint = (x, y, z, out) => {
    let d = dist(list[0], x, y, z); const c0 = col(list[0].c); out[0] = c0[0]; out[1] = c0[1]; out[2] = c0[2];
    for (let i = 1; i < n; i++) { const o = list[i], e = dist(o, x, y, z), q = o.k ?? k, w = .035; mix3(out, o.c, step01(-w, w, d - e)); const h = q - Math.abs(d - e); d = Math.min(d, e) - (h > 0 ? h * h / (4 * q) : 0); }
  };
  return f;
}
function bounds(list, pad) {
  const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9], add = (p, r) => { for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i] - r[i]); hi[i] = Math.max(hi[i], p[i] + r[i]); } };
  for (const o of list) { if (o.egg) { const m = Math.max(...o.r); add(o.p, o.m ? [m, m, m] : o.r); } else { add(o.a, [o.r1, o.r1, o.r1]); add(o.b, [o.r2, o.r2, o.r2]); } }
  for (let i = 0; i < 3; i++) { lo[i] -= pad; hi[i] += pad; } return [lo, hi];
}
/* melt the blobs into one skin. fine = how many steps across the longest side; paint(x, y, z, colour, nx, ny, nz) adds markings */
export function sculpt(list, {k = .12, fine = 44, paint} = {}) {
  const f = field(list, k), [lo, hi] = bounds(list, .02), S = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / fine;
  const N = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / S / 4) * 4 + 4), [X, Y, Z] = N, W = X + 1, L = W * (Y + 1), D = new Float32Array(L * (Z + 1)).fill(9);
  for (let i = 0; i < 3; i++) lo[i] -= S * 1.5;
  // only look closely where the skin can be
  const near = S * 4 * .87 * 1.9 + k * .3, seen = new Uint8Array(X / 4 * (Y / 4) * (Z / 4)); let bi = 0;
  for (let c = 0; c < Z; c += 4) for (let b = 0; b < Y; b += 4) for (let a = 0; a < X; a += 4, bi++) {
    const d = f(lo[0] + (a + 2) * S, lo[1] + (b + 2) * S, lo[2] + (c + 2) * S);
    if (Math.abs(d) > near) { if (d < 0) for (let z = c; z <= c + 4; z++) for (let y = b; y <= b + 4; y++) for (let x = a; x <= a + 4; x++) { const q = x + y * W + z * L; if (D[q] === 9) D[q] = -9; } continue; }
    seen[bi] = 1;
    for (let z = c; z <= c + 4; z++) for (let y = b; y <= b + 4; y++) for (let x = a; x <= a + 4; x++) { const q = x + y * W + z * L; if (Math.abs(D[q]) === 9) D[q] = f(lo[0] + x * S, lo[1] + y * S, lo[2] + z * S); }
  }
  const id = new Int32Array(D.length).fill(-1), P = [], I = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let z = 0; z < Z; z++) for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) {
    const q = x + y * W + z * L, v = [D[q], D[q + 1], D[q + W], D[q + W + 1], D[q + L], D[q + L + 1], D[q + L + W], D[q + L + W + 1]];
    let s = 0; for (let i = 0; i < 8; i++) if (v[i] < 0) s++; if (!s || s === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]), g = (i) => (a >> i & 1) + ((b >> i & 1) - (a >> i & 1)) * t; sx += g(0); sy += g(1); sz += g(2); n++; }
    id[q] = P.length / 3; P.push(lo[0] + (x + sx / n) * S, lo[1] + (y + sy / n) * S, lo[2] + (z + sz / n) * S);
  }
  for (let z = 1; z < Z; z++) for (let y = 1; y < Y; y++) for (let x = 1; x < X; x++) {
    const q = x + y * W + z * L, a = D[q] < 0;
    const quad = (n, u, v) => { if (a === D[q + n] < 0) return; const A = id[q], B = id[q - u], C = id[q - u - v], F = id[q - v]; if (A < 0 || B < 0 || C < 0 || F < 0) return; if (a) I.push(A, B, C, A, C, F); else I.push(A, C, B, A, F, C); };
    quad(1, W, L); quad(W, L, 1); quad(L, 1, W);
  }
  const n = P.length / 3, pos = new Float32Array(P), nor = new Float32Array(P.length), cs = new Float32Array(P.length), c = [0, 0, 0], h = S * .35;
  for (let i = 0; i < n; i++) {
    let x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], gx, gy, gz, l;
    for (let t = 0; t < 2; t++) { gx = f(x + h, y, z) - f(x - h, y, z); gy = f(x, y + h, z) - f(x, y - h, z); gz = f(x, y, z + h) - f(x, y, z - h); l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; if (!t) { const d = Math.max(-S, Math.min(S, f(x, y, z))); x -= gx * d; y -= gy * d; z -= gz * d; } }
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; nor[i * 3] = gx; nor[i * 3 + 1] = gy; nor[i * 3 + 2] = gz;
    f.paint(x, y, z, c); if (paint) paint(x, y, z, c, gx, gy, gz); cs[i * 3] = c[0]; cs[i * 3 + 1] = c[1]; cs[i * 3 + 2] = c[2];
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("normal", new T.BufferAttribute(nor, 3)); g.setAttribute("color", new T.BufferAttribute(cs, 3)); g.setIndex(I);
  g.field = f; return g;
}
/* where the skin is, looking straight back from the front (or in from any side) */
export function onSkin(f, x, y, from = 3, z0 = -9) { let z = from; for (let i = 0; i < 60; i++) { const d = f(x, y, z); if (d < .002) return z; z -= Math.max(.004, d * .8); if (z < z0) return null; } return z; }
/* cheap wobble used for fur, rock and spots */
export const wob = (x, y, z) => Math.sin(x * 3.1 + Math.sin(y * 2.3 + z)) * Math.sin(y * 2.7 + Math.sin(z * 3.3)) * Math.sin(z * 2.9 + Math.sin(x * 2.1));
/* distance to the nearest and second-nearest scattered point: patches like a giraffe's coat */
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export function cells(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = 9, b = 9;
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const u = X + i, v = Y + j, w = Z + k, d = Math.hypot(u + .2 + .6 * hash(u, v, w) - x, v + .2 + .6 * hash(v, w, u) - y, w + .2 + .6 * hash(w, u, v) - z); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
  return b - a;
}
