/* The big cake on its own table. It is made with the bakery's cakes, so it can be any shape and colour, or one the child baked. It never runs out. */
import {T, turned, rod, ring, ball} from "../3d/kit.js";
import {Clay, paint, TAU} from "../bakery/clay.js";
import {make, bin, sprinkleOn, fresh as card, tidy as tidyCard, COL, FLAV, BITS, CAKES, TIERS} from "../bakery/bakes.js";
export {COL, FLAV, BITS, CAKES};
export const TOPS = ["cherry", "berry", "star", "heart", "flower", "cream", "gem", "bear", "spr", "blue"];
export const fresh = () => ({s: "round", n: 4, i: 1, f: "van", t: ["flower", "cherry"]});
export function tidy(c) { const d = fresh(); if (!c || typeof c !== "object") return d; const own = c.own ? tidyCard(c.own) : null; return {s: CAKES.some((q) => q[0] === c.s) ? c.s : d.s, n: [1, 2, 3, 4].includes(c.n) ? c.n : d.n, i: Number.isInteger(c.i) && COL[c.i] ? c.i : d.i, f: FLAV[c.f] ? c.f : d.f, t: Array.isArray(c.t) ? c.t.filter((x) => TOPS.includes(x)).slice(0, 3) : d.t, ...(own ? {own} : {})}; }
/* toppings stand in a ring on every layer */
export function cakeCard(c) {
  if (c.own) return c.own; const o = {...card("cake"), s: c.s, n: c.n, i: c.i, f: [c.f]}, L = [], T0 = c.t; if (!T0.length) return o;
  for (let i = 0; i < c.n; i++) { const R = TIERS[i][0], inner = i + 1 < c.n ? TIERS[i + 1][0] : 0, last = i === c.n - 1, r = last ? R * .58 : (R + inner) / 2 - .01, n = last ? 5 : [10, 8, 6, 5][i]; for (let k = 0; k < n; k++) { const a = (k + (i % 2) / 2) / n * TAU + .2, q = c.s === "round" || c.s === "flower" ? 1 : .86; L.push([T0[k % T0.length], Math.cos(a) * r * q, Math.sin(a) * r * q, k]); } if (last) L.push([T0[0], 0, 0, 0]); }
  return sprinkleOn(o, L);
}
export class BigCake {
  constructor(scene, x, z, calm) {
    this.calm = calm; const G = this.g = new T.Group(); G.position.set(x, 0, z); scene.add(G); this.pop = 0; this.t = 0; const q = new Clay();
    /* a round table with a long cloth in folds */
    const pts = []; const n = 96, rows = [[.86, .66], [.9, .64], [.92, .56], [.95, .3], [1.0, .02]], P = [], I = []; rows.forEach(([r, y], j) => { for (let i = 0; i <= n; i++) { const a = i / n * TAU, k = r * (1 + (j > 1 ? .012 * j * Math.cos(a * 14) : 0)); P.push(Math.cos(a) * k, y, Math.sin(a) * k); } }); for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.setAttribute("uv", new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); q.add(g, "#fffaf5"); q.add(rod(.86, .86, .02, 48), "#ffffff", 0, .655, 0);
    for (let j = 0; j < 8; j++) { const p = []; for (let k = 0; k <= 6; k++) { const u = k / 6, a = (j + u) / 8 * TAU; p.push(new T.Vector3(Math.cos(a) * .96, .58 - Math.sin(u * Math.PI) * .13, Math.sin(a) * .96)); } q.add(new T.TubeGeometry(new T.CatmullRomCurve3(p), 10, .02, 6), "#e9b949"); q.add(ball(.04, 9), "#ff8fc0", Math.cos(j / 8 * TAU) * .97, .58, Math.sin(j / 8 * TAU) * .97); }
    q.add(turned([[.6, .66], [.6, .7], [.5, .74], [.5, .8], [.62, .86]], 40), "#fff3d6"); q.add(ring(.51, .02, 40), "#e9b949", 0, .77, 0, 1, [Math.PI / 2, 0, 0]); G.add(q.mesh(paint(.6), true));
  }
  set(c) { this.recipe = c; const k = cakeCard(c); if (this.m) bin(this.m); const m = this.m = make(k, {}), big = c.own && k.k !== "cake"; m.traverse((o) => { o.receiveShadow = false; }); this.s = big ? .62 : .6; m.scale.setScalar(this.s); m.position.y = .87; this.g.add(m); this.top = .87 + m.top * this.s; this.pop = 1; const kind = k.f && k.f[0]; this.col = [FLAV[kind] ? FLAV[kind][1] : "#ffe6ab", k.i === null || k.i === undefined ? "#fffaf0" : COL[k.i][0] === "rainbow" ? "#ff8fc0" : COL[k.i][0]]; }
  /* a slice for somebody */
  slice() { const q = new Clay(), w = (r, h, y, c) => { const s = new T.Shape(); s.moveTo(0, 0); s.absarc(0, 0, r, -.34, .34, false); s.closePath(); q.add(new T.ExtrudeGeometry(s, {depth: h, bevelEnabled: false, curveSegments: 6}), c, -.09, y + h, 0, 1, [Math.PI / 2, 0, 0]); }; w(.2, .055, 0, this.col[0]); w(.2, .012, .055, "#fff6e6"); w(.2, .055, .067, this.col[0]); w(.207, .022, .122, this.col[1]); q.add(ball(.022, 9), "#e23b4a", .02, .16, 0); return q.mesh(paint(.6), false); }
  step(dt) { this.t += dt; this.pop = Math.max(0, this.pop - dt * 1.7); if (this.m) { const k = this.calm ? 0 : Math.sin(this.pop * Math.PI * 2.5) * this.pop * .1; this.m.scale.set(this.s * (1 - k * .5), this.s * (1 + k), this.s * (1 - k * .5)); } }
  end() { if (this.m) bin(this.m); this.g.traverse((m) => m.isMesh && !m.geometry.keep && m.geometry.dispose()); this.g.removeFromParent(); }
}
