/* How everybody moves. A formation says where each guest stands at a moment of the music and whose hand they hold; a move says what their body does. Dancing is for friends of any age: partners change, and nobody is ever left out or marked. */
import {T} from "../3d/kit.js";
import {ground, LAND, FOOT} from "./room.js";
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, ease = (x) => x * x * (3 - 2 * x), hump = (x) => Math.max(0, sin(x * Math.PI));
/* x runs from 0 to 1 over two beats. Angles are for Guest.finish() */
export const MOVES = {
  step: ["Side step", (x) => ({dx: .16 * sin(x * TAU), cz: -.09 * sin(x * TAU), aLx: -.2, aRx: -.2, aLz: .45, aRz: .45, eL: -.7, eR: -.7, lL: -.3 * hump((x * 2) % 1) * (x < .5), lR: -.3 * hump((x * 2) % 1) * (x >= .5), kL: .6 * hump((x * 2) % 1) * (x < .5), kR: .6 * hump((x * 2) % 1) * (x >= .5), up: .02 * Math.abs(sin(x * TAU))})],
  clap: ["Clap", (x) => { const c = Math.abs(sin(x * TAU)); return {aLx: -1.15, aRx: -1.15, aLz: -.32 + .5 * c, aRz: -.32 + .5 * c, eL: -.75, eR: -.75, up: .015 * c, cz: .05 * sin(x * TAU)}; }],
  twirl: ["Twirl", (x) => ({spin: TAU * ease(x), aLz: 1.15, aRz: 1.15, eL: -.3, eR: -.3, up: .05, flare: hump(x) * 1.6})],
  jump: ["Jump", (x) => { const h = hump((x * 2) % 1); return {up: .34 * h, aLz: .5 + 1.9 * h, aRz: .5 + 1.9 * h, kL: .7 * h, kR: .7 * h, lL: -.25 * h, lR: -.25 * h}; }],
  wave: ["Big wave", (x) => ({aRz: 2.45, eR: -.15, er: .5 * sin(x * TAU * 2), aLz: .35, eL: -.6, ht: -.1, cz: .05 * sin(x * TAU)})],
  bow: ["Bow", (x) => { const h = hump(x); return {cx: .62 * h, aRx: -.55 * h, aRz: -.25 * h + .16, eR: -1.55 * h, aLz: .16 + .85 * h, kL: .28 * h, kR: .12 * h, lL: -.14 * h}; }],
  reach: ["Reach up", (x) => ({aLz: 2.7 + .2 * sin(x * TAU), aRz: 2.7 - .2 * sin(x * TAU), eL: -.1, eR: -.1, cz: .13 * sin(x * TAU), up: .05})],
  wiggle: ["Wiggle", (x) => ({cy: .36 * sin(x * TAU * 2), cz: .1 * sin(x * TAU * 2 + 1), aLx: -.9, aRx: -.9, aLz: .4, aRz: .4, eL: -1.5, eR: -1.5, kL: .18, kR: .18, lL: -.12, lR: -.12, up: -.02})],
  kick: ["Kick", (x) => { const h = hump((x * 2) % 1), l = x < .5; return {lL: l ? -.95 * h : 0, lR: l ? 0 : -.95 * h, kL: l ? .2 * h : 0, kR: l ? 0 : .2 * h, aLz: .75, aRz: .75, eL: -.4, eR: -.4, up: .06 * h}; }],
  star: ["Star jump", (x) => { const h = Math.abs(sin(x * TAU)); return {aLz: .3 + 2.0 * h, aRz: .3 + 2.0 * h, lLz: .5 * h, lRz: .5 * h, up: .12 * h, eL: -.1, eR: -.1}; }],
  tiptoe: ["Tiptoe", (x) => ({up: .08 + .015 * sin(x * TAU * 2), aLz: 2.35, aRz: 2.35, eL: 0, eR: 0, el: -.95, er: .95, cy: .2 * sin(x * TAU), flare: .2})],
  stomp: ["Stomp", (x) => { const h = hump((x * 2) % 1), l = x < .5; return {lL: l ? -.85 * h : 0, kL: l ? 1.25 * h : 0, lR: l ? 0 : -.85 * h, kR: l ? 0 : 1.25 * h, aLx: l ? .3 : -.7, aRx: l ? -.7 : .3, eL: -.9, eR: -.9, cz: .04 * (l ? 1 : -1)}; }],
};
export const MOVE_IDS = Object.keys(MOVES), MAX_MOVES = 8;
export const START = ["step", "clap", "twirl", "reach"];
export const DANCES = {pairs: ["Two by two", "Hold hands with a friend"], circle: ["Big circle", "Everybody holds hands"], train: ["Dance train", "Follow the leader"], free: ["Their own way", "Everyone picks their own moves"], mine: ["My dance", "You choose the moves"]};
export const DANCE_IDS = Object.keys(DANCES);
/* spots to rest in, front first */
const REST = [[-.75, .75], [.75, .75], [-2.25, .35], [2.25, .35], [-1.5, -.65], [1.5, -.65], [0, -.85], [0, 1.75]];
export const restSpot = (i, n) => n === 1 ? [0, .5] : REST[i % REST.length];
const pathAt = (u) => [2.75 * sin(u), .1 + 1.2 * sin(2 * u)];
/* equal steps along the figure of eight */
const TRACK = (() => { const N = 240, l = [0]; let p = pathAt(0); for (let i = 1; i <= N; i++) { const q = pathAt(i / N * TAU); l.push(l[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); p = q; } const L = l[N]; return {L, at(s) { s = ((s % L) + L) % L; let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; l[m] > s ? b = m : a = m; } const u = (a + (s - l[a]) / (l[b] - l[a])) / N * TAU, p = pathAt(u), q = pathAt(u + .01); return [p[0], p[1], Math.atan2(q[0] - p[0], q[1] - p[1])]; }}; })();
const hop = (b) => .022 * Math.abs(sin(b * Math.PI));
/* a small step on the spot, in time */
const shuffle = (b, k = 1) => { const x = (b / 2) % 1, h = hump((x * 2) % 1), l = x < .5; return {up: hop(b) * k, lL: l ? -.32 * h * k : 0, kL: l ? .55 * h * k : 0, lR: l ? 0 : -.32 * h * k, kR: l ? 0 : .55 * h * k, cz: .05 * sin(b * Math.PI) * k, ht: .06 * sin(b * Math.PI) * k}; };

export class Floor {
  constructor(calm) { this.calm = calm; this.all = []; this.dance = null; this.moves = START; this.star = null; this.t = 0; this.off = 0; }
  /* f: the Guest. from: true when they come in at the top of the stairs */
  add(f, from) { const d = {f, x: 0, z: 0, h: 0, v: 0, path: [], at: null, seed: Math.floor(Math.random() * 99), turnAt: 2 + Math.random() * 6}; this.all.push(d); const p = restSpot(this.all.length - 1, this.all.length); if (from && !this.calm) { d.x = 0; d.z = LAND.z; d.path = [[0, LAND.z + .3], [0, FOOT]]; } else { d.x = p[0]; d.z = p[1]; } f.group.position.set(d.x, ground(d.x, d.z), d.z); return d; }
  /* off home, back up the stairs */
  leave(d, done) { d.gone = done; d.away = true; const i = this.here().length; if (this.star === d) this.star = null; if (this.calm) { this.drop(d); return; } d.path = Math.abs(d.x) < 1.5 && d.z < FOOT ? [[0, LAND.z]] : [[0, FOOT], [0, LAND.z]]; d.at = null; }
  drop(d) { this.all = this.all.filter((x) => x !== d); d.gone && d.gone(d); }
  here() { return this.all.filter((d) => !d.away); }
  set(name, beat) { if (name !== this.dance) { this.dance = name; this.off = beat; } }
  /* where d should be, and what they do. b: beats since the dance began */
  plan(L, b) {
    const n = L.length, calm = this.calm, go = calm ? 0 : b, name = this.star && L.includes(this.star) && this.dance ? "star" : this.dance; for (const d of L) { d.pose = null; d.link = null; }
    if (!n) return; if (!name) { L.forEach((d, i) => { if (d.at) { d.want = [d.at[0], d.at[1], d.at[2] ?? 0]; return; } const [x, z] = restSpot(i, n); d.want = [x, z, clampA(-x * .1 + (d.look || 0))]; }); return; }
    if (name === "star") { const R = L.filter((d) => d !== this.star), m = R.length; this.star.want = [0, .15, 0]; this.star.pose = this.move(MOVE_IDS[(Math.floor(b / 4) * 5 + this.star.seed) % MOVE_IDS.length], b); R.forEach((d, i) => { const a = m === 1 ? .9 : -1.35 + 2.7 * i / (m - 1), x = sin(a) * 2.25, z = .15 - cos(a) * 1.35; d.want = [x, z, Math.atan2(-x, .15 - z + .7)]; d.pose = this.move("clap", b); }); return; }
    if (n === 1 && ["pairs", "circle", "train"].includes(name)) { const d = L[0], q = Math.floor(b / 4) % 3; d.want = [.9 * sin(go * TAU / 24), .4, 0]; d.pose = this.move(["step", "twirl", "reach"][q], b); return; }
    if (name === "pairs") return this.pairs(L, b, go); if (name === "circle") return this.circle(L, b, go);
    if (name === "train") { let s = go * TRACK.L / 44; L.forEach((d, i) => { if (i) s -= Math.max(.56, Math.min(.95, (d.f.wide + L[i - 1].f.wide) * .8)); d.want = TRACK.at(s); d.pose = {...shuffle(b, 1), cz: .1 * sin(b * Math.PI)}; if (i) d.link = {front: L[i - 1]}; else { d.pose.aRz = 2.3; d.pose.eR = -.2; d.pose.er = .4 * sin(b * Math.PI); } }); return; }
    if (name === "mine") { const cols = n <= 3 ? n : Math.ceil(n / 2), M = this.moves.length ? this.moves : START, k = Math.floor(b / 2) % M.length; this.at = k; L.forEach((d, i) => { const row = i < cols ? 0 : 1, c = row ? n - cols : cols, j = row ? i - cols : i, gap = Math.min(1.35, 5.4 / Math.max(1, c)); d.want = [(j - (c - 1) / 2) * gap, row ? -.65 : .75, 0]; d.pose = this.move(M[k], b); }); return; }
    L.forEach((d, i) => { const [x, z] = restSpot(i, n), q = Math.floor(b / 4); d.want = [x, z, clampA(-x * .08)]; d.pose = this.move(MOVE_IDS[(q * 7 + d.seed + i * 5) % MOVE_IDS.length], b); });
  }
  move(id, b) { const p = {...(MOVES[id] || MOVES.step)[1]((b / 2) % 1)}; if (this.calm) { p.spin = 0; p.flare = 0; p.dx = 0; p.up = (p.up || 0) * .2; for (const k in p) if (["cx", "cy", "cz", "lL", "lR", "kL", "kR"].includes(k)) p[k] *= .5; } return p; }
  pairs(L, b, go) {
    /* every 32 beats the partners change */
    const n = L.length, turn = Math.floor(b / 32), O = L.map((_, i) => L[i % 2 ? (i + turn * 2) % n : i]), seen = new Set(O), list = seen.size === n ? O : L, g = Math.max(1, Math.floor(n / 2)), P = []; for (let i = 0; i < g; i++) P.push(list.slice(i * 2, i === g - 1 ? n : i * 2 + 2));
    P.forEach((p, i) => {
      const a = i / g * TAU + go * TAU / 56, cx = g === 1 ? .35 * sin(go * TAU / 32) : cos(a) * 2.15, cz = g === 1 ? .3 : .05 + sin(a) * 1.1, spin = go * TAU / 16 * (i % 2 ? 1 : -1) + i; if (p.length > 2) { this.ring(p, cx, cz, b, spin * .6, 0); return; }
      const [u, v] = p, reach = (u.f.reach + v.f.reach) * .9, sep = Math.max(.6, Math.min(reach, (u.f.wide + v.f.wide) * .98)), up = !this.calm && b % 16 > 12 ? hump((b % 16 - 12) / 4) : 0; p.forEach((d, k) => { const s = k ? -1 : 1; d.want = [cx + sin(spin) * sep / 2 * s, cz + cos(spin) * sep / 2 * s, spin + (k ? 0 : Math.PI)]; d.pose = {...shuffle(b, this.calm ? .4 : .8), cz: .07 * sin(b * Math.PI / 2) * s}; }); u.link = {to: v, up}; v.link = {to: u, up};
    });
  }
  circle(L, b, go) { if (L.length === 2) return this.pairs(L, b, go); const x = b % 16, inn = this.calm ? 0 : x > 8 ? hump((x - 8) / 8) : 0; this.ring(L, 0, .05, b, go * TAU / 44, inn); }
  ring(L, cx, cz, b, turn, inn) { let s = 0; const n = L.length, gaps = L.map((d, i) => { const e = L[(i + 1) % n]; return Math.max(.74, Math.min((d.f.reach + e.f.reach) * .95, Math.max(.95, (d.f.wide + e.f.wide) * .96))); }); s = gaps.reduce((a, v) => a + v, 0); const R = Math.max(.5, s / TAU) * (1 - inn * .22); let a = turn; L.forEach((d, i) => { d.want = [cx + sin(a) * R, cz + cos(a) * R * (n > 5 ? .86 : 1), a + Math.PI]; d.pose = {...shuffle(b, this.calm ? .4 : 1), cx: .05 * inn}; d.link = {left: L[(i + n - 1) % n], right: L[(i + 1) % n], up: inn}; a += gaps[i] / s * TAU; }); }
  /* every frame */
  step(dt, beat) {
    this.t += dt; for (const d of this.all) if (d.solo) { d.want = [...d.solo]; d.pose = d.link = null; } const L = this.here().filter((d) => !d.path.length && !d.solo), b = Math.max(0, beat - this.off); this.plan(L, b); const F = 1 - Math.exp(-dt * 10);
    for (const d of [...this.all]) {
      let w = d.want || [d.x, d.z, d.h], fast = this.dance ? 2.3 : 1.35; const old = [d.x, d.z];
      if (d.path.length) { const p = d.path[0], q = Math.hypot(p[0] - d.x, p[1] - d.z); fast = 1.35; if (q < .12) { d.path.shift(); if (!d.path.length && d.away) { this.drop(d); continue; } } w = [p[0], p[1], q > .05 ? Math.atan2(p[0] - d.x, p[1] - d.z) : d.h]; }
      const X = w[0] + (d.pose && d.pose.dx || 0), Z = w[1], far = Math.hypot(X - d.x, Z - d.z), most = fast * dt, k = Math.min(1, d.path.length ? most / Math.max(.001, far) : Math.min(F * 1.6, most / Math.max(.001, far))); d.x += (X - d.x) * k; d.z += (Z - d.z) * k; const v = Math.hypot(d.x - old[0], d.z - old[1]) / Math.max(.001, dt); d.v += (v - d.v) * F; d.far = far;
      const lost = d.path.length || far > .4, head = lost && far > .15 ? Math.atan2(X - d.x, Z - d.z) : w[2]; d.h += wrapA(head - d.h) * (1 - Math.exp(-dt * (lost ? 8 : 11)));
      const f = d.f, stride = lost || (!d.pose && d.v > .3) || (this.dance === "train" && !this.star); f.act2 = stride && d.v > .15 ? "walk" : "idle"; if (f.base !== f.act2 && !f.now) f.act(f.act2); f.pace = Math.max(.7, Math.min(2.2, d.v / .85)); d.lost = lost;
      f.group.position.set(d.x, ground(d.x, d.z) * 1, d.z); if (ground(d.x, d.z) !== d.y0) { d.y1 = d.yy ?? ground(d.x, d.z); d.y0 = ground(d.x, d.z); } d.yy = d.yy === undefined ? d.y0 : d.yy + (d.y0 - d.yy) * (1 - Math.exp(-dt * 12)); f.group.position.y = d.yy; f.group.rotation.y = d.h;
      if (!this.dance && !d.path.length && !d.at && (d.turnAt -= dt) < 0) { d.turnAt = 4 + Math.random() * 7; d.look = Math.random() < .4 ? 0 : (Math.random() - .5) * 1.5; if (Math.random() < .5) f.act(["wave", "pose", "twirl", "cheer"][Math.floor(Math.random() * 4)]); }
      f.update(dt); const busy = f.now && !this.dance; f.finish(d.pose, d.pose && !lost && !busy ? (stride ? .5 : 1) : 0, dt);
    }
    this.hands(L, dt);
  }
  /* join up the hands: each pair of hands meets half way between two shoulders */
  hands(L, dt) {
    const meet = (a, s, b, r, up) => { a.f.shoulder(s, A); b.f.shoulder(r, B); C.addVectors(A, B).multiplyScalar(.5); C.y = Math.min(A.y, B.y) - .06 - .05 * Math.abs(A.y - B.y) + (up || 0) * .34; return C; };
    for (const d of L) {
      const k = d.link, f = d.f, ok = k && !d.lost; if (ok && k.to && !k.to.lost) { D.copy(meet(d, "L", k.to, "R", k.up)); f.aim("L", D, dt); D.copy(meet(d, "R", k.to, "L", k.up)); f.aim("R", D, dt); continue; }
      if (ok && k.left) { /* facing the middle, the guest before you in the ring is on your right */ D.copy(meet(d, "L", k.right, "R", k.up)); f.aim("L", k.right.lost ? null : D, dt); D.copy(meet(d, "R", k.left, "L", k.up)); f.aim("R", k.left.lost ? null : D, dt); continue; }
      if (ok && k.front && !k.front.lost) { for (const s of ["L", "R"]) { k.front.f.shoulder(s, D); D.y += .02; f.aim(s, D, dt); } continue; }
      f.aim("L", null, dt); f.aim("R", null, dt);
    }
  }
}
const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), D = new T.Vector3(), clampA = (a) => Math.max(-.9, Math.min(.9, a)), wrapA = (a) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
