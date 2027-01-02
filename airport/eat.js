/* a table in a restaurant. Most places cook beautifully. Chef Oops does not. */
import {T, Pen, pack, PI, pick, ease, mix, shade, RAINBOW, newPiece, bodyOf, sign, flagUrl} from "./parts.js";
import {Scene} from "./base.js";
import {landOf} from "./lands.js";
import {ICON} from "./airport.js";
import {foodOf, foodCard, typeFood, feed, modelOf} from "./food.js";
import {OOPS, YUCK, yuckModel} from "./oops.js";
import {dine} from "../eat/eat.js";
export async function make(a, arg) { const l = landOf(arg.id), m = await import(`./lands/${l.id}.js`); return new Table(a, l, m.default, arg); }
const TY = .64, SEAT = .42;
class Table extends Scene {
  constructor(a, l, d, arg) {
    super(a); this.l = l; this.arg = arg; const o = this.oops = !!arg.oops, e = this.e = o ? {n: "Chef Oops", c: "#ff8a1f", wall: "#ffe9b0", menu: []} : arg.shop ? d.shop : d.eat, wall = e.wall; this.sky = `linear-gradient(${wall},#ffffff)`; this.scene.background = new T.Color(wall); this.light({size: 4.5, at: [2.5, 6, 5.5], look: [0, .5, 0], ground: mix(e.c, "#ffffff", .7)});
    this.still((p) => {
      p.box(14, .1, 9, "-" + mix(e.c, "#fff3e0", .78), 0, -.05, 0, .02); for (let i = -4; i < 5; i++) p.box(.03, .004, 9, "-" + mix(e.c, "#d9c9b0", .7), i * 1.2, .004, 0, .001); p.box(14, 5, .2, "-" + wall, 0, 2.4, -2.6, .02); p.box(14, 1.1, .1, "-" + mix(e.c, "#ffffff", .3), 0, .55, -2.46, .02); p.box(14, .1, .18, "#ffffff", 0, 1.12, -2.42, .03);
      // a window with the country outside
      const w = p.sub(-2.15, 2.0, -2.46); w.box(1.9, 1.35, .08, "#ffffff", 0, 0, 0, .04); w.box(1.72, 1.17, .06, "-" + d.sky[0], 0, 0, .03, .02); w.box(1.72, .3, .05, "-" + d.ground, 0, -.44, .05, .02); w.ball(.13, "*#fff3c4", .5, .3, .06, [1, 1, .2], 14); w.box(.05, 1.17, .08, "#ffffff", 0, 0, .06, .01); for (const s of [-1, 1]) w.box(.26, 1.5, .08, e.c, s * .98, 0, .08, .03);
      p.box(.95, 1.95, .1, shade(e.c, .8), 2.6, .98, -2.46, .04); p.ball(.05, "$#ffc531", 2.28, 1, -2.38, 1, 8); for (let i = 0; i < 5; i++) { const x = -3.2 + i * 1.6; p.rod(.012, .012, .5, "#8a7a6a", x, 3.05, -.6, 1, 5); p.ball(.15, "*#fff0c0", x, 2.72, -.6, [1, .85, 1], 12); p.cone(.24, .18, e.c, x, 2.86, -.6, 1, 16); }
      // the table and chairs
      p.box(3.5, .07, .95, "#ffffff", 0, TY - .035, .62, .03); for (let i = 0; i < 14; i++) p.box(.25, .26, .02, i % 2 ? "#ffffff" : e.c, -1.625 + i * .25, TY - .14, 1.1, .008); p.box(3.5, .012, .34, mix(e.c, "#ffffff", .5), 0, TY + .004, .62, .003); for (const x of [-1.5, 1.5]) p.rod(.05, .06, .6, "#8a5b36", x, .3, .62, 1, 10); for (const x of [-1, 0, 1]) { p.box(.5, .07, .46, e.c, x, SEAT - .05, -.02, .03); p.box(.5, .6, .07, e.c, x, SEAT + .3, -.27, .04); for (const k of [-.2, .2]) p.rod(.025, .025, .4, "#8a5b36", x + k, .2, .12, 1, 6); }
      p.rod(.07, .06, .16, "~#8fd3ff", .5, TY + .08, .5, 1, 12); for (let i = 0; i < 3; i++) { p.rod(.008, .008, .18, "#3f9a55", .5 + (i - 1) * .03, TY + .22, .5, 1, 4); p.ball(.045, ["#ff5c93", "#ffd23f", "#ffffff"][i], .5 + (i - 1) * .06, TY + .32, .5, 1, 8); }
      if (o) { for (const [x, y, r] of [[-.4, 2.6, .35], [.25, 2.8, .28], [.8, 2.5, .32], [.2, 2.35, .22]]) p.ball(r, "-#b5a99a", x, y, -2.52, [1, .8, .1], 10); p.box(.5, .4, .04, "#17c1b4", 1.3, 1.9, -2.48, .02).rotation.z = .2; }
    });
    const s = sign(e.n, 2.0, .36, e.c, "#ffffff"); this.add(s, .35, 2.06, -2.38); if (o) s.rotation.z = -.07;
    this.we = a.party(0, 0); this.folk.push(...this.we); const X = this.X = [[0], [-1, 1], [0, -1, 1]][this.we.length - 1]; this.we.forEach((w, i) => { w.sit(this.scene, X[i], SEAT, 0); w.g.userData.hit = "we"; w.sx = X[i]; });
    const spec = o ? null : d.folk[arg.shop ? 1 : 0].spec, w = this.chef = a.walker(o ? {kind: "ch", id: "oops", name: "Chef Oops", c: OOPS} : {kind: "sp", id: "waiter", name: spec.name, c: {...spec, id: "waiter"}}, 3.3, -1.5); this.walkers([w]); w.g.userData.hit = "chef"; w.face = -.5; if (o) { this.hat = new T.Group(); this.still((p) => { p.rod(.62, .56, .45, "-#ffffff", 0, 0, 0, 1, 18); for (const [x, y, z, r] of [[0, .48, 0, .52], [.38, .36, .1, .36], [-.4, .38, 0, .38], [.05, .4, .36, .34]]) p.ball(r, "-#ffffff", x, y, z, 1, 12); }, this.hat); this.hat.position.set(.08, 1.0, 0); this.hat.rotation.z = -.22; w.f.J.head.add(this.hat); }
    this.n = 0;
  }
  start() { const a = this.a; this.chef.go(this.we.length > 2 ? 2.0 : 1.95, -.7, () => { this.chef.face = -.55; this.chef.f.act("wave"); }); if (this.oops) this.oopsMenu(true); else this.menu(true); setTimeout(() => { if (!this.over) a.say(this.oops ? "Hello! I'm Chef Oops! I made it all myself!" : this.e.hello, 4); }, 350); }
  view(r) { const w = this.who; return w ? {look: [w.sx * .75 + (w.sx < 1 ? .25 : 0), .96, .1], dir: [0, .24, 1], need: [2.1, 1.55], low: 66, k: 3.5} : {look: [r < 1 ? .35 : .3, 1.06, 0], dir: [0, .2, 1], need: [r < 1 ? 3.7 : 4.5, 2.1], low: 66}; }
  out() { this.a.go("land", {id: this.l.id, at: this.oops ? "oops" : this.arg.shop ? "shop" : "eat"}); }
  next() { return this.we.find((w) => !w.busy && !w.fed) || (this.we.forEach((w) => { w.fed = 0; }), this.we.find((w) => !w.busy)) || this.we[0]; }
  menu(first) {
    const a = this.a, w = this.pickd && !this.pickd.busy ? this.pickd : this.next(); this.cur = w; this.who = null; a.back("Back outside", () => this.out()); a.act([]); a.view(); if (!first) a.say(this.we.length > 1 ? `${w.name}! What will you try?` : "What will you try next?");
    a.tray([...this.e.menu.map((f) => { const q = foodOf(f); return q.food && foodCard(a, q, () => this.serve(q)); }), {n: "Type anything", k: "type", wide: 1, hot: 1, pic: ICON.type, tap: () => typeFood(a, "What would you like?", (q) => this.serve(q))}]);
  }
  serve(q) { const a = this.a, w = this.cur; if (w.busy) return; this.who = w; this.pickd = null; a.tray([]); a.act([]); a.view(); a.say(`Here you are! ${q.name}!`); this.chef.f.act("pose"); feed(this, w, modelOf(q), new T.Vector3(this.chef.g.position.x - .3, 1, -.3), new T.Vector3(w.sx, TY + .01, .62), .2, {done: () => { w.fed = 1; a.snd.sparkle(); w.f.face.happy(2.4); a.burst(new T.Vector3(w.sx, 1.35, .3), 14, RAINBOW, {k: .5}); if (this.over) return; a.say(pick(["Yum! That was delicious!", "Mmm! So good!", "More, please!", "That's my new favourite!"]), 2.4); a.after(1.1, () => this.menu(true)); }}); }
  /* ---------- the silly one */
  oopsMenu(first) { const a = this.a, w = this.pickd && !this.pickd.busy ? this.pickd : this.next(); this.cur = w; this.who = null; a.back("Back outside", () => this.out()); a.act([]); a.view(); if (!first) a.say(`Who's brave? ${w.name}! What will you try?`); a.tray(YUCK.map((y) => ({n: y[0], k: "yuck-" + y[0], pk: "yuck-" + y[0], rot: [.5, -.3, 0], model: () => yuckModel(y), tap: () => this.yuck(y)}))); }
  noise(s) { const a = this.a, t = a.kit.tone; if (s === "crunch") for (let i = 0; i < 6; i++) a.snd.hiss(.05, 2200 + i * 200, .14, i * .07); else if (s === "clonk") { t(180, .12, 0, "square", .07); t(1400, .05, .01, "sine", .06); } else if (s === "boing") [200, 420, 260, 380].forEach((f, i) => t(f, .1, i * .08, "sine", .1)); else { a.snd.hiss(.25, 420, .16); t(140, .2, .05, "sine", .1); } }
  yuck(y) {
    const a = this.a, w = this.cur, m = yuckModel(y); if (w.busy) return; w.busy = true; this.who = w; this.pickd = null; a.tray([]); a.act([]); a.view(); a.say(`Ta-da! ${y[0]}!`); this.chef.f.act("cheer"); const from = new T.Vector3(this.chef.g.position.x - .3, 1, -.3), to = new T.Vector3(w.sx, TY + .01, .62); m.scale.setScalar(.22); this.scene.add(m); a.snd.swoosh();
    a.tween(.8, (t) => { m.position.lerpVectors(from, to, ease(t)); m.position.y += Math.sin(t * PI) * .35; m.rotation.y = t * 6; }, () => {
      m.rotation.y = 0; a.snd.tap(); w.f.face.look.set(0, -.6); const smoke = y[4] ? [.2, .7, 1.2, 1.8, 2.4] : []; for (const s of smoke) a.after(s, () => m.parent && a.burst(to.clone().add(new T.Vector3(0, .2, 0)), 2, ["#6b6776", "#8a8796"], {v: .1, up: .5, g: .2, s: .06, life: 1.6}));
      /* one brave bite, and that is enough */
      const soup = /soup|porridge/.test(y[0]); a.after(.3, () => { if (this.over) return; dine(w.f, m, {scene: this.scene, calm: a.calm, bites: 4, only: 1, chew: false, pull: false, alive: () => !this.over, how: soup ? {tool: "spoon", mode: "level"} : {tool: "fork", mode: "sweep"}, onPick: () => a.snd.tap(), onBite: () => { this.noise(y[3]); a.after(.45, yuk); }}); }); const yuk = () => { if (this.over) return; w.f.face.setMood("oh", 2.4); w.f.face.wide = 2; a.say(y[2], 3.6); a.kit.tone(300, .15, .1, "triangle", .08); a.kit.tone(220, .3, .28, "triangle", .08); this.we.forEach((q) => { if (q !== w) q.f.face.happy(2.6); }); this.chef.f.face.setMood("oh", 2);
        if (y[5]) { const p0 = m.position.clone(); a.tween(2.2, (t) => { m.position.set(p0.x + t * 3.6, TY + Math.abs(Math.sin(t * PI * 4)) * .45 * (1 - t * .3) - t * .55, p0.z + t * .5); m.scale.set(.22 * (1 + Math.sin(t * 25) * .12), .22 * (1 - Math.sin(t * 25) * .15), .22); }, null, .5); for (let i = 0; i < 4; i++) a.after(.5 + i * .55, () => this.noise("boing")); } else if (y[3] === "clonk") { a.tween(.6, (t) => { m.position.y = to.y + Math.abs(Math.sin(t * PI * 3)) * .1 * (1 - t); }); }
        const turn = a.calm ? 0 : 1; a.tween(1.2, (t) => { w.g.rotation.y = Math.sin(t * PI * 6) * .16 * turn * (1 - t); }, () => { w.g.rotation.y = 0; }, .3);
      a.after(3.3, () => { if (this.over) return; a.say(pick(["Oops! I'll try again!", "Oops! Maybe a bit less cooking next time.", "Oops! Was it meant to do that?", "Oops! I'll read the recipe next time!"]), 3); this.chef.f.act("jump"); a.tween(.5, (t) => m.scale.setScalar(.22 * (1 - t) + .001), () => { m.removeFromParent(); m.traverse((o) => o.geometry && o.geometry.dispose()); w.busy = false; w.fed = 1; w.f.face.look.set(0, 0); this.oopsMenu(true); }, .4); }); };
    });
  }
  touches() { return [...(this.who ? [] : this.we.filter((w) => !w.busy && w !== this.cur).map((w) => ({n: `Food for ${w.name}`, tap: () => this.hit({hit: "we", o: w.g})}))), {n: "Say hi to the chef", tap: () => this.hit({hit: "chef", o: this.chef.g})}]; }
  tap(x, y) { this.hit(this.a.hitTag(x, y, this.folk.map((w) => w.g))); }
  hit(h) { const a = this.a; if (!h) return; const w = h.o.userData.walker; a.snd.pop(); if (h.hit === "chef") { w.f.act("wave"); a.say(this.oops ? "I put extra oops in it!" : this.e.hello); return; } if (w.busy) return; if (this.who) return; this.pickd = w; w.f.face.happy(1.2); if (this.oops) this.oopsMenu(); else this.menu(); }
}
