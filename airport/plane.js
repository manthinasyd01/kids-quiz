/* On the plane: sit with your friends, get your food from the crew, choose a country, look outside, and land. */
import {T, Pen, pack, PI, pick, ease, clamp, mix, shade, still, Clouds, picture, STARTERS, newPiece, dice, RAINBOW} from "./parts.js";
import {Scene} from "./base.js";
import {makeJet} from "./jet.js";
import {landOf, LANDS, said} from "./lands.js";
import {ICON} from "./airport.js";
import {foodOf, foodCard, typeFood, feed, modelOf} from "./food.js";
export const make = (a, arg) => new Plane(a, arg || {});
const MENU = ["spaghetti", "sandwich", "butter-chicken", "sushi", "pizza", "fried-rice", "pancakes", "fruit-salad", "popcorn", "cookie", "cupcake", "slushie", "milkshake", "orange-juice", "lemonade", "hot-chocolate", "water"], SEAT = .4, SX = [-.42, .42, 1.02, -1.02], TALK = ["I'm going to see my grandma!", "I can see my house from here!", "Have you tried the popcorn?", "I packed my swimmers!", "Are we nearly there?", "I love flying!", "Look, that cloud is a bunny!"];
/* the crew wear the plane's colour */
export const crewSpec = (c) => { const top = newPiece("top", "jacket") || {}, b = newPiece("bottom", "wide") || {}, s = newPiece("shoes", "trainers"); top.c = c; top.c2 = "#ffffff"; top.p = "plain"; b.c = "#2b3256"; b.p = "plain"; return {id: "crew", name: "Kiri", g: "girl", age: 30, t: "kid", c: "#a0623c", h: "buns", hc: "#2b1d14", e: "happy", m: "grin", wear: {top, bottom: b, shoes: s}}; };
class Plane extends Scene {
  constructor(a, arg) {
    super(a); this.to = arg.to && landOf(arg.to); this.arg = arg; this.sky = "linear-gradient(#58aef5,#d9f1ff)"; this.light({size: 6, at: [2, 7, 7], look: [0, .4, 0], skyK: 1.05, ground: "#fff0e6"}); this.cabin = new T.Group(); this.out = new T.Group(); this.scene.add(this.cabin, this.out); this.mode = "in"; this.alt = 0; this.wall = this.scene.background = new T.Color(mix(a.p.pl, "#ffffff", .6)); this.speed = 0;
    this.makeCabin(); this.makeSky();
  }
  /* ---------- inside */
  makeCabin() {
    const a = this.a, c = a.p.pl, G = this.cabin; this.pane = picture(256, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#4fa8f0"); g.addColorStop(1, "#d6f0ff"); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = "#fff"; for (const [X, Y, r] of [[40, 88, 18], [62, 82, 24], [88, 92, 16], [150, 50, 12], [168, 46, 16], [186, 53, 10], [220, 104, 20], [240, 100, 14]]) { x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); } }); this.pane.wrapS = T.RepeatWrapping;
    this.gate = picture(64, 64, (x, w, h) => { x.fillStyle = "#bfe6ff"; x.fillRect(0, 0, w, h); x.fillStyle = "#93d17c"; x.fillRect(0, h * .62, w, h); });
    this.still((p) => {
      p.box(4.4, .1, 7, "-#6f86c9", 0, -.05, -1.6, .02); p.box(.62, .012, 7, "-#8ea2dd", 0, .006, -1.6, .003);
      // the round walls and ceiling
      const S = new T.CylinderGeometry(2.12, 2.12, 7.2, 40, 1, true, PI * .5 - .32, PI + .64); const w = p.add(S, "=#fbf8ff", 0, 1.02, -1.7); w.rotation.set(PI / 2, 0, 0); w.rotation.set(-PI / 2, 0, 0); p.box(4.3, 3.6, .1, mix(c, "#ffffff", .55), 0, 1.4, -4.7, .02); p.box(.95, 1.95, .08, "#ffffff", 0, .98, -4.62, .04); p.flat("heart", .05, c, 0, 1.45, -4.55, .16, .02);
      for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const b = p.box(.78, .36, 1.42, "#ffffff", s * 1.36, 2.02, .55 - i * 1.5, .1); b.rotation.z = s * -.32; p.box(.03, .03, .3, "$#c9cfe6", s * .98, 1.92, .55 - i * 1.5, .01); } p.box(.05, .05, 6.4, "*#fff6d8", s * .78, 2.42, -1.6, .02); p.box(.03, .12, 7, c, s * 1.99, .52, -1.6, .01); }
      // seats
      for (let r = 0; r < 3; r++) for (const x of SX) { const q = p.sub(x, 0, -r * 1.28); q.box(.52, .14, .5, c, 0, SEAT - .1, -.02, .05); q.box(.5, .86, .14, c, 0, SEAT + .36, -.3, .06); q.box(.36, .24, .06, "#ffffff", 0, SEAT + .66, -.24, .03); q.box(.06, .2, .46, "#5a6596", x < 0 ? -.28 : .28, SEAT + .05, 0, .02); q.box(.06, .2, .46, "#5a6596", x < 0 ? .28 : -.28, SEAT + .05, 0, .02); q.rod(.03, .03, .3, "$#c9cfe6", 0, .14, 0, 1, 8); }
      // little tables for the front row
      for (const x of SX) { p.box(.5, .035, .36, "#ffffff", x, .66, .62, .015); p.rod(.02, .02, .64, "$#c9cfe6", x, .33, .74, 1, 8); }
    }, G);
    this.wins = []; const wg = new T.CircleGeometry(1, 24); this.wm = new T.MeshBasicMaterial({map: this.gate}); this.frames = this.still((p) => { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = .75 - i * .82, o = p.ring(1, .16, "#e6e0f5", s * 2.03, 1.28, z, [.2, .27, .2], 22); o.rotation.y = -s * PI / 2; } }, G); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const o = new T.Mesh(wg, this.wm); o.position.set(s * 2.04, 1.28, .75 - i * .82); o.rotation.y = -s * PI / 2; o.scale.set(.19, .26, 1); G.add(o); }
    // us in the front row, other people behind
    this.we = a.party(0, 0); this.folk.push(...this.we); this.we.forEach((w, i) => { w.sit(G, SX[i], SEAT, 0); w.f.J.armL.scale.setScalar(1); w.g.userData.hit = "we"; w.sx = SX[i]; });
    const mine = new Set(this.we.map((w) => w.id)), others = a.all().filter((o) => !mine.has(o.id)), specs = [...STARTERS.filter((s) => !mine.has(s.id)), ...others.filter((o) => o.kind === "ch").map((o) => null)].filter(Boolean), seats = [[SX[3], 0], [SX[0], 1], [SX[1], 1], [SX[2], 2], [SX[3], 1]]; this.others = []; specs.slice(0, 4).forEach((s, i) => { const o = still(s, "sit", {mood: i === 3 ? "oh" : ""}); o.position.set(seats[i][0], SEAT, -seats[i][1] * 1.28); o.userData.hit = "other"; G.add(o); this.others.push(o); });
    // the crew and the trolley
    const k = this.crew = a.walker({kind: "sp", id: "crew", name: "Kiri", c: crewSpec(c)}, 0, 0); this.folk.push(k); G.add(k.g); k.g.position.z = -3.9; k.g.userData.hit = "crew"; const t = this.cart = new T.Group(); this.still((p) => { p.box(.44, .74, .56, "#dfe6f6", 0, .5, 0, .05); p.box(.48, .05, .6, "#ffffff", 0, .9, 0, .02); for (let i = 0; i < 3; i++) p.box(.36, .17, .02, mix(c, "#ffffff", .3), 0, .28 + i * .22, .285, .008); for (const [x, z] of [[-.16, .2], [.16, .2], [-.16, -.2], [.16, -.2]]) p.ball(.05, "#3a3f58", x, .06, z, 1, 10); p.rod(.05, .045, .2, "%#cfefff", -.13, 1.02, .12, 1, 14); p.rod(.045, .04, .14, "#3fa9f5", -.13, 1.0, .12, 1, 14); p.rod(.05, .05, .24, "#ff8a1f", .02, 1.04, .15, 1, 14); p.rod(.03, .03, .06, "#ffffff", .02, 1.18, .15); p.box(.16, .08, .16, "#ffc531", .13, .96, -.1, .02); p.ball(.055, "#e8392f", .12, 1.0, .14, 1, 12); }, t); G.add(t); t.position.set(0, 0, -3.35); t.userData.hit = "crew";
  }
  /* ---------- outside */
  makeSky() {
    const a = this.a, O = this.out, c = this.to ? this.to.c : "#86c96f"; this.jet = makeJet(a.p.pl); this.jet.userData.hit = "jet"; O.add(this.jet); O.visible = false; const R = dice(11);
    this.ground = this.still((p) => { p.box(260, .1, 120, "-#8fce77", 0, -.36, -34, .02); p.box(260, .04, 7, "-#8b90a8", 0, -.29, 0, .01); for (const [x, z, r] of [[-60, -60, 16], [-20, -70, 20], [30, -62, 17], [70, -70, 22]]) p.ball(r, "-#79bd66", x, -9, z, [1.6, 1, 1], 18); }, O);
    this.lines = this.still((p) => { for (let i = 0; i < 26; i++) p.box(1.8, .02, .22, "-#ffffff", -39 + i * 3, -.26, 0, .005); for (let i = 0; i < 26; i++) { const z = -9 - R() * 16; p.rod(.12, .16, 1, "-#8a5b36", -39 + i * 3, .1, z, 1, 6); p.ball(.8, i % 3 ? "-#4da65c" : "-#6bbd63", -39 + i * 3, 1.1, z, [1, 1.2, 1], 10); } }, O);
    this.clouds = new Clouds(O, 26, (i) => ({x: -45 + R() * 90, y: -9 + R() * 17, z: -34 + R() * 24, s: .8 + R() * 1.9, k: .5 + R() * .6, r: R() * .5})); for (let i = 0; i < 4; i++) this.clouds.l[i] = {...this.clouds.l[i], y: -5.5 + R() * 1.5, z: 3 + R() * 3, s: 1}; this.clouds.m.visible = false;
  }
  view(r) {
    if (this.mode === "in") return this.eating ? {look: [this.eating.sx * .7, .86, .2], dir: [0, .26, 1], need: [1.9, 1.5], low: 70, k: 3.5} : r < 1 ? {look: [.25, 1.0, 0], dir: [0, .27, 1], need: [2.75, 2.1], low: 74} : {look: [0, 1.08, 0], dir: [0, .22, 1], need: [3.7, 2.05], low: 74};
    const d = this.mode === "up" ? [-.35 + this.alt * .5, .16, 1] : [.25, .1, 1]; return {look: [0, 1.4, 0], dir: d, need: [r < 1 ? 11 : 14, 7.2], low: 60, k: 2.6};
  }
  start() { const a = this.a; if (this.arg.land) return this.landing(); if (this.to) this.takeoff(); else { this.seat(); setTimeout(() => { if (!this.over) a.say("Welcome aboard! Choose where to fly, or ask for something yummy."); a.snd.tada(); }, 350); } }
  set(mode) { this.mode = mode; const inn = mode === "in"; this.cabin.visible = inn; this.out.visible = !inn; this.scene.background = inn ? this.wall : null; this.a.cam.pos = null; this.a.view(); this.a.shade(); }
  /* the buttons while sitting down */
  seat() {
    const a = this.a, f = this.flying; this.eating = null; a.back(f ? null : "Airport", () => a.go("hall")); a.sides(f ? [{n: this.mode === "in" ? "Look outside" : "Back inside", k: "outside", icon: this.mode === "in" ? ICON.out : ICON.back, tap: () => { this.set(this.mode === "in" ? "sky" : "in"); this.seat(); }}, this.mode === "in" ? {n: this.dark ? "Wake up" : "Sleep time", k: "night", tap: () => this.night()} : null] : []);
    a.act(this.mode === "in" ? [{n: "Food, please!", k: "food", icon: ICON.bell, tap: () => this.menu()}, f ? {n: `Land in ${said(this.to.n)}`, main: 1, k: "land", icon: ICON.plane, tap: () => this.landing()} : {n: "Where to?", main: 1, k: "where", icon: ICON.globe, tap: () => a.go("globe", {})}] : [{n: `Land in ${said(this.to.n)}`, main: 1, k: "land", icon: ICON.plane, tap: () => this.landing()}]); a.tray([]); a.view();
  }
  night() { const a = this.a; this.dark = !this.dark; const k0 = this.sun.intensity, h0 = this.hemi.intensity, k1 = this.dark ? .35 : 1.9, h1 = this.dark ? .32 : 1.05; a.tween(.8, (t) => { this.sun.intensity = k0 + (k1 - k0) * t; this.hemi.intensity = h0 + (h1 - h0) * t; this.scene.environmentIntensity = this.dark ? .5 - .38 * t : .12 + .38 * t; }); this.wm.color.set(this.dark ? "#27356e" : "#ffffff"); a.say(this.dark ? "Shh. Everybody close your eyes." : "Good morning, everybody!"); this.seat(); }
  /* ---------- food */
  menu(who) {
    const a = this.a, w = who || this.we.find((q) => !q.busy) || this.we[0]; if (w.busy) return; this.eating = w; a.act([]); a.sides([]); a.back("Back", () => this.seat()); a.view(); a.snd.sparkle(); const k = this.crew; if (this.cart.position.z < -1) { k.f.act("walk"); a.tween(1.5, (t) => { const z = -3.9 + ease(t) * 3.45; k.g.position.z = z; this.cart.position.z = z + .55; }, () => { k.f.act("wave"); }); } a.say(this.we.length > 1 ? `${w.name}! What would you like to eat?` : "What would you like to eat?");
    a.tray([{n: "Type anything", k: "type", wide: 1, hot: 1, pic: ICON.type, tap: () => typeFood(a, "What would you like?", (q) => this.serve(w, q))}, ...MENU.map((id) => { const q = foodOf(id); return q.food && foodCard(a, q, () => this.serve(w, q)); })]);
  }
  serve(w, q) { const a = this.a; a.tray([]); a.back(null); a.say(`Here you are! ${q.name}!`); this.crew.f.act("pose"); const from = new T.Vector3(0, 1.1, .1), to = new T.Vector3(w.sx, .682, .6); feed(this, w, modelOf(q), from, to, .15, {done: () => { a.snd.sparkle(); w.f.face.happy(2); a.burst(new T.Vector3(w.sx, 1.3, .3), 12, RAINBOW, {k: .5}); if (this.eating === w) { a.say(pick(["Yum!", "That was delicious!", "All gone!"])); this.seat(); } }}); a.after(1.2, () => { if (this.eating === w) { a.back("Back", () => this.seat()); } }); }
  /* ---------- up and away, and down again. A tap skips ahead. */
  takeoff() {
    const a = this.a, l = this.to; this.set("up"); this.kind = "up"; a.act([{n: "Skip", k: "skip", tap: () => this.skip()}]); a.say(`Fasten your seat belts! We're off to ${said(l.n)}!`); a.snd.hold(420, .06, 70); this.clouds.m.visible = true; this.clouds.l.forEach((c) => { c.y += 26; }); this.clouds.set(); let last = 0; this.cut = a.tween(6.2, (t) => { const s = t * 6.2; this.speed = Math.min(26, s * 11); const up = clamp((s - 1.7) / 4.2, 0, 1), e = ease(up); this.alt = e; const dy = (e - last) * 26; last = e; this.clouds.l.forEach((c) => { c.y -= dy; }); this.ground.position.y = this.lines.position.y = -e * 30; this.jet.rotation.z = Math.sin(clamp(up * 1.3, 0, 1) * PI) * .3; this.jet.userData.y = e * .6; if (up > .3) this.jet.gear.visible = false; }, () => { a.snd.release(); this.flying = true; this.ground.visible = this.lines.visible = false; this.wm.map = this.pane; this.wm.needsUpdate = true; this.set("in"); this.seat(); a.snd.tada(); a.say(`This is your captain. We're up in the clouds! Tell me when to land in ${said(l.n)}.`, 5); });
  }
  landing() {
    const a = this.a, l = this.to; if (this.kind === "down") return; this.kind = "down"; this.set("up"); a.tray([]); a.act([{n: "Skip", k: "skip", tap: () => this.skip()}]); a.sides([]); a.back(null); a.say(`Here comes ${said(l.n)}!`); a.snd.hold(420, .06, 70); this.ground.visible = this.lines.visible = this.clouds.m.visible = true; let last = 0; this.jet.gear.visible = true; this.cut = a.tween(4.6, (t) => { const e = ease(clamp(t / .72, 0, 1)); this.alt = 1 - e; const dy = (e - last) * 26; last = e; this.clouds.l.forEach((c) => { c.y += dy; }); this.ground.position.y = this.lines.position.y = -(1 - e) * 30; this.jet.rotation.z = t < .72 ? -.1 + e * .2 : .1 * (1 - (t - .72) / .1 > 0 ? 1 - (t - .72) / .1 : 0); this.jet.userData.y = (1 - e) * .6; this.speed = t < .72 ? 26 : 26 * (1 - (t - .72) / .28); if (t > .72 && !this.bump) { this.bump = 1; a.snd.hiss(.5, 700, .12); a.burst(new T.Vector3(-.5, -.1, .6), 10, ["#ffffff", "#dfe3ee"], {k: 1.4}); } }, () => { a.snd.release(); a.go("land", {id: l.id}); });
  }
  skip() { if (this.cut && this.cut.t > .3) this.cut.t = this.cut.len; }
  loop() { const a = this.a; if (this.roll) return; this.roll = 1; a.snd.swoosh(); a.say("Wheee!", 1.4); a.tween(1.4, (t) => { this.jet.rotation.x = ease(t) * PI * 2; }, () => { this.jet.rotation.x = 0; this.roll = 0; }); }
  tap(x, y) {
    const a = this.a; if (this.mode === "up") { if (this.cut && this.cut.t > .8) this.cut.t = this.cut.len; return; } if (this.mode === "sky") { const h = a.hitTag(x, y, [this.jet]); if (h) this.loop(); return; }
    this.hit(a.hitTag(x, y, [...this.we.map((w) => w.g), ...this.others, this.crew.g, this.cart]));
  }
  touches() { return this.mode === "sky" ? [{n: "Do a loop", tap: () => this.loop()}] : this.mode !== "in" ? [] : [...this.we.filter((w) => !w.busy).map((w) => ({n: `Food for ${w.name}`, tap: () => this.hit({hit: "we", o: w.g})})), ...this.others.map((o, i) => ({n: `Talk to passenger ${i + 1}`, tap: () => this.hit({hit: "other", o})}))]; }
  hit(h) { const a = this.a; if (!h) return; a.snd.pop(); if (h.hit === "we") { const w = h.o.userData.walker; if (!w.busy) this.menu(w); } else if (h.hit === "crew") this.menu(); else { this.nod = h.o; this.nodT = 1; a.say(this.dark ? "Zzz..." : pick(TALK)); }
  }
  step(dt) {
    super.step(dt); const a = this.a; if (this.nodT > 0) { this.nodT -= dt; this.nod.scale.y = 1 + Math.sin(this.nodT * 14) * .04 * this.nodT; } if (this.mode === "in") { if (this.flying && !a.calm) { this.pane.offset.x -= dt * .05; this.cabin.position.y = Math.sin(this.t * 1.3) * .008; } if (this.dark) for (const w of this.we) { w.f.face.blinkAt = .06; } return; }
    if (this.mode === "sky") this.speed = 14; const v = this.speed * dt; this.clouds.drift(-v * (a.calm ? .3 : 1), -48, 48); this.lines.position.x = ((this.lines.position.x || 0) - v) % 3; if (!a.calm) this.jet.position.y = (this.jet.userData.y || 0) + Math.sin(this.t * 1.6) * .08 * (this.alt || (this.mode === "sky" ? 1 : 0)); if (this.mode === "up") a.view();
  }
  end() { this.a.snd.release(); this.pane.dispose(); this.gate.dispose(); super.end(); }
}
