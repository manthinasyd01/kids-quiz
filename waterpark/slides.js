/* Kids Quiz House water park: slides. A slide is a line through the air with a gutter built round it; anyone can slide from anywhere on it.
   const s = new Slide("twist", paint); s.at(distance, out) gives the spot, the way down and which way is up. */
import {T} from "../3d/kit.js";
import {fade, tintOf, clamp, ease, seaMat, Forge} from "../sea/forge.js";
import {rod, ball, ring, RAINBOW} from "../3d/kit.js";
import {SLIDES, DECK, under} from "./plan.js";
import {runMat} from "./water.js";

export const PAINTS = ["#ff5c93", "#ff8a1f", "#ffc531", "#3ccf7e", "#17c1b4", "#2fa8ee", "#7b5cff", "#ffffff"];
export const LOOKS = [["rainbow", "Rainbow"], ["plain", "Plain"], ["stripes", "Stripes"], ["swirl", "Swirls"], ["dots", "Spots"]];
export const FIRST = {twist: {c: "#ff5c93", p: "swirl"}, raft: {c: "#2fa8ee", p: "stripes"}, rainbow: {c: "#ff5c93", p: "rainbow"}};
export const paintOk = (p, d) => ({c: p && PAINTS.includes(p.c) ? p.c : d.c, p: p && LOOKS.some((l) => l[0] === p.p) ? p.p : d.p});
const RB = RAINBOW.map((c) => new T.Color(c)), A = new T.Color(), B = new T.Color(), W = new T.Color("#ffffff");
/* the colour of a slide s along and u across (0 to 1, or the lane number for lanes) */
function hue(out, paint, s, u, lane) {
  A.set(paint.c); const light = paint.c === "#ffffff" ? B.set("#8fdcf5") : B.copy(A).lerp(W, .62);
  if (paint.p === "rainbow") { if (lane >= 0) return out.copy(RB[[0, 2, 3, 4][lane]]); const x = s * .42, i = Math.floor(x); return out.copy(RB[i % 7]).lerp(RB[(i + 1) % 7], ease((x - i - .35) / .3)); }
  if (paint.p === "stripes") return out.copy(((s / .9) % 2 + 2) % 2 < 1 ? A : light); if (paint.p === "swirl") return out.copy(((s / 1.5 + u * 1.5) % 1 + 1) % 1 < .55 ? A : light);
  if (paint.p === "dots") { const a = (s / .95 % 1 + 1) % 1 - .5, row = Math.floor(s / .95) % 2, b = ((u * (lane >= 0 ? 1 : 3) + row * .5) % 1 + 1) % 1 - .5; return out.copy(Math.hypot(a, b * (lane >= 0 ? 1.1 : 1)) < .3 ? light : A); }
  if (lane >= 0 && lane % 2) return out.copy(A).lerp(W, .28); return out.copy(A);
}
const UP = new T.Vector3(0, 1, 0), v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export class Slide {
  constructor(id, paint) {
    const d = this.d = SLIDES[id]; this.id = id; this.g = new T.Group(); this.lanes = d.lanes || 0; const cu = new T.CatmullRomCurve3(d.pts.map((p) => v3(...p)), false, "centripetal"); cu.arcLengthDivisions = 600; const L = this.L = cu.getLength(), n = this.n = Math.round(L / (this.lanes ? .14 : .17)); this.P = []; this.T = []; this.S = []; this.U = []; this.K = [];
    for (let i = 0; i <= n; i++) { this.P.push(cu.getPointAt(i / n)); this.T.push(cu.getTangentAt(i / n).normalize()); }
    for (let i = 0; i <= n; i++) { const a = this.T[Math.max(0, i - 4)], b = this.T[Math.min(n, i + 4)]; this.K.push((a.x * b.z - a.z * b.x) / (8 * L / n)); }
    for (let i = 0; i <= n; i++) { let k = 0, w = 0; for (let j = -7; j <= 7; j++) { const q = this.K[i + j]; if (q !== undefined) { k += q; w++; } } k /= w; const s = v3().crossVectors(this.T[i], UP).normalize(), u = v3().crossVectors(s, this.T[i]); if (!this.lanes) { const roll = clamp(k * (id === "raft" ? .9 : .55), -.42, .42); s.applyAxisAngle(this.T[i], roll); u.applyAxisAngle(this.T[i], roll); } this.S.push(s); this.U.push(u); }
    this.make(paint);
  }
  /* o gets p (the bottom of the slide), t (the way down), s (to the right), u (up), k (how sharply it turns) */
  at(s, o = {}) { const x = clamp(s / this.L, 0, 1) * this.n, i = Math.min(this.n - 1, Math.floor(x)), k = x - i; for (const [a, L] of [["p", this.P], ["t", this.T], ["s", this.S], ["u", this.U]]) (o[a] = o[a] || v3()).copy(L[i]).lerp(L[i + 1], k); o.k = this.K[i]; return o; }
  lane(i) { return (i - (this.lanes - 1) / 2) * this.d.w; }
  /* the shape of the gutter from one edge to the other: [across, up, u, lane] */
  profile() {
    if (this.lanes) { const o = [], w = this.d.w, m = 8; for (let l = 0; l < this.lanes; l++) for (let j = 0; j <= m; j++) { const q = j / m * 2 - 1; o.push([this.lane(l) + q * w / 2, .3 * Math.pow(Math.abs(q), 5) + .0, j / m, l]); } return o; }
    const {R, arc} = this.d, m = this.id === "raft" ? 20 : 18; return Array.from({length: m + 1}, (_, j) => { const a = -arc + 2 * arc * j / m; return [Math.sin(a) * R, R - Math.cos(a) * R, j / m, -1]; });
  }
  make(paint) {
    const pr = this.pr = this.profile(), n = this.n, m = pr.length, pos = [], idx = [], q = v3(), put = (i, x, y) => { q.copy(this.P[i]).addScaledVector(this.S[i], x).addScaledVector(this.U[i], y); return q; };
    for (let i = 0; i <= n; i++) for (const [x, y] of pr) { put(i, x, y); pos.push(q.x, q.y, q.z); } for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { if (this.lanes && pr[j][3] !== pr[j + 1][3]) continue; const a = i * m + j; idx.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); }
    const g = this.geo = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new T.Float32BufferAttribute(new Float32Array(pos.length), 3)); g.setIndex(idx); g.computeVertexNormals(); this.mesh = new T.Mesh(g, seaMat({r: .28, two: true})); this.mesh.castShadow = this.mesh.receiveShadow = true; this.g.add(this.mesh);
    // round edges, so nothing on a slide looks sharp
    const rims = this.lanes ? Array.from({length: this.lanes + 1}, (_, l) => [(l - this.lanes / 2) * this.d.w, .31]) : [[pr[0][0], pr[0][1]], [pr[m - 1][0], pr[m - 1][1]]], rp = [], rn = [], ri = [], K = 6, r = this.lanes ? .085 : this.id === "raft" ? .11 : .075;
    for (const [x, y] of rims) { const b = rp.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j < K; j++) { const a = j / K * Math.PI * 2, c = Math.cos(a), e = Math.sin(a); put(i, x + c * r, y + e * r); rp.push(q.x, q.y, q.z); q.set(0, 0, 0).addScaledVector(this.S[i], c).addScaledVector(this.U[i], e); rn.push(q.x, q.y, q.z); if (i < n) { const t = b + i * K + j, w = b + i * K + (j + 1) % K; ri.push(t, t + K, w, w, t + K, w + K); } } }
    const e = new T.BufferGeometry(); e.setAttribute("position", new T.Float32BufferAttribute(rp, 3)); e.setAttribute("normal", new T.Float32BufferAttribute(rn, 3)); e.setAttribute("color", new T.Float32BufferAttribute(new Float32Array(rp.length).fill(1), 3)); e.setIndex(rp.length / 3 > 65535 ? new T.BufferAttribute(new Uint32Array(ri), 1) : ri); const rim = new T.Mesh(e, seaMat({r: .35, two: true})); rim.castShadow = true; this.g.add(rim);
    // the water that runs down it
    const wp = [], wu = [], wi = [], strips = this.lanes ? Array.from({length: this.lanes}, (_, l) => [this.lane(l), this.d.w * .4]) : [[0, 0]], J = 6; for (const [cx, hw] of strips) { const b = wp.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= J; j++) { const u = j / J, a = (u * 2 - 1) * (this.id === "raft" ? .62 : .8), R = this.d.R; if (this.lanes) put(i, cx + (u * 2 - 1) * hw, .035); else put(i, Math.sin(a) * R * .97, R - Math.cos(a) * R * .965); wp.push(q.x, q.y, q.z); wu.push(u, i / n * this.L * (this.lanes ? 1 : .8)); if (i < n && j < J) { const t = b + i * (J + 1) + j; wi.push(t, t + 1, t + J + 1, t + 1, t + J + 2, t + J + 1); } } }
    const w = new T.BufferGeometry(); w.setAttribute("position", new T.Float32BufferAttribute(wp, 3)); w.setAttribute("uv", new T.Float32BufferAttribute(wu, 2)); w.setIndex(wi); const run = new T.Mesh(w, this.water = runMat(0)); run.renderOrder = 2; this.g.add(run); this.paint(paint);
  }
  paint(p) { this.look = p; const c = this.geo.attributes.color, pr = this.pr, m = pr.length, o = new T.Color(); for (let i = 0; i <= this.n; i++) for (let j = 0; j < m; j++) { hue(o, p, i / this.n * this.L, pr[j][2], pr[j][3]); c.setXYZ(i * m + j, o.r, o.g, o.b); } c.needsUpdate = true; }
}
/* posts that hold the slides up, all added to one Forge */
export function posts(f, slides) {
  const post = (x, y, z, r = .11, c = "#ffffff") => { const h = y - DECK; if (h < .35) return; f.add(rod(r, r, h, 10), c, [x, DECK + h / 2, z]); f.add(rod(r * 1.9, r * 2.3, .14, 14), "#ffd45c", [x, DECK + .07, z]); };
  const t = slides.twist, [hx, hz] = t.d.hub, H = 7.5; f.add(rod(.2, .24, H, 16), "#ffffff", [hx, DECK + H / 2, hz]); for (let i = 0; i < 9; i++) f.add(new T.TorusGeometry(.225, .05, 6, 18), RAINBOW[i % 7], [hx, 1 + i * .8, hz], 1, [Math.PI / 2, 0, 0]); f.add(ball(.42, 20), "#ffc531", [hx, DECK + H + .2, hz]);
  const o = {}; for (let s = 3.2; s < t.L - 4.6; s += 1.57) { t.at(s, o); const dx = o.p.x - hx, dz = o.p.z - hz, a = Math.atan2(dz, dx), l = Math.hypot(dx, dz); f.add(rod(.06, .06, l, 8), "#ffffff", [hx + dx / 2, o.p.y - .06, hz + dz / 2], 1, [0, -a, Math.PI / 2]); }
  t.at(t.L - 2.6, o); post(o.p.x, o.p.y - .02, o.p.z, .09);
  const r = slides.raft; for (const k of [.09, .2, .66, .8]) { r.at(r.L * k, o); const e = 1.15; for (const q of [-e, e]) { const x = o.p.x + o.s.x * q, z = o.p.z + o.s.z * q; if (under(x, z) === "deck") post(x, o.p.y + o.s.y * q + .42, z, .12); } }
  for (const [x, z, k] of [[-18.4, -5.2, .43], [-17.9, -1.7, .53]]) { r.at(r.L * k, o); const h = o.p.y - .1 - DECK; f.add(rod(.17, .2, h + .5, 12), "#ffffff", [x, DECK + h / 2 + .1, z]); f.add(rod(.09, .09, Math.hypot(o.p.x - x, o.p.z - z), 8), "#ffffff", [(o.p.x + x) / 2, o.p.y - .12, (o.p.z + z) / 2], 1, [0, -Math.atan2(o.p.z - z, o.p.x - x), Math.PI / 2]); f.add(ball(.27, 16), "#ff8a1f", [x, o.p.y + .3, z]); }
  const w = slides.rainbow; for (const k of [.12, .33, .56]) { w.at(w.L * k, o); for (const q of [-1.9, 1.9]) post(o.p.x + q, o.p.y, o.p.z, .12); f.add(rod(.09, .09, 4, 8), "#ffffff", [o.p.x, o.p.y - .2, o.p.z], 1, [0, 0, Math.PI / 2]); }
}
