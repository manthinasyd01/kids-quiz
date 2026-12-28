/* Customers! Somebody comes to the window and wants something to eat. They choose, or anyone types it, then you make it and give it to them.
   The order stays up in words and pictures until they have it. A food the kitchen has never heard of gets made up by the child. */
import {T, mat, put, ball, rod, pill, soft, turned, flat, lumpy, clamp, back, pick, rand, RAINBOW, bake, layer, chicken, coatCrumbs, fryColour} from "./make.js";
import {Place, touched} from "./place.js";
import {nextGuest, guestOf, faceOf} from "./guest.js";
import {FOODS, GROUPS, foodById, findFood, suggest, foodModel, SHAPES_UP, TOPS_UP} from "./foods.js";
const ROT = [.5, -.35, 0], esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"})[c]);
const COLS = [["#ff5c7a", "Red"], ["#ff9a3d", "Orange"], ["#ffd23f", "Yellow"], ["#3ccf7e", "Green"], ["#2fa8ee", "Blue"], ["#8a63ff", "Purple"], ["#ff8fd0", "Pink"], ["#7a4527", "Brown"], ["#fff6e4", "White"], ["#3a3340", "Black"], ["rainbow", "Rainbow"]];
/* small things to put in the pot: [label, how to draw it] */
const ING = {
  flour: ["Flour", (P) => { P(soft(.62, .8, .42, .12), "#fff6e4", 0, .4, 0); P(soft(.64, .3, .44, .08), "#ff8f7a", 0, .38, 0); P(ball(1, 14), "#ffffff", 0, .8, 0, [.26, .1, .17]); }],
  egg: ["Egg", (P) => P(ball(1, 22), mat("#f3cfa8", {r: .5}), 0, .4, 0, [.3, .4, .3])],
  milk: ["Milk", (P) => { P(rod(.26, .26, .6, 22), mat("#ffffff", {r: .2}), 0, .3, 0); P(turned([[.26, 0], [.12, .22], [.12, .32], [0, .32]], 22), mat("#ffffff", {r: .2}), 0, .6, 0); P(rod(.14, .14, .08, 18), "#38a6f0", 0, .95, 0); }],
  butter: ["Butter", (P) => { P(soft(.8, .08, .5, .03), "#ffffff", 0, .04, 0); P(soft(.62, .26, .34, .04), "#ffe04a", 0, .2, 0); }],
  sugar: ["Sugar", (P) => { for (const [x, y, z] of [[-.19, .16, 0], [.19, .16, .04], [0, .48, 0]]) P(soft(.32, .3, .32, .04), "#ffffff", x, y, z); }],
  cheese: ["Cheese", (P) => { const s = new T.Shape(); s.moveTo(-.45, 0); s.lineTo(.35, -.3); s.lineTo(.35, .3); s.lineTo(-.45, 0); P(flat(s, .34, .04), "#ffc23a", 0, .22, 0).rotation.x = -Math.PI / 2; }],
  tomato: ["Tomato", (P) => { P(ball(1, 20), mat("#e23a2e", {r: .25}), 0, .34, 0, [.4, .34, .4]); for (let i = 0; i < 5; i++) P(ball(1, 7), "#3f9a3a", Math.cos(i * 1.26) * .12, .67, Math.sin(i * 1.26) * .12, [.12, .025, .05]).rotation.y = -i * 1.26; }],
  carrot: ["Carrot", (P) => { P(new T.ConeGeometry(.2, .95, 16), "#ff8a1f", 0, .2, .1).rotation.x = Math.PI / 2; for (let j = 0; j < 3; j++) P(pill(.04, .26, 6), "#4a9a3a", (j - 1) * .08, .22, -.45).rotation.set(Math.PI / 2, 0, (j - 1) * .3); }],
  potato: ["Potato", (P) => P(lumpy(ball(1, 22), .06, 4, 2), "#c9985a", 0, .32, 0, [.45, .32, .34])],
  onion: ["Onion", (P) => P(turned([[0, 0], [.2, .02], [.38, .25], [.3, .5], [.08, .62], [.05, .78], [0, .78]], 24), mat("#c06a9a", {r: .35}))],
  leaf: ["Green leaves", (P) => { for (let i = 0; i < 5; i++) { const a = i * 1.26, o = P(ball(1, 12), i % 2 ? "#6dbb3c" : "#4a9a3a", Math.cos(a) * .2, .25, Math.sin(a) * .2, [.32, .06, .2]); o.rotation.set(0, -a, .7); } }],
  rice: ["Rice", (P) => { P(turned([[0, 0], [.3, 0], [.46, .32], [.42, .32], [.26, .06], [0, .06]], 26), "#7fe0d6"); P(ball(1, 18), "#ffffff", 0, .3, 0, [.42, .26, .42]); for (let i = 0; i < 30; i++) P(ball(1, 5), "#fffdf5", Math.cos(i * 2.4) * Math.sqrt(i / 30) * .38, .32 + .24 * Math.sqrt(1 - i / 31), Math.sin(i * 2.4) * Math.sqrt(i / 30) * .38, [.03, .03, .06]); }],
  noodle: ["Noodles", (P) => { for (let i = 0; i < 14; i++) P(rod(.025, .025, 1.0, 6), "#f3d27a", Math.cos(i * 2.4) * Math.sqrt(i) * .045, .5, Math.sin(i * 2.4) * Math.sqrt(i) * .045).rotation.z = (i % 3 - 1) * .08; P(new T.TorusGeometry(.17, .035, 8, 22), "#ff6b57", 0, .5, 0).rotation.x = Math.PI / 2; }],
  meat: ["Meat", (P) => { P(lumpy(ball(1, 20), .05, 5, 2), "#c8604a", 0, .24, 0, [.48, .2, .36]); P(ball(1, 12), "#ffe3da", .12, .4, .04, [.13, .05, .1]); }],
  sausage: ["Sausage", (P) => P(pill(.17, .62, 14), mat("#b8553a", {r: .35}), 0, .2, 0).rotation.z = Math.PI / 2],
  fish: ["Fish", (P) => { P(ball(1, 20), mat("#6fb7e0", {r: .3}), 0, .3, 0, [.48, .26, .14]); P(new T.ConeGeometry(.22, .3, 4), "#4a97c8", .56, .3, 0, [1, 1, .4]).rotation.z = Math.PI / 2; P(ball(.045, 8), "#2b2340", -.28, .36, .12); }],
  bean: ["Beans", (P) => { for (let i = 0; i < 9; i++) P(ball(1, 10), i % 2 ? "#a8502f" : "#c96a3a", Math.cos(i * 2.4) * Math.sqrt(i) * .12, .1 + (i < 3 ? .1 : 0), Math.sin(i * 2.4) * Math.sqrt(i) * .12, [.14, .09, .09]).rotation.y = i; }],
  bread: ["Bread", (P) => { P(ball(1, 24), "#e0a050", 0, .28, 0, [.5, .28, .36]); for (let i = -1; i < 2; i++) P(soft(.05, .03, .3, .01), "#f8e0b0", i * .2, .54 - Math.abs(i) * .03, 0).rotation.y = .5; }],
  berry: ["Berries", (P) => { for (let i = 0; i < 6; i++) P(ball(.15, 12), mat(i % 2 ? "#4a4fae" : "#ef3e4a", {r: .3}), Math.cos(i * 1.2) * .22, i > 4 ? .36 : .15, Math.sin(i * 1.2) * .2); }],
  orange: ["Fruit", (P) => { P(ball(.33, 20), "#ff9a2f", -.12, .33, 0); P(ball(.24, 18), mat("#e0322b", {r: .3}), .32, .24, .12); P(ball(1, 8), "#3f9a3a", -.1, .68, 0, [.13, .025, .07]); }],
  choc: ["Chocolate", (P) => { for (let i = 0; i < 6; i++) P(soft(.27, .16, .27, .04), "#6b3a1f", (i % 3 - 1) * .28, .1, (i > 2 ? .15 : -.15)); }],
  spice: ["Spices", (P) => { for (const [x, c] of [[-.24, "#e08a1f"], [.02, "#c8322b"], [.28, "#d8b82b"]]) { P(turned([[0, 0], [.12, 0], [.16, .12], [0, .12]], 16), "#ffffff", x, .02, 0); P(new T.ConeGeometry(.13, .17, 16), c, x, .21, 0); } }],
  water: ["Water", (P) => P(turned([[0, 0], [.2, .05], [.31, .25], [.22, .5], [.06, .75], [0, .82]], 24), mat("#6fc3f0", {r: .08, a: .8}))],
  ice: ["Ice", (P) => { for (const [x, y, z] of [[-.17, .15, 0], [.18, .15, .08], [.02, .42, 0]]) P(soft(.28, .28, .28, .04), mat("#dff4ff", {r: .05, a: .75}), x, y, z).rotation.y = x * 4; }],
  drum: ["Chicken", (P, g) => { const c = chicken(0); c.scale.setScalar(.75); g.add(c); g.live = 1; }],
};
const BY = {burger: "bread meat cheese leaf", pizza: "flour tomato cheese", drum: "drum flour egg", drumred: "drum spice flour", nuggets: "drum egg flour", fishchips: "fish potato", hotdog: "sausage bread tomato", sausages: "sausage onion", mash: "potato butter milk", noodle: "noodle water carrot leaf", pasta: "noodle cheese milk", slab: "noodle tomato cheese", dumpling: "flour meat leaf", roast: "drum potato carrot", steak: "meat butter leaf", pie: "flour butter meat", roll: "bread meat leaf", rolls: "flour carrot leaf", flat: "flour water butter", soup: "water carrot onion", rice: "rice water carrot", dosa: "rice bean potato", samosa: "flour potato spice", sushi: "rice fish leaf", onigiri: "rice leaf", skewer: "meat onion tomato", salad: "leaf tomato carrot", sub: "bread cheese leaf", bowlfun: "rice egg carrot leaf", taco: "flour meat cheese leaf", nachos: "flour cheese tomato", dip: "bean water spice", pretzel: "flour water butter", chips: "potato butter", popcorn: "butter sugar", cheese: "milk", crackers: "flour cheese", sandwich: "bread cheese leaf tomato", toastie: "bread cheese butter", egg: "egg water", potato: "potato butter", dessertbowl: "milk sugar berry", bar: "choc milk sugar", toast: "bread butter", bigbreak: "egg bread sausage bean", pancakes: "flour egg milk berry", waffle: "flour egg milk berry", cereal: "rice milk berry", icecream: "milk sugar berry ice", pop: "berry water ice", jelly: "berry water sugar", mug: "milk choc sugar", pav: "egg sugar berry", floss: "sugar", lollipop: "sugar berry"};
const ALSO = {meal: "meat carrot onion", world: "flour spice onion", snack: "flour cheese", bread: "flour milk egg", sweet: "flour sugar egg butter"};
function parts(f) {
  if (f.grp === "fruit") return ["self", "water"]; if (f.kind === "drink") return /water$/i.test(f.name) ? ["water", "ice"] : /cola|lemonade|fizz|soda/i.test(f.name) ? ["orange", "sugar", "water", "ice"] : /milk|lassi|shake|tea/i.test(f.name) ? ["milk", /choc/i.test(f.name) ? "choc" : /tea/i.test(f.name) ? "leaf" : "berry", "ice"] : ["orange", "ice"];
  if (f.grp === "sweet" && f.kind === "pie") return ["flour", "butter", "orange"]; if (/choc|brownie/i.test(f.name) && f.grp === "sweet" && f.kind !== "bar") return ["flour", "egg", "sugar", "choc"]; if (f.kind === "sticks" && /fish|tempura/i.test(f.name)) return ["fish", "flour", "egg"]; return (BY[f.kind] || ALSO[f.grp] || "flour egg milk").split(" ");
}
function ing(id, f) { const g = new T.Group(), w = new T.Group(), P = (...a) => put(w, ...a); if (id === "self") { const c = (f.cols || []).find((q) => q[0] === "#") || "#ff8a1f"; for (const [x, z, r] of [[-.2, 0, .27], [.24, .1, .24], [.02, -.24, .22]]) P(ball(r, 18), mat(c, {r: .35}), x, r, z); } else ING[id][1](P, w); g.add(w.live ? w : bake(w)); return g; }
export const table = () => foodModel(foodById("spaghetti"));

/* pictures of made-up foods for My things */
export const keepPics = (g) => { if (g.api.pics) g.api.pics(g.data.made.map((m) => [m, () => foodPic(g, {mine: m}), m.name])); };
export function foodPic(g, w) { return w.mine ? g.icon("mk-" + JSON.stringify([w.mine.shape, w.mine.c, w.mine.c2, w.mine.tops]), () => foodModel(w.mine), ROT, 150) : g.icon("fd-" + w.food.id + (w.look && w.look.tint ? "-" + w.look.tint : ""), () => foodModel(w.food, {...w.look, size: 0}), ROT, 150); }
export function title(w) { if (w.mine) return w.mine.name; const l = w.look || {}, big = l.size ? l.size > 1 ? "Giant " : "Tiny " : "", col = l.word ? l.word[0].toUpperCase() + l.word.slice(1) + " " : "", n = w.food.name; const s = (big + col + n).toLowerCase(); return big || col ? s[0].toUpperCase() + s.slice(1) : n; }
/* the menu: pictures to tap, or type anything. done(want) gets {food, look} or {mine}, with blank: true for one still to be made up. */
export function foodMenu(place, type, who, age, done, shut) {
  const g = place.g; g.tray([]); const m = g.mid(`<div class="ck-order"><div class="ck-ohead"><button type="button" class="ck-round" data-x aria-label="Close">✕</button><input type="text" id="ckFood" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" placeholder="Type any food" aria-label="Type any food"><button type="button" class="ck-go" data-go>Order!</button></div><p class="ck-onote" aria-live="polite" hidden></p><div class="ck-tabs">${GROUPS.map(([k, n], i) => `<button type="button" data-g="${k}" aria-pressed="${!i}">${n}</button>`).join("")}</div><div class="ck-foods"></div></div>`);
  const q = (s) => m.querySelector(s), inp = q("#ckFood"), list = q(".ck-foods"), note = q(".ck-onote"), tabs = q(".ck-tabs"); let grp = "meal", job = 0;
  const tell = (t) => { note.textContent = t; note.hidden = !t; if (t) g.word(t, true); };
  const show = (ws, extra) => { const id = ++job; list.innerHTML = ""; const wait = []; for (const w of ws) { const b = document.createElement("button"); b.type = "button"; b.className = "ck-food"; b.innerHTML = `<img alt="" draggable="false"><b></b>`; b.querySelector("b").textContent = title(w); b.onclick = () => { g.snd.pop(); done(w); }; list.append(b); wait.push([b.querySelector("img"), w]); } if (extra) { const b = document.createElement("button"); b.type = "button"; b.className = "ck-food make"; b.innerHTML = `<i aria-hidden="true">✨</i><b></b>`; b.querySelector("b").textContent = "Make up " + extra; b.onclick = () => { g.snd.sparkle(); done({mine: {name: extra}, blank: true}); }; list.append(b); } list.scrollTop = 0;
    const more = () => { if (id !== job || place.over || !list.isConnected) return; for (let i = 0; i < 3 && wait.length; i++) { const [im, w] = wait.shift(); im.src = foodPic(g, w); } if (wait.length) g.after(.02, more); }; more(); };
  const tab = () => { tabs.hidden = false; show([...(grp === "meal" ? [...g.data.made].reverse().slice(0, 8).map((x) => ({mine: x})) : []), ...FOODS.filter((f) => f.grp === grp).map((f) => ({food: f, look: {}}))]); };
  const nice = (s) => { s = s.trim().replace(/\s+/g, " ").slice(0, 18); return s ? s[0].toUpperCase() + s.slice(1) : ""; };
  const typed = () => { g.idle = 0; const r = findFood(inp.value, g.data.made); note.hidden = true; if (r.empty) return tab(); tabs.hidden = true; if (r.no) { job++; list.innerHTML = ""; return; } show(suggest(inp.value, g.data.made), r.unknown ? r.name : r.ok && !r.sure && !r.mine && inp.value.trim().length > 2 ? nice(inp.value) : ""); };
  const order = () => { const r = findFood(inp.value, g.data.made); if (r.empty) return tell("Type a food, or tap a picture."); if (r.no) { inp.value = ""; tab(); return tell({rude: "Let's use kind words. What food would you like?", grownup: "That one is for grown-ups. What else would you like?", notfood: "We can't eat that! What food would you like?"}[r.no]); } if (r.coffee) { const old = age >= 13; return done({food: {...foodById("babyccino"), name: old ? "Latte" : "Babyccino", id: old ? "latte" : "babyccino", cols: [old ? "#c9966a" : "#fff6ec"]}, look: {}}); } inp.blur(); if (r.unknown) return done({mine: {name: r.name}, blank: true}); if (!r.sure && !r.mine) { typed(); return tell("Tap the one you want, or make your own."); } done(r.mine ? {mine: r.mine} : {food: r.food, look: r.look}); };
  inp.oninput = typed; inp.onkeydown = (e) => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); order(); } }; q("[data-go]").onclick = () => { g.snd.tap(); order(); }; q("[data-x]").onclick = () => { g.snd.tap(); g.mid(""); shut(); }; tabs.querySelectorAll("[data-g]").forEach((b) => b.onclick = () => { g.snd.tap(); grp = b.dataset.g; tabs.querySelectorAll("[data-g]").forEach((o) => o.setAttribute("aria-pressed", String(o === b))); tab(); }); tab(); if (type) inp.focus(); g.say(type ? `Type what ${who} wants to eat.` : `Tap what ${who} wants to eat.`);
}

/* the chef helps the child make up a food: shape, colours, toppings. parent holds the turning model, size is how big it is. */
export function inventFood(place, parent, size, m, done) {
    const g = place.g; let page = 0, old = null;
    const redo = () => { if (old) { old.removeFromParent(); old.traverse((q) => { if (q.isMesh) q.geometry.dispose(); }); } const f = old = foodModel(m); parent.add(f); f.scale.setScalar(size); g.tween(.3, (t) => f.scale.setScalar(size * (1 + .15 * Math.sin(t * Math.PI)))); g.snd.pop(); };
    const pages = [() => { g.say(`What is ${m.name} like? Pick a shape.`); g.tray(SHAPES_UP.map(([id, label]) => ({id, label, on: m.shape === id, icon: g.icon("up-" + id, () => foodModel({shape: id, c: "#ff8fd0", c2: "#ffd23f", tops: []}), ROT), tap: () => { m.shape = id; g.pressed(id); g.word(label); redo(); }})), {next: fwd}); },
      () => { g.say("Pick the colours!"); let k = 0; g.tray(COLS.map(([c, label]) => ({id: c, label, colour: c, on: m.c === c || m.c2 === c, tap: () => { if (k++ % 2) m.c2 = c; else m.c = c; for (const it of g.items) it.b.setAttribute("aria-pressed", String(it.id === m.c || it.id === m.c2)); g.word(label); redo(); }})), {next: fwd}); },
      () => { g.say("What goes on top?"); g.tray(TOPS_UP.map(([id, label]) => ({id, label, on: m.tops.includes(id), icon: g.icon("ut-" + id, () => foodModel({shape: "stack", c: "#fff0c4", tops: [id]}), [.35, -.25, 0]), tap: () => { const has = m.tops.includes(id); m.tops = has ? m.tops.filter((q) => q !== id) : [...m.tops, id]; g.items.forEach((it) => it.b.setAttribute("aria-pressed", String(m.tops.includes(it.id)))); g.word(label); redo(); }})), {next: fwd}); }];
    const fwd = () => { page++; if (page < 3) return pages[page](); const M = g.data.made, i = M.findIndex((q) => q.name === m.name); if (i >= 0) M.splice(i, 1); M.push({...m, tops: [...m.tops]}); if (M.length > 40) M.shift(); g.save(); keepPics(g); g.snd.tada(); done(); }; redo(); pages[0]();
}

export class Diner extends Place {
  constructor(g) {
    super(g); this.kitchen(); this.guests = []; g.data.made = Array.isArray(g.data.made) ? g.data.made.filter((m) => m && m.name && m.shape).slice(-40) : []; keepPics(g);
    this.pics = {ask: g.icon("dn-ask", () => { const q = new T.Group(); put(q, ball(1, 30), "#ffd23f"); for (const s of [-1, 1]) put(q, ball(.13, 14), "#2b2340", s * .34, .2, .92); const m = put(q, new T.TorusGeometry(.36, .07, 10, 24, Math.PI), "#2b2340", 0, -.12, .88); m.rotation.z = Math.PI; return q; }), pot: g.icon("dn-pot", () => vessel("pot"), [.5, -.3, 0]), food: g.icon("fd-spaghetti", table, ROT), type: g.icon("dn-type", keys, [.75, 0, 0])};
    this.list = [{icon: this.pics.ask, label: "Take the order"}, {icon: this.pics.pot, label: "Make it"}, {icon: this.pics.food, label: "Give it to them"}]; this.come();
  }
  come() { for (const q of this.guests) q.leave(); const c = this.cust = nextGuest(this.g); this.guest = c ? guestOf(this.g, this.scene, c) : null; if (this.guest) this.guests.push(this.guest); this.want = null; this.done = false; this.g.order(null); }
  get who() { return this.guest ? this.guest.ch.name : "Your friend"; }
  pic(w) { return foodPic(this.g, w); }
  title(w) { return title(w); }
  go(i) { if (i > 0 && !this.want) { this.g.say("First, what do they want to eat?"); if (this.i !== 0) super.go(0); return; } if (i === 2 && !this.ready) i = 1; super.go(i); }
  // ---------- the order
  step0() {
    const g = this.g; g.view([0, 1.7, -1.2], [0, .2, 1], [6.4, 5.0]); if (this.done) this.come(); this.ready = null;
    g.tray([{id: "they", label: "They choose", big: true, icon: this.pics.ask, tap: () => this.theyPick()}, {id: "pick", label: "Pick a food", big: true, icon: this.pics.food, tap: () => this.menu(false)}, {id: "type", label: "Type a food", big: true, icon: this.pics.type, tap: () => this.menu(true)}]); g.say(`${this.who} is hungry! What will they eat?`);
    this.touch = (x, y) => { if (this.guest && touched(g, x, y, [this.guest.root])) { this.guest.happy(1); g.snd.giggle(); } };
  }
  theyPick() { const L = ["spaghetti", "pancakes", "tacos", "sushi", "butter-chicken", "fried-rice", "dosa", "fairy-bread", "cupcake", "donut", "hot-dog", "waffles", "fruit-salad", "samosa", "ice-cream", "watermelon", "mac-and-cheese", "gyoza", "popcorn", "rainbow-cake", "burger", "meat-pie", "milkshake", "toastie", "banana", "jelly", "sausages-and-mash", "macarons"].filter((id) => id !== this.lastId && foodById(id)); this.take({food: foodById(pick(L)), look: {}}); }
  menu(type) { foodMenu(this, type, this.who, this.guest ? this.guest.ch.age : 0, (w) => this.take(w), () => this.step0()); }
  take(w) { const g = this.g; g.mid(""); this.want = w; this.ready = null; if (w.blank) { w.mine = {name: w.mine.name, shape: "stack", c: "#ff8fd0", c2: "#ffd23f", tops: []}; } this.lastId = w.food && w.food.id; const n = this.title(w); g.order({face: this.cust ? faceOf(g, this.cust) : "", name: this.who, words: n, pics: w.blank ? [] : [this.pic(w)], spoken: `${this.who} wants ${n.toLowerCase()}, please.`}); g.snd.sparkle(); if (this.guest) this.guest.happy(1.2); super.go(1); }
  // ---------- make it
  step1(p) {
    const g = this.g, w = this.want; this.ready = null; if (w.blank) return this.invent(p); const f = w.food || {grp: "sweet", kind: "", name: "", cols: []}; g.view([0, .95, -.5], [0, .5, 1], [6.8, 4.9]);
    const kind = f.kind === "drink" || f.kind === "mug" ? "jug" : f.grp === "sweet" || f.grp === "bread" || f.grp === "fruit" ? "bowl" : "pot"; this.hot = kind === "pot"; const pot = this.pot = new T.Group(); pot.add(vessel(kind)); pot.position.set(0, 0, .55); p.add(pot); this.mix = put(pot, new T.CylinderGeometry(.98, .8, .1, 40), new T.MeshStandardMaterial({color: "#fff6e4", roughness: .3}), 0, .5, 0); this.mix.visible = false; const sp = this.spoon = spoon(); sp.position.set(.3, 1.0, 0); sp.rotation.z = -.35; sp.visible = false; pot.add(sp);
    const ids = parts(f), n = ids.length; this.left = ids.map((id, i) => { const o = ing(id, f); o.kindId = id; o.position.set((i % 2 ? 1 : -1) * (i > 1 ? 1.95 : 2.05), 0, i > 1 ? -.35 : 1.05); o.scale.setScalar(.95); p.add(o); return o; }); this.stirs = 0; this.mode = "fill"; this.cols = ((f.cols || []).filter((c) => c[0] === "#")); if (!this.cols.length) this.cols = ["#f0c27a"];
    this.fillTray(ids, f); g.say(`Let's make ${this.title(w).toLowerCase()}! Tap the food to put it in.`); if (this.guest) this.guest.look(0, -.6);
    this.touch = (x, y) => { const h = touched(g, x, y, [...this.left, this.pot]); if (!h) return; if (this.mode === "fill") this.drop1(h.o === this.pot ? this.left[0] : h.o); else if (this.mode === "stir") this.stir(); };
  }
  fillTray(ids, f) { const g = this.g; g.tray(ids.map((id, i) => ({id: "g" + i, label: id === "self" ? f.name : ING[id][0], drag: true, icon: g.icon("in-" + id + (id === "self" ? f.id : ""), () => ing(id, f), [.4, -.3, 0]), tap: () => { const o = this.left.find((q) => q.kindId === id); if (o) this.drop1(o); else if (this.mode === "stir") this.stir(); }})), {next: () => this.skip()}); }
  skip() { if (this.mode === "done") return super.go(2); if (this.mode === "fill" && this.left.length) { [...this.left].forEach((o) => this.drop1(o)); return; } if (this.mode === "stir") this.stir(); }
  drop1(o) {
    const g = this.g; if (!o || !this.left.includes(o)) return; this.left.splice(this.left.indexOf(o), 1); const f = o.position.clone(), to = new T.Vector3(rand(-.3, .3), .55, .55); g.snd.pop(); g.word(o.kindId === "self" ? this.want.food.name : ING[o.kindId][0]);
    g.tween(.5, (t) => { o.position.lerpVectors(f, to, t); o.position.y += Math.sin(t * Math.PI) * 1.6; o.scale.setScalar(.95 - .45 * t); o.rotation.x = t * 5; }, () => { o.visible = false; g.snd.hiss(.12, 700, .12); this.mix.visible = true; this.mix.material.color.lerp(new T.Color(pick(this.cols)), .5); g.burst(new T.Vector3(0, 1.1, .55), 8, this.cols, {s: .045}); this.wob = 1; if (!this.left.length && this.mode === "fill") { this.mode = "stir"; this.spoon.visible = true; g.tray([{id: "stir", label: "Stir it", big: true, icon: g.icon("dn-spoon", spoon, [0, 0, -.5]), tap: () => this.stir()}], {next: () => this.skip()}); g.say("Now stir it round and round!"); } });
  }
  stir() { const g = this.g; if (this.stirring || this.mode !== "stir") return; this.stirring = true; this.stirs++; const n = this.stirs; g.snd.swoosh(); g.tween(.75, (t) => { const a = t * Math.PI * 4; this.spoon.position.set(Math.cos(a) * .4, 1.0, Math.sin(a) * .4); this.mix.material.color.lerp(new T.Color(this.cols[0]), .03); if (Math.random() < .2) g.burst(new T.Vector3(0, 1.1, .55), 1, this.cols, {s: .04}); if (this.hot && Math.random() < .3) this.steam(0, 1.2, .55, .18); }, () => { this.stirring = false; if (n >= 3) this.reveal(); else g.word(["", "Stir!", "One more!"][n]); }); }
  reveal() {
    const g = this.g, w = this.want; this.mode = "done"; g.tray([]); g.snd.sparkle(); for (let i = 0; i < (g.calm ? 6 : 22); i++) this.puffs.add({x: rand(-.8, .8), y: rand(.4, 1.6), z: .6 + rand(-.4, .4), vx: rand(-1, 1), vy: rand(.2, 1.2), g: 0, s: rand(.2, .4), life: .8, c: "#ffffff"});
    g.after(.25, () => { this.pot.visible = false; const f = this.food = w.mine ? foodModel(w.mine) : foodModel(w.food, w.look); f.position.set(0, 0, .55); this.props.add(f); g.tween(.5, (t) => f.scale.setScalar(Math.max(.01, back(t)) * .95)); g.burst(new T.Vector3(0, 1.4, .6), 26); g.snd.tada(); this.ready = true; g.say(`Ta-da! ${this.title(w)}!`); if (this.guest) this.guest.happy(1.4); this.touch = () => super.go(2); g.tray([{id: "give", label: "Give it", big: true, icon: this.pic(w), tap: () => super.go(2)}], {next: () => super.go(2)}); g.glow(); });
  }
  // ---------- make one up
  invent(p) { const g = this.g, m = this.want.mine; g.view([0, .9, .1], [0, .45, 1], [5.4, 3.9]); this.mode = "made"; this.ready = true; this.turn = new T.Group(); this.turn.position.set(0, 0, .55); p.add(this.turn); this.touch = () => { this.spin = 1; g.snd.grow(); }; inventFood(this, this.turn, .9, m, () => { this.want.blank = false; g.order({face: this.cust ? faceOf(g, this.cust) : "", name: this.who, words: m.name, pics: [this.pic(this.want)], spoken: `${this.who} wants ${m.name}, please.`}); super.go(2); }); }
  // ---------- give it
  step2(p) {
    const g = this.g, w = this.want; g.view([0, 1.35, -.6], [0, .34, 1], [6.2, 5.0]); this.given = false; const f = this.food = w.mine ? foodModel(w.mine) : foodModel(w.food, w.look); f.position.set(0, .02, .6); f.scale.setScalar(.95); p.add(f); if (this.guest) this.guest.look(0, -.6);
    g.tray([{id: "give", label: "Give it", big: true, icon: this.pic(w), tap: () => this.give()}]); g.say(`Give it to ${this.who}! Tap the food.`); this.touch = (x, y) => { if (touched(g, x, y, [this.food, this.guest && this.guest.root])) this.give(); };
  }
  give() {
    const g = this.g, G = this.guest, w = this.want, n = this.title(w), nm = this.who; if (this.given) return; this.given = true; g.tray([]); g.idle = -99; g.busyFor(5); g.snd.swoosh(); g.tick(1); const f = this.food; if (G) G.eat(f, this.scene, null, .35);
    g.after(1.7, () => { if (G) G.happy(2.6); g.snd.tada(); g.burst(new T.Vector3(0, 3, -2.2), 34); g.say(`Yum! ${nm} loves ${w.mine ? n : "the " + n.toLowerCase()}!`); });
    g.after(4.0, () => { g.order(null); this.done = true; g.idle = 0; g.tray([{id: "next", label: "Next customer", big: true, icon: this.pics.ask, tap: () => super.go(0)}, {id: "more", label: `More for ${nm}`, big: true, icon: this.pics.food, tap: () => { this.done = false; this.want = null; super.go(0); }}, {id: "again", label: "Make it again", icon: this.pic(w), tap: () => { this.done = false; this.take(w); }}]); });
  }
  leave() { this.g.mid(""); this.stirring = false; this.turn = null; this.g.snd.release(); }
  down(x, y) { this.touch && this.touch(x, y); }
  hint() { const g = this.g, I = g.items || []; if (this.i === 0) return I.length ? I[0] : null; if (this.i === 1) { if (this.mode === "fill") return this.left[0] ? this.left[0].getWorldPosition(new T.Vector3()).add(new T.Vector3(0, .4, 0)) : null; if (this.mode === "stir") return new T.Vector3(0, 1.0, .6); if (this.mode === "made") return I[2] || "next"; return I[0]; } return this.given ? (I[0] || null) : new T.Vector3(0, .8, .7); }
  tip() { if (this.i === 0) return "Find out what they want"; if (this.i === 1) return {fill: "Put it in", stir: "Tap to stir", made: "Pick one you like", done: "Give it to them"}[this.mode]; return this.given ? "Who is next?" : "Tap to give it"; }
  step(dt) {
    this.guests = this.guests.filter((q) => { q.step(dt); if (q.gone) { this.scene.remove(q.root); return false; } return true; }); this.wob = Math.max(0, (this.wob || 0) - dt * 2); if (this.pot && this.i === 1) this.pot.rotation.z = this.g.calm ? 0 : Math.sin(this.t * 20) * .05 * this.wob; this.spin = Math.max(0, (this.spin || 0) - dt); if (this.turn) this.turn.rotation.y += dt * (this.g.calm ? 0 : .35 + this.spin * 9);
    if (this.i === 1 && this.mode === "fill" && !this.g.calm) this.left.forEach((o, i) => { o.position.y = Math.max(0, Math.sin(this.t * 2.4 - i * .8)) ** 8 * .16; });
  }
}
function vessel(k) {
  const g = new T.Group(), P = (...a) => put(g, ...a);
  if (k === "pot") { const m = mat("#ff6b57", {r: .3, two: 1}); P(turned([[0, 0], [.95, 0], [1.08, .1], [1.1, .95], [1.18, 1.0], [1.18, 1.06], [1.02, 1.04], [1.0, .14], [0, .1]], 48), m); for (const s of [-1, 1]) P(new T.TorusGeometry(.2, .07, 10, 22), mat("#3b3a48", {r: .5}), s * 1.24, .74, 0); }
  else if (k === "jug") { const m = mat("#e2f5ff", {r: .06, a: .42, two: 1}); P(rod(1.02, 1.08, .16, 44), "#7b5cff", 0, .08, 0); P(turned([[.86, .16], [1.08, 1.5], [1.03, 1.5], [.82, .2]], 44), m); P(new T.TorusGeometry(.36, .08, 10, 26, Math.PI), "#7b5cff", 1.02, .85, 0).rotation.z = -Math.PI / 2; }
  else { P(turned([[0, 0], [.5, 0], [.58, .06], [1.08, .6], [1.22, .98], [1.14, 1.0], [.98, .62], [.5, .14], [0, .12]], 48), mat("#17b3a6", {r: .3, two: 1})); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; P(ball(.07, 10), "#ffffff", Math.cos(a) * 1.07, .62, Math.sin(a) * 1.07); } }
  const r = new T.Group(); r.add(bake(g)); return r;
}
function spoon() { const g = new T.Group(); put(g, rod(.06, .07, 1.7, 12), "#d9a05b", 0, .55, 0); put(g, ball(1, 18), "#d9a05b", 0, -.38, 0, [.26, .32, .09]); const r = new T.Group(); r.add(bake(g)); return r; }
function keys() { const g = new T.Group(); put(g, soft(2.6, .22, 1.6, .1), "#7b5cff", 0, 0, 0); for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j; i++) put(g, soft(.32, .16, .36, .06), RAINBOW[(i + j * 2) % 7], (i - (5 - j) / 2) * .4, .16, (j - 1) * .46); return g; }
