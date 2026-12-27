/* The people at the ball: whole 3D people from Dress-up (dressup/people.js, not changed), with ball clothes of their own, any body from thin to thick, a wheelchair for guests who use one, and arms that can really hold hands. */
import {T, mat, put, ball, rod, ring, flat, SHAPES, deco} from "../3d/kit.js";
import {Figure, STARTERS, newPiece as basePiece, slotOf as baseSlot, findPiece, HAIRS} from "../dressup/people.js";
import {wrap, row, bake, clothTexture, loose, CUTS, WARDROBE} from "../dressup/cloth.js";
import {Clay} from "../bakery/clay.js";
const TAU = Math.PI * 2;

/* ---------- ball clothes. Same shape as the wardrobe's: each make(k) hangs things on the joints. Nothing here belongs to boys or to girls */
const M = (k, joint, geo, m, x, y, z, s) => { const o = put(k.on(joint), geo, typeof m === "string" ? k.m(m) : m, x, y, z, s); o.receiveShadow = true; return o; };
const front = (k, t, off = .1) => (k.d.bodyR(t) + k.u * off) * k.d.zAt(t);
const torso = (k, a, b, off, o = {}) => M(k, "chest", wrap(row(16, (i) => { const t = b + (a - b) * i; return [k.d.bodyR(t) + k.u * (off + (o.flare || 0) * i * i), t * k.d.Th, i * i, 0, k.d.zAt(t)]; }), {zs: k.d.zs, tile: k.tile, ...o}), o.m || k.f);
const hem = (k, joint, r, y, w, m = k.g, zs = k.d.zAt(y / k.d.Th)) => { const o = M(k, joint, new T.TorusGeometry(r, w * k.u, 7, 36), m, 0, y, 0, [1, zs, 1]); o.rotation.x = Math.PI / 2; return o; };
const each = (fn) => { fn("L", -1); fn("R", 1); };
function skirt(k, len, flare, o = {}) { const d = k.d, y0 = (o.top ?? .42) * d.Th, r0 = d.bodyR(o.top ?? .42) + k.u * (o.off ?? .1), r1 = r0 + flare; const g = M(k, "skirt", wrap(row(o.rows || 14, (i) => [r0 + (r1 - r0) * Math.pow(i, o.bell ?? .55), y0 - len * i, i]), {zs: d.zs + (1 - d.zs) * .75, n: 60, wave: o.wave || 0, amp: o.amp || 0, tile: k.tile}), o.m || k.f); k.long = Math.max(k.long || 0, len / d.L); return Object.assign(g, {r0, r1, y0}); }
function sleeve(k, full, m = k.f) { const d = k.d; each((s) => { const r = d.armR + k.u * .11; M(k, "arm" + s, wrap([...row(5, (i) => [r * Math.sin(i * 1.4), d.armR * .12 + r * .95 * Math.cos(i * 1.4)]), ...row(5, (i) => [r, -d.armA * i])], {n: 20, tile: k.tile}), m); if (!full) return; M(k, "elbow" + s, ball(r * .99, 12), m, 0, 0, 0); M(k, "elbow" + s, wrap([[r * .7, d.armR * .75], [r, d.armR * .35], ...row(5, (i) => [r, -d.armB * .96 * i])], {n: 20, tile: k.tile}), m); hem(k, "elbow" + s, r, -d.armB * .96, .05, k.g, 1); }); }
const puffs = (k, m, r = .62) => each((s, e) => M(k, "arm" + s, ball(1, 18), m, e * k.u * .02, -k.d.armA * .1, 0, [r * k.u, r * .8 * k.u, r * k.u]));
const bowtie = (k, m, t = .97) => { const y = t * k.d.Th, z = front(k, t, .14); for (const e of [-1, 1]) M(k, "chest", ball(1, 12), m, e * .17 * k.u, y, z, [.17 * k.u, .11 * k.u, .07 * k.u]).rotation.z = e * .25; M(k, "chest", ball(1, 10), m, 0, y, z + .03 * k.u, .07 * k.u); };
const bow = (k, joint, m, x, y, z, s) => { for (const e of [-1, 1]) { M(k, joint, ball(1, 12), m, x + e * s * .55, y, z, [s * .55, s * .36, s * .22]).rotation.z = e * .3; M(k, joint, ball(1, 10), m, x + e * s * .22, y - s * .55, z, [s * .15, s * .5, s * .1]).rotation.z = e * .3; } M(k, joint, ball(1, 10), m, x, y, z + s * .1, s * .2); };
/* a coat with lapels over a white shirt; tails is how far it hangs at the back */
function coat(k, low, tails) {
  const d = k.d, w = k.m("#ffffff"); torso(k, low, .985, .1); sleeve(k, true); const y = (t) => t * d.Th; hem(k, "chest", d.bodyR(.985) + k.u * .05, y(.985), .07, w);
  const sh = new T.Shape(); sh.moveTo(-.34, 0); sh.lineTo(.34, 0); sh.lineTo(.02, -1.15); sh.lineTo(-.02, -1.15); const f = M(k, "chest", flat(sh, .02, .02), w, 0, y(.95), front(k, .86, .1), k.u); f.rotation.x = -.02;
  each((s, e) => { const l = new T.Shape(); l.moveTo(e * -.1, -1.0); l.lineTo(e * .1, .06); l.lineTo(e * .3, .04); l.lineTo(e * .4, -.3); l.lineTo(e * .29, -.34); l.lineTo(e * .33, -.42); l.lineTo(e * -.04, -1.08); const q = M(k, "chest", flat(l, .03, .025), k.g, e * .15 * k.u, y(.93), front(k, .8, .1), k.u); q.rotation.y = e * .42; }); bowtie(k, k.g);
  for (const t of [.46, .34]) M(k, "chest", ball(.06 * k.u, 10), k.g, 0, y(t), front(k, t, .13), [1, 1, .6]);
  if (tails) { const L = d.L * tails; each((s, e) => { const t = new T.Shape(); t.moveTo(e * .04, 0); t.lineTo(e * .72, 0); t.quadraticCurveTo(e * .8, -L / k.u * .6, e * .36, -L / k.u); t.quadraticCurveTo(e * .12, -L / k.u * .96, e * .04, -L / k.u * .8); M(k, "skirt", flat(t, .05, .03), k.f, 0, y(.36), -front(k, .3, .12), k.u).rotation.x = .1; }); }
}
function trousers(k, stripe) { const d = k.d; torso(k, -.12, .44, .09, {rows: 8}); hem(k, "chest", d.bodyR(.42) + k.u * .1, .42 * d.Th, .07, stripe ? k.g : k.f); each((s, e) => { const r = d.legR + k.u * .12; M(k, "leg" + s, wrap([[r * .5, d.legR * .9], [r * 1.02, d.legR * .35], ...row(5, (i) => [r, -d.legA * i])], {n: 20, tile: k.tile, zs: 1.08}), k.f); M(k, "knee" + s, ball(r * .99, 12), k.f, 0, 0, 0); M(k, "knee" + s, wrap([[r * .8, d.legR * .6], [r, d.legR * .25], ...row(5, (i) => [r * (1 + .06 * i), -d.legB * .98 * i])], {n: 20, tile: k.tile}), k.f); if (stripe) { put(k.on("leg" + s), new T.BoxGeometry(.03 * k.u, d.legA, .1 * k.u), k.g, e * r, -d.legA / 2, 0); put(k.on("knee" + s), new T.BoxGeometry(.03 * k.u, d.legB * .95, .1 * k.u), k.g, e * r * 1.03, -d.legB * .48, 0); } }); }
export const BALL = {
  "dress:royal": {n: "Royal gown", c: "#e0457b", c2: "#ffd98a", p: "plain", make: (k) => { const d = k.d, L = d.L * .93 + .42 * d.Th, s = skirt(k, L, k.u * 2.0 * k.fl, {bell: .5}); torso(k, .34, .86, .07); puffs(k, k.f); hem(k, "chest", d.bodyR(.86) + k.u * .06, .86 * d.Th, .06); hem(k, "chest", d.bodyR(.42) + k.u * .13, .42 * d.Th, .08);
    /* golden swags all the way round, a bow where each one meets, and a gold hem */
    const zs = d.zs + (1 - d.zs) * .75, at = (a, i) => { const r = s.r0 + (s.r1 - s.r0) * Math.pow(i, .5) + k.u * .04; return [Math.sin(a) * r, s.y0 - L * i, Math.cos(a) * r * zs]; }, n = 7; for (let j = 0; j < n; j++) { const pts = []; for (let q = 0; q <= 8; q++) { const u = q / 8; pts.push(new T.Vector3(...at((j + u) / n * TAU, .4 + .2 * Math.sin(u * Math.PI)))); } M(k, "skirt", new T.TubeGeometry(new T.CatmullRomCurve3(pts), 14, .075 * k.u, 6), k.g, 0, 0, 0); const [x, y, z] = at(j / n * TAU, .39); M(k, "skirt", ball(1, 12), k.m("#ffffff"), x, y, z, .15 * k.u); } hem(k, "skirt", s.r1, s.y0 - L + k.u * .05, .09, k.g, zs); }},
  "dress:rose": {n: "Rose gown", c: "#ff8fb8", c2: "#e0457b", p: "plain", make: (k) => { const d = k.d, L = d.L * .93 + .42 * d.Th, m2 = k.m("#" + new T.Color(k.p.c).lerp(new T.Color("#ffffff"), .35).getHexString(), {two: 1}); torso(k, .34, .8, .07); hem(k, "chest", d.bodyR(.42) + k.u * .13, .42 * d.Th, .09);
    [1, .74, .5, .28].forEach((q, i) => skirt(k, L * q, k.u * k.fl * (1.75 * Math.pow(q, .5) + i * .07), {bell: .52, wave: 9 + i * 2, amp: .075 * k.u, rows: 9, m: i % 2 ? m2 : k.f, off: .1 + i * .02})); for (const e of [-1, 0, 1]) { const p = put(k.on("chest"), ball(1, 12), k.g, e * .34 * k.u, .8 * d.Th - Math.abs(e) * .02, front(k, .8, .08) - Math.abs(e) * .1 * k.u, [.2 * k.u, .17 * k.u, .14 * k.u]); p.receiveShadow = true; } each((s) => M(k, "arm" + s, new T.TorusGeometry(d.armR * 1.25, .12 * k.u, 7, 20), k.g, 0, -d.armA * .12, 0).rotation.x = Math.PI / 2); }},
  "top:tails": {n: "Tailcoat", c: "#2f49c8", c2: "#ffc531", p: "plain", make: (k) => coat(k, .3, .82)}, "top:suit": {n: "Suit jacket", c: "#7b3f8f", c2: "#ffd98a", p: "plain", make: (k) => coat(k, -.1, 0)},
  "top:sherwani": {n: "Sherwani", c: "#f3e3c8", c2: "#c98a1f", p: "plain", make: (k) => { const d = k.d; torso(k, .3, .985, .1); skirt(k, d.L * .5 + .3 * d.Th, k.u * .34, {top: .34, bell: 1, off: .11}); sleeve(k, true); hem(k, "chest", d.bodyR(.985) + k.u * .05, d.Th * 1.0, .11); for (const t of [.9, .76, .62, .48, .34]) M(k, "chest", ball(.065 * k.u, 10), k.g, 0, t * d.Th, front(k, t, .11), [1, 1, .6]);
    const sash = []; for (let i = 0; i <= 10; i++) { const t = i / 10, h = .97 - t * .72, a = 1.0 - t * 2.0, r = d.bodyR(h) + k.u * .17; sash.push(new T.Vector3(Math.sin(a) * r, h * d.Th, Math.cos(a) * r * d.zAt(h))); } M(k, "chest", new T.TubeGeometry(new T.CatmullRomCurve3(sash), 18, .13 * k.u, 7), k.g, 0, 0, 0); k.long = Math.min(k.long, .3); }},
  "bottom:smart": {n: "Smart trousers", c: "#2b2b3d", c2: "#8d93a8", p: "plain", make: (k) => trousers(k, true)},
  "hat:tiara": {n: "Tiara", c: "#ffd45c", c2: "#7fd0ff", p: "plain", make: (k) => { const m = k.m(k.p.c, {r: .25, m: .45}), J = k.on("head"); for (let i = 0; i < 11; i++) { const a = (i - 5) * .2, h = .16 + .2 * Math.exp(-((i - 5) ** 2) / 5), q = put(J, new T.ConeGeometry(.075, h, 6), m, Math.sin(a) * 1.02, .8 + h / 2, Math.cos(a) * .8); q.rotation.x = .1; put(J, ball(i === 5 ? .09 : .05, 10), i % 2 ? k.m("#ffffff", {r: .15}) : k.g, Math.sin(a) * 1.05, .82 + (i === 5 ? .12 : 0), Math.cos(a) * .86); } const b = put(J, new T.TorusGeometry(1.03, .045, 7, 30, 2.3), m, 0, .8, 0, [1, .82, 1]); b.rotation.set(Math.PI / 2, 0, Math.PI / 2 - 1.15); }},
  "extra:mask": {n: "Party mask", c: "#7b5cff", c2: "#ffc531", p: "plain", slot: "eyes", make: (k) => { const J = k.on("head"), s = new T.Shape(); s.moveTo(0, .1); s.bezierCurveTo(.2, .32, .62, .36, .86, .42); s.bezierCurveTo(.88, .05, .66, -.26, .36, -.26); s.bezierCurveTo(.2, -.26, .1, -.12, 0, -.1); s.bezierCurveTo(-.1, -.12, -.2, -.26, -.36, -.26); s.bezierCurveTo(-.66, -.26, -.88, .05, -.86, .42); s.bezierCurveTo(-.62, .36, -.2, .32, 0, .1); for (const e of [-1, 1]) { const h = new T.Path(); h.absellipse(e * .36, 0, .2, .17, 0, TAU, true); s.holes.push(h); } const g = new T.ExtrudeGeometry(s, {depth: .03, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2, curveSegments: 14}), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, p.getZ(i) + 1.06 - x * x * .42); } g.computeVertexNormals(); put(J, g, k.m(k.p.c, {r: .4}), 0, -.05, 0); for (const e of [-1, 1]) put(J, flat(SHAPES.star(), .2, .1), k.g, e * .72, .2, .92, .1).rotation.y = e * .55; }},
  "extra:bowtie": {n: "Bow tie", c: "#e8392f", c2: "#ffffff", p: "plain", slot: "neck", make: (k) => bowtie(k, k.m(k.p.c), .95)},
};
export const pieceOf = (key) => { const b = BALL[key]; if (!b) return findPiece(key); const [kind, id] = key.split(":"); return {kind, id, n: b.n, c: b.c, c2: b.c2, p: b.p, make: b.make, slot: b.slot || kind}; };
export const slotFor = (kind, id) => (BALL[kind + ":" + id] || {}).slot || baseSlot(kind, id);
export const newPiece = (kind, id) => { const b = BALL[kind + ":" + id]; return b ? {k: kind, id, c: b.c, c2: b.c2, p: b.p} : basePiece(kind, id); };
export const outfit = (...l) => { const w = {}; for (const [kind, id, c, c2, p] of l) { const n = newPiece(kind, id); if (c) n.c = c; if (c2) n.c2 = c2; if (p) n.p = p; w[slotFor(kind, id)] = n; } return w; };
/* whole outfits a guest can arrive in or pick for themselves. Anybody can have any of them */
export const OUTFITS = [
  [["dress", "royal"], ["shoes", "sparkle", "#ffc531"], ["hat", "tiara"]], [["top", "tails"], ["bottom", "smart"], ["shoes", "trainers", "#2b2b3d"], ["hat", "top"]], [["dress", "lehenga"], ["shoes", "sandals"], ["hat", "blooms"]], [["dress", "gown"], ["shoes", "sparkle", "#7b5cff"], ["extra", "mask", "#c9a3ff"]],
  [["top", "sherwani"], ["bottom", "leggings", "#ffffff", "#ffffff", "plain"], ["shoes", "sandals"]], [["top", "suit"], ["bottom", "smart", "#7b3f8f", "#ffd98a"], ["shoes", "trainers", "#5b2c6b"]], [["dress", "rose"], ["shoes", "ballet"], ["hat", "blooms"]], [["dress", "tutudress"], ["shoes", "ballet"], ["extra", "wings", "#ff8fc0"]],
  [["top", "tails", "#1b8a5a", "#ffffff"], ["bottom", "smart", "#ffffff", "#1b8a5a"], ["shoes", "sparkle", "#2bb673"]], [["top", "kurta", "#17a0b8", "#ffe08a"], ["bottom", "wide", "#ffffff"], ["shoes", "sandals"]], [["dress", "royal", "#2f49c8", "#ffffff"], ["shoes", "sparkle", "#7fd0ff"], ["hat", "crown"]], [["top", "suit", "#e8392f", "#2b2b3d"], ["bottom", "smart", "#2b2b3d", "#e8392f"], ["shoes", "trainers", "#e8392f"], ["extra", "mask", "#ffc531", "#e8392f"]],
  [["top", "shirt", "#ffffff", "#ff7ab8", "hearts"], ["bottom", "tutu", "#7b5cff"], ["shoes", "sparkle"], ["extra", "bowtie", "#7b5cff"]], [["dress", "rose", "#c9a3ff", "#7b5cff"], ["shoes", "ballet", "#ffffff"], ["hat", "tiara"]],
];

/* ---------- somebody at the ball */
let shape = 1;
export class Guest extends Figure {
  constructor(spec, {calm = false, b = 1, wheels = false, bare = false} = {}) { shape = b; super(spec, {calm, shadow: false, bare}); shape = 1; this.wheels = wheels; if (wheels) this.chair(); slim(this); this.q = {}; this.hold = {L: 0, R: 0}; this.want = {L: null, R: null}; this.w = 0; }
  makeBody() { const d = this.d, w = shape; if (w !== 1 && !d.shaped) { const r = d.bodyR; d.shaped = 1; d.tr *= w; d.armR *= 1 + (w - 1) * .75; d.legR *= 1 + (w - 1) * .7; d.bodyR = (t) => r(t) * w * (1 + Math.max(0, w - 1) * .22 * Math.exp(-((t - .38) ** 2) / .05)); } super.makeBody(); }
  wear(slot, p) {
    const def = BALL[p.k + ":" + p.id]; if (!def) return super.wear(slot, p); const groups = {}, own = [], d = this.d, w = this.spec.wear || {}, f = new T.MeshStandardMaterial({map: clothTexture(p, 128), roughness: .7, side: T.DoubleSide}); own.push(f);
    const k = {d, p, f, g: mat(p.c2, {r: .55, two: 1}), u: d.tr, tile: d.tr * 2.1, fl: 1 / Math.max(1, shape), own, swing: [], m: (c, o) => mat(c, {r: .6, ...o}), on: (j) => { if (!groups[j]) { groups[j] = new T.Group(); this.J[j].add(groups[j]); } return groups[j]; }};
    def.make(k); for (const j in groups) bake(groups[j]); this.worn[slot] = {k, groups: Object.values(groups)};
  }
  /* a bright wheelchair: they sit in it, and it turns and rolls with the dance */
  chair() {
    const q = new Clay(), d = this.d, h = this.seat = d.legR * 1.1 + d.L * .52, W = d.bodyR(.1) + d.legR * .9 + .03, dark = "#3b3f5c", hot = "#ff5c93", R = h * .86; q.add(new T.BoxGeometry(W * 2, .04, d.L * .62), dark, 0, h - d.legR * 1.1, d.L * .16); q.add(new T.BoxGeometry(W * 2, d.Th * .62, .04), hot, 0, h + d.Th * .3, -d.tr * 1.05);
    for (const e of [-1, 1]) { q.add(ring(R, .022, 30), dark, e * (W + .03), R + .02, 0, 1, [0, Math.PI / 2, 0]); q.add(ring(R * .86, .009, 26), "#d9deee", e * (W + .055), R + .02, 0, 1, [0, Math.PI / 2, 0]); for (let i = 0; i < 4; i++) q.add(rod(.006, .006, R * 1.9, 5), "#d9deee", e * (W + .03), R + .02, 0, 1, [i * Math.PI / 4, 0, 0]); q.add(ball(.035, 10), hot, e * (W + .04), R + .02, 0); q.add(ring(.055, .02, 12), dark, e * W * .8, .075, d.L * .5, 1, [0, Math.PI / 2, 0]); q.add(rod(.014, .014, h * .8, 6), "#9aa3c0", e * W * .8, h * .5, d.L * .46); q.add(rod(.014, .014, .14, 6), dark, e * W * .9, h + d.Th * .62, -d.tr * 1.05 - .05, 1, [Math.PI / 2, 0, 0]); }
    q.add(new T.BoxGeometry(W * 1.6, .02, .16), dark, 0, .07, d.L * .62); const m = this.chairM = q.mesh(new T.MeshStandardMaterial({vertexColors: true, roughness: .45}), false); m.userData.mine = 1; this.turn.add(m);
  }
  /* how wide they are on the floor, and how far their arms reach: so hands meet and skirts don't bump */
  measure() { let r = this.wheels ? .4 : this.d.tr * 1.2; this.J.skirt.traverse((o) => { if (!o.isMesh) return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; r = Math.max(r, Math.min(.8, b.max.x)); }); this.wide = r; this.reach = this.d.armA + this.d.armB + this.d.armR * .8; return this; }
  shoulder(s, v) { return this.J["arm" + s].getWorldPosition(v); }
  /* after the usual moves: blend in a dance pose, then the hands that are being held */
  finish(pose, w, dt) {
    const J = this.J, c = this.cur, k = 1 - Math.exp(-dt * 14); this.w += (w - this.w) * (1 - Math.exp(-dt * 7)); const W = this.w, q = this.q;
    if (W > .01 && pose) {
      for (const n of KEYS) { const v = pose[n] ?? REST[n] ?? 0; q[n] = q[n] === undefined ? v : q[n] + (v - q[n]) * k; } const d = this.d, mix = (o, x, y, z) => { E.set(x, y, z); QA.setFromEuler(E); o.quaternion.slerp(QA, W); };
      if (!this.wheels) J.hips.position.y += (d.L + q.up * d.L + this.lift - J.hips.position.y) * W; this.turn.rotation.y += pose.spin || 0; mix(J.chest, q.cx + d.old * .1, q.cy, q.cz); mix(J.head, -q.cx * .7, -q.cy * .6, q.ht); mix(J.armL, q.aLx, 0, -q.aLz); mix(J.armR, q.aRx, 0, q.aRz); mix(J.elbowL, q.eL, 0, q.el); mix(J.elbowR, q.eR, 0, q.er);
      if (!this.wheels) { mix(J.legL, q.lL, 0, -q.lLz); mix(J.legR, q.lR, 0, q.lRz); mix(J.kneeL, q.kL, 0, 0); mix(J.kneeR, q.kR, 0, 0); mix(J.footL, Math.max(-.4, -(q.lL + q.kL) * .45), 0, 0); mix(J.footR, Math.max(-.4, -(q.lR + q.kR) * .45), 0, 0); }
      const fl = Math.min(1, pose.flare || 0) * W; if (fl) J.skirt.scale.set(J.skirt.scale.x + fl * .22, J.skirt.scale.y - fl * .1, J.skirt.scale.z + fl * .22); if (!this.wheels) J.skirt.rotation.z += q.cz * -.5 * W;
    }
    if (this.wheels) { J.hips.position.y = this.seat; for (const s of ["L", "R"]) { J["leg" + s].rotation.set(-1.45, 0, s === "L" ? -.06 : .06); J["knee" + s].rotation.x = 1.25; J["foot" + s].rotation.x = 0; } /* skirts drape over the lap and down to the floor */ J.skirt.rotation.set(0, 0, 0); const q = this.seat / this.d.L; J.skirt.scale.set(1.06, J.skirt.scale.y * q * 1.02, 1.5); J.skirt.position.set(0, this.d.legR * .9, this.d.L * .1); }
    this.group.updateMatrixWorld(true);
  }
  /* point a hand at a place in the room, bending the elbow as an arm does */
  aim(s, at, dt) {
    const h = this.hold[s] += ((at ? 1 : 0) - this.hold[s]) * (1 - Math.exp(-dt * 8)); if (at) this.want[s] = (this.want[s] || new T.Vector3()).copy(at); if (h < .02 || !this.want[s]) return;
    const J = this.J, A = J["arm" + s], B = J["elbow" + s], a = this.d.armA, b = this.d.armB + this.d.armR * .5; V.copy(this.want[s]); J.chest.worldToLocal(V).sub(A.position); const L = Math.min(a + b - .004, Math.max(Math.abs(a - b) + .05, V.length())); V.normalize();
    const al = Math.acos(clamp((a * a + L * L - b * b) / (2 * a * L))), X = P.crossVectors(V, DOWN); if (X.lengthSq() < 1e-5) X.set(1, 0, 0); X.normalize(); U.copy(V).applyAxisAngle(X, al); QA.setFromUnitVectors(DOWN, U); A.quaternion.slerp(QA, h);
    /* the lower arm goes from where the elbow is to the hand */
    U.multiplyScalar(-a).addScaledVector(V, L).normalize().applyQuaternion(QB.copy(QA).invert()); QA.setFromUnitVectors(DOWN, U); B.quaternion.slerp(QA, h);
  }
  dispose() { super.dispose(); if (this.chairM) this.chairM.material.dispose(); }
}
const clamp = (x) => Math.max(-1, Math.min(1, x)), DOWN = new T.Vector3(0, -1, 0), V = new T.Vector3(), U = new T.Vector3(), P = new T.Vector3(), QA = new T.Quaternion(), QB = new T.Quaternion(), E = new T.Euler();
const REST = {aLz: .16, aRz: .16, eL: -.18, eR: -.18, lLz: .02, lRz: .02}, KEYS = ["up", "cx", "cy", "cz", "ht", "aLx", "aRx", "aLz", "aRz", "eL", "eR", "el", "er", "lL", "lR", "lLz", "lRz", "kL", "kR"];

/* everything still on one joint becomes one mesh with painted corners, so that a whole ball of people is quick to draw. The face, swinging hair and patterned cloth stay as they are */
let plain = null; const paint = () => plain || (plain = {a: new T.MeshStandardMaterial({vertexColors: true, roughness: .62}), b: new T.MeshStandardMaterial({vertexColors: true, roughness: .62, side: T.DoubleSide}), c: new T.MeshStandardMaterial({vertexColors: true, roughness: .28, metalness: .4, side: T.DoubleSide})});
export const clearPaint = () => { if (plain) for (const k in plain) plain[k].dispose(); plain = null; };
function squash(node, stop) {
  node.updateMatrixWorld(true); const inv = node.matrixWorld.clone().invert(), by = {}, gone = []; const walk = (o) => { for (const c of [...o.children]) { if (stop.has(c) || c.userData.live || c.userData.mine) continue; if (c.isMesh && !c.isInstancedMesh) { const m = c.material; if (!c.visible) { gone.push(c); continue; } if (!m.map && !m.transparent && m.isMeshStandardMaterial && !m.vertexColors && !m.emissive.getHex()) { const k = m.metalness > .1 ? "c" : m.side === T.DoubleSide ? "b" : "a"; (by[k] = by[k] || new Clay()).l.push([c.geometry, inv.clone().multiply(c.matrixWorld), m.color.clone()]); gone.push(c); } } walk(c); } };
  walk(node); for (const k in by) if (by[k].l.length) { const o = by[k].mesh(paint()[k], false); o.receiveShadow = false; node.add(o); } for (const o of gone) { o.removeFromParent(); o.geometry.dispose(); }
}
function slim(f) {
  const stop = new Set(Object.values(f.J)); stop.add(f.face.root); for (const j of Object.values(f.J)) squash(j, stop); f.group.traverse((o) => { if (o.userData.live && !o.isMesh) squash(o, stop); });
  /* the face's little lines are three shapes each: make them one */
  const F = f.face, L = [...(F.brows || []), ...(F.eyes || []).flatMap((e) => [e.shut, e.nap, e.hl]), ...Object.values(F.mouths || {})]; for (const g of L) if (g && g.children && g.children.length > 1) bake(g);
}

/* ---------- who can come. A row: {id, name, kind, spec, b, wheels, own} */
const col = (c, d) => /^#[0-9a-f]{6}$/i.test(c || "") ? c : d;
const kid = (id, name, age, c, h, hc, e, m, x = {}) => ({id, name, g: "girl", age, t: "kid", c, h, hc, e, m, wear: {}, ...x});
/* ready to come: every age, skin and body */
const EXTRA = [[kid("b_mabel", "Mabel", 68, "#f1c39b", "curly", "#b5662e", "happy", "smile"), 1.42], [kid("b_kofi", "Kofi", 8, "#5b3421", "short", "#2b1d14", "sparkle", "grin"), 1.3, true], [kid("b_lin", "Lin", 24, "#fbe0c8", "bob", "#2b1d14", "round", "smile"), .86], [kid("b_sol", "Sol", 38, "#dea377", "short", "#4d2c1a", "happy", "grin"), 1.55], [kid("b_noor", "Noor", 12, "#c68452", "braids", "#2b1d14", "round", "smile"), 1.22]];
const BODIES = {s_tilly: 1.12, s_arlo: .88, s_meera: 1.36, s_skye: .9, s_pop: 1.3, s_juno: 1.2};
/* a character from the character maker as a whole person */
const hair3 = (h) => !h || h === "none" ? "none" : HAIRS.some((x) => x[0] === h) ? h : undefined;
export const specOf = (c) => ({id: c.id, name: String(c.name || "").trim() || "Your friend", g: "girl", age: c.age || 7, t: c.t || "kid", c: col(c.c, "#fbe0c8"), e: c.e, m: ["smile", "grin", "oh", "tongue", "cat"].includes(c.m) ? c.m : "smile", ec: c.ec, a: c.a === "glasses" ? "glasses" : "none", h: (c.t || "kid") === "kid" ? hair3(c.h) ?? likeHair(c.h) : undefined, hc: col(c.hc, "#4d2c1a"), hk: 1, wear: {}});
const likeHair = (h) => /mini|bead|locs|cornrow/i.test(h) ? "mini" : /braid|plait/i.test(h) ? "braids" : /pony/i.test(h) ? "pony" : /twobun|bunches|pigtail/i.test(h) ? "bunches" : /afro|curl|coil|puff/i.test(h) ? "curly" : /bun|knot/i.test(h) ? "buns" : /spik|mohawk/i.test(h) ? "spiky" : /bob/i.test(h) ? "bob" : /wav/i.test(h) ? "wavy" : /long|sleek|straight/i.test(h) ? "long" : "short";
export function everyone(S, chars, friends, near) {
  const seen = new Set(), out = []; const add = (o) => { if (!o.spec.id || seen.has(o.id)) return; seen.add(o.id); out.push(o); }; const ch = (c, group) => c && add({id: "c:" + c.id, name: String(c.name || "").trim() || "Your friend", kind: "ch", c, spec: specOf(c), b: 1, group});
  chars.forEach((c) => ch(c, "mine")); (Array.isArray(S.people) ? S.people : []).forEach((p) => p && p.id && add({id: "p:" + p.id, name: String(p.name || "").trim() || "Your friend", kind: "sp", spec: {...p, name: p.name || ""}, dressed: p.wear && Object.keys(p.wear).length > 0, b: 1, group: "mine"})); const own = S.kin && Array.isArray(S.kin.own) ? S.kin.own : []; own.forEach((c) => ch(c, "mine"));
  EXTRA.slice(0, 2).forEach(([p, b, w]) => add({id: "p:" + p.id, name: p.name, kind: "sp", spec: p, b, wheels: !!w, group: "friends"})); STARTERS.forEach((p) => add({id: "p:" + p.id, name: p.name, kind: "sp", spec: {...p, wear: {}}, b: BODIES[p.id] || 1, group: "friends"})); EXTRA.slice(2).forEach(([p, b]) => add({id: "p:" + p.id, name: p.name, kind: "sp", spec: p, b, group: "friends"})); (friends || []).forEach((c) => ch(c, "friends")); Object.entries(near || {}).forEach(([id, c]) => ch({...c, id}, "near")); return out;
}

/* ---------- clothes a child made. Dress-up's drawer is S.dressup.made; the character maker's is S.clothes, turned into the same kind of piece here. Neither is ever changed */
const PAT = {stripes: "stripes", lines: "stripes", spots: "dots", checks: "checks", picnic: "checks", hearts: "hearts", stars: "stars", flowers: "flowers", zigzag: "zigzag", waves: "zigzag", scales: "scales", rainbow: "rainbow", leopard: "dots"}, SL = {none: 0, cap: 1, short: 2, puff: 5, long: 3, bell: 4}, NK = {collar: 1, ruffle: 3, hood: 2};
function sewn(q) {
  const long = {dress: 1, longdress: 3, party: 1}[q.top], art = []; for (const s of (q.stk || []).slice(0, 8)) { const [kind, x, y, , c] = s; art.push(["s", ["star", "heart", "flower"].includes(kind) ? kind : "dot", col(c, "#ffffff"), 26, ((x - 26) / 48 * 256 + 256) % 256, ((y - 62) / 54 * 256 + 256) % 256]); }
  for (const l of (q.ink || []).slice(0, 24)) { if (!Array.isArray(l) || l.length < 4) continue; const p = []; for (let i = 2; i + 1 < l.length; i += 2) p.push(Math.round((l[i] - 26) / 48 * 256), Math.round((l[i + 1] - 62) / 54 * 256)); art.push(["l", col(l[0], "#ffffff"), Math.max(6, (+l[1] || 2) * 4), p]); }
  const base = {c: col(q.c, "#ff7ab8"), c2: col(q.pc || q.tr, "#ffffff"), p: PAT[q.pat] || "plain", id: "own", mid: "k:" + q.id, ...(art.length ? {art} : {})}, sleeve = SL[q.sl] ?? 2, neck = NK[q.neck] || 0;
  if (long !== undefined) return [{...base, k: "dress", cut: {len: long, puff: q.top === "party" ? 3 : 2, sleeve, neck, frill: q.top === "party" ? 1 : 0, x: q.neck === "bow" ? ["bow"] : []}}];
  const skirt = ["skirt", "tutu", "longskirt"].includes(q.bot), two = {k: "bottom", id: "own", mid: "k:" + q.id + ":b", c: col(q.bc, "#2f6fc8"), c2: col(q.bpc, "#ffffff"), p: PAT[q.bpat] || "plain", cut: {type: skirt ? 0 : 1, len: q.bot === "shorts" ? 0 : q.bot === "longskirt" || !skirt ? (skirt ? 3 : 2) : 1, puff: q.bot === "tutu" ? 3 : q.bot === "wide" ? 2 : 1, frill: q.bot === "tutu" ? 3 : 0, x: []}};
  return [{...base, k: "top", cut: {len: q.top === "vest" ? 0 : q.top === "tunic" || q.top === "coat" ? 2 : 1, sleeve, neck, frill: 0, x: q.neck === "buttons" ? ["buttons"] : q.neck === "bow" ? ["bow"] : []}}, two];
}
/* every made thing as a row {mid, wear: {slot: piece}}, newest first */
export function madeOf(S) { const out = []; const D = S.dressup && Array.isArray(S.dressup.made) ? S.dressup.made : []; for (const q of [...D].reverse()) if (q && CUTS[q.k] && q.mid) out.push({mid: q.mid, k: q.k, wear: {[q.k]: q}}); for (const q of Array.isArray(S.clothes) ? S.clothes : []) if (q && q.id && !q.swim) { try { const l = sewn(q); out.push({mid: "k:" + q.id, k: l[0].k, wear: Object.fromEntries(l.map((x) => [x.k, x]))}); } catch (e) {} } return out; }
/* save only what a drawing can't be found from again */
export const packWear = (w) => { const o = {}; for (const s in w) { const {art, ...q} = w[s]; o[s] = q; if (art && !q.mid) o[s].art = art; } return o; };
export const openWear = (w, S) => { if (!w || typeof w !== "object") return {}; const all = {}; for (const m of madeOf(S)) for (const p of Object.values(m.wear)) all[p.mid] = p; const o = {}; for (const s in w) { const q = w[s]; if (!q || !pieceOf(q.k + ":" + q.id)) continue; o[s] = q.mid && all[q.mid] ? {...all[q.mid], ...q} : {...newPiece(q.k, q.id), ...q}; } return o; };
export const IDS = {dress: ["royal", "rose", ...WARDROBE.dress.items.map((i) => i[0])], suit: ["tails", "suit", "sherwani"], hat: ["tiara", "crown", "top", "blooms", "bow", "party", "ears"], shoes: ["sparkle", "ballet", "trainers", "sandals", "skates", "bunnies"]};
export {CUTS, WARDROBE, loose, deco};
