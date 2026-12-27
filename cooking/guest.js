/* A friend at the wagon window, wearing a spotty bib. They watch what you do, eat what you give them, and never complain. */
import {T, mat, put, ball, clamp, pick} from "./make.js";
import {Person} from "../3d/person.js";
import {makeHair, HAIRS, STARTERS, makePerson, newPiece, slotOf} from "../dressup/people.js";
export class Guest {
  constructor(g, scene, ch, x = 0, s = .9) { this.g = g; this.p = new Person(ch, g.calm); this.ch = ch; this.swing = []; if (ch.t === "kid" && ch.h !== "none") { const id = HAIRS.some((h) => h[0] === ch.h) ? ch.h : "wavy"; this.p.head.add(makeHair(this.p, id, ch.hc, this.swing, false)); } this.root = this.p.root; this.home = x; this.s = s; this.root.scale.setScalar(s); this.root.position.set(x + (x < 0 ? -8 : 8), 1.95, -3.7); scene.add(this.root); this.here = 0; this.in = true; this.chew = 0; this.hot = 0; this.full = 0; }
  static cast(g, n) { const own = (g.api.chars || []).slice(), all = [...own.sort(() => Math.random() - .5), ...(g.api.friends || []).slice().sort(() => Math.random() - .5)]; const out = []; for (const c of all) { if (out.length < n && c.id !== g.lastGuest && !out.some((o) => o.id === c.id)) out.push(c); } if (out[0]) g.lastGuest = out[0].id; return out; }
  mouth() { return this.root.localToWorld(new T.Vector3(0, -.45, 1.05)); }
  look(x, y) { this.p.look.set(clamp(x, -1, 1), clamp(y, -1, 1)); }
  leave() { this.in = false; }
  /* o flies to the mouth in a hop, then gets munched */
  eat(o, scene, done, big = .42) {
    const g = this.g, from = o.getWorldPosition(new T.Vector3()), q = o.getWorldQuaternion(new T.Quaternion()), sc = o.getWorldScale(new T.Vector3()).x; o.parent && o.parent.remove(o); scene.add(o); o.position.copy(from); o.quaternion.copy(q); o.scale.setScalar(sc); this.p.setMood("oh", .9); this.look(0, -.6);
    g.tween(.6, (t) => { const m = this.mouth(); o.position.lerpVectors(from, m, t); o.position.y += Math.sin(t * Math.PI) * .9; o.scale.setScalar(sc * (1 - t * (1 - big))); }, () => { scene.remove(o); this.chew = 1; g.snd.hiss(.09, 1500, .12); g.snd.hiss(.09, 1250, .12, .22); g.snd.hiss(.09, 1500, .1, .44); g.burst(this.mouth(), 5, ["#e9b45e", "#d98a2b", "#fff3d2"], {s: .04, v: 1.4, up: 1.4}); done && done(); });
  }
  happy(s = 2) { this.p.happy(s); this.p.dance = s; this.p.hop(); }
  step(dt) {
    const to = this.in ? 1 : 0, k = this.g.calm ? 1 : Math.min(1, dt * 2.6); this.here += (to - this.here) * k; const side = this.home < 0 ? -1 : 1, walk = Math.abs(to - this.here); this.root.position.x = this.home + side * 8 * (1 - this.here); this.root.position.y = 1.95 + (this.g.calm ? 0 : Math.abs(Math.sin(this.p.t * 9)) * .14 * Math.min(1, walk * 4)); if (!this.in && this.here < .02) this.gone = true;
    if (this.chew > 0) { this.chew -= dt; this.p.setMood(Math.sin(this.p.t * 22) > 0 ? "oh" : this.p.rest === "oh" ? "smile" : this.p.rest, .2); if (this.chew <= 0) this.p.happy(1.2); }
    if (this.hot > 0) { this.hot -= dt; this.p.cheeks && this.p.cheeks.forEach((c) => { c.material.opacity = .42 + .5 * Math.min(1, this.hot); }); }
    this.p.step(dt); for (const f of this.swing) f(this.g.calm ? 0 : this.p.t, 0);
  }
}
/* Somebody from Dress-up or the carnival at the window: a whole person of any age, in their own clothes. Works just like a Guest. */
export class Visitor {
  constructor(g, scene, sp, x = 0, s = .9) {
    this.g = g; this.f = makePerson({...sp}, {calm: g.calm}); this.ch = {id: sp.id, name: sp.name || "My person", age: sp.age || 7}; this.sp = sp; this.root = new T.Group(); this.root.add(this.f.group); this.home = x; const d = this.f.d, k = this.k = s * .74 / d.hr; this.f.group.scale.setScalar(k); this.y0 = 2.12 - k * (this.f.J.hips.position.y + this.f.J.head.position.y); this.f.group.position.y = this.y0; this.root.position.set(x + (x < 0 ? -8 : 8), 0, -3.75); scene.add(this.root); this.here = 0; this.in = true; this.chew = 0; this.p = {happy: (t) => this.f.face.happy(t), look: this.f.face.look, setMood: (...a) => this.f.face.setMood(...a), surprise: (t) => this.f.face.surprise(t)};
  }
  mouth() { return this.f.J.head.localToWorld(new T.Vector3(0, -.4, 1.05)); }
  look(x, y) { this.f.face.look.set(clamp(x, -1, 1), clamp(y, -1, 1)); }
  leave() { this.in = false; }
  happy(s = 2) { this.f.act(pick(["cheer", "wave"]), Math.min(2.2, s)); }
  step(dt) {
    const to = this.in ? 1 : 0, k = this.g.calm ? 1 : Math.min(1, dt * 2.6); this.here += (to - this.here) * k; const side = this.home < 0 ? -1 : 1, walk = Math.abs(to - this.here); this.root.position.x = this.home + side * 8 * (1 - this.here); this.root.position.y = this.g.calm ? 0 : Math.abs(Math.sin(this.f.t * 9)) * .14 * Math.min(1, walk * 4); if (!this.in && this.here < .02) { if (!this.gone) this.f.dispose(); this.gone = true; return; }
    if (this.chew > 0) { this.chew -= dt; this.f.face.setMood(Math.sin(this.f.t * 22) > 0 ? "oh" : "smile", .2); if (this.chew <= 0) this.f.face.happy(1.2); } this.f.update(dt);
  }
}
Visitor.prototype.eat = Guest.prototype.eat;
/* everybody who could come in: characters, dressed-up people, people made at the carnival, and friends of every age */
export function everybody(g) { const seen = new Set(), out = []; const add = (kind, c) => { if (!c || seen.has(c.id)) return; seen.add(c.id); out.push({kind, c, id: c.id, name: c.name || "My person", age: kind === "sp" ? c.age || 7 : 0, own: out.own}); }; (g.api.chars || []).forEach((c) => add("ch", c)); [...(g.data.people || []), ...((g.api.people && g.api.people()) || [])].forEach((p) => add("sp", p)); const own = out.length; STARTERS.forEach((p) => add("sp", p)); (g.api.friends || []).forEach((c) => add("ch", c)); out.forEach((o, i) => { o.own = i < own; }); return out; }
/* the next person to come to the window: half the time one of the child's own */
export function nextGuest(g, x = 0) { const all = everybody(g).filter((o) => o.id !== g.lastGuest), own = all.filter((o) => o.own), o = pick(own.length && Math.random() < .6 ? own : all); if (!o) return null; g.lastGuest = o.id; return o; }
export const guestOf = (g, scene, o, x = 0, s = .9) => o.kind === "sp" ? new Visitor(g, scene, o.c, x, s) : new Guest(g, scene, o.c, x, s);
/* a character from the character maker as a whole person who can sit at a table */
export const bodyOf = (o) => { if (o.kind === "sp") return {...o.c}; const c = o.c, w = {}; for (const [k, id, col] of [["top", "tee", c.oc], ["bottom", "jeans", null], ["shoes", "trainers", null]]) { const p = newPiece(k, id); if (/^#[0-9a-f]{6}$/i.test(col || "")) p.c = col; w[slotOf(k, id)] = p; } return {id: c.id, name: c.name, g: "girl", age: 7, t: c.t || "kid", c: c.c, e: c.e, m: c.m, ec: c.ec, a: c.a, h: (c.t || "kid") === "kid" ? HAIRS.some((h) => h[0] === c.h) || c.h === "none" ? c.h : "wavy" : undefined, hc: c.hc, hk: 1, wear: w}; };
export const faceOf = (g, o) => o.kind === "ch" && g.api.face ? g.api.face(o.c) : `<img alt="" src="${headPic(g, o)}">`;
export const headPic = (g, o) => g.icon("hd-" + o.id + JSON.stringify(o.c).length, () => { const f = makePerson(bodyOf(o), {shadow: false, calm: true}); f.update(.05); const q = new T.Group(); q.add(f.J.head); f.J.head.position.set(0, 0, 0); return q; }, [0, .15, 0], 128);
