/* Kids Quiz House animals: five places to visit. Each one is a little stage with its own ground, trees, water and things to poke. */
import {T, mat, put, ball, rod, pill, ring, flat, deco, SHAPES} from "../3d/kit.js";
import {sculpt, egg, limb, mix3, step01, wob} from "./sculpt.js";
const PI = Math.PI, rnd = (s) => { let x = s; return () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; };

/* where each animal stands: [x, y, z, turn, size] on a wide screen and on a tall one; view = [look x, y, z (in the animal's own size), width, height, turn of the camera, tilt] when you meet it */
export const PLACES = {
  bush: {name: "The bush", sky: ["#8fd0f5", "#fdebc8"], night: ["#1b2458", "#8d6a9f"], fog: "#f3e3c8", ground: "#fff0d0", who: {
    koala: {wide: [-3.3, 1.42, -.5, .3, .84], tall: [-1.75, 1.95, -1.2, .3, .84], view: [0, 1.5, .4, 2.5, 2.5, .1, .06]},
    kangaroo: {wide: [.35, 0, -.7, -.25, 1], tall: [1.3, 0, -1.1, -.3, 1], view: [0, 1.85, .3, 3.0, 2.95, .22, .06]},
    echidna: {wide: [3.3, 0, .1, -.45, 1.1], tall: [-.3, 0, 1.9, -.2, 1.1], view: [0, .42, .4, 2.6, 2.1, .28, .16]}}},
  savanna: {name: "The savanna", sky: ["#7cc4ef", "#ffe2a8"], night: ["#231c4d", "#c46a5a"], fog: "#f6dfae", ground: "#ffe7b8", who: {
    giraffe: {wide: [-3.2, 0, -1.7, .45, .82], tall: [-1.75, 0, -2.3, .35, .9], view: [0, 5.2, 1.3, 2.6, 2.6, .35, .02]},
    elephant: {wide: [.55, 0, -1.4, -.1, 1], tall: [1.35, 0, -1.2, -.3, .9], view: [0, 2.0, 1.4, 3.9, 3.7, .3, .06]},
    lion: {wide: [3.7, .62, -.1, -.45, .92], tall: [-.55, .3, 1.7, .1, .84], view: [0, 1.9, .8, 2.7, 2.6, .22, .05]}}},
  ice: {name: "Antarctica", sky: ["#7fc3ee", "#e9f6ff"], night: ["#0f1c4a", "#3f8f9c"], fog: "#dff1fb", ground: "#d9efff", who: {
    penguin: {wide: [-3.2, .12, .2, .35, 1], tall: [-1.6, .12, .9, .3, .95], view: [0, 1.6, .2, 2.5, 2.5, .2, .06]},
    whale: {wide: [.35, 0, -2.6, .05, 1.35], tall: [.2, 0, -3.5, .02, 1.25], view: [0, .3, 1.2, 4.2, 3.4, .14, .12]},
    seal: {wide: [3.2, .12, .5, -.5, 1.05], tall: [1.45, .12, 1.7, -.45, .95], view: [0, 1.0, .8, 2.7, 2.3, .22, .08]}}},
  farm: {name: "The farm", sky: ["#86cdf4", "#eefbe6"], night: ["#1c2a5c", "#7a83b5"], fog: "#e3f4df", ground: "#e8ffd0", who: {
    horse: {wide: [-3.1, 0, -1.2, .5, .92], tall: [-1.55, 0, -1.6, .45, .95], view: [0, 3.0, 1.4, 2.7, 2.6, .4, .03]},
    rabbit: {wide: [.3, 0, .9, .1, .92], tall: [-.85, 0, 1.9, .25, .92], view: [0, 1.05, .4, 2.3, 2.2, .25, .12]},
    duck: {wide: [3.35, -.17, .1, -.6, 1], tall: [1.6, -.17, .5, -.5, 1], view: [0, 1.05, .5, 2.4, 2.1, .3, .1]}}},
  mist: {name: "Bamboo mountain", sky: ["#a9dbe6", "#f4f3de"], night: ["#1a2b4d", "#5f8f8a"], fog: "#e6eedd", ground: "#eaf6d8", who: {
    panda: {wide: [-1.8, 0, .1, .22, 1.12], tall: [-.95, 0, 1.0, .2, 1.05], view: [0, 1.55, .5, 2.9, 2.7, .14, .06]},
    redpanda: {wide: [2.4, 1.32, -.5, -.3, 1.02], tall: [1.35, 2.1, -.8, -.25, .95], view: [0, 1.25, .4, 2.5, 2.3, .16, .08]}}},
};

export class Place {
  constructor(id, tall, calm, clay) {
    this.id = id; this.tall = tall; this.calm = calm; this.clay = clay; this.root = new T.Group(); this.pokes = []; this.ticks = []; this.peeks = []; this.r = rnd(id.length * 7919 + id.charCodeAt(0));
    this.def = PLACES[id]; MAKE[id](this); this.addClouds();
    this.root.traverse((o) => { if (o.isMesh && o.castShadow !== false) o.receiveShadow = true; });
  }
  spot(a) { return this.def.who[a][this.tall ? "tall" : "wide"]; }
  poke(o, fn, say) { o.poke = fn; this.pokes.push(o); return o; }
  clayed(key, list, at = [0, 0, 0], o = {}) { let g = this.clay.geo.get(key); if (!g) { g = sculpt(list, {fine: 34, ...o}); this.clay.geo.set(key, g); } const m = new T.Mesh(g, this.clay.skin); m.castShadow = true; m.position.set(...at); (o.to || this.root).add(m); return m; }
  /* rolling ground with painted patches */
  land(h, paint, size = [44, 30], at = [0, 0, -7], n = [88, 60]) {
    const g = new T.PlaneGeometry(size[0], size[1], n[0], n[1]); g.rotateX(-PI / 2); const p = g.attributes.position, c = new Float32Array(p.count * 3), o = [0, 0, 0];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + at[0], z = p.getZ(i) + at[2]; p.setXYZ(i, x, h(x, z), z); paint(x, z, o); c[i * 3] = o[0]; c[i * 3 + 1] = o[1]; c[i * 3 + 2] = o[2]; }
    g.setAttribute("color", new T.BufferAttribute(c, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({vertexColors: true, roughness: .95})); m.receiveShadow = true; m.castShadow = false; this.h = h; this.root.add(m); return this.ground = m;
  }
  /* many small things in one go: blades of grass, pebbles, flowers */
  scatter(geo, cs, n, where, size = [.7, 1.3], lean = .35, rough = .9) {
    const m = new T.InstancedMesh(geo, new T.MeshStandardMaterial({roughness: rough, side: T.DoubleSide}), n), o = new T.Object3D(), c = new T.Color(), r = this.r; let k = 0;
    for (let i = 0; i < n * 3 && k < n; i++) { const p = where(r, i); if (!p) continue; o.position.set(p[0], p[1] ?? 0, p[2]); o.rotation.set((r() - .5) * lean, r() * 6.3, (r() - .5) * lean); o.scale.setScalar((size[0] + r() * (size[1] - size[0])) * (p[3] || 1)); o.updateMatrix(); m.setMatrixAt(k, o.matrix); m.setColorAt(k, c.set(cs[Math.floor(r() * cs.length)])); k++; }
    m.count = k; m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; this.root.add(m); return m;
  }
  free(x, z, gap = .95) { for (const a in this.def.who) { const s = this.spot(a); if (Math.hypot(x - s[0], z - s[2]) < gap * (a === "elephant" || a === "giraffe" || a === "horse" ? 1.5 : 1)) return false; } return true; }
  hills(list) { for (const [x, y, z, w, h, d, c] of list) { const m = put(this.root, ball(1, 40), mat(c, {r: 1}), x, y, z, [w, h, d]); m.castShadow = false; } }
  water(x, z, rx, rz, c, y = .02) { const w = new T.Group(); w.position.set(x, y, z); this.root.add(w); const m = put(w, new T.CircleGeometry(1, 56), mat(c, {r: .12, m: .05}), 0, 0, 0, [rx, rz, 1]); m.rotation.x = -PI / 2; m.castShadow = false; const rs = [0, 1, 2].map((i) => { const q = put(w, new T.RingGeometry(.94, 1, 48), new T.MeshBasicMaterial({color: "#ffffff", transparent: true, opacity: 0}), 0, .012, 0); q.rotation.x = -PI / 2; q.castShadow = false; q.receiveShadow = false; q.t = i / 3; return q; });
    this.ticks.push((dt) => { if (this.calm) return; for (const q of rs) { q.t = (q.t + dt * .16) % 1; const k = q.t * .92; q.scale.set(rx * k, rz * k, 1); q.material.opacity = (1 - q.t) * .3; } }); return w; }
  addClouds() { this.clouds = []; for (const [x, y, z, s] of [[-6, 6.6, -9, 1], [3.6, 7.6, -10.5, 1.3], [8.5, 5.9, -9.5, .8]]) { const g = new T.Group(); for (const [a, b, r] of [[0, 0, .8], [.85, -.12, .6], [-.85, -.1, .62], [.35, .35, .55], [-1.5, -.25, .38], [1.45, -.28, .36]]) { const m = put(g, ball(r, 18), mat("#ffffff", {r: 1, glow: "#ffffff", gi: .22}), a, b, 0, [1, .8, .7]); m.castShadow = false; } g.position.set(this.tall ? x * .45 : x, this.tall ? y - .3 : y - .7, z); g.scale.setScalar(s * .9); this.root.add(g); this.clouds.push(g); this.poke(g, "rain"); }
    this.ticks.push((dt) => { if (this.calm) return; for (const c of this.clouds) { c.position.x += dt * .09; if (c.position.x > 13) c.position.x = -13; } });
    const s = this.sun = new T.Group(); this.sunBall = put(s, ball(.85, 28), mat("#ffd84d", {r: .6, glow: "#ffc531", gi: .75}), 0, 0, 0); this.moon = put(s, flat(SHAPES.moon(), .2, .08), mat("#fff3c4", {r: .6, glow: "#ffe9a8", gi: .8}), 0, 0, 0, .8); this.moon.visible = false; s.position.set(this.tall ? 1.9 : 5.6, this.tall ? 6.9 : 5.15, -9); s.traverse((o) => { o.castShadow = false; }); this.root.add(s); this.poke(s, "sun"); }
  /* something small that hides, and pops up when you poke its hiding place */
  hide(make, down, up, key) { const g = make(); g.position.set(...down); this.root.add(g); g.visible = false; const q = {g, down, up, t: 9}; this.peeks.push(q); return () => { if (q.t > 3) q.t = 0; return key; }; }
  tick(dt, t) { for (const f of this.ticks) f(dt, t); for (const q of this.peeks) { if (q.t > 3) { q.g.visible = false; continue; } q.t += dt; q.g.visible = true; const k = q.t < .4 ? q.t / .4 : q.t > 2.5 ? Math.max(0, (3 - q.t) / .5) : 1, s = k * k * (3 - 2 * k); for (let i = 0; i < 3; i++) q.g.position.setComponent(i, q.down[i] + (q.up[i] - q.down[i]) * s); q.g.rotation.y = Math.sin(q.t * 4) * .3; } }
}

const blade = () => { const g = new T.ConeGeometry(.045, .5, 3); g.translate(0, .22, 0); return g; };
const frog = () => { const g = new T.Group(), c = "#6cc551"; put(g, ball(1, 18), c, 0, .1, 0, [.26, .19, .24]); for (const s of [-1, 1]) { put(g, ball(.085, 12), c, s * .13, .27, .08); put(g, ball(.05, 10), mat("#241c33", {r: .15}), s * .14, .28, .13); put(g, ball(1, 10), "#58ac40", s * .2, .02, .12, [.1, .06, .16]); } put(g, ring(.09, .012, 16), "#2f6b2a", 0, .12, .22, [1, .5, 1]); return g; };
const mouse = () => { const g = new T.Group(), c = "#b9aeb4"; put(g, ball(1, 16), c, 0, .12, 0, [.17, .15, .22]); for (const s of [-1, 1]) { put(g, ball(1, 14), "#e8c4ca", s * .11, .27, .06, [.09, .09, .03]); put(g, ball(.028, 8), mat("#241c33", {r: .15}), s * .065, .17, .19); } put(g, ball(.028, 8), "#ef8b98", 0, .12, .23); return g; };
const butterfly = (c) => () => { const g = new T.Group(), d = deco("butterfly", c); d.scale.setScalar(.3); g.add(d); return g; };
const tree = (P, x, z, trunk, leaves, key, o = {}) => { const g = new T.Group(); g.position.set(x, P.h ? P.h(x, z) : 0, z); P.root.add(g); P.clayed(key + "t", trunk, [0, 0, 0], {to: g, k: .16, fine: 60, ...o.t}); const l = P.clayed(key + "l", leaves, [0, 0, 0], {to: g, k: .22, fine: 46, ...o.l}); g.leaves = l; P.ticks.push((dt, t) => { if (!P.calm) l.rotation.z = Math.sin(t * .8 + x) * .012; }); return g; };
const boulder = (P, x, y, z, s, c, key = "rock") => { const m = P.clayed(key, [egg([0, .3, 0], [.6, .42, .5], c), egg([.35, .2, .1], [.4, .28, .4], c), egg([-.3, .18, .1], [.38, .25, .36], c)], [x, y, z], {k: .1, fine: 28, paint: (a, b, d, o) => { const w = 1 + wob(a * 4, b * 5, d * 4) * .13; o[0] *= w; o[1] *= w; o[2] *= w; }}); m.scale.setScalar(s); m.rotation.y = x * 3; return m; };

const MAKE = {
  bush(P) {
    const W = P.tall, G = "#9fc26a", E = "#d99a63";
    P.land((x, z) => z < -4 ? (-4 - z) * .12 + Math.sin(x * .5) * .25 * Math.min(1, (-4 - z) / 4) : 0, (x, z, o) => { const c = new T.Color(G); o[0] = c.r; o[1] = c.g; o[2] = c.b; mix3(o, E, step01(.02, .3, wob(x * .45 + 1, 1, z * .55)) * .9); mix3(o, "#7fae58", step01(-.05, -.3, wob(x * .4, 2, z * .5)) * .6); });
    P.hills([[-13, -1, -21, 11, 5.6, 4, "#8fa9cf"], [3, -1.5, -23, 13, 6.4, 4, "#9db5d8"], [15, -1, -20, 9, 4.8, 4, "#86a2c8"], [-5, -1.6, -16, 9, 3.6, 3, "#8fb58a"], [10, -1.8, -15.5, 9, 3.4, 3, "#9cbf8c"]]);
    const s = P.spot("koala"), kx = s[0], ky = s[1], kz = s[2], bk = "#e9dccb", skin = {fine: 74, paint: (x, y, z, o) => { mix3(o, "#b98d72", step01(.12, .34, wob(x * 2.6, y * .9, z * 2.6)) * .75); mix3(o, "#9c7a63", step01(.5, 0, y) * .5); }};
    // the koala's gum tree: a big fork to sit in
    const t = tree(P, kx, kz - .35, [limb([.1, -.2, 0], [0, ky - .1, 0], .42, .32, bk), limb([0, ky - .1, 0], [-.95, ky + 2.3, -.35], .3, .17, bk), limb([0, ky - .1, 0], [1.05, ky + 1.9, -.5], .27, .15, bk), limb([-.05, ky - .12, 0], [0, ky - .08, .62], .3, .2, bk)], [egg([-1.1, ky + 2.7, -.4], [1.15, .7, .9], "#7fae7a"), egg([1.3, ky + 2.35, -.6], [1.0, .62, .8], "#8fbb82"), egg([.1, ky + 3.2, -.7], [1.2, .7, .9], "#6fa273"), egg([-2.0, ky + 2.2, -.5], [.7, .42, .6], "#8fbb82")], "gum" + W, {t: skin, l: {paint: (x, y, z, o, a, b) => { mix3(o, "#b6d39a", step01(.2, .9, b) * .5); const w = 1 + wob(x * 6, y * 6, z * 6) * .14; o[0] *= w; o[1] *= w; o[2] *= w; }}}); P.poke(t, "leaves"); t.top = [0, ky + 2.4, 0]; t.leafC = ["#5f9f73", "#79b184", "#8fbb82"];
    for (const [x, z, k] of W ? [[3.0, -5, 1.1], [-3.8, -6, 1.2], [1.2, -8, 1.3]] : [[2.3, -5, 1.1], [6.6, -3.8, 1.15], [-7, -4.6, 1.2], [-1.2, -8, 1.25]]) { const g = tree(P, x, z, [limb([0, -.2, 0], [.15, 2.2, 0], .2, .13, bk), limb([.15, 2.2, 0], [-.5, 3.4, 0], .12, .07, bk), limb([.12, 2.0, 0], [.8, 3.2, 0], .1, .06, bk)], [egg([-.6, 3.6, 0], [.9, .5, .7], "#86b27f"), egg([.85, 3.4, 0], [.8, .45, .65], "#79a878"), egg([.1, 4.05, 0], [.9, .5, .7], "#93bf86")], "gumB", {t: {...skin, fine: 50}, l: {fine: 34}}); g.scale.setScalar(k); P.poke(g, "leaves"); g.top = [0, 3.4, 0]; g.leafC = ["#5f9f73", "#79b184", "#8fbb82"]; }
    const e = P.spot("echidna"), mx = W ? -2.2 : 5.1, mz = W ? 1.5 : -1.3; const m = P.clayed("mound", [limb([0, -.1, 0], [.05, 1.5, 0], .72, .2, "#c9793f"), limb([.35, -.1, .1], [.42, .95, .1], .45, .14, "#c9793f"), limb([-.4, -.1, .1], [-.42, .7, .05], .4, .13, "#c9793f")], [mx, 0, mz], {k: .12, paint: (x, y, z, o) => { const w = 1 + wob(x * 7, y * 5, z * 7) * .2; o[0] *= w; o[1] *= w; o[2] *= w; }}); if (W) m.scale.setScalar(.75); P.poke(m, "ants");
    boulder(P, W ? 2.7 : 1.9, 0, W ? 1.0 : -2.8, .8, "#c98f6b"); const rk = boulder(P, W ? 2.3 : -5.4, 0, W ? 2.6 : 1.1, W ? .7 : 1, "#c98f6b"); const f = P.hide(butterfly("#ffb52e"), [rk.position.x, .1, rk.position.z], [rk.position.x + .2, 1.5, rk.position.z + .5], "flutter"); P.poke(rk, f);
    P.scatter(blade(), ["#7fb54f", "#a8c65c", "#d8c06a", "#8fbd57"], 420, (r) => { const x = (r() - .5) * 17, z = 3.6 - r() * 11; return P.free(x, z, .8) ? [x, P.h(x, z), z] : null; }, [.5, 1.2]);
    P.scatter(ball(.07, 8), ["#ffd84d", "#ff8fb1", "#ffffff"], 46, (r) => { const x = (r() - .5) * 13, z = 3.2 - r() * 8; return P.free(x, z) ? [x, P.h(x, z) + .16, z] : null; }, [.6, 1.1]);
  },
  savanna(P) {
    const W = P.tall;
    P.land((x, z) => z < -5 ? (-5 - z) * .08 : 0, (x, z, o) => { const c = new T.Color("#e8c065"); o[0] = c.r; o[1] = c.g; o[2] = c.b; mix3(o, "#cf9a4d", step01(.0, .3, wob(x * .4 + 2, 1, z * .5)) * .7); mix3(o, "#b9b75c", step01(-.02, -.3, wob(x * .35, 2, z * .5)) * .7); });
    P.hills([[-9, -2, -24, 12, 7.5, 4, "#b39ac0"], [12, -2, -22, 13, 4.6, 4, "#c7a7b6"], [-16, -1.6, -17, 9, 3.4, 3, "#d9b67a"], [5, -1.8, -17, 11, 3.0, 3, "#dcbf82"]]); const cap = put(P.root, ball(1, 32), mat("#ffffff", {r: 1}), -9, 3.35, -23.6, [5.2, 2.25, 3]); cap.castShadow = false;
    const bk = "#a5754f", gx = P.spot("giraffe")[0], ac = (x, z, k, key = "ac") => { const g = tree(P, x, z, [limb([0, -.2, 0], [.1, 1.9, 0], .26, .18, bk), limb([.1, 1.9, 0], [-1.2, 3.5, 0], .16, .08, bk), limb([.1, 1.9, 0], [1.1, 3.4, .1], .15, .08, bk), limb([.1, 1.9, 0], [.1, 3.6, -.3], .13, .07, bk)], [egg([-1.2, 3.75, 0], [1.5, .36, 1.1], "#83b04a"), egg([1.2, 3.65, .1], [1.4, .34, 1.0], "#93bd55"), egg([0, 4.05, -.2], [1.6, .34, 1.1], "#76a544")], key, {l: {fine: 50, paint: (x, y, z, o, a, b) => { mix3(o, "#c0d86f", step01(.2, .95, b) * .55); const w = 1 + wob(x * 6, y * 6, z * 6) * .15; o[0] *= w; o[1] *= w; o[2] *= w; }}}); g.scale.setScalar(k); P.poke(g, "leaves"); g.top = [0, 3.5, 0]; g.leafC = ["#83b04a", "#93bd55", "#c0d86f"]; return g; };
    ac(gx - (W ? 1.9 : 2.7), -3.6, W ? 1.35 : 1.3); ac(W ? 3.4 : 6.6, -5.5, 1.1); if (!W) ac(1.6, -9, 1.2);
    const w = P.water(W ? 1.9 : -1.2, W ? 2.6 : 2.0, W ? 1.1 : 1.55, W ? .6 : .72, "#58b9d6"); P.poke(w, P.hide(frog, [w.position.x + .3, -.4, w.position.z + .1], [w.position.x + .3, .04, w.position.z + .1], "ribbit")); w.wet = 1;
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + .3; boulder(P, w.position.x + Math.cos(a) * (W ? 1.2 : 1.65), -.06, w.position.z + Math.sin(a) * (W ? .68 : .8), .2 + (i % 3) * .06, "#c79f78", "rockS"); }
    const l = P.spot("lion"); P.clayed("pride" + W, W ? [egg([0, -.1, -.3], [1.3, .42, 1.5], "#cf9f72")] : [egg([0, 0, 0], [1.35, .66, 1.45], "#cf9f72"), egg([.9, -.1, .3], [.9, .5, .9], "#c79266"), egg([-.6, -.1, -.7], [.9, .5, .9], "#c79266")], [l[0], 0, l[2]], {k: .1, fine: 40, paint: (a, b, d, o) => { const q = 1 + wob(a * 3, b * 5, d * 3) * .12; o[0] *= q; o[1] *= q; o[2] *= q; }});
    P.scatter(blade(), ["#e2b84f", "#d3a53f", "#f0cf72", "#b9b04f"], 620, (r) => { const x = (r() - .5) * 18, z = 3.8 - r() * 12; return P.free(x, z, .8) && Math.hypot((x - w.position.x) / 1.4, z - w.position.z) > 1.25 ? [x, P.h(x, z), z] : null; }, [.7, 1.7]);
  },
  ice(P) {
    const W = P.tall, sea = put(P.root, new T.PlaneGeometry(60, 44, 1, 1), mat("#2f9fce", {r: .14, m: .05}), 0, -.06, -10); sea.rotation.x = -PI / 2; sea.castShadow = false; sea.wet = 1; P.sea = sea; P.h = () => 0;
    const sn = (a, b, d, o, nx, ny) => { mix3(o, "#9fd8f2", step01(.55, .1, ny) * .85); }, pg = P.spot("penguin"), sl = P.spot("seal"), wh = P.spot("whale");
    const floe = (x, z, r, d, key) => P.clayed(key, [egg([0, -.12, 0], [r, .26, d], "#fdfeff"), egg([r * .45, -.12, d * .25], [r * .7, .24, d * .75], "#fdfeff"), egg([-r * .4, -.12, -d * .2], [r * .72, .25, d * .8], "#fdfeff")], [x, 0, z], {k: .08, fine: 54, paint: sn});
    floe(pg[0], pg[2], W ? 1.45 : 1.9, 1.35, "floeA" + W); floe(sl[0] + (W ? .2 : .3), sl[2] - .4, W ? 1.7 : 2.2, W ? 1.3 : 1.55, "floeB" + W); if (!W) floe(0, 3.4, 1.0, .6, "floeC");
    const berg = (x, z, k, key, ls) => { const m = P.clayed(key, ls, [x, -.1, z], {k: .1, fine: 40, paint: (a, b, d, o, nx, ny) => { mix3(o, "#8fd0ee", step01(.35, -.1, ny) * .75); mix3(o, "#5fb4e0", step01(.6, 0, b) * .4); }}); m.scale.setScalar(k); return m; };
    P.poke(berg(-6.4, -7.5, 1.5, "bergA", [limb([0, -.2, 0], [.2, 2.3, 0], 1.3, .35, "#ffffff"), limb([1.2, -.2, .2], [1.0, 1.2, 0], .9, .25, "#ffffff"), limb([-1.1, -.2, .2], [-1.0, 1.5, 0], .8, .2, "#ffffff")]), "snow"); P.poke(berg(6.6, -9, 1.7, "bergB", [limb([-.8, -.2, 0], [-.5, 1.6, 0], 1.0, .5, "#ffffff"), limb([.6, -.2, 0], [.9, 2.4, 0], 1.1, .3, "#ffffff")]), "snow"); P.poke(berg(1.2, -13, 1.6, "bergA", []), "snow");
    P.hills([[-14, -1.5, -26, 13, 6.5, 4, "#d7ecf9"], [5, -1.5, -28, 15, 8, 4, "#e6f4fc"], [18, -1.5, -25, 10, 5.5, 4, "#cfe7f6"]]);
    for (const [x, z] of [[wh[0], wh[2]]]) { const w = P.water(x, z, 2.3, 1.9, "#38a9d6", -.03); w.children[0].visible = false; }
    const fishy = () => { const g = new T.Group(); put(g, ball(1, 16), "#ffb052", 0, 0, 0, [.3, .15, .09]); put(g, new T.ConeGeometry(.13, .2, 4), "#ff9a3d", -.34, 0, 0, [.5, 1, 1]).rotation.z = -PI / 2; for (const s of [-1, 1]) put(g, ball(.03, 8), "#241c33", .18, .03, s * .08); g.rotation.z = .6; return g; };
    P.poke(sea, P.hide(fishy, [W ? -.2 : -.7, -.6, 2.4], [W ? .2 : -.1, 1.0, 2.4], "splash"));
    P.ticks.push((dt, t) => { if (P.snowing > 0) P.snowing -= dt; });
  },
  farm(P) {
    const W = P.tall;
    P.land((x, z) => z < -3.5 ? Math.sin(x * .32 + 1) * .5 * Math.min(1, (-3.5 - z) / 5) + (-3.5 - z) * .1 : 0, (x, z, o) => { const c = new T.Color("#8fd16a"); o[0] = c.r; o[1] = c.g; o[2] = c.b; mix3(o, "#b7e07c", step01(.0, .3, wob(x * .4 + 1, 1, z * .5)) * .7); mix3(o, "#74bd58", step01(-.02, -.3, wob(x * .35, 2, z * .5)) * .6); if (z < -8) mix3(o, "#e9d679", step01(.2, .6, Math.sin(x * 1.6))* .7); });
    P.hills([[-12, -2, -20, 12, 5, 4, "#8fcb7d"], [7, -2.4, -22, 15, 6, 4, "#a5d78c"], [19, -2, -18, 9, 4, 3, "#86c477"]]);
    // the barn
    const b = new T.Group(); b.position.set(W ? 2.6 : 2.0, .1, W ? -5.6 : -5.6); b.rotation.y = -.25; b.scale.setScalar(W ? .95 : 1.1); P.root.add(b); const red = mat("#d9534a", {r: .8}), wht = mat("#fff6ea", {r: .8});
    put(b, new T.BoxGeometry(3.2, 2.2, 2.6), red, 0, 1.0, 0); const s = new T.Shape(); s.moveTo(-1.6, 0); s.lineTo(1.6, 0); s.lineTo(1.15, .95); s.lineTo(0, 1.55); s.lineTo(-1.15, .95); s.lineTo(-1.6, 0); put(b, new T.ExtrudeGeometry(s, {depth: 2.6, bevelEnabled: false}), red, 0, 2.1, -1.3);
    for (const q of [-1, 1]) { const r1 = put(b, new T.BoxGeometry(1.16, .12, 2.95), mat("#7a5a6a", {r: .9}), q * 1.42, 2.58, 0); r1.rotation.z = -q * 1.128; const r2 = put(b, new T.BoxGeometry(1.36, .12, 2.95), mat("#8b6878", {r: .9}), q * .58, 3.4, 0); r2.rotation.z = -q * .48; }
    put(b, new T.BoxGeometry(1.4, 1.6, .08), wht, 0, .75, 1.31); b.doors = [-1, 1].map((q) => { const d = new T.Group(); d.position.set(q * .66, .72, 1.37); put(d, new T.BoxGeometry(.64, 1.46, .06), red, -q * .32, 0, 0); for (const z of [-1, 1]) put(d, new T.BoxGeometry(.07, 1.5, .03), wht, -q * .32, 0, .045).rotation.z = z * .39; b.add(d); d.q = q; return d; }); put(b, new T.CircleGeometry(.32, 24), wht, 0, 2.75, 1.32); put(b, new T.CircleGeometry(.24, 24), mat("#5a4460"), 0, 2.75, 1.33); b.openT = 9; P.ticks.push((dt) => { b.openT += dt; const k = b.openT < 3 ? Math.min(1, b.openT * 3) : Math.max(0, 1 - (b.openT - 3) * 2); for (const d of b.doors) d.rotation.y = d.q * k * 1.5; }); put(b, new T.BoxGeometry(1.24, 1.44, .02), mat("#4a3346"), 0, .72, 1.345); const mm = mouse(); mm.scale.setScalar(2.2); mm.position.set(0, .05, 1.36); mm.visible = false; b.add(mm); P.ticks.push(() => { mm.visible = b.openT < 3.4; mm.position.z = 1.36 + Math.min(.5, b.openT) * .9; }); P.poke(b, "barn");
    // fence
    const f = (x, z, r) => { const g = new T.Group(); g.position.set(x, P.h(x, z), z); g.rotation.y = r; for (const q of [-.8, .8]) put(g, rod(.075, .085, 1.15, 10), wht, q, .55, 0); for (const y of [.42, .85]) put(g, new T.BoxGeometry(1.7, .13, .07), wht, 0, y, .05); P.root.add(g); }; for (let i = 0; i < 8; i++) f(-8.2 + i * 1.62, -3.4, 0);
    const d = P.spot("duck"), w = P.water(d[0] + .25, d[2] + .1, W ? 1.5 : 1.9, W ? 1.15 : 1.3, "#5cc1e4"); w.wet = 1; P.poke(w, P.hide(frog, [w.position.x + .9, -.4, w.position.z + .75], [w.position.x + .9, .04, w.position.z + .75], "ribbit"));
    for (const [q, r] of [[2.6, .9], [3.1, 1.0], [.4, .95], [5.4, .92]]) { const l = put(P.root, new T.CircleGeometry(.22, 20, .3, 5.7), mat("#4fae52", {r: .7, two: 1}), w.position.x + Math.cos(q) * r * 1.25, .035, w.position.z + Math.sin(q) * r * .8); l.rotation.x = -PI / 2; }
    for (let i = 0; i < 7; i++) { const a = 3.6 + i * .28, x = w.position.x + Math.cos(a) * (W ? 1.6 : 2.0), z = w.position.z + Math.sin(a) * (W ? 1.25 : 1.4); put(P.root, rod(.025, .035, 1.1 + (i % 3) * .2, 7), "#6fae4a", x, .55, z).rotation.z = (i - 3) * .04; put(P.root, pill(.06, .2, 10), "#8a5a35", x + (i - 3) * -.024, 1.1 + (i % 3) * .1, z); }
    // hay bale with a mouse
    const hb = new T.Group(); hb.position.set(W ? .45 : -5.4, 0, W ? -2.3 : .6); P.root.add(hb); const c = put(hb, rod(.62, .62, .95, 30), mat("#e8c55f", {r: 1}), 0, .6, 0); c.rotation.z = PI / 2; c.rotation.y = .4; for (let i = 1; i < 5; i++) for (const q of [-1, 1]) { const r = put(hb, ring(i * .13, .014, 26), "#cfa53f", Math.cos(.4) * q * .485, .6, -Math.sin(.4) * q * .485); r.rotation.y = PI / 2 + .4; } if (W) hb.scale.setScalar(.7); P.poke(hb, P.hide(mouse, [hb.position.x + .1, .3, hb.position.z], [hb.position.x + .1, W ? .84 : 1.2, hb.position.z + .1], "squeak"));
    for (const [x, z, k] of W ? [[-3.6, -5.6, 1.2]] : [[-7, -5.4, 1.3], [7.2, -4.4, 1.15]]) { const t = tree(P, x, z, [limb([0, -.2, 0], [0, 1.7, 0], .24, .17, "#9a6b4a")], [egg([0, 2.6, 0], [1.1, .95, 1.0], "#6fbf58"), egg([.7, 2.2, .1], [.7, .6, .65], "#83cc66"), egg([-.7, 2.25, .1], [.7, .6, .65], "#63b04e")], "apple", {l: {fine: 34, paint: (a, y, e, o, nx, ny) => { mix3(o, "#b0e07f", step01(.2, .95, ny) * .5); }}}); t.scale.setScalar(k); for (let i = 0; i < 9; i++) { const a = i * 2.4; put(t, ball(.1, 12), mat("#e8473f", {r: .35}), Math.cos(a) * .85, 2.3 + (i % 4) * .22, .55 + Math.abs(Math.sin(a)) * .42); } P.poke(t, "leaves"); t.top = [0, 2.6, 0]; t.leafC = ["#6fbf58", "#83cc66", "#e8473f"]; }
    P.scatter(blade(), ["#6fbb4e", "#9ad765", "#82c958", "#5fae49"], 460, (r) => { const x = (r() - .5) * 17, z = 3.7 - r() * 10; return P.free(x, z, .8) && Math.hypot((x - w.position.x) / 1.5, z - w.position.z) > 1.5 ? [x, P.h(x, z), z] : null; }, [.45, 1.0]);
    P.scatter(ball(.08, 8), ["#ffffff", "#ffd84d", "#ff9ec4", "#c9a3ff"], 70, (r) => { const x = (r() - .5) * 14, z = 3.4 - r() * 7; return P.free(x, z) && Math.hypot((x - w.position.x) / 1.5, z - w.position.z) > 1.5 ? [x, P.h(x, z) + .17, z] : null; }, [.6, 1.1]);
  },
  mist(P) {
    const W = P.tall;
    P.land((x, z) => z < -3 ? (-3 - z) * .14 + Math.sin(x * .6) * .2 * Math.min(1, (-3 - z) / 3) : 0, (x, z, o) => { const c = new T.Color("#7fbb68"); o[0] = c.r; o[1] = c.g; o[2] = c.b; mix3(o, "#a9cf7c", step01(.0, .3, wob(x * .5 + 1, 1, z * .5)) * .7); mix3(o, "#5f9f5c", step01(-.02, -.3, wob(x * .4, 2, z * .5)) * .7); });
    P.hills([[-11, -2, -22, 6, 11, 4, "#a9ccd0"], [-2, -2, -25, 7, 13.5, 4, "#b9d6d8"], [8, -2, -22, 6, 10.5, 4, "#a3c8c6"], [16, -2, -20, 6, 8.5, 4, "#94bdb6"], [-17, -2, -19, 6, 8, 4, "#97c0b8"], [2, -2, -16, 10, 4, 3, "#8fbf8c"]]);
    // bamboo: canes in one go, leaves in another
    const R = P.r, canes = []; for (let i = 0; i < 74; i++) { const x = (R() - .5) * 19, z = -2.6 - R() * 5.4; if (P.free(x, z, 1.1)) canes.push([x, z, 3.6 + R() * 2.8, (R() - .5) * .12]); } for (const [x, z] of W ? [[-3.0, .2], [-3.3, -.6], [3.2, 1.2], [3.5, .4]] : [[-5.9, .6], [-6.3, -.3], [-5.6, -.9], [6.2, .7], [6.6, -.2], [5.9, -1.0]]) canes.push([x, z, 4.6 + R() * 1.4, (R() - .5) * .1]);
    const seg = new T.CylinderGeometry(.085, .085, .56, 9); seg.translate(0, .28, 0); const kn = new T.CylinderGeometry(.1, .1, .05, 9), lf = (() => { const g = new T.ConeGeometry(.075, .62, 4); g.scale(1, 1, .25); g.translate(0, .31, 0); return g; })();
    const segs = [], lv = []; for (const [x, z, h, l] of canes) { const n = Math.floor(h / .58); for (let i = 0; i < n; i++) { const y = i * .58; segs.push([x + l * y * .5, P.h(x, z) + y, z, l]); if (i > 2) for (let q = 0; q < 3; q++) lv.push([x + l * y * .5, P.h(x, z) + y, z, R() * 6.3, 1 + R() * .9]); } }
    const o = new T.Object3D(), c = new T.Color(), im = (geo, n, r = .55) => { const m = new T.InstancedMesh(geo, new T.MeshStandardMaterial({roughness: r}), n); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; P.root.add(m); return m; }, A = im(seg, segs.length), B = im(kn, segs.length), C = im(lf, lv.length, .8);
    segs.forEach((s, i) => { o.position.set(s[0], s[1], s[2]); o.rotation.set(0, 0, -s[3] * .5); o.scale.setScalar(1); o.updateMatrix(); A.setMatrixAt(i, o.matrix); A.setColorAt(i, c.set(["#8fcf57", "#7fc04e", "#a3d968"][i % 3])); B.setMatrixAt(i, o.matrix); B.setColorAt(i, c.set("#5f9a38")); }); lv.forEach((s, i) => { o.position.set(s[0], s[1], s[2]); o.rotation.set(0, s[3], s[4], "YXZ"); o.scale.setScalar(.8 + (i % 4) * .15); o.updateMatrix(); C.setMatrixAt(i, o.matrix); C.setColorAt(i, c.set(["#5fae48", "#4f9a3f", "#7cc456"][i % 3])); });
    P.poke(A, "bamboo");
    // a mossy branch for the red panda, on an old trunk
    const s = P.spot("redpanda"), bk = "#8f6a52", moss = (x, y, z, q, nx, ny) => { mix3(q, "#8fbf62", step01(.35, .8, ny + wob(x * 3, y * 3, z * 3) * .5)); }; const t = P.clayed("oldtree" + W, [limb([.9, -.2, -.7], [.8, s[1] + 2.6, -.9], .46, .28, bk), limb([.85, s[1] - .5, -.75], [-.1, s[1] - .22, .05], .34, .27, bk), limb([-.1, s[1] - .22, .05], [-1.0, s[1] - .1, .12], .27, .13, bk), limb([.8, s[1] + 2.2, -.9], [1.9, s[1] + 3.4, -1.1], .2, .12, bk)], [s[0], 0, s[2]], {k: .2, fine: 76, paint: moss});
    const l = tree(P, s[0], s[2], [egg([1, -.5, -.8], [.1, .1, .1], bk)], [egg([.6, s[1] + 3.5, -1], [1.5, .75, 1.1], "#d9705a"), egg([2.0, s[1] + 3.3, -1.1], [1.1, .6, .9], "#e88a5e"), egg([-.6, s[1] + 3.1, -1], [.9, .5, .8], "#c95d55")], "maple" + W, {t: {fine: 6}, l: {fine: 44, paint: (x, y, z, q, nx, ny) => { mix3(q, "#f6b06b", step01(.2, .95, ny) * .6); const w = 1 + wob(x * 6, y * 6, z * 6) * .14; q[0] *= w; q[1] *= w; q[2] *= w; }}}); P.poke(l, "leaves"); l.top = [.6, s[1] + 3.2, -.8]; l.leafC = ["#d9705a", "#e88a5e", "#f6b06b"];
    for (const [x, z, k] of W ? [[2.6, 2.2, .8], [-2.7, 2.3, .6]] : [[-4.4, 1.4, 1], [.55, 1.7, .6], [4.9, 1.5, .8]]) { const b = boulder(P, x, 0, z, k, "#a9b0a6", "rockM"); P.poke(b, P.hide(butterfly(k > .7 ? "#7b9cff" : "#ff8fb1"), [x, .1, z], [x + .15, 1.4, z + .3], "flutter")); }
    P.scatter(blade(), ["#6aa956", "#8fc465", "#7cb85c", "#a9cf7c"], 420, (r) => { const x = (r() - .5) * 16, z = 3.7 - r() * 9; return P.free(x, z, .8) ? [x, P.h(x, z), z] : null; }, [.5, 1.1]);
    P.scatter(ball(.075, 8), ["#ffffff", "#ff9ec4", "#fff1a8"], 40, (r) => { const x = (r() - .5) * 12, z = 3.4 - r() * 6; return P.free(x, z) ? [x, P.h(x, z) + .15, z] : null; }, [.6, 1.1]);
    // drifting mist
    const mm = new T.MeshBasicMaterial({color: "#ffffff", transparent: true, opacity: .3, depthWrite: false}); for (const [x, y, z, k] of [[-5, 2.2, -8.5, 5], [5, 3.4, -9, 6], [0, 1.4, -8, 4.5]]) { const q = put(P.root, ball(1, 24), mm, x, y, z, [k, .55, .6]); q.castShadow = false; q.receiveShadow = false; P.ticks.push((dt, t) => { if (!P.calm) q.position.x = x + Math.sin(t * .12 + x) * 1.2; }); }
  },
};
