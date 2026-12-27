/* The airport: who is flying, your suitcase, the big window with your plane, the ice cream cart, and the gate. */
import {T, Pen, pack, PI, still, blob, pick, dice, mix, shade, STARTERS, bodyOf, flagOn, picture, sign, RAINBOW, clamp, colourName} from "./parts.js";
import {Scene} from "./base.js";
import {makeJet} from "./jet.js";
import {makeCase} from "./cases.js";
import {LANDS} from "./lands.js";
import {ICON} from "./airport.js";
import {makeCart} from "./scoops.js";

export const make = (a) => new Hall(a);
class Hall extends Scene {
  constructor(a) {
    super(a); this.sky = "linear-gradient(#7cc7ff,#dff3ff)"; this.scene.background = new T.Color("#cfeaff"); this.light({size: 9, at: [4, 9, 8], look: [0, 0, 0], sun: "#fff3e2", ground: "#ffe9da"});
    const R = dice(7);
    // outside the window: grass, runway, the tower, hills, and your plane
    this.still((p) => {
      p.box(60, .1, 30, "-#9ad67f", 0, -.12, -22, .02); p.box(60, .06, 5.2, "-#8b90a8", 0, -.03, -13.4, .02); for (let i = 0; i < 12; i++) p.box(1.4, .02, .16, "-#ffffff", -20 + i * 3.6, .02, -13.4, .005);
      for (const [x, z, r, c] of [[-13, -36, 9, "#86c96f"], [2, -38, 10, "#93d17c"], [16, -36, 9, "#7fc268"]]) p.ball(r, "-" + c, x, -5.6, z, [1.5, 1, 1], 20);
      p.rod(.55, .75, 5.2, "#ffffff", 8.4, 2.6, -21, 1, 18); p.rod(1.35, .9, 1.1, "~#5aa7e0", 8.4, 5.7, -21, 1, 18); p.rod(1.5, 1.4, .25, "#ff8a1f", 8.4, 6.35, -21, 1, 18); p.rod(.04, .04, 1.2, "#ffffff", 8.4, 7, -21); p.ball(.13, "*#ff5c5c", 8.4, 7.65, -21);
    });
    this.jet = makeJet(a.p.pl); this.add(this.jet, 1.1, .33, -10.6, -.42, .98); this.jet.userData.hit = "gate"; this.jet.traverse((o) => { if (o !== this.jet) o.userData.hitless = 1; });
    // the hall itself
    this.still((p) => {
      p.box(22, .1, 9.5, "~#eef1fb", 0, -.05, .6, .02); for (let i = -5; i <= 5; i++) p.box(.03, .004, 9.4, "-#d5dbef", i * 1.9, .004, .6, .001); p.box(22, .006, 1.05, "-#ffd98a", 0, .004, 2.2, .002);
      p.box(22, .5, .3, "#ffffff", 0, .25, -4.0); p.box(22, .75, .34, "#ffffff", 0, 5.35, -4.0); for (let i = -5; i <= 5; i++) p.box(.13, 5, .2, "#ffffff", i * 2.1, 2.6, -4.0, .03); p.box(22, .1, .14, "#ffffff", 0, 3.6, -4.0, .03); p.box(22, .2, 3, "#fdf6ff", 0, 5.8, -2.6);
      for (let i = 0; i < 5; i++) { p.rod(.02, .02, .6, "#c9cfe6", -7 + i * 3.5, 5.4, -1.8); p.ball(.26, "*#fff4c9", -7 + i * 3.5, 5.05, -1.8, [1, .7, 1]); p.rod(.3, .16, .16, RAINBOW[i], -7 + i * 3.5, 5.25, -1.8, 1, 18); }
      // check-in desk with a belt that carries the cases
      const d = p.sub(-4.6, 0, -1.5); d.box(2.5, .95, .7, "#ffffff", 0, .48, 0, .08); d.box(2.6, .1, .82, a.p.pl, 0, .98, 0, .04); d.box(2.3, .16, .04, mix(a.p.pl, "#ffffff", .35), 0, .6, .37, .01); d.box(.5, .36, .05, "#3a3f58", .62, 1.25, .05, .02).rotation.y = PI; d.rod(.03, .03, .2, "#c9cfe6", .62, 1.06, .02);
      const b = p.sub(-6.9, 0, -.9); b.box(1.5, .34, 3.6, "$#d6ddec", 0, .17, 0, .08); b.box(1.2, .06, 3.6, "-#3a3f58", 0, .37, 0, .02); b.box(1.7, 1.45, .7, "#7b5cff", 0, .95, -1.5, .1); b.box(1.15, .8, .74, "#2b2340", 0, .78, -1.48, .05); for (let i = 0; i < 6; i++) b.box(.16, .5, .03, "-#5a45a0", -.44 + i * .176, .86, -1.09, .01);
      // seats and plants
      for (const x of [3.9, 5.1, 6.3]) { const s = p.sub(x, 0, -2.5); s.box(1.05, .1, .7, "#17c1b4", 0, .46, 0, .05); s.box(1.05, .62, .1, "#17c1b4", 0, .82, -.34, .05); for (const k of [-.42, .42]) s.rod(.03, .03, .44, "$#c9cfe6", k, .22, .1); }
      for (const [x, z] of [[-2.6, -3.2], [7.6, -2.9]]) { const s = p.sub(x, 0, z); s.rod(.32, .24, .55, "#ff8a1f", 0, .28, 0, 1, 18); s.fluff([[0, 1, 0, .42], [.28, .8, .1, .28], [-.28, .82, .05, .3], [0, 1.38, 0, .28]], "#3f9a55"); }
      // the gate: an arch and a red carpet to the plane
      const g = p.sub(1.2, 0, -3.7); for (const s of [-1, 1]) g.box(.26, 3.1, .5, a.p.pl, s * 1.05, 1.55, 0, .08); g.box(2.36, .6, .5, a.p.pl, 0, 3.2, 0, .1); g.box(1.5, .02, 3.4, "-#e0457b", 0, .012, 1.4, .004);
    });
    const gate = sign("Planes", 1.9, .44, a.p.pl, "#ffffff"); this.add(gate, 1.2, 3.2, -3.43);
    this.board = new T.Mesh(new T.PlaneGeometry(3.4, 1.7), new T.MeshBasicMaterial({map: picture(680, 340, (x, w, h) => { x.fillStyle = "#1d2340"; x.fillRect(0, 0, w, h); const l = LANDS.slice().sort(() => R() - .5).slice(0, 6); l.forEach((q, i) => { const X = i % 2 ? w / 2 + 14 : 18, Y = 22 + Math.floor(i / 2) * 104; x.fillStyle = "#2c3560"; x.fillRect(X - 6, Y - 6, w / 2 - 26, 92); x.save(); x.translate(X + 6, Y + 14); flagOn(x, q.id, 78, 52); x.restore(); x.fillStyle = "#ffd23f"; x.font = "600 30px Fredoka, sans-serif"; x.textBaseline = "middle"; let s = 32; while (x.measureText(q.n).width > w / 2 - 142 && s > 16) { s -= 2; x.font = `600 ${s}px Fredoka, sans-serif`; } x.fillText(q.n, X + 98, Y + 41); }); })})); this.add(this.board, -2.2, 3.4, -3.55); this.still((p) => { p.box(3.6, 1.9, .1, "#ffffff", -2.2, 3.4, -3.63, .08); for (const s of [-1, 1]) p.rod(.03, .03, 1.2, "$#c9cfe6", -2.2 + s * 1.2, 4.9, -3.62); });
    // the ice cream cart
    this.cart = makeCart("#ff8fc0", "#17c1b4"); this.add(this.cart, 4.4, 0, .1, -.25); this.cart.userData.hit = "ice"; this.cartSign = sign("Ice cream", 1.5, .34, "#ffffff", "#e0457b"); this.cartSign.position.set(0, 2.42, .56); this.cart.add(this.cartSign);
    // people waiting, and the desk helper
    const wear = [STARTERS[2], STARTERS[5], STARTERS[6], STARTERS[7]], mine = new Set(a.crew().map((o) => o.id)); const free = wear.filter((s) => !mine.has(s.id));
    free.slice(0, 2).forEach((s, i) => { const x = [4.0, 6.15][i], o = still(s, "sit"); this.add(o, x, .1 + (i ? .02 : .02), -2.42, 0); o.userData.hit = "sitter"; }); const h = still({...STARTERS[7], id: "desk", name: "", c: "#7b4a2d", wear: {}}, "idle", {mood: "grin"}); this.add(h, -4.8, .08, -2.05); h.userData.hit = "helper"; this.helper = h;
    // us, with our suitcase
    this.we = this.walkers(a.party(.1, 1.5)); this.we.forEach((w) => { w.g.userData.hit = "we"; }); this.bag = makeCase(a.p.bag); this.add(this.bag, 1.75, 0, 1.75, -.35); this.bag.userData.hit = "case";
    this.lead = 0;
  }
  start() { this.home(); setTimeout(() => { if (!this.over) this.a.say("Welcome to the airport! Where will we fly today?"); }, 350); }
  view(r) { const tall = r < 1.05; return tall ? {look: [1.1, 1.75, 0], dir: [0, .16, 1], need: [6.6, 5.2], low: 78} : {look: [.4, 1.95, 0], dir: [0, .13, 1], need: [10.6, 5.3], low: 74}; }
  home() {
    const a = this.a; a.back(null); a.sides([a.photos().length ? {n: "My photos", icon: ICON.photos, tap: () => a.album()} : null]); a.act([{n: "Get on the plane", main: 1, icon: ICON.plane, k: "fly", tap: () => this.board2()}]);
    const jets = ["#ff7ab8", "#e8392f", "#ff8a1f", "#ffc531", "#2bb673", "#17c1b4", "#1fa6e0", "#7b5cff"];
    a.tray([{n: "Suitcase", k: "case", model: () => makeCase(a.p.bag), pk: "case" + a.p.bag.c + a.p.bag.p + a.p.bag.st.join(), rot: [.12, -.4, 0], tap: () => a.go("case")}, {n: "Who's flying?", k: "who", pic: a.crew()[0].kind === "ch" ? a.face(a.crew()[0]) : "", ...(a.crew()[0].kind === "ch" ? {} : {pk: "hd-" + a.crew()[0].id, rot: [0, .15, 0], model: () => a.headOf(a.crew()[0])}), tap: () => this.who()}, {n: "Ice creams", k: "ice", model: () => makeCart("#ff8fc0", "#17c1b4"), pk: "cart", rot: [.1, -.4, 0], tap: () => a.go("ice", {from: "hall"})}, {head: "Paint your plane"}, ...jets.map((c) => ({n: `${colourName(c)} plane`, k: "jet" + c, dab: c, on: a.p.pl === c, tap: () => { a.p.pl = c; a.save(); const j = makeJet(c); j.position.copy(this.jet.position); j.rotation.copy(this.jet.rotation); j.scale.copy(this.jet.scale); j.userData.hit = "gate"; this.jet.removeFromParent(); this.jet.traverse((o) => o.geometry && o.geometry.dispose()); this.scene.add(j); this.jet = j; a.snd.sparkle(); a.burst(new T.Vector3(1, 2, -8), 20, [c, "#ffffff", "#ffd23f"], {k: 2}); this.home2(); }}))]);
  }
  home2() { const x = this.a.trayBox.scrollLeft; this.home(); this.a.trayBox.scrollLeft = x; }
  /* choose up to three travellers */
  who() {
    const a = this.a, all = a.all(); let ids = a.crew().map((o) => String(o.id)); a.back("Airport", () => this.home()); a.act([]); a.say("Who is coming on the plane?");
    const draw = (keep) => a.tray(all.slice(0, 40).map((o) => a.whoCard(o, ids.includes(String(o.id)), () => { const id = String(o.id); if (ids.includes(id)) { if (ids.length > 1) ids = ids.filter((q) => q !== id); } else ids = [...ids.slice(-2), id]; a.p.who = ids; a.save(); this.swap(); if (ids.includes(id)) a.kit.speak(`${o.name}! You're coming too!`); draw(true); })), keep); draw();
  }
  swap() { const a = this.a, want = a.crew(); this.folk = this.folk.filter((w) => { if (want.some((o) => o.id === w.id)) return true; w.g.removeFromParent(); w.end(); return false; }); const X = [.1, -.85, 1.05]; want.forEach((o, i) => { let w = this.folk.find((q) => q.id === o.id); if (!w) { w = a.walker(o, -7, 2.4); this.walkers([w]); w.g.userData.hit = "we"; } w.go(X[i], 1.5 - (i ? .35 : 0), () => w.f.act("wave")); }); this.we = this.folk.slice(); }
  /* up the carpet and on to the plane */
  board2() { const a = this.a; if (this.going) return; this.going = 1; a.tray([]); a.act([]); a.say("All aboard!"); a.snd.tada(); this.we.forEach((w, i) => a.after(i * .25, () => { if (!this.over) w.go(1.2 + (i - 1) * .3, -4.4 - i * .3); })); a.after(1.6, () => a.go("plane")); }
  sitters() { return this.scene.children.filter((o) => o.userData.hit === "sitter"); }
  touches() { return this.going ? [] : [{n: "Talk to the airport helper", tap: () => this.hit({hit: "helper", o: this.helper})}, ...this.sitters().map((o, i) => ({n: `Talk to passenger ${i + 1}`, tap: () => this.hit({hit: "sitter", o})})), ...this.we.map((w) => ({n: `Say hi to ${w.name}`, tap: () => this.hit({hit: "we", o: w.g})}))]; }
  tap(x, y) { this.hit(this.a.hitTag(x, y, [this.jet, this.cart, this.bag, this.helper, ...this.sitters(), ...this.folk.map((w) => w.g)])); }
  hit(h) {
    const a = this.a; if (!h || this.going) return; a.snd.pop(); const k = h.hit;
    if (k === "gate") this.board2(); else if (k === "ice") a.go("ice", {from: "hall"}); else if (k === "case") a.go("case"); else if (k === "we") { const w = h.o.userData.walker; w.f.act(pick(["wave", "jump", "twirl", "cheer"])); a.kit.speak(`${w.name}! That's me!`); } else if (k === "helper") { a.say("Hello! Pack your suitcase, then get on the plane."); this.nod = h.o; this.nodT = 1; } else { this.nod = h.o; this.nodT = 1; a.say(pick(["I'm flying to see my family!", "I love looking at the planes!", "Have a lovely trip!"])); }
  }
  step(dt) { super.step(dt); if (this.nodT > 0) { this.nodT -= dt; this.nod.scale.y = 1 + Math.sin(this.nodT * 12) * .03 * this.nodT; } if (!this.a.calm) this.jet.position.y = .33 + Math.sin(this.t * 1.4) * .012; }
}
