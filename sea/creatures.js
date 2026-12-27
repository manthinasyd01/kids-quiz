/* Kids Quiz House sea: everyone who lives there. All our own designs, all friendly.
   Each make...() gives {g (put it in the scene), step(dt, t), tap(), r (how big it is to touch)}. They face +x. */
import {T, ball, rod, pill, ring, turned, flat, SHAPES} from "../3d/kit.js";
import {Forge, fade, tintOf, seaMat, clamp, ease} from "./forge.js";

const INK = "#2b2340", TAU = Math.PI * 2;
/* the same eyes as everyone else in the game: dark, glossy, two lights */
export function eye(f, x, y, z, r, side = 1, turn = 0, n = 16) { f.at([x, y, z], [0, turn, 0], [r, r, r * side], (q) => { q.add(ball(1, n), "#ffffff", [0, 0, 0], [1.12, 1.12, .5]); q.add(ball(1, n), INK, [.08, 0, .22], [.82, .88, .42]); q.add(ball(1, 8), "#ffffff", [.36, .34, .56], [.27, .3, .14]); q.add(ball(1, 6), "#ffffff", [-.12, -.3, .58], [.13, .14, .1]); }); }
const smile = (f, x, y, z, w, side = 1, c = INK) => f.add(new T.TorusGeometry(w, w * .16, 6, 14, Math.PI * .8), c, [x, y, z], [1, 1, side], [0, 0, Math.PI * 1.1]);
const finShape = (pts) => { const s = new T.Shape(); s.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 6) s.bezierCurveTo(...pts.slice(i, i + 6)); return s; };
const fin = (pts, d = .04) => { const g = new T.ExtrudeGeometry(finShape(pts), {depth: d, bevelEnabled: true, bevelThickness: d * .5, bevelSize: d * .5, bevelSegments: 1, curveSegments: 5}); g.translate(0, 0, -d / 2); g.computeVertexNormals(); return g; };

/* ---------- little fish, drawn many at once. kind 0 to 4 */
export const FISH = [
  {n: "stripy", L: [.5, .36, .2], c: ["#ff7ab8", "#fff3da"], fin: "#ffc531"},
  {n: "lantern", L: [.42, .52, .15], c: ["#ffd23f", "#7b5cff"], fin: "#7b5cff"},
  {n: "ribbon", L: [.72, .18, .13], c: ["#4fe0b0", "#eafff5"], fin: "#ff8a5c"},
  {n: "dotty", L: [.46, .4, .3], c: ["#b48cff", "#ffe3f4"], fin: "#ff7ab8"},
  {n: "sunny", L: [.4, .28, .17], c: ["#ff9a3d", "#7fe3ff"], fin: "#e8478b"},
];
export function fishGeo(k) {
  const d = FISH[k], f = new Forge(), [L, H, W] = d.L, a = new T.Color(d.c[0]), b = new T.Color(d.c[1]), tail = (x) => x < 0 ? Math.min(.16, -x * .16) : 0;
  f.add(ball(1, 18), (x, y, z, c) => { c.copy(a); if (k === 0) { if (Math.sin(x * 9 + 1) > .35) c.copy(b); } else if (k === 1) { if (Math.abs(x + .15) < .16 || x > .55) c.copy(b); } else if (k === 2) { if (Math.abs(y) < .28) c.copy(b); } else if (k === 3) { if (Math.sin(x * 9) * Math.sin(y * 7 + x * 2) > .42) c.copy(b); } else c.lerp(b, clamp((-x - .1) * 1.6, 0, 1)); if (y < -.5) c.lerp(b, .35); }, [0, 0, 0], [L, H, W], [0, 0, 0], (x) => tail(x) * .8);
  const q = H * .95; f.add(fin([0, 0, -.3 * q, .2 * q, -.9 * q, 1.05 * q, -1.15 * q, .8 * q, -1.1 * q, .4 * q, -.8 * q, .15 * q, -.75 * q, 0, -.8 * q, -.15 * q, -1.1 * q, -.4 * q, -1.15 * q, -.8 * q, -.9 * q, -1.05 * q, -.3 * q, -.2 * q, 0, 0]), d.fin, [-L * .82, 0, 0], 1, [0, 0, 0], (x) => .1 - x * .14);
  f.add(fin([-.5 * L, 0, -.5 * L, .35 * q, -.2 * L, .75 * q, .15 * L, .5 * q, .3 * L, .3 * q, .4 * L, .1 * q, .5 * L, 0]), d.fin, [-.02, H * .82, 0], 1, [0, 0, 0], .01);
  f.add(fin([-.3 * L, 0, -.35 * L, -.3 * q, -.25 * L, -.5 * q, 0, -.42 * q, .1 * L, -.3 * q, .2 * L, -.1 * q, .25 * L, 0]), d.fin, [-.06, -H * .85, 0]);
  for (const s of [-1, 1]) { eye(f, L * .56, H * .18, W * .8 * s, .085 + H * .09, s, 0, 10); f.add(ball(1, 7), d.fin, [L * .12, -H * .16, W * .98 * s], [.12, .07, .03], [0, s * .5, -.5]); f.add(ball(1, 6), "#ff8fb0", [L * .52, -H * .2, W * .8 * s], [.05, .035, .02]); }
  f.add(ball(1, 7), tintOf(d.c[0], -.12), [L * .97, -H * .1, 0], [.045, .05, .05]);
  return f.geo();
}
export class Shoal {
  constructor(kind, n, home, span, rnd) {
    this.n = n; this.home = home; this.span = span; this.m = new T.InstancedMesh(fishGeo(kind), seaMat({wag: true, r: .5}), n); this.m.frustumCulled = false; this.m.instanceMatrix.setUsage(T.DynamicDrawUsage); this.k = rnd(100); this.o = new T.Object3D(); this.play = 0; this.fright = 0;
    this.f = Array.from({length: n}, (_, i) => ({x: home[0] + rnd(-2, 2), y: home[1] + rnd(-1, 1), z: home[2] + rnd(-1.5, 1.2), a: rnd(TAU), r: rnd(.5, 1.7), s: rnd(.72, 1.15), v: rnd(.8, 1.25), w: rnd(TAU), dx: 1, dy: 0, dz: 0}));
  }
  get at() { return this.f[0]; }
  /* swimmer near: they come and loop round. After a tap they do it for longer. */
  step(dt, t, me) {
    const [hx, hy, hz] = this.home, q = t * .09 + this.k, cx = hx + Math.sin(q * 1.3) * this.span[0], cy = hy + Math.sin(q * 2.1 + 1) * this.span[1], near = me && !me.away && Math.hypot(me.x - this.f[0].x, me.y - this.f[0].y) < 3.4; if (near && this.rest <= 0) { this.play = 5; this.rest = 16; } this.rest = (this.rest || 0) - dt; this.play -= dt; const P = this.play > 0 && me, o = this.o;
    this.f.forEach((f, i) => {
      const a = f.a + t * (P ? 1.5 : .32) * f.v, R = P ? 1.95 + f.r * .45 : f.r * 1.5, tx = (P ? me.x : cx) + Math.cos(a) * R, ty = (P ? me.y : cy) + Math.sin(a * (P ? 1 : 1.7) + f.w) * (P ? R * .75 : .7 * f.r), tz = (P ? -.75 : hz) + Math.sin(a) * (P ? .9 : 1.3), k = 1 - Math.exp(-dt * (P ? 2.6 : 1.1)), ox = f.x, oy = f.y, oz = f.z;
      f.x += (tx - f.x) * k; f.y += (ty - f.y) * k; f.z += (tz - f.z) * k; const e = 1 - Math.exp(-dt * 6), g = Math.max(dt, .001); f.dx += ((f.x - ox) / g - f.dx) * e; f.dy += ((f.y - oy) / g - f.dy) * e; f.dz += ((f.z - oz) / g - f.dz) * e;
      o.position.set(f.x, Math.min(f.y, -.5), f.z); const h = Math.hypot(f.dx, f.dz); o.rotation.set(0, Math.atan2(-f.dz, f.dx), clamp(Math.atan2(f.dy, h + .2), -.6, .6), "YXZ"); o.scale.setScalar(f.s * .85); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix);
    }); this.m.instanceMatrix.needsUpdate = true;
  }
}

/* ---------- Button the turtle: a patchwork shell. You can ride on the back. */
export function makeTurtle() {
  const g = new T.Group(), body = new Forge(), skin = "#8fdc8c", dark = "#5fbf86", patch = ["#ffc531", "#ff8fb8", "#7fd0ff", "#c9a3ff", "#ff9a5c", "#6fe0c0"];
  body.add(ball(1, 30), fade("#e9f7c9", skin, -.6, .1), [0, -.08, 0], [1.12, .36, .86]); body.add(ball(1, 34), "#3f9a78", [-.05, .02, 0], [1.1, .62, .9]);
  const cell = (th, a, r, c) => { const x = Math.sin(th) * Math.cos(a), z = Math.sin(th) * Math.sin(a), y = Math.cos(th); body.at([-.05 + x * 1.1, .02 + y * .62, z * .9], [0, 0, 0], 1, (q) => { const n = new T.Vector3(x / 1.1, y / .62, z / .9).normalize(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), n)); q.at([0, 0, 0], [e.x, e.y, e.z], 1, (w) => { w.add(new T.CylinderGeometry(r * .86, r, .09, 6), c, [0, .02, 0], 1, [0, a, 0]); w.add(ball(r * .22, 8), "#ffffff", [0, .06, 0], [1, .4, 1]); }); }); };
  cell(0, 0, .34, patch[0]); for (let i = 0; i < 6; i++) cell(.72, i / 6 * TAU + .5, .3, patch[(i + 1) % 6]); for (let i = 0; i < 10; i++) cell(1.24, i / 10 * TAU, .21, patch[(i * 5 + 2) % 6]);
  body.add(new T.ConeGeometry(.12, .4, 10), skin, [-1.2, -.08, 0], 1, [0, 0, 1.7]); g.add(body.mesh());
  const h = new Forge(); h.add(pill(.2, .4), skin, [.12, 0, 0], 1, [0, 0, -1.2]); h.add(ball(1, 24), fade("#c6f0a8", skin, -.5, .2), [.42, .14, 0], [.4, .33, .33]); for (const s of [-1, 1]) { eye(h, .58, .22, .24 * s, .12, s, s * -.25); h.add(ball(1, 10), "#ff9fb8", [.6, .04, .27 * s], [.07, .05, .03]); } for (const s of [-1, 1]) h.add(new T.TorusGeometry(.1, .017, 6, 12, 1.7), INK, [.68, .1, .235 * s], [1, 1, .5], [0, s * -.75, 3.75]);
  const head = h.mesh(); head.position.set(1.0, .05, 0); g.add(head);
  const flipGeo = (L) => { const f = new Forge(); f.add(ball(1, 18), (x, y, z, c) => c.set(Math.sin(x * 9) * Math.cos(z * 8) > .35 ? dark : skin), [0, 0, L * .5], [L * .3, .06, L * .56]); return f; }, flips = [];
  for (const [x, s, L, a] of [[.62, 1, 1.15, -.5], [.62, -1, 1.15, -.5], [-.72, 1, .62, -.9], [-.72, -1, .62, -.9]]) { const p = new T.Group(), m = flipGeo(L).mesh(); p.position.set(x, -.12, s * .62); m.scale.z = s; m.rotation.y = a * s; p.add(m); g.add(p); flips.push({p, s, big: L > 1}); }
  let joy = 0; g.scale.setScalar(1.05);
  return {g, r: 1.25, name: "turtle", seat: [-.1, .62, 0], step(dt, t) { joy = Math.max(0, joy - dt); const w = 1 + joy * 1.5; flips.forEach((f) => { f.p.rotation.x = -f.s * Math.sin(t * 1.9 * (joy > 0 ? 1.6 : 1) + (f.big ? 0 : 1.6)) * (f.big ? .5 : .28) * w; }); head.rotation.z = Math.sin(t * 1.1) * .08; }, tap() { joy = 1.2; }};
}

/* ---------- dolphins, lilac and mint */
export function makeDolphin(c = "#8fb7f2", belly = "#fdf4ff") {
  const g = new T.Group(), f = new Forge();
  f.add(turned([[0, -1.15], [.1, -1.08], [.24, -.75], [.36, -.25], [.4, .1], [.36, .42], [.24, .7], [.14, .84], [.1, 1.02], [.07, 1.12], [0, 1.15]], 26), (x, y, z, q) => { q.set(c); if (x > .1) q.lerp(new T.Color(belly), clamp((x - .1) * 7, 0, 1)); }, [0, 0, 0], [1, 1, .92], [0, 0, -Math.PI / 2], (x, y) => y < 0 ? .0 : 0);
  f.add(fin([-.3, 0, -.25, .3, -.38, .55, -.5, .62, -.2, .6, .2, .35, .3, 0]), tintOf(c, -.12), [-.05, .32, 0], 1.0);
  for (const s of [-1, 1]) { eye(f, .66, .06, .22 * s, .075, s, s * -.35); f.add(ball(1, 14), tintOf(c, -.1), [.22, -.3, .34 * s], [.13, .04, .32], [s * .6, s * .5, 0]); f.add(ball(1, 8), "#ff9fc0", [.6, -.07, .245 * s], [.05, .035, .02]); f.add(new T.TorusGeometry(.15, .012, 5, 12, 1.5), INK, [.86, .02, .11 * s], [1, 1, .4], [0, s * .28, 3.9]); }
  const body = f.mesh({r: .35}); g.add(body); const tf = new Forge(); tf.add(ball(1, 16), c, [-.12, 0, 0], [.3, .12, .11]); for (const s of [-1, 1]) tf.add(ball(1, 14), tintOf(c, -.12), [-.42, 0, .24 * s], [.2, .045, .32], [0, s * .5, 0]); const tail = tf.mesh({r: .35}); tail.position.set(-1.02, 0, 0); g.add(tail);
  return {g, r: 1, name: "dolphin", step(dt, t) { tail.rotation.z = Math.sin(t * 7) * .45; body.rotation.z = Math.sin(t * 7 + 1.2) * .05; }, tap() {}};
}

/* ---------- Inky the octopus: changes colour when tapped */
export function makeOctopus() {
  const g = new T.Group(), COL = ["#ff7ab8", "#ff9a3d", "#7b5cff", "#2bc48a", "#2fa8ee", "#ffc531"].map((c) => new T.Color(c)); let ci = 0; const skin = new T.MeshStandardMaterial({color: COL[0].clone(), roughness: .5}), pale = new T.MeshStandardMaterial({color: "#ffe3ee", roughness: .6}), f = new Forge(), head = new T.Group(); g.add(head);
  const hm = new T.Mesh(ball(1, 32), skin); hm.scale.set(.62, .74, .6); hm.position.y = .92; head.add(hm); const br = new T.Mesh(ball(1, 26), skin); br.scale.set(.52, .36, .5); br.position.y = .36; head.add(br);
  for (const s of [-1, 1]) f.at([.2 * s, .62, .49], [0, s * .25, 0], 1, (q) => { q.add(ball(1, 16), "#ffffff", [0, 0, 0], [.15, .17, .07]); q.add(ball(1, 16), INK, [0, 0, .035], [.11, .135, .06]); q.add(ball(1, 8), "#ffffff", [.035, .05, .085], [.036, .04, .02]); q.add(ball(1, 8), "#ffffff", [-.03, -.045, .085], [.018, .02, .015]); });
  f.add(new T.TorusGeometry(.1, .018, 6, 14, 2.6), INK, [0, .43, .52], [1, 1, .5], [-.2, 0, Math.PI + .27]); for (const s of [-1, 1]) f.add(ball(1, 10), "#ff6f9c", [.33 * s, .46, .46], [.075, .05, .03]); head.add(f.mesh());
  const arms = [], seg = 9, balls = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .39, root = new T.Group(); root.rotation.y = -a; g.add(root); const js = []; let p = root; for (let k = 0; k < seg; k++) { const j = new T.Group(); j.position.set(k ? .17 : .3, k ? 0 : .22, 0); p.add(j); const r = .15 * (1 - k / seg * .72); balls.push({j, s: [.125, r, r], y: 0, skin: 1}); if (k % 2 === 0) balls.push({j, s: [.05, .03, .05], y: -r * .9}); js.push(j); p = j; } arms.push({js, front: Math.sin(a) > .5}); }
  const arm = new T.InstancedMesh(ball(1, 9), new T.MeshStandardMaterial({color: "#ffffff", roughness: .5}), balls.length), PALE = new T.Color("#ffe3ee"), mI = new T.Matrix4(), mL = new T.Matrix4(), mS = new T.Matrix4(); arm.frustumCulled = false; g.add(arm); balls.forEach((b, i) => arm.setColorAt(i, b.skin ? COL[0] : PALE));
  const lay = () => { g.updateMatrixWorld(true); mI.copy(g.matrixWorld).invert(); balls.forEach((b, i) => { mS.makeScale(...b.s).setPosition(0, b.y, 0); mL.multiplyMatrices(mI, b.j.matrixWorld).multiply(mS); arm.setMatrixAt(i, mL); if (b.skin) arm.setColorAt(i, skin.color); }); arm.instanceMatrix.needsUpdate = true; arm.instanceColor.needsUpdate = true; };
  let joy = 0; const S = (o) => { o.castShadow = false; };
  g.traverse(S); return {g, r: .95, name: "octopus", mats: [skin, pale], step(dt, t) { joy = Math.max(0, joy - dt); skin.color.lerp(COL[ci], 1 - Math.exp(-dt * 5)); head.position.y = Math.sin(t * 1.5) * .04 + (joy > 0 ? Math.abs(Math.sin(t * 7)) * .12 : 0); head.rotation.z = Math.sin(t * .9) * .06; arms.forEach((A, i) => A.js.forEach((j, k) => { const up = joy > 0 && !A.front ? .42 * Math.min(1, joy * 2) : 0; j.rotation.z = (k === 0 ? -.25 : k < 4 ? -.02 : .16) + Math.sin(t * (joy > 0 ? 7 : 1.4) + i * 1.3 + k * .55) * (joy > 0 ? .16 : .09) + (k < 5 ? up : -up * .3); j.rotation.y = Math.sin(t * .8 + i + k * .4) * .09; })); lay(); }, tap() { ci = (ci + 1) % COL.length; joy = 1.8; return ci; }};
}

/* ---------- puffer fish: a small fish that goes round when tickled */
export function makePuffer(c = "#ffd75e") {
  const g = new T.Group(), b = new Forge(); b.add(ball(1, 28), fade("#fff8e0", c, -.35, .25), [0, 0, 0], [.5, .4, .42]); for (const s of [-1, 1]) { eye(b, .3, .14, .27 * s, .11, s, s * -.45); b.add(ball(1, 10), "#ff9a5c", [-.02, -.04, .42 * s], [.13, .08, .03], [0, s * .4, 0]); b.add(ball(1, 8), "#ff8fb0", [.36, -.02, .25 * s], [.05, .04, .03]); } b.add(ring(.05, .025, 14), "#ff8f7a", [.5, -.03, 0], 1, [0, Math.PI / 2, 0]); for (let i = 0; i < 9; i++) b.add(ball(1, 8), "#e8a03c", [-.28 + (i % 5) * .13, .3 - (i % 3) * .05, (i % 2 ? 1 : -1) * (.1 + (i % 4) * .06)], [.04, .03, .04]);
  const body = b.mesh(); g.add(body); const sp = new Forge(); for (let i = 0; i < 46; i++) { const y = 1 - (i + .5) / 23, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y)), x = Math.cos(a) * r, z = Math.sin(a) * r; if (x > .72) continue; const e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(x, y, z).normalize())); sp.add(new T.ConeGeometry(.035, .16, 7), "#ff9a5c", [x * .5, y * .44, z * .46], 1, [e.x, e.y, e.z]); } const spikes = sp.mesh(); g.add(spikes);
  const tf = new Forge(); tf.add(ball(1, 12), "#ff9a5c", [-.14, 0, 0], [.18, .17, .035]); const tail = tf.mesh(); tail.position.x = -.46; g.add(tail); let puff = 0, want = 0;
  return {g, r: .6, name: "puffer", step(dt, t) { want = Math.max(0, want - dt); puff += ((want > 0 ? 1 : 0) - puff) * (1 - Math.exp(-dt * 7)); const k = 1 + puff * .95 + (puff > .4 ? Math.sin(t * 18) * .012 : 0); body.scale.set(1 + puff * .75, k * (1 + puff * .18), k); spikes.scale.set(.86 + puff * 1.02, .8 + puff * 1.45, .8 + puff * 1.2); tail.position.x = -.46 - puff * .36; tail.rotation.y = Math.sin(t * 9) * .5; }, tap() { want = 2.6; }};
}

/* ---------- jellyfish: soft bells that bounce you up */
export function makeJelly(c = "#ff9fd0") {
  const g = new T.Group(), f = new Forge(), pts = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * 1.75; pts.push([Math.sin(a) * (.72 + .05 * i / 14), Math.cos(a) * .62]); } pts.reverse();
  f.add(turned(pts, 34), (x, y, z, q) => { q.set(c).lerp(new T.Color("#ffffff"), clamp(y * .9, 0, .55)); if (Math.sin(Math.atan2(z, x) * 8) > .55 && y < .45) q.lerp(new T.Color("#ffffff"), .35); }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; f.add(ball(.075, 8), tintOf(c, .35), [Math.cos(a) * .74, -.1, Math.sin(a) * .74]); }
  const bell = f.mesh({glow: .3, two: true, a: .88}); bell.renderOrder = 2; g.add(bell); const e = new Forge(); for (const s of [-1, 1]) e.at([.2 * s, .1, .73], [0, s * .3, 0], 1, (q) => { q.add(ball(1, 14), INK, [0, 0, 0], [.07, .09, .04]); q.add(ball(1, 6), "#ffffff", [.02, .035, .035], [.024, .027, .012]); }); e.add(new T.TorusGeometry(.07, .014, 6, 12, 2.6), INK, [0, .02, .77], [1, 1, .5], [0, 0, Math.PI + .27]); for (const s of [-1, 1]) e.add(ball(1, 8), "#ff6f9c", [.34 * s, .0, .69], [.055, .035, .02]); const face = e.mesh(); face.renderOrder = 3; g.add(face);
  const t2 = new Forge(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, L = 1.1 + (i % 3) * .28, cu = new T.CatmullRomCurve3(Array.from({length: 6}, (_, k) => new T.Vector3(Math.cos(a) * (.46 - k * .03) + Math.sin(k * 1.4 + i) * .07, -.05 - k / 5 * L, Math.sin(a) * (.46 - k * .03) + Math.cos(k * 1.7 + i) * .07))); t2.add(new T.TubeGeometry(cu, 14, .035, 6), i % 2 ? tintOf(c, .5) : tintOf(c, .15), [0, 0, 0], 1, [0, 0, 0], (x, y) => Math.max(0, -y) * .13); } const legs = t2.mesh({glow: .25}); g.add(legs); let b = 0;
  return {g, r: .85, name: "jelly", step(dt, t) { b = Math.max(0, b - dt * 1.7); const q = Math.sin(t * 2.1) * .06 - Math.sin(b * Math.PI * 3) * b * .28; bell.scale.set(1 + q, 1 - q * 1.3, 1 + q); face.scale.set(1 + q, 1 - q, 1 + q); legs.scale.y = 1 + q * 1.4; }, tap() { b = 1; }};
}

/* ---------- seahorse */
export function makeSeahorse(c = "#ffb03d", c2 = "#ff6f9c") {
  const g = new T.Group(), f = new Forge(), cu = new T.CatmullRomCurve3([[.02, .62, 0], [-.1, .36, 0], [.02, .06, 0], [.06, -.24, 0], [-.08, -.5, 0], [-.06, -.74, 0], [.12, -.8, 0], [.17, -.66, 0], [.07, -.6, 0]].map((p) => new T.Vector3(...p))), R = [.13, .16, .25, .2, .13, .09, .07, .05, .03];
  for (let i = 0; i <= 26; i++) { const u = i / 26, p = cu.getPoint(u), k = u * 8, a = Math.min(7, Math.floor(k)), r = R[a] + (R[a + 1] - R[a]) * (k - a); f.add(ball(1, 14), i % 2 ? c : tintOf(c, .3), [p.x, p.y, 0], [r, r * .72 + .03, r * .9]); }
  f.add(ball(1, 20), c, [.08, .74, 0], [.24, .22, .2]); f.add(pill(.065, .2), tintOf(c, .25), [.36, .67, 0], 1, [0, 0, 1.45]); f.add(ball(.08, 10), tintOf(c, .25), [.49, .655, 0]); for (const s of [-1, 1]) { eye(f, .16, .79, .165 * s, .075, s, s * -.2); f.add(ball(1, 8), "#ff8fb0", [.24, .68, .16 * s], [.045, .03, .02]); } for (let i = 0; i < 5; i++) f.add(new T.ConeGeometry(.05, .18, 8), c2, [-.12 + i * .06, .95 - Math.abs(i - 2) * .035, 0], 1, [0, 0, .7 - i * .32]); g.add(f.mesh()); const w = new Forge(); w.add(flat(SHAPES.flower(), .03, .02), c2, [-.14, 0, 0], .2); const wing = w.mesh(); wing.position.set(-.17, .12, 0); g.add(wing); let spin = 0;
  return {g, r: .7, name: "seahorse", step(dt, t) { spin = Math.max(0, spin - dt); wing.rotation.y = Math.sin(t * 16) * .5; g.children[0].rotation.y = ease(spin / 1.2) * TAU; }, tap() { spin = 1.2; }};
}

/* ---------- crab: walks sideways, dances when tapped */
export function makeCrab(c = "#ff6b57") {
  const g = new T.Group(), b = new T.Group(), f = new Forge(); g.add(b); f.add(ball(1, 26), fade("#ffe3c8", c, -.5, .1), [0, .32, 0], [.46, .27, .34]); for (let i = 0; i < 5; i++) f.add(ball(1, 8), tintOf(c, .4), [-.24 + i * .12, .53 - Math.abs(i - 2) * .03, .1], [.035, .02, .035]); for (const s of [-1, 1]) { f.add(rod(.03, .035, .2, 8), c, [.14 * s, .62, .16]); f.at([.14 * s, .76, .18], [0, 0, 0], 1, (q) => { q.add(ball(1, 14), "#ffffff", [0, 0, 0], [.1, .11, .08]); q.add(ball(1, 14), INK, [0, 0, .045], [.07, .08, .05]); q.add(ball(1, 6), "#ffffff", [.022, .03, .092], [.024, .026, .01]); }); f.add(ball(1, 8), "#ff9fb8", [.22 * s, .3, .3], [.05, .035, .02]); } f.add(new T.TorusGeometry(.085, .016, 6, 14, 2.6), INK, [0, .32, .345], [1, 1, .5], [-.1, 0, Math.PI + .27]); b.add(f.mesh());
  const claws = [], legs = []; for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(.4 * s, .36, .12); const q = new Forge(); q.add(pill(.055, .22), c, [.13 * s, .06, 0], 1, [0, 0, -1.0 * s]); q.add(ball(1, 16), c, [.34 * s, .22, 0], [.19, .17, .1]); q.add(new T.ConeGeometry(.09, .22, 10), c, [.26 * s, .42, 0], [1, 1, .7], [0, 0, .25 * s]); q.add(new T.ConeGeometry(.06, .18, 10), tintOf(c, .25), [.43 * s, .4, 0], [1, 1, .7], [0, 0, -.35 * s]); p.add(q.mesh()); b.add(p); claws.push({p, s}); const l = new Forge(); for (let i = 0; i < 3; i++) { l.add(pill(.036, .24, 8), tintOf(c, -.08), [.44 * s, .22, -.16 + i * .15], 1, [0, 0, .75 * s]); l.add(pill(.03, .14, 8), tintOf(c, -.08), [.57 * s, .07, -.16 + i * .15], 1, [0, 0, -.15 * s]); } const m = l.mesh(); g.add(m); legs.push({m, s}); }
  let joy = 0; return {g, r: .65, name: "crab", go: 0, step(dt, t) { joy = Math.max(0, joy - dt); const d = joy > 0, k = this.go; b.position.y = d ? Math.abs(Math.sin(t * 9)) * .14 : Math.abs(Math.sin(t * 8)) * .03 * k; b.rotation.z = d ? Math.sin(t * 9) * .16 : 0; claws.forEach(({p, s}) => { p.rotation.z = s * ((d ? .55 : .05) + Math.sin(t * (d ? 9 : 1.7) + s) * (d ? .4 : .1)); }); legs.forEach(({m, s}) => { m.rotation.z = Math.sin(t * 13 + s) * .07 * Math.max(k, d ? 1 : 0); }); }, tap() { joy = 2.4; }};
}

/* ---------- Hum the whale: enormous, slow, and very gentle */
export function makeWhale() {
  const g = new T.Group(), f = new Forge(), c = "#5b8fe0", under = new T.Color("#e9f4ff"), a = new T.Color(c);
  f.add(ball(1, 44), (x, y, z, q) => { q.copy(a); const line = -.12 + x * .1; if (y < line) { q.copy(under); if (Math.sin(z * 26) > .55 && x > -.35) q.lerp(a, .28); } else if (Math.sin(x * 11 + 2) * Math.sin(z * 13 + y * 6) > .72) q.lerp(under, .35); }, [0, 0, 0], [3.1, 1.45, 1.5]);
  f.add(turned([[0, -1], [.22, -.96], [.42, -.4], [.75, .3], [1.0, 1]], 26), (x, y, z, q) => { q.copy(a); if (x > .25) q.copy(under).lerp(a, .15); }, [-2.75, .22, 0], [.95, 1.35, .95], [0, 0, -Math.PI / 2 - .12]);
  for (const s of [-1, 1]) { eye(f, 1.95, -.02, 1.16 * s, .2, s, s * -.55); f.add(ball(1, 12), "#ffa6c4", [2.1, -.32, 1.08 * s], [.17, .1, .05], [0, s * -.6, 0]); f.add(new T.TorusGeometry(.5, .035, 6, 18, 1.5), INK, [2.33, -.16, .82 * s], [1, 1, .5], [0, s * -.75, 3.95]); } const body = f.mesh({r: .5}); g.add(body);
  const fl = [-1, 1].map((s) => { const q = new Forge(); q.add(ball(1, 20), "#4c7fd2", [-.25, -.1, .75 * s], [.5, .1, .95], [0, s * .5, 0]); const m = q.mesh(); m.position.set(.7, -.85, 1.0 * s); g.add(m); return {m, s}; }), t2 = new Forge(); for (const s of [-1, 1]) t2.add(ball(1, 20), "#4c7fd2", [-.5, .1, .62 * s], [.45, .09, .8], [0, s * .6, 0]); const tail = t2.mesh(); tail.position.set(-3.95, .38, 0); g.add(tail); let song = 0;
  return {g, r: 3, name: "whale", step(dt, t) { song = Math.max(0, song - dt); tail.rotation.z = Math.sin(t * .9) * .32; fl.forEach(({m, s}) => { m.rotation.x = s * (.25 + Math.sin(t * .8) * .22); }); body.scale.y = 1 + Math.sin(t * .8) * .012 + (song > 0 ? Math.sin(t * 6) * .02 : 0); }, tap() { song = 4; }};
}

/* ---------- Pancake the ray: glides like a kite */
export function makeRay(c = "#7fdcc8") {
  const g = new T.Group(), f = new Forge(), L = new T.Color("#ffffff"); f.add(ball(1, 34), (x, y, z, q) => { q.set(y < -.1 ? "#fff6ea" : c); if (y > 0 && Math.sin(x * 9 + 1) * Math.sin(z * 9 + 1) > .55) q.lerp(L, .55); }, [0, 0, 0], [.95, .16, 1.45], [0, 0, 0]); for (const s of [-1, 1]) { eye(f, .66, .13, .24 * s, .1, s, s * -.9); f.add(ball(1, 10), tintOf(c, -.1), [.95, 0, .22 * s], [.16, .05, .07], [0, s * -.2, 0]); } const cu = new T.CatmullRomCurve3([[-.8, 0, 0], [-1.3, .06, .06], [-1.8, 0, -.05], [-2.3, .08, 0]].map((p) => new T.Vector3(...p))); f.add(new T.TubeGeometry(cu, 14, .04, 7), tintOf(c, -.15));
  const geo = f.geo(), base = Float32Array.from(geo.attributes.position.array), m = new T.Mesh(geo, seaMat({r: .5})); g.add(m); m.frustumCulled = false; let loop = 0;
  return {g, r: 1.1, name: "ray", step(dt, t) { loop = Math.max(0, loop - dt); const p = geo.attributes.position, a = p.array; for (let i = 0; i < a.length; i += 3) { const z = base[i + 2], q = Math.abs(z); a[i + 1] = base[i + 1] + Math.sin(t * 2.2 - q * 1.1) * q * q * .27; } p.needsUpdate = true; m.rotation.z = ease(loop / 1.6) * TAU; }, tap() { loop = 1.6; }};
}
