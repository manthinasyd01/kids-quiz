/* The buffet: the child fills the long table with anything (picked, typed or made up), then characters take a plate, walk along, help themselves and sit down to eat. The food never runs out. */
import {T, mat, put, ball, rod, ring, soft, turned, bake, back, pick, rand, paper, RAINBOW} from "./make.js";
import {touched} from "./place.js";
import {Tables, tableIcon} from "./tables.js";
import {everybody, headPic} from "./guest.js";
import {foodMenu, foodPic, title} from "./diner.js";
import {foodModel, foodById} from "./foods.js";
import {dine, how} from "../eat/eat.js";
import {Food, spoonful} from "../eat/food3.js";
const N = 8, TOP = .74, BZ = -1.85, SX = (i) => (i - (N - 1) / 2) * .8, ROOM = 5, WALK = -1.02;
const FILL = ["pizza", "fruit-salad", "sushi", "cupcake", "spaghetti", "salad", "watermelon", "donut", "samosa", "tacos", "strawberries", "rainbow-cake", "sandwich", "biryani", "pancakes", "nuggets", "jelly", "gyoza", "orange-juice", "milkshake", "chicken-nuggets", "macarons", "cookie", "broccoli"];
const isDrink = (w) => !!(w.food && /^(drink|mug)$/.test(w.food.kind));
export const buffetIcon = () => { const g = new T.Group(); put(g, soft(2.6, .1, 1, .05), "#fff6e4", 0, .5, 0); put(g, soft(2.5, .5, .9, .06), "#7b5cff", 0, .22, 0); [["cupcake", -.8], ["pizza", 0], ["watermelon", .8]].forEach(([id, x]) => { const f = foodModel(foodById(id)); f.scale.setScalar(.36); f.position.set(x, .56, 0); g.add(f); }); return g; };
export class Buffet extends Tables {
  constructor(g) {
    super(g, [1.0, .62, 1.0]); const still = new T.Group(), P = (...a) => put(still, ...a), W = N * .8 + .3; P(soft(W, .07, .86, .03), "#fff6e4", 0, TOP - .035, BZ); P(soft(W - .1, .66, .76, .04), "#7b5cff", 0, .35, BZ);
    for (let i = 0; i < 16; i++) P(new T.CircleGeometry(W / 32, 16, Math.PI, Math.PI), mat(i % 2 ? "#ffd23f" : "#ff7ab8", {two: 1, r: .8}), -W / 2 + (i + .5) * W / 16, TOP - .06, BZ + .435); for (let i = 0; i < N; i++) P(turned([[0, 0], [.2, 0], [.3, .03], [.29, .04], [.19, .015], [0, .015]], 28), "#ffffff", SX(i), TOP, BZ); for (let i = 0; i < 4; i++) P(turned([[0, 0], [.13, 0], [.19, .02], [.12, .012], [0, .012]], 22), "#dff4ff", -W / 2 - .32, .62 + i * .018, BZ + .1); P(rod(.22, .22, .04, 24), "#ffc531", -W / 2 - .32, .6, BZ + .1); P(rod(.04, .07, .6, 12), "#ffc531", -W / 2 - .32, .3, BZ + .1); const b = bake(still); b.children.forEach((o) => { o.receiveShadow = true; }); this.scene.add(b);
    this.pads = Array.from({length: N}, (_, i) => { const o = new T.Mesh(new T.BoxGeometry(.78, .62, .8), new T.MeshBasicMaterial({transparent: true, opacity: 0, depthWrite: false})); o.position.set(SX(i), TOP + .25, BZ); this.scene.add(o); return o; }); this.dishes = Array(N).fill(null); this.open = false;
  }
  wide() { this.g.view([0, .72, -.35], [0, .5, 1], [8.5, 3.4]); }
  start() {
    const g = this.g; g.steps([], 0); this.wide(); const L = Array.isArray(g.data.buffet) ? g.data.buffet : []; L.slice(0, N).forEach((q, i) => { if (!q) return; const w = q.mine ? {mine: q.mine} : foodById(q.id) ? {food: foodById(q.id), look: q.look || {}} : null; if (w) this.lay(i, w, i * .08, true); }); this.setup(this.dishes.some(Boolean) ? "Change the food, or open the buffet!" : "Tap a plate and pick some food!");
  }
  keep() { const g = this.g; g.data.buffet = this.dishes.map((d) => d ? d.w.mine ? {mine: d.w.mine} : {id: d.w.food.id, look: d.w.look || {}} : null); g.save(); }
  /* ---------- filling the table */
  setup(say) {
    const g = this.g; this.open = false; g.mid(""); g.order(null); const full = this.dishes.every(Boolean);
    g.tray([{id: "food", label: full ? "Change a food" : "Add food", big: true, icon: g.icon("fd-cupcake", () => foodModel(foodById("cupcake")), [.5, -.35, 0], 150), tap: () => this.choose(this.free())}, {id: "all", label: "Fill it for me", big: true, icon: g.icon("m-b8", buffetIcon, [.35, -.3, 0], 240), tap: () => this.fillAll()}, {id: "open", label: "Open it!", big: true, icon: g.icon("m-t", tableIcon, [.35, -.3, 0], 240), tap: () => this.opening()}, {gap: 1}, {id: "clear", label: "Clear it", icon: g.icon("bf-plate", () => { const q = new T.Group(); put(q, turned([[0, 0], [.75, 0], [1.1, .1], [1.05, .14], [.7, .05], [0, .05]], 40), "#ffffff"); put(q, ring(.95, .03, 40), "#ff8f7a", 0, .1, 0).rotation.x = Math.PI / 2; return q; }, [.7, 0, 0]), tap: () => { this.dishes.forEach((d, i) => d && this.lift(i)); g.snd.swoosh(); this.keep(); this.setup("All clear! Tap a plate."); }}]); if (say) g.say(say);
  }
  free() { const i = this.dishes.findIndex((d) => !d); return i < 0 ? this.turnI = ((this.turnI ?? -1) + 1) % N : i; }
  choose(i) { const g = this.g; this.slot = i; g.tray([]); foodMenu(this, false, "the buffet", 0, (w) => { g.mid(""); if (w.blank) return this.invent(null, w, (m) => this.added(i, m)); this.added(i, w); }, () => this.setup("Tap a plate and pick some food!")); g.say("What goes on the buffet?"); }
  added(i, w) { const g = this.g; this.lay(i, w); this.keep(); const n = this.dishes.filter(Boolean).length; this.setup(n === N ? "The buffet is full! Open it!" : n > 2 ? `${title(w)}! Add more, or open it!` : `${title(w)}! What else?`); }
  lay(i, w, wait = 0, quiet) { const g = this.g; this.lift(i); const f = w.mine ? foodModel(w.mine) : foodModel(w.food, {...w.look, size: Math.min(1.25, (w.look && w.look.size) || 1)}), s = w.food && /^(drink|mug)$/.test(w.food.kind) ? .27 : .31; f.traverse((o) => { o.castShadow = false; }); this.scene.add(f); const d = this.dishes[i] = {w, f, s, hop: 0}; f.scale.setScalar(.001); f.position.set(SX(i), TOP + .012, BZ); g.tween(.45, (t) => { if (this.dishes[i] !== d) return; f.scale.setScalar(Math.max(.001, back(t)) * s); f.position.y = TOP + .012 + (1 - t) * .7; }, () => { if (!quiet) g.snd.tap(); }, wait); if (!quiet) g.snd.pop(); }
  lift(i) { const d = this.dishes[i]; if (d) { this.bin(d.f); this.dishes[i] = null; } }
  fillAll() { const g = this.g, has = new Set(this.dishes.filter(Boolean).map((d) => d.w.food && d.w.food.id)), L = FILL.filter((id) => foodById(id) && !has.has(id)).sort(() => Math.random() - .5), empty = this.dishes.map((d, i) => d ? -1 : i).filter((i) => i >= 0); (empty.length ? empty : this.dishes.map((_, i) => i)).forEach((i, k) => this.lay(i, {food: foodById(L[k % L.length]), look: {}}, k * .12, k > 0)); this.keep(); this.setup("So much food! Open the buffet!"); }
  /* ---------- open: people come and help themselves */
  opening() { const g = this.g; if (!this.dishes.some(Boolean)) this.fillAll(); this.open = true; g.snd.tada(); g.burst(new T.Vector3(0, 1.9, BZ + .6), 26, RAINBOW, {s: .035, v: 1.8, up: 1.8, g: -4}); if (!this.folk.some((r) => !r.gone)) { const all = everybody(g), own = all.filter((o) => o.own).sort(() => Math.random() - .5), rest = all.filter((o) => !o.own).sort(() => Math.random() - .5); [...own, ...rest].slice(0, 3).forEach((o, i) => this.enter(o, i * 2.2)); } else this.folk.filter((r) => r.sat && !r.busy && !r.gone).forEach((r, i) => g.after(i * 1.4, () => this.again(r))); this.home("The buffet is open! Tap somebody to come in."); }
  home(say) {
    const g = this.g; if (!this.open) return this.setup(say); g.mid(""); const all = everybody(g).slice(0, 30), here = (o) => this.folk.find((r) => r.o.id === o.id && !r.gone), marks = () => g.items.forEach((it) => { if (it.b && it.o) it.b.setAttribute("aria-pressed", String(!!here(it.o))); });
    g.tray([{id: "change", label: "Change the food", big: true, icon: g.icon("fd-cupcake", () => foodModel(foodById("cupcake")), [.5, -.35, 0], 150), tap: () => this.setup("Tap a plate to change the food.")}, {gap: 1}, ...all.map((o) => ({id: "w" + o.id, o, label: o.name, on: !!here(o), icon: headPic(g, o), tap: () => { const r = here(o); if (r) return this.again(r); this.enter(o); g.word(`Come in, ${o.name}!`); marks(); }}))]); if (say) g.say(say);
  }
  seatFree() { const used = this.folk.filter((r) => !r.gone).map((r) => r.i); return [2, 0, 5, 3, 1, 4].find((k) => !used.includes(k)); }
  enter(o, wait = 0) {
    const g = this.g; if (this.folk.filter((r) => !r.gone).length >= ROOM) { const old = this.folk.find((r) => !r.gone && r.sat && !r.busy); if (!old) { g.word("Wait for a chair!"); return; } this.go(0, old); } const i = this.seatFree(); if (i === undefined) return; const r = this.body(o, i); r.w.position.set(-5.6, 0, WALK); r.busy = true; g.after(wait, () => this.helpYourself(r)); return r;
  }
  again(r) { if (r.busy || r.gone) { r.f.face.happy(1); this.g.snd.giggle(); return; } if (r.f.meal) r.f.meal.stop(); r.busy = true; r.sat = false; this.g.word(`More for ${r.name}!`); r.f.act("walk"); if (r.plate) { this.bin(r.plate); r.plate = null; } this.helpYourself(r); }
  /* walk to a place, looking where they go */
  walk(r, x, z, done) { const g = this.g, a = r.w.position.clone(), d = Math.hypot(x - a.x, z - a.z); if (r.gone) return; if (d > .02) r.w.rotation.y = Math.atan2(x - a.x, z - a.z); r.f.act("walk"); g.tween(g.calm ? .05 : Math.max(.15, d / 1.7), (t) => { if (!r.gone) r.w.position.set(a.x + (x - a.x) * t, a.y * Math.max(0, 1 - t * 5), a.z + (z - a.z) * t); }, () => { if (!r.gone) done(); }); }
  helpYourself(r) {
    const g = this.g, on = this.dishes.map((d, i) => d ? i : -1).filter((i) => i >= 0), plan = on.sort(() => Math.random() - .5).slice(0, 3).sort((a, b) => a - b); r.took = []; r.plan = plan; const lane = WALK + (r.i % 3) * .1, hold = r.plate = this.tray0(); hold.visible = false; r.w.add(hold); const H0 = r.f.d.L + r.f.d.Th * .42; hold.position.set(0, H0, r.f.d.tr + .2); hold.scale.setScalar(.19);
    const take = () => { const k = r.plan.shift(); if (k === undefined || !this.dishes[k]) { if (r.plan.length) return take(); return this.toSeat(r); } this.walk(r, SX(k), lane, () => { const d = this.dishes[k]; r.f.act("idle"); r.w.rotation.y = Math.PI * .84; if (!d) return take(); g.after(.25, () => { if (r.gone) return; d.hop = 1; const p = this.portion(d.w, r.took.length); r.took.push(d.w); hold.add(p); const from = hold.worldToLocal(new T.Vector3(SX(k), TOP + .35, BZ)), to = p.position.clone(); g.snd.pop(); g.tween(.4, (t) => { p.position.lerpVectors(from, to, t); p.position.y += Math.sin(t * Math.PI) * .3; }); r.f.face.happy(.8); }); g.after(1.0, take); }); };
    this.walk(r, -N * .4 - .25, lane, () => { hold.visible = true; g.snd.tap(); take(); });
  }
  /* a small plate, one unit from the middle to the edge like every other food (size: how big it is in the room) */
  tray0() { const g = new T.Group(), q = new T.Group(); put(q, turned([[0, 0], [.65, 0], [1, .125], [.95, .16], [.6, .06], [0, .06]], 30), "#ffffff").userData.dish = 1; put(q, ring(.85, .03, 30), "#ff8f7a", 0, .12, 0).userData.dish = 1; q.children[1].rotation.x = Math.PI / 2; const b = bake(q); b.children.forEach((o) => { o.castShadow = false; }); g.add(b); return g; }
  /* a small helping of the real food: one piece of it, a spoonful, or a little cup */
  portion(w, n) {
    const m = w.mine ? foodModel(w.mine) : foodModel(w.food, w.look), g = new T.Group(), a = n * 2.1 + .5, drink = isDrink(w); g.userData.piece = n + 1; g.userData.w = w; if (drink) { m.traverse((o) => { o.userData.glass = o.userData.dish; o.userData.dish = 1; o.castShadow = false; }); m.scale.setScalar(.34); g.add(m); g.drink = m; }
    else { const h = how(m.userData.food), F = new Food(m, h, new T.Vector3(0, 0, -1)); let q; if (h.mode === "level" || F.eat.some((p) => p.o) || !F.eat.length) { F.levels(4); q = spoonful(F); } else { const C = h.mode === "hold" ? [F.clusters().filter((c) => c.wide > .2).sort((x, y) => y.hi.y - x.hi.y)[0] || F.clusters()[0]] : F.clusters(); q = F.join(C.flatMap((c) => c.l.map((p) => F.mesh(p)))); } const box = new T.Box3().setFromObject(q), sz = box.getSize(new T.Vector3()), k = .62 / Math.max(sz.x, sz.z, sz.y * .8), c = box.getCenter(new T.Vector3()), v = new T.Group(); v.add(q); q.position.sub(new T.Vector3(c.x, box.min.y, c.z)); v.scale.setScalar(k); v.traverse((o) => { o.castShadow = false; }); g.add(v); g.hand = h.mode === "hold"; this.bin(m); }
    g.position.set(Math.cos(a) * .4, .07, Math.sin(a) * .4); return g;
  }
  toSeat(r) {
    const g = this.g, q = r.q, x1 = q.p.x + q.s * .3; this.walk(r, x1, WALK + .45, () => this.walk(r, x1, q.p.z + .05, () => { r.f.act("sit"); const a = r.w.position.clone(), ra = r.w.rotation.y, H = r.plate, wp = H.getWorldPosition(new T.Vector3()), to = new T.Vector3(q.p.x - q.s * .43, .625, this.tz[q.t] + .17); r.w.remove(H); this.scene.add(H); H.position.copy(wp); H.scale.setScalar(.23); g.tween(.45, (t) => { r.w.position.lerpVectors(a, q.p, t); r.w.rotation.y = ra + (q.r - ra) * t; H.position.lerpVectors(wp, to, t); }, () => { r.sat = true; g.snd.tap(); this.eatUp(r); }); }));
  }
  /* the food first, with a fork, or with the fingers if it is all finger food. Then the drinks */
  eatUp(r) {
    const g = this.g, H = r.plate, L = H.children.filter((p) => p.userData.w), cups = L.filter((p) => p.drink), food = L.filter((p) => !p.drink), o = {scene: this.scene, calm: g.calm, onPick: () => g.snd.tap(), onSip: () => g.snd.hiss(.14, 520, .05), onBite: (i, m) => { g.snd.hiss(.07, 1400, .06); if (r.f.meal && r.f.meal.how.mode !== "drink") this.crumbs(m); }}, hand = food.every((p) => p.hand);
    const sip = () => { const c = cups.shift(); if (r.gone) return; if (!c) return done(); c.drink.traverse((q) => { q.userData.dish = q.userData.glass; }); dine(r.f, c.drink, {...o, bites: 2, how: {tool: "drink", mode: "drink"}, onDone: sip}); }, done = () => { if (r.gone) return; r.busy = false; r.hop = 1; r.f.face.happy(2.2); g.snd.sparkle(); g.burst(new T.Vector3(r.w.position.x, 1.7, r.w.position.z + .2), 12, RAINBOW, {s: .03, v: 1, up: 1.4, g: -4}); if (r.took[0] && this.open && !g.root.querySelector(".ck-order")) g.say(`Yum! ${r.name} loved the ${title(pick(r.took)).toLowerCase()}!`); };
    if (food.length) dine(r.f, H, {...o, bites: Math.max(3, food.length), how: hand ? {tool: "hand", mode: "hold"} : {tool: "fork", mode: "sweep"}, onDone: sip}); else sip();
  }
  go(i, r) { if (r.f.meal) r.f.meal.stop(); if (r.plate) { this.bin(r.plate); r.plate = null; } super.go(i, r); }
  back() { if (this.making) { this.making = false; this.scene.remove(this.turn); this.turn = null; this.g.snd.tap(); this.wide(); this.setup("Tap a plate and pick some food!"); return true; } if (this.g.root.querySelector(".ck-order")) { this.g.snd.tap(); this.setup("Tap a plate and pick some food!"); return true; } return false; }
  down(x, y) {
    const g = this.g; if (this.making) return g.snd.grow(); if (g.root.querySelector(".ck-order")) return; const L = this.folk.filter((r) => r.sat && !r.gone), h = touched(g, x, y, [...L.map((r) => r.w), ...this.pads]); if (!h) return; const r = L.find((q) => q.w === h.o); if (r) return this.open ? this.again(r) : r.f.face.happy(1); const k = this.pads.indexOf(h.o); if (!this.open) return this.choose(k); const d = this.dishes[k]; if (!d) return this.setup("Tap a plate and pick some food!") || this.choose(k); d.hop = 1; g.word(title(d.w));
    /* while somebody is at the table, tapping a dish puts it on their plate */
    const at = this.folk.find((q) => q.busy && !q.sat && !q.gone && q.plan && q.took.length + q.plan.length < 5 && !q.plan.includes(k)); if (at) at.plan.push(k); else g.snd.pop();
  }
  hint() { if (this.making) return this.g.items[2]; if (this.g.root.querySelector(".ck-order")) return null; if (this.open) return this.g.items[2] || null; const n = this.dishes.filter(Boolean).length; return n > 2 ? this.g.items[2] : this.pads[this.dishes.findIndex((d) => !d)].position.clone(); }
  tip() { return this.making ? "Pick one you like" : this.open ? "Tap somebody to come in" : this.dishes.filter(Boolean).length > 2 ? "Open the buffet" : "Tap a plate"; }
  step(dt) { super.step(dt); this.dishes.forEach((d) => { if (d && d.hop > 0) { d.hop = Math.max(0, d.hop - dt * 2.2); d.f.position.y = TOP + .012 + Math.sin(d.hop * Math.PI) * .09; } }); }
}
