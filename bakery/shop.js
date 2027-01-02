/* The shop: your bakes on the stand, and customers who walk in and ask for something. Whatever you give them, they are glad to have it. */
import {T, Clay, paint, turned, ball, rope, TAU, flat, SHAPES} from "./clay.js";
import {soft} from "../3d/kit.js";
import {pick, rand, RAINBOW} from "../cooking/make.js";
import {nextGuest, guestOf, faceOf, everybody} from "../cooking/guest.js";
import {dine, carrySpot} from "../eat/eat.js";
import {shopRoom, stand} from "./puff.js";
import {make, bin, fresh, KINDS, nameOf, aName, BIT_IDS, tierY, BITS, tidy} from "./bakes.js";
const has = (c, ...ids) => c.t.some((t) => ids.includes(BIT_IDS[t[0]])), cut = (c, id) => c.k === "cookie" && c.c.some((q) => q[0] === id);
const seven = (...ids) => [[0, 0], ...Array.from({length: 6}, (_, i) => [Math.cos(i / 6 * TAU) * .86, Math.sin(i / 6 * TAU) * .86])].map(([x, z], i) => [ids[i % ids.length], x, z, 0, [4, 1, 7, 3, 8, 2, 5][i]]);
const on = (id, y, n = 5, r = .6) => Array.from({length: n}, (_, i) => [BIT_IDS.indexOf(id), Math.round(Math.cos(i / n * TAU + .5) * r * 100), Math.round(y * 100), Math.round(Math.sin(i / n * TAU + .5) * r * 100), 0, 100, 0, i * 60]);
const Y1 = .69, Y2 = .08 + tierY(2) + .055;
/* [what they ask for, a picture of it, is this it?] */
export const WISHES = [
  ["a chocolate cake", {k: "cake", f: ["choc"], i: 9}, (c) => c.k === "cake" && (c.f.includes("choc") || c.i === 9)], ["a heart cake", {k: "cake", s: "heart", i: 1}, (c) => c.k === "cake" && c.s === "heart"], ["something pink", {k: "donut", i: 1}, (c) => c.i === 1 || c.f.includes("straw") || c.f.includes("beet")],
  ["a cake with cherries on top", {k: "cake", i: 0, t: on("cherry", Y1)}, (c) => c.k === "cake" && has(c, "cherry")], ["some bread", {k: "bread", s: "loaf"}, (c) => c.k === "bread"], ["a hedgehog made of bread", {k: "bread", s: "hedgehog", f: ["brown"]}, (c) => c.k === "bread" && c.s === "hedgehog"],
  ["star cookies", {k: "cookie", c: seven("star")}, (c) => cut(c, "star")], ["dinosaur cookies", {k: "cookie", c: seven("dino")}, (c) => cut(c, "dino")], ["cat cookies", {k: "cookie", c: seven("cat")}, (c) => cut(c, "cat")], ["a rainbow doughnut", {k: "donut", i: 11}, (c) => c.k === "donut" && c.i === 11], ["a doughnut", {k: "donut", i: 9}, (c) => c.k === "donut"],
  ["a cherry pie", {k: "pie", r: ["cherry"]}, (c) => c.k === "pie" && c.r.includes("cherry")], ["a smiley pie", {k: "pie", s: "face", r: ["straw"]}, (c) => c.k === "pie" && c.s === "face"], ["a blue cupcake", {k: "cup", i: 7}, (c) => c.k === "cup" && (c.i === 7 || c.f.includes("sky"))], ["a cupcake", {k: "cup", i: 6, c: 2}, (c) => c.k === "cup"],
  ["a birthday cake with candles", {k: "cake", i: 0, n: 2, t: on("candle", Y2, 5, .5)}, (c) => c.k === "cake" && has(c, "candle")], ["a very tall cake", {k: "cake", n: 4, i: 8}, (c) => c.k === "cake" && c.n > 2], ["a pretzel", {k: "bread", s: "pretzel"}, (c) => c.s === "pretzel"], ["a croissant", {k: "bread", s: "croissant"}, (c) => c.s === "croissant"], ["a turtle made of bread", {k: "bread", s: "turtle", f: ["spin"]}, (c) => c.k === "bread" && c.s === "turtle"],
  ["something with strawberries", {k: "cake", i: 1, t: on("berry", Y1)}, (c) => has(c, "berry") || (c.r || []).includes("straw") || c.f.includes("straw")], ["something with googly eyes", {k: "donut", i: 5, t: on("eyes", .6, 1, .55)}, (c) => has(c, "eyes")], ["the silliest cake you can make", {k: "cake", s: "cloud", n: 3, i: 11, t: on("eyes", 1.5, 1, .2)}, (c) => c.k === "cake"], ["a surprise", {k: "cup", i: 11, c: 4, s: "cloud"}, () => true],
];
/* thank yous: just what they asked for, or a nice surprise */
export const YES = ["That's just what I wanted! Thank you!", "Wow, it's perfect! Thank you!", "Yes! That's the one! Thank you!"], ALSO = ["Ooh! What a lovely surprise!", "Yum! Thank you!", "I love it! Thank you!"];
export const kindPics = (g) => Object.entries({cake: {i: 1, n: 2, t: on("cherry", Y2, 4, .5)}, cup: {i: 0, f: ["choc"], c: 0, t: []}, cookie: {c: seven("star", "heart", "cat")}, bread: {s: "loaf"}, donut: {i: 1, t: on("spr", .59, 7, .64)}, pie: {r: ["cherry"]}}).map(([k, o]) => ({k, icon: g.pic({k, ...o}, "kind-" + k)}));

const HAND = ["cup", "donut", "cookie", "croissant", "pretzel", "scroll", "baguette", "loaf", "cob", "plait", "hedgehog", "turtle", "bear"];
export class Shop {
  constructor(g) { this.g = g; const s = this.scene = new T.Scene(); s.background = new T.Color("#8db4ee"); g.stage.light(s, {size: 7, look: [0, .3, -.5], ground: "#ffe6d8"}); this.t = 0; this.page = 0; this.items = []; this.eaters = []; this.people = new T.Group(); s.add(this.people); this.ringT = 0; }
  start(arg) {
    const g = this.g; if (arg && arg.card) { const L = g.data.shelf; if (arg.at !== undefined && L[arg.at]) L[arg.at] = arg.card; else L.unshift(arg.card); if (L.length > g.MAX) L.length = g.MAX; g.save(); if (arg.at !== undefined) this.want = arg.at; }
    if (!arg) { const i = g.data.shelf.findIndex((c) => g.api.wants(c)); if (i >= 0) { this.want = i; g.after(1.2, () => { const it = this.items.find((q) => q.at === i); if (it && !this.sel) this.look(it); }); } }
    this.shape(); if (this.want) { this.page = Math.floor(this.want / this.per); } this.fill(); const c = g.cust;
    if (c) this.enter(c.o, c.w, true); else g.after(arg ? 2.2 : .8, () => this.next());
    if (arg && arg.card) { const it = this.items.find((q) => q.card === arg.card); if (it) { const p = it.m.position.clone(); it.busy = true; g.tween(.7, (t) => { it.m.position.set(p.x, p.y + 2.6 * (1 - t) * (1 - t), p.z); }, () => { it.busy = false; it.pop = 1; g.snd.sparkle(); g.burst(p.clone().add(new T.Vector3(0, .8, .3)), 22); }); this.new = it; } if (!c) g.say("Look what you made!"); else g.after(.1, () => g.say(`It's ready! ${c.o.name} can't wait to see it.`, {face: c.face, want: c.pic, spoken: "It's ready! Somebody can't wait to see it."})); }
    else if (!c) g.say("Welcome to Puff's Bakery!"); this.home(); g.api.pics(g.data.shelf.filter((q) => !q.x).map((q) => [q, () => g.pic(q), q.w || nameOf(q).replace(/^./, (x) => x.toUpperCase())]));
  }
  /* four across on a wide screen, three on a tall one */
  shape() {
    const g = this.g, f = g.stage, tall = f.W / f.H < 1.05, cols = tall ? 3 : 4, rows = tall && f.H > 620 ? 3 : 2; if (this.cols === cols && this.rows === rows) return; const again = !!this.cols; this.cols = cols; this.rows = rows; this.per = cols * rows; for (const o of [this.st, this.room]) if (o) { this.scene.remove(o); o.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); if (m.material.map) { m.material.map.dispose(); m.material.dispose(); } } }); }
    this.st = stand(cols, rows); this.room = shopRoom(rows > 2 ? 1 : 0); this.scene.add(this.st, this.room); this.people.position.set(0, rows > 2 ? .42 : .02, this.st.back + 2.85); this.wide(true); if (again) { this.page = 0; this.fill(); }
  }
  fill() { const g = this.g, L = g.data.shelf, pages = Math.max(1, Math.ceil(L.length / this.per)); this.page = Math.min(this.page, pages - 1); this.items.forEach((i) => bin(i.m)); this.items = L.slice(this.page * this.per, (this.page + 1) * this.per).map((card, i) => { const m = make(card, {small: true}), p = this.st.spots[i]; m.scale.setScalar(card.k === "cup" ? .68 : card.k === "cake" && card.n > 2 ? .5 : .58); m.position.copy(p); this.scene.add(m); return {card, m, p, at: this.page * this.per + i}; }); g.sides(this.page > 0 ? () => { this.page--; this.fill(); this.home(); } : null, this.page < pages - 1 ? () => { this.page++; this.fill(); this.home(); } : null); }
  /* every bake on the stand, and whoever is waiting, as a button too */
  marks() { const g = this.g, c = g.cust; g.spots([...(this.cust && c ? [{label: `${c.o.name} is waiting. Hear what they want again`, at: new T.Vector3(0, this.people.position.y + 1.95, this.people.position.z - 3.7), r: .8, tap: () => this.ask()}] : []), ...this.items.map((it) => ({label: aName(it.card).replace(/^./, (x) => x.toUpperCase()) + (it.card.w ? `, with a sign that says ${it.card.w}` : ""), at: it.p.clone().add(new T.Vector3(0, .35, 0)), r: .72, tap: () => { if (!it.busy) this.look(it); }}))]); }
  ask() { const g = this.g; this.cust.happy(1); g.snd.giggle(); if (g.cust) g.say(`I'd like ${g.cust.w[0]}, please!`, {face: g.cust.face, want: g.cust.pic}); }
  /* starting something else: what was half made goes on the stand as it is, so nothing is lost. Gives how far the others moved along */
  stash() { const D = this.g.data, n = D.now, L = D.shelf; if (!n) return 0; delete D.now; const c = tidy(n.card); if (!c) return 0; if (n.at !== undefined && L[n.at]) { L[n.at] = c; this.g.save(); return 0; } L.unshift(c); if (L.length > this.g.MAX) L.length = this.g.MAX; this.g.save(); return 1; }
  home() { const g = this.g; this.sel = null; this.marks(); const D = g.data.now; g.tray([...(D ? [{id: "now", label: "Finish it", aria: `Finish it: ${nameOf(D.card)}`, icon: g.pic(D.card, "now" + JSON.stringify(D.card)), big: true, tap: () => { g.snd.pop(); g.go("bench", {card: D.card, at: D.at, i: D.i, raw: !D.baked}); }}, {gap: true}] : []), ...kindPics(g).map(({k, icon}) => ({id: k, label: KINDS[k].n, aria: "Bake: " + KINDS[k].n, icon, big: true, tap: () => { g.snd.pop(); this.stash(); g.go("bench", {k}); }}))]); }

  /* ---- customers */
  next() { const g = this.g; if (this.cust) return; const o = nextGuest(g, 0); if (!o) return; const W = WISHES.filter((w) => w !== g.lastWish), w = g.lastWish = pick(W); this.enter(o, w); }
  enter(o, w, there) {
    const g = this.g, v = guestOf(g, this.people, o, there ? 0 : .01, .95), pic = g.pic(w[1]), face = faceOf(g, o), words = `I'd like ${w[0]}, please!`; if (there) { v.here = 1; } else { this.ringT = 1; g.snd.sparkle(); } this.cust = v; g.cust = {o, w, pic, face, words: `${o.name}: ${words}`, line: words}; if (!there) g.after(g.calm ? .1 : 1.1, () => { if (this.cust === v) g.say(words, {face, want: pic, spoken: words}); }); else g.say(words, {face, want: pic, spoken: words});
    if (this.sel) this.look(this.sel); else this.marks();
  }
  /* a bake was tapped: it hops forward and you choose what to do with it */
  look(it) {
    const g = this.g, c = g.cust; this.sel = it; it.pop = 1; g.snd.pop(); const n = nameOf(it.card), icon = g.pic(it.card, "on-" + it.at + JSON.stringify(it.card).length + (it.card.w || "")), L = [];
    if (this.cust && c) L.push({id: "give", label: `Give to ${c.o.name}`, big: true, icon, tap: () => this.give(it)}); L.push({id: "deco", label: "Decorate it", big: true, icon: g.bitPic("berry"), tap: () => { const n = this.stash(); g.go("bench", {card: g.data.shelf[it.at + n], at: it.at + n}); }}, {id: "eat", label: "Eat it!", big: true, svg: `<svg viewBox="0 0 66 62" aria-hidden="true"><circle cx="33" cy="31" r="27" fill="#ffd53f"/><circle cx="23" cy="24" r="4" fill="#2b2340"/><circle cx="43" cy="24" r="4" fill="#2b2340"/><path d="M17 34h32a16 16 0 0 1-32 0Z" fill="#8f2230"/><path d="M25 45q8-7 16 0-8 7-16 0Z" fill="#ff8c96"/></svg>`, tap: () => this.eat(it)}, {id: "back", label: "Put it back", big: true, svg: `<svg viewBox="0 0 66 62" aria-hidden="true"><path d="M8 46h50v7H8z" fill="#4a63b8"/><path d="M33 8v26M22 24l11 12 11-12" fill="none" stroke="#e23b4a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`, tap: () => { g.snd.tap(); this.home(); }}); g.tray(L); g.word(n[0].toUpperCase() + n.slice(1));
  }
  give(it) {
    const g = this.g, G = this.cust, c = g.cust; if (!G || this.giving) return; this.giving = true; const ok = c.w[2](it.card), small = ["cup", "donut", "cookie"].includes(it.card.k) || ["croissant", "pretzel", "scroll"].includes(it.card.s); this.home(); g.cust = null;
    /* it goes off in a copy: the one on the stand stays, so nothing a child made is ever lost by being kind */
    const m = make(it.card, {small: true}), s = it.m.scale.x, from = it.m.position.clone(), z = this.people.position.z - 3.7, face = new T.Vector3(0, this.people.position.y + 1.25, z + 1.15); m.scale.setScalar(s); m.position.copy(from); this.scene.add(m); g.snd.swoosh();
    const thanks = () => { G.happy(2.4); g.snd[ok ? "tada" : "giggle"](); g.burst(new T.Vector3(0, face.y + 1.4, z + .8), ok ? 34 : 20); const words = pick(ok ? YES : ALSO); g.say(words, {face: c.face}); g.after(3.4, () => { G.leave(); this.cust = null; this.old = G; this.giving = false; g.after(1.8, () => this.next()); }); };
    if (small) { this.feed(G, m, from, s, thanks); return; }
    const box = this.box(), at = new T.Vector3(0, this.st.spots[this.cols * (this.rows - 1)].y + .02, this.st.back + .55); box.g.position.copy(at); box.g.scale.setScalar(.01); this.scene.add(box.g); g.tween(.3, (t) => box.g.scale.setScalar(Math.max(.01, t * .52)));
    g.tween(.8, (t) => { m.position.lerpVectors(from, at, t); m.position.y += .05 + Math.sin(t * Math.PI) * 1.2; m.scale.setScalar(s * (1 - .5 * t)); }, () => { g.snd.tap(); g.tween(.35, (t) => { box.lid.position.y = 1.5 + 1.4 * (1 - t); box.lid.visible = true; }, () => { bin(m); g.snd.clip(); thanks(); g.after(1.3, () => { const a = box.g.position.clone(); g.tween(1.1, (t) => { box.g.position.set(a.x, a.y + Math.sin(t * Math.PI) * .5 + t * .4, a.z - t * 1.0); box.g.scale.setScalar(.52 - t * .1); }, () => { G.root.attach(box.g); this.boxG = box.g; }); }); }); }, .2);
  }
  box() { const g = new T.Group(), q = new Clay(), l = new Clay(), c = pick(["#ff8fc0", "#7fe0c8", "#ffd53f", "#9a7bff"]), w = 1.75, h = 1.45; for (const [x, z, a, b] of [[0, -w / 2, w, .06], [0, w / 2, w, .06], [-w / 2, 0, .06, w], [w / 2, 0, .06, w]]) q.add(new T.BoxGeometry(a, h, b), c, x, h / 2, z); q.add(new T.BoxGeometry(w, .06, w), c, 0, .03, 0); q.add(new T.BoxGeometry(.24, h + .01, w + .1), "#ffffff", 0, h / 2, 0, [1, 1, 1]); l.add(soft(w + .16, w + .16, .22, .08), c, 0, 0, 0, 1, [Math.PI / 2, 0, 0]); l.add(new T.BoxGeometry(.24, .24, w + .2), "#ffffff", 0, .0, 0); for (const s of [-1, 1]) l.add(ball(1, 16), "#ffffff", s * .26, .26, 0, [.28, .17, .13], [0, 0, s * .4]); l.add(ball(1, 12), "#ffffff", 0, .2, 0, .12); const lid = l.mesh(paint(.5)), b = q.l.filter((_, i) => i !== 5); q.l = b; q.add(new T.BoxGeometry(.24, h, .03), "#ffffff", 0, h / 2, w / 2 + .04); g.add(q.mesh(paint(.5)), lid); lid.visible = false; return {g, lid}; }
  wide(quick) { const g = this.g; g.view([0, this.rows > 2 ? 1.7 : 1.42, -.4], [0, this.rows > 2 ? .5 : .44, 1], [this.st.wide + .3, this.rows > 2 ? 6 : 4.75], quick); }
  /* somebody at the counter takes a bake on its plate and eats it standing up, bite by bite (eat/eat.js) */
  feed(who, m, from, s, done) {
    const g = this.g, q = who.f, size = who.k * q.d.hr * .52, to = carrySpot(q), y = this.people.position.y, z = this.people.position.z - 3.7, up = this.rows > 2 ? .5 : .8; to.y += up; who.upTo = up; g.view([who.home * .8, y + 1.7 + up * .75, z], [0, .3, 1], [4.6, 3.3]); g.tween(.75, (t) => { m.position.lerpVectors(from, to, t); m.position.y += Math.sin(t * Math.PI) * .7; m.scale.setScalar(s + (size - s) * t); }, () => { if (g.over || who.gone) return bin(m); const c = m.card || {}, hand = HAND.includes(c.k) || HAND.includes(c.s);
      dine(q, m, {scene: this.scene, calm: g.calm, carry: 1, bites: 4, how: hand ? {tool: "hand", mode: "hold", one: c.k !== "cookie", in: c.k === "cookie" ? "" : "#f8e6c0"} : {tool: "fork", mode: "sweep"}, onPick: () => g.snd.tap(), onBite: (i, p) => { g.snd.hiss(.09, 1400, .12); g.snd.hiss(.09, 1200, .1, .22); g.burst(p, 5, ["#e9b45e", "#d98a2b", "#fff3d2"], {s: .035, v: 1.1, up: 1.1}); }, onDone: () => { bin(m); who.upTo = 0; if (g.over) return; this.wide(); done(); }}); });
  }
  /* "Eat it!": one of the child's own people pops up next to the counter and eats it all */
  eat(it) {
    const g = this.g; if (it.busy) return; it.busy = true; const id = g.cust && g.cust.o.id, all = everybody(g).filter((o) => o.id !== id), o = all.find((q) => q.own) || pick(all), s = it.m.scale.x, m = make(it.card, {small: true}), from = it.m.position.clone(), D = g.data, i = D.shelf.indexOf(it.card);
    if (i >= 0) { D.shelf.splice(i, 1); if (D.now && D.now.at !== undefined) { if (D.now.at === i) delete D.now.at; else if (D.now.at > i) D.now.at--; } g.save(); } m.scale.setScalar(s); m.position.copy(from); this.scene.add(m); this.fill(); this.home(); g.snd.pop(); if (this.eater) this.eater.leave(); const v = this.eater = guestOf(g, this.people, o, this.cust || this.old ? (this.cols > 3 ? 2.5 : 1.75) : .02, .95); this.eaters.push(v);
    g.tween(.35, (t) => { m.position.y = from.y + t * .5; }); g.after(g.calm ? .1 : 1.25, () => { if (g.over || v.gone) return bin(m); this.feed(v, m, m.position.clone(), s, () => { g.snd.giggle(); g.word("Yum! All gone!"); v.happy(1.6); g.after(2.2, () => { v.leave(); if (this.eater === v) this.eater = null; }); }); });
  }

  down(x, y) { const g = this.g, h = g.hit(x, y, [...this.items.map((i) => i.m), this.cust && this.cust.root].filter(Boolean)); if (!h) return; if (this.cust && h.o === this.cust.root) return this.ask(); const it = this.items.find((i) => i.m === h.o); if (it && !it.busy) this.look(it); }
  match() { const c = this.g.cust; return c && this.cust && this.items.find((i) => c.w[2](i.card)); }
  hint() { const g = this.g; if (this.giving) return null; if (this.sel) return this.cust ? g.items[0] : g.items[1]; if (!this.cust) return null; const m = this.new && this.items.includes(this.new) ? this.new : this.match(); if (m) return m.m.position.clone().add(new T.Vector3(0, .5, .2)); const k = g.cust.w[1].k; return g.items.find((i) => i.id === k); }
  tip() { if (this.sel) return this.cust ? "Give it to them" : ""; const c = this.g.cust; return this.new || this.match() ? "Tap this one" : c ? `Bake ${KINDS[c.w[1].k].one}` : ""; }
  step(dt) {
    const g = this.g, k = g.calm ? 0 : 1; this.t += dt; if (this.cust) this.cust.step(dt); this.eaters = this.eaters.filter((v) => { v.step(dt); if (v.gone) this.people.remove(v.root); return !v.gone; }); if (this.old) { this.old.step(dt); if (this.old.gone) { this.people.remove(this.old.root); this.old = null; } }
    this.ringT = Math.max(0, this.ringT - dt * .8); this.room.bell.rotation.z = k * Math.sin(this.t * 22) * .5 * this.ringT; if (this.cust && !this.sel) this.cust.look(Math.sin(this.t * .7) * .5, -.35);
    for (const it of this.items) { if (it.busy) continue; it.pop = Math.max(0, (it.pop || 0) - dt * 1.8); const up = it === this.sel ? .28 : 0; it.lift = (it.lift || 0) + (up - (it.lift || 0)) * Math.min(1, dt * 9); it.m.position.y = it.p.y + it.lift + k * Math.sin(it.pop * Math.PI) * .22; it.m.rotation.y = it === this.sel ? it.m.rotation.y + k * dt * .9 : it.m.rotation.y * (1 - Math.min(1, dt * 5)); }
  }
  end() { for (const v of [this.cust, this.old]) if (v && v.f) { try { v.f.dispose(); } catch (e) {} } this.items.forEach((i) => bin(i.m)); this.g.wipe(this.scene); }
}
