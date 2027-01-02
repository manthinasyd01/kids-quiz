/* The food side of a meal in 3D: what is on the plate, what a bite takes away, and the piece that goes to the mouth.
   It works on any model on a plate. Models joined by bake() in cooking/make.js say which points are the plate or cup (geometry.userData.parts); in others the pieces are found by which points touch. */
import {T, mat, put, ball, ring} from "../3d/kit.js";
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

/* pieces of a joined shape: walk the triangles and see what hangs together */
function islands(g) {
  const p = g.attributes.position, n = p.count, up = new Int32Array(n).map((_, i) => i), top = (i) => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; }, join = (a, b) => { a = top(a); b = top(b); if (a !== b) up[a] = b; }, seen = new Map();
  for (let i = 0; i < n; i++) { const k = Math.round(p.getX(i) * 2e3) + "," + Math.round(p.getY(i) * 2e3) + "," + Math.round(p.getZ(i) * 2e3); if (seen.has(k)) join(i, seen.get(k)); else seen.set(k, i); }
  const I = g.index, c = I ? I.count : n; for (let i = 0; i < c; i += 3) { const a = I ? I.getX(i) : i; join(a, I ? I.getX(i + 1) : i + 1); join(a, I ? I.getX(i + 2) : i + 2); }
  const m = new Map(); for (let i = 0; i < n; i++) { const t = top(i); if (!m.has(t)) m.set(t, []); m.get(t).push(i); } return [...m.values()];
}

export class Food {
  /* model: the group with the food and its plate. near: which way the eater is, in the model's own directions */
  constructor(model, how, near) {
    this.model = model; this.how = how; this.near = near; model.updateMatrixWorld(true); const inv = model.matrixWorld.clone().invert(), v = V(); this.parts = []; this.meshes = [];
    model.traverse((o) => {
      if (!o.isMesh || !o.visible || o.userData.notFood) return; const M = inv.clone().multiply(o.matrixWorld);
      if (o.isInstancedMesh) { const a = o.instanceMatrix.array, m4 = new T.Matrix4(); for (let i = 0; i < o.count; i++) { m4.fromArray(a, i * 16); v.setFromMatrixPosition(m4).applyMatrix4(M); this.parts.push({o, inst: i, lo: v.clone(), hi: v.clone(), top: this.child(o)}); } return; }
      if (o.geometry.keep) { o.geometry = o.geometry.clone(); o.geometry.userData = {}; } const g = o.geometry, P = g.attributes.position, B = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); B[i * 3] = v.x; B[i * 3 + 1] = v.y; B[i * 3 + 2] = v.z; }
      const me = {o, B, now: B.slice(), back: M.clone().invert(), same: M.elements.every((x, i) => Math.abs(x - (i % 5 ? 0 : 1)) < 1e-5), own: false}; this.meshes.push(me); const add = (ids, dish, piece) => { const lo = V(1e9, 1e9, 1e9), hi = V(-1e9, -1e9, -1e9); for (const i of ids) { v.set(B[i * 3], B[i * 3 + 1], B[i * 3 + 2]); lo.min(v); hi.max(v); } if (ids.length) this.parts.push({me, ids, dish, piece, lo, hi, top: this.child(o)}); };
      const L = g.userData.parts; if (L) for (const [a, n, dish, piece] of L) add(Array.from({length: n}, (_, i) => a + i), !!dish || !!o.userData.dish, piece); else for (const ids of islands(g)) add(ids, !!o.userData.dish);
    });
    for (const p of this.parts) { p.mid = p.lo.clone().add(p.hi).multiplyScalar(.5); p.size = p.hi.clone().sub(p.lo); }
    this.eat = this.parts.filter((p) => !p.dish); const box = (l) => { const b = {lo: V(1e9, 1e9, 1e9), hi: V(-1e9, -1e9, -1e9)}; for (const p of l) { b.lo.min(p.lo); b.hi.max(p.hi); } b.mid = b.lo.clone().add(b.hi).multiplyScalar(.5); b.size = b.hi.clone().sub(b.lo); return b; }; this.boxOf = box; this.box = box(this.eat.length ? this.eat : this.parts); this.all = box(this.parts);
  }
  child(o) { while (o && o.parent && o.parent !== this.model) { if (o.userData.piece) return o; o = o.parent; } return o; }
  /* write moved points back to the picture */
  flush(list) { const v = V(), done = new Set(list.map((p) => p.me).filter(Boolean)); for (const me of done) { const g = me.o.geometry, P = g.attributes.position, A = P.array; for (let i = 0; i < P.count; i++) { if (me.same) { A[i * 3] = me.now[i * 3]; A[i * 3 + 1] = me.now[i * 3 + 1]; A[i * 3 + 2] = me.now[i * 3 + 2]; } else { v.set(me.now[i * 3], me.now[i * 3 + 1], me.now[i * 3 + 2]).applyMatrix4(me.back); A[i * 3] = v.x; A[i * 3 + 1] = v.y; A[i * 3 + 2] = v.z; } } P.needsUpdate = true; if (!me.own) { me.own = true; me.o.frustumCulled = false; } } }
  gone(p) { if (p.eaten) return; p.eaten = 1; if (p.o) { const m = new T.Matrix4().makeScale(0, 0, 0); p.o.setMatrixAt(p.inst, m); p.o.instanceMatrix.needsUpdate = true; return; } const N = p.me.now, c = p.mid; for (const i of p.ids) { N[i * 3] = c.x; N[i * 3 + 1] = c.y; N[i * 3 + 2] = c.z; } }
  /* put parts together that make one thing: a strawberry and its leaves, a bun and its filling */
  clusters() {
    if (this.sets) return this.sets; const L = this.eat, sets = []; if (this.how.one) return this.sets = [this.make(L)];
    /* pieces that say which one they belong to */
    const key = (p) => p.piece || (p.top && p.top.userData.piece) || 0; if (L.some(key)) { const by = new Map(); let k = 0; for (const p of L) { const q = key(p) || "x" + k++; if (!by.has(q)) by.set(q, []); by.get(q).push(p); } return this.sets = [...by.values()].map((l) => this.make(l)); }
    /* a pool of sauce under them stays on the plate */
    const pool = this.how.mode === "hold" && L.length > 4 ? L.filter((p) => p.size.y < .13 && Math.min(p.size.x, p.size.z) > 1.4) : []; this.sauce = pool;
    const area = (p) => p.size.x * p.size.z + p.size.y * (p.size.x + p.size.z) * .5; for (const p of L.filter((p) => !pool.includes(p)).sort((a, b) => area(b) - area(a))) {
      let best = null, bd = 1e9; for (const s of sets) { const q = s.big, small = area(p) < area(q) * .22, k = small ? .62 : .32, dx = Math.abs(p.mid.x - q.mid.x) / Math.max(.02, q.size.x), dz = Math.abs(p.mid.z - q.mid.z) / Math.max(.02, q.size.z), gap = Math.max(p.lo.y - s.hi.y, s.lo.y - p.hi.y); if (dx < k && dz < k && gap < .08 && dx + dz < bd) { bd = dx + dz; best = s; } }
      if (best) { best.l.push(p); best.lo.min(p.lo); best.hi.max(p.hi); } else sets.push({big: p, l: [p], lo: p.lo.clone(), hi: p.hi.clone()});
    }
    return this.sets = sets.map((s) => this.make(s.l));
  }
  make(l) { const b = this.boxOf(l); return {l, ...b, wide: Math.max(b.size.x, b.size.z, b.size.y * .8)}; }
  far(p) { return p.dot(this.near); }

  /* ------------------------------------------------ eaten across a plate, from the near side to the far side */
  plan(n) {
    const S = this.clusters(), pts = []; for (const s of S) { const a = this.span(s); if (s.wide < .62) pts.push([(a[0] + a[1]) / 2, Math.max(.05, s.wide * s.wide)]); else for (let i = 0; i < 10; i++) pts.push([a[0] + (a[1] - a[0]) * (i + .5) / 10, s.wide * s.wide / 10]); }
    pts.sort((a, b) => b[0] - a[0]); const sum = pts.reduce((a, p) => a + p[1], 0); this.cuts = []; let k = 0, w = 0; for (let i = 1; i <= n; i++) { while (k < pts.length && w < sum * i / n - 1e-6) w += pts[k++][1]; this.cuts.push(i === n || k >= pts.length ? -1e9 : (pts[k - 1][0] + pts[k][0]) / 2); } this.at = 1e9; this.k = 0; return n;
  }
  span(s) { let a = 1e9, b = -1e9; for (const x of [s.lo.x, s.hi.x]) for (const z of [s.lo.z, s.hi.z]) { const d = x * this.near.x + z * this.near.z; a = Math.min(a, d); b = Math.max(b, d); } return [a, b]; }
  /* what the next bite is: {at: where it is picked up, shape: the piece itself} */
  next() {
    const cut = this.cuts[this.k], S = this.clusters().filter((s) => !s.gone), swept = S.filter((s) => this.far(s.mid) > cut), small = swept.filter((s) => s.wide < .62).sort((a, b) => b.hi.y - a.hi.y), big = S.filter((s) => s.wide >= .62 && this.span(s)[1] > cut).sort((a, b) => b.wide - a.wide)[0]; const side = V(-this.near.z, 0, this.near.x);
    let piece, at; const first = this.k % 2 === 0 || !small.length; if (big && first) { const c1 = Math.min(this.at, this.span(big)[1]), lo = Math.max(cut, this.span(big)[0]), c0 = Math.max(lo, c1 - .3), m = big.mid.dot(side); piece = this.chunk(big, c0, c1, m - .17, m + .17, side); const f = (c0 + c1) / 2 - big.mid.dot(this.near); at = big.mid.clone().addScaledVector(this.near, f); at.y = this.topAt(big, at); } else if (small.length) { const s = small[0]; piece = this.copy(s); at = V(s.mid.x, s.hi.y - s.size.y * .25, s.mid.z); } else { const s = S[0] || this.make(this.eat); at = s.mid.clone(); piece = this.copy(s); }
    return {at, piece, cut: !!big && first};
  }
  topAt(s, at) { let y = s.lo.y; for (const p of s.l) if (p.me && !p.eaten) for (const i of p.ids) { const dx = p.me.now[i * 3] - at.x, dz = p.me.now[i * 3 + 2] - at.z; if (dx * dx + dz * dz < .09) y = Math.max(y, p.me.now[i * 3 + 1]); } return y > s.lo.y ? y : s.hi.y; }
  /* take it off the plate */
  take() {
    const cut = this.cuts[this.k++], L = []; for (const s of this.clusters()) { if (s.gone) continue; const sp = this.span(s); if (s.wide < .62 ? this.far(s.mid) > cut : sp[0] > cut) { s.gone = 1; s.l.forEach((p) => { this.gone(p); L.push(p); }); } else if (s.wide >= .62 && sp[1] > cut) for (const p of s.l) if (this.clip(p, this.near, () => cut)) L.push(p); } this.at = cut; this.flush(L); return this.k >= this.cuts.length;
  }
  /* everything past c(t) is pressed back to c(t), so the food always stays solid. t runs across the bite */
  clip(p, d, c, side) {
    if (p.eaten) return 0; const far = (x, y, z) => x * d.x + y * d.y + z * d.z, t = side || V(-d.z, 0, d.x), m = p.mid, mt = m.dot(t); if (far(p.o ? p.lo.x : m.x, m.y, m.z) > c(mt) + (p.o ? 0 : Math.max(.02, this.reach(p, d) * .55))) { this.gone(p); return 1; } if (p.o) return 0;
    const N = p.me.now, G = p.me.o.geometry.attributes.normal; let hit = 0; const nd = p.me.same ? d : null; for (const i of p.ids) { const x = N[i * 3], y = N[i * 3 + 1], z = N[i * 3 + 2], over = far(x, y, z) - c(x * t.x + y * t.y + z * t.z); if (over > 0) { N[i * 3] = x - d.x * over; N[i * 3 + 1] = y - d.y * over; N[i * 3 + 2] = z - d.z * over; if (nd && G) G.setXYZ(i, d.x, d.y, d.z); hit = 1; } } if (hit && nd && G) G.needsUpdate = true; return hit;
  }
  reach(p, d) { return Math.abs(d.x) * p.size.x / 2 + Math.abs(d.y) * p.size.y / 2 + Math.abs(d.z) * p.size.z / 2; }

  /* ------------------------------------------------ pieces to carry */
  mesh(p, fn) {
    if (p.eaten || !p.me) return null; const src = p.me.o.geometry, at = new Map(), P = [], N = [], U = [], I = [], col = src.attributes.color, C = col ? [] : null, n = src.attributes.normal, u = src.attributes.uv, v = V(), nm = p.me.same ? null : p.me.back.clone().invert(); for (const i of p.ids) { at.set(i, at.size); v.set(p.me.now[i * 3], p.me.now[i * 3 + 1], p.me.now[i * 3 + 2]); if (fn) fn(v); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i); if (nm) v.transformDirection(nm); N.push(v.x, v.y, v.z); U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); if (C) C.push(col.getX(i), col.getY(i), col.getZ(i)); }
    const X = src.index, c = X ? X.count : src.attributes.position.count; if (!p.tri) { p.tri = []; for (let i = 0; i < c; i += 3) { const a = X ? X.getX(i) : i; if (at.has(a)) p.tri.push(a, X ? X.getX(i + 1) : i + 1, X ? X.getX(i + 2) : i + 2); } } for (const i of p.tri) I.push(at.get(i)); return {P, N, U, I, C, m: p.me.o.material};
  }
  join(list) { const by = new Map(), g = new T.Group(); for (const q of list) { if (!q) continue; if (!by.has(q.m)) by.set(q.m, {P: [], N: [], U: [], I: [], L: [], C: []}); const b = by.get(q.m), n = b.P.length / 3; b.L.push([n, q.P.length / 3, 0]); for (const x of q.P) b.P.push(x); for (const x of q.N) b.N.push(x); for (const x of q.U) b.U.push(x); for (const i of q.I) b.I.push(n + i); if (q.C || b.C.length) { while (b.C.length < n * 3) b.C.push(1); for (const x of q.C || q.P.map(() => 1)) b.C.push(x); } } for (const [m, b] of by) { const G = new T.BufferGeometry(); G.setAttribute("position", new T.Float32BufferAttribute(b.P, 3)); G.setAttribute("normal", new T.Float32BufferAttribute(b.N, 3)); G.setAttribute("uv", new T.Float32BufferAttribute(b.U, 2)); G.setIndex(b.I); if (b.C.length) G.setAttribute("color", new T.Float32BufferAttribute(b.C, 3)); G.userData.parts = b.L; const o = new T.Mesh(G, m); o.castShadow = false; o.frustumCulled = false; g.add(o); } return g; }
  copy(s) { return this.centre(this.join(s.l.map((p) => this.mesh(p)))); }
  /* a square cut from a big thing, with all its layers */
  chunk(s, c0, c1, t0, t1, side) { const d = this.near, L = []; for (const p of s.l) { const f = this.far(p.mid), r = this.reach(p, d), a = p.mid.dot(side), ra = this.reach(p, side); if (f + r < c0 + .02 || f - r > c1 - .02 || a + ra < t0 || a - ra > t1) continue; L.push(this.mesh(p, (v) => { const x = v.dot(d), y = v.dot(side), x2 = Math.max(c0, Math.min(c1, x)), y2 = Math.max(t0, Math.min(t1, y)); v.addScaledVector(d, x2 - x).addScaledVector(side, y2 - y); })); } const g = this.join(L); g.children.forEach((o) => o.geometry.computeVertexNormals()); return this.centre(g); }
  centre(g) { const b = new T.Box3(), v = V(); for (const o of g.children) { const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) b.expandByPoint(v.fromBufferAttribute(P, i)); } const w = new T.Group(); if (b.isEmpty()) { put(w, ball(.12, 12), mat("#e9b45e")); w.userData.size = .24; return w; } const c = b.getCenter(V()), s = b.getSize(V()); g.position.copy(c).negate(); w.add(g); w.userData.size = Math.max(s.x, s.y, s.z); return w; }

  /* ------------------------------------------------ bowls and cups: the level goes down */
  levels(n) { this.n = n; this.k = 0; const L = this.eat; let big = null, most = 0; const by = new Map(); for (const p of L) { const m = p.o ? p.o.material : this.paint(p), a = p.size.x * p.size.z; by.set(m, (by.get(m) || 0) + a); if (!p.o && a > most) { most = a; big = p; } } this.main = big; this.mats = [...by].sort((a, b) => b[1] - a[1]).map((q) => q[0]); this.base = Math.min(this.box.lo.y, this.main ? this.main.lo.y : 9); return n; }
  /* the colour of one part of something painted all over in one go */
  paint(p) { const m = p.me.o.material, c = p.me.o.geometry.attributes.color; if (!m.vertexColors || !c) return m; const i = p.ids[p.ids.length >> 1], h = "#" + new T.Color(c.getX(i), c.getY(i), c.getZ(i)).multiply(m.color).getHexString(), K = this.paints = this.paints || {}; return K[h] || (K[h] = mat(h, {r: .5})); }
  lower(k) {
    /* k: how much is left, 1 to 0 */
    const b = this.base, L = this.eat, r = .42 + .58 * k, out = k <= .02; for (const p of L) { if (p.o) { if (out) this.gone(p); continue; } if (out) { this.gone(p); continue; } const N = p.me.now, B = p.me.B; for (const i of p.ids) { N[i * 3] = B[i * 3] * r; N[i * 3 + 1] = b + (B[i * 3 + 1] - b) * k - (1 - k) * Math.max(0, b - .17); N[i * 3 + 2] = B[i * 3 + 2] * r; } } this.flush(L); this.left = k;
  }
  surface() { const k = this.left ?? 1; return V(this.near.x * .25 * k, this.base + (this.box.hi.y - this.base) * k * .72, this.near.z * .25 * k); }
  /* a drink: the liquid is cut off at its level, and what floats comes down with it */
  drinkTo(k) { const L = this.eat; if (this.liq === undefined) { const w = Math.max(...L.map((p) => p.size.x)); this.pool = L.filter((p) => p.me && p.size.x > w * .72 && Math.abs(p.size.x - p.size.z) < .1 && p.ids.length > 60 && p.lo.y < this.box.lo.y + this.box.size.y * .7); if (!this.pool.length) this.pool = [L[0]].filter(Boolean); this.liq = Math.max(...this.pool.map((p) => p.hi.y)); this.floor = Math.min(...this.pool.map((p) => p.lo.y)); } const y = this.floor + (this.liq - this.floor) * Math.max(.015, k), down = this.liq - y; for (const p of L) { if (!p.me) continue; const N = p.me.now, B = p.me.B, pool = this.pool.includes(p), float = p.mid.y > this.liq - .12; for (const i of p.ids) N[i * 3 + 1] = pool ? Math.min(B[i * 3 + 1], y) : float ? B[i * 3 + 1] - down : Math.min(B[i * 3 + 1], y); if (!pool && !float && p.lo.y > y) this.gone(p); } if (k <= .02) L.forEach((p) => this.gone(p)); this.flush(L); }
}
/* a mouthful for a spoon, in the food's own colours; or noodles wound round a fork */
export function spoonful(food, twirl, hand) {
  const g = new T.Group(), M = food.mats, A = M[0] || mat("#ffd75a"), B = M[1] || A;
  if (hand) { [[0, 0, 0], [.12, .02, .1], [-.11, .01, .08]].forEach(([x, y, z], i) => put(g, ball(.1, 14), M[i] || A, x, y, z)); g.userData.size = .36; }
  else if (twirl) { const N = food.noodle || A; for (let i = 0; i < 5; i++) { const o = put(g, ring(.1 + (i % 2) * .025, .034, 16), N, 0, (i - 2) * .045, 0); o.rotation.set(Math.PI / 2 + (i - 2) * .16, i * .2, 0); } for (const [x, z, h] of [[.08, .03, .34], [-.06, -.05, .24], [.0, .09, .29]]) { const c = new T.CatmullRomCurve3([V(x, -.03, z), V(x * 1.4, -h * .5, z * 1.3), V(x * .8, -h, z * .6)]); put(g, new T.TubeGeometry(c, 10, .03, 7), N); } g.userData.size = .3; }
  else { put(g, ball(1, 18), A, 0, .0, 0, [.17, .1, .19]); [[.07, .07, .03], [-.06, .075, -.05], [0, .085, .08]].forEach(([x, y, z], i) => put(g, ball(.052, 10), M[1 + i] || B, x, y, z)); g.userData.size = .36; }
  g.children.forEach((o) => { o.castShadow = false; }); return g;
}
