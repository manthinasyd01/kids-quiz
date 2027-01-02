/* Kids Quiz House: eating, in 3D. One meal for every place.
     import {dine} from "../eat/eat.js";
     dine(figure, model, {scene, food, calm, bites, onPick, onBite, onDone})
   figure: a person from dressup/people.js. model: a food from foodModel() (or any model of a food) already standing in front of them.
   They pick up what suits the food (how.js), take a bite off the plate, bring it to their mouth, open up, chew, and there is less on the plate.
   It runs by itself inside figure.update(dt) and gives the figure back when it is done. meal.stop() ends it early. */
import {T, mat, put, ball, rod, pill, soft, ring} from "../3d/kit.js";
import "./how.js";
import {Food, spoonful} from "./food3.js";
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), ease = (t) => t * t * (3 - 2 * t), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, UP = V(0, 1, 0);
export const how = (f) => globalThis.KQEat.how(f);

/* ---------- things to eat with. The end that touches the food is at 0, the handle runs along +z, one unit long */
const STEEL = "#d3dcea", STEEL2 = "#b4c0d4", GRIP = "#17a99c";
const TOOLS = {
  fork(g) { put(g, soft(.085, .06, .5, .028), mat(GRIP, {r: .35}), 0, .0, .77); put(g, soft(.05, .035, .26, .015), mat(STEEL, {r: .25}), 0, 0, .42); put(g, soft(.2, .035, .12, .017), mat(STEEL, {r: .25}), 0, 0, .25); for (const x of [-.078, 0, .078]) { const o = put(g, pill(.019, .2, 8), mat(STEEL, {r: .25}), x, .008, .1); o.rotation.x = Math.PI / 2 + .1; } },
  spoon(g) { put(g, soft(.085, .06, .5, .028), mat(GRIP, {r: .35}), 0, .02, .79); put(g, soft(.05, .035, .3, .015), mat(STEEL, {r: .25}), 0, .01, .45).rotation.x = -.05; put(g, ball(1, 22), mat(STEEL, {r: .25}), 0, -.01, .15, [.15, .055, .19]); put(g, ball(1, 20), mat(STEEL2, {r: .3}), 0, .022, .15, [.118, .03, .155]); },
  knife(g) { put(g, soft(.085, .06, .48, .028), mat(GRIP, {r: .35}), 0, .01, .76); put(g, soft(.024, .115, .5, .011), mat(STEEL, {r: .22}), 0, .012, .28); put(g, ball(1, 12), mat(STEEL, {r: .22}), 0, .012, .04, [.012, .057, .06]); },
  hand() {},
  sticks(g) { for (const s of [-1, 1]) { const o = put(g, rod(.026, .017, 1.12, 10), mat("#c2503f", {r: .4}), s * .045, .0, .53); o.rotation.x = Math.PI / 2; o.rotation.z = -s * .03; const c = put(g, rod(.0285, .0275, .12, 10), mat("#ffc531", {r: .4}), s * .057, 0, .95); c.rotation.copy(o.rotation); } },
};
function tool(name) { const g = new T.Group(); TOOLS[name](g); g.children.forEach((o) => { o.castShadow = false; }); return g; }

/* ---------- a mouth that opens and chews, made once for each face */
function mouth(face) {
  if (face.eatKit) return face.eatKit; const oh = face.mouths.oh, k = face.eatKit = {}, y = oh.position.y, dark = mat("#5a1f3d", {r: .7}), ink = mat("#2b2340", {r: .5}), tongue = mat("#ff7aa2", {r: .5});
  const b = k.bite = new T.Group(); b.position.copy(oh.position); b.position.y = y - .015; b.rotation.copy(oh.rotation); put(b, ball(1, 26), dark, 0, 0, 0, [.17, .175, .04]); put(b, ball(1, 18), tongue, 0, -.085, .016, [.115, .07, .03]); put(b, soft(.17, .05, .02, .009), "#ffffff", 0, .118, .03); k.open = 0;
  const c = k.chew = new T.Group(); c.position.copy(oh.position); c.position.y = y + .01; c.rotation.copy(oh.rotation); const l = put(c, new T.TubeGeometry(new T.CatmullRomCurve3([V(-.1, .012, -.004), V(-.04, -.012, .012), V(.04, -.012, .012), V(.1, .012, -.004)]), 16, .023, 8), ink); for (const s of [-1, 1]) put(c, ball(.023, 8), ink, s * .1, .012, -.004); l.castShadow = false;
  for (const g of [b, c]) { g.traverse((o) => { o.castShadow = false; }); g.visible = false; face.head.add(g); } face.mouths.bite = b; face.mouths.chew = c;
  k.puff = [-1, 1].map((s) => { const p = face.onFace ? face.onFace(s * .5, -.43) : V(s * .5, -.43, .7), o = put(face.head, ball(1, 20), face.skin, p.x * .93, p.y, p.z * .93, [.2, .17, .12]); o.castShadow = false; o.visible = false; o.home = o.position.clone(); return o; });
  return k;
}

const Q1 = new T.Quaternion(), Q2 = new T.Quaternion(), Q3 = new T.Quaternion(), M4 = new T.Matrix4();
/* a direction for the handle and an up make a frame: x across, y up, z along the handle */
function frame(h, up, q) { const z = h.clone().normalize(), y = up.clone().addScaledVector(z, -up.dot(z)); if (y.lengthSq() < 1e-6) y.set(0, 0, 1).addScaledVector(z, -z.z); y.normalize(); const x = y.clone().cross(z); return q.setFromRotationMatrix(M4.makeBasis(x, y, z)); }

/* where somebody standing holds their plate, in the room */
export const carrySpot = (f, side = 0) => f.J.chest.localToWorld(V(side, f.d.Th * .5, f.d.tr + f.d.hr));
export class Meal {
  constructor(f, model, o = {}) {
    this.f = f; this.model = model; this.o = o; this.scene = o.scene || model.parent; this.calm = !!(o.calm ?? f.calm); this.how = o.how || how(o.food || (model.userData && model.userData.food) || "fork"); this.pace = (o.pace || 1) * 1.12; this.w = 0; this.w2 = 0; this.q = []; this.chewT = 0; this.openTo = 0; this.lean = this.leanTo = 0; this.nod = this.nodTo = 0; this.lookY = 0; this.time = 0; this.n = 0; this.miss = 0; this.kit = mouth(f.face); this.over = false;
    f.group.updateWorldMatrix(true, true); model.updateWorldMatrix(true, true); this.s = f.J.hips.getWorldScale(V()).x; this.h = f.d.hr * this.s; this.ms = model.getWorldScale(V()).x; this.axes();
    if (o.carry) this.carrying(0); model.updateWorldMatrix(true, false); const near = model.worldToLocal(f.J.head.getWorldPosition(V())).setY(0); if (near.lengthSq() < 1e-4) near.set(0, 0, -1); near.normalize(); this.near = near; this.food = new Food(model, this.how, near);
    /* the plate hand and the cutlery hand: people eat with their right, and with a knife the fork goes left */
    this.A = this.how.tool === "knife" ? "R" : "L"; if (o.left) this.A = this.A === "L" ? "R" : "L"; this.B = this.A === "L" ? "R" : "L"; this.hid = []; for (const s of [this.A, ...(this.two() ? [this.B] : [])]) this.empty(s);
    if (!o.carry && o.pull !== false) this.closer();
    this.write(); /* o.on: the step to follow when it isn't update(dt), for people with moves of their own after it. o.manual: the place calls meal.step(dt) itself */
    const me = this, on = this.on = o.on || "update", base = f[on]; if (!o.manual) { this.had = Object.prototype.hasOwnProperty.call(f, on) ? base : null; f[on] = this.up = function (...a) { base.apply(f, a); me.step(Math.min(a.at(-1) || 0, .06)); }; } f.meal = this;
  }
  two() { return this.how.tool === "knife" || this.how.tool === "hands" || this.how.mode === "drink" && this.big; }
  /* what they were holding waits while they eat */
  empty(s) { this.f.J["hand" + s].children.forEach((c) => { if (c.userData.slot === "hand" && c.visible) { c.visible = false; this.hid.push(c); } }); }
  /* somebody small pulls the plate a little closer first */
  closer() { const d = this.f.d, m = this.model, p = m.getWorldPosition(V()), c = this.f.J.chest.getWorldPosition(V()), far = p.clone().sub(c).setY(0), D = far.length(), want = Math.max((d.tr + (d.armA + d.armB) * .55) * this.s, d.tr * this.s + this.food.all.size.x * .5 * this.ms); if (D <= want + .01) return; const w = far.multiplyScalar(-(D - want) / D), a = m.position.clone(), b = m.parent.worldToLocal(p.clone().add(w)); this.pull = (e) => { m.position.lerpVectors(a, b, e); }; this.pullT = 0; }
  axes() { const q = this.f.J.hips.getWorldQuaternion(Q1); this.fwd = V(0, 0, 1).applyQuaternion(q).setY(0).normalize(); this.right = V(1, 0, 0).applyQuaternion(q).setY(0).normalize(); }
  sideOf(s) { return this.right.clone().multiplyScalar(s === "L" ? -1 : 1); }
  mouthAt(out = 0) { const b = this.kit.bite, p = b.getWorldPosition(V()); return p.addScaledVector(this.face(), out * this.h); }
  face() { return V(0, 0, 1).applyQuaternion(this.f.face.head.getWorldQuaternion(Q2)); }
  local(v) { return this.model.localToWorld(v.clone()); }
  dir(v) { return v.clone().applyQuaternion(this.model.getWorldQuaternion(Q2)); }

  /* ---------- the plan, a list of short steps one after the other */
  add(d, run, end) { this.q.push({d: d / this.pace, t: 0, run, end}); return this; }
  write() {
    const H = this.how, m = H.mode; if (!this.food.eat.length) { this.N = 0; return this.add(.5, () => { this.lookY = -.5; }); } if (m === "drink") return this.writeDrink(); if (m === "lick") return this.writeLick(); if (m === "hold") return this.writeHold();
    this.main = tool(H.tool === "knife" ? "fork" : H.tool); this.len = this.h * (H.tool === "hand" ? .3 : 1.22); this.main.scale.setScalar(this.len); this.scene.add(this.main); if (H.tool === "knife") { this.second = tool("knife"); this.second.scale.setScalar(this.len); this.scene.add(this.second); }
    this.N = this.o.bites || 4; if (this.o.at); else if (m === "level") { this.food.levels(this.N); if (H.twirl) this.food.noodle = this.food.mats[0]; } else this.food.plan(this.N);
    if (H.taste) { const L = this.food.eat.filter((p) => p.mid.y > .98); L.forEach((p) => this.food.gone(p)); this.food.flush(L); } const laid = this.laid(this.A), laid2 = this.second && this.laid(this.B); this.pose = laid; this.pose2 = laid2; let p1;
    if (!this.o.carry) this.add(.4, (e) => { this.w = e; if (laid2) this.w2 = e; this.leanTo = this.reachLean(laid(), .36); this.nodTo = .3; this.lookY = -.8; }); else this.add(.35, (e) => { this.w = e; if (laid2) this.w2 = e; this.lookY = -.6 * e; });
    for (let i = 0; i < Math.min(this.N, this.o.only || 99); i++) {
      let from, from2, pick, piece, info; const last = i === this.N - 1, twirl = !!H.twirl;
      this.add(i ? .4 : .42, (e, u) => { if (!from) { from = this.now(); from2 = this.second && this.now(1); info = this.o.at ? {at: this.o.at(i), piece: this.o.piece(i)} : m === "level" ? {at: this.food.surface(), piece: spoonful(this.food, twirl, H.tool === "hand")} : H.taste ? {at: this.food.surface ? V(this.food.box.mid.x, this.food.box.hi.y, this.food.box.mid.z) : V(), piece: this.food.levels(1) && spoonful(this.food)} : this.food.next(); pick = this.atPlate(info.at, this.A, .16); this.lean1 = this.reachLean(pick(), .42); } this.go(from, pick, e, .25); if (this.second) this.go2(from2, this.atPlate(info.at, this.B, .1, 1), e); this.leanTo = this.lean1; this.nodTo = .34; this.lookY = -.9; this.openTo = 0; });
      const saw = this.second && (info || true); this.add(saw ? .5 : twirl ? .42 : .22, (e, u) => { const d = this.atPlate(info.at, this.A, .16 * (1 - Math.min(1, u * 3)) - .02); this.pose = d; if (saw) { const k = this.atPlate(info.at, this.B, .02, 1), x = this.sawing(u); this.pose2 = () => { const q = k(); q.p.addScaledVector(q.h, x * this.h * .16); return q; }; } if (twirl) this.roll = u * Math.PI * 3 * (this.calm ? .4 : 1); }, () => {
        this.roll = 0; piece = info.piece; if (this.o.at); else if (m === "level") this.food.lower(1 - (i + 1) / this.N); else if (!H.taste) this.food.take(); this.hold(piece, m === "level" || !!this.o.at); this.o.onPick && this.o.onPick(i, this.local(info.at)); });
      let a, b2; this.add(.6, (e, u) => { if (!a) a = this.now(); this.go(a, this.atMouth(.16), e, .22); if (this.second) this.go2(b2 = b2 || this.now(1), this.aside(), e); this.leanTo = mix(this.lean1, .1, e); this.nodTo = mix(.34, .02, e); this.lookY = -.6; this.openTo = u > .4 ? 1 : 0; });
      this.add(.17, (e) => { this.pose = this.atMouth(mix(.16, -.1, e)); this.openTo = 1; this.lookY = -.3; }, () => { this.drop(piece); this.bite(i, last); });
      this.add(.24, (e) => { this.pose = this.atMouth(mix(-.1, .5, e)); this.openTo = 0; });
    }
    this.finish(laid, laid2);
  }
  sawing(u) { return this.calm ? u * .4 : Math.sin(u * Math.PI * 6) * .5; }
  /* put things down, sit back */
  finish(laid, laid2) { let a, b; this.add(.42, (e) => { if (!a) { a = this.now(); b = this.second && this.now(1); } if (laid && !this.o.carry) { this.go(a, laid, e, .12); if (laid2) this.go2(b, laid2, e); this.leanTo = this.reachLean(laid(), .36) * (1 - e * .3); this.nodTo = .15; this.lookY = -.4; } }); this.add(.35, (e) => { this.w = 1 - e; this.w2 = Math.min(this.w2, 1 - e); this.leanTo = this.nodTo = 0; this.lookY = 0; }); }

  /* ---------- poses: {p: where the food end is, h: which way the handle goes, up} */
  now(two) { const f = two ? this.pose2 : this.pose, v = f(); return {p: v.p.clone(), h: v.h.clone(), up: v.up.clone(), rel: v.rel}; }
  go(from, to, e, arc = 0) { const lift = arc * this.h; this.pose = () => { const b = to(), p = from.p.clone().lerp(b.p, e); p.y += Math.sin(e * Math.PI) * lift; return {p, h: from.h.clone().lerp(b.h, e).normalize(), up: from.up.clone().lerp(b.up, e).normalize()}; }; }
  go2(from, to, e) { if (!from) { this.pose2 = to; return; } this.pose2 = () => { const b = to(); return {p: from.p.clone().lerp(b.p, e), h: from.h.clone().lerp(b.h, e).normalize(), up: from.up.clone().lerp(b.up, e).normalize()}; }; }
  atPlate(at, s, above, knife) { return () => { const p = this.local(at); p.y += above * this.h; const h = this.fwd.clone().multiplyScalar(-.74).addScaledVector(this.sideOf(s), knife ? .95 : this.second ? .72 : .82).addScaledVector(UP, this.how.tool === "sticks" ? .92 : this.how.mode === "level" ? .8 : .62).normalize(); if (knife) p.addScaledVector(this.sideOf(s), .1 * this.h); return {p, h, up: UP.clone()}; }; }
  atMouth(out) { return () => { const f = this.face(), h = f.clone().multiplyScalar(.8).addScaledVector(this.sideOf(this.A), .42).addScaledVector(UP, this.how.tool === "spoon" ? -.36 : -.5).normalize(), p = this.mouthAt(0); p.addScaledVector(h, out * this.h); return {p, h, up: UP.clone()}; }; }
  /* the knife waits at the edge of the plate while the fork goes up */
  aside() { const s = this.sideOf(this.B), at = this.dirIn(s).multiplyScalar(.95).addScaledVector(this.near, .2).setY(.2); return () => ({p: this.local(at), h: this.fwd.clone().multiplyScalar(-.8).addScaledVector(s, .45).addScaledVector(UP, .3).normalize(), up: UP.clone()}); }
  /* beside the plate, before and after */
  laid(s) { const side = this.sideOf(s), r = Math.max(1.0, this.food.all.size.x * .52) * this.ms, near = V();
    /* close enough to be picked up without bowing down into the food */
    if (!this.o.carry) { const f = this.f, J = f.J, sh = J.chest.localToWorld(J["arm" + s].position.clone()), up = Math.max(0, sh.y - J.chest.getWorldPosition(V()).y), reach = (f.d.armA + f.d.armB) * this.s * .97 + f.d.armR * this.s * .6; sh.addScaledVector(this.fwd, up * .28).y -= up * .04; const d = this.local(V(0, .06, 0)).addScaledVector(side, r + .12 * this.h).addScaledVector(this.fwd, -.4 * this.len).sub(sh), flat = Math.hypot(d.x, d.z), can = Math.sqrt(Math.max(.01, reach * reach - d.y * d.y)); if (flat > can) near.set(-d.x, 0, -d.z).multiplyScalar(Math.min(.75, (flat - can) / flat)); }
    return () => { if (this.o.carry) { const p = this.mouthAt(.6); p.y -= .5 * this.h; return {p, h: this.fwd.clone().multiplyScalar(.2).addScaledVector(side, .8).addScaledVector(UP, -.6).normalize(), up: UP.clone()}; } const p = this.local(V(0, .06, 0)).addScaledVector(side, r + .12 * this.h).addScaledVector(this.fwd, .4 * this.len).add(near); return {p, h: this.fwd.clone().multiplyScalar(-1).addScaledVector(side, .12).normalize(), up: UP.clone()}; }; }

  /* ---------- eaten from the hand */
  writeHold() {
    const F = this.food, H = this.how; let S = F.clusters().slice(); const near = (s) => -s.hi.y * .8 - F.far(s.mid) * .5; const big = S.filter((s) => s.wide >= .5), small = S.filter((s) => s.wide < .5); const trips = [], max = this.o.bites || 4, bits = S.filter((s) => s.wide >= .2 && s.wide < .5).length; if (bits > 3 && bits > big.length) small.push(...big.splice(0));
    if (H.slice) { S[0].slice = 1; const n = Math.min(3, max); for (let i = 0; i < n; i++) trips.push({l: [S[0]], n: i < n - 1 ? 1 : 2, wedge: [i, n]}); }
    else if (big.length) { big.sort((a, b) => near(a) - near(b)); const m = Math.min(big.length, Math.max(3, max)), g = big.length <= m ? big.map((s) => [s]) : Array.from({length: m}, (_, k) => big.filter((_, i) => i % m === k)); let spare = Math.max(0, max + (max > 3 && m > 2 ? 1 : 0) - m); g.forEach((l) => { const x = m === 1 ? spare : Math.min(1, spare); spare -= x; trips.push({l, n: 1 + x}); }); trips.at(-1).tidy = small; }
    else { small.sort((a, b) => near(a) - near(b)); const n = Math.min(max, small.length), g = Array.from({length: n}, () => []); small.forEach((s, i) => g[Math.floor(i * n / small.length)].push(s)); g.forEach((l) => trips.push({l, n: 1})); trips.at(-1).tidy = []; }
    if (this.o.only) { trips.length = Math.min(trips.length, this.o.only); trips.forEach((t) => { t.n = 1; }); trips.part = 1; } this.N = trips.reduce((a, t) => a + t.n, 0); let k = 0; const both = H.tool === "hands"; this.roll = 0;
    trips.forEach((t, ti) => {
      let a, c, ready = 0; const start = () => { if (ready) return; ready = 1; c = this.carry(t); };
      this.add(ti ? .42 : .5, (e) => { if (!ready) { start(); a = this.w > .5 ? this.now() : null; } const at = this.heldAt(c); if (a) { this.go(a, at, e, .1); this.gripK = e; } else { this.pose = at; this.w = e; if (both) this.w2 = e; } this.leanTo = this.reachLean(at(), .38); this.nodTo = .3; this.lookY = -.9; this.openTo = 0; }, () => { this.lift(c, t); this.o.onPick && this.o.onPick(ti, c.world.clone()); });
      let up, k0 = 1; this.add(.62, (e, u) => { if (!up) up = this.now(); c.k = mix(1, c.small, e); this.go(up, this.toMouth(c, .14), e, .12); this.leanTo = mix(this.leanTo, .08, e); this.nodTo = mix(.3, .02, e); this.lookY = -.6; this.openTo = u > .45 ? 1 : 0; });
      for (let i = 0; i < t.n; i++) { const n = k++, end = i === t.n - 1, last = n === this.N - 1;
        if (i) { let d; this.add(.3, (e) => { if (!d) d = this.now(); this.go(d, this.toMouth(c, .1), e); this.openTo = e > .3 ? 1 : 0; this.lookY = -.5; }); }
        this.add(.16, (e) => { this.pose = this.toMouth(c, mix(i ? .1 : .14, H.lick ? .0 : -.14, e)); this.openTo = 1; }, () => { if (last && !trips.part) this.tidy(); if (end) this.away(c); else this.nibble(c, (i + 1) / t.n); this.bite(n, last); });
        if (!end) { let d; this.add(.55, (e) => { if (!d) d = this.now(); this.go(d, this.toMouth(c, .34, .28), Math.min(1, e * 1.5)); this.openTo = 0; this.lookY = -.2; }); } }
      if (ti < trips.length - 1) this.add(.18, () => { this.openTo = 0; });
    });
    this.add(.25, () => { this.openTo = 0; }); this.finish(null);
  }
  /* what the hand picks up: a frame with the bitten side at 0 and the rest along the handle */
  carry(t) {
    const F = this.food, H = this.how, b = F.boxOf(t.l), long = Math.max(b.size.x, b.size.z), short = Math.min(b.size.x, b.size.z); let d = this.near.clone(), pitch = .18; if (t.wedge) d = this.wedge(t); else if (H.top) { d = V(0, 1, 0); pitch = .7; } else if (H.far) { d = V(0, 0, -1); pitch = .75; } else if (H.end || long > short * 1.7) { d = b.size.x > b.size.z ? V(1, 0, 0) : V(0, 0, 1); if (d.dot(this.near) < 0) d.negate(); if (d.clone().setY(0).dot(this.near) < .2 && Math.abs(d.dot(this.dirIn(this.sideOf(this.A)))) > .5 && d.dot(this.dirIn(this.sideOf(this.A))) > 0) d.negate(); pitch = H.end ? .3 : .25; }
    const up = Math.abs(d.y) > .9 ? this.near.clone().negate() : UP.clone(), side = up.clone().cross(d.clone().negate()).normalize(); let hi = -1e9, lo = 1e9, wide = 0, tall = 0; const mt = b.mid.dot(side), mu = b.mid.dot(up); const look = (x, y, z) => { const e = x * d.x + y * d.y + z * d.z; hi = Math.max(hi, e); lo = Math.min(lo, e); wide = Math.max(wide, Math.abs(x * side.x + y * side.y + z * side.z - mt) * 2); tall = Math.max(tall, Math.abs(x * up.x + y * up.y + z * up.z - mu) * 2); };
    for (const s of t.l) for (const p of s.l) if (!p.eaten) { if (!p.me) look(p.mid.x, p.mid.y, p.mid.z); else for (const i of p.ids) look(p.me.now[i * 3], p.me.now[i * 3 + 1], p.me.now[i * 3 + 2]); }
    if (t.wedge) { hi = t.tip; lo = t.rim; wide = .9; tall = .3; } const len = hi - lo, u = this.ms, max = this.h * (H.end || len > 1.3 ? 1.35 : 1.0), c = {d, up, side, hi, lo, edge: hi, mt, mu, pitch, len, wide, tall, k: 1, small: Math.min(1, max / (Math.max(len, wide * .8) * u)), grip: 0, t}; const top = H.lick || H.top && !H.far ? .12 : 0; c.hold = lo + len * (H.tool === "hands" ? .42 : len > .9 ? .24 : .2); if (H.lick && H.top) c.hold = lo + len * .12; c.lat = this.how.tool === "hands" ? wide * .44 : 0; c.world = this.local(b.mid); return c;
  }
  dirIn(v) { return v.clone().applyQuaternion(this.model.getWorldQuaternion(Q2).clone().invert()); }
  /* where the piece is while it still lies on the plate */
  heldAt(c) { this.cur = c; return () => { const m = c.d.clone().multiplyScalar(c.edge).addScaledVector(c.side, c.mt).addScaledVector(c.up, c.mu); return {p: this.local(m), h: this.dir(c.d).negate(), up: this.dir(c.up)}; }; }
  toMouth(c, out, down = 0) { return () => { const f = this.face().setY(0).normalize(), h = f.multiplyScalar(Math.cos(c.pitch)).addScaledVector(UP, -Math.sin(c.pitch)); if (this.how.tool !== "hands") h.addScaledVector(this.sideOf(this.A), .3); h.normalize(); const p = this.mouthAt(0).addScaledVector(h, out * this.h); p.y -= down * this.h + (this.how.top || this.how.end ? 0 : (c.tall * c.k * this.ms) * .16); return {p, h, up: UP.clone()}; }; }
  /* off the plate and into the hand: from now on it is its own little model */
  lift(c, t) {
    const F = this.food, g = new T.Group(), inner = new T.Group(), L = []; const R = new T.Matrix4().makeBasis(c.side, c.up, c.d.clone().negate()).invert(); inner.applyMatrix4(R); g.add(inner);
    if (t.wedge) { inner.add(this.slice(t)); } else { const live = t.l.some((s) => s.l.some((p) => p.o)); if (live) { for (const s of t.l) { const o = s.l[0].top; o.updateWorldMatrix(true, false); const m = this.model.matrixWorld.clone().invert().multiply(o.matrixWorld); o.removeFromParent(); m.decompose(o.position, o.quaternion, o.scale); inner.add(o); } } else inner.add(F.join(t.l.flatMap((s) => s.l.map((p) => F.mesh(p))))); for (const s of t.l) { s.gone = 1; s.l.forEach((p) => { if (!live) F.gone(p); L.push(p); }); } F.flush(L.filter((p) => p.me && p.me.o.parent)); }
    this.scene.add(g); c.g = g; c.inner = inner; this.held = c; g.traverse((o) => { if (o.isMesh) o.castShadow = false; }); this.piece = null;
  }
  /* a bite out of the piece: the edge moves back in a curve, and the inside shows */
  nibble(c, k) {
    if (this.how.lick) { c.lickK = (c.lickK || 1) * .82; return; } if (!c.food) { const h = {...this.how, one: 1}; c.inner.updateWorldMatrix(true, true); const keep = c.g.scale.clone(), p = c.g.position.clone(), q = c.g.quaternion.clone(); c.g.position.set(0, 0, 0); c.g.quaternion.identity(); c.g.scale.setScalar(1); c.g.updateMatrixWorld(true); c.food = new Food(c.g, h, V(0, 0, -1)); c.g.position.copy(p); c.g.quaternion.copy(q); c.g.scale.copy(keep); c.g.updateMatrixWorld(true); }
    const F = c.food, len = c.len, edge = -(c.hi - len * k * .92), r = Math.max(.22, Math.min(.5, c.wide * .62)), mt = c.mt, d = V(0, 0, -1), side = V(1, 0, 0), E = c.hi - len * k * .92, dep = len / 5, cut = (x) => { const y = Math.abs(x - mt), n = Math.max(1, Math.round(c.wide / (r * 1.5))), step = c.wide / n, z = Math.abs(((x - mt + c.wide / 2) % step + step) % step - step / 2) / (step / 2); return E + dep * .42 * z * z; };
    const L = F.eat.concat(F.parts.filter((p) => p.dish)); for (const p of L) F.clip(p, d, cut, side); F.flush(L); if (this.how.in && !c.live) this.inside(c, E); c.edge = E;
  }
  inside(c, E) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of c.food.eat) if (p.me && !p.eaten) for (const i of p.ids) if (Math.abs(-p.me.now[i * 3 + 2] - E) < .12) { x0 = Math.min(x0, p.me.now[i * 3]); x1 = Math.max(x1, p.me.now[i * 3]); y0 = Math.min(y0, p.me.now[i * 3 + 1]); y1 = Math.max(y1, p.me.now[i * 3 + 1]); } if (x1 < x0) return; if (!c.pale) { c.pale = put(c.g, ball(1, 20), mat(this.how.in, {r: .7})); c.pale.castShadow = false; c.pale.userData.notFood = 1; } c.pale.position.set((x0 + x1) / 2, (y0 + y1) / 2, -E + .015); c.pale.scale.set((x1 - x0) * .4, (y1 - y0) * .37, .05); }
  away(c) { if (!c.g) return; if (this.how.lick) { c.stick = 1; } c.g.removeFromParent(); c.g.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); c.g = null; this.held = null; this.cur = c; }
  /* the last crumbs go with the last bite */
  tidy() { const F = this.food, L = F.eat.filter((p) => !p.eaten && (!p.o || p.o.parent)); L.forEach((p) => F.gone(p)); F.flush(L.filter((p) => p.me)); }
  /* one slice of a round pizza */
  wedge(t) { const [i, n] = t.wedge, a0 = Math.atan2(this.near.z, this.near.x), a = a0 + [0, 2.09, -2.09][i], da = Math.PI / n; t.a = a; t.da = da; t.tip = 0; t.rim = -1.06; return V(-Math.cos(a), 0, -Math.sin(a)); }
  slice(t) { const F = this.food, s = t.l[0], c = Math.cos(t.a), z = Math.sin(t.a), S = Math.sin(t.da), C = Math.cos(t.da), press = (v, out) => { const f = v.x * c + v.z * z, u = -v.x * z + v.z * c, sg = u < 0 ? -1 : 1, over = Math.abs(u) * C - f * S; if (out ? over < 0 : over > 0) { const nf = f + over * S, nu = Math.abs(u) - over * C; const F2 = Math.max(0, nf), U2 = Math.max(0, nu) * sg; v.x = F2 * c - U2 * z; v.z = F2 * z + U2 * c; } }; const L = [], keep = []; for (const p of s.l) { if (p.eaten || !p.me) continue; const f = p.mid.x * c + p.mid.z * z, u = Math.abs(-p.mid.x * z + p.mid.z * c), small = p.size.x < .7, inn = u * C - f * S < 0; if (small) { if (inn) { L.push(F.mesh(p)); F.gone(p); keep.push(p); } continue; } L.push(F.mesh(p, (v) => press(v, false))); const N = p.me.now, v = V(); for (const i of p.ids) { v.set(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); press(v, true); N[i * 3] = v.x; N[i * 3 + 2] = v.z; } keep.push(p); if (t.wedge[0] === t.wedge[1] - 1) F.gone(p); } const g = F.join(L); g.children.forEach((o) => { o.material = this.both(o.material); o.geometry.computeVertexNormals(); }); if (t.wedge[0] === t.wedge[1] - 1) s.l.forEach((p) => { F.gone(p); keep.push(p); }); F.flush(keep); return g; }
  both(m) { const k = m.clone(); k.side = T.DoubleSide; (this.mats = this.mats || []).push(k); return k; }

  /* ---------- drinks */
  writeDrink() {
    const F = this.food, st = this.model.userData && this.model.userData.straw, b = F.all, H = b.size.y, rad = Math.min(b.size.x, b.size.z) * .5, m = this.model; this.was = {p: m.position.clone(), q: m.quaternion.clone(), s: m.scale.clone(), par: m.parent}; const under = F.parts.filter((p) => p.me && p.size.y < .2 && p.size.x > 1.25 && p.lo.y < .12); if (under.length) { this.sauce = F.join(under.map((p) => F.mesh(p))); m.parent.add(this.sauce); this.sauce.position.copy(m.position); this.sauce.quaternion.copy(m.quaternion); this.sauce.scale.copy(m.scale); under.forEach((p) => F.gone(p)); F.flush(under); } F.drinkTo(1); this.straw = st ? V(...st) : null; const kk = Math.min(1, (st ? 1.25 : 1.05) * this.h / (H * this.ms)), side = this.dirIn(this.sideOf(this.A)).setY(0).normalize(), side2 = side.clone().negate(), gy = b.lo.y + H * (st ? .26 : .42), lipR = Math.min(rad, st ? .5 : .52), rim = st ? 0 : F.liq + .06;
    const mug = !st && b.size.x > 1.2; this.cup = {k: 1, lip: this.straw || V(this.near.x * lipR, rim, this.near.z * lipR).add(V(0, 0, 0)), g: side.clone().multiplyScalar(Math.min(.52, rad) * .95).setY(gy).addScaledVector(this.near, .1), g2: side2.clone().multiplyScalar(Math.min(.52, rad) * .95).setY(gy).addScaledVector(this.near, .1)}; this.main = null; const C = this.cup, at0 = m.getWorldPosition(V()), qq = m.getWorldQuaternion(new T.Quaternion()), held = !!this.o.carry, home = () => held ? carrySpot(this.f, this.o.carrySide) : at0.clone(), turn = () => held ? this.f.J.hips.getWorldQuaternion(new T.Quaternion()).multiply(new T.Quaternion().setFromAxisAngle(UP, Math.PI)) : qq.clone(); this.N = this.o.bites ? Math.min(3, this.o.bites) : 3; this.big = 1; this.empty(this.B); const N = this.N;
    /* place the cup: its lip or straw at p, leaning by a */
    const place = (p, a, k) => { const q = new T.Quaternion().setFromAxisAngle(this.right.clone(), -a).multiply(turn()), sc = this.ms * k, o = p.clone().sub(C.lip.clone().multiplyScalar(sc).applyQuaternion(q)); this.setWorld(m, o, q, sc); C.p = p; C.a = a; C.k = k; }, lipHome = () => home().add(C.lip.clone().multiplyScalar(this.ms).applyQuaternion(turn()));
    const grip = () => ({p: this.local(C.g), h: this.sideOf(this.A), up: UP.clone(), raw: 1}), grip2 = () => ({p: this.local(C.g2), h: this.sideOf(this.B), up: UP.clone(), raw: 1}); this.pose = grip; this.pose2 = grip2; this.raw = 1; const to = (o = 0) => this.mouthAt(st ? .05 + o : .0 + o).add(V(0, st ? -.0 : -.05 * this.h, 0)), lean0 = 0;
    this.add(.45, (e) => { this.w = this.w2 = e; if (held) place(lipHome(), 0, 1); this.leanTo = this.reachLean(grip(), .6, 0, 1); this.nodTo = .25; this.lookY = -.8; });
    for (let i = 0; i < N; i++) {
      let a, a0, k0; this.add(i ? .4 : .6, (e, u) => { if (!a) { a = C.p ? C.p.clone() : lipHome(); a0 = C.a || 0; k0 = C.k; } this.leanTo = mix(this.leanTo, .06, e); this.nodTo = st ? .12 : 0; this.lookY = -.5; const p = a.clone().lerp(to(), e); p.y += Math.sin(e * Math.PI) * .1 * this.h; place(p, mix(a0, st ? -.1 : .12, e), mix(k0, kk, e)); this.openTo = 0; this.purse = u > .5 ? 1 : 0; });
      const L0 = 1 - i / N, L1 = 1 - (i + 1) / N; let g = 0; this.add(.95, (e, u) => { const tip = st ? -.1 : mix(.12, .75 + .35 * (1 - L1), Math.min(1, u * 3)) * (u > .85 ? (1 - u) / .15 * .7 + .3 : 1); place(to(), tip, kk); F.drinkTo(mix(L0, L1, e)); this.purse = 1; this.gulp = Math.max(0, Math.sin(u * Math.PI * 4)); if (u > g / 3 + .1) { g++; this.o.onSip && this.o.onSip(i, this.mouthAt(.1)); } this.nodTo = st ? .12 : -.12 * Math.min(1, u * 3); this.lookY = -.1; }, () => { this.gulp = this.purse = 0; this.o.onBite && this.o.onBite(i, this.mouthAt(.1), i === N - 1); this.f.face.happy(.7); });
      let c, c0; this.add(.34, (e) => { if (!c) { c = C.p.clone(); c0 = C.a; } const p = c.clone().lerp(to(.5).add(V(0, -.45 * this.h, 0)), e); place(p, mix(c0, 0, e), kk); this.nodTo = 0; });
    }
    let z, z0; this.add(.55, (e) => { if (!z) { z = C.p.clone(); z0 = C.k; } const p = z.clone().lerp(lipHome(), e); p.y += Math.sin(e * Math.PI) * .12 * this.h; place(p, 0, mix(z0, 1, e)); this.leanTo = this.reachLean(grip(), .6, 0, 1); this.nodTo = .2; this.lookY = -.6; }, () => { m.position.copy(this.was.p); m.quaternion.copy(this.was.q); m.scale.copy(this.was.s); }); this.add(.35, (e) => { this.w = this.w2 = 1 - e; this.leanTo = this.nodTo = 0; this.lookY = 0; });
  }
  /* ---------- an ice cream in the hand: up to the mouth, a lick, and back where it was.
     o.tip: where it is licked and o.grip: where it is held, both in the model's own size. o.bites: how many licks */
  writeLick() {
    const m = this.model, b = this.food.all, H = b.size.y, C = {tip: this.o.tip || V(0, b.lo.y + H * .84, 0), g: this.o.grip || V(0, b.lo.y + H * .2, 0)}, at0 = m.getWorldPosition(V()), qq = m.getWorldQuaternion(new T.Quaternion()), hand = !!this.o.carry, kk = hand ? 1 : Math.min(1, 1.9 * this.h / (H * this.ms)), N = this.N = this.o.bites || 1; this.was = {p: m.position.clone(), q: m.quaternion.clone(), s: m.scale.clone()}; C.tip.addScaledVector(this.near, .24);
    const turn = () => hand ? this.f.J.hips.getWorldQuaternion(new T.Quaternion()) : qq.clone(), home = () => hand ? this.f.J.chest.localToWorld(V(this.f.d.tr * (this.A === "L" ? -.75 : .75), this.f.d.Th * .42, this.f.d.tr + this.f.d.hr * .42)) : at0.clone(), place = (p, a, k) => { const q = new T.Quaternion().setFromAxisAngle(this.right.clone(), -a).multiply(turn()), sc = this.ms * k; this.setWorld(m, p.clone().sub(C.tip.clone().multiplyScalar(sc).applyQuaternion(q)), q, sc); C.p = p; C.a = a; C.k = k; }, lipHome = () => home().add(C.tip.clone().multiplyScalar(this.ms).applyQuaternion(turn())), to = (o) => this.mouthAt(o), grip = () => ({p: this.local(C.g), h: this.sideOf(this.A), up: UP.clone(), raw: 1}); this.pose = grip; this.raw = 1;
    this.add(.42, (e) => { this.w = e; if (hand) place(lipHome(), 0, 1); else this.leanTo = this.reachLean(grip(), .6, 0, 1); this.nodTo = .2; this.lookY = -.7; }); let a, a0;
    this.add(.62, (e, u) => { if (!a) a = lipHome(); const p = a.clone().lerp(to(.2), e); p.y += Math.sin(e * Math.PI) * .12 * this.h; place(p, mix(0, .3, e), mix(1, kk, e)); this.leanTo = mix(this.leanTo, .1, e); this.nodTo = .06; this.lookY = -.5; this.openTo = u > .55 ? 1 : 0; });
    for (let i = 0; i < N; i++) { this.add(.2, (e) => { place(to(mix(.2, .0, e)), .3, kk); this.openTo = 1; }); let hit = 0; this.add(.42, (e, u) => { const p = to(.0); p.y -= Math.sin(u * Math.PI) * .13 * this.h; place(p, .3, kk); this.nodTo = .06 - Math.sin(u * Math.PI) * .14; if (u > .55 && !hit) { hit = 1; this.bite(i, i === N - 1); } }); this.add(i === N - 1 ? .3 : this.o.slow || .75, (e, u) => { place(to(.42 * Math.min(1, u * (this.o.slow || 1) * 1.6)), .2, kk); this.openTo = 0; }); }
    let z; this.add(.5, (e) => { if (!z) { z = C.p.clone(); a0 = C.a; } const p = z.clone().lerp(lipHome(), e); p.y += Math.sin(e * Math.PI) * .1 * this.h; place(p, mix(a0, 0, e), mix(kk, 1, e)); this.leanTo = hand ? 0 : this.reachLean(grip(), .6, 0, 1); this.nodTo = .15; this.lookY = -.5; }, () => { m.position.copy(this.was.p); m.quaternion.copy(this.was.q); m.scale.copy(this.was.s); }); this.add(.3, (e) => { this.w = 1 - e; this.leanTo = this.nodTo = 0; this.lookY = 0; });
  }
  setWorld(o, p, q, s) { const par = o.parent; if (!par) return; par.updateWorldMatrix(true, false); const m = new T.Matrix4().compose(p, q, V(s, s, s)).premultiply(par.matrixWorld.clone().invert()); m.decompose(o.position, o.quaternion, o.scale); o.updateMatrixWorld(true); }

  /* ---------- a plate held in the other hand, for people who are standing */
  carrying() { const p = carrySpot(this.f, this.o.carrySide), r = this.model.getWorldScale(V()).x; this.setWorld(this.model, p, this.f.J.hips.getWorldQuaternion(Q3).clone().multiply(new T.Quaternion().setFromAxisAngle(UP, Math.PI)), r); }

  /* ---------- the piece on the fork */
  hold(p, spoon) { this.piece = p; const want = this.h * .36, size = p.userData.size || .3; p.scale.setScalar(spoon && this.how.tool !== "hand" ? this.len * (this.how.twirl ? 1.05 : .82) : Math.min(this.ms * 1.35, want / size)); this.scene.add(p); this.seat(); }
  drop(p) { if (!p) return; p.removeFromParent(); p.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); this.piece = null; }
  seat() { const p = this.piece, t = this.main; if (!p || !t) return; const sp = this.how.tool === "spoon"; p.quaternion.copy(t.quaternion); p.position.copy(V(0, sp ? .055 : this.how.twirl ? .0 : .02, sp ? .15 : this.how.tool === "sticks" ? .0 : .05).multiplyScalar(this.len).applyQuaternion(t.quaternion)).add(t.position); }
  bite(i, last) { this.chewT = this.o.chew === false ? 0 : last ? 1.0 : .95; this.openTo = 0; this.n = i + 1; this.o.onBite && this.o.onBite(i, this.mouthAt(.1), last); }

  /* ---------- how far to lean so the hand gets there */
  reachLean(v, max, grip, raw) { const f = this.f, J = f.J, c = J.chest, x = c.rotation.x, a = (f.d.armA + f.d.armB) * this.s * .97 + f.d.armR * this.s * .6, S = this.A, g = raw ? v.p : this.gripOf(v, 0); let best = 0; const base = x - this.lean; for (let l = 0; l <= max + .001; l += .06) { c.rotation.x = base + l; c.updateWorldMatrix(false, false); const d = c.localToWorld(J["arm" + S].position.clone()).distanceTo(g); best = l; if (d < a) break; } c.rotation.x = x; c.updateWorldMatrix(false, false); return best; }
  /* where the hand goes on what is held */
  gripOf(v, two) { if (v.raw) return v.p.clone(); if (this.how.mode === "hold") { const c = this.held || this.cur; if (!c) return v.p.clone(); const q = frame(v.h, v.up, Q3), k = c.k * this.ms; return V((two ? -1 : 1) * (this.A === "L" ? -1 : 1) * c.lat * k, (this.how.tool === "hands" ? -.12 : -.1) * this.h - (this.held ? 0 : -.12 * this.h), (c.edge - c.hold) * k + (c.lat ? -.0 : .04 * this.h)).applyQuaternion(q).add(v.p); } return v.p.clone().addScaledVector(v.h, this.len * .8); }

  arm(s, grip, w) {
    const f = this.f, J = f.J, ar = J["arm" + s], el = J["elbow" + s], A = f.d.armA * this.s, B = f.d.armB * this.s, hand = f.d.armR * this.s * .75, pq = ar.parent.getWorldQuaternion(new T.Quaternion()), sh = ar.parent.localToWorld(ar.position.clone()), side = this.sideOf(s), pole = side.clone().multiplyScalar(.95).addScaledVector(UP, -.75).addScaledVector(this.fwd, -.25); let W = grip.clone(), E = V(), fd = V();
    for (let i = 0; i < 3; i++) { const D = W.clone().sub(sh); let l = D.length(); const mx = (A + B) * .995, mn = Math.abs(A - B) + .02 * this.h; if (l > mx || l < mn) { D.multiplyScalar(clamp(l, mn, mx) / (l || 1)); l = D.length(); W = sh.clone().add(D); } D.divideScalar(l || 1); const x = (A * A - B * B + l * l) / (2 * l), y = Math.sqrt(Math.max(0, A * A - x * x)), n = pole.clone().addScaledVector(D, -pole.dot(D)).normalize(); E = sh.clone().addScaledVector(D, x).addScaledVector(n, y); fd = W.clone().sub(E).normalize(); if (i < 2) W = grip.clone().addScaledVector(fd, -hand); }
    if (w > .99) this.miss = Math.max(this.miss * .0, W.clone().addScaledVector(fd, hand).distanceTo(grip) / this.h);
    const down = V(0, -1, 0).applyQuaternion(pq), q = new T.Quaternion().setFromUnitVectors(down, E.clone().sub(sh).normalize()).multiply(pq), loc = pq.clone().invert().multiply(q); ar.quaternion.slerp(loc, w); const aq = pq.clone().multiply(ar.quaternion), d2 = V(0, -1, 0).applyQuaternion(aq), q2 = new T.Quaternion().setFromUnitVectors(d2, fd).multiply(aq); el.quaternion.slerp(aq.clone().invert().multiply(q2), w); ar.updateMatrixWorld(true);
  }
  step(dt) {
    if (this.over) return; const f = this.f, J = f.J, F = f.face; if (!f.group.parent || (this.o.alive && !this.o.alive())) return this.stop(); this.time += dt; if (this.pull) { this.pullT = Math.min(1, this.pullT + dt / .4); this.pull(ease(this.pullT)); if (this.pullT >= 1) this.pull = null; this.model.updateWorldMatrix(true, true); }
    /* the steps */
    let left = dt; while (this.q.length && left > 0) { const k = this.q[0], use = Math.min(left, k.d - k.t); k.t += use; left -= use; const u = clamp(k.t / k.d); k.run && k.run(ease(u), u); if (k.t >= k.d - 1e-6) { this.q.shift(); k.end && k.end(); if (this.over) return; } else break; }
    /* body and head */
    const r = 1 - Math.exp(-dt * 11); this.lean += (this.leanTo - this.lean) * r; this.nod += (this.nodTo - this.nod) * r; f.group.updateWorldMatrix(true, false); J.chest.rotation.x += this.lean; J.head.rotation.x += this.nod - this.lean * .7; const chew = this.chewT > 0 ? Math.sin(this.time * 15) : 0; J.head.rotation.z += this.calm ? 0 : chew * .012; F.look.y = this.lookY; J.hips.updateMatrixWorld(true); this.axes();
    if (this.o.carry && !this.raw) this.carrying();
    /* mouth */
    const K = this.kit; K.open += (this.openTo - K.open) * (1 - Math.exp(-dt * 20)); if (this.chewT > 0) this.chewT -= dt; const wide = K.open > .12; if (this.purse) F.setMood("oh", .12); else if (wide) { F.setMood("bite", .12); K.bite.scale.set(mix(.62, 1, K.open), mix(.2, 1, K.open), 1); } else if (this.chewT > 0) { F.setMood("chew", .12); K.chew.position.x = (this.calm ? .3 : 1) * Math.sin(this.time * 15) * .022; K.chew.scale.set(.86 + .1 * Math.cos(this.time * 15), 1 + .35 * chew, 1); if (this.chewT <= dt) F.happy(.6); }
    const full = this.chewT > .1 ? Math.min(1, this.chewT * 4) : 0; K.puff.forEach((o, i) => { const k = this.gulp ? this.gulp * .5 : full * (.72 + .28 * Math.sin(this.time * 15 + i * Math.PI)); o.visible = k > .05; if (o.visible) o.scale.set(.2 * k + .02, .17 * k + .02, .13 * k + .01); });
    F.head.updateWorldMatrix(true, true);
    /* hands and what is in them */
    if (this.pose) { const v = this.pose(); if (this.main) { this.main.position.copy(v.p); frame(v.h, v.up, this.main.quaternion); if (this.roll) this.main.rotateZ(this.roll); this.seat(); } if (this.held && this.held.g) { const c = this.held, g = c.g; frame(v.h, v.up, g.quaternion); const k = c.k * this.ms * (c.lickK || 1); g.scale.setScalar(k); g.position.copy(V(-c.mt * 1, -c.mu, c.edge).multiplyScalar(k).applyQuaternion(g.quaternion)).add(v.p); g.updateMatrixWorld(true); } if (this.w > 0) this.arm(this.A, this.gripOf(v, 0), this.w); if (this.how.tool === "hands" && this.w2 > 0) this.arm(this.B, this.gripOf(v, 1), this.w2); }
    if (this.pose2 && (this.second || this.raw)) { const v = this.pose2(); if (this.second) { this.second.position.copy(v.p); frame(v.h, v.up, this.second.quaternion); } if (this.w2 > 0) this.arm(this.B, this.gripOf(v, 1), this.w2); } else if (this.o.carry && !this.raw && this.w > 0) this.arm(this.B, this.model.localToWorld(this.dirIn(this.sideOf(this.B)).multiplyScalar(.75).setY(.02)), this.w);
    if (!this.q.length) { const d = this.o.onDone; this.ok = true; this.stop(); d && d(); }
  }
  stop() { if (this.over) return; this.over = true; const f = this.f; if (this.up && f[this.on] === this.up) { if (this.had) f[this.on] = this.had; else delete f[this.on]; } if (!this.ok && this.o.onStop) this.o.onStop(); if (f.meal === this) f.meal = null; for (const o of [this.main, this.second, this.piece, this.sauce, this.held && this.held.g]) if (o) { o.removeFromParent(); o.traverse((q) => { if (q.isMesh) q.geometry.dispose(); }); } (this.mats || []).forEach((m) => m.dispose()); this.hid.forEach((c) => { c.visible = true; }); this.kit.puff.forEach((o) => { o.visible = false; }); this.kit.open = 0; f.face.look.set(0, 0); if (this.was && this.model.parent) { this.model.position.copy(this.was.p); this.model.quaternion.copy(this.was.q); this.model.scale.copy(this.was.s); } }
}
export const dine = (f, model, o) => { if (f.meal) f.meal.stop(); return new Meal(f, model, o); };
