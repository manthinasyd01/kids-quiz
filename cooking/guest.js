/* A friend at the wagon window: a whole person of any age. They watch what you do, eat what you give them, and never complain. */
import {T, clamp, pick} from "./make.js";
import {HAIRS, STARTERS, makePerson, newPiece, slotOf} from "../dressup/people.js";
import {dine} from "../eat/eat.js";
const V = (x, y, z) => new T.Vector3(x, y, z), BACK = -3.75, NEAR = -3.02;
export const LEDGE = V(0, .485, -2.02);
const bin = (o) => { if (!o) return; o.removeFromParent(); o.traverse((q) => { if (q.isMesh && q.geometry) q.geometry.dispose(); }); };
/* sp: a person from Dress-up or the carnival, in their own clothes */
export class Visitor {
  constructor(g, scene, sp, x = 0, s = .9) {
    this.g = g; this.scene = scene; this.f = makePerson({...sp}, {calm: g.calm}); this.ch = {id: sp.id, name: sp.name || "My person", age: sp.age || 7}; this.sp = sp; this.root = new T.Group(); this.root.add(this.f.group); this.home = x; const d = this.f.d, k = this.k = s * .84 / d.hr; this.f.group.scale.setScalar(k); this.y0 = 2.06 - k * (this.f.J.hips.position.y + this.f.J.head.position.y); this.f.group.position.y = this.y0; this.root.position.set(x + (x < 0 ? -8 : 8), 0, BACK); scene.add(this.root); this.here = 0; this.in = true; this.hot = 0; this.close = 0; this.ledge = LEDGE; this.near = NEAR; this.up = 0; this.upTo = 0; this.menu = []; const F = this.f.face; this.p = {happy: (t) => F.happy(t), look: F.look, setMood: (...a) => F.setMood(...a), surprise: (t) => F.surprise(t)};
  }
  mouth() { return this.f.J.head.localToWorld(V(0, -.4, 1.05)); }
  look(x, y) { this.f.face.look.set(clamp(x, -1, 1), clamp(y, -1, 1)); }
  get eating() { return !!(this.meal || this.menu.length || this.coming); }
  leave() { this.in = false; this.menu = []; if (this.meal) this.meal.stop(); this.meal = null; bin(this.plate); this.plate = null; }
  happy(s = 2) { if (this.meal) return; this.f.act(pick(["cheer", "wave"]), Math.min(2.2, s)); }
  /* o hops onto the window ledge in front of them and they eat it there, bite by bite (eat/eat.js). Several things wait their turn.
     done(): all gone. opt: {size, food, bites, pace, turn, onBite(i, where, last)} */
  eat(o, scene, done, opt = {}) {
    const g = this.g, from = o.getWorldPosition(V()), q = o.getWorldQuaternion(new T.Quaternion()), sc = o.getWorldScale(V()).x, to = this.ledge.clone(), k = opt.size || .56, end = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), opt.turn || 0); if (o.parent) o.parent.remove(o); scene.add(o); o.position.copy(from); o.quaternion.copy(q); o.scale.setScalar(sc); to.x = this.home; const wait = this.menu.length + (this.meal || this.coming ? 1 : 0); if (wait) { to.x += [.62, -.62, .3, -.3][(wait - 1) % 4] * (opt.small ? 1 : 1.4); to.z += .14; } this.look(0, -.6); const it = {o, done, opt, ready: 0}; this.menu.push(it); if (this.plate) { bin(this.plate); this.plate = null; }
    const hop = opt.turn === undefined && Math.abs(q.w) > .999 ? null : end; g.tween(.6, (t) => { o.position.lerpVectors(from, to, t); o.position.y += Math.sin(t * Math.PI) * .9; o.scale.setScalar(sc + (k - sc) * t); if (hop) o.quaternion.slerpQuaternions(q, end, t); }, () => { it.ready = 1; g.snd.tap(); this.serve(); });
  }
  serve() {
    const g = this.g, it = this.menu[0]; if (this.meal || !it || !it.ready || !this.in) return; this.menu.shift(); const {o, opt} = it, start = () => {
      if (this.over || !this.in) return bin(o); this.meal = dine(this.f, o, {scene: this.scene, calm: g.calm, bites: opt.bites || 3, food: opt.food, how: opt.how, pace: (opt.pace || 1) * (this.menu.length ? 1.25 : 1), pull: false, onPick: () => g.snd.tap(), onSip: (i) => g.snd.hiss(.16, 480 + i * 60, .09),
        onBite: (i, m, last) => { g.snd.hiss(.09, 1500, .12); g.snd.hiss(.09, 1250, .12, .22); g.snd.hiss(.09, 1500, .1, .44); if (this.meal && this.meal.how.mode !== "drink") g.burst(m, 5, ["#e9b45e", "#d98a2b", "#fff3d2"], {s: .035, v: 1.1, up: 1.1}); opt.onBite && opt.onBite(i, m, last); },
        onDone: () => { this.meal = null; if (opt.keep === false || this.menu.length) bin(o); else this.plate = o; if (!this.menu.length) this.f.face.happy(1.6); it.done && it.done(); this.serve(); }}); };
    const a = o.position.clone(), b = this.ledge.clone().setX(this.home); if (a.distanceTo(b) < .05) return start(); this.meal = {stop() {}, how: {}}; g.tween(.25, (t) => o.position.lerpVectors(a, b, t), start);
  }
  step(dt) {
    const g = this.g, to = this.in ? 1 : 0, k = g.calm ? 1 : Math.min(1, dt * 2.6); this.here += (to - this.here) * k; this.close += ((this.in && this.eating ? 1 : 0) - this.close) * (g.calm ? 1 : Math.min(1, dt * 5)); this.up += (this.upTo - this.up) * (g.calm ? 1 : Math.min(1, dt * 5)); const side = this.home < 0 ? -1 : 1, walk = Math.abs(to - this.here); this.root.position.set(this.home + side * 8 * (1 - this.here), this.up + (g.calm ? 0 : Math.abs(Math.sin(this.f.t * 9)) * .14 * Math.min(1, walk * 4)), BACK + (this.near - BACK) * this.close); if (!this.in && this.here < .02) { if (!this.gone) { this.f.dispose(); this.over = true; } this.gone = true; return; }
    if (this.hot > 0) { this.hot -= dt; const c = this.f.face.cheeks; c && c.forEach((o) => { o.material.opacity = .42 + .5 * Math.min(1, this.hot); }); } this.f.update(dt);
  }
}
/* one of the characters from the character maker */
export class Guest extends Visitor {
  constructor(g, scene, ch, x = 0, s = .9) { super(g, scene, bodyOf({kind: "ch", c: ch}), x, s); this.ch = ch; }
  static cast(g, n) { const own = (g.api.chars || []).slice(), all = [...own.sort(() => Math.random() - .5), ...(g.api.friends || []).slice().sort(() => Math.random() - .5)]; const out = []; for (const c of all) { if (out.length < n && c.id !== g.lastGuest && !out.some((o) => o.id === c.id)) out.push(c); } if (out[0]) g.lastGuest = out[0].id; return out; }
}
/* everybody who could come in: characters, dressed-up people, people made at the carnival, and friends of every age */
export function everybody(g) { const seen = new Set(), out = []; const add = (kind, c) => { if (!c || seen.has(c.id)) return; seen.add(c.id); out.push({kind, c, id: c.id, name: c.name || "My person", age: kind === "sp" ? c.age || 7 : 0, own: out.own}); }; (g.api.chars || []).forEach((c) => add("ch", c)); [...(g.data.people || []), ...((g.api.people && g.api.people()) || [])].forEach((p) => add("sp", p)); const own = out.length; STARTERS.forEach((p) => add("sp", p)); (g.api.friends || []).forEach((c) => add("ch", c)); out.forEach((o, i) => { o.own = i < own; }); return out; }
/* the next person to come to the window: half the time one of the child's own */
export function nextGuest(g, x = 0) { const all = everybody(g).filter((o) => o.id !== g.lastGuest), own = all.filter((o) => o.own), o = pick(own.length && Math.random() < .6 ? own : all); if (!o) return null; g.lastGuest = o.id; return o; }
export const guestOf = (g, scene, o, x = 0, s = .9) => o.kind === "sp" ? new Visitor(g, scene, o.c, x, s) : new Guest(g, scene, o.c, x, s);
/* a character from the character maker as a whole person who can sit at a table */
export const bodyOf = (o) => { if (o.kind === "sp") return {...o.c}; const c = o.c, w = {}; for (const [k, id, col] of [["top", "tee", c.oc], ["bottom", "jeans", null], ["shoes", "trainers", null]]) { const p = newPiece(k, id); if (/^#[0-9a-f]{6}$/i.test(col || "")) p.c = col; w[slotOf(k, id)] = p; } return {id: c.id, name: c.name, g: "girl", age: 7, t: c.t || "kid", c: c.c, e: c.e, m: c.m, ec: c.ec, a: c.a, h: (c.t || "kid") === "kid" ? HAIRS.some((h) => h[0] === c.h) || c.h === "none" ? c.h : "wavy" : undefined, hc: c.hc, hk: 1, wear: w}; };
export const faceOf = (g, o) => o.kind === "ch" && g.api.face ? g.api.face(o.c) : `<img alt="" src="${headPic(g, o)}">`;
export const headPic = (g, o) => g.icon("hd-" + o.id + JSON.stringify(o.c).length, () => { const f = makePerson(bodyOf(o), {shadow: false, calm: true}); f.update(.05); const q = new T.Group(); q.add(f.J.head); f.J.head.position.set(0, 0, 0); return q; }, [0, .15, 0], 128);
