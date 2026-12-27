/* Kids Quiz House sea: whoever is swimming. Any saved character or dress-up person, in swimwear, with legs and flippers or a mermaid tail.
   const s = new Swimmer(spec, {calm}); scene.add(s.root); s.tail(true); each frame: s.step(dt, {vx, vy, ...}). */
import {T, ball, flat} from "../3d/kit.js";
import {makePerson, newPiece, hairLike} from "../dressup/people.js";
import {clothTexture} from "../dressup/cloth.js";
import {Forge, fade, tintOf, clamp, wetAll, seaMat} from "./forge.js";

const TAU = Math.PI * 2, HEADGEAR = {crown: ["hat", "crown"], bow: ["hat", "bow"], flower: ["hat", "blooms"], flowercrown: ["hat", "blooms"], glasses: ["extra", "specs"], hearts: ["extra", "shades"]};
/* pattern names from the character maker, as the cloth patterns the 3D clothes know */
const pat = (p) => ({stripes: "stripes", lines: "stripes", spots: "dots", leopard: "dots", checks: "checks", hearts: "hearts", stars: "stars", flowers: "flowers", zigzag: "zigzag", waves: "zigzag", scales: "scales", rainbow: "rainbow"})[p] || "plain";
const SPOT = {flower: 1, cupcake: 1, cloud: 1, star: 1, berry: 1, mushroom: 1};
/* a character from the character maker, or a person from the dress-up game, ready to swim: always a sun top and shorts */
export function swimSpec(c, person) {
  const mk = c.o === "mine" && c.mk ? c.mk : null, hex = (x) => /^#[0-9a-f]{6}$/i.test(x || "");
  const main = person ? (Object.values(c.wear || {}).find((p) => p && p.c && ["dress", "costume", "top"].includes(p.k)) || {}).c || "#ff7ab8" : mk && hex(mk.c) ? mk.c : hex(c.oc) && c.oc !== "#ffffff" ? c.oc : "#1fa6e0", second = mk && hex(mk.bc) ? mk.bc : ["#ffc531", "#ffd43b"].includes(main) ? "#ff5c93" : "#ffc531";
  const wear = {top: {...newPiece("top", "tee"), c: main, c2: mk && hex(mk.pc) ? mk.pc : main === "#ffffff" ? "#7fd0ff" : "#ffffff", p: mk ? pat(mk.pat) : "stripes"}, bottom: {...newPiece("bottom", "shorts"), c: second, c2: mk && hex(mk.bpc) ? mk.bpc : "#ffffff", p: mk ? pat(mk.bpat) : "plain"}};
  if (person) { for (const k of ["eyes", "paint"]) if (c.wear && c.wear[k]) wear[k] = c.wear[k]; const h = c.wear && c.wear.hat; if (h && ["crown", "bow", "blooms", "ears"].includes(h.id)) wear.hat = h; }
  else if (HEADGEAR[c.a]) { const [k, id] = HEADGEAR[c.a]; wear[k === "extra" ? "eyes" : k] = newPiece(k, id); }
  return {t: c.t || "kid", c: hex(c.c) ? c.c : "#dea377", e: c.e, ec: c.ec, m: c.m, h: hairLike(c.h), hc: hex(c.hc) ? c.hc : c.hc === "rainbow" ? "#ff7ab8" : "#4d2c1a", hk: c.hk, age: person ? clamp(c.age || 7, 3, 99) : 7, wear};
}
/* a mermaid tail as plain colours. A character given a tail in the character maker keeps that one; anyone else can borrow one to match their clothes. */
export const ownTail = (c) => c.l === "tail";
export function tailOf(c, person) { const hex = (x) => /^#[0-9a-f]{6}$/i.test(x || ""), own = ownTail(c), top = swimSpec(c, person).wear.top.c, col = own && hex(c.tc) ? c.tc : ["#ffffff", "#2b3256", "#fff1b8"].includes(top) ? "#17c1b4" : top; return {c: col, c2: tintOf(col, .45), fin: tintOf(col, .3), p: own ? pat(c.tp || "scales") : "scales", shine: own && !!c.ts}; }

export class Tail {
  constructor(d, look) {
    const N = this.N = 26, M = 22, L = this.L = d.L * 1.28, top = .4 * d.Th, r0 = d.bodyR(.36) + d.tr * .12, pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) { const u = i / N; for (let j = 0; j <= M; j++) { const a = j / M * TAU, hip = Math.sin(Math.min(1, u * 2.6) * Math.PI) * .09, r = u < .02 ? r0 * 1.0 : r0 * ((1 - Math.pow(u, 1.25)) * .94 + .15 + hip); pos.push(Math.sin(a) * r, top - u * (L + top), Math.cos(a) * r * (.84 - .3 * u)); uv.push(j / M * 4, -u * 5.5); if (i < N && j < M) { const q = i * (M + 1) + j; idx.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); } } }
    const g = this.geo = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); this.base = Float32Array.from(pos); this.top = top;
    this.map = clothTexture({c: look.c, c2: look.c2, p: look.p}); this.mat = new T.MeshStandardMaterial({map: this.map, roughness: look.shine ? .16 : .38, metalness: look.shine ? .35 : .12, side: T.DoubleSide}); this.g = new T.Group(); const m = new T.Mesh(g, this.mat); m.frustumCulled = false; this.g.add(m);
    const f = new Forge(), s = d.L * .62, col = fade(look.fin, look.c, -1.05, .05), lobe = () => { const q = new T.Shape(); q.moveTo(0, .1); q.bezierCurveTo(.25, -.02, .75, -.05, 1.0, -.62); q.bezierCurveTo(1.02, -.78, .86, -.86, .72, -.76); q.bezierCurveTo(.5, -.62, .3, -.62, .06, -.46); q.quadraticCurveTo(0, -.42, 0, -.36); q.lineTo(0, .1); return q; };
    for (const e of [-1, 1]) { f.add(flat(lobe(), .05, .035), col, [0, 0, 0], [e * s, s, s], [0, 0, 0]); for (let i = 0; i < 4; i++) f.add(ball(1, 8), tintOf(look.fin, .4), [e * s * (.3 + i * .16), -s * (.2 + i * .13), s * .055], [s * .018, s * .13, s * .018], [0, 0, e * (.95 - i * .12)]); }
    f.add(ball(1, 14), look.c, [0, 0, 0], [r0 * .2, r0 * .34, r0 * .16]); this.fin = f.mesh({r: .4}); this.g.add(this.fin);
    const b = new Forge(); b.add(new T.TorusGeometry(r0 * 1.03, d.tr * .1, 8, 40), look.c2, [0, top, 0], [1, .84, 1], [Math.PI / 2, 0, 0]); this.g.add(b.mesh({r: .4})); this.ph = 0; this.am = .2; this.bend = 0;
  }
  /* the whole tail kicks like a dolphin; sit = curled in front for sitting on a rock */
  step(dt, power, sit) {
    this.ph += dt * (2.2 + power * 6.5); this.am += ((.11 + power * .3) * (sit ? .35 : 1) - this.am) * Math.min(1, dt * 6); this.bend += ((sit ? 1 : 0) - this.bend) * Math.min(1, dt * 6);
    const p = this.geo.attributes.position, a = p.array, B = this.base, n = this.N + 1, w = 23, seg = (this.L + this.top) / this.N; let y = this.top, z = 0, th = 0;
    for (let i = 0; i < n; i++) {
      const u = i / this.N, want = Math.sin(this.ph - u * 2.7) * this.am * u * 2.6 - this.bend * (u < .22 ? 0 : u < .55 ? 1.35 * (u - .22) / .33 : 1.35 - (u - .55) * 1.9); th = want; if (i) { y -= Math.cos(th) * seg; z -= Math.sin(th) * seg; }
      const c = Math.cos(th), s = Math.sin(th); for (let j = 0; j < w; j++) { const k = (i * w + j) * 3, bz = B[k + 2]; a[k] = B[k]; a[k + 1] = y - s * bz * 1; a[k + 2] = z + c * bz; }
    }
    p.needsUpdate = true; this.geo.computeVertexNormals(); this.fin.position.set(0, y, z); this.fin.rotation.x = th + Math.sin(this.ph - 3.4) * this.am * 1.5;
  }
  dispose() { this.map.dispose(); this.mat.dispose(); this.geo.dispose(); this.g.traverse((o) => o.geometry && o.geometry.dispose()); this.g.parent && this.g.parent.remove(this.g); }
}

const v = (x, y, z) => new T.Vector3(x, y, z), X = v(0, 0, 0), Y = v(0, 0, 0), Z = v(0, 0, 0), M = new T.Matrix4(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion();
const frame = (up, front, out) => { Y.copy(up).normalize(); Z.copy(front).addScaledVector(Y, -front.dot(Y)).normalize(); X.crossVectors(Y, Z); M.makeBasis(X, Y, Z); return out.setFromRotationMatrix(M); };
export class Swimmer {
  constructor(spec, {calm = false, tail = null, scale = 1.36} = {}) {
    this.calm = calm; this.spec = spec; this.p = makePerson(spec, {calm, shadow: false}); this.root = new T.Group(); this.root.scale.setScalar(scale); this.body = new T.Group(); this.root.add(this.body); this.body.add(this.p.group); this.k = 0; this.dir = 1; this.roll = 0; this.t = 0; this.ph = 0; this.flip = 0; this.q = new T.Quaternion(); this.c = {};
    const d = this.p.d, J = this.p.J; this.mid = d.L + d.Th * .45; this.p.group.position.y = -this.mid; this.look = tail; this.feet = [];
    // bare feet with flippers instead of socks
    const skin = this.p.bodyBits.find((o) => o.parent === J.kneeL).material; this.p.under.feet.forEach((o) => { if (o.parent === J.footL || o.parent === J.footR) { o.material = skin; o.visible = true; } else o.visible = false; });
    for (const s of ["L", "R"]) { const f = new Forge(), r = d.legR, c = spec.wear.bottom.c; f.add(ball(1, 16), c, [0, r * .1, r * .5], [r * 1.12, r * .6, r * 1.2]); f.add(ball(1, 18), fade(c, tintOf(c, .45), -.8, .9, 2), [0, -r * .12, r * 2.7], [r * 1.5, r * .2, r * 2.1]); for (const e of [-.55, 0, .55]) f.add(ball(1, 8), tintOf(c, .5), [e * r, r * .07, r * 2.7], [r * .1, r * .08, r * 1.6]); const m = f.mesh(); J["foot" + s].add(m); this.feet.push(m); }
    if (SPOT[spec.t]) this.topper(spec); wetAll(this.root); this.hasTail = false; this.setTail(!!tail);
  }
  /* the plant, cake and cloud characters get their own shape on top of the round head */
  topper({t, c}) {
    const f = new Forge(), W = "#ffffff"; if (t === "flower") for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; f.add(ball(1, 16), i % 2 ? c : tintOf(c, -.08), [Math.cos(a) * 1.12, Math.sin(a) * 1.12, -.18], [.42, .3, .14], [0, 0, a]); }
    if (t === "star") for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + i / 5 * TAU; f.add(new T.ConeGeometry(.42, .75, 20), c, [Math.cos(a) * 1.12, Math.sin(a) * 1.12, -.05], [1, 1, .6], [0, 0, a - Math.PI / 2]); }
    if (t === "cloud") for (const [x, y, r] of [[-.75, .45, .5], [.75, .45, .5], [0, .85, .6], [-.95, -.1, .42], [.95, -.1, .42]]) f.add(ball(r, 18), tintOf(c, .55), [x, y, -.25]);
    if (t === "cupcake") { for (const [y, r, h] of [[.55, 1.02, .34], [.88, .78, .3], [1.18, .5, .28]]) f.add(ball(1, 26), c, [0, y, -.05], [r, h, r]); f.add(ball(.18, 14), "#e8384f", [0, 1.5, 0]); for (let i = 0; i < 14; i++) f.add(ball(1, 6), ["#ffc531", W, "#1fa6e0"][i % 3], [Math.sin(i * 2.4) * .8, .75 + (i % 3) * .1, Math.cos(i * 2.4) * .72], [.09, .035, .035], [0, i, .4]); }
    if (t === "berry") { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; f.add(ball(1, 12), "#5cb85b", [Math.cos(a) * .4, .96, Math.sin(a) * .4], [.4, .08, .16], [0, -a, -.35]); } f.add(ball(1, 10), "#4d9a4c", [0, 1.12, 0], [.07, .22, .07]); for (let i = 0; i < 26; i++) { const y = .75 - i / 26 * 1.5, a = i * 2.4, r = Math.sqrt(1 - y * y), z = Math.cos(a) * r; if (z > .55) continue; f.add(ball(1, 6), "#fff3b0", [Math.sin(a) * r * 1.03, y, z], [.035, .055, .035]); } }
    if (t === "mushroom") { f.add(ball(1, 34), (x, y, z, q) => q.set(y < -.05 ? "#fff1da" : c), [0, .5, -.05], [1.42, .82, 1.32]); for (let i = 0; i < 9; i++) { const a = i * 2.4 + .5, r = .35 + (i % 3) * .32; f.add(ball(1, 12), W, [Math.sin(a) * r * 1.2, .5 + Math.sqrt(1 - r * r * .85) * .82, Math.cos(a) * r * 1.1], [.17, .05, .17], [Math.cos(a) * r, 0, -Math.sin(a) * r]); } }
    this.p.J.head.add(f.mesh({r: .6}));
  }
  setTail(on) {
    const J = this.p.J; this.hasTail = on; for (const j of ["legL", "legR"]) J[j].visible = !on; J.skirt.visible = !on; if (on && !this.tailM) { this.tailM = new Tail(this.p.d, this.look || {c: "#17c1b4", c2: "#8ff0e4", fin: "#8ff0e4", p: "scales"}); wetAll(this.tailM.g); J.hips.add(this.tailM.g); } if (this.tailM) this.tailM.g.visible = on;
    for (const o of this.p.worn.bottom ? this.p.worn.bottom.groups : []) if (o.parent === J.chest) o.visible = !on;
  }
  wave() { this.waving = 1.9; this.p.face.happy(2.1); }
  happy(s = 1.6) { this.p.face.happy(s); }
  spin() { if (!this.calm) this.flip = 1; this.p.face.happy(1.4); }
  /* o: vx, vy speeds; sit true when resting; air when out of the water; hold when carrying a toy; look [x, y] */
  step(dt, o) {
    const p = this.p, J = p.J, c = this.c, calm = this.calm, sp = Math.hypot(o.vx, o.vy), go = o.sit ? 0 : clamp(sp / 3.2, 0, 1); this.t += dt; const t = this.t; this.k += (go - this.k) * (1 - Math.exp(-dt * 5)); this.ph += dt * (3 + go * 8); if (Math.abs(o.vx) > .35) this.dir = o.vx > 0 ? 1 : -1; this.d2 = (this.d2 ?? this.dir) + (this.dir - (this.d2 ?? this.dir)) * (1 - Math.exp(-dt * 7)); const k = this.k, D = this.d2;
    p.base = "idle"; p.now = null; p.update(dt);
    // upright and facing us when resting; stretched out along the way they are going when swimming, still turned to us
    const m = Math.max(.001, sp), ux = o.vx / m, uy = o.vy / m, up = v(ux * k * 1.15 + D * .0, 1 - k + uy * k * 1.15, 0), fr = v(D * (.55 - k * .2), -k * .62, .85); if (up.lengthSq() < .02) up.set(D, .2, 0); frame(up, fr, q1); this.q.slerp(q1, 1 - Math.exp(-dt * 8)); this.body.quaternion.copy(this.q);
    if (this.flip > 0) { this.flip = Math.max(0, this.flip - dt / .95); const e = 1 - this.flip; q2.setFromAxisAngle(v(0, 1, 0), e * e * (3 - 2 * e) * TAU); this.body.quaternion.multiply(q2); }
    this.body.position.y = calm || k > .5 || o.sit ? 0 : Math.sin(t * 1.7) * .05;
    // the face looks up and out of the page, wherever the body points
    const hq = q3.copy(this.body.quaternion).invert(), hw = frame(v(ux * k * .38, 1, 0), v(D * (.42 + k * .25), o.look ? clamp(o.look, -.35, .35) : 0, .9), q2); hq.multiply(hw); J.head.quaternion.identity().slerp(hq, .5 + .28 * k); J.chest.rotation.set(0, 0, 0);
    // arms: gentle sculling, then long pulls
    const s = Math.sin(this.ph), a = this.ph * .5, E = 1 - Math.exp(-dt * 12), P = {}; const pull = (q) => { const f = ((q / TAU) % 1 + 1) % 1; return f < .45 ? f / .45 : 1 - (f - .45) / .55; };
    if (this.hasTail) { P.aLz = .55 + (1 - k) * .5 + Math.sin(t * 2) * .2 * (1 - k); P.aRz = k > .35 ? 2.75 : P.aLz; P.aLx = -.1; P.aRx = k > .35 ? -.25 : -.1; P.eL = -.35; P.eR = k > .35 ? -.1 : -.35; }
    else { const u = pull(a); P.aLz = P.aRz = (1 - k) * (1.0 + Math.sin(t * 2.1) * .22) + k * (.35 + u * 2.35); P.aLx = P.aRx = -.18 - k * .2; P.eL = P.eR = -.35 - k * .5 * (1 - u); }
    if (o.air) { P.aLz = P.aRz = 2.5; P.eL = P.eR = -.1; } if (o.sit) { P.aLz = P.aRz = .5; P.aLx = P.aRx = .25; P.eL = P.eR = -.15; }
    if (o.hold) { P.aRx = -1.15; P.aRz = .3; P.eR = -.75; P.aLx = k > .3 ? P.aLx : -1.15; if (k <= .3) { P.aLz = .3; P.eL = -.75; } }
    if (this.waving > 0) { this.waving -= dt; P.aRz = 2.45; P.aRx = 0; P.eR = -.2; P.ew = Math.sin(t * 12) * .45; } P.ew = P.ew || 0;
    for (const n in P) c[n] = c[n] === undefined ? P[n] : c[n] + (P[n] - c[n]) * E;
    J.armL.rotation.set(c.aLx, 0, -c.aLz); J.armR.rotation.set(c.aRx, 0, c.aRz); J.elbowL.rotation.set(c.eL, 0, 0); J.elbowR.rotation.set(c.eR, 0, c.ew);
    const A = .2 + k * .3, sit = o.sit ? 1 : 0, f = (n, w) => { c[n] = c[n] === undefined ? w : c[n] + (w - c[n]) * E; return c[n]; };
    J.legL.rotation.set(f("lL", sit ? -1.42 : s * A - .08), 0, -.07); J.legR.rotation.set(f("lR", sit ? -1.42 : -s * A - .08), 0, .07); J.kneeL.rotation.x = f("kL", sit ? 1.1 + Math.sin(t * 2) * .25 : .16 + Math.max(0, -Math.cos(this.ph)) * A * 1.1); J.kneeR.rotation.x = f("kR", sit ? 1.1 - Math.sin(t * 2) * .25 : .16 + Math.max(0, Math.cos(this.ph)) * A * 1.1);
    J.footL.rotation.x = f("fL", sit ? 0 : .5 + k * .75 + s * .3); J.footR.rotation.x = f("fR", sit ? 0 : .5 + k * .75 - s * .3);
    if (this.hasTail) this.tailM.step(calm ? dt * .6 : dt, k, o.sit);
    for (const fn of p.hairSwing) fn(calm ? 0 : t, calm ? 0 : .25 + k * .5);
  }
  /* where the hands are, for holding a toy */
  hand(out) { return this.p.J.handR.getWorldPosition(out); }
  headAt(out) { return this.p.J.head.getWorldPosition(out); }
  get R() { return this.p.d.H * .5; }
  dispose() { if (this.tailM) this.tailM.dispose(); this.p.dispose(); this.root.parent && this.root.parent.remove(this.root); }
}
