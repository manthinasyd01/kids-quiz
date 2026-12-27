/* Kids Quiz House animals: the animals themselves. Each one is modelled here from smooth blobs, looks along +z, and knows how it eats. */
import {T, mat, put, ball, rod, pill, ring} from "../3d/kit.js";
import {sculpt, field, onSkin, egg, limb, both, mix3, step01, wob, cells} from "./sculpt.js";

const INK = "#241c33", PI = Math.PI, lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ease = (dt, k) => 1 - Math.exp(-dt * k);

export class Beast {
  constructor(id, calm, clay) {
    this.id = id; this.calm = calm; this.clay = clay; this.root = new T.Group(); this.root.name = id; this.bob = new T.Group(); this.root.add(this.bob);
    this.neck = new T.Group(); this.head = new T.Group(); this.neck.add(this.head); this.bob.add(this.neck);
    this.mouth = new T.Object3D(); this.head.add(this.mouth); this.look = null; this.yaw = this.pitch = this.roll = 0; this.t = Math.random() * 9; this.blinkAt = 1 + Math.random() * 3; this.blink = 0;
    this.open = this.wantOpen = 0; this.hopT = 9; this.hopN = 1; this.happyT = 0; this.shakeT = 9; this.nodT = 9; this.reach = 0; this.wantReach = 0; this.ears = []; this.eyes = []; this.tails = []; this.maxYaw = .7; this.maxPitch = .45; this.asleep = 0; this.wantSleep = 0;
    this.skin = clay.skin; this.hopH = .35;
    BUILD[id](this);
    this.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.beast = this; } });
  }
  /* sculpted skins are kept, so a baby can share its parent's */
  clayed(key, list, o) { if (o && o.fine) o = {...o, fine: Math.round(o.fine * .9)}; const k = this.id + (this.clay.chick ? "-chick/" : "/") + key; let g = this.clay.geo.get(k); if (!g) { g = sculpt(list, o); this.clay.geo.set(k, g); } return g; }
  body(list, o = {}) { const m = new T.Mesh(this.clayed("body", list, {fine: 52, ...o}), this.skin); this.bob.add(m); this.bodyMesh = m; return m; }
  face(at, list, o = {}) { this.neck.position.set(...at); const g = this.clayed("head", list, {fine: 46, k: .1, ...o}); const m = new T.Mesh(g, this.skin); this.head.add(m); this.headMesh = m; this.f = g.field; return m; }
  part(parent, key, list, at = [0, 0, 0], o = {}) { const p = new T.Group(); p.position.set(...at); p.add(new T.Mesh(this.clayed(key, list, {fine: 24, k: .08, ...o}), this.skin)); parent.add(p); return p; }
  /* two bright eyes sitting on the face */
  see(x, y, r = .1, {turn = .35, lid = "#ffffff", out = .35, ringC, z: Z, high = 1, squash = 1.12} = {}) {
    for (const s of [-1, 1]) {
      const z = Z ?? onSkin(this.f, s * x, y), g = new T.Group(); g.position.set(s * x, y, z - r * out); g.rotation.y = s * turn; this.head.add(g);
      if (ringC) put(g, ball(r * 1.34, 20), mat(ringC, {r: .7}), 0, 0, -r * .3, [1, 1.12, .66]);
      const e = put(g, ball(r, 20), mat(INK, {r: .12}), 0, 0, 0, [1, squash, .8]);
      put(g, ball(r * .3, 10), mat("#ffffff", {r: .2, glow: "#ffffff", gi: .5}), -r * .3 * 1, r * .42 * high, r * .66); put(g, ball(r * .15, 8), mat("#ffffff", {r: .2, glow: "#ffffff", gi: .4}), r * .32, -r * .3, r * .7);
      g.s = s; this.eyes.push(g);
    }
  }
  nose(y, s, c = INK, z) { const Z = z ?? onSkin(this.f, 0, y); return put(this.head, ball(1, 18), mat(c, {r: .25}), 0, y, Z - s[2] * .3, s); }
  /* a little smile under the nose; legs > 0 adds the line up to the nose */
  smile(w, y, up, t = .011, c = "#3a2430", legs = 0) {
    const at = (x, Y) => { const z = onSkin(this.f, x, Y); return new T.Vector3(x, Y, (z ?? 0) + t * .4); }, arc = [];
    for (let i = 0; i <= 12; i++) { const q = i / 6 - 1; arc.push(at(q * w, y + up * (legs ? q * q * .55 - Math.sin(Math.abs(q) * PI) * .6 : q * q))); }
    const add = (pts) => { put(this.head, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 20, t, 7), mat(c, {r: .6})).castShadow = false; for (const e of [pts[0], pts[pts.length - 1]]) { const b = put(this.head, ball(t, 8), mat(c, {r: .6})); b.position.copy(e); b.castShadow = false; } };
    add(arc); if (legs) add([0, .5, 1].map((q) => at(0, y + legs * q)));
  }
  nostrils(x, y, r, c) { for (const s of [-1, 1]) { const z = onSkin(this.f, s * x, y); put(this.head, ball(1, 10), mat(c, {r: .6}), s * x, y, z - r * .2, [r, r * .75, r * .5]); } }
  /* the lower jaw, hinged at `at`; the inside of the mouth is dark with a pink tongue */
  chin(at, list, {inside = [.16, .1, .2], insideAt = [0, 0, .25], tongue = [.1, .03, .2], tongueAt, max = .5, deep = .05, c = "#8a2c46", o = {}} = {}) {
    const p = this.part(this.head, "jaw", list, at, o); this.jaw = p; this.jawMax = max;
    let top = -9, front = -9, wide = 0; for (const q of list) { const P = q.egg ? q.p : q.b, R = q.egg ? q.r : [q.r2, q.r2, q.r2]; top = Math.max(top, P[1] + R[1]); front = Math.max(front, P[2] + R[2]); wide = Math.max(wide, R[0]); }
    const L = front * .5, bowl = put(p, ball(1, 20), mat(c, {r: .8}), 0, top - deep * .35, L, [wide * .84, deep, L * .9]); bowl.castShadow = false; this.gums = [bowl];
    const back = put(this.head, ball(1, 16), mat("#5a1c30", {r: .9}), at[0], at[1] + insideAt[1] + .01, at[2] + L * .55, [wide * .8, inside[1], L * .62]); back.castShadow = false;
    if (tongue) { const t = put(p, ball(1, 16), mat("#f08aa2", {r: .5}), 0, top + deep * .45, L * 1.05, [wide * .5, deep * .5, L * .68]); t.castShadow = false; this.gums.push(t); } return p;
  }
  ear(at, list, {flap = .12, key = "ear", o} = {}) { for (const s of [-1, 1]) { const p = this.part(this.head, key + s, list(s), [at[0] * s, at[1], at[2]], o); p.s = s; p.flap = flap; p.base = p.rotation.clone(); this.ears.push(p); } }
  tail(at, list, {sway = .3, speed = 1.6, axis = "z", o} = {}) { const p = this.part(this.bob, "tail", list, at, o); p.sway = sway; p.speed = speed; p.axis = axis; this.tails.push(p); return p; }
  /* a tongue or trunk that can stretch out to a point: a tube rebuilt from a few joints */
  hose(parent, from, r1, r2, c, joints = 9) { const ms = []; for (let i = 0; i < joints; i++) { const m = put(parent, ball(1, 14), typeof c === "string" ? mat(c, {r: .45}) : c); m.beast = this; ms.push(m); } return {parent, from: new T.Vector3(...from), r1, r2, ms, set(points) { const cv = new T.CatmullRomCurve3(points), n = ms.length; for (let i = 0; i < n; i++) { cv.getPoint(i / (n - 1), ms[i].position); ms[i].scale.setScalar(lerp(r1, r2, i / (n - 1))); } }}; }

  /* ---- what it can do */
  hop(n = 1) { this.hopN = n; this.hopT = 0; }
  happy(t = 2.2) { this.happyT = t; }
  shake() { this.shakeT = 0; }
  nod() { this.nodT = 0; }
  mouthAt(v = new T.Vector3()) { return this.mouth.getWorldPosition(v); }
  step(dt) {
    const t = this.t += dt, calm = this.calm ? .35 : 1, b = this.bob;
    // breathing, and a hop with a little squash
    this.asleep = lerp(this.asleep, this.wantSleep, ease(dt, 2)); const br = Math.sin(t * (this.asleep > .5 ? 1.1 : 2)) * .012 * (1 + this.asleep); let sy = 1 + br, y = 0;
    if (this.hopT < this.hopN * .5) { this.hopT += dt; const q = (this.hopT % .5) / .5, k = calm * this.hopH; y = Math.sin(Math.min(1, q) * PI) * k; sy += (Math.sin(q * PI * 2) * .06 - (q < .12 || q > .9 ? .05 : 0)) * calm; }
    if (this.happyT > 0) { this.happyT -= dt; b.rotation.z = Math.sin(t * 9) * .035 * calm; } else b.rotation.z *= 1 - ease(dt, 6);
    b.position.y = y; b.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
    // looking about, or at the food in your hand
    let wy = 0, wp = 0;
    if (this.look && this.asleep < .5) { this.root.updateWorldMatrix(true, false); const v = this._v || (this._v = new T.Vector3()); v.copy(this.look); this.bob.worldToLocal(v); v.sub(this.neck.position); wy = clamp(Math.atan2(v.x, Math.max(.2, v.z)), -this.maxYaw, this.maxYaw); wp = clamp(-Math.atan2(v.y - (this.eyeY || 0), Math.hypot(v.x, v.z)), -this.maxPitch, this.maxPitch); }
    else if (this.asleep < .5) { wy = Math.sin(t * .37) * .3 * calm + Math.sin(t * .83) * .12 * calm; wp = Math.sin(t * .51) * .08 * calm; } else wp = .3;
    this.yaw = lerp(this.yaw, wy, ease(dt, 5)); this.pitch = lerp(this.pitch, wp, ease(dt, 5));
    let ny = this.yaw, np = this.pitch, nr = this.happyT > 0 ? Math.sin(t * 5) * .1 * calm : 0;
    if (this.shakeT < 1.1) { this.shakeT += dt; const q = this.shakeT / 1.1; ny += Math.sin(q * PI * 4) * .26 * Math.sin(q * PI); }
    if (this.nodT < .9) { this.nodT += dt; const q = this.nodT / .9; np += Math.sin(q * PI * 4) * .14 * Math.sin(q * PI); }
    this.roll = lerp(this.roll, nr, ease(dt, 7)); this.reach = lerp(this.reach, this.wantReach, ease(dt, 6));
    this.neck.rotation.set(np, ny, this.roll, "YXZ");
    // mouth, eyes, ears, tail
    this.open = lerp(this.open, this.wantOpen, ease(dt, 16)); if (this.jaw) this.jaw.rotation.x = this.open * this.jawMax; if (this.gums) for (const g of this.gums) g.visible = this.open > .05;
    this.blinkAt -= dt; if (this.blinkAt < 0) { this.blink = .16; this.blinkAt = 1.6 + Math.random() * 3.6; } this.blink -= dt;
    const shut = this.asleep > .5 ? .1 : this.blink > 0 ? .12 : this.happyT > 1.2 ? .32 : 1; for (const e of this.eyes) e.scale.y = lerp(e.scale.y, shut, ease(dt, 26));
    for (const e of this.ears) { const f = Math.sin(t * 1.3 + e.s) > .93 ? Math.sin(t * 30) * .5 : 0; e.rotation.z = e.base.z + e.s * (Math.sin(t * 1.1 + e.s * .4) * .3 + f + (this.happyT > 0 ? Math.sin(t * 11) : 0)) * e.flap * calm; e.rotation.y = e.base.y + (e.sweep ? Math.sin(t * .9 + e.s) * e.sweep * calm : 0); }
    for (const q of this.tails) q.rotation[q.axis] = Math.sin(t * q.speed * (this.happyT > 0 ? 3 : 1)) * q.sway * calm;
    this.extra && this.extra(dt, t, calm);
  }
}

/* belly lighter than back */
const under = (c, k = 1, at = 0, soft = .35) => (x, y, z, o, nx, ny) => mix3(o, c, step01(at, at - soft, ny) * k);
const speckle = (o, x, y, z, k) => { const w = 1 + wob(x * 5, y * 5, z * 5) * k; o[0] *= w; o[1] *= w; o[2] *= w; };

const BUILD = {
  koala(a) {
    const G = "#a7a9b8", W = "#f3f1f4", D = "#8d8fa0";
    a.body([egg([0, .72, 0], [.62, .74, .56], G), egg([0, .7, .3], [.42, .5, .34], W, null, .1), ...both((s) => [limb([s * .42, .42, .2], [s * .5, .1, .62], .26, .19, G), egg([s * .5, .1, .72], [.15, .13, .13], D)])], {k: .16, paint: (x, y, z, o) => speckle(o, x, y, z, .05)});
    a.arms = [-1, 1].map((s) => { const p = a.part(a.bob, "arm" + s, [limb([0, 0, 0], [s * .1, -.3, .32], .19, .15, G), egg([s * .08, -.36, .42], [.13, .11, .12], D)], [s * .5, 1.08, .18]); p.s = s; return p; });
    a.face([0, 1.55, .12], [egg([0, .12, 0], [.62, .54, .52], G), egg([0, -.12, .26], [.4, .28, .3], G), egg([0, -.26, .3], [.3, .18, .28], W, null, .08)], {paint: (x, y, z, o) => speckle(o, x, y, z, .04)});
    a.ear([.58, .4, -.04], (s) => [egg([s * .16, .1, 0], [.36, .35, .13], G), egg([s * .17, .07, .09], [.24, .23, .09], "#f7dfe4", null, .04), ...[0, 1, 2, 3, 4].map((i) => limb([s * (.1 + i * .07), .28 - i * .12, .06], [s * (.24 + i * .08), .42 - i * .17, .1], .07, .03, W))], {flap: .1});
    a.see(.27, .14, .085); put(a.head, ball(1, 24), mat("#2f2a38", {r: .35}), 0, -.02, .53, [.135, .22, .12]);
    a.smile(.13, -.275, .045); a.chin([0, -.25, .18], [egg([0, -.03, .2], [.19, .08, .19], W)], {inside: [.17, .06, .19], insideAt: [0, .03, .2], tongue: [.09, .03, .15], max: .62});
    a.mouth.position.set(0, -.26, .62); a.nap = true;
    a.extra = (dt, t, c) => { for (const p of a.arms) { p.rotation.x = -a.reach * .5 + Math.sin(t * 1.4 + p.s) * .04 * c; p.rotation.y = -p.s * a.reach * .5; } };
  },
  kangaroo(a) {
    const C = "#b98a63", W = "#eadbc7", D = "#6b4a35";
    a.body([egg([0, 1.0, -.1], [.6, .72, .62], C), egg([0, 1.72, .06], [.38, .55, .36], C), egg([0, 1.15, .3], [.4, .58, .3], W, null, .1), limb([0, 2.1, .1], [0, 2.45, .16], .24, .2, C),
      ...both((s) => [egg([s * .42, .82, .1], [.32, .48, .44], C), limb([s * .48, .5, -.1], [s * .46, .16, -.02], .15, .11, C), limb([s * .46, .1, -.05], [s * .5, .08, .82], .12, .1, D, .08)]), limb([0, .75, -.5], [0, .3, -1.25], .3, .17, C, .2), limb([0, .3, -1.25], [0, .1, -2.0], .17, .07, C)], {k: .18, fine: 62, paint: (x, y, z, o) => { mix3(o, D, step01(-1.6, -2.1, z)); speckle(o, x, y, z, .04); }});
    a.arms = [-1, 1].map((s) => { const p = a.part(a.bob, "arm" + s, [limb([0, 0, 0], [s * .08, -.4, .16], .12, .08, C), limb([s * .08, -.4, .16], [s * .02, -.56, .44], .08, .07, C), egg([s * .02, -.58, .5], [.08, .07, .09], D)], [s * .34, 1.98, .16]); p.s = s; return p; });
    a.pouch = new T.Group(); a.pouch.position.set(0, .98, .52); a.bob.add(a.pouch); put(a.pouch, ball(1, 24), mat("#d9c3a8", {r: .85}), 0, -.12, .02, [.36, .26, .16]); put(a.pouch, ring(.27, .045), mat("#c9ab8a", {r: .85}), 0, .06, .02).rotation.x = 1.25;
    a.face([0, 2.55, .2], [egg([0, .1, 0], [.3, .3, .34], C), limb([0, .06, .15], [0, -.08, .56], .22, .15, C), egg([0, -.12, .5], [.14, .1, .16], W, null, .06)], {paint: (x, y, z, o, nx, ny) => { mix3(o, D, step01(.42, .72, z) * step01(-.02, .04, y) * .7); mix3(o, W, step01(-.4, -.8, ny) * .8); }});
    a.ear([.17, .34, -.04], (s) => [egg([s * .1, .3, 0], [.13, .36, .08], C, [0, 0, -s * .25]), egg([s * .1, .29, .055], [.075, .27, .05], "#f3c9bd", [0, 0, -s * .25], .03)], {flap: .16});
    a.see(.2, .14, .08, {turn: .6}); a.smile(.1, -.13, .04, .009); a.nose(-.02, [.085, .06, .06], INK, .72);
    a.chin([0, -.12, .2], [limb([0, -.03, 0], [0, -.03, .4], .1, .08, W)], {inside: [.1, .05, .22], insideAt: [0, .015, .25], tongue: [.06, .02, .16], max: .4});
    a.mouth.position.set(0, -.12, .74); a.hopH = .55;
    a.extra = (dt, t, c) => { for (const p of a.arms) p.rotation.x = -a.reach * .45 + Math.sin(t * 1.7 + p.s) * .05 * c; if (a.joey) { a.joeyUp = lerp(a.joeyUp ?? 0, a.joeyWant ?? 1, ease(dt, 3)); a.joey.position.y = -.42 + a.joeyUp * .5; a.joey.rotation.z = Math.sin(t * 1.9) * .12 * c; } };
  },
  echidna(a) {
    const B = "#6a4a38", S = "#8a6750";
    a.body([egg([0, .52, -.12], [.62, .5, .78], B), egg([0, .4, .5], [.36, .32, .34], S), ...both((s) => [limb([s * .42, .3, .35], [s * .5, .07, .5], .16, .13, S), limb([s * .44, .3, -.5], [s * .52, .07, -.62], .17, .13, S)])], {k: .14, paint: (x, y, z, o) => speckle(o, x, y, z, .06)});
    // spines, all swept back
    const g = new T.ConeGeometry(.042, .42, 7), m = new T.InstancedMesh(g, mat("#f1ddb0", {r: .5}), 230), tip = new T.InstancedMesh(new T.ConeGeometry(.024, .16, 7), mat("#4a3226", {r: .5}), 230), o = new T.Object3D(), up = new T.Vector3(0, 1, 0), n = new T.Vector3(); let k = 0;
    g.translate(0, .15, 0); tip.geometry.translate(0, .3, 0);
    for (let i = 0; i < 230; i++) { const u = (i + .5) / 230, th = i * 2.39996, y = 1 - u * 1.08, r = Math.sqrt(Math.max(0, 1 - y * y)); n.set(Math.cos(th) * r, y, Math.sin(th) * r); if (n.z > .72 || n.y < -.02) continue; o.position.set(n.x * .6, .52 + n.y * .48, -.12 + n.z * .76); n.z -= .75; n.y += .15; n.normalize(); o.quaternion.setFromUnitVectors(up, n); o.scale.setScalar(.8 + (i % 5) * .1); o.updateMatrix(); m.setMatrixAt(k, o.matrix); tip.setMatrixAt(k++, o.matrix); }
    m.count = tip.count = k; m.frustumCulled = tip.frustumCulled = false; a.bob.add(m, tip);
    a.face([0, .46, .68], [egg([0, .02, .02], [.27, .25, .28], S), limb([0, -.02, .2], [0, -.1, .72], .11, .055, "#5b4636", .12)], {k: .12, fine: 36});
    a.see(.15, .07, .055, {turn: .5}); for (const s of [-1, 1]) put(a.head, ball(1, 8), mat(INK), s * .022, -.075, .765, [.014, .014, .01]);
    a.mouth.position.set(0, -.11, .8); a.maxPitch = .3; a.hopH = .16; a.lick = a.hose(a.head, [0, -.11, .74], .022, .016, "#e77a93", 26); a.lickTo = null; a.lickK = 0;
    a.extra = (dt) => { a.lickK = lerp(a.lickK, a.lickTo ? 1 : 0, ease(dt, 14)); const p = new T.Vector3(0, -.11, .74), q = p.clone(); if (a.lickTo) { a._l = a.head.worldToLocal(a.lickTo.clone()); } if (a._l) q.lerp(a._l, a.lickK); const mid = p.clone().lerp(q, .5); mid.y -= .06 * a.lickK; a.lick.set([p, mid, q]); for (const s of a.lick.ms) s.visible = a.lickK > .03; };
  },
  giraffe(a) {
    const C = "#f2d9a6", P = "#b8743a", D = "#7a4a28";
    const coat = (sc) => (x, y, z, o, nx, ny) => { const e = cells(x * sc + 3, y * sc, z * sc + 1); mix3(o, P, step01(.1, .2, e)); mix3(o, "#fbeccb", step01(-.4, -.9, ny)); };
    a.body([egg([0, 2.6, -.1], [.62, .62, .98], C), limb([0, 2.9, .55], [0, 4.1, .95], .42, .27, C, .25), limb([0, 4.1, .95], [0, 5.15, 1.2], .27, .21, C, .2),
      ...both((s) => [limb([s * .34, 2.3, .55], [s * .34, .22, .62], .24, .13, C, .2), limb([s * .34, 2.3, -.75], [s * .34, .22, -.78], .27, .13, C, .2), limb([s * .34, .2, .62], [s * .34, .08, .66], .15, .17, D, .04), limb([s * .34, .2, -.78], [s * .34, .08, -.74], .15, .17, D, .04)])], {k: .2, fine: 96, paint: (x, y, z, o, nx, ny, nz) => { if (y > .3) { if (y > 1.15) coat(2.9)(x, y, z, o, nx, ny); mix3(o, C, step01(1.5, 1.1, y)); } }});
    const mane = mat("#8a4b26", {r: .9}); for (let i = 0; i < 12; i++) { const q = i / 11, y = 3.2 + q * 2.0, z = lerp(.28, .98, q) - .02; put(a.bob, ball(1, 10), mane, 0, y, z - .02, [.06, .15, .12]); }
    a.face([0, 5.3, 1.24], [egg([0, .12, .05], [.27, .28, .34], C), limb([0, .06, .3], [0, -.12, .78], .2, .155, C, .16), egg([0, -.14, .82], [.17, .13, .13], "#e9c9a0", null, .08), ...both((s) => [limb([s * .12, .32, -.02], [s * .14, .66, -.08], .055, .05, C, .06), egg([s * .14, .72, -.09], [.085, .08, .085], D, null, .03)])], {paint: (x, y, z, o, nx, ny) => { if (z < .32 && y < .42) { const e = cells(x * 5 + 1, y * 5, z * 5); mix3(o, P, step01(.12, .22, e) * .8 * step01(.36, .16, z)); } }});
    a.ear([.26, .22, -.1], (s) => [egg([s * .24, .03, 0], [.24, .11, .07], C, [0, 0, s * .15]), egg([s * .23, .02, .05], [.17, .065, .04], "#f6cdbb", [0, 0, s * .15], .03)], {flap: .3});
    a.see(.23, .16, .09, {turn: .75}); a.nostrils(.07, -.07, .03, D); a.smile(.12, -.2, .05, .01);
    a.chin([0, -.17, .4], [limb([0, -.035, 0], [0, -.045, .4], .09, .1, "#e9c9a0")], {inside: [.11, .05, .22], insideAt: [0, .02, .26], tongue: null, max: .38});
    a.mouth.position.set(0, -.2, 1.0); a.tail([0, 2.75, -1.02], [limb([0, 0, 0], [0, -.8, -.12], .06, .035, C), egg([0, -.95, -.13], [.08, .2, .08], D)], {sway: .3, axis: "z"}); a.maxPitch = .5; a.hopH = .2;
    a.lick = a.hose(a.head, [0, -.17, .82], .055, .035, "#4b3a63", 12); a.lickK = 0;
    a.extra = (dt) => { a.lickK = lerp(a.lickK, a.lickTo ? 1 : 0, ease(dt, 9)); const p = new T.Vector3(0, -.17, .8), q = p.clone(); if (a.lickTo) a._l = a.head.worldToLocal(a.lickTo.clone()); if (a._l) q.lerp(a._l, a.lickK); const mid = p.clone().lerp(q, .55); mid.y += .16 * a.lickK; a.lick.set([p, mid, q]); for (const s of a.lick.ms) s.visible = a.lickK > .04; };
  },
  elephant(a) {
    const G = "#9a9cab", L = "#b9bac6", D = "#7f8192";
    a.body([egg([0, 1.75, -.25], [1.02, 1.0, 1.25], G), egg([0, 1.9, .7], [.72, .74, .6], G), ...both((s) => [limb([s * .55, 1.2, .55], [s * .56, .28, .62], .38, .33, G, .25), limb([s * .55, 1.2, -.95], [s * .56, .28, -.95], .42, .34, G, .25), limb([s * .56, .24, .64], [s * .56, .14, .66], .35, .36, D, .05), limb([s * .56, .24, -.93], [s * .56, .14, -.92], .36, .37, D, .05)])], {k: .24, fine: 60, paint: (x, y, z, o, nx, ny) => { mix3(o, L, step01(-.2, -.9, ny) * .6); speckle(o, x, y, z, .05); }});
    for (const s of [-1, 1]) for (const z of [.96, -.6]) for (const i of [-1, 0, 1]) put(a.bob, ball(1, 10), mat("#e9e2d6", {r: .6}), s * .56 + i * .16, .12, z - Math.abs(i) * .05, [.075, .07, .05]);
    a.face([0, 2.35, 1.1], [egg([0, .1, .05], [.62, .66, .6], G), egg([0, .5, .05], [.42, .36, .4], G), egg([0, -.12, .5], [.32, .34, .3], G)], {k: .2, paint: (x, y, z, o) => speckle(o, x, y, z, .05)});
    for (const s of [-1, 1]) { const p = a.part(a.head, "flap" + s, [egg([s * .5, -.05, 0], [.6, .72, .12], G), egg([s * .42, -.5, 0], [.36, .42, .11], G), egg([s * .5, -.12, .085], [.45, .56, .07], "#d8aeb4", null, .04)], [s * .5, .2, -.12], {fine: 46}); p.rotation.y = s * -.45; p.s = s; p.flap = .05; p.sweep = .32; p.base = p.rotation.clone(); a.ears.push(p); }
    a.see(.4, .12, .085, {turn: .75}); for (const s of [-1, 1]) { const t = put(a.head, new T.ConeGeometry(.075, .62, 14), mat("#fff6e2", {r: .35}), s * .27, -.42, .82); t.rotation.set(1.95, 0, -s * .12); }
    a.chin([0, -.42, .3], [egg([0, -.06, .16], [.2, .13, .26], L)], {inside: [.18, .1, .2], insideAt: [0, .03, .16], tongue: [.12, .04, .18], max: .5});
    a.trunk = a.hose(a.head, [0, -.1, .7], .245, .115, a.clay.grey || (a.clay.grey = new T.MeshStandardMaterial({color: G, roughness: .8})), 20); a.mouth.position.set(0, -.42, .72);
    a.tail([0, 2.0, -1.45], [limb([0, 0, 0], [0, -.75, -.1], .07, .04, G), egg([0, -.88, -.1], [.07, .16, .07], "#4b4757")], {sway: .3}); a.hopH = .16; a.maxYaw = .5; a.maxPitch = .3; a.grab = 0; a.grabTo = null; a.up = 0; a.upWant = 0;
    a.tip = new T.Vector3();
    a.extra = (dt, t, c) => { // trunk: hanging and swinging, curling to the mouth, reaching for food, or lifted to spray
      a.grab = lerp(a.grab, a.grabTo ? 1 : 0, ease(dt, 6)); a.up = lerp(a.up, a.upWant, ease(dt, 5)); const sw = Math.sin(t * 1.2) * .16 * c, sw2 = Math.sin(t * 1.2 - .7) * .26 * c, V = (x, y, z) => new T.Vector3(x, y, z);
      const rest = [V(0, -.08, .62), V(sw * .2, -.42, .98), V(sw * .6, -.98, 1.08), V(sw2 * .8, -1.5, 1.1), V(sw2, -1.72, 1.42)], lift = [V(0, -.08, .62), V(0, -.12, 1.1), V(0, .3, 1.5), V(0, .85, 1.55), V(0, 1.2, 1.3)];
      if (a.grabTo) a._g = a.head.worldToLocal(a.grabTo.clone()); const p = rest.map((v, i) => v.lerp(lift[i], a.up));
      if (a._g && a.grab > .01) { const g = a._g, s0 = V(0, -.08, .62), m1 = V(g.x * .1, -.5, 1.05), m2 = V(g.x * .7, Math.min(-.55, g.y - .5), Math.max(1.15, g.z * .75)), end = g.clone(), pre = g.clone().add(V(0, -.22, .02)); [s0, m1, m2, pre, end].forEach((v, i) => p[i].lerp(v, a.grab)); }
      a.trunk.set(p); a.tip.copy(p[4]); a.head.localToWorld(a.tip); };
  },
  lion(a) {
    const C = "#e9b76a", W = "#f8e6c6", M = "#a8602a", D = "#6d3d1f";
    a.body([egg([0, 1.2, -.35], [.58, .58, .95], C), egg([0, 1.28, .5], [.52, .6, .5], C), egg([0, 1.05, .6], [.36, .42, .42], W, null, .1), ...both((s) => [limb([s * .34, 1.0, .62], [s * .36, .2, .72], .24, .18, C, .2), limb([s * .38, 1.0, -.95], [s * .4, .2, -.95], .28, .18, C, .2), egg([s * .36, .15, .84], [.21, .15, .27], C, null, .08), egg([s * .4, .15, -.83], [.21, .15, .27], C, null, .08)])], {k: .2, fine: 50, paint: (x, y, z, o, nx, ny) => { mix3(o, W, step01(-.5, -1, ny) * .7); speckle(o, x, y, z, .03); }});
    const HEAD = [egg([0, .1, 0], [.5, .47, .44], C), egg([0, -.1, .3], [.3, .24, .26], C), ...both((s) => [egg([s * .125, -.16, .46], [.17, .13, .15], W, null, .05)]), limb([0, .2, .32], [0, -.02, .55], .12, .1, C, .1)];
    a.face([0, 1.95, .82], HEAD, {k: .12});
    if (!a.clay.cub) { const r = []; for (let ringN = 0; ringN < 3; ringN++) for (let i = 0; i < 15; i++) { const q = i / 15 * PI * 2 + ringN * .2, R = [.52, .62, .55][ringN], z = [.08, -.16, -.42][ringN]; r.push(egg([Math.cos(q) * R, .06 + Math.sin(q) * R * 1.02 - (Math.sin(q) < -.3 ? .1 : 0), z], [.23, .23, .2], ringN === 1 ? M : ringN ? D : "#c27a36")); }
      const m = new T.Mesh(a.clayed("mane", [egg([0, .05, -.3], [.6, .62, .3], D), ...r], {k: .06, fine: 50}), a.skin); a.head.add(m); a.mane = m; }
    a.ear([.4, .46, .04], (s) => [egg([s * .04, .06, 0], [.17, .18, .09], C), egg([s * .04, .05, .07], [.1, .11, .05], "#8a5a3a", null, .03)], {flap: .16});
    a.see(.19, .13, .085); a.smile(.15, -.2, .07, .012, "#5b3030", .13); a.nose(-.03, [.1, .07, .06], "#5b3030");
    a.chin([0, -.24, .14], [egg([0, -.03, .22], [.19, .09, .21], W)], {inside: [.2, .1, .2], insideAt: [0, .05, .22], tongue: [.12, .035, .19], max: .62});
    for (const s of [-1, 1]) put(a.jaw, new T.ConeGeometry(.022, .075, 8), mat("#fffaf0", {r: .3}), s * .1, .075, .38);
    a.mouth.position.set(0, -.28, .68); a.tail([0, 1.45, -1.22], [limb([0, 0, 0], [0, -.35, -.55], .075, .055, C), limb([0, -.35, -.55], [0, -.2, -1.0], .055, .05, C), egg([0, -.15, -1.1], [.13, .14, .17], D)], {sway: .45, axis: "y", o: {fine: 34}}); a.nap = true;
  },
  penguin(a) {
    const K = a.clay.chick ? "#a4a8b6" : "#2b2f42", W = a.clay.chick ? "#c9ccd6" : "#fbfbff";
    a.body([egg([0, .95, 0], [.6, .88, .54], K), egg([0, .85, .22], [.5, .74, .42], W, null, .05), limb([0, .3, -.35], [0, .12, -.62], .18, .07, K)], {k: .12, fine: 56});
    for (const s of [-1, 1]) { const p = a.part(a.bob, "wing" + s, [egg([s * .06, -.4, 0], [.09, .5, .22], K), egg([s * .01, -.4, .01], [.05, .42, .17], W, null, .02)], [s * .56, 1.4, 0]); p.s = s; p.rotation.z = s * .22; (a.wings ||= []).push(p); }
    for (const s of [-1, 1]) { const f = put(a.bob, ball(1, 18), mat("#ff9d8a", {r: .6}), s * .26, .06, .28, [.2, .07, .3]); for (const i of [-1, 0, 1]) put(a.bob, ball(1, 10), mat("#ff9d8a", {r: .6}), s * .26 + i * .11, .06, .55, [.07, .06, .1]); }
    a.face([0, 1.78, .04], [egg([0, .12, 0], [.43, .42, .4], K)], {fine: 36});
    a.see(.17, .15, .085, {ringC: "#ffffff", turn: .4});
    const beak = mat("#35263a", {r: .4}), up = put(a.head, new T.ConeGeometry(.125, .36, 18), beak, 0, .035, .5, [1, 1, .72]); up.rotation.x = PI / 2 + .1; for (const s of [-1, 1]) { const z = onSkin(a.f, s * .27, 0); const q = put(a.head, ball(1, 14), mat("#ff9db0", {r: .9}), s * .27, 0, z - .012, [.07, .045, .02]); q.rotation.y = s * .8; q.castShadow = false; }
    a.jaw = new T.Group(); a.jaw.position.set(0, -.03, .34); a.head.add(a.jaw); const lo = put(a.jaw, new T.ConeGeometry(.095, .3, 14), beak, 0, -.025, .14, [1, 1, .5]); lo.rotation.x = PI / 2; put(a.jaw, ball(1, 10), mat("#f08aa2"), 0, .0, .1, [.045, .02, .1]); a.jawMax = .6;
    a.mouth.position.set(0, -.04, .66); a.maxPitch = .6;
    a.extra = (dt, t, c) => { for (const p of a.wings) p.rotation.z = p.s * (.2 + (a.happyT > 0 ? (.6 + Math.sin(t * 16) * .4) * c : Math.sin(t * 1.5) * .05 + a.reach * .25)); };
  },
  seal(a) {
    const G = "#8b93a6", L = "#d5d9e2", D = "#5f677b";
    a.body([limb([0, .52, .35], [0, .42, -.9], .56, .42, G, .3), limb([0, .42, -.9], [0, .24, -1.9], .42, .16, G, .3), limb([0, .62, .45], [0, 1.0, .72], .5, .36, G, .3), ...both((s) => [limb([0, .22, -1.85], [s * .3, .16, -2.3], .15, .1, D, .1), egg([s * .3, .16, -2.35], [.15, .06, .2], D, null, .08)])], {k: .2, fine: 66, paint: (x, y, z, o, nx, ny) => { const e = wob(x * 3.2 + 1, y * 3.2, z * 3.2) + wob(x * 6, y * 6 + 2, z * 6) * .5; mix3(o, L, step01(.12, .32, e) * .75); mix3(o, D, step01(-.12, -.34, e) * .7); mix3(o, L, step01(-.1, -.8, ny) * .8); }});
    for (const s of [-1, 1]) { const p = a.part(a.bob, "flip" + s, [egg([s * .22, -.05, .06], [.32, .07, .17], D, [0, s * .3, -s * .25])], [s * .48, .3, .5]); p.s = s; (a.wings ||= []).push(p); }
    a.face([0, 1.22, .86], [egg([0, .08, 0], [.4, .38, .4], G), ...both((s) => [egg([s * .11, -.08, .33], [.16, .13, .14], L, null, .05)])], {k: .1, paint: (x, y, z, o, nx, ny) => { mix3(o, L, step01(-.1, -.8, ny) * .7); }});
    a.see(.17, .11, .1, {turn: .35}); a.smile(.13, -.1, .05, .01, "#3a3444", .08); a.nose(.01, [.075, .05, .05]);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const w = put(a.head, rod(.006, .003, .3, 5), mat("#fbfbff"), s * .27, -.08 - i * .035, .42); w.rotation.set(0, s * -.5, PI / 2 + s * (.12 - i * .14)); w.castShadow = false; }
    a.chin([0, -.13, .1], [egg([0, -.03, .19], [.16, .08, .18], L)], {inside: [.15, .07, .16], insideAt: [0, .04, .2], tongue: [.08, .03, .14], max: .55}); a.mouth.position.set(0, -.15, .6); a.maxYaw = .9; a.maxPitch = .55; a.hopH = .14;
    a.extra = (dt, t, c) => { for (const p of a.wings) p.rotation.z = p.s * (a.happyT > 0 ? Math.abs(Math.sin(t * 9)) * .9 * c : Math.sin(t * 1.2) * .05); };
  },
  whale(a) {
    // only the front half shows above the water
    const B = "#3d4a66", W = "#eef1f6";
    a.body([egg([0, -1.6, -1.2], [1.05, .95, 2.0], B)], {fine: 30}); a.neck.position.set(0, -.35, 0);
    a.face([0, .12, 0], [limb([0, -.7, -1.2], [0, .25, .5], 1.0, .78, B, .3), egg([0, .72, 1.25], [.62, .3, .95], B, [-.12, 0, 0], .3)], {k: .3, fine: 56, paint: (x, y, z, o, nx, ny) => { if (y < .3 && z < 1.1) mix3(o, W, step01(.0, -.45, ny) * .9); speckle(o, x, y, z, .04); }});
    const bump = mat("#526083", {r: .7}); for (const [x, z, r] of [[0, 1.95, .075], [.24, 1.7, .07], [-.24, 1.7, .07], [0, 1.5, .08], [.36, 1.35, .065], [-.36, 1.35, .065], [.14, 1.15, .06], [-.14, 1.15, .06]]) { let y = 2; for (let i = 0; i < 50; i++) { const d = a.f(x, y, z); if (d < .01) break; y -= Math.max(.01, d * .8); } put(a.head, ball(r, 10), bump, x, y, z); }
    a.see(.78, .12, .1, {turn: 1.25, z: .95, ringC: "#5b698c"});
    a.chin([0, .34, .35], [egg([0, -.38, .82], [.72, .5, .98], W, [-.05, 0, 0]), limb([0, -.5, -.1], [0, -.3, .5], .62, .6, W, .3)], {inside: [.6, .3, .95], insideAt: [0, .28, .85], tongue: [.4, .1, .7], tongueAt: [0, .02, .85], max: .55, deep: .14, c: "#b0566b", o: {k: .25, fine: 46, paint: (x, y, z, o, nx, ny) => { const g = Math.sin(Math.atan2(x, .9 - y * .4) * 30); mix3(o, "#7f8ca8", step01(.25, .8, g) * step01(.25, -.1, ny)); mix3(o, B, step01(-.12, .0, y)); }}});
    const bal = mat("#e9d9b0", {r: .8}); for (let i = 0; i < 17; i++) { const q = (i / 16 - .5) * 2.5; a.gums[a.gums.length] = put(a.head, new T.ConeGeometry(.05, .24, 6), bal, Math.sin(q) * .5, .47, 1.25 + Math.cos(q) * .66); } for (const q of a.gums.slice(-17)) q.rotation.x = PI;
    a.mouth.position.set(0, .42, 2.05); a.maxYaw = .4; a.maxPitch = .22; a.hopH = .3;
    for (const s of [-1, 1]) { const p = a.part(a.bob, "fin" + s, [egg([s * .8, 0, 0], [.95, .1, .28], W, [0, s * .25, s * .12])], [s * .95, -.75, .1], {fine: 34}); p.s = s; (a.wings ||= []).push(p); }
    a.rise = 0; a.riseWant = 0; a.extra = (dt, t, c) => { a.rise = lerp(a.rise, a.riseWant, ease(dt, 2.4)); a.neck.position.y = .12 + Math.sin(t * .8) * .09 * c + a.rise * .4; a.head.rotation.x = -.16 - a.rise * .1; for (const p of a.wings) p.rotation.z = p.s * (.1 + Math.sin(t * .9) * .12 * c + (a.happyT > 0 ? Math.abs(Math.sin(t * 5)) * .7 * c : 0)); };
  },
  duck(a) {
    const Y = "#8a6a4d", W = "#e9dcc4", H = "#1f7d5d", B = a.clay.chick ? "#ffd95a" : null;
    const bd = B || "#c9cdd6", br = B || "#8a4f33", hd = B || H;
    a.body([egg([0, .52, -.1], [.5, .42, .72], bd), egg([0, .62, .42], [.36, .38, .34], br), limb([0, .66, -.7], [0, .84, -1.0], .2, .07, B || "#f4f4f8"), limb([0, .75, .45], [0, 1.1, .5], .2, .18, br), ...(B ? [] : [limb([0, 1.07, .5], [0, 1.11, .5], .2, .195, "#ffffff", .03)])], {k: .14, fine: 48});
    for (const s of [-1, 1]) { const p = a.part(a.bob, "wing" + s, [egg([0, -.06, -.22], [.09, .24, .52], B || Y, [-.12, 0, 0]), ...(B ? [] : [egg([s * .045, -.1, -.36], [.06, .1, .2], "#2f56b8", [-.12, 0, 0], .02)])], [s * .47, .7, .06]); p.s = s; (a.wings ||= []).push(p); }
    a.face([0, 1.32, .5], [egg([0, .06, 0], [.29, .28, .29], hd)], {fine: 32});
    a.see(.155, .11, .058, {turn: .6});
    const O = "#f5a623", up = put(a.head, ball(1, 20), mat(O, {r: .45}), 0, -.02, .4, [.15, .055, .22]); a.jaw = new T.Group(); a.jaw.position.set(0, -.06, .24); a.head.add(a.jaw); put(a.jaw, ball(1, 18), mat("#dd8a17", {r: .5}), 0, -.01, .14, [.125, .035, .18]); put(a.jaw, ball(1, 10), mat("#f08aa2"), 0, .012, .12, [.07, .02, .12]); a.jawMax = .55;
    a.legs = new T.Group(); a.bob.add(a.legs); for (const s of [-1, 1]) { put(a.legs, rod(.035, .035, .2, 8), mat(O), s * .18, .1, .05); put(a.legs, ball(1, 14), mat(O, {r: .6}), s * .19, .02, .15, [.13, .03, .18]); }
    a.mouth.position.set(0, -.05, .62); a.maxPitch = .6; a.hopH = .25;
    a.extra = (dt, t, c) => { for (const p of a.wings) { p.rotation.z = p.s * (a.happyT > 0 ? (.5 + Math.sin(t * 20) * .5) * c : .04); } a.dive = lerp(a.dive || 0, a.diveWant || 0, ease(dt, 5)); a.bob.rotation.x = a.dive * 1.5; a.legs.visible = !a.float; if (a.float) a.bob.position.y += Math.sin(t * 1.7) * .025 * c - a.dive * .2; };
  },
  rabbit(a) {
    const C = "#d8c1a4", W = "#fbf4ea", P = "#f4b8bd";
    a.body([egg([0, .55, -.3], [.52, .52, .62], C), egg([0, .52, .22], [.4, .46, .38], C), egg([0, .4, .42], [.27, .32, .24], W, null, .1), ...both((s) => [egg([s * .4, .34, -.35], [.22, .32, .4], C), limb([s * .42, .1, -.4], [s * .42, .09, .12], .11, .1, W, .06), limb([s * .2, .3, .42], [s * .2, .08, .56], .11, .1, W, .08)])], {k: .14, fine: 50, paint: (x, y, z, o) => speckle(o, x, y, z, .04)});
    a.face([0, 1.05, .42], [egg([0, .08, 0], [.38, .36, .37], C), ...both((s) => [egg([s * .09, -.08, .3], [.13, .1, .1], W, null, .04)]), egg([0, -.02, .28], [.13, .13, .12], C, null, .08)], {fine: 40, k: .1});
    a.ear([.15, .38, -.06], (s) => [egg([s * .05, .42, 0], [.115, .46, .075], C, [0, 0, -s * .1]), egg([s * .05, .4, .055], [.065, .36, .045], P, [0, 0, -s * .1], .03)], {flap: .14});
    a.see(.23, .12, .085, {turn: .65}); a.nose(0, [.05, .036, .035], "#ef8b98"); a.smile(.09, -.1, .045, .008, "#7a4a4a", .07);
    a.chin([0, -.13, .1], [egg([0, -.03, .16], [.11, .06, .13], W)], {inside: [.1, .05, .12], insideAt: [0, .025, .17], tongue: [.05, .02, .1], max: .45}); for (const s of [-1, 1]) put(a.head, ball(1, 8), mat("#ffffff", {r: .3}), s * .024, -.135, .37, [.024, .045, .014]);
    put(a.bob, ball(1, 16), mat("#ffffff", {r: .95}), 0, .5, -.92, [.19, .19, .16]); a.mouth.position.set(0, -.13, .52); a.hopH = .5;
    a.extra = (dt, t) => { a.head.position.z = Math.sin(t * 22) * .006 * (Math.sin(t * .9) > .2 ? 1 : 0); };
  },
  horse(a) {
    const C = "#a8683d", D = "#4a2c1e", W = "#fff7ea";
    a.body([egg([0, 1.85, -.2], [.55, .56, 1.0], C), egg([0, 1.9, .6], [.46, .54, .42], C), limb([0, 2.1, .72], [0, 2.95, 1.22], .4, .26, C, .22),
      ...both((s) => [limb([s * .3, 1.6, .68], [s * .3, .3, .72], .22, .12, C, .2), limb([s * .32, 1.6, -.88], [s * .32, .3, -.92], .26, .12, C, .2), limb([s * .3, .42, .72], [s * .3, .22, .74], .13, .15, W, .05), limb([s * .32, .42, -.92], [s * .32, .22, -.9], .13, .15, W, .05), limb([s * .3, .13, .77], [s * .3, .08, .79], .16, .175, D, .03), limb([s * .32, .13, -.88], [s * .32, .08, -.86], .16, .175, D, .03)])], {k: .2, fine: 72, paint: (x, y, z, o) => speckle(o, x, y, z, .03)});
    a.face([0, 3.12, 1.3], [egg([0, .1, .02], [.27, .3, .34], C), limb([0, .02, .2], [0, -.32, .74], .24, .17, C, .16), egg([0, -.36, .78], [.185, .15, .16], "#7c5240", null, .1)], {paint: (x, y, z, o, nx, ny, nz) => { if (Math.abs(x) < .075 - Math.abs(y - .05) * .06 && ny + nz > .5 && z < .68) mix3(o, W, step01(.08, .05, Math.abs(x))); }});
    a.ear([.13, .36, -.08], (s) => [egg([s * .02, .14, 0], [.075, .19, .06], C), egg([s * .02, .13, .045], [.04, .13, .03], "#d9a58a", null, .02)], {flap: .16});
    a.see(.235, .1, .085, {turn: .8}); a.nostrils(.085, -.31, .035, D); a.smile(.13, -.42, .06, .01, D);
    a.chin([0, -.4, .44], [limb([0, -.02, 0], [0, -.05, .32], .1, .11, "#7c5240")], {inside: [.12, .06, .2], insideAt: [0, .03, .22], tongue: [.07, .025, .16], max: .38}); for (const i of [-1, 0, 1]) put(a.head, ball(1, 8), mat("#fffaf0", {r: .3}), i * .05, -.455, .87, [.026, .03, .014]);
    const M = mat(D, {r: .9}); for (let i = 0; i < 13; i++) { const q = i / 12, y = lerp(2.25, 3.42, q), z = lerp(.28, 1.02, q); const m = put(a.bob, ball(1, 12), M, Math.sin(i * 2.1) * .05 + .06, y, z, [.12, .19, .2]); m.rotation.x = -.6; } for (let i = 0; i < 5; i++) put(a.head, ball(1, 10), M, (i - 2) * .035, .4 - i % 2 * .06 - .02, .14 + (i % 3) * .05, [.06, .15, .06]).rotation.x = .5;
    a.tail([0, 2.1, -1.12], [limb([0, 0, 0], [0, -.35, -.2], .13, .15, D), limb([0, -.35, -.2], [0, -1.2, -.24], .16, .07, D)], {sway: .28}); a.mouth.position.set(0, -.46, .98); a.hopH = .25; a.maxPitch = .5;
  },
  panda(a) {
    const W = "#fbf9f6", K = "#2c2933";
    a.body([egg([0, .8, 0], [.82, .84, .74], W), egg([0, 1.32, 0], [.68, .3, .56], K, null, .1), ...both((s) => [limb([s * .5, .36, .3], [s * .66, .22, .92], .32, .27, K, .12), egg([s * .68, .24, 1.1], [.24, .26, .13], K, null, .08), egg([s * .68, .22, 1.2], [.12, .11, .06], "#6d6478", null, .02)])], {k: .16, fine: 60});
    a.arms = [-1, 1].map((s) => { const p = a.part(a.bob, "arm" + s, [limb([0, 0, 0], [s * .12, -.42, .34], .25, .2, K), egg([s * .06, -.46, .5], [.18, .16, .17], K)], [s * .62, 1.28, .12]); p.s = s; return p; });
    a.face([0, 1.78, .1], [egg([0, .16, 0], [.72, .62, .58], W), egg([0, -.08, .42], [.32, .24, .24], W), ...both((s) => egg([s * .4, -.06, .18], [.26, .24, .28], W))], {k: .14, fine: 60, paint: (x, y, z, o) => { const X = Math.abs(x); const u = (X - .27) * .82 + (y - .15) * .57, v = -(X - .27) * .57 + (y - .15) * .82, d = Math.hypot(u / .125, v / .19); if (z > .2) mix3(o, K, step01(1.12, .92, d)); }});
    for (const s of [-1, 1]) { const e = put(a.head, ball(1, 20), mat(K, {r: .85}), s * .56, .68, -.04, [.23, .23, .12]); }
    a.see(.255, .17, .078, {turn: .35, high: 1.05}); a.nose(.02, [.1, .068, .06]); a.smile(.15, -.15, .06, .013, K, .12);
    a.chin([0, -.18, .2], [egg([0, -.03, .24], [.19, .09, .2], W)], {inside: [.19, .08, .2], insideAt: [0, .04, .24], tongue: [.1, .03, .16], max: .5}); a.mouth.position.set(0, -.2, .74); a.hopH = .14;
    a.extra = (dt, t, c) => { for (const p of a.arms) { p.rotation.x = -a.reach * .55 + Math.sin(t * 1.3 + p.s) * .04 * c; p.rotation.y = -p.s * a.reach * .55; } };
  },
  redpanda(a) {
    const R = "#c4552a", K = "#33222a", W = "#fff3e6";
    a.body([egg([0, .72, -.05], [.46, .56, .5], R), egg([0, .62, .26], [.32, .42, .28], K, null, .08), ...both((s) => [limb([s * .3, .3, .2], [s * .38, .12, .55], .19, .15, K, .1)])], {k: .14, fine: 48, paint: (x, y, z, o) => speckle(o, x, y, z, .05)});
    a.arms = [-1, 1].map((s) => { const p = a.part(a.bob, "arm" + s, [limb([0, 0, 0], [s * .06, -.3, .26], .14, .11, K), egg([s * .03, -.34, .36], [.11, .1, .1], K)], [s * .36, 1.02, .12]); p.s = s; return p; });
    a.face([0, 1.42, .1], [egg([0, .1, 0], [.5, .42, .42], R), ...both((s) => [egg([s * .32, -.06, .1], [.2, .19, .22], W, null, .08), egg([s * .085, -.1, .36], [.13, .1, .13], W, null, .05), egg([s * .17, .26, .33], [.07, .05, .06], W, null, .03)]), egg([0, -.02, .34], [.12, .12, .12], W, null, .06)], {k: .12, paint: (x, y, z, o) => { const X = Math.abs(x); mix3(o, "#8d3a1f", step01(.09, .03, Math.abs(X - .235 - (.02 - y) * .28)) * step01(.05, -.02, y) * step01(-.3, -.2, y) * step01(.05, .15, z)); }});
    a.ear([.38, .4, -.02], (s) => [egg([s * .05, .08, 0], [.19, .2, .09], W), egg([s * .05, .07, .065], [.11, .12, .05], "#5a2c28", null, .03)], {flap: .16});
    a.see(.175, .1, .074); a.nose(-.03, [.065, .045, .045]); a.smile(.1, -.13, .045, .01, K, .07);
    a.chin([0, -.17, .12], [egg([0, -.03, .2], [.14, .07, .16], W)], {inside: [.13, .06, .15], insideAt: [0, .03, .19], tongue: [.07, .025, .12], max: .5}); a.mouth.position.set(0, -.17, .58); a.hopH = .28;
    a.tail([.1, .35, -.42], [limb([0, 0, 0], [.45, -.05, -.25], .16, .22, R), limb([.45, -.05, -.25], [1.0, .2, -.1], .22, .2, R), egg([1.1, .28, -.06], [.16, .16, .16], K)], {sway: .2, axis: "y", o: {fine: 40, paint: (x, y, z, o) => { mix3(o, "#e9a26a", step01(-.1, .35, Math.sin(x * 21))); mix3(o, K, step01(1.0, 1.08, x)); }}});
    a.extra = (dt, t, c) => { for (const p of a.arms) { p.rotation.x = -a.reach * .55 + Math.sin(t * 1.6 + p.s) * .05 * c; p.rotation.y = -p.s * a.reach * .5; } };
  },
};
export const KINDS = Object.keys(BUILD);
export function newClay(o = {}) { return {geo: new Map(), skin: new T.MeshStandardMaterial({vertexColors: true, roughness: .82}), ...o}; }
export function endClay(c) { for (const g of c.geo.values()) g.dispose(); c.geo.clear(); c.skin.dispose(); c.grey && c.grey.dispose(); }
