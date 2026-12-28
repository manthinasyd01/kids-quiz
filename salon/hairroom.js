/* The hair side of the salon: which tools there are and what each one does when it touches hair. */
import {T, DECOS, deco, tool, Bits, ball, flat, SHAPES, rainbowAt, mat, release} from "../3d/kit.js";
import {Person} from "../3d/person.js";
import {Hair, STYLES, RINGS, MAXL} from "./hair.js";
import {place, furniture} from "./places.js";
import {Human, isHuman, arrives, SKINS, EYES, AGES, ageId, outfit} from "./human.js";
import {PRINTS, printPic} from "./print.js";
import {GEAR, FURS, threads, seatGear} from "./heroes.js";
import {counter, personIcon, personTool} from "./people.js";
const TUNE = [[523, 1], [659, 1], [784, 1], [659, 1], [698, 1], [880, 1], [784, 2], [523, 1], [587, 1], [659, 1], [523, 1], [587, 1], [494, 1], [523, 2]];
/* a cut lock of hair: a flat, curved ribbon that is narrow at both ends */
const fallen = () => { const g = new T.SphereGeometry(1, 10, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setXYZ(i, p.getX(i) * (1 - .35 * y) + Math.sin(y * 2.2) * .7, y, p.getZ(i) + Math.cos(y * 1.8) * .5); } g.computeVertexNormals(); return g; };
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];

export const HAIR_TOOLS = [["style", "Styles"], ["dye", "Colour"], ["print", "Patterns"], ["brush", "Brush"], ["cut", "Scissors"], ["grow", "Grow"], ["wash", "Shampoo"], ["rinse", "Shower"], ["dry", "Dryer"], ["curl", "Curler"], ["sleek", "Straightener"], ["beads", "Beads"], ["glit", "Glitter"], ["deco", "Bows"]];

const DYES = [["paint", "Paint"], ["streak", "Streaks"], ["tips", "Dip the tips"], ["all", "All over"]], BEADS = [["on", "Thread on"], ["off", "Take off"]];

export class HairRoom {
  constructor(ctx, ch, saved, placeId) {
    this.ctx = ctx; this.ch = ch; this.stage = ctx.stage; this.snd = ctx.snd; this.calm = ctx.calm; this.t = 0; this.turn = 0; this.turnV = 0; this.ptr = null; this.undoList = []; this.decos = [];
    this.tools = HAIR_TOOLS; this.colour = "#ff7ab8"; this.deco = "bow"; this.dyeing = "paint"; this.beading = "on"; this.pat = "stripes"; this.big = true; this.id = "dye"; this.tune = -1; this.tuneT = 0; this.zoom = 1; this.saidAt = 0;
    const s = this.scene = new T.Scene(); this.camera = new T.PerspectiveCamera(30, 1, .1, 90); this.human = isHuman(ch); if (this.human) { this.tools = [["person", "Person"], ...HAIR_TOOLS]; this.pmode = "skin"; } this.person = this.human ? new Human(ch, this.calm) : new Person(ch, this.calm); this.setPlace(placeId);
    this.hair = new Hair(this.person, this.fur.chair);
    this.star = new Bits(s, flat(SHAPES.star(4, .36), .1, .02), new T.MeshBasicMaterial({color: "#ffffff"}), 90); this.drop = new Bits(s, ball(1, 10), new T.MeshStandardMaterial({color: "#ffffff", roughness: .1, transparent: true, opacity: .8}), 160); this.drop.m.castShadow = false; this.star.m.castShadow = false;
    this.snips = new Bits(s, fallen(), new T.MeshStandardMaterial({roughness: .8}), 90);
    this.hand = new T.Group(); s.add(this.hand); this.setTool("dye"); this.load(saved); this.hair.settle(); this.hair.draw(); this.arrived = this.flatLook(ctx.hairNames); this.person.happy(1.8); if (this.person.wave && !this.calm) this.person.wave("wave"); this.hello = this.human ? this.person.way.hi.replace("NAME", ch.name || "me") : null;
  }
  setPlace(id) {
    const s = this.scene; if (this.placeG) { this.fur.chair.remove(this.person.root, ...(this.hair ? this.hairBits() : [])); s.remove(this.placeG, this.fur, ...this.lights); release(this.placeG); release(this.fur); }
    this.placeId = id; this.placeG = place(id, this.calm); s.add(this.placeG); this.fur = furniture(this.placeG.look); s.add(this.fur); this.fur.chair.add(this.person.root); if (this.human) this.fur.add(counter(this.placeG.look)); if (this.hair) { this.fur.chair.add(...this.hairBits()); this.hair.group = this.fur.chair; }
    const L = this.placeG.look, l = this.stage.light(s, {at: [1.5, 5.2, 7.6], sun: L.sun, ground: L.hemi, envK: L.env}); l.d.shadow.intensity = .55; this.lights = [l.h, l.d, l.d.target]; this.fur.chair.rotation.y = this.turn; this.fur.playing = this.tune >= 0;
  }
  hairBits() { const h = this.hair; return [h.mesh, h.beads, h.sparks, h.suds]; }
  /* ---------- looks */
  load(d) {
    for (const x of this.decos) x.g.parent.remove(x.g); this.decos = [];
    if (d && STYLES[d.s] && this.hair.unpack(d.k)) { this.hair.tie = d.t || "rainbow"; this.hair.unpackBeads(d.b); this.hair.unpackPrints(d.p); this.hair.body = {thin: .62, thick: 1.42}[d.w] || 1; this.hair.setStyle(d.s); for (const x of d.d || []) this.addDeco(x.k, x.c, x.p, true); } else {
      this.hair.unpackBeads(null); this.hair.unpackPrints(null); this.hair.body = 1; this.hair.start(this.human ? arrives(this.ch) : this.ch); threads(this.hair, this.ch); this.hair.tie = "rainbow"; const c = this.ch, k = {bow: "bow", bigbow: "bow", bowband: "band", butterfly: "butterfly", butterflies: "butterfly", flower: "flower", daisy: "flower", heart: "heart", star: "star", stars3: "star", moon: "moon", berry: "berry", snaps: "clip", claw: "clip", pearls: "clip", band: "band", pearlband: "band"}[c.k], col = /^#[0-9a-f]{6}$/i.test(c.kc || "") ? c.kc : "#ff7ab8";
      if (GEAR[c.gear]) this.addDeco(c.gear, c.gc || "#ffc531", [.62, .62, .5], true); if (k) { this.addDeco(k, col, [.62, .62, .5], true); if (c.k2 && k !== "band") this.addDeco(k, col, [-.62, .62, .5], true); }
    }
  }
  save() { return {s: this.hair.style, t: this.hair.tie, k: this.hair.pack(), b: this.hair.packBeads(), p: this.hair.packPrints() || undefined, w: this.hair.body < .9 ? "thin" : this.hair.body > 1.1 ? "thick" : undefined, d: this.decos.map((x) => ({k: x.k, c: x.c, p: x.p.map((v) => +v.toFixed(3))}))}; }
  mark() { this.undoList.push(this.save()); if (this.undoList.length > 20) this.undoList.shift(); this.touched = true; }
  undo() { const d = this.undoList.pop(); if (!d) return false; this.load(d); this.hair.wet.fill(0); this.hair.foam = []; this.snd.swoosh(); return true; }
  restart() { this.mark(); this.load(null); this.hair.foam = []; this.snd.swoosh(); }
  /* the nearest 2D hairdo, for when a character takes the look home */
  flatLook(names) {   // names: the hairdos the character maker has
    const h = this.hair, id = STYLES[h.style].id; let c = 0, L = 0; for (let l = 0; l < h.N; l++) { c += h.curl[l]; L += h.L[l]; } c /= h.N; L /= h.N; const has = (x) => names && names[x];
    const like = {plaits: ["plaits", "bunches"], bunches: [c > .6 ? "puffs" : "bunches", "bunches"], buns: ["spacebuns", "bunches"], side: ["sidebraid", "long"], pony: ["highpony", "long"], bun: ["bun", "short"], minis: [h.bead.some((b) => b.length) ? "beads" : "locs", "long"], spiky: ["spiky", "spiky"]}[id] || (c > .45 ? [L > 1.5 ? "longcurly" : "curly", "curly"] : L < 1 ? ["short", "short"] : L < 1.6 ? ["bob", "short"] : [c > .2 ? "wavy" : "long", "long"]);
    const col = h.mainColour(), d = [...this.decos].reverse().find((x) => ["bow", "flower", "star", "heart", "butterfly", "berry", "moon", "band"].includes(x.k)), out = {h: has(like[0]) ? like[0] : like[1], hc: col === "rainbow" && !names ? "#ff7ab8" : col}; if (names) { out.k = d ? d.k : "none"; if (d) out.kc = d.c === "rainbow" ? "#ff7ab8" : d.c; } return out;
  }
  /* ---------- choosing */
  setTool(id) {
    this.id = id; if (this.held) { this.hand.remove(this.held); this.held.traverse((o) => o.geometry && o.geometry.dispose()); }
    const g = this.held = id === "person" ? personTool() : tool(id === "print" ? "pattern" : id); g.scale.setScalar(.85); g.rotation.set(id === "dry" ? .12 : -.35, id === "dry" ? -.35 : 0, id === "wash" ? .1 : .5); this.hand.add(g); this.tint(); this.handAt = null;
  }
  tint() { if (this.held) this.held.tint.color.set(this.colour === "rainbow" ? "#ff7ab8" : this.colour); }
  setColour(c) { if (this.id === "person") { if (this.pmode === "eyes") this.person.paintEyes(c); else this.person.paintSkin(c); this.ch[this.pmode === "eyes" ? "ec" : "c"] = c; this.person.happy(.8); this.ctx.tone(660, .1); return this.ctx.person(); }
    this.colour = c; this.tint(); if (this.id === "style") { this.mark(); this.hair.tie = c; this.hair.awake = 1; this.snd.sparkle(); return true; } }
  options() { return this.id === "person" ? {list: this.ch.beast ? [["skin", "Fur"], ["eyes", "Eyes"], ["clothes", "New clothes"]] : [["skin", "Skin"], ["eyes", "Eyes"], ["girl", "Girl"], ["boy", "Boy"], ...AGES, ["clothes", "New clothes"]], on: [this.pmode, this.ch.g, ageId(this.person.age)], swatches: this.pmode === "eyes" ? EYES : FURS[this.ch.beast] || SKINS, picked: this.pmode === "eyes" ? this.ch.ec : this.ch.c} : this.id === "style" ? {list: STYLES.map((s) => [s.id, s.n]), on: STYLES[this.hair.style].id, colours: true, sizes: [["thin", "Thin hair"], ["mid", "Medium"], ["thick", "Thick hair"]], size: this.hair.body < .9 ? "thin" : this.hair.body > 1.1 ? "thick" : "mid"} : this.id === "print" ? {list: [...PRINTS, ["everywhere", "All over"], ["none", "Take off"]], on: this.pat, colours: true, sizes: [["thin", "Thin"], ["thick", "Thick"]], size: this.big ? "thick" : "thin"} : this.id === "deco" ? {list: DECOS, on: this.deco, colours: true} : this.id === "dye" ? {list: DYES, on: this.dyeing, colours: true} : this.id === "beads" ? {list: BEADS, on: this.beading, colours: this.beading === "on"} : {}; }
  choose(id) {
    if (this.id === "person") { if (id === "skin" || id === "eyes") { this.pmode = id; return false; } const c = this.ch, a = AGES.find((x) => x[0] === id); if (a) c.age = a[2]; else if (id === "clothes") { const w = outfit(c.g); if (!w) return false; c.wear = w; } else c.g = id; this.become(); return false; }
    if (this.id === "print") { if (id === "everywhere") { this.printAll(); return true; } this.pat = id; return false; } if (this.id === "deco") { this.deco = id; return false; } if (this.id === "beads") { this.beading = id; return true; } if (this.id === "dye") { this.dyeing = id; if (id === "all") this.pour(); return true; }
    const i = STYLES.findIndex((s) => s.id === id); if (i < 0) return false; this.mark(); this.hair.setStyle(i); if (id === "minis" && !this.hair.bead.some((b) => b.length)) this.hair.bead.forEach((b, l) => b.push("#" + rainbowAt((l * 3) % 7 / 7 + .001).getHexString(), "#" + rainbowAt((l * 3 + 2) % 7 / 7 + .001).getHexString())); this.snd.swoosh(); this.person.happy(1); if (!this.calm) this.person.hop(); this.puff(12); return true;
  }
  /* thin or thick: for the hair itself, or for the pattern on it */
  setSize(k) {
    if (this.id === "style") { this.mark(); this.hair.setBody({thin: .62, thick: 1.42}[k] || 1); this.person.happy(1); this.snd.grow(); this.puff(8); return true; }
    this.big = k === "thick"; const h = this.hair, i = h.prints.findIndex((p) => p[0] === this.pat && p[1] === this.colour); if (i < 0 || !h.slot.includes(i + 1)) return false; this.mark(); h.prints[i][2] = this.big; h.printed(); this.snd.sparkle(); return true;
  }
  printAll() { this.mark(); if (this.pat === "none") this.pat = "stripes"; const h = this.hair, s = h.print(this.pat, this.colour, this.big); this.printing = {t: 0, s}; this.person.surprise(.8); this.snd.grow(); this.ctx.say(pickOne(["Pattern power!", "Ta-da!", "Wow!"])); }
  printIcon(id) { return printPic(id === "none" ? "" : id === "everywhere" ? (this.pat === "none" ? "stripes" : this.pat) : id, this.hair.mainColour() === "rainbow" ? "#8a63ff" : this.hair.mainColour(), this.colour, this.big); }
  /* the same hair on a changed person: another age, other clothes, a girl or a boy */
  become() {
    const d = this.save(), old = this.person, h = this.hair, tall = old.capeR; this.fur.chair.remove(old.root); old.head.remove(h.cap, ...h.ties); old.drop(); release(old.root); this.person = h.p = new Human(this.ch, this.calm); this.person.head.add(h.cap, ...h.ties); this.fur.chair.add(this.person.root); void tall; this.load(d); h.dirty.fill(3); h.awake = 2;
    this.person.happy(1.2); if (!this.calm) this.person.hop(); this.snd.sparkle(); this.puff(10); this.ctx.person();
  }
  /* a whole pot of colour, poured from the top */
  pour() { this.mark(); this.pouring = {t: 0, c: this.colour}; this.snd.hiss(.9, 1500, .05); this.ctx.say(pickOne(["All the colour!", "Splosh!", "Ta-da!"])); this.person.surprise(.8); }
  /* a tiny mannequin wearing each style, one picture at a time, so nobody waits for them. make(id) gives a picture, end() puts the mannequin away. */
  iconMaker() {
    const st = this.stage, g = new T.Group(), p = new Person({t: "kid", c: "#f1c39b", e: "round", m: "smile", h: "long", hc: "#8a4fd0", oc: "#ff7ab8", a: "none"}, true), h = new Hair(p, g); g.add(p.root); h.start(p.ch); for (let l = 0; l < h.N; l++) if (h.L[l] > .8) h.L[l] = 1.9;
    const snap = (turn = 0) => { h.mess.fill(.05); h.settle(); h.draw(); return st.shot(g, [0, turn, 0], 130, {at: [0, -.05, 0], w: 3.7}, true); }, bead = (f) => h.bead.forEach((b, l) => { b.length = 0; b.push(...f(l)); });
    return {ids: [...DYES, ...STYLES.map((s) => [s.id]), ...BEADS].map((x) => x[0]), end: () => release(g), make: (id) => {
      const i = STYLES.findIndex((s) => s.id === id); if (i >= 0) { h.fill("#8a4fd0"); h.setStyle(i); bead((l) => id === "minis" ? [["#ff7ab8", "#ffc531", "#1fa6e0"][l % 3], "#ffffff"] : []); return snap(id === "side" ? -.25 : 0); }
      h.fill("#7b4a2b"); if (BEADS.some((b) => b[0] === id)) { h.setStyle(1); bead(() => id === "on" ? ["#ff7ab8", "#ffc531", "#1fa6e0"] : []); return snap(); }
      h.setStyle(0); bead(() => []); const c = new T.Color("#ff5cab"); for (let l = 0; l < h.N; l++) { if (id === "all") h.stain(l, 0, 1, c); if (id === "tips") h.stain(l, 3, 1, c); if (id === "streak" && l % 4 === 0) h.stain(l, 0, 1, c); if (id === "paint" && h.d[l * 3] > .1) for (let k = 6; k < 26; k++) h.dye(l, k, .16, c); } return snap(); }};
  }
  decoIcon(id, c) { return this.stage.icon("d" + id + c, () => deco(id, c), id === "crown" ? [.35, 0, 0] : [0, -.25, 0]); }
  toolIcon(id) { if (id === "print") return printPic("hearts", "#7b5cff", "#ffe07a", true); if (id === "person") return personIcon("person", this.ch); const t = tool(id); return this.stage.icon("t" + id, () => t, t.icon); }
  /* ---------- hair things */
  addDeco(k, c, p, quiet) {
    const g = GEAR[k] ? GEAR[k](c) : deco(k, c), H = this.person.head, one = {band: 1, crown: 1, shades: 1}[k] || (GEAR[k] ? 1 : 0); g.userData.deco = true;
    if (one) { const old = this.decos.find((x) => x.k === k); if (old) this.dropDeco(old, true); }
    const x = {k, c, p, g, pop: quiet ? 1 : 0, wig: 0}; if (GEAR[k]) { g.userData.s = seatGear(g, k); } else if (k === "band") { g.position.set(0, 0, .12); g.rotation.x = -.18; g.userData.s = 1.03; } else if (k === "crown") { g.position.set(0, this.person.r(0, 1, 0) + .08, .1); g.rotation.x = .1; g.userData.s = .78; } else if (k === "shades") { g.position.copy(this.person.onFace(.0, -.04)); g.position.z += .16; g.userData.s = 1.12; } else { g.userData.s = .36; this.seat(x); }
    g.scale.setScalar(quiet ? g.userData.s : .01); H.add(g); g.updateMatrixWorld(true); this.decos.push(x); return x;
  }
  seat(x) { const n = new T.Vector3(...x.p).normalize(), k = this.person.r(n.x, n.y, n.z), low = n.y < (n.z > 0 ? .74 * n.z - .05 : -.5); x.g.position.copy(n).multiplyScalar(k + (low ? .04 : .2)); const m = new T.Matrix4().lookAt(n, new T.Vector3(), new T.Vector3(0, 1, 0)); x.g.quaternion.setFromRotationMatrix(m); }
  dropDeco(x, quiet) { x.g.parent.remove(x.g); x.g.traverse((o) => o.geometry && o.geometry.dispose()); this.decos = this.decos.filter((y) => y !== x); if (!quiet) this.snd.pop(); }
  headAt(x, y) { const h = this.stage.hit(x, y, [this.person.skull, this.hair.cap], false); return h ? this.person.head.worldToLocal(h.point.clone()) : null; }
  /* ---------- touch */
  under(x, y, r, deep) { return this.hair.under(this.camera, this.turn, x, y, r, this.stage.W, this.stage.H, deep); }
  down(x, y) {
    this.quiet = 0;
    const p = this.ptr = {x, y, px: x, py: y, x0: x, y0: y, far: 0, mode: "spin", at: 0}, s = this.stage; this.person.near = 3;
    const d = this.decos.length ? s.hit(x, y, this.decos.map((q) => q.g)) : null, hits = this.under(x, y, this.reach());
    if (d && (this.id === "deco" || !hits.length || d.distance < this.camera.position.length())) { let g = d.object; while (g && !g.userData.deco) g = g.parent; const q = this.decos.find((w) => w.g === g); if (q && this.id === "deco") { p.mode = "deco"; p.d = q; q.wig = 1; this.snd.tap(); return; } }
    if (this.id === "deco") { const at = this.headAt(x, y); if (at) { this.mark(); const q = this.addDeco(this.deco, this.colour, at.toArray()); p.mode = "deco"; p.d = q; p.fresh = true; this.snd.clip(); this.person.happy(.9); return; } }
    if (hits.length && this.id !== "person") { p.mode = "tool"; if (!["style"].includes(this.id)) this.mark(); this.begin(p); return; }
    const f = s.hit(x, y, [this.person.head]); if (f) { p.mode = "face"; const n = this.person.head.worldToLocal(f.point.clone()); this.tickle(n); return; }
    const q = s.hit(x, y, this.fur.props); if (q) { let g = q.object; while (g && !g.prop) g = g.parent; if (g) { p.mode = "prop"; this.react(g.prop); return; } }
    this.turnV = 0;
  }
  reach() { const k = Math.min(this.stage.free.w, this.stage.free.h); return Math.max(26, Math.min(64, k * (this.id === "cut" ? .045 : this.id === "dry" ? .16 : .075))); }
  move(x, y) { const p = this.ptr; if (!p) return; p.far += Math.hypot(x - p.x, y - p.y); if (p.mode === "spin") { const d = (x - p.x) * .0085; this.turn += d; this.hair.spin(-d); this.turnV = d * 60; } p.x = x; p.y = y; }
  up() {
    const p = this.ptr; this.ptr = null; this.snd.release(); this.hair.wind = null; if (!p) return; if (p.mode === "tool" && (!p.worked || p.x !== p.px || p.y !== p.py)) this.stroke(p, 1 / 60);
    if (p.mode === "deco" && p.d) { if (p.off) { this.dropDeco(p.d); } else if (!p.fresh && p.far < 8) { p.d.wig = 1.2; this.snd.sparkle(); } }
    if (p.mode === "tool" && this.id === "brush" && p.far > 200) this.glow();
    if (p.mode === "tool") this.after(p); this.ctx.changed();
  }
  begin(p) { p.last = 0; if (this.id === "dry") this.snd.hold(760, .06, 118); if (this.id === "rinse") this.snd.hold(3400, .035); if (this.id === "cut") this.cut(p); const w = {wash: ["Bubbles!", "Tee hee!"], rinse: ["Ooh, warm!", "Splish splash!"], dry: ["Whoosh!", "Wheee!"], cut: ["Snip snip!"], grow: ["It's growing!", "Wow, longer!"], brush: ["Ahh, lovely."], curl: ["Boing!"], glit: ["So sparkly!"], dye: ["Ooh, colour!"], print: ["So cool!", "Fancy hair!"], beads: ["Click, click!"]}[this.id]; if (w && this.t - this.saidAt > 7) { this.saidAt = this.t; this.ctx.say(pickOne(w)); } }
  /* how each thing feels in the chair, on the customer's face while it happens */
  feel(id) {
    const P = this.person, m = (k, s) => { if (P.mood !== k || P.moodT < .12) P.setMood(k, s); }; if (id === "wash" || id === "brush") { P.joy = .35; m("grin", .4); } else if (id === "rinse") { P.joy = .35; m("oh", .4); } else if (id === "dry") { P.joy = Math.sin(this.t * 2.2) > 0 ? .2 : 0; m(P.joy ? "grin" : "oh", .4); } else if (id === "grow") { P.wide = .3; m("oh", .4); } else if (id !== "cut" && id !== "person") m("grin", .5);
  }
  /* and when the tool is put down */
  after(p) {
    if (p.far < 90 || this.t < (this.next || 0)) return; const P = this.person, h = this.hair, id = this.id; let wet = 0; for (let l = 0; l < h.N; l += 3) wet += h.wet[l] * 3 / h.N; this.next = this.t + 2.5;
    if (id === "rinse" && wet > .25 && !this.calm) { this.shake = 1.15; this.ctx.say(pickOne(["Brrr! Shake shake!", "Splish splash!"])); return; }
    if (id === "brush") return; const show = {cut: ["Ooh, so light!", "Snazzy!"], dry: ["So fluffy!", "Whoosh!"], wash: ["Tee hee!", "Bubble hair!"], grow: ["Wow, longer!"], curl: ["Boing!"]}[id] || ["I love it!", "Ooh la la!", "Yes! More!"];
    P.happy(1.5); this.ctx.say(pickOne(P.way && Math.random() < .6 ? P.way.love : show)); if (id === "wash" || Math.random() < .4) this.snd.giggle(); if (this.calm) return; P.hop(); if (P.wave && Math.random() < .5) P.wave(pickOne(P.way ? P.way.moves : ["cheer", "wave"]));
  }
  /* left alone for a moment, they do something of their own */
  idle() {
    const P = this.person, W = P.way; if (!W) { P.happy(1.6); P.hop(); return; } const n = this.idles = (this.idles || 0) + 1;
    if (W.jokes && n % 2) { const [a, b] = W.jokes[(this.joke = (this.joke === undefined ? Math.floor(Math.random() * W.jokes.length) : this.joke + 1)) % W.jokes.length]; P.pull("cheeky", 3); this.ctx.say(a, 2800); this.later = {t: 2.9, f: () => { P.pull("laugh", 1.8); this.ctx.say(b, 2400); this.snd.giggle(); if (!this.calm) { P.hop(); P.wave("cheer"); } }}; return; }
    const [f, m, w] = W.idle[n % W.idle.length]; P.pull(f, this.calm ? 1.6 : 2.2); if (w) this.ctx.say(w, 2200); if (m && !this.calm) { P.wave(m); if (m === "jump") P.hop(); }
  }
  tickle(n) { const P = this.person, W = P.way; if (W) { const boop = n && Math.hypot(n.x, n.y + .3) < .13; if (boop) { P.pull("cross", 1.3); this.ctx.say("Boop!"); this.ctx.tone(740, .1); } else { const i = this.sill = (this.sill === undefined ? 0 : this.sill + 1); P.pull(W.silly[i % W.silly.length], 1.7); this.ctx.say(W.tickled[i % W.tickled.length]); this.snd.giggle(); } if (!this.calm) P.hop(); return; }
    this.person.happy(1.4); if (!this.calm) this.person.hop(); if (n && Math.hypot(n.x, n.y + .24) < .16) { this.person.boop = 1; this.ctx.say("Boop!"); this.ctx.tone(740, .1); } else { this.snd.giggle(); this.ctx.say(pickOne(["Tee hee!", "That tickles!", "Hee hee!"])); } }
  react(k) {
    const f = this.fur; if (k === "lights") { f.party = 4; this.snd.sparkle(); this.person.happy(); } if (k === "plant") { f.wantBloom = f.wantBloom ? 0 : 1; f.shake = 1; [784, 988, 1175].forEach((h, i) => this.ctx.tone(h, .2, i * .08, "sine", .06)); } if (k === "bug" && f.fly <= 0) { f.fly = this.calm ? .01 : 3; this.ctx.tone(980, .1); this.ctx.tone(1300, .12, .1); this.person.surprise(); }
    if (k === "radio") { this.tune = this.tune < 0 ? 0 : -1; this.tuneT = 0; f.playing = this.tune >= 0; this.snd.tap(); if (f.playing) this.person.happy(2); this.person.dancing = f.playing; }
  }
  glow() { this.snd.sparkle(); this.puff(10); this.person.happy(1.2); }
  puff(n) { if (this.calm) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = 1.2 + Math.random() * .4; this.star.add({x: Math.cos(a) * r, y: Math.sin(a) * r * .9 + .2, z: 1, vx: Math.cos(a) * .7, vy: Math.sin(a) * .7 + .4, g: -.4, s: .07 + Math.random() * .07, life: .7 + Math.random() * .5, spin: 3, c: rainbowAt(Math.random())}); } }
  cut(p) {
    const h = this.hair, H = this.under(p.x, p.y, this.reach(), true), best = new Map(); for (let i = 0; i < H.length; i += 3) { const b = best.get(H[i]); if (!b || H[i + 2] > b[1]) best.set(H[i], [H[i + 1], H[i + 2]]); }
    let n = 0; const M = this.fur.chair.matrixWorld, v = new T.Vector3();
    for (const [l, [i]] of best) { const len = h.len(l), to = Math.max(.14, len * i / (RINGS - 1)); if (to > h.L[l] - .04 || i > RINGS - 2) continue; const gone = h.L[l] - to, c = h.colourAt(l, i), k = (l * RINGS + Math.min(RINGS - 1, i + 2)) * 3; h.shorten(l, to); if (n++ < 9 || l % 4 === 0) { v.set(h.pos[k], h.pos[k + 1], h.pos[k + 2]).applyMatrix4(M); this.snips.add({x: v.x, y: v.y, z: v.z + .15, vx: (Math.random() - .5) * .9, vy: .3 + Math.random() * .7, vz: v.z > 0 ? 1.1 + Math.random() * .9 : -.4, g: -5.5, s: [.085, .1 + Math.min(1.3, gone) * .3, .035], life: 9, spin: 1.5 + Math.random() * 3, c, floor: v.z > 0 ? -2.27 : -3.18}); } }
    p.cx = p.x; p.cy = p.y; if (n) { this.snd.snip(); this.held.snap = 1; this.person.setMood("oh", .5); this.person.wide = .5; } else this.snd.every("miss", 260, () => { this.snd.snip(); this.held.snap = 1; });
  }
  /* a quick swipe covers a lot of ground between two pictures, so it is worked in small steps and no hair is skipped */
  stroke(p, dt) { const x0 = p.px, y0 = p.py, x1 = p.x, y1 = p.y, far = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.min(10, Math.ceil(far / (this.reach() * .55)))); for (let i = 1; i <= n; i++) { p.x = x0 + (x1 - x0) * i / n; p.y = y0 + (y1 - y0) * i / n; this.work(p, dt / n); } p.worked = true; }
  /* what the tool in her hand does. go is 1 when the finger has moved on, so a swipe works at once and holding still works too */
  work(p, dt) {
    const go = Math.min(1, Math.hypot(p.x - p.px, p.y - p.py) / (this.reach() * .5)); if (go > .05) this.feel(this.id);
    const h = this.hair, id = this.id, dx = p.x - p.px, dy = p.y - p.py, H = this.under(p.x, p.y, this.reach()), n = H.length, fast = Math.min(1, Math.hypot(dx, dy) / 6); p.hit = H.at3; if (H.at3) p.keep = H.at3; const M = this.fur.chair.matrixWorld, rub = .35 + fast;
    if (id === "brush" || id === "style") {
      const q = new T.Vector3(dx, -dy, 0).multiplyScalar(this.perPx()).applyQuaternion(this.camera.quaternion).applyAxisAngle(new T.Vector3(0, 1, 0), -this.turn); for (let i = 0; i < n; i += 3) { const l = H[i], j = (l * RINGS + H[i + 1]) * 3, w = H[i + 2] * .75 * Math.min(1, H[i + 1] / 6); for (const A of [h.pos, h.prev]) { const e = A === h.pos ? w : w * .55; A[j] += q.x * e; A[j + 1] += q.y * e; A[j + 2] += q.z * e; } if (fast && h.mess[l] > .005) { h.mess[l] = Math.max(0, h.mess[l] - (dt * 1.5 * fast + go * .16) * H[i + 2]); h.touch(l); } }
      h.awake = Math.max(h.awake, 1); if (n && fast > .2) this.snd.every("brush", 170, this.snd.brush);
    }
    if (id === "dye" && n) { const c = new T.Color(), rb = this.colour === "rainbow", how = this.dyeing; if (!rb) c.set(this.colour);
      if (how === "streak" || how === "tips") { const best = new Map(); for (let i = 0; i < n; i += 3) if (how === "tips" || H[i] % 3 === 0) best.set(H[i], Math.max(best.get(H[i]) || 0, H[i + 2])); for (const [l, w] of best) { if (rb) c.copy(rainbowAt((l * 7 % 41) / 41)); h.stain(l, how === "tips" ? 3 : 0, Math.min(1, w * (dt * 14 + go * .85)), c); } }
      else for (let i = 0; i < n; i += 3) { if (rb) c.copy(rainbowAt((H[i] * 7 % 41) / 41)); h.dye(H[i], H[i + 1], Math.min(1, H[i + 2] * (dt * 9 + go * 1.1)), c); } this.snd.every("dye", 210, () => this.snd.hiss(.18, 1900, .03)); if (Math.random() < .3) this.fleck(p, rb ? rainbowAt(Math.random()) : c); }
    if (id === "print" && n) { const s = this.pat === "none" ? 0 : (p.slot = p.slot || h.print(this.pat, this.colour, this.big)); let new3 = 0; for (let i = 0; i < n; i += 3) if (h.slot[H[i]] !== s) { h.slot[H[i]] = s; new3++; } if (new3) { h.printed(); this.ctx.tone(s ? 620 + Math.random() * 260 : 420, .08, 0, "triangle", .06); h.awake = Math.max(h.awake, .3); } }
    if (id === "beads" && n) { p.wait = (p.wait || 0) - dt; let l = -1, w = 0; p.done = p.done || new Set(); for (let i = 0; i < n; i += 3) if (H[i + 2] > w && !p.done.has(H[i])) { w = H[i + 2]; l = H[i]; } if (l >= 0 && p.wait <= 0) { const on = this.beading === "on"; p.done.add(l); if (on ? h.thread(l, this.colour === "rainbow" ? "#" + rainbowAt(Math.random()).getHexString() : this.colour) : h.bead[l].splice(0).length) { p.wait = .07; h.awake = Math.max(h.awake, .6); this.ctx.tone(on ? 900 + (p.done.size % 8) * 90 : 500, .07, 0, "sine", .06); } } }
    if (id === "grow" && n) { const seen = new Set(); for (let i = 0; i < n; i += 3) if (!seen.has(H[i])) { seen.add(H[i]); h.L[H[i]] = Math.min(MAXL, Math.max(h.L[H[i]], STYLES[h.style].at ? h.len(H[i]) : 0) + dt * 1.1 + go * .1); h.touch(H[i]); } this.snd.every("grow", 150, this.snd.grow); if (Math.random() < .35) this.fleck(p, new T.Color("#6fe39a")); }
    if ((id === "curl" || id === "sleek") && n) { const s = new Set(); for (let i = 0; i < n; i += 3) if (!s.has(H[i])) { const l = H[i]; s.add(l); h.curl[l] = Math.max(0, Math.min(1, h.curl[l] + (dt * 1.6 + go * .2) * (id === "curl" ? 1 : -1.2))); if (id === "sleek") h.mess[l] = Math.max(0, h.mess[l] - dt * 1.4 - go * .2); h.touch(l); } this.snd.every("curl", 240, () => this.ctx.tone(id === "curl" ? 500 + Math.random() * 300 : 420, .1, 0, "sine", .035)); if (Math.random() < .12) this.drop.add({...this.at3(p), vy: .7, g: .2, s: .06, life: .8, c: "#ffffff"}); }
    if (id === "glit" && n) { for (let i = 0; i < n; i += 3) if (Math.random() < dt * 5 + go * .3) h.glit[H[i]] = 1; h.awake = Math.max(h.awake, .5); this.snd.every("glit", 190, () => this.ctx.tone(1500 + Math.random() * 1300, .09, 0, "sine", .03)); if (Math.random() < .5) { const a = this.at3(p); this.star.add({...a, x: a.x + (Math.random() - .5) * .5, z: a.z + .2, vy: -.4, g: -1.5, s: .05 + Math.random() * .04, life: .7, spin: 4, c: Math.random() < .5 ? "#ffe07a" : "#ffffff"}); } }
    if (id === "wash" && n) { for (let i = 0; i < n; i += 3) { const l = H[i]; h.wet[l] = Math.min(1, h.wet[l] + (dt * 1.2 + go * .15) * H[i + 2]); h.mess[l] = Math.min(.6, h.mess[l] + dt * .25); h.touch(l); if (h.foam.length < 290 && Math.random() < dt * 1.7 * rub + go * .07 && H[i + 1] > 1) h.foam.push({l, i: H[i + 1], x: (Math.random() - .5) * .24, y: (Math.random() - .3) * .2, z: (Math.random() - .5) * .24, s: .06 + Math.random() * .13, t: 0}); } h.colDirty = true; this.snd.every("wash", 140, () => { this.snd.hiss(.1, 1400 + Math.random() * 900, .035); if (Math.random() < .4) this.snd.pop(); }); if (Math.random() < .12) this.drop.add({...this.at3(p), vx: (Math.random() - .5) * .6, vy: .6, vz: .4, g: .12, s: .06 + Math.random() * .08, life: 1.8, c: "#e6f7ff"}); }
    if (id === "rinse") {
      const near = new Set(); for (let i = 0; i < n; i += 3) { near.add(H[i]); h.wet[H[i]] = Math.min(1, h.wet[H[i]] + dt * 2.2 + go * .3); h.touch(H[i]); } h.colDirty = true; let gone = 0; h.foam = h.foam.filter((f) => { if (near.has(f.l) && Math.random() < dt * 5 + go * .5) { gone++; return false; } return true; });
      const a = this.at3(p); for (let i = 0; i < 3; i++) this.drop.add({x: a.x + (Math.random() - .5) * .45, y: a.y + .1, z: a.z + .15 + Math.random() * .2, vx: (Math.random() - .5) * .5, vy: -1.6, g: -7, s: [.028, .06, .028], life: .75, rx: 0, ry: 0, rz: 0, c: gone && i ? "#ffffff" : "#a6e1ff"});
    }
    if (id === "dry") {
      const a = this.at3(p, true); this.camera.getWorldDirection(this.v3 = this.v3 || new T.Vector3()); const d = this.v3.clone().applyAxisAngle(new T.Vector3(0, 1, 0), -this.turn); const side = Math.max(-1, Math.min(1, (this.headX() - p.x) / 130)) * -1; h.wind = {x: a.x, y: a.y, z: a.z, dx: d.x * .35 - side * .8, dy: .25, dz: d.z * .35, k: .095}; h.awake = 1.2;
      for (let i = 0; i < n; i += 3) { const l = H[i]; if (h.wet[l] > 0) { h.wet[l] = Math.max(0, h.wet[l] - dt * 1.3 - go * .12); h.colDirty = true; } h.mess[l] = Math.min(.42, h.mess[l] + dt * .12); h.touch(l); } if (h.foam.length && Math.random() < .5) { const f = h.foam.pop(), j = (f.l * RINGS + f.i) * 3, v = new T.Vector3(h.pos[j], h.pos[j + 1], h.pos[j + 2]).applyMatrix4(M); this.drop.add({x: v.x, y: v.y, z: v.z, vx: -side * 2, vy: 1, g: .3, s: f.s, life: 1.4, c: "#ffffff"}); }
    }
    if (id === "cut" && Math.hypot(p.x - p.cx, p.y - p.cy) > 13) this.cut(p);
    p.px = p.x; p.py = p.y;
  }
  headX() { const v = new T.Vector3(0, 0, 0).project(this.camera); return (v.x * .5 + .5) * this.stage.W; }
  perPx() { return 2 * Math.tan(this.camera.fov * Math.PI / 360) * (this.camera.position.length() - 1) / this.stage.H; }
  at3(p, local) { const a = p.hit || p.keep || [0, 0, 1], v = new T.Vector3(...a); if (!local) v.applyAxisAngle(new T.Vector3(0, 1, 0), this.turn); return {x: v.x, y: v.y, z: v.z}; }
  fleck(p, c) { const a = this.at3(p); this.drop.add({x: a.x + (Math.random() - .5) * .3, y: a.y, z: a.z + .2, vx: (Math.random() - .5) * 1.4, vy: .8 + Math.random(), vz: .6, g: -4, s: .03 + Math.random() * .03, life: .7, c: c.clone()}); }
  /* ---------- every frame */
  layout() { const f = this.stage.frame(this.camera, [0, -.32, 0], [0, .06, 1], [3.75, 4.35]); this.want = f; if (!this.placed) { this.camera.position.copy(f.pos); this.camera.lookAt(f.look); this.placed = true; } this.camera.updateProjectionMatrix(); }
  frame(dt) {
    this.t += dt; const p = this.ptr, P = this.person, h = this.hair, c = this.camera;
    if (this.show) this.finale(dt); else if (this.want) { c.position.lerp(this.want.pos, 1 - Math.exp(-dt * 5)); c.lookAt(this.want.look); } c.updateMatrixWorld();
    if (!p && !this.show && Math.abs(this.turnV) > .01) { const d = this.turnV * dt; this.turn += d; h.spin(-d); this.turnV *= Math.exp(-dt * 2.6); } this.fur.chair.rotation.y = this.turn; this.fur.chair.updateMatrixWorld();
    if (p) { const v = new T.Vector3(0, 0, 0).project(c), W = this.stage.W, H = this.stage.H, k = Math.cos(this.turn); P.look.set(Math.max(-1, Math.min(1, (p.x - (v.x * .5 + .5) * W) / 160)) * (k > 0 ? k : 0), Math.max(-1, Math.min(1, ((.5 - v.y * .5) * H - p.y) / 160))); if (p.mode === "tool") { P.wantTilt = P.look.x * (this.id === "dry" ? -.16 : -.07); this.stroke(p, dt); } }
    else { P.wantTilt = 0; this.quiet = (this.quiet || 0) + dt; if (this.quiet > (P.way ? 5.5 : 9) && !this.show && (P.way || !this.calm)) { this.quiet = 0; this.idle(); } if (Math.random() < dt * .5) P.look.set((Math.random() - .5) * 1.2, (Math.random() - .5) * .6); }
    if (this.pouring) { const q = this.pouring, c = new T.Color(); q.t += dt; for (let l = 0; l < h.N; l++) { const k = Math.max(0, Math.min(1, (q.t * 1.6 - (1 - h.d[l * 3 + 1]) * .5) * 2)); if (k > 0) { c.copy(q.c === "rainbow" ? rainbowAt(Math.atan2(h.d[l * 3], h.d[l * 3 + 2]) / 6.283 + .5) : c.set(q.c)); h.stain(l, 0, Math.min(1, k * dt * 9), c); } } h.awake = Math.max(h.awake, .5); if (q.t > 1.5) { this.pouring = null; this.glow(); this.ctx.changed(); } }
    if (this.printing) { const q = this.printing; q.t += dt; for (let l = 0; l < h.N; l++) if ((1 - h.d[l * 3 + 1]) * .5 < q.t * 1.3) h.slot[l] = q.s; h.printed(); if (q.t > .9) { this.printing = null; this.glow(); this.ctx.changed(); } }
    if (p && p.mode === "deco" && p.d) { const at = this.headAt(p.x, p.y), one = {band: 1, crown: 1, shades: 1}[p.d.k] || GEAR[p.d.k]; if (at) { p.off = false; if (!one && p.far > 6) { p.d.p = at.toArray(); this.seat(p.d); } } else p.off = p.far > 20; p.d.g.visible = !p.off || Math.sin(this.t * 14) > -.4; }
    for (const x of this.decos) { x.pop = Math.min(1, x.pop + dt * 4); x.wig = Math.max(0, x.wig - dt * 1.4); const s = x.g.userData.s, e = 1 + Math.sin(x.pop * Math.PI) * .35; x.g.scale.setScalar(s * Math.max(.01, x.pop) * e * (1 + Math.sin(x.wig * 12) * x.wig * .12)); if (x.g.wings) { const a = this.calm ? .35 : .35 + Math.sin(this.t * (x.wig ? 18 : 3)) * .3; for (const w of x.g.wings) w.rotation.y = -w.s * a; } }
    if (this.tune >= 0) { this.tuneT -= dt; if (this.tuneT <= 0) { const [f, n] = TUNE[this.tune % TUNE.length]; this.ctx.tone(f / 2, .26 * n, 0, "triangle", .05); if (this.tune % 2 === 0) this.ctx.tone(f / 4, .16, 0, "sine", .06); this.tuneT = .27 * n; this.tune++; P.dance = Math.max(P.dance, .6); } }
    if (this.later && (p || (this.later.t -= dt) <= 0)) { const l = this.later; this.later = null; if (!p) l.f(); } P.step(dt); if (this.shake > 0) { this.shake -= dt; const e = Math.min(1, this.shake * 2); P.head.rotation.y += Math.sin(this.t * 25) * .42 * e; P.joy = .3; h.awake = 1.5; for (let i = 0; i < 3; i++) { const l = Math.floor(Math.random() * h.N), j = (l * RINGS + RINGS - 3) * 3, v = new T.Vector3(h.pos[j], h.pos[j + 1], h.pos[j + 2]).applyAxisAngle(new T.Vector3(0, 1, 0), this.turn), k = 2.6 / (Math.hypot(v.x, v.z) || 1); h.wet[l] *= .7; this.drop.add({x: v.x, y: v.y, z: v.z, vx: v.x * k, vy: 1 + Math.random() * 1.5, vz: v.z * k, g: -6, s: .03 + Math.random() * .035, life: .9, c: "#a6e1ff"}); } h.colDirty = true; if (this.shake <= 0) { this.shake = 0; P.happy(1.6); this.snd.giggle(); } }
    h.q.setFromAxisAngle(new T.Vector3(0, 1, 0), -this.turn);
    const live = h.awake > 0 || p || P.dance > 0 || P.bounce > 0 || !this.calm; if (live) h.step(dt); h.time += live ? 0 : dt; h.draw();
    this.placeG.step(dt, this.t); this.fur.step(dt, this.t, this.calm); this.star.step(dt); this.drop.step(dt); this.snips.step(dt); this.moveHand(dt, p);
  }
  moveHand(dt, p) {
    const s = this.stage, g = this.held, c = this.camera, f = s.free, use = p && (p.mode === "tool" || (p.mode === "deco" && p.fresh)), to = new T.Vector3(); this.hand.visible = !this.show;
    if (use && this.id !== "deco") { const a = p.hit || p.keep, r = s.aim(p.x, p.y).ray, d = a ? new T.Vector3(...a).applyAxisAngle(new T.Vector3(0, 1, 0), this.turn).sub(r.origin).dot(r.direction) - .28 : c.position.length() - 1.4; r.at(d, to); }
    else { s.aim(f.x + f.w - Math.min(74, f.w * .12), f.y + f.h * .7).ray.at(c.position.length() - 1.7, to); if (!this.calm) to.y += Math.sin(this.t * 1.8) * .05; }
    if (!this.handAt) this.handAt = to.clone(); this.handAt.lerp(to, 1 - Math.exp(-dt * (use ? 26 : 8))); this.hand.position.copy(this.handAt); this.hand.quaternion.copy(c.quaternion);
    if (g.blades) { g.snap = Math.max(0, (g.snap || 0) - dt * 5); const o = use ? .32 * Math.abs(Math.sin(g.snap * Math.PI)) + (g.snap ? 0 : .22) : .16; for (const b of g.blades) b.rotation.z = -b.s * o; }
    if (use && ["wash", "dye", "curl"].includes(this.id) && !this.calm) this.hand.rotateZ(Math.sin(this.t * 13) * .07);
  }
  /* ---------- ta-da: a slow turn on the chair, lights, and a picture */
  tada(done) { this.show = {t: 0, from: this.turn, done}; this.ptr = null; this.fur.party = 5; this.person.happy(5); if (this.human) this.person.wave("cheer"); this.person.look.set(0, 0); this.snd.tada(); if (!this.calm) this.person.hop(); }
  finale(dt) {
    const s = this.show, D = this.calm ? .5 : 2.8, k = Math.min(1, (s.t += dt) / D), e = k * k * (3 - 2 * k), rest = Math.round(s.from / 6.2832) * 6.2832, goal = this.calm ? rest : rest + 6.2832, now = s.from + (goal - s.from) * e, d = now - this.turn; this.turn = now; this.hair.spin(-d);
    const v = this.want.pos.clone().multiplyScalar(1 - .1 * Math.sin(k * Math.PI)); this.camera.position.lerp(v, 1 - Math.exp(-dt * 6)); this.camera.lookAt(this.want.look); if (!this.calm && Math.random() < .3) this.puff(1);
    if (k >= 1 && s.t > D + .35) { this.turn = goal % 6.2832; const f = s.done; this.show = null; this.turnV = 0; this.camera.updateMatrixWorld(); f(); }
  }
  end() { this.snd.release(); release(this.scene); }
}
