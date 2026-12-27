/* Pack a suitcase, decorate it, close it, and send it through the see-through machine. */
import {T, Pen, pack, PI, pick, ease, mix, shade, clamp, picture, colourName} from "./parts.js";
import {Scene} from "./base.js";
import {makeCase, paintCase, CASE_COLS, CASE_PATS, STICKERS, drawSticker, PACK, packThing} from "./cases.js";
import {ICON} from "./airport.js";
export const make = (a) => new Case(a);
const picOf = {}; const stickPic = (id) => { if (picOf[id]) return picOf[id]; const c = document.createElement("canvas"); c.width = c.height = 96; drawSticker(c.getContext("2d"), id, 48, 48, 40, 2); return picOf[id] = `<img alt="" src="${c.toDataURL("image/png")}">`; };
/* where things lie: two halves, nine places in each. Anything more goes on top. */
const slot = (i) => { const h = i % 2 ? 1 : -1, k = Math.floor(i / 2) % 6, up = Math.floor(i / 12); return [h * .86 + ((k % 3) - 1) * .47, .1 + up * .16, (k < 3 ? -.26 : .28) + (up ? .05 : 0), ((i * 37) % 7 - 3) * .1]; };
class Case extends Scene {
  constructor(a) {
    super(a); this.sky = "linear-gradient(#ffe3f0,#fff6e4)"; this.scene.background = new T.Color("#ffe9f2"); this.light({size: 4, at: [2.5, 7, 4], look: [0, 0, 0]}); this.things = new Map(); this.b = a.p.bag; this.b.k = this.b.k.filter((k, i, l) => PACK[k] && l.indexOf(k) === i);
    this.still((p) => { p.box(14, .2, 9, "-#ffd6e6", 0, -.36, 0, .05); p.box(4.6, .2, 2.7, "#fff6ec", 0, -.2, .02, .09); });
    this.build(); this.b.k.forEach((k, i) => this.put(k, i));
  }
  start() { this.tab = "pack"; this.a.back("Airport", () => this.a.go("hall")); this.packing(); setTimeout(() => { if (!this.over) this.a.say("What will you take on your trip?"); }, 300); }
  view(r) { return this.shut ? {look: [0, .45, 0], dir: [.12, .42, 1], need: [3.4, 1.9], low: 80} : {look: [0, .1, .05], dir: [0, 1.75, 1], need: [r < 1 ? 3.6 : 4.2, 2.1], low: 80}; }
  build() {
    if (this.box) { this.box.removeFromParent(); this.box.traverse((o) => { o.geometry && o.geometry.dispose(); }); } const c = this.b.p === "rainbow" ? "#7b5cff" : this.b.c, box = this.box = new T.Group(); this.scene.add(box);
    const half = (s) => { const h = new T.Group(); h.position.set(0, 0, 0); const g = new T.Group(), p = new Pen(g); const X = s * .86; p.box(1.6, .06, 1.26, c, X, -.03, 0, .03); p.box(1.5, .02, 1.16, "-#fff0c9", X, .02, 0, .005); for (const z of [-.6, .6]) p.box(1.62, .34, .08, c, X, .14, z, .035); for (const x of [-.78, .78]) p.box(.08, .34, 1.26, c, X + x, .14, 0, .035); for (const z of [-.6, .6]) p.box(1.64, .035, .1, shade(c, .7), X, .3, z, .015); for (const x of [-.78, .78]) p.box(.1, .035, 1.28, shade(c, .7), X + x, .3, 0, .015); pack(g); h.add(g); box.add(h); return h; };
    this.L = half(-1); this.R = half(1); const hin = new T.Group(), p = new Pen(hin); for (const z of [-.35, .35]) p.rod(.05, .05, .22, "$#c9cfe6", 0, .12, z).rotation.x = PI / 2; pack(hin); box.add(hin);
    for (const [, o] of this.things) this.L.parent && box.add(o);
  }
  put(k, i, from) { const o = packThing(k), [x, y, z, r] = slot(i); o.userData.hit = k; o.userData.i = i; o.scale.setScalar(1.12); o.rotation.y = r; this.box.add(o); this.things.set(k, o); if (!from) { o.position.set(x, y, z); return; } const a = this.a, A = new T.Vector3(0, 2.4, 2.4), B = new T.Vector3(x, y, z); a.tween(.5, (t) => { o.position.lerpVectors(A, B, ease(t)); o.position.y += Math.sin(t * PI) * .5; o.rotation.x = (1 - t) * 5; }, () => { o.rotation.x = 0; a.snd.pop(); a.shade(); a.burst(B, 5, ["#ffffff", "#ffd23f"], {k: .5}); }); }
  packing(keep) {
    const a = this.a, on = (k) => this.b.k.includes(k); a.sides([]); a.act([{n: "Decorate it", k: "deco", tap: () => this.deco()}, {n: "Close it", main: 1, k: "close", tap: () => this.close()}]);
    a.tray(Object.keys(PACK).map((k) => ({n: PACK[k][0], k, on: on(k), pk: "pk-" + k, rot: [.85, -.4, 0], model: () => packThing(k), tap: () => { if (on(k)) this.out(k); else { this.b.k.push(k); this.put(k, this.free(), true); a.kit.speak(PACK[k][0]); } a.save(); this.packing(true); }})), keep);
  }
  free() { const used = new Set([...this.things.values()].map((o) => o.userData.i)); let i = 0; while (used.has(i)) i++; return i; }
  out(k) { const a = this.a, o = this.things.get(k); this.b.k = this.b.k.filter((q) => q !== k); this.things.delete(k); a.save(); a.snd.swoosh(); if (!o) return; const p = o.position.clone(); a.tween(.35, (t) => { o.position.set(p.x, p.y + t * 2, p.z + t * 2.6); o.scale.setScalar(1.12 * (1 - t * .7)); }, () => { o.removeFromParent(); }); }
  deco(keep) {
    const a = this.a; this.tab = "deco"; if (!this.shut) { this.flip(() => {}); } a.act([{n: "Open it", k: "open", tap: () => this.reopen()}, {n: "Send it to the plane", main: 1, k: "send", tap: () => this.scan()}]);
    const redo = () => { a.save(); this.dress(); this.deco(true); };
    a.tray([...CASE_COLS.map((c) => ({n: `${colourName(c)} suitcase`, k: "col" + c, dab: c, on: this.b.c === c && this.b.p !== "rainbow", tap: () => { this.b.c = c; if (this.b.p === "rainbow") this.b.p = "plain"; redo(); }})), {head: "Patterns"}, ...CASE_PATS.map(([p, n]) => ({n, k: "pat" + p, on: this.b.p === p, pk: "pat-" + p + this.b.c, rot: [.05, -.2, 0], model: () => makeCase({c: this.b.c, p, st: []}), tap: () => { this.b.p = p; redo(); }})), {head: "Stickers"}, ...STICKERS.map(([s, n]) => ({n, k: "st" + s, pic: stickPic(s), tap: () => { this.b.st = [...this.b.st, s].slice(-8); a.snd.sparkle(); redo(); }})), {n: "Peel off", k: "peel", pic: `<svg viewBox="0 0 32 32" fill="none" stroke="#2b2340" stroke-width="3" stroke-linecap="round"><path d="M10 6 4 13l6 6M5 13h13q9 0 9 8 0 4-4 6"/></svg>`, tap: () => { this.b.st.pop(); redo(); }}], keep);
  }
  dress() { const was = this.up; this.up = makeCase(this.b); this.up.scale.setScalar(1.55); this.up.position.set(0, -.1, 0); this.up.rotation.y = was ? was.rotation.y : -.3; this.up.userData.hit = "case"; this.scene.add(this.up); if (was) { was.removeFromParent(); was.traverse((o) => { if (o.material && o.material.map) o.material.map.dispose(); }); this.a.snd.sparkle(); } }
  /* fold the lid over and stand it up */
  flip(done) { const a = this.a; this.shut = true; a.snd.swoosh(); const things = [...this.things.values()]; a.tween(.55, (t) => { const e = ease(t); this.R.rotation.z = e * PI; this.R.position.y = Math.sin(e * PI) * .15 + e * .62; things.forEach((o) => { if (o.position.x > 0) o.visible = t < .25; }); }, () => { a.snd.clip(); a.snd.hiss(.35, 3800, .06); this.box.visible = false; this.build(); this.box.visible = false; this.dress(); this.up.scale.setScalar(.2); a.tween(.3, (t) => this.up.scale.setScalar(.2 + 1.35 * ease(t))); a.view(); a.shade(); done(); }); }
  close() { this.a.say(this.b.k.length ? "Zip! Now make it look like yours." : "An empty suitcase is easy to carry!"); this.deco(); }
  reopen() { const a = this.a; this.shut = false; this.up && this.up.removeFromParent(); this.up = null; this.box.visible = true; this.things.forEach((o) => { o.visible = true; }); a.view(); a.shade(); this.packing(); a.snd.swoosh(); }
  /* the see-through machine */
  scan() {
    const a = this.a; if (this.scanning) return; this.scanning = true; a.act([]); a.tray([]); a.back(null); a.say("Let's look inside with the see-through machine!"); a.snd.hold(300, .03, 90); const g = new T.Group(), p = new Pen(g); p.box(9, .3, 1.5, "$#d6ddec", 0, -.24, 0, .06); p.box(9, .04, 1.2, "-#3a3f58", 0, -.07, 0, .01); for (const x of [-1.05, 1.05]) p.box(.16, 2.5, 1.9, "#7b5cff", x, 1.05, 0, .06); p.box(2.3, .3, 1.9, "#7b5cff", 0, 2.4, 0, .1); p.box(2.1, 2.4, .1, "#1b2f57", 0, 1.1, -.85, .03); pack(g); g.position.y = 0; this.scene.add(g); a.st.r.shadowMap.needsUpdate = true;
    const glass = new T.Mesh(new T.PlaneGeometry(1.95, 2.2), new T.MeshBasicMaterial({color: "#59e6ff", transparent: true, opacity: .16, depthWrite: false})); glass.position.set(0, 1.12, .9); this.scene.add(glass);
    const inside = new T.Group(), gm = ["#8ff3ff", "#ffd27a", "#a5ffb5", "#ffa6d6"].map((c) => new T.MeshBasicMaterial({color: c, transparent: true, opacity: .8, depthWrite: false})), list = this.b.k; list.forEach((k, i) => { const o = packThing(k); o.traverse((m) => { if (m.isMesh) m.material = gm[i % 4]; }); const n = Math.max(1, Math.ceil(Math.sqrt(list.length))), s = Math.min(.95, 2.5 / n) * .8; o.scale.setScalar(s); o.rotation.x = PI / 2 * .9; o.position.set(((i % n) - (n - 1) / 2) * .8 / n, .72 - (Math.floor(i / n) - (Math.ceil(list.length / n) - 1) / 2) * 1.02 / n, .02); inside.add(o); });
    const ghost = new T.Mesh(new T.BoxGeometry(.92, 1.18, .4), new T.MeshBasicMaterial({color: "#2f7fc4", transparent: true, opacity: .55, depthWrite: false})); ghost.position.y = .72; inside.add(ghost); ghost.renderOrder = -1; this.scene.add(inside); inside.visible = false; const up = this.up; up.rotation.y = 0; this.wide = 1; const x0 = up.position.x;
    a.tween(.7, (t) => { up.position.x = -3.4 * ease(t); }, () => a.tween(2.0, (t) => { const x = -3.4 + 3.4 * t; up.position.x = inside.position.x = x; const inn = Math.abs(x) < .62; inside.visible = inn; up.visible = !inn; }, () => { inside.position.x = 0; inside.visible = true; up.visible = false; a.snd.release(); a.snd.sparkle(); const l = list.map((k) => PACK[k][0].toLowerCase()); a.say(l.length ? `I can see your things! ${list.slice(0, 3).map((k) => PACK[k][0] + ".").join(" ")}` : "There's nothing in here at all!", 3.6); a.after(a.calm ? .5 : 2.6, () => { a.snd.hold(300, .03, 90); a.tween(1.5, (t) => { const x = 4.6 * t; up.position.x = inside.position.x = x; const inn = x < .62; inside.visible = inn; up.visible = !inn; }, () => { a.snd.release(); a.snd.tada(); a.go("hall"); }); }); }));
    if (a.calm) a.after(1.6, () => { if (!this.over && a.at === this) a.go("hall"); });
  }
  touches() { return this.shut && !this.scanning ? [{n: "Spin the suitcase round", tap: () => this.tap(0, 0)}] : []; }
  tap(x, y) { if (this.shut) { if (this.up && !this.scanning) { const a = this.a, r = this.up.rotation.y; a.snd.pop(); a.tween(.6, (t) => { this.up && (this.up.rotation.y = r + ease(t) * PI * 2); }); } return; } const h = this.a.hitTag(x, y, [...this.things.values()]); if (h) { this.out(h.hit); this.packing(true); } }
  drag(dx) { if (this.shut && this.up && !this.scanning) this.up.rotation.y += dx * .012; }
}
