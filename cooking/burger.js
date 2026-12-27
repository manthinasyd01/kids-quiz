/* Stage 1: collect the food, cook the patties, stack a burger as high as you like, and feed Big Bun. */
import {T, mat, put, ball, rod, pill, ring, soft, turned, LAYERS, copy, layer, clamp, back, rand, pick, bake, lumpy} from "./make.js";
import {Place, touched} from "./place.js";
import {BigBun, slabPlate} from "./room.js";
const NAMES = Object.fromEntries(LAYERS), NUM = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty"];
const MANY = {2: "A double burger!", 3: "A triple burger!"};
const PATTY = ["patty", "veg", "crispy"];
export class Burger extends Place {
  constructor(g) {
    super(g); this.kitchen(); this.bun = new BigBun(); this.scene.add(this.bun.root); this.stack = []; this.got = []; this.ask();
    const I = (id) => g.icon("l-" + id, () => layer(id));
    this.list = [{icon: g.icon("basket", basket, [.4, .3, 0]), label: "Collect the food"}, {icon: I("patty"), label: "Cook the patties"}, {icon: I("top"), label: "Build the burger"}, {icon: g.icon("bigbun", () => { const b = new BigBun(); b.step(.01); return b.root; }, [.1, 0, 0]), label: "Feed Big Bun"}];
    this.icon = I;
  }
  /* Big Bun's order: a burger with this many patties. A wish, not a rule: any burger makes Big Bun happy. */
  ask() { this.want = pick([2, 3, 3, 4]); } ordered() { const g = this.g, n = this.want, w = ["", "", "Double burger", "Triple burger", "Four patty burger"][n]; g.order({face: `<img alt="" src="${this.list[3].icon}">`, name: "Big Bun", words: w, pics: Array(n).fill(this.icon("patty")), spoken: `Big Bun wants a ${w.toLowerCase()}, please.`}); }
  bunAt(x, y, z, s) { const b = this.bun.root; this.bunTo = [x, y, z, s]; if (this.i <= 0 && !this.placed) { this.placed = true; b.position.set(x, y, z); b.scale.setScalar(s); } }
  // ---------- collect
  step0(p) {
    const g = this.g; this.bunAt(0, -.75, -5.2, 1.12); g.view([0, .55, 0], [0, .8, 1], [7.4, 4.9]); this.spots = [];
    const ids = ["patty", "veg", "crispy", "cheese", "lettuce", "tomato", "onion", "pickle", "egg", "pine"], boards = new T.Group();
    ids.forEach((id, i) => { const x = (i % 5 - 2) * 1.36, z = i < 5 ? -1.45 : -.45; put(boards, soft(1.2, .08, .9, .03), i % 2 ? "#fff6e4" : "#ffd9a8", x, .04, z); const s = new T.Group(); s.position.set(x, .1, z); s.id0 = id; p.add(s); const f = copy("layer", id); f.scale.setScalar(.46); s.add(f); s.food = f; this.spots.push(s); });
    p.add(bake(boards)); this.basket = basket(); this.basket.position.set(0, 0, 1.2); this.basket.scale.setScalar(.95); p.add(this.basket); this.got = []; this.wob = 0;
    g.tray([], {next: () => this.next()}); this.ordered(); g.say("Tap the food for Big Bun's burger!");
    this.touch = (x, y) => { const h = touched(g, x, y, [...this.spots, this.basket]); if (!h) return; if (h.o === this.basket) { this.wob = 1; g.snd.pop(); return; } this.collect(h.o); };
  }
  collect(s) {
    const g = this.g; if (s.wait) return; const f = s.food, from = s.position.clone(), n = this.got.length, to = new T.Vector3(rand(-.45, .45), .42 + Math.min(.5, n * .05), 1.25 + rand(-.2, .2)), id = s.id0; s.remove(f); this.props.add(f); this.got.push(id); s.wait = true; g.word(NAMES[id]); g.snd.pop(); this.bun.eyes.look.set(from.x / 3, .3);
    g.tween(.55, (t) => { f.position.lerpVectors(from, to, t); f.position.y += Math.sin(t * Math.PI) * 1.5; f.rotation.set(t * 6.28 + .3 * t, 0, t * .5); f.scale.setScalar(.46 - .08 * t); }, () => { this.wob = 1; g.snd.tap(); this.bun.eyes.joy = .7; if (n > 15) { f.visible = false; } if (this.got.length === 3) g.glow(); });
    g.after(.5, () => { const c = s.food = copy("layer", id); s.add(c); g.tween(.35, (t) => c.scale.setScalar(.46 * Math.max(.01, back(t)))); s.wait = false; });
  }
  // ---------- cook
  step1(p) {
    const g = this.g; this.bunAt(0, -.75, -5.4, 1.12); g.view([0, .85, -.1], [0, .7, 1], [6.8, 4.8]); const gr = new T.Group(), dark = mat("#3b3a48", {r: .55, m: .3});
    put(gr, soft(4.9, .5, 2.9, .12), mat("#dfe6f0", {r: .25, m: .6}), 0, .25, .1); put(gr, soft(4.4, .12, 2.3, .04), dark, 0, .52, 0); for (let i = 0; i < 15; i++) put(gr, rod(.045, .045, 2.2, 8), mat("#57566a", {r: .4, m: .5}), -2.1 + i * .3, .6, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) { const k = put(gr, rod(.13, .13, .1, 18), "#ff6b57", -1.2 + i * .8, .26, 1.58); k.rotation.x = Math.PI / 2; } p.add(bake(gr));
    this.pats = []; const T0 = [["raw", "Burger patty", "patty"], ["veg", "Veggie patty", "veg"]]; g.tray(T0.map(([id, label, ic]) => ({id, label, icon: this.icon(ic === "patty" ? "raw" : ic), drag: true, tap: () => this.lay(id)})), {next: () => this.next()});
    if (!g.ord) this.ordered(); g.say("Cook the patties. Tap to flip!"); for (let i = 0; i < 3; i++) this.lay("raw", .5 + i * .3);
    this.touch = (x, y) => { const h = touched(g, x, y, this.pats); if (h) this.flip(h.o); };
  }
  lay(id, wait = 0) {
    const g = this.g, used = this.pats.map((q) => q.slot); let slot = [0, 1, 2, 3, 4, 5].find((s) => !used.includes(s)); if (slot === undefined) { this.flip(pick(this.pats)); return; }
    const o = layer(id === "veg" ? "veg" : "raw"); o.slot = slot; o.cook = 0; o.turned = 0; o.meats = []; o.traverse((m) => { if (m.isMesh && m.geometry.attributes.position.count > 400) { m.material = m.material.clone(); m.c0 = m.material.color.clone(); if (id === "veg") m.c0.lerp(new T.Color("#dfe8b0"), .5); m.c1 = new T.Color(id === "veg" ? "#6f7f34" : "#7a4527"); m.material.color.copy(m.c0); o.meats.push(m); } });
    const x = (slot % 3 - 1) * 1.42, z = slot < 3 ? .5 : -.62; o.scale.setScalar(.6); o.visible = false; this.pats.push(o); this.props.add(o); g.tween(.4, (t) => { o.visible = true; o.position.set(x, .64 + 2.6 * (1 - t * t), z); }, () => { o.on = true; g.snd.hiss(.7, 3800, .05); for (let i = 0; i < 4; i++) this.steam(x, .9, z); }, wait);
  }
  flip(o) { const g = this.g; if (!o.on || o.air) return; o.air = true; g.snd.swoosh(); this.bun.eyes.look.set(o.position.x / 3, .8); const y = .64; g.tween(.62, (t) => { o.position.y = y + Math.sin(t * Math.PI) * 1.7 + (o.turned % 2 ? .18 * (1 - t) : .18 * t); o.rotation.x = Math.PI * (o.turned + t); }, () => { o.air = false; o.turned++; o.rotation.x = Math.PI * o.turned; g.snd.hiss(.8, 3600, .06); for (let i = 0; i < 6; i++) this.steam(o.position.x, .95, o.position.z); this.bun.eyes.joy = .8; if (this.pats.filter((q) => q.turned).length === 3) g.glow(); }); }
  // ---------- build
  step2(p) {
    const g = this.g; this.bunAt(-2.15, -.55, -4.6, .98); this.plate = new T.Group(); put(this.plate, slabPlate(1.5), "#ffffff", 0, 0, 0); put(this.plate, ring(1.38, .035, 44), "#ff8f7a", 0, .075, 0).rotation.x = Math.PI / 2; this.plate.position.set(1.05, 0, .15); p.add(this.plate); this.pile = new T.Group(); this.pile.position.set(1.05, .05, .15); p.add(this.pile);
    const keep = this.stack.map((l) => l.kindId); this.stack = []; this.capped = false; const own = [...new Set(this.got)], ids = [...own, ...LAYERS.map((l) => l[0]).filter((id) => !own.includes(id))];
    g.tray([...ids.map((id) => ({id, label: NAMES[id], icon: this.icon(id), drag: true, tap: () => this.add(id)})), {id: "top", label: "Top bun", icon: this.icon("top"), drag: true, tap: () => this.cap()}], {next: () => { if (!this.capped) this.cap(); g.after(this.stack.length > 1 ? .9 : .4, () => this.next()); }, nextLabel: "Feed Big Bun"});
    this.squash = 0; this.sv = 0; if (keep.length > 1) keep.forEach((id) => id !== "top" && this.add(id, true)); else this.add("bottom", true); this.frame(); if (!g.ord) this.ordered(); g.say("Stack it up! How tall can you go?");
    this.touch = (x, y) => { const h = touched(g, x, y, [this.pile, this.bun.root]); if (!h) return; if (h.o === this.bun.root) { this.bun.wave = .8; this.bun.eyes.joy = .8; g.snd.giggle(); } else { this.sv -= 3; g.snd.grow(); } };
  }
  height() { return this.stack.reduce((a, l) => a + l.h, 0); }
  frame() { const h = Math.max(4.2, this.height() * this.scaleTo() + 1.4); this.g.view([-.35, h / 2 - .55, 0], [0, .3, 1], [7.0, h]); }
  scaleTo() { return clamp(5.6 / Math.max(1, this.height()), .3, .74); }
  add(id, quiet) {
    const g = this.g; if (this.stack.length >= 42) { g.say("Wow! It touches the sky! Big Bun can't wait!"); g.glow(); return; } const top = this.capped ? this.stack.pop() : null, y = this.height(), l = copy("layer", id); l.ty = y; l.vy = 0; l.off = rand(-.07, .07); l.oz = rand(-.05, .05); l.rotation.y = rand(0, 6.28); l.position.set(l.off, quiet ? y : y + 4.5, l.oz); l.land = quiet; this.pile.add(l); this.stack.push(l); if (top) { this.stack.push(top); top.ty = this.height() - top.h; top.vy = 6; top.land = false; }
    if (!quiet) { g.snd.swoosh(); this.bun.eyes.look.set(.9, clamp(y * .25 - .3, -.4, 1)); const n = this.stack.filter((q) => PATTY.includes(q.kindId)).length; if (PATTY.includes(id)) { g.word(MANY[n] || (NUM[n] ? NUM[n] + "!" : "Wow!")); g.tick(n); g.number(n, new T.Vector3(2.5, y * this.pile.scale.x + .8, .3)); } else g.word(NAMES[id]); if (this.stack.length === 7) { this.bun.wave = 1.2; } if (this.stack.length === 4) g.glow(); if (this.stack.length === 12) g.say("It's ginormous! Big Bun loves it!"); }
    this.frame();
  }
  cap() { if (this.capped) { this.sv -= 3; return; } this.capped = true; const l = copy("layer", "top"); l.ty = this.height(); l.vy = 0; l.off = 0; l.oz = 0; l.position.set(0, l.ty + 4.5, 0); this.pile.add(l); this.stack.push(l); this.g.snd.swoosh(); this.g.word("Top bun!"); this.g.glow(); this.frame(); }
  // ---------- feed
  step3(p) {
    const g = this.g; this.bunAt(0, -.75, -4.75, 1.15); this.ate = false; let ids = this.stack.map((l) => l.kindId); if (ids.length < 2) ids = ["bottom", "patty", "cheese", "lettuce", "patty", "tomato", "top"]; if (ids[ids.length - 1] !== "top") ids.push("top"); this.stack = []; this.pile = new T.Group(); this.plate = new T.Group(); put(this.plate, slabPlate(1.45), "#ffffff"); p.add(this.plate, this.pile); let y = 0; for (const id of ids) { const l = copy("layer", id); l.position.set(rand(-.05, .05), y, 0); l.ty = y; l.off = l.position.x; l.oz = 0; l.land = true; y += l.h; this.pile.add(l); this.stack.push(l); }
    this.capped = true; const s = clamp(2.5 / y, .2, .6); this.pile.scale.setScalar(s); this.pile.position.set(0, .06, .75); this.plate.position.set(0, 0, .75); this.plate.scale.setScalar(Math.max(.5, s)); this.fixed = s; g.view([0, 1.35, -1], [0, .24, 1], [6.6, 5.4]);
    g.tray([{id: "feed", label: "Feed Big Bun", big: true, icon: this.list[3].icon, tap: () => this.feed()}, {id: "more", label: "Add more", icon: this.icon("lettuce"), tap: () => this.go(2)}, {id: "again", label: "New burger", icon: this.icon("top"), tap: () => { this.stack = []; this.got = []; this.go(2); }}, {id: "wheel", label: "Carnival", icon: g.icon("flag", flag, [0, -.3, 0]), tap: () => g.go("carnival")}], {});
    this.bun.want = .35; this.bun.eyes.look.set(0, -.7); if (!g.ord) this.ordered(); g.tick(ids.filter((q) => PATTY.includes(q)).length); g.say("Big Bun is hungry! Tap the burger!"); this.touch = (x, y) => { const h = touched(g, x, y, [this.pile, this.plate, this.bun.root]); if (h) this.feed(); };
  }
  feed() {
    const g = this.g; if (this.ate) { this.bun.hop = 1; this.bun.eyes.joy = 1; g.snd.giggle(); return; } this.ate = true; const L = [...this.stack].reverse(), n = L.length, gap = clamp(7 / n, .16, .5); g.busyFor(n * gap + 3); this.bun.want = 1.05; const m = this.bun.mouth(); g.idle = -99; let count = 0;
    L.forEach((l, i) => { g.after(.35 + i * gap, () => { const w = new T.Vector3(); l.getWorldPosition(w); const s0 = this.fixed; this.pile.remove(l); this.props.add(l); l.position.copy(w); l.scale.setScalar(s0); l.eaten = true; const p = l.kindId; g.tween(.4, (t) => { l.position.lerpVectors(w, m, t); l.position.y += Math.sin(t * Math.PI) * 1.1; l.scale.setScalar(Math.max(.01, Math.max(s0, .42) * (1 - t * .55))); l.rotation.x = t * 2; }, () => { this.props.remove(l); g.snd.pop(); this.bun.fat = Math.min(1, this.bun.fat + .07); g.burst(m, 4, ["#e8a14c", "#fff3d2", "#7cc142", "#ffb81f"], {s: .05}); if (PATTY.includes(p)) g.number(++count, m.clone().add(new T.Vector3(1.6, .9, .8))); }); }); });
    g.after(.35 + n * gap + .5, () => { this.bun.want = 0; this.bun.chew = 1.6; g.snd.hiss(.1, 1500, .12); g.snd.hiss(.1, 1300, .12, .35); g.snd.hiss(.1, 1500, .12, .7); });
    g.after(.35 + n * gap + 2.2, () => { this.bun.hop = 2.6; this.bun.eyes.joy = 2.4; g.snd.tada(); g.burst(new T.Vector3(0, 3.2, -2), 40); g.say(n > 14 ? "Yum! So big! Big Bun is full!" : "Yum! Big Bun loves your burger!"); this.stack = []; g.order(null); this.ask(); g.idle = 0; });
  }
  leave() { this.g.snd.release(); this.bun.want = 0; }
  down(x, y) { this.touch && this.touch(x, y); }
  tip() { return ["Tap a food", "Tap to flip it", "Tap to stack it", "Tap to feed Big Bun"][this.i]; }
  hint() { const w = (o) => o && o.getWorldPosition(new T.Vector3()); if (this.i === 0) return this.got.length > 5 ? "next" : w(this.spots[(this.got.length * 3 + 1) % 10]); if (this.i === 1) { const q = this.pats.find((o) => !o.turned && o.on); return q ? w(q) : "next"; } if (this.i === 2) return this.stack.length > 6 ? "next" : this.g.items[this.stack.length % 3]; return this.ate ? null : w(this.pile).add(new T.Vector3(0, .5, 0)); }
  step(dt) {
    const g = this.g, b = this.bun, to = this.bunTo; if (to) { const k = g.calm ? 1 : Math.min(1, dt * 5), r = b.root; r.position.x += (to[0] - r.position.x) * k; r.position.y += (to[1] - r.position.y) * k; r.position.z += (to[2] - r.position.z) * k; r.scale.setScalar(r.scale.x + (to[3] - r.scale.x) * k); } b.step(dt, g.calm);
    if (this.i === 0) { this.wob = Math.max(0, this.wob - dt * 2); this.basket.rotation.z = Math.sin(this.t * 22) * .07 * this.wob; this.spots.forEach((s, i) => { if (s.food && !s.wait) s.food.position.y = g.calm ? 0 : Math.max(0, Math.sin(this.t * 2.2 - i * .7)) ** 8 * .16; }); }
    if (this.i === 1) for (const o of this.pats) if (o.on && !o.air) { o.cook = Math.min(1.2, o.cook + dt * .16); for (const m of o.meats) m.material.color.copy(m.c0).lerp(m.c1, clamp(o.cook + o.turned * .2)); if (Math.random() < dt * 2.2) this.steam(o.position.x, .95, o.position.z, .1); }
    if (this.i === 2) {
      const s = this.scaleTo(), k = this.pile.scale.x + (s - this.pile.scale.x) * Math.min(1, dt * 5); this.sv += (-this.squash * 190 - this.sv * 9) * dt; this.squash += this.sv * dt; const q = clamp(this.squash, -.35, .3); this.pile.scale.set(k * (1 - q * .4), k * (1 + q), k * (1 - q * .4)); this.plate.scale.setScalar(Math.max(.62, k)); const n = this.stack.length;
      this.stack.forEach((l, i) => { if (!l.land) { l.vy -= 34 * dt; l.position.y += l.vy * dt; if (l.position.y <= l.ty) { l.position.y = l.ty; l.land = true; this.sv -= 2.6; g.snd.tap(); g.snd.hiss(.08, 700, .08); this.bun.eyes.joy = .4; } } else l.position.y += (l.ty - l.position.y) * Math.min(1, dt * 14); const h = l.ty / 9; l.position.x = l.off + (g.calm ? 0 : Math.sin(this.t * 1.5 - h * 1.2) * h * h * .16 * Math.min(1, n / 10)); l.rotation.z = g.calm ? 0 : -Math.cos(this.t * 1.5 - h * 1.2) * h * .02; });
    }
    if (this.i === 3 && !this.ate && !g.calm) this.pile.position.y = .06 + Math.max(0, Math.sin(this.t * 3)) ** 4 * .1;
  }
}
export function basket() { const g = new T.Group(), m = mat("#d9a05b", {r: .8}), d = mat("#b97f3f", {r: .85}); for (let j = 0; j < 4; j++) { const r = 1 + j * .035; put(g, ring(r, .075, 44), j % 2 ? m : d, 0, .1 + j * .14, 0, [1, .62, 1]).rotation.x = Math.PI / 2; } for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; put(g, pill(.05, .42, 8), i % 2 ? m : d, Math.cos(a) * 1.04, .3, Math.sin(a) * .65); } put(g, rod(1, 1, .06, 36), d, 0, .04, 0, [1, 1, .62]); for (const k of [-1, 1]) put(g, new T.TorusGeometry(.2, .055, 8, 20, Math.PI), m, k * 1.08, .56, 0).rotation.y = Math.PI / 2; const c = put(g, new T.CircleGeometry(.96, 36), mat("#ffd6d0", {r: .95}), 0, .09, 0); c.rotation.x = -Math.PI / 2; c.scale.y = .6; const b = new T.Group(); b.add(bake(g)); return b; }
export function flag() { const g = new T.Group(); put(g, rod(.05, .05, 2.2), "#fff6e4", 0, 0, 0); const cols = ["#ff6b57", "#fff6e4"]; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, c = put(g, new T.CylinderGeometry(.02, 1.1, 1, 3, 1, true, a, Math.PI / 4), mat(cols[i % 2], {two: 1, r: .8}), 0, .3, 0); } put(g, rod(1.08, 1.0, .8, 32), "#ffe0b0", 0, -.6, 0); for (let i = 0; i < 8; i++) put(g, soft(.2, .8, .06, .03), cols[0], Math.sin(i * .785) * 1.05, -.6, Math.cos(i * .785) * 1.05).rotation.y = i * .785; const s = put(g, soft(.6, .36, .03, .02), "#ffc531", .32, 1.0, 0); s.rotation.z = -.08; return g; }
