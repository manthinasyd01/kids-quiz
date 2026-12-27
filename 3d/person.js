/* A character in 3D: head, face and ears made from the same choices as the 2D character maker, wearing a salon cape. */
import {T, mat, put, ball, rod, pill, ring, turned, flat, SHAPES, dotCanvas} from "./kit.js";
const INK = "#2b2340", UP = new T.Vector3(0, 1, 0);
const bump = (d2, w) => Math.exp(-d2 / w);

/* how far the head's surface is from its middle, in any direction */
export function headShape(type) {
  if (type === "robot") return (x, y, z) => .93 / Math.pow(x ** 6 + y ** 6 + z ** 6, 1 / 6);
  const wide = type === "alien" ? .07 : 0;
  return (x, y, z) => {
    let r = 1 / Math.sqrt((x / (1.03 + wide)) ** 2 + (y / .99) ** 2 + (z / .98) ** 2);
    if (y < 0) r *= 1 - .09 * y * y;
    const a = Math.abs(x) - .56, b = y + .34, c = z - .75; r += .045 * bump(a * a + b * b + c * c, .16);
    return r;
  };
}
/* face and hand colours: some characters are one colour on the face and another on the arms */
export const faceOf = (c) => ({flower: "#ffd84a", cupcake: "#fff0d2", mushroom: "#fff3df"}[c.t] || c.c);
export const handOf = (c) => ({flower: "#63bf6b", berry: "#63bf6b", cupcake: "#fff0d2", mushroom: "#fff3df"}[c.t] || c.c);
/* how wide the cape is at a height (0 above the collar) */
export const capeR = (y) => y > -.98 ? 0 : y > -1.12 ? .42 + (-.98 - y) * 1.2 : y > -1.75 ? .59 + .66 * Math.sin(Math.min(1, (-1.12 - y) / .63) * Math.PI / 2) : 1.25 + (-1.75 - y) * .3;
export const CAPE_Z = .84;

export class Person {
  constructor(ch, calm) {
    this.ch = ch; this.calm = calm; this.root = new T.Group(); this.head = new T.Group(); this.root.add(this.head);
    this.r = headShape(ch.t); this.t = Math.random() * 9; this.blinkAt = 2; this.moodT = 0; this.look = new T.Vector2(); this.lookNow = new T.Vector2(); this.bounce = 0; this.wantTilt = 0; this.tilt = 0; this.dance = 0;
    const skin = faceOf(ch); this.skin = mat(skin, {r: .62}); this.skin2 = mat("#" + new T.Color(skin).multiplyScalar(.78).getHexString(), {r: .62});
    this.pale = mat("#" + new T.Color(skin).lerp(new T.Color("#ffffff"), .5).getHexString(), {r: .62});
    this.makeHead(); this.makeFace(); this.makeBody();
  }
  at(x, y, z, off = 0) { const l = Math.hypot(x, y, z), k = this.r(x / l, y / l, z / l) + off; return new T.Vector3(x / l * k, y / l * k, z / l * k); }
  stick(obj, x, y, z, off = 0) { const p = this.at(x, y, z, off); obj.position.copy(p); obj.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), p.clone().normalize()); this.head.add(obj); return obj; }
  makeHead() {
    const g = new T.SphereGeometry(1, 72, 54), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = this.at(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals();
    // the sphere's seam gets the same normal on both sides
    const n = g.attributes.normal, W = 73; for (let j = 0; j <= 54; j++) { const a = j * W, b = a + 72, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
    this.skull = put(this.head, g, this.skin); this.skull.receiveShadow = true; this.faceParts = [this.skull];
    const t = this.ch.t, H = this.head, S = this.skin, D = this.skin2, L = this.pale, pink = mat("#ffb3c7", {r: .7});
    const two = (fn) => [-1, 1].forEach(fn);
    if (t === "kid") two((s) => { put(H, ball(.17), S, s * 1.0, -.12, -.02, [.6, 1, .8]); put(H, ball(.1), D, s * 1.06, -.12, .05, [.5, 1, .7]); });
    if (t === "bear" || t === "panda") two((s) => { const e = t === "panda" ? mat(INK) : S; put(H, ball(.3), e, s * .74, .82, -.05, [1, 1, .55]); put(H, ball(.18), t === "panda" ? mat("#4a4160") : pink, s * .74, .82, .09, [1, 1, .45]); });
    if (t === "koala") two((s) => { put(H, ball(.46), S, s * 1.02, .52, -.05, [1, .95, .45]); put(H, ball(.3), L, s * 1.03, .5, .1, [1, .95, .4]); });
    if (t === "cat" || t === "fox" || t === "unicorn") two((s) => { const k = t === "fox" ? 1.2 : t === "unicorn" ? .8 : 1; const e = put(H, new T.ConeGeometry(.3 * k, .66 * k, 20), S, s * .62, .98 + (k - 1) * .2, -.02, [1, 1, .5]); e.rotation.z = -s * .38; const i = put(H, new T.ConeGeometry(.18 * k, .44 * k, 20), t === "fox" ? L : pink, s * .625, .94 + (k - 1) * .2, .09, [1, 1, .4]); i.rotation.z = -s * .38; });
    if (t === "bunny") { this.ears = []; two((s) => { const e = new T.Group(); e.position.set(s * .42, .82, -.05); e.rotation.z = -s * .16; put(e, pill(.2, .85), S, 0, .6, 0, [1, 1, .55]); put(e, pill(.11, .7), pink, 0, .6, .09, [1, 1, .4]); H.add(e); e.s = s; this.ears.push(e); }); }
    if (t === "puppy") { this.ears = []; two((s) => { const e = new T.Group(); e.position.set(s * .88, .52, .02); e.rotation.z = s * .2; put(e, pill(.24, .5), D, s * .1, -.42, 0, [.6, 1, 1]); H.add(e); e.s = s; this.ears.push(e); }); }
    if (t === "alien") { this.ears = []; two((s) => { const e = new T.Group(); e.position.set(s * .3, .92, 0); e.rotation.z = -s * .3; put(e, rod(.035, .05, .55, 10), D, 0, .28, 0); put(e, ball(.13), mat("#ffc531", {r: .25, glow: "#8a5a00", gi: .6}), 0, .62, 0); H.add(e); e.s = s; this.ears.push(e); }); }
    if (t === "robot") { put(H, rod(.05, .05, .4), D, 0, 1.1, 0); put(H, ball(.13), mat("#ff6b8b", {r: .2, glow: "#a01030", gi: .5}), 0, 1.36, 0); two((s) => { put(H, rod(.2, .2, .16, 24), D, s * .97, -.05, 0).rotation.z = Math.PI / 2; }); }
    if (t === "dragon") { two((s) => { const e = put(H, new T.ConeGeometry(.13, .5, 16), "#fff4d1", s * .46, 1.05, -.12); e.rotation.z = -s * .3; e.rotation.x = -.25; put(H, ball(.2), D, s * 1.02, .1, -.2, [.5, 1.2, .9]).rotation.z = -s * .4; }); }
    if (t === "unicorn") { const h = new T.Group(); h.position.set(0, .9, .46); h.rotation.x = .42; put(h, new T.ConeGeometry(.15, .8, 24), mat("#ffd166", {r: .28, m: .25}), 0, .36, 0); for (let i = 0; i < 4; i++) put(h, ring(.125 - i * .027, .017), mat("#e8a71c", {r: .3, m: .3}), 0, .12 + i * .16, 0).rotation.set(Math.PI / 2, .18, 0); H.add(h); this.horn = h; }
    const own = mat(this.ch.c, {r: .6}), own2 = mat("#" + new T.Color(this.ch.c).multiplyScalar(.82).getHexString(), {r: .6});
    if (t === "flower") for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, o = put(H, ball(1, 20), i % 2 ? own : own2, Math.cos(a) * 1.38, Math.sin(a) * 1.38, -.3 - (i % 2) * .08, [.6, .4, .14]); o.rotation.z = a; }
    if (t === "cupcake") { put(H, ball(1, 28), own, 0, 1.02, -.05, [.62, .3, .6]); put(H, ball(1, 24), own2, 0, 1.26, -.05, [.42, .24, .4]); put(H, ball(.17, 20), mat("#ef3e4a", {r: .2}), 0, 1.54, -.05); put(H, rod(.018, .018, .24, 8), "#2b9e57", .05, 1.76, -.05).rotation.z = -.4; }
    if (t === "cloud") for (const [x, y, k] of [[-1.08, -.1, .5], [1.08, -.1, .5], [-.92, .62, .46], [.92, .62, .46], [0, 1.0, .5], [-1.35, -.45, .32], [1.35, -.45, .32]]) put(H, ball(k, 20), own, x, y, -.38);
    if (t === "star") put(H, flat(SHAPES.star(5, .58), .22, .16), own2, 0, .12, -.42, 1.62);
    if (t === "berry") { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, l = put(H, new T.ConeGeometry(.17, .6, 10), "#3fae5e", Math.sin(a) * .34, 1.04, Math.cos(a) * .34 - .05, [1, 1, .4]); l.rotation.set(Math.cos(a) * 1.25, 0, -Math.sin(a) * 1.25); } put(H, rod(.05, .07, .3, 10), "#2b9e57", 0, 1.16, -.05); for (const [x, y] of [[-.72, .12], [.72, .12], [-.42, -.72], [.42, -.72], [-.8, -.32], [.8, -.32], [0, -.82]]) { const e = this.onFace(x, y); put(H, ball(1, 10), "#ffe08a", e.x, e.y, e.z, [.03, .05, .02]).castShadow = false; } }
    if (t === "mushroom") { put(H, new T.SphereGeometry(1, 36, 18, 0, 6.2832, 0, 1.75), own, 0, .86, -.12, [1.08, .62, 1.08]); for (const [x, y, z, k] of [[0, .52, .72, .2], [-.6, .4, .55, .15], [.62, .42, .5, .17], [.2, .62, -.1, .16], [-.5, .5, -.4, .15]]) put(H, ball(1, 14), "#ffffff", x, .86 + y * .98, -.12 + z, [k, k * .7, k]).castShadow = false; }
    const muzzle = {bear: [.36, .25, .2], puppy: [.38, .27, .24], cat: [.3, .2, .13], bunny: [.27, .19, .12], koala: [.3, .2, .1], panda: [.32, .22, .14], fox: [.36, .26, .24], unicorn: [.42, .3, .26], dragon: [.42, .27, .26]}[t];
    if (muzzle) { const m = put(H, ball(1, 36), t === "unicorn" ? mat("#ffe3f0", {r: .65}) : L, 0, -.38, .86, muzzle); this.faceParts.push(m); }
    const nose = {bear: [INK, .12, .085], puppy: [INK, .13, .1], cat: ["#ff7aa2", .08, .055], bunny: ["#ff7aa2", .08, .06], fox: [INK, .11, .085], panda: [INK, .11, .075], koala: ["#3b3346", .16, .21]}[t];
    if (nose) { const p = this.onFace(0, -.24); this.nose = put(H, ball(1, 20), mat(nose[0], {r: .22}), 0, -.24, p.z + .02, [nose[1], nose[2], .07]); }
    else if (t === "kid") { const p = this.onFace(0, -.23); this.nose = put(H, ball(1, 20), S, 0, -.23, p.z + .015, [.085, .07, .07]); }
    if (t === "unicorn" || t === "dragon") two((s) => { const p = this.onFace(s * .14, -.29); put(H, ball(1, 12), mat(t === "unicorn" ? "#e7a9c6" : "#3f8f76"), s * .14, -.29, p.z, [.04, .03, .02]); });
  }
  onFace(x, y) { this.head.updateMatrixWorld(true); const inv = this.head.matrixWorld.clone().invert(), o = new T.Vector3(x, y, 4).applyMatrix4(this.head.matrixWorld), d = new T.Vector3(0, 0, -1).transformDirection(this.head.matrixWorld);
    const h = new T.Raycaster(o, d).intersectObjects(this.faceParts, false)[0]; return h ? h.point.applyMatrix4(inv) : new T.Vector3(x, y, .9); }
  line(pts, w, m) { const c = new T.CatmullRomCurve3(pts.map(([x, y]) => { const p = this.onFace(x, y); p.z += .012; return p; })), g = new T.Group();
    put(g, new T.TubeGeometry(c, 20, w, 8), m); for (const e of [0, 1]) put(g, ball(w, 10), m).position.copy(c.getPoint(e)); g.traverse((o) => { o.castShadow = false; }); return g; }
  makeFace() {
    const c = this.ch, H = this.head, ink = mat(INK, {r: .16}), white = new T.MeshBasicMaterial({color: "#ffffff"});
    const big = c.e === "sparkle" ? 1.18 : 1; this.eyes = [];
    if (c.t === "panda") [-1, 1].forEach((s) => { const p = this.onFace(s * .37, -.06), o = put(H, ball(1, 24), mat(INK, {r: .8}), p.x, p.y, p.z - .035, [.24, .28, .08]); o.rotation.set(0, s * .38, s * .35); o.castShadow = false; });
    [-1, 1].forEach((s) => {
      const p = this.onFace(s * .36, -.05), g = new T.Group(); g.position.set(p.x, p.y, p.z); g.rotation.y = s * .3; H.add(g);
      const open = new T.Group(); g.add(open);
      if (c.t === "panda") put(open, ball(1, 24), "#ffffff", 0, 0, .015, [.165 * big, .195 * big, .05]).castShadow = false;
      put(open, ball(1, 28), ink, 0, 0, .02, [.135 * big, .175 * big, .06]).castShadow = false;
      if (/^#[0-9a-f]{6}$/i.test(c.ec || "")) { put(open, ball(1, 24), mat(c.ec, {r: .25}), 0, -.012, .038, [.103 * big, .138 * big, .05]).castShadow = false; put(open, ball(1, 18), ink, 0, 0, .05, [.062 * big, .09 * big, .045]).castShadow = false; }
      const hl = new T.Group(); hl.position.z = .012; open.add(hl); put(hl, ball(1, 14), white, .045, .075, .075, [.047 * big, .052 * big, .012]).castShadow = false; put(hl, ball(1, 10), white, -.045, -.07, .07, [.022 * big, .024 * big, .01]).castShadow = false;
      if (c.e === "sparkle") put(hl, ball(1, 10), white, -.055, .05, .074, [.02, .022, .01]).castShadow = false;
      const shut = this.line([[s * .36 - .13, -.07], [s * .36, .02], [s * .36 + .13, -.07]], .026, ink); H.add(shut);
      const nap = this.line([[s * .36 - .13, -.03], [s * .36, -.1], [s * .36 + .13, -.03]], .026, ink); H.add(nap);
      if (c.a === "glasses") { const r = put(g, ring(.255, .026, 36), mat("#7b5cff", {r: .3}), 0, 0, .1); r.castShadow = false; }
      this.eyes.push({g, open, hl, shut, nap, s});
      const b = this.line([[s * .36 - .11, .24], [s * .36, .285], [s * .36 + .11, .25]], .022, mat("#" + new T.Color(c.t === "kid" && c.hc !== "rainbow" ? c.hc : INK).multiplyScalar(.75).getHexString(), {r: .6})); H.add(b); (this.brows = this.brows || []).push(b); b.visible = c.t === "kid" || c.t === "alien";
      if (c.t !== "robot") { const q = this.onFace(s * .6, -.3), k = put(H, new T.CircleGeometry(.17, 28), new T.MeshBasicMaterial({color: "#ff7d9f", transparent: true, opacity: .42, depthWrite: false}), q.x * 1.012, q.y, q.z * 1.012 + .01); k.lookAt(k.position.clone().multiplyScalar(3)); k.castShadow = false; (this.cheeks = this.cheeks || []).push(k); }
    });
    if (c.a === "glasses") put(H, rod(.022, .022, .24), mat("#7b5cff", {r: .3}), 0, -.03, this.onFace(0, -.03).z + .1).rotation.z = Math.PI / 2;
    const y0 = -.5, inkM = mat(INK, {r: .5}), tongue = mat("#ff7aa2", {r: .5});
    const M = this.mouths = {};
    M.smile = this.line([[-.15, y0 + .03], [0, y0 - .05], [.15, y0 + .03]], .024, inkM);
    M.cat = this.line([[-.17, y0], [-.085, y0 - .055], [0, y0 + .01], [.085, y0 - .055], [.17, y0]], .022, inkM);
    const p = this.onFace(0, y0 - .02), tilt = -.22;
    const grin = new T.Shape(); grin.moveTo(-.2, .07); grin.quadraticCurveTo(0, .02, .2, .07); grin.quadraticCurveTo(.17, -.17, 0, -.17); grin.quadraticCurveTo(-.17, -.17, -.2, .07);
    M.grin = new T.Group(); M.grin.position.set(0, y0 + .02, p.z + .012); M.grin.rotation.x = -tilt; put(M.grin, new T.ShapeGeometry(grin, 16), mat("#5a1f3d", {r: .7})); put(M.grin, ball(1, 18), tongue, 0, -.1, .004, [.1, .055, .012]); put(M.grin, ball(1, 18), "#ffffff", 0, .035, .006, [.14, .025, .01]);
    M.oh = new T.Group(); M.oh.position.set(0, y0 - .02, p.z + .004); M.oh.rotation.x = -tilt; put(M.oh, ball(1, 20), mat("#5a1f3d", {r: .7}), 0, 0, 0, [.085, .11, .025]);
    M.tongue = this.line([[-.15, y0 + .03], [0, y0 - .045], [.15, y0 + .03]], .024, inkM); put(M.tongue, ball(1, 18), tongue, .02, y0 - .1, p.z + .012, [.075, .085, .035]);
    for (const k in M) { M[k].visible = false; M[k].traverse((o) => { o.castShadow = false; }); H.add(M[k]); }
    this.rest = M[c.m] ? c.m : "smile"; this.setMood(this.rest);
  }
  makeBody() {
    const c = this.ch, B = this.body = new T.Group(); this.root.add(B);
    put(B, rod(.34, .42, .5, 28), this.skin2, 0, -1.02, 0);
    const pts = []; for (let i = 0; i <= 40; i++) { const y = -1.0 - i / 40 * 2.1; pts.push([Math.max(.3, capeR(y - .0001)), y]); } pts.reverse();
    const col = c.oc === "#ffffff" ? "#8fd3ff" : c.oc, lite = "#" + new T.Color(col).lerp(new T.Color("#ffffff"), .35).getHexString(), tex = dotCanvas(col, [[.25, .25, .1, lite], [.75, .75, .1, lite]]); tex.repeat.set(9, 4);
    const cape = put(B, turned(pts, 64), new T.MeshStandardMaterial({map: tex, roughness: .7, side: T.DoubleSide}), 0, 0, 0, [1, 1, CAPE_Z]); cape.receiveShadow = true; this.cape = cape;
    const col2 = put(B, ring(.5, .1, 40), "#ffffff", 0, -1.06, 0, [1, CAPE_Z, 1]); col2.rotation.x = Math.PI / 2;
    put(B, flat(SHAPES.heart(), .1, .05), "#ffffff", 0, -1.3, capeR(-1.3) * CAPE_Z + .04, .13).rotation.x = -.75;
  }
  setMood(m, secs = 0) { this.mood = m; this.moodT = secs; for (const k in this.mouths) this.mouths[k].visible = k === m; }
  happy(secs = 1.6) { this.setMood("grin", secs); this.joy = secs; }
  surprise(secs = 1.1) { this.setMood("oh", secs); this.wide = secs; }
  hop() { this.bounce = 1; }
  step(dt) {
    this.t += dt; const t = this.t, c = this.ch;
    if (this.moodT > 0 && (this.moodT -= dt) <= 0) this.setMood(this.rest);
    this.joy = Math.max(0, (this.joy || 0) - dt); this.wide = Math.max(0, (this.wide || 0) - dt); this.near = Math.max(0, (this.near || 0) - dt);
    this.lookNow.lerp(this.look, 1 - Math.exp(-dt * 7));
    this.blinkAt -= dt; const blink = this.blinkAt < .13 && this.blinkAt > 0; if (this.blinkAt <= 0) this.blinkAt = 1.8 + Math.random() * 3.2;
    for (const e of this.eyes) {
      const awake = this.near > 0 || this.wide > 0, happy = this.joy > 0 || (c.e === "happy" && !awake) || (c.e === "wink" && e.s > 0 && !awake), nap = !happy && blink;
      e.open.visible = !happy && !nap; e.shut.visible = happy; e.nap.visible = nap;
      const sq = c.e === "sleepy" && !awake ? .5 : 1; e.open.scale.set(1, sq * (this.wide > 0 ? 1.15 : 1), 1); e.hl.position.set(this.lookNow.x * .035, this.lookNow.y * .035, .012); e.open.position.set(this.lookNow.x * .03, this.lookNow.y * .025, 0);
    }
    if (this.brows) for (const b of this.brows) b.position.y += ((this.wide > 0 ? .07 : this.joy > 0 ? .03 : 0) - b.position.y) * Math.min(1, dt * 12);
    if (this.nose) { const k = 1 + .25 * Math.max(0, this.boop || 0); this.nose.userData.s = this.nose.userData.s || this.nose.scale.clone(); this.nose.scale.copy(this.nose.userData.s).multiplyScalar(k); this.boop = Math.max(0, (this.boop || 0) - dt * 3); }
    this.bounce = Math.max(0, this.bounce - dt * 1.6); this.dance = Math.max(0, this.dance - dt);
    this.tilt += (this.wantTilt - this.tilt) * Math.min(1, dt * 5);
    const still = this.calm ? 0 : 1, d = Math.min(1, this.dance) * still, hop = Math.sin(this.bounce * Math.PI * 3) * this.bounce * .12;
    this.head.position.y = still * Math.sin(t * 1.6) * .012 + Math.abs(hop) + d * Math.abs(Math.sin(t * 6)) * .06;
    this.head.rotation.set(-this.lookNow.y * .1 + still * Math.sin(t * .9) * .012, this.lookNow.x * .16, this.tilt + still * Math.sin(t * .7) * .015 + d * Math.sin(t * 6) * .13);
    this.body.scale.y = 1 + still * Math.sin(t * 1.6) * .006;
    if (this.ears) for (const e of this.ears) e.rotation.z = (c.t === "puppy" ? e.s * .2 : c.t === "bunny" ? -e.s * .16 : -e.s * .3) + still * Math.sin(t * 2 + e.s) * .04 + e.s * hop * 2 + d * Math.sin(t * 6) * .12;
  }
}
