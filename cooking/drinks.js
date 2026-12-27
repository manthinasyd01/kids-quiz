/* The drinks bar: milkshakes, smoothies, juices, fizzy drinks and a cafe corner. Pretend coffees are for teenage and grown-up customers, warm milky drinks for younger ones: it goes by who is being served. */
import {T, mat, put, rod, ball, soft, turned, bake, back, pick, rand, RAINBOW} from "./make.js";
import {Place, touched} from "./place.js";
import {nextGuest, guestOf, faceOf} from "./guest.js";
import {drinkModel} from "./foods.js";
const KINDS = {
  shake: {n: "Milkshake", k: "shake", f: [["Strawberry", "#ffb3c7"], ["Chocolate", "#a8703f"], ["Vanilla", "#fff0c4"], ["Banana", "#ffe08a"], ["Caramel", "#e0a860"], ["Mint", "#a9e6c8"], ["Blueberry", "#a9a4ea"], ["Bubblegum", "#8fd0ff"], ["Rainbow", "rainbow"]]},
  smooth: {n: "Smoothie", k: "shake", f: [["Mango", "#ffb02b"], ["Berry", "#a8508f"], ["Kiwi", "#8cc63f"], ["Peach", "#ffb98a"], ["Banana", "#ffe08a"], ["Pineapple", "#ffd84a"], ["Watermelon", "#f0606a"], ["Rainbow", "rainbow"]]},
  juice: {n: "Juice", k: "juice", f: [["Orange", "#ff9a2f"], ["Apple", "#f0c86a"], ["Grape", "#7a4aa8"], ["Watermelon", "#f0505a"], ["Pineapple", "#ffe04a"], ["Carrot", "#ff7a1f"], ["Pear", "#d5e07a"], ["Tropical", "#ff8f5a"]]},
  fizz: {n: "Fizzy drink", k: "fizz", f: [["Lemon", "#fff3a0"], ["Orange", "#ff8a1f"], ["Raspberry", "#e8356a"], ["Lime", "#a5dc5a"], ["Cola", "#5a2a1a"], ["Blue", "#3fa9f5"], ["Pink", "#ff9ac8"], ["Rainbow", "rainbow"]]},
  tea: {n: "Bubble tea", k: "pearls", f: [["Milk tea", "#d9b08a"], ["Taro", "#b9a0e0"], ["Strawberry", "#ffb3c7"], ["Mango", "#ffc14a"], ["Matcha", "#a9c46a"], ["Peach", "#ffb98a"]]},
  choc: {n: "Hot chocolate", k: "mug", cafe: 1, f: [["Milk chocolate", "#7a4527"], ["White chocolate", "#fff0d6"], ["Dark chocolate", "#4a2614"], ["Strawberry", "#e88aa0"], ["Caramel", "#b9743a"]]},
  baby: {n: "Babyccino", k: "mug", cafe: 1, young: 1, f: [["Vanilla", "#fff6ec"], ["Honey", "#f5dfae"], ["Strawberry", "#ffd0dc"], ["Cinnamon", "#ecd0b0"]]},
  milk: {n: "Warm milk", k: "mug", cafe: 1, young: 1, f: [["Plain", "#ffffff"], ["Honey", "#f8e6bd"], ["Banana", "#fff0b8"]]},
  latte: {n: "Latte", k: "mug", cafe: 1, old: 1, f: [["Vanilla", "#d3a679"], ["Caramel", "#c98f4f"], ["Hazelnut", "#b98660"], ["Mocha", "#8a5a3a"], ["Coconut", "#dcbd98"]]},
  iced: {n: "Iced coffee", k: "juice", cafe: 1, old: 1, f: [["Vanilla", "#c9a074"], ["Caramel", "#bf8448"], ["Mocha", "#7f5236"], ["Coconut", "#d6b48c"]]},
  capp: {n: "Cappuccino", k: "mug", cafe: 1, old: 1, f: [["Classic", "#b98a5e"], ["Chocolate", "#8f5f3c"], ["Caramel", "#c28a4e"]]},
};
const TOPS = [["cream", "Cream"], ["cherry", "Cherry"], ["sprinkles", "Sprinkles"], ["sauce", "Choc sauce"], ["scoop", "Ice cream"], ["mallow", "Marshmallows"], ["fruit", "Fruit slice"], ["star", "Star stick"], ["ice", "Ice"], ["dust", "Choc dust"], ["heart", "Heart"]];
const STRAWS = [["#ff6b57", "Red straw"], ["#1fa6e0", "Blue straw"], ["#2bb673", "Green straw"], ["#ff7ab8", "Pink straw"], ["#8a63ff", "Purple straw"], ["rainbow", "Rainbow straw"]];
const fits = (id, mug) => mug ? !["ice", "fruit", "scoop"].includes(id) : !["dust", "heart"].includes(id);
const make = (d) => { const g = new T.Group(); drinkModel(g, d); const b = bake(g); b.children.forEach((o) => { o.castShadow = true; }); const r = new T.Group(); r.add(b); return r; };
const TILT = [.35, -.3, 0];
export const shakeIcon = () => make({c: "#ffb3c7", kind: "shake", straw: "#1fa6e0", tops: ["cream", "cherry"]});
export class Drinks extends Place {
  constructor(g) {
    super(g); this.kitchen(); this.guests = []; const I = (id, d) => g.icon("dk-" + id, () => make(d), TILT);
    this.list = [{icon: I("s0", {c: "#e8f6ff", kind: "juice"}), label: "Choose a drink"}, {icon: I("s1", {c: "#ff9a2f", kind: "juice"}), label: "Pour it"}, {icon: I("s2", {c: "#ffb3c7", kind: "shake", tops: ["cream", "cherry"]}), label: "Toppings and straws"}, {icon: g.icon("m-k", shakeIcon, TILT, 240), label: "Give it to them"}]; this.come();
  }
  come() { for (const q of this.guests) q.leave(); const c = this.cust = nextGuest(this.g); this.guest = c ? guestOf(this.g, this.scene, c, .0) : null; if (this.guest) this.guests.push(this.guest); const age = c ? c.age : 0; this.grown = age >= 13; const ids = this.kinds(), id = Math.random() < .45 ? pick(ids.filter((k) => KINDS[k].cafe)) : pick(ids.filter((k) => !KINDS[k].cafe)), K = KINDS[id], f = pick(K.f), mug = K.k === "mug"; this.wish = {id, f, top: pick(TOPS.filter((t) => fits(t[0], mug) && t[0] !== "ice"))}; this.d = {id, kind: K.k, c: "", c2: "", tops: [], straw: ""}; this.done = false; }
  kinds() { return Object.keys(KINDS).filter((k) => this.grown ? !KINDS[k].young : !KINDS[k].old); }
  get who() { return this.guest ? this.guest.ch.name : "Your friend"; }
  ordered() { const g = this.g, w = this.wish, K = KINDS[w.id], plain = ["Plain", "Classic", "Milk tea"].includes(w.f[0]), n = plain ? K.n : /chocolate$/i.test(w.f[0]) && w.id === "choc" ? w.f[0].replace(/^(\S+) .*/, "$1") + " hot chocolate" : `${w.f[0]} ${K.n.toLowerCase()}`, t = w.top[1].toLowerCase(); g.order({face: this.cust ? faceOf(g, this.cust) : "", name: this.who, words: `${n} with ${t}`, pics: [g.icon("dw-" + w.id + w.f[0] + w.top[0], () => make({c: w.f[1], kind: K.k, straw: K.k === "mug" ? "" : "#ff6b57", tops: [w.top[0]]}), TILT, 150)], spoken: `${this.who} wants a ${n.toLowerCase()}, with ${t}, please.`}); }
  stand(p, z = .55) { this.hold = new T.Group(); this.hold.position.set(0, .02, z); this.hold.scale.setScalar(1.15); p.add(this.hold); this.show(true); }
  /* draw the drink again after a change */
  show(quiet) { const g = this.g, d = this.d; if (this.cup) this.trash(this.cup); const o = this.cup = make({c: d.c || "#eef9ff", c2: d.c2, kind: d.c ? d.kind : d.kind === "mug" ? "mug" : d.kind === "shake" ? "shake" : "juice", straw: d.straw, tops: d.tops, scoop: d.c && d.c !== "rainbow" ? d.c : "#ffe7ad"}); this.hold.add(o); if (!quiet) { g.snd.pop(); g.tween(.3, (t) => o.scale.set(1 + .1 * Math.sin(t * Math.PI), 1 - .1 * Math.sin(t * Math.PI), 1 + .1 * Math.sin(t * Math.PI))); } }
  trash(o) { o.removeFromParent(); o.traverse((q) => { if (q.isMesh) q.geometry.dispose(); }); }
  step0(p) {
    const g = this.g; if (this.done) this.come(); g.view([0, 1.25, -.4], [0, .34, 1], [6.2, 4.9]); this.ordered(); this.stand(p); const it = (k) => ({id: k, label: KINDS[k].n, on: this.d.id === k, icon: g.icon("dt-" + k, () => make({c: KINDS[k].f[0][1], kind: KINDS[k].k, straw: KINDS[k].k === "mug" ? "" : "#ff6b57", tops: KINDS[k].k === "mug" ? ["cream"] : k === "iced" ? ["ice"] : []}), TILT), tap: () => { const K = KINDS[k]; this.d = {...this.d, id: k, kind: K.k, c: "", c2: "", straw: K.k === "mug" ? "" : this.d.straw, tops: this.d.tops.filter((t) => fits(t, K.k === "mug"))}; g.pressed(k); g.word(K.n); this.show(); g.glow(); }}), ks = this.kinds();
    g.tray([...ks.filter((k) => !KINDS[k].cafe).map(it), {gap: 1}, ...ks.filter((k) => KINDS[k].cafe).map(it)], {next: () => this.next()}); g.say(`Pick a drink for ${this.who}!`); this.touch = () => this.next();
  }
  step1(p) {
    const g = this.g, K = KINDS[this.d.id]; if (!g.ord) this.ordered(); g.view([0, 1.25, -.4], [0, .34, 1], [6.2, 4.9]); this.stand(p); this.n = 0;
    g.tray(K.f.map(([label, c]) => ({id: label, label, on: false, drag: true, icon: g.icon("dl-" + label + c + (K.k === "mug"), () => { const q = new T.Group(); if (c === "rainbow") RAINBOW.slice(0, 5).forEach((r, i) => put(q, rod(.5, .5, .2, 28), mat(r, {r: .2}), 0, i * .2, 0)); else { put(q, turned([[0, 0], [.42, .03], [.5, .2], [.5, .8], [.22, 1.05], [.22, 1.3], [0, 1.3]], 28), mat(c, {r: .15})); put(q, rod(.26, .26, .2, 22), "#ffffff", 0, 1.38, 0); put(q, soft(.62, .4, .04, .04), "#ffffff", 0, .48, .5); } return q; }, [.15, -.3, 0]), tap: () => this.pour(label, c)})), {next: () => { if (!this.d.c) this.pour(...K.f[0]); g.after(this.pouring ? 1.3 : 0, () => this.next()); }}); g.say("Pour in a flavour. You can mix two!"); this.touch = () => this.pour(...pick(K.f));
  }
  pour(label, c) {
    const g = this.g, d = this.d; if (this.pouring) return; this.pouring = true; g.word(label); const f = c === "rainbow" ? RAINBOW : [c], z = .55, geo = rod(.075, .06, 2.0, 12), s = put(this.props, geo, new T.MeshStandardMaterial({color: f[0], roughness: .2}), 0, 3.1, z); s.castShadow = false; g.snd.hiss(.9, 900, .1); if (this.guest) this.guest.look(0, -.7);
    g.tween(1, (t) => { s.position.y = 3.1 - Math.min(1, t * 3) * 1.5 - Math.max(0, t - .75) * 4; s.scale.y = t > .75 ? Math.max(.01, 1 - (t - .75) * 4) : 1; s.material.color.set(f[Math.floor(t * f.length * .99)]); if (Math.random() < .3) g.burst(new T.Vector3(0, 1.6, z), 1, f, {s: .04, v: 1.2, up: 1.4}); }, () => { this.pouring = false; geo.dispose(); s.removeFromParent(); if (c === "rainbow") { d.c = c; d.c2 = ""; } else if (!d.c || d.c === "rainbow" || d.c === c) { d.c = c; d.c2 = ""; } else if (d.c2) { d.c = d.c2; d.c2 = c; } else d.c2 = c; if (this.i === 1) { this.show(); g.glow(); } if (this.guest) this.guest.p.happy(1); });
  }
  step2(p) {
    const g = this.g, d = this.d, mug = d.kind === "mug"; if (!d.c) d.c = KINDS[d.id].f[0][1]; if (!g.ord) this.ordered(); g.view([0, 1.45, -.4], [0, .34, 1], [6.2, 5.0]); this.stand(p);
    g.tray([...TOPS.filter((t) => fits(t[0], mug)).map(([id, label]) => ({id, label, on: d.tops.includes(id), drag: true, icon: g.icon("dp-" + id, () => make({c: "#fff6ec", kind: id === "dust" || id === "heart" || id === "mallow" ? "mug" : "juice", tops: [id]}), [.5, -.3, 0]), tap: () => { d.tops = d.tops.includes(id) ? d.tops.filter((t) => t !== id) : [...d.tops, id]; for (const it of g.items) if (it.b && it.icon) it.b.setAttribute("aria-pressed", String(d.tops.includes(it.id))); g.word(label); this.show(); if (id === this.wish.top[0]) g.glow(); }})), ...(mug ? [] : [{gap: 1}, ...STRAWS.map(([c, label]) => ({id: "s" + c, label, colour: c, on: d.straw === c, tap: () => { d.straw = d.straw === c ? "" : c; for (const it of g.items) if (it.b && it.colour) it.b.setAttribute("aria-pressed", String(it.colour === d.straw)); g.word(label); this.show(); }}))])], {next: () => this.next()}); g.say(mug ? "What goes on top?" : "Add toppings and a straw!"); this.touch = () => { g.snd.grow(); g.tween(.3, (t) => { if (this.cup) this.cup.rotation.y = t * 6.28; }); };
  }
  step3(p) {
    const g = this.g; if (!this.d.c) this.d.c = KINDS[this.d.id].f[0][1]; if (!g.ord) this.ordered(); g.view([0, 1.4, -.6], [0, .34, 1], [6.2, 5.0]); this.given = false; this.stand(p, .6); if (this.guest) this.guest.look(0, -.6);
    g.tray([{id: "give", label: "Give it", big: true, icon: this.list[3].icon, tap: () => this.give()}]); g.say(`Give it to ${this.who}! Tap the drink.`); this.touch = (x, y) => { if (touched(g, x, y, [this.hold, this.guest && this.guest.root])) this.give(); };
  }
  give() {
    const g = this.g, G = this.guest, o = this.hold; if (this.given || !o) return; this.given = true; g.tray([]); g.idle = -99; g.busyFor(5); g.tick(1); g.snd.swoosh(); const f = o.position.clone(); if (G) { const m = G.mouth(); m.y -= 1.05; m.z += .75; g.tween(.7, (t) => { o.position.lerpVectors(f, m, t); o.scale.setScalar(1.15 - .5 * t); G.p.setMood("oh", .3); }, () => { for (let i = 0; i < 4; i++) g.after(i * .32, () => { G.p.setMood("oh", .28); g.snd.hiss(.16, 480 + i * 60, .1); }); g.tween(.5, (t) => { o.position.y = m.y - t * 2.4; o.visible = t < .9; }, null, 1.4); }); }
    g.after(2.6, () => { if (G) G.happy(2.4); g.snd.tada(); g.burst(new T.Vector3(0, 3, -2.2), 34); g.say(`Yum! ${this.who} loves it!`); }); g.after(4.6, () => { g.order(null); this.done = true; g.idle = 0; g.tray([{id: "next", label: "Next customer", big: true, icon: this.list[0].icon, tap: () => this.go(0)}, {id: "food", label: "Something to eat", big: true, icon: g.icon("dk-eat", () => make({c: "#7a4527", kind: "mug", tops: ["cream"]}), TILT), tap: () => g.go("diner")}]); });
  }
  leave() { this.g.snd.release(); this.pouring = false; this.cup = this.hold = null; }
  down(x, y) { this.touch && this.touch(x, y); }
  hint() { const g = this.g, I = g.items || []; if (this.i === 0) return I.find((q) => q.id === this.wish.id && this.d.id !== q.id) || "next"; if (this.i === 1) return this.d.c ? "next" : I.find((q) => q.id === this.wish.f[0]) || I[0]; if (this.i === 2) return this.d.tops.includes(this.wish.top[0]) ? "next" : I.find((q) => q.id === this.wish.top[0]) || "next"; return this.given ? I[0] || null : new T.Vector3(0, 1.1, .7); }
  tip() { return ["Tap this drink", "Pour this one", "Put this on top", this.given ? "Who is next?" : "Tap to give it"][this.i]; }
  step(dt) { this.guests = this.guests.filter((q) => { q.step(dt); if (q.gone) { this.scene.remove(q.root); return false; } return true; }); if (this.i > 0 && this.i < 3 && this.d.kind === "mug" && this.d.c && Math.random() < dt * 1.6) this.steam(0, 1.5, .5, .1); }
}
