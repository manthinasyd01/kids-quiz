/* The hair: about 130 soft locks. Each one has its own length, curl and colours, and swings, bounces and gets out of the way like hair does. */
import {T, mat, ring, ball, flat, SHAPES, rainbowAt} from "../3d/kit.js";
import {capeR, CAPE_Z} from "../3d/person.js";
import {wearPrints, PRINTS, MAXP} from "./print.js";
const RINGS = 34, SIDES = 7, KNOTS = 5, STEPS = 66, DS = .055, MAXL = 3.3, MAXB = 5, B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const norm = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
const seeded = (s) => () => { s = s * 16807 % 2147483647; return s / 2147483647; };

/* gather: where the hair is pulled to (a direction from the middle of the head); tail: what it does from there */
export const STYLES = [
  {id: "down", n: "Down"}, {id: "minis", n: "Mini braids"}, {id: "plaits", n: "Two plaits", at: [[-.93, -.22, .02], [.93, -.22, .02]], tail: "braid"}, {id: "bunches", n: "Bunches", at: [[-.88, .42, -.2], [.88, .42, -.2]], tail: "hang"},
  {id: "pony", n: "Ponytail", at: [[.42, .86, -.3]], tail: "hang"}, {id: "side", n: "Side plait", at: [[.9, -.3, .1]], tail: "braid", via: [-.1, .62, -.8]}, {id: "bun", n: "Bun", at: [[0, .97, -.22]], tail: "bun"},
  {id: "buns", n: "Two buns", at: [[-.64, .77, -.05], [.64, .77, -.05]], tail: "bun"}, {id: "spiky", n: "Spiky"},
];
const line = (z) => z > 0 ? -.05 + .74 * z : -.05 + .5 * z;   // how low hair grows on the head, front to back

export class Hair {
  constructor(person, scene) {
    this.p = person; this.group = scene; this.r = person.r; const rand = seeded(4711), dirs = [];
    const total = 285, ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < total; i++) { const y = 1 - (i + .5) / total * 2, k = Math.sqrt(1 - y * y), a = i * ga, x = Math.cos(a) * k, z = Math.sin(a) * k; if (y > line(z) + .02) dirs.push([x, y, z]); }
    const N = this.N = dirs.length, F = (n) => new Float32Array(n);
    this.d = F(N * 3); this.u = F(N * 4); dirs.forEach((d, l) => { this.d.set(d, l * 3); for (let k = 0; k < 4; k++) this.u[l * 4 + k] = rand(); });
    this.L = F(N); this.curl = F(N); this.mess = F(N); this.wet = F(N); this.glit = F(N); this.knots = F(N * KNOTS * 3);
    this.path = F(N * STEPS * 3); this.surf = F(N); this.tgt = F(N * RINGS * 3); this.pos = F(N * RINGS * 3); this.prev = F(N * RINGS * 3);
    this.style = 0; this.tie = "rainbow"; this.wind = null; this.dirty = new Uint8Array(N).fill(3); this.colDirty = true; this.meanL = 1; this.q = new T.Quaternion(); this.fresh = true; this.awake = 1; this.foam = []; this.time = 0; this.bead = Array.from({length: N}, () => []);
    this.body = 1; this.slot = new Uint8Array(N); this.grp = new Uint8Array(N); this.lead = new Uint8Array(N); this.prints = []; this.makeMesh(); this.makeCap(); this.makeExtras();
  }
  /* ---------- building the shapes */
  makeMesh() {
    const N = this.N, V = N * RINGS * SIDES, g = this.geo = new T.BufferGeometry(), dyn = (n) => { const a = new T.BufferAttribute(new Float32Array(V * n), n); a.setUsage(T.DynamicDrawUsage); return a; };
    g.setAttribute("position", this.aP = dyn(3)); g.setAttribute("normal", this.aN = dyn(3)); g.setAttribute("color", this.aC = dyn(3)); g.setAttribute("rest", this.aR = dyn(3)); g.setAttribute("slot", this.aS = dyn(1));
    const uv = new Float32Array(V * 2), idx = new Uint32Array(N * ((RINGS - 1) * SIDES * 6)); let k = 0;
    for (let l = 0; l < N; l++) for (let i = 0; i < RINGS; i++) for (let s = 0; s < SIDES; s++) {
      const v = (l * RINGS + i) * SIDES + s; uv[v * 2] = Math.cos(s / SIDES * 6.2832); uv[v * 2 + 1] = l + i / (RINGS - 1) * .98 + .005; /* across the lock, and which lock and how far down it */
      if (i < RINGS - 1) { const a = v, b = (l * RINGS + i) * SIDES + (s + 1) % SIDES, c = a + SIDES, d = b + SIDES; idx[k++] = a; idx[k++] = b; idx[k++] = c; idx[k++] = b; idx[k++] = d; idx[k++] = c; }
    }
    g.setAttribute("uv", new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(idx, 1));
    this.mat = new T.MeshStandardMaterial({vertexColors: true, roughness: .95, metalness: 0, envMapIntensity: .6}); this.U = wearPrints(this.mat);
    const m = this.mesh = new T.Mesh(g, this.mat); m.castShadow = true; m.frustumCulled = false; this.group.add(m);
  }
  makeCap() {   // a soft cap under the locks, so there are never gaps
    const A = 64, E = 16, pos = [], idx = [], near = []; this.capDirs = [];
    for (let j = 0; j <= E; j++) for (let i = 0; i <= A; i++) {
      const a = i / A * Math.PI * 2, cx = Math.sin(a), cz = Math.cos(a); let lo = -1.2, hi = 1.55; for (let n = 0; n < 22; n++) { const m = (lo + hi) / 2, z = Math.cos(m) * cz; if (Math.sin(m) > line(z)) hi = m; else lo = m; }
      const el = Math.PI / 2 + (hi - Math.PI / 2) * (j / E), d = [Math.cos(el) * cx, Math.sin(el), Math.cos(el) * cz], k = this.r(...d) + .045 * (1 - smooth(.8, 1, j / E)) + (j === E ? -.02 : 0); pos.push(d[0] * k, d[1] * k, d[2] * k);
      const best = []; for (let l = 0; l < this.N; l++) { const q = (this.d[l * 3] - d[0]) ** 2 + (this.d[l * 3 + 1] - d[1]) ** 2 + (this.d[l * 3 + 2] - d[2]) ** 2; if (best.length < 3 || q < best[2][0]) { best.push([q, l]); best.sort((x, y) => x[0] - y[0]); best.length = Math.min(3, best.length); } }
      near.push(best.map((b) => b[1])); if (i < A && j < E) { const v = j * (A + 1) + i; idx.push(v, v + A + 1, v + 1, v + 1, v + A + 1, v + A + 2); }
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("color", new T.BufferAttribute(new Float32Array(pos.length), 3)); g.setIndex(idx); g.computeVertexNormals(); const V = pos.length / 3;
    g.setAttribute("rest", g.attributes.position.clone()); g.setAttribute("slot", this.cS = new T.BufferAttribute(new Float32Array(V), 1)); g.setAttribute("uv", this.cU = new T.BufferAttribute(new Float32Array(V * 2), 2)); this.capNear = near; this.cap = new T.Mesh(g, this.mat); this.p.head.add(this.cap);
  }
  makeExtras() {
    const inst = (geo, m, n) => { const o = new T.InstancedMesh(geo, m, n); o.setColorAt(0, new T.Color("#fff")); o.count = 0; o.frustumCulled = false; o.castShadow = true; this.group.add(o); return o; };
    this.beads = inst(ball(1, 12), new T.MeshStandardMaterial({roughness: .22}), this.N * MAXB);
    this.sparks = inst(flat(SHAPES.star(4, .34), .1, .02), new T.MeshBasicMaterial({color: "#ffffff"}), this.N * 3); this.sparks.castShadow = false;
    this.suds = inst(ball(1, 14), new T.MeshStandardMaterial({color: "#ffffff", roughness: .18, emissive: "#dff2ff", emissiveIntensity: .25}), 300);
    this.ties = [0, 1].map(() => { const t = new T.Mesh(ring(.15, .06), new T.MeshStandardMaterial({roughness: .4})); t.castShadow = true; t.visible = false; this.p.head.add(t); return t; }); this.o = new T.Object3D(); this.tc = new T.Color();
  }
  /* ---------- where each lock wants to be */
  collide(p, gap) {
    const l = Math.hypot(p[0], p[1], p[2]) || 1, k = this.r(p[0] / l, p[1] / l, p[2] / l) + gap; if (l < k) { p[0] *= k / l; p[1] *= k / l; p[2] *= k / l; }
    const cr = this.p.capeR || capeR, cz = this.p.capeR ? this.p.capeZ : CAPE_Z; if (p[1] < (this.p.capeR ? -.92 : -.99)) { const need = cr(p[1]) + gap * .8, z = p[2] / cz, h = Math.hypot(p[0], z) || .01; if (h < need) { p[0] *= need / h; p[2] *= need / h; } }
  }
  makePath(l) {
    const st = STYLES[this.style], P = this.path, o = l * STEPS * 3, dx = this.d[l * 3], dy = this.d[l * 3 + 1], dz = this.d[l * 3 + 2], u0 = this.u[l * 4], u1 = this.u[l * 4 + 1], u2 = this.u[l * 4 + 2], u3 = this.u[l * 4 + 3];
    const off = (.035 + .02 * u0 + .13 * smooth(-.35, 1, dy)) * (.45 + .55 * this.body); /* hair from the top lies over the hair below it, like tiles on a roof, so locks never cut through each other */ let r0 = this.r(dx, dy, dz) - .03; const p = [dx * r0, dy * r0, dz * r0]; this.surf[l] = 0;
    P[o] = p[0]; P[o + 1] = p[1]; P[o + 2] = p[2];
    const set = (i, q) => { P[o + i * 3] = q[0]; P[o + i * 3 + 1] = q[1]; P[o + i * 3 + 2] = q[2]; };
    if (st.id === "spiky") {
      const e = norm(dx * .95 + (u1 - .5) * .3, dy + .5, dz * .95 + (u2 - .5) * .3); let s = 0;
      for (let i = 1; i < STEPS; i++) { s += DS * Math.exp(-s / 1.15); set(i, [p[0] + e[0] * s, p[1] + e[1] * s - s * s * .05, p[2] + e[2] * s]); } return;
    }
    if (!st.at) {   // loose: over the head, round the face, down past the shoulders
      let v = norm(dx * .4, .2, dz * .4); const part = .22, side = dx + part * smooth(.2, .7, dz) * smooth(.1, .8, dy) > 0 ? 1 : -1, q = [...p];
      for (let i = 1; i < STEPS; i++) {
        const n = norm(...q), h = Math.hypot(n[0], n[2]) || .01, face = Math.max(0, n[1] * -.2 + n[2] * .98 - .46);
        let w = [n[0] / h * .3 + side * face * 4.2, -1, n[2] / h * .3 - face * 1.3 - .12]; const on = smooth(-.32, .12, n[1]), dot = w[0] * n[0] + w[1] * n[1] + w[2] * n[2]; w = [w[0] - n[0] * dot * on, w[1] - n[1] * dot * on, w[2] - n[2] * dot * on]; w = norm(...w);
        if (on < 1) { w[0] *= .3 + .7 * on; w[2] *= .3 + .7 * on; w = norm(...w); }
        v = norm(v[0] * .55 + w[0] * .45, v[1] * .55 + w[1] * .45, v[2] * .55 + w[2] * .45); q[0] += v[0] * DS; q[1] += v[1] * DS; q[2] += v[2] * DS; this.collide(q, off + .02 * Math.min(1, i / 6)); set(i, q);
      } return;
    }
    // gathered: sweep over the head to the hair tie, then the tail
    const gi = st.at.length > 1 ? (dx + (u3 - .5) * .02 < 0 ? 0 : 1) : 0, G = norm(...st.at[gi]), way = st.via ? 1.5 * smooth(.75, -.5, dx * G[0] + dy * G[1] + dz * G[2]) : 0, V = st.via || G, along = (t) => { const a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; return way ? norm(dx * a + V[0] * b * way + G[0] * c, dy * a + V[1] * b * way + G[1] * c, dz * a + V[2] * b * way + G[2] * c) : null; };
    const cos = dx * G[0] + dy * G[1] + dz * G[2], om = Math.acos(Math.max(-1, Math.min(1, cos))), so = Math.sin(om) || 1, slerp = (t) => { const a = Math.sin((1 - t) * om) / so, b = Math.sin(t * om) / so; return norm(dx * a + G[0] * b, dy * a + G[1] * b, dz * a + G[2] * b); }, go = way ? along : slerp;
    let arc = 0; if (way) { let a = go(0); for (let i = 1; i <= 14; i++) { const b = go(i / 14); arc += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.1; a = b; } } else arc = om * 1.12; const n0 = Math.max(1, Math.round(arc / DS)); this.surf[l] = arc;
    for (let i = 1; i < Math.min(STEPS, n0); i++) { const t = i / n0, n = go(t), k = this.r(...n) - .055 + .17 * smooth(.62, 1, t); set(i, [n[0] * k, n[1] * k, n[2] * k]); }
    const kg = this.r(...G) + .13, C = [G[0] * kg, G[1] * kg, G[2] * kg], e1 = Math.abs(G[1]) > .9 ? norm(1, -G[0] / G[1], 0) : norm(G[2], 0, -G[0]), e2 = [G[1] * e1[2] - G[2] * e1[1], G[2] * e1[0] - G[0] * e1[2], G[0] * e1[1] - G[1] * e1[0]];
    const ang = u1 * Math.PI * 2, rad = Math.sqrt(u2), a0 = Math.cos(ang) * rad, b0 = Math.sin(ang) * rad;
    if (st.tail === "bun") {
      const tail = Math.max(.6, this.len(l) - arc), R = st.at.length > 1 ? .3 : .42, size = R * (.72 + .28 * Math.min(1, this.meanL / 1.6)), B = [C[0] + G[0] * size * .62, C[1] + G[1] * size * .62, C[2] + G[2] * size * .62];
      for (let i = n0, s = 0; i < STEPS; i++, s += DS) { const t = Math.min(1.05, s / tail), lat = -1.25 + t * 2.55, A = ang + t * 7.4, cl = Math.cos(lat) * size, sl = Math.sin(lat) * size * .92; set(i, [0, 1, 2].map((k) => B[k] + (e1[k] * Math.cos(A) + e2[k] * Math.sin(A)) * cl + G[k] * sl)); } return;
    }
    const q = [...C], braid = st.tail === "braid",  tailL = Math.max(.5, this.meanL - .9); this.grp[l] = gi; let v = norm(G[0], G[1] * (braid ? .1 : 1.1) + (braid ? 0 : .25), G[2]);
    for (let i = n0, s = 0; i < STEPS; i++, s += DS) {
      const fall = 1 - Math.exp(-DS * (braid ? 9 : 3.1)); v = norm(v[0] * (1 - fall), v[1] * (1 - fall) - fall, v[2] * (1 - fall)); q[0] += v[0] * DS; q[1] += v[1] * DS; q[2] += v[2] * DS; this.collide(q, braid ? .2 : .16);
      const sideV = norm(-v[1] * G[2] + v[2] * G[1], -v[2] * G[0] + v[0] * G[2], -v[0] * G[1] + v[1] * G[0]), out = norm(sideV[1] * v[2] - sideV[2] * v[1], sideV[2] * v[0] - sideV[0] * v[2], sideV[0] * v[1] - sideV[1] * v[0]); let a, b;
      if (braid) a = b = 0;   /* plaits are drawn as links, see link() */
      else { const R = .05 + .2 * (1 - Math.exp(-s * 4.5)) * (1 - .55 * smooth(.55, 1.15, s / tailL)); a = a0 * R; b = b0 * R; }
      set(i, [q[0] + sideV[0] * a + out[0] * b, q[1] + sideV[1] * a + out[1] * b, q[2] + sideV[2] * a + out[2] * b]);
    }
  }
  meanCurl() { let c = 0; for (let l = 0; l < this.N; l += 5) c += this.curl[l]; return Math.min(1, c * 5 / this.N); }
  len(l) { const st = STYLES[this.style]; return st.at ? Math.max(this.L[l], this.surf[l] + (st.tail === "bun" ? .95 : st.tail === "braid" ? .75 : .5)) : this.L[l]; }
  sample(l) {
    const st = STYLES[this.style], len = this.len(l), P = this.path, o = l * STEPS * 3, t0 = l * RINGS * 3, X = this.tgt, ph = this.u[l * 4 + 1] * 6.28, sg = this.u[l * 4 + 2] > .5 ? 1 : -1, m = Math.max(0, this.mess[l] - .22) * (st.tail === "braid" ? 0 : st.tail === "bun" ? .4 : 1.28); /* a little mess is only soft; real mess comes from towels, dryers and bed */
    const cs = st.tail === "bun" ? .15 : st.tail === "braid" ? 0 : st.id === "minis" ? .3 : 1, c = this.curl[l] * cs, wave = Math.max(.72, len / 2.7), amp = .135 * c, sf = this.surf[l];
    for (let i = 0; i < RINGS; i++) {
      const s = len * i / (RINGS - 1), f = Math.min(STEPS - 1.001, s / DS), a = Math.floor(f), k = f - a, j = o + a * 3; let x = P[j] + (P[j + 3] - P[j]) * k, y = P[j + 1] + (P[j + 4] - P[j + 1]) * k, z = P[j + 2] + (P[j + 5] - P[j + 2]) * k;
      if (amp > .002 || m > .01) {
        const v = norm(P[j + 3] - P[j], P[j + 4] - P[j + 1], P[j + 5] - P[j + 2]), n = y > -.9 ? norm(x, y, z) : norm(x, 0, z), b = norm(v[1] * n[2] - v[2] * n[1], v[2] * n[0] - v[0] * n[2], v[0] * n[1] - v[1] * n[0]);
        const g = smooth(sf * .8, sf * .8 + .5, s), w = s / wave * 6.283 * sg + ph, A = amp * g, q = Math.min(1, s * 1.4) * m * .16, w2 = s * 5 + ph * 3; const e = Math.cos(w) * A + Math.sin(w2) * q, h = (Math.sin(w) + .9) * A + Math.cos(w2 * 1.3) * q * .8 + q * .5;
        x += b[0] * e + n[0] * h; y += b[1] * e + n[1] * h; z += b[2] * e + n[2] * h;
      }
      X[t0 + i * 3] = x; X[t0 + i * 3 + 1] = y; X[t0 + i * 3 + 2] = z;
    }
  }
  /* fine lines on the cap that all run to the hair tie, like combed hair */
  comb() { const st = STYLES[this.style], P = this.cap.geometry.attributes.position, A = this.cU.array; for (let v = 0; v < P.count; v++) { const d = norm(P.getX(v), P.getY(v), P.getZ(v)), G = norm(...(st.at ? st.at[st.at.length > 1 && d[0] > 0 ? 1 : 0] : [0, 1, -.1])), e = norm(...(Math.abs(G[1]) > .75 ? [0, -G[2], G[1]] : [-G[1], G[0], 0])), f = [G[1] * e[2] - G[2] * e[1], G[2] * e[0] - G[0] * e[2], G[0] * e[1] - G[1] * e[0]]; A[v * 2] = Math.atan2(d[0] * f[0] + d[1] * f[1] + d[2] * f[2], d[0] * e[0] + d[1] * e[1] + d[2] * e[2]) * 3; A[v * 2 + 1] = -.5; } this.cU.needsUpdate = true; this.cap.scale.setScalar(st.at ? 1.025 : 1); }
  setStyle(i) { this.style = i; this.comb(); let m = 0; for (let l = 0; l < this.N; l++) m += this.L[l]; this.meanL = m / this.N; this.dirty.fill(3); this.awake = 2; }
  touch(l, full) { this.dirty[l] |= full || STYLES[this.style].tail === "bun" ? 3 : 1; this.awake = Math.max(this.awake, 1.2); }
  /* ---------- moving */
  spin(a) { const c = Math.cos(a), s = Math.sin(a); for (const A of [this.pos, this.prev]) for (let i = 0; i < A.length; i += 3) { const x = A[i], z = A[i + 2]; A[i] = c * x + s * z; A[i + 2] = -s * x + c * z; } if (Math.abs(a) > .0005) this.awake = Math.max(this.awake, 1); }
  settle() { this.step(0); this.pos.set(this.tgtW); this.prev.set(this.tgtW); this.fresh = false; this.awake = 1; }
  step(dt) {
    this.time += dt; const N = this.N, X = this.tgt; for (let l = 0; l < N; l++) if (this.dirty[l]) { if (this.dirty[l] & 2) this.makePath(l); this.sample(l); this.dirty[l] = 0; this.restless = true; }
    if (STYLES[this.style].tail === "braid" && this.restless) this.linkUp();
    const W = this.tgtW = this.tgtW || new Float32Array(X.length), h = this.p.head, M = h.matrix; h.updateMatrix(); const e = M.elements;
    for (let i = 0; i < X.length; i += 3) { const x = X[i], y = X[i + 1], z = X[i + 2], k = y < -1 ? Math.max(0, 1 + (y + 1) * 1.2) : 1; if (k > 0) { const a = e[0] * x + e[4] * y + e[8] * z + e[12], b = e[1] * x + e[5] * y + e[9] * z + e[13], c = e[2] * x + e[6] * y + e[10] * z + e[14]; W[i] = x + (a - x) * k; W[i + 1] = y + (b - y) * k; W[i + 2] = z + (c - z) * k; } else { W[i] = x; W[i + 1] = y; W[i + 2] = z; } }
    if (this.fresh && dt) return this.settle(); if (!dt) return;
    this.awake = Math.max(0, this.awake - dt); this.owed = Math.min(4, (this.owed || 0) + dt * 60); while (this.owed >= .5) { this.solve(); this.owed--; }   // always the same small step, however fast the screen is
  }
  solve() {
    const TOP = .16; const P = this.pos, Q = this.prev, W = this.tgtW, wd = this.wind, p = [0, 0, 0], q0 = h3(this.p.head.position);
    for (let l = 0; l < this.N; l++) {
      const o = l * RINGS * 3; P[o] = Q[o] = W[o]; P[o + 1] = Q[o + 1] = W[o + 1]; P[o + 2] = Q[o + 2] = W[o + 2]; const wet = this.wet[l];
      for (let i = 1; i < RINGS; i++) {
        const j = o + i * 3, t = i / (RINGS - 1), k = .34 * (1 - t) * (1 - t) + .072, damp = .885 - wet * .05; let ax = 0, ay = 0, az = 0;
        if (wd) { const dx = P[j] - wd.x, dy = P[j + 1] - wd.y, dz = P[j + 2] - wd.z, d2 = dx * dx + dy * dy + dz * dz, g = wd.k * Math.exp(-d2 / 1.1) * t * (.6 + .4 * Math.sin(this.time * 23 + l * 1.7 + i * .5)); ax = (wd.dx * .7 + dx * .5) * g; ay = (wd.dy * .7 + dy * .5 + .25) * g; az = (wd.dz * .7 + dz * .3) * g; }
        for (let c = 0; c < 3; c++) {
          const m = j + c, now = P[m], v = Math.max(-TOP, Math.min(TOP, (now - Q[m]) * damp)), goal = W[m] * .5 + (P[m - 3] + W[m] - W[m - 3]) * .5; Q[m] = now; P[m] = now + v + (goal - now) * k + (c === 0 ? ax : c === 1 ? ay : az);
        }
        const rx = W[j] - W[j - 3], ry = W[j + 1] - W[j - 2], rz = W[j + 2] - W[j - 1], rest = Math.sqrt(rx * rx + ry * ry + rz * rz), dx = (P[j] - P[j - 3]) * .95 + rx * .05, dy = (P[j + 1] - P[j - 2]) * .95 + ry * .05, dz = (P[j + 2] - P[j - 1]) * .95 + rz * .05, d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-5, s = 1 + (rest / d - 1) * .85;
        p[0] = P[j - 3] + dx * s; p[1] = P[j - 2] + dy * s; p[2] = P[j - 1] + dz * s;
        if (i > 1) { p[0] -= q0[0]; p[1] -= q0[1]; p[2] -= q0[2]; const gx = p[0], gy = p[1], gz = p[2], len = gx * gx + gy * gy + gz * gz; if (len < 1.3 || gy < -.98) this.collide(p, .025); p[0] += q0[0]; p[1] += q0[1]; p[2] += q0[2]; }
        // being pulled back into shape must not add speed, or the hair would never settle
        for (let c = 0; c < 3; c++) { Q[j + c] += (p[c] - P[j + c]) * .8; P[j + c] = p[c]; }
      }
      /* neighbours share how far they have swung, so a lock bends in one soft curve and never crumples */
      for (let c = 0; c < 3; c++) { let before = 0; for (let i = 1; i < RINGS; i++) { const j = o + i * 3 + c, now = P[j] - W[j], next = i < RINGS - 1 ? P[j + 3] - W[j + 3] : now, add = ((before + next) * .5 - now) * .5; before = now; P[j] += add; Q[j] += add; } }
    }
  }
  /* a plait is a row of plump links that lean left, right, left. Each link is one of the locks in it, so it keeps that lock's colour and pattern. */
  linkUp() {
    this.lead.fill(0); this.plait = [0, 1].map((p) => { const ls = []; let m = -1, best = 0; for (let l = 0; l < this.N; l++) if (this.grp[l] === p) { ls.push(l); const k = this.len(l) - this.surf[l]; if (k > best) { best = k; m = l; } } if (m < 0) return null; const n = Math.max(3, Math.min(22, ls.length, Math.round(best / .115))); for (let k = 0; k < n; k++) this.lead[ls[k]] = k + 1; return {m, n, tail: best}; }); this.colDirty = true;
  }
  link(l, A, out) {
    const q = this.plait[this.grp[l]], k = this.lead[l] - 1, R = RINGS - 1, sf = this.surf[q.m] / this.len(q.m), end = k === q.n - 1, o = q.m * RINGS * 3, at = (t, c) => { const f = Math.max(0, Math.min(R - .001, (sf + (1 - sf) * t) * R)), i = Math.floor(f); return A[o + i * 3 + c] + (A[o + i * 3 + 3 + c] - A[o + i * 3 + c]) * (f - i); };
    const t = (k + .35) / q.n, x = at(t, 0), y = at(t, 1), z = at(t, 2), v = norm(at(t + .08, 0) - at(t - .08, 0), at(t + .08, 1) - at(t - .08, 1), at(t + .08, 2) - at(t - .08, 2)), S = norm(-v[1], v[0], 0), sg = end ? 0 : k % 2 ? 1 : -1, big = (1 - .42 * smooth(.35, 1, t)) * (.75 + .25 * this.body) * (k ? 1 : .85), hl = (end ? .24 : .2) * big;
    const a = norm(v[0] * .8 - S[0] * sg * .66, v[1] * .8 - S[1] * sg * .66, v[2] * .8 - S[2] * sg * .66), cx = x + S[0] * sg * .095 * big + (end ? v[0] * .1 : 0), cy = y + S[1] * sg * .095 * big + (end ? v[1] * .1 : 0), cz = z + (k % 2) * .02;
    for (let i = 0; i < RINGS; i++) { const u = -Math.cos(i / R * Math.PI) * hl; out[i * 3] = cx + a[0] * u; out[i * 3 + 1] = cy + a[1] * u; out[i * 3 + 2] = cz + a[2] * u; } return .142 * big;
  }
  /* ---------- drawing */
  draw() {
    const fit = this.restless && this.prints.length, R = this.aR.array; if (fit) { this.restless = false; this.aR.needsUpdate = true; } const N = this.N, vp = this.aP.array, vn = this.aN.array, st = STYLES[this.style], mini = st.id === "minis", braid = st.tail === "braid", cs = this.cs = this.cs || Array.from({length: SIDES}, (_, s) => [Math.cos(s / SIDES * 6.2832), Math.sin(s / SIDES * 6.2832)]);
    for (let l = 0; l < N; l++) {
      const lead = braid && this.lead[l], face = [0, 0, 1], P = lead ? this.tP = this.tP || new Float32Array(RINGS * 3) : this.pos, G = lead ? this.tG = this.tG || new Float32Array(RINGS * 3) : this.tgt; let fat = 0; if (lead) { fat = this.link(l, this.pos, P); if (fit) this.link(l, this.tgt, G); } const o = lead ? 0 : l * RINGS * 3, len = this.len(l), cu = mini || braid ? 0 : this.curl[l], W0 = (mini ? .062 : braid ? .155 : .2 * (1 - .45 * cu)) * (.88 + .24 * this.u[l * 4 + 3]) * Math.min(1, .55 + len * .7) * (1 - this.wet[l] * .22) * this.body, sf = this.surf[l] / len; let bx = 1, by = 0, bz = 0;
      for (let i = 0; i < RINGS; i++) {
        const j = o + i * 3, t = i / (RINGS - 1), a = i ? j - 3 : j, b = i < RINGS - 1 ? j + 3 : j; let tx = P[b] - P[a], ty = P[b + 1] - P[a + 1], tz = P[b + 2] - P[a + 2], tl = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        const x = P[j], y = P[j + 1], z = P[j + 2], yy = y > -.8 ? y : y > -1.3 ? y * (1 - (-.8 - y) * 2) : 0, ex = lead ? face[0] : x, ey = lead ? 0 : yy, ez = lead ? face[2] : z; let cx = ty * ez - tz * ey, cy = tz * ex - tx * ez, cz = tx * ey - ty * ex, cl = Math.sqrt(cx * cx + cy * cy + cz * cz);
        if (cl < .12) { cx = bx; cy = by; cz = bz; } else { cx /= cl; cy /= cl; cz /= cl; if (i && cx * bx + cy * by + cz * bz < 0) { cx = -cx; cy = -cy; cz = -cz; } if (i) { cx = cx * .5 + bx * .5; cy = cy * .5 + by * .5; cz = cz * .5 + bz * .5; cl = Math.sqrt(cx * cx + cy * cy + cz * cz) || 1; cx /= cl; cy /= cl; cz /= cl; } } bx = cx; by = cy; bz = cz;
        const nx = cy * tz - cz * ty, ny = cz * tx - cx * tz, nz = cx * ty - cy * tx; let w, th;
        if (mini) { w = W0 * (i % 2 ? 1.15 : .72) * (t > .96 ? .5 : 1); th = w * .95; }
        else { const tie = sf > 0 ? 1 - .62 * Math.exp(-(((t - sf) * len) ** 2) / .012) : 1; w = W0 * (.62 + .5 * Math.sin(Math.min(1, t * 1.25) * 2.6)) * (1 - Math.pow(t, 4.6) * .9) * tie * (st.id === "down" ? .12 + .88 * smooth(-.02, .3, t * len) : 1); if (lead) w = fat * Math.sin(t * Math.PI); else if (braid && t > sf - .02) w = 0; th = w * (braid ? 1 : .42 + .5 * cu); }
        const base = (l * RINGS + i) * SIDES;
        for (let s = 0; s < SIDES; s++) { const c = cs[s][0], q = cs[s][1], v = (base + s) * 3; vp[v] = x + cx * w * c + nx * th * q; vp[v + 1] = y + cy * w * c + ny * th * q; vp[v + 2] = z + cz * w * c + nz * th * q; if (fit) { R[v] = G[j] + cx * w * c + nx * th * q; R[v + 1] = G[j + 1] + cy * w * c + ny * th * q; R[v + 2] = G[j + 2] + cz * w * c + nz * th * q; } let mx = cx * c * th + nx * q * w, my = cy * c * th + ny * q * w, mz = cz * c * th + nz * q * w; const ml = Math.sqrt(mx * mx + my * my + mz * mz) || 1; vn[v] = mx / ml; vn[v + 1] = my / ml; vn[v + 2] = mz / ml; }
      }
    }
    this.aP.needsUpdate = this.aN.needsUpdate = true; this.U.uSoft.value = mini ? .3 : braid ? .12 : .8 - .35 * this.meanCurl(); if (this.colDirty) this.paint(); this.drawExtras(mini);
  }
  paint() {
    this.colDirty = false; const C = this.aC.array, K = this.knots; let wet = 0;
    for (let l = 0; l < this.N; l++) {
      const rope = STYLES[this.style].tail === "braid" && this.lead[l], sf = rope ? this.surf[l] / this.len(l) + (1 - this.surf[l] / this.len(l)) * (this.lead[l] - .65) / this.plait[this.grp[l]].n : 0, tone = (.95 + .1 * this.u[l * 4 + 2]) * (1 - .38 * this.wet[l]); wet += this.wet[l];
      for (let i = 0; i < RINGS; i++) { const t = rope ? sf : i / (RINGS - 1), f = t * (KNOTS - 1), a = Math.min(KNOTS - 2, Math.floor(f)), k = f - a, o = (l * KNOTS + a) * 3, sh = tone * (.8 + .26 * smooth(0, .3, t) + .06 * t);
        const r = (K[o] + (K[o + 3] - K[o]) * k) * sh, g = (K[o + 1] + (K[o + 4] - K[o + 1]) * k) * sh, b = (K[o + 2] + (K[o + 5] - K[o + 2]) * k) * sh, base = (l * RINGS + i) * SIDES; for (let s = 0; s < SIDES; s++) { const v = (base + s) * 3; C[v] = r; C[v + 1] = g; C[v + 2] = b; } }
    }
    this.aC.needsUpdate = true; this.U.uShine.value = 1 + 1.8 * wet / this.N; const c = this.cap.geometry.attributes.color, A = c.array;
    this.capNear.forEach((n, v) => { for (let k = 0; k < 3; k++) A[v * 3 + k] = (K[n[0] * KNOTS * 3 + k] * .5 + K[n[1] * KNOTS * 3 + k] * .3 + K[n[2] * KNOTS * 3 + k] * .2) * (STYLES[this.style].at ? 1 : .86); }); c.needsUpdate = true;
  }
  drawExtras(mini) {
    const o = this.o, P = this.pos, c = this.tc, rb = this.tie === "rainbow"; let n = 0;
    for (let l = 0; l < this.N; l++) { const B = this.bead[l]; if (!B.length) continue; const len = this.len(l), w = mini ? .085 : .1; for (let b = 0; b < B.length; b++) { const f = Math.max(1, (RINGS - 1) * (1 - (.09 + b * w * 1.95) / len)), i = Math.min(RINGS - 2, Math.floor(f)), k = f - i, j = (l * RINGS + i) * 3; o.position.set(P[j] + (P[j + 3] - P[j]) * k, P[j + 1] + (P[j + 4] - P[j + 1]) * k, P[j + 2] + (P[j + 5] - P[j + 2]) * k); o.rotation.set(0, 0, 0); o.scale.setScalar(w); o.updateMatrix(); this.beads.setMatrixAt(n, o.matrix); this.beads.setColorAt(n++, c.set(B[b])); } }
    this.beads.count = n; if (n) this.beads.instanceMatrix.needsUpdate = this.beads.instanceColor.needsUpdate = true;
    n = 0; for (let l = 0; l < this.N; l++) if (this.glit[l] > .3) for (let b = 0; b < 2; b++) { const i = 3 + Math.floor(((this.u[l * 4 + b] * 7.3) % 1) * (RINGS - 5)), j = (l * RINGS + i) * 3, a = this.aN.array, v = ((l * RINGS + i) * SIDES + (this.u[l * 4 + 2] > .5 ? 2 : 1)) * 3, tw = Math.sin(this.time * (2 + this.u[l * 4] * 3) + l * 2.1 + b * 3); if (tw < -.3) continue;
      const out = P[j] * a[v] + P[j + 1] * a[v + 1] + P[j + 2] * a[v + 2] < 0 ? -1 : 1; o.position.set(P[j] + a[v] * .1 * out, P[j + 1] + a[v + 1] * .1 * out, P[j + 2] + a[v + 2] * .1 * out); o.quaternion.copy(this.q); o.rotateZ(this.time * .5 + l); o.scale.setScalar(.018 + .042 * Math.max(0, tw)); o.updateMatrix(); this.sparks.setMatrixAt(n, o.matrix); this.sparks.setColorAt(n++, c.set(l % 3 ? "#ffffff" : "#ffe9a0")); }
    this.sparks.count = n; if (n) this.sparks.instanceMatrix.needsUpdate = this.sparks.instanceColor.needsUpdate = true;
    n = 0; o.rotation.set(0, 0, 0); for (const f of this.foam) { const j = (f.l * RINGS + f.i) * 3; f.t = Math.min(1, f.t + .08); const s = f.s * f.t * (1 + .06 * Math.sin(this.time * 3 + f.s * 90)); o.position.set(P[j] + f.x, P[j + 1] + f.y, P[j + 2] + f.z); o.scale.setScalar(s); o.updateMatrix(); this.suds.setMatrixAt(n++, o.matrix); }
    this.suds.count = n; if (n) this.suds.instanceMatrix.needsUpdate = true;
    const st = STYLES[this.style]; this.ties.forEach((t, i) => { t.visible = !!(st.at && st.at[i]); if (t.visible) { const G = norm(...st.at[i]), k = this.r(...G) + .11; t.position.set(G[0] * k, G[1] * k, G[2] * k); t.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...G)); t.material.color.set(rb ? "#ffc531" : this.tie); } });
  }
  /* ---------- finding hair under a finger. cam: the camera, turn: how far the chair has turned */
  under(cam, turn, x, y, rad, W, H, deep) {
    const m = this.m4 = this.m4 || new T.Matrix4(); m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(new T.Matrix4().makeRotationY(turn)); const e = m.elements, c = cam.position.clone().applyAxisAngle(new T.Vector3(0, 1, 0), -turn).normalize(), P = this.pos, out = []; let best = 1e9, at = null;
    for (let l = 0; l < this.N; l++) for (let i = 0; i < RINGS; i++) {
      const j = (l * RINGS + i) * 3, px = P[j], py = P[j + 1], pz = P[j + 2], w = e[3] * px + e[7] * py + e[11] * pz + e[15], sx = ((e[0] * px + e[4] * py + e[8] * pz + e[12]) / w * .5 + .5) * W, sy = (.5 - (e[1] * px + e[5] * py + e[9] * pz + e[13]) / w * .5) * H, dx = sx - x, dy = sy - y, d2 = dx * dx + dy * dy;
      if (d2 > rad * rad) continue; const f = px * c.x + py * c.y + pz * c.z; if (f < -.1 && !(deep && py < -.45)) { const side = px * px + py * py + pz * pz - f * f; if (side < 1.02 || (py < -1 && Math.hypot(px, pz / (this.p.capeR ? this.p.capeZ : CAPE_Z)) < (this.p.capeR || capeR)(py) + .5)) continue; }
      out.push(l, i, 1 - Math.sqrt(d2) / rad); if (d2 - f * 60 < best) { best = d2 - f * 60; at = [px, py, pz]; }
    }
    out.at3 = at; return out;
  }
  stain(l, from, w, c) { for (let k = from; k < KNOTS; k++) { const o = (l * KNOTS + k) * 3, q = k === from && from ? w * .55 : w; this.knots[o] += (c.r - this.knots[o]) * q; this.knots[o + 1] += (c.g - this.knots[o + 1]) * q; this.knots[o + 2] += (c.b - this.knots[o + 2]) * q; } this.colDirty = true; }
  dye(l, i, w, c) { const f = i / (RINGS - 1) * (KNOTS - 1); for (let k = 0; k < KNOTS; k++) { const q = w * Math.max(0, 1 - Math.abs(k - f) * .62); if (q <= 0) continue; const o = (l * KNOTS + k) * 3; this.knots[o] += (c.r - this.knots[o]) * q; this.knots[o + 1] += (c.g - this.knots[o + 1]) * q; this.knots[o + 2] += (c.b - this.knots[o + 2]) * q; } this.colDirty = true; }
  /* cutting keeps the colours that are left where they were */
  shorten(l, to) { const k0 = to / this.L[l], K = this.knots, o = l * KNOTS * 3, old = K.slice(o, o + KNOTS * 3); for (let k = 0; k < KNOTS; k++) { const f = k * k0, a = Math.min(KNOTS - 2, Math.floor(f)), q = f - a; for (let c = 0; c < 3; c++) K[o + k * 3 + c] = old[a * 3 + c] + (old[a * 3 + 3 + c] - old[a * 3 + c]) * q; } this.L[l] = to; this.colDirty = true; this.touch(l); }
  colourAt(l, i) { const f = i / (RINGS - 1) * (KNOTS - 1), o = (l * KNOTS + Math.round(f)) * 3; return new T.Color(this.knots[o], this.knots[o + 1], this.knots[o + 2]); }
  fill(c) { for (let l = 0; l < this.N; l++) for (let k = 0; k < KNOTS; k++) { const q = c === "rainbow" ? rainbowAt(Math.atan2(this.d[l * 3], this.d[l * 3 + 2]) / 6.283 + .5) : this.tc.set(c); this.knots.set([q.r, q.g, q.b], (l * KNOTS + k) * 3); } this.colDirty = true; }
/* the colour people would call this hair: the biggest family of colours in it, or "rainbow" when there are lots */
  mainColour() {
    const n = this.N * KNOTS, bins = new Map(), c = new T.Color(), H = {}; for (let i = 0; i < n * 3; i += 3) { c.setRGB(this.knots[i], this.knots[i + 1], this.knots[i + 2]).getHSL(H); const k = H.s < .22 || H.l < .12 ? "g" + Math.round(H.l * 3) : Math.round(H.h * 9) % 9 + (H.l < .3 ? "d" : ""), b = bins.get(k) || [0, 0, 0, 0]; b[0]++; b[1] += c.r; b[2] += c.g; b[3] += c.b; bins.set(k, b); }
    const all = [...bins.entries()].sort((x, y) => y[1][0] - x[1][0]), top = all[0][1]; if (all.filter(([k, b]) => k[0] !== "g" && b[0] > n * .07).length > 4 && top[0] < n * .4) return "rainbow"; return "#" + c.setRGB(top[1] / top[0], top[2] / top[0], top[3] / top[0]).getHexString();
  }
  /* beads thread on from the end of a lock, and slide up to make room */
  thread(l, c) { const B = this.bead[l]; if (B.length >= MAXB || (B.length + 1) * .19 > this.len(l)) return false; B.unshift(c); return true; }
  packBeads() { const pal = [], s = this.bead.map((B) => B.map((c) => { let i = pal.indexOf(c); if (i < 0) i = pal.push(c) - 1; return B64[i % 64]; }).join("")).join("."); return pal.length ? {c: pal.slice(0, 64), s} : null; }
  unpackBeads(d) { const rows = d && Array.isArray(d.c) && typeof d.s === "string" ? d.s.split(".") : []; this.bead = Array.from({length: this.N}, (_, l) => [...(rows[l] || "")].slice(0, MAXB).map((x) => d.c[B64.indexOf(x)]).filter((c) => /^#[0-9a-f]{6}$/i.test(c))); }
  /* ---------- patterns: each lock wears one of up to four at a time */
  print(id, c, big) { const same = this.prints.findIndex((p) => p[0] === id && p[1] === c && p[2] === big); if (same >= 0) return same + 1; let i = this.prints.length; if (i >= MAXP) { const n = Array(MAXP).fill(0); for (const s of this.slot) if (s) n[s - 1]++; i = n.indexOf(Math.min(...n)); for (let l = 0; l < this.N; l++) if (this.slot[l] === i + 1) this.slot[l] = 0; } this.prints[i] = [id, c, big]; this.printed(); return i + 1; }
  printed() { const S = this.aS.array, n = RINGS * SIDES; for (let l = 0; l < this.N; l++) S.fill(this.slot[l], l * n, l * n + n); this.aS.needsUpdate = true; this.capNear.forEach((q, v) => { this.cS.array[v] = this.slot[q[0]]; }); this.cS.needsUpdate = true; this.restless = true; this.prints.forEach(([id, c, big], i) => { this.U.uP.value[i].set(PRINTS.findIndex((p) => p[0] === id) + 1, big ? .5 : .27, c === "rainbow" ? 1 : 0); this.U.uC.value[i].set(c === "rainbow" ? "#ffffff" : c); }); }
  packPrints() { return this.slot.some((s) => s) ? {p: this.prints.map((p) => [...p]), s: [...this.slot].join("")} : null; }
  unpackPrints(d) { this.slot.fill(0); this.prints = []; if (d && Array.isArray(d.p) && typeof d.s === "string") { this.prints = d.p.filter((p) => Array.isArray(p) && PRINTS.some((q) => q[0] === p[0]) && /^(#[0-9a-f]{6}|rainbow)$/i.test(p[1])).slice(0, MAXP).map((p) => [p[0], p[1], !!p[2]]); if (this.prints.length === d.p.length) for (let l = 0; l < this.N; l++) this.slot[l] = Math.min(this.prints.length, +d.s[l] || 0); } this.printed(); }
  setBody(k) { this.body = k; this.dirty.fill(3); this.awake = 2; }
  /* ---------- saving: 15 letters a lock */
  pack() {
    let s = ""; const c = new T.Color(), q = (v, n) => Math.max(0, Math.min(n, Math.round(v)));
    for (let l = 0; l < this.N; l++) { const L = q(this.L[l] / MAXL * 4095, 4095); s += B64[L >> 6] + B64[L & 63] + B64[q(this.curl[l] * 63, 63)] + B64[q(this.mess[l] * 63, 63)] + (this.glit[l] > .3 ? "B" : "A");
      for (let k = 0; k < KNOTS; k++) { const o = (l * KNOTS + k) * 3; c.setRGB(this.knots[o], this.knots[o + 1], this.knots[o + 2]).convertLinearToSRGB(); const v = q(c.r * 15, 15) << 8 | q(c.g * 15, 15) << 4 | q(c.b * 15, 15); s += B64[v >> 6] + B64[v & 63]; } }
    return s;
  }
  unpack(s) {
    if (typeof s !== "string" || s.length !== this.N * 15) return false; const c = new T.Color(), at = (i) => Math.max(0, B64.indexOf(s[i]));
    for (let l = 0; l < this.N; l++) { const o = l * 15; this.L[l] = (at(o) * 64 + at(o + 1)) / 4095 * MAXL; this.curl[l] = at(o + 2) / 63; this.mess[l] = at(o + 3) / 63; this.glit[l] = at(o + 4) ? 1 : 0;
      for (let k = 0; k < KNOTS; k++) { const v = at(o + 5 + k * 2) * 64 + at(o + 6 + k * 2); c.setRGB((v >> 8 & 15) / 15, (v >> 4 & 15) / 15, (v & 15) / 15).convertSRGBToLinear(); this.knots.set([c.r, c.g, c.b], (l * KNOTS + k) * 3); } }
    this.dirty.fill(3); this.colDirty = true; this.awake = 2; return true;
  }
  /* the hair this customer arrives with: the character maker's hairdos, as [style, length, curl, messiness]. Any newer name is matched by the words in it. */
  start(ch) {
    const h = String(ch.h || "none").toLowerCase(), has = (r) => r.test(h), KNOWN = {none: ["down", .6], long: ["down", 2.15], curtains: ["down", 2.15], fringe: ["down", 2.15], wavy: ["down", 2.1, .4], longcurly: ["down", 2, .95], bob: ["down", 1.3], ponytail: ["pony", 2], highpony: ["pony", 2.2], sidepony: ["pony", 1.9], bunches: ["bunches", 1.9], plaits: ["plaits", 2.2], sidebraid: ["side", 2.3], crownbraid: ["down", 2.1], beads: ["minis", 2], bun: ["bun", 2], spacebuns: ["buns", 2], halfup: ["down", 2.1], puffs: ["bunches", 1.4, 1], afro: ["down", 1.15, 1, .3], short: ["down", .85], sidepart: ["down", .8], buzz: ["down", .26], quiff: ["down", .85], tousled: ["down", .85, .15, .6], spiky: ["spiky", .75], curly: ["down", 1, .95], curlyfade: ["down", .7, 1], flattop: ["spiky", .55], bowl: ["down", 1.05], mohawk: ["spiky", .95], swept: ["down", .95], cornrows: ["minis", 1.2], locs: ["minis", 1.5], topknot: ["bun", 1.6], shaggy: ["down", 1.3, .1, .6]};
    const [id, base, curl = 0, mess = 0] = KNOWN[h] || [has(/mini|box|bead|loc/) ? "minis" : has(/braid|plait/) ? "plaits" : has(/buns/) ? "buns" : has(/bun|knot/) ? "bun" : has(/bunch|pigtail/) ? "bunches" : has(/pony/) ? "pony" : has(/spik/) ? "spiky" : "down", has(/short|crop/) ? .85 : 1.9, has(/curl|afro|coil/) ? .95 : 0];
    for (let l = 0; l < this.N; l++) { const z = this.d[l * 3 + 2], y = this.d[l * 3 + 1], fr = z > .42 && Math.abs(this.d[l * 3]) < .55 && y < .82; this.L[l] = base * (.92 + .16 * this.u[l * 4 + 1]) * (fr && id === "down" ? Math.min(1, .62 / base) : 1); this.curl[l] = curl; this.mess[l] = Math.min(1, mess + .18 + .3 * this.u[l * 4 + 2]); this.glit[l] = 0; this.wet[l] = 0; }
    const own = /^#[0-9a-f]{6}$/i.test(ch.hc) ? ch.hc : "#6b3e1f"; if (h === "beads") this.bead.forEach((b, l) => b.push(...["#ff7ab8", "#ffc531", "#1fa6e0", "#2bb673"].slice(l % 3, l % 3 + 2))); this.fill(ch.hc === "rainbow" ? "rainbow" : (h === "none" || !own) && ch.t !== "kid" ? "#" + new T.Color(ch.c).multiplyScalar(.82).getHexString() : own); this.setStyle(STYLES.findIndex((s) => s.id === id));
  }
}
const h3 = (v) => [v.x, v.y, v.z];
export {RINGS, MAXL};
