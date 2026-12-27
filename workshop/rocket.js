/* The rocket bench: stack any pieces in any order, paint them, stick things on, choose who flies, then launch it. */
import {T, mat, put, ball, rod, soft, Bits, release, bake, drop, lerp, ease, clamp, pick, SVG, okPaint, okPat, PAINTS, PATS, RAINBOW, hexOf} from "./shop.js";
import {MIDDLE, NOSES, ENGINES, FINS, BOOSTERS, FIRES, STICKERS, booster, firePic, tube} from "./rocket-parts.js";
import {newPiece} from "../dressup/people.js";
import {Flight} from "./rocket-flight.js";
const TOP = 9, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), num = (x, a, b, d) => typeof x === "number" && isFinite(x) ? clamp(x, a, b) : d, r2 = (x) => Math.round(x * 100) / 100;
const P = (k, c, p) => ({k, c, p: p || "plain"});
const FACTS = {nose: "A smooth nose helps a rocket slip through the air.", engine: "An engine pushes hot gas down, and that pushes the rocket up!", fins: "Fins help keep a rocket pointing the right way in the air.", boost: "Boosters give a big push at the start. When they're empty, they drop off.", solar: "Sun panels turn sunlight into electricity.", dish: "A dish sends messages all the way home.", garden: "Astronauts really have grown flowers and vegetables in space!"};

export default class Rockets {
  static title = "Build a rocket"; static one = "rocket"; static One = "Rocket"; static plural = "rockets"; static go = "Launch!";
  tabs = [{id: "mid", n: "Body"}, {id: "nose", n: "Nose"}, {id: "engine", n: "Engine"}, {id: "fins", n: "Fins"}, {id: "boost", n: "Boosters"}, {id: "paint", n: "Paint"}, {id: "stick", n: "Stickers"}, {id: "crew", n: "Who flies"}, {id: "fire", n: "Flames"}, {id: "name", n: "Name"}];
  shotTurn = [.08, -.35, 0];
  ideas = [
    {n: "Classic", d: {nose: P("point", "#e8392f"), mid: [P("tall", "#ffffff"), P("cabin", "#ffffff"), P("body", "#e8392f", "checks")], engine: P("one", "#e8392f"), fins: P("swept", "#e8392f"), boost: P("none", "#ffffff"), trim: "#ffc531", fire: "fire"}},
    {n: "Unicorn flyer", d: {nose: P("horn", "#ffffff"), mid: [P("tall", "#c9a3ff", "stars"), P("cabin", "#ff7ab8"), P("body", "#ffffff", "rainbow")], engine: P("three", "#c9a3ff"), fins: P("round", "#ff7ab8"), boost: P("two", "#7fd0ff"), trim: "#ffc531", fire: "rainbow"}},
    {n: "Shark ship", d: {nose: P("shark", "#1fa6e0"), mid: [P("tall", "#1fa6e0"), P("fish", "#1fa6e0"), P("cabin", "#1fa6e0", "scales")], engine: P("ringjet", "#2f49c8"), fins: P("shark", "#1fa6e0"), boost: P("none", "#1fa6e0"), trim: "#ffffff", fire: "bubbles"}},
    {n: "Heavy lifter", d: {nose: P("dome", "#ffffff"), mid: [P("tall", "#ff8a1f"), P("tall", "#ff8a1f"), P("solar", "#ffffff"), P("cabin", "#ffffff"), P("dish", "#ffffff")], engine: P("seven", "#ffffff"), fins: P("legs", "#8d93a8"), boost: P("big", "#ffffff"), trim: "#2b2b3d", fire: "blue"}},
    {n: "Birthday rocket", d: {nose: P("crown", "#ff7ab8"), mid: [P("cake", "#a86b3c"), P("cake", "#ffc531"), P("cabin", "#17c1b4", "dots"), P("cake", "#ff7ab8")], engine: P("one", "#7b5cff"), fins: P("star", "#ffc531"), boost: P("none", "#ffffff"), trim: "#7b5cff", fire: "party"}},
    {n: "Space garden", d: {nose: P("glass", "#2bb673"), mid: [P("body", "#8bd450", "flowers"), P("garden", "#2bb673"), P("spring", "#ffc531"), P("garden", "#2bb673")], engine: P("three", "#2bb673"), fins: P("legs", "#ff8a1f"), boost: P("none", "#ffffff"), trim: "#ff8a1f", fire: "green"}},
  ];
  constructor(shop) {
    this.s = shop; const S = this.scene = shop.stage.scene = new T.Scene(); shop.sky(["#7cc9f7", "#e4f6ff"], ["#0a0d2e", "#27306e"]); this.lights = shop.stage.light(S, {size: 9, at: [5, 12, 9], look: [0, 4, 0], sunK: 2.2, skyK: .85, ground: "#cfe8b8"}); const c = this.lights.d.shadow.camera; c.far = 40; c.updateProjectionMatrix();
    S.fog = new T.Fog("#d5effb", 60, 210); this.ground = makeGround(); S.add(this.ground); this.turn = new T.Group(); S.add(this.turn); this.ship = new T.Group(); this.turn.add(this.ship); this.turn.position.y = .55; this.spin = 0; this.parts = new Map(); this.uid = 1; this.stickK = "star"; this.people = []; this.live = [];
    this.puffs = new Bits(S, ball(1, 9), new T.MeshStandardMaterial({roughness: .95}), 260); this.sparks = {}; this.flight = null; this.held = null; this.H = 6;
  }
  hello() { return this.s.store.list.length > 1 || this.s.d.mid.length !== 3 ? "Your rocket is ready. What shall we add?" : "Let's build a rocket! Tap a piece, or drag it where you want it."; }

  /* ---------- the design */
  fresh(blank) { const c = this.s.crewList(); return this.fix({nose: P("point", "#ff8a1f"), mid: blank ? [P("body", "#ffffff")] : [P("tall", "#ffffff"), P("cabin", "#1fa6e0"), P("body", "#ffffff", "stripes")], engine: P("one", "#ff8a1f"), fins: P(blank ? "none" : "round", "#ff8a1f"), boost: P("none", "#ffffff"), trim: "#ffc531", fire: "fire", crew: [c[0].id]}); }
  /* anything odd in an old or damaged save becomes something that works */
  fix(d) {
    d = d && typeof d === "object" ? d : {}; const part = (x, L, k) => { x = x && typeof x === "object" ? x : {}; const o = {k: own(L, x.k) ? x.k : k, c: okPaint(x.c, "#ffffff"), p: okPat(x.p)}; const st = (Array.isArray(x.st) ? x.st : []).filter((q) => Array.isArray(q) && own(STICKERS, q[0])).slice(0, 12).map((q) => [q[0], okPaint(q[1], "#ffc531"), num(q[2], -3, 3, 0), num(q[3], -2, 4, .4), num(q[4], -3, 3, 1), num(q[5], -1, 1, 0), num(q[6], -1, 1, 0), num(q[7], -1, 1, 1), num(q[8], .1, .7, .3), num(q[9], -9, 9, 0)]); if (st.length) o.st = st; return o; };
    const all = this.s.crewList(), crew = (Array.isArray(d.crew) ? d.crew : []).filter((id) => all.some((x) => x.id === id)).slice(0, 3);
    return {v: 1, id: d.id, name: typeof d.name === "string" ? d.name.slice(0, 12) : "", nose: part(d.nose, NOSES, "point"), mid: (Array.isArray(d.mid) ? d.mid : []).slice(0, TOP).map((x) => part(x, MIDDLE, "body")), engine: part(d.engine, ENGINES, "one"), fins: part(d.fins, FINS, "none"), boost: part(d.boost, BOOSTERS, "none"), trim: okPaint(d.trim, "#ffc531"), fire: own(FIRES, d.fire) ? d.fire : "fire", crew: crew.length || (Array.isArray(d.crew) && !d.crew.length) ? crew : [all[0].id]};
  }
  surprise() { const c = () => pick(PAINTS)[0], p = () => Math.random() < .55 ? "plain" : pick(PATS)[0], a = c(), b = c(), w = () => pick([a, a, b, "#ffffff"]), n = 2 + Math.floor(Math.random() * 4), keys = Object.keys(MIDDLE); const mid = Array.from({length: n}, () => P(pick(keys), w(), p())); mid.splice(Math.floor(Math.random() * (n + 1)), 0, P("cabin", w(), "plain")); return {nose: P(pick(Object.keys(NOSES)), a, "plain"), mid, engine: P(pick(Object.keys(ENGINES)), b), fins: P(pick(Object.keys(FINS).slice(1)), a, p()), boost: P(pick(["none", "none", "two", "four", "big"]), w(), p()), trim: c(), fire: pick(Object.keys(FIRES)), crew: this.s.d.crew, name: this.s.d.name}; }

  /* ---------- making it */
  kitOf(x, trim) { return {m: this.s.skin(x.c, x.p), t: this.s.skin(trim), skin: (c, p) => this.s.skin(c, p)}; }
  piece(type, x, trim) {
    const g = new T.Group(), k = this.kitOf(x, trim); g.h = 0;
    if (type === "mid" || type === "nose" || type === "engine") { const L = {mid: MIDDLE, nose: NOSES, engine: ENGINES}[type][x.k]; L.make(g, k); g.h = L.h; bake(g); }
    if (type === "fins" && x.k !== "none") { const F = FINS[x.k]; F.at.forEach((a, i) => { const q = new T.Group(), f = new T.Group(); q.rotation.y = a - Math.PI / 2; f.position.x = .96; F.make(f, k, i); q.add(f); g.add(q); }); bake(g); }
    if (type === "boost" && x.k !== "none") { const B = BOOSTERS[x.k]; g.tubes = B.at.map((a) => { const q = new T.Group(); booster(q, k, B); bake(q); q.home = [Math.sin(a) * (1.05 + B.r), 0, Math.cos(a) * (1.05 + B.r)]; q.position.set(...q.home); g.add(q); return q; }); }
    for (const [i, q] of (x.st || []).entries()) { const s = this.sticker(q); s.userData.stick = i; g.add(s); }
    return g;
  }
  sticker(q) { const g = new T.Group(); STICKERS[q[0]][1](g, this.s.skin(q[1])); bake(g); g.traverse((o) => { o.userData.live = 1; o.castShadow = false; }); g.position.set(q[2], q[3], q[4]); g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(q[5], q[6], q[7]).normalize()); g.rotateZ(q[9]); g.scale.setScalar(q[8]); return g; }
  /* a still copy for pictures */
  model(d) { const g = new T.Group(); let y = 0; const add = (t, x, at) => { const p = this.piece(t, x, d.trim); p.position.y = at; g.add(p); if (p.live) p.live(1); return p; }; const e = add("engine", d.engine, 0); y = e.h; add("fins", d.fins, y); add("boost", d.boost, y * .5); for (const x of d.mid) y += add("mid", x, y).h; add("nose", d.nose, y); const n = this.plate(d); if (n) g.add(n); return g; }
  /* the name, painted on the longest plain piece */
  plate(d, g0) {
    if (!d.name) return null; let best = -1, w = 0, ys = ENGINES[d.engine.k].h, at = 0; d.mid.forEach((x, i) => { const v = {tall: 3, body: 2, cake: 1, round: .5}[x.k] || 0; if (v > w) { w = v; best = i; at = ys; } ys += MIDDLE[x.k].h; }); if (best < 0) return null;
    const x = d.mid[best], h = MIDDLE[x.k].h, c = document.createElement("canvas"); c.width = 384; c.height = 128; const q = c.getContext("2d"); q.fillStyle = "#ffffff"; q.strokeStyle = "#1d2340"; q.lineWidth = 9; q.beginPath(); if (q.roundRect) q.roundRect(8, 8, 368, 112, 50); else q.rect(8, 8, 368, 112); q.fill(); q.stroke(); q.fillStyle = "#1d2340"; q.textAlign = "center"; q.textBaseline = "middle"; let f = 78; do { q.font = `700 ${f}px Fredoka, sans-serif`; f -= 4; } while (q.measureText(d.name).width > 318 && f > 20); q.fillText(d.name, 192, 68);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const r = x.k === "round" ? 1.2 : x.k === "cake" ? 1.06 : 1.02, m = new T.MeshStandardMaterial({map: t, roughness: .5, transparent: true}), o = new T.Mesh(new T.CylinderGeometry(r, r, .44, 28, 1, true, -.62, 1.24), m); o.position.y = at + h * (x.k === "cake" ? .42 : .5); o.userData.own = 1; o.userData.mid = best; o.userData.off = h * (x.k === "cake" ? .42 : .5); return o;
  }
  key(t, x, trim) { return t + JSON.stringify([x.k, x.c, x.p, x.st || 0, trim]); }
  show(d, first) {
    const D = this.s.d = d, want = [["engine", D.engine], ["fins", D.fins], ["boost", D.boost], ["nose", D.nose], ...D.mid.map((x) => ["mid", x])], used = new Set();
    this.rows = want.map(([t, x]) => { const k = this.key(t, x, D.trim); let r = null; for (const [id, p] of this.parts) if (p.k === k && !used.has(id)) { r = p; break; } if (!r) { let was = null; for (const [id, p] of this.parts) if (p.x === x && !used.has(id)) was = p; const g = this.piece(t, x, D.trim); g.userData.part = {t, x}; this.ship.add(g); r = {id: this.uid++, k, g, t, x, y: was ? was.y : null, pop: was ? 1 : 0}; this.parts.set(r.id, r); } r.x = x; r.t = t; r.g.userData.part = {t, x}; used.add(r.id); return r; });
    for (const [id, p] of [...this.parts]) if (!used.has(id)) { drop(p.g); this.parts.delete(id); }
    if (this.name) { this.ship.remove(this.name); this.name.geometry.dispose(); this.name.material.map.dispose(); this.name.material.dispose(); this.name = null; } this.name = this.plate(D); if (this.name) this.ship.add(this.name);
    this.layout(first); this.seatCrew();
  }
  layout(now) {
    const e = this.rows[0], m = this.rows.slice(4); let y = e.g.h, i = 0; e.to = 0; this.rows[1].to = y; this.rows[2].to = y * .5; const gap = this.held && this.held.t === "mid" && this.held.at !== null ? this.held : null; for (const r of m) { if (gap && gap.at === i) y += gap.h; r.to = y; y += r.g.h; i++; } if (gap && gap.at >= i) y += gap.h; this.rows[3].to = y; this.H = y + this.rows[3].g.h;
    for (const r of this.rows) if (now || r.y === null) { if (r.y === null && !now && !this.s.calm) { r.y = r.to + (r.t === "mid" || r.t === "nose" ? 1.6 : 0); r.pop = 0; } else { r.y = r.to; r.pop = 1; } }
    const w = {none: 2.6, two: 4.4, four: 4.2, big: 5}[this.s.d.boost.k], f = {none: 2.6, wings: 7.2, legs: 5, swept: 4.4}[this.s.d.fins.k] || 4.6; this.W = Math.max(w, f, m.some((r) => r.x.k === "solar") ? 6.6 : 0);
  }
  /* whoever flies looks out of the cabins and the glass dome */
  seatCrew() {
    const d = this.s.d, seats = this.rows.filter((r) => r.g.seat).sort((a, b) => a.to - b.to), want = seats.slice(0, d.crew.length).map((r, i) => r.id + "|" + d.crew[i]).join(); if (want === this.crewKey) return; this.crewKey = want; for (const p of this.people) p.dispose(); this.people = [];
    seats.slice(0, d.crew.length).forEach((r, i) => { const p = this.s.person(d.crew[i], suit(i), {shadow: false}); p.act("sit"); p.J.legL.visible = p.J.legR.visible = false; const s = r.g.dome ? 1.6 : 1.72, D = p.d; p.group.scale.setScalar(s); p.group.position.set(r.g.seat[0], r.g.seat[1] - (D.legR * 1.15 + D.Th + D.hr) * s, r.g.seat[2]); for (let j = 0; j < 12; j++) p.update(.05); r.g.add(p.group); this.people.push(p); });
  }

  /* ---------- the tray */
  items(tab) {
    const d = this.s.d, list = (L, cur, t, rot) => Object.entries(L).map(([id, x]) => ({id, n: x.n, on: cur === undefined ? undefined : cur === id, ...(id === "none" ? {svg: NONE} : {pic: () => this.demo(t, id), rot: rot || [.16, -.4, 0]})}));
    if (tab === "mid") return list(MIDDLE, undefined, "mid"); if (tab === "nose") return list(NOSES, d.nose.k, "nose"); if (tab === "engine") return list(ENGINES, d.engine.k, "engine", [-.25, -.3, 0]); if (tab === "fins") return list(FINS, d.fins.k, "fins"); if (tab === "boost") return list(BOOSTERS, d.boost.k, "boost");
    if (tab === "fire") return Object.entries(FIRES).map(([id, x]) => ({id, n: x.n, on: d.fire === id, pic: () => firePic(id)}));
    if (tab === "paint") return [{id: "all", n: "Paint it all", svg: ALL}, {id: "trim", n: "Paint the rims", svg: RIM}, ...this.s.paintItems(), {head: "Patterns"}, ...this.s.patItems()];
    if (tab === "stick") return [...Object.entries(STICKERS).map(([id, x]) => ({id, n: x[0], key: id + this.s.brush.c, on: this.stickK === id, pic: () => { const g = new T.Group(); x[1](g, this.s.skin(this.s.brush.c)); return g; }})), {head: "Sticker colour"}, ...this.s.paintItems()];
    if (tab === "crew") return this.s.crewList().map((x) => ({id: x.id, n: x.n, on: d.crew.includes(x.id), svg: `<img alt="" src="${this.s.facePic(x.id)}">`}));
    if (tab === "name") return [{html: `<div class="ws-form"><label for="wsName">What's your rocket called?</label><input id="wsName" maxlength="12" autocomplete="off" value="${d.name.replace(/[&<>"]/g, "")}" placeholder="Type a name"></div>`}]; return [];
  }
  wireItems(box, tab) { if (tab !== "name") return; const i = box.querySelector("#wsName"); i.oninput = () => { if (!this.typing) { this.s.mark(); this.typing = 1; } this.s.d.name = i.value.replace(/[<>&"]/g, "").slice(0, 12); this.show(this.s.d); this.s.changed(true); }; i.onchange = () => { this.typing = 0; if (this.s.d.name) this.s.say(this.s.d.name + "! " + (this.name ? "It's painted on the side." : "Add a plain body piece to see it painted on.")); }; i.onkeydown = (e) => { if (e.key === "Enter") i.blur(); }; }
  demo(t, id) { const c = {mid: ["#1fa6e0", "#ffc531"], nose: ["#ff8a1f", "#ffffff"], engine: ["#ffffff", "#ff8a1f"], fins: ["#e8392f", "#ffc531"], boost: ["#ffffff", "#e8392f"]}[t], g = this.piece(t, {k: id, c: id === "cake" ? "#ff7ab8" : id === "garden" ? "#2bb673" : c[0], p: "plain"}, c[1]); if (t === "fins") { const b = put(g, tube([[.9, -.2], [.9, 1.5]]), mat("#eef2fb", {r: .6})); b.userData.live = 1; } if (g.live) g.live(1); return g; }
  canDrag(tab) { return ["mid", "nose", "engine", "fins", "boost"].includes(tab); }
  pick(tab, id) {
    const s = this.s, d = s.d; if (tab === "paint") { if (id === "all") { s.mark(); for (const x of [d.nose, d.engine, d.fins, d.boost, ...d.mid]) { x.c = s.brush.c; x.p = s.brush.p; } this.show(d); s.changed(true); s.snd.sparkle(); return; } if (id === "trim") { s.mark(); d.trim = s.brush.c; this.show(d); s.changed(true); s.snd.sparkle(); return; } s.setBrush(id); if (!this.told) { this.told = 1; s.say("Now tap any part of your rocket to paint it."); } return; }
    if (tab === "stick") { if (/^c:/.test(id)) { s.setBrush(id); return; } this.stickK = id; s.snd.pop(); s.drawItems(); s.say(this.toldS ? "" : "Tap your rocket to stick it on. Slide the sky to turn the rocket round."); this.toldS = 1; return; }
    if (tab === "crew") { s.mark(); const i = d.crew.indexOf(id); if (i >= 0) d.crew.splice(i, 1); else { d.crew.push(id); if (d.crew.length > 3) d.crew.shift(); } this.seatCrew(); s.changed(); s.snd.pop(); if (i < 0) { const seats = this.rows.filter((r) => r.g.seat).length; s.say(`${s.who(id).n} is coming along!${seats ? "" : " Add a cabin to see who's inside."}`); this.people.forEach((p) => p.act("wave")); } return; }
    if (tab === "fire") { s.mark(); d.fire = id; s.changed(); this.test = 1.1; s.snd.hiss(.9, 420, .12); return; }
    this.fit(tab, id);
  }
  /* put a new piece on */
  fit(tab, id, at) {
    const s = this.s, d = s.d; if (tab === "mid" && d.mid.length >= TOP) { s.say("That's as tall as the launch tower goes! Take a piece off to add another."); this.wiggle = .5; return; }
    s.mark(); if (tab === "mid") { const near = d.mid[d.mid.length - 1], c = s.colourFor || (near ? near.c : "#ffffff"); d.mid.splice(at === undefined || at === null ? d.mid.length : at, 0, P(id, id === "cake" ? "#ff7ab8" : id === "garden" ? "#2bb673" : c)); } else d[tab] = {...d[tab], k: id, st: undefined};
    this.show(d); s.changed(); s.tone(392, .09, 0, "triangle"); s.tone(587, .12, .08, "triangle"); s.snd.hiss(.06, 2400, .1); this.wiggle = .35;
    const f = FACTS[id] || FACTS[tab], key = own(FACTS, id) ? id : tab; this.heard = this.heard || {}; if (f && !this.heard[key] && id !== "none") { this.heard[key] = 1; s.say(f); }
  }

  /* ---------- dragging: a piece from the tray, or one lifted off the rocket */
  grab(tab, id, x, y) { const c = tab === "mid" && this.s.d.mid.length ? this.s.d.mid[this.s.d.mid.length - 1].c : this.s.d[tab] ? this.s.d[tab].c : "#ffffff"; const X = P(id, id === "cake" ? "#ff7ab8" : id === "garden" ? "#2bb673" : c); if (tab === "mid" && this.s.d.mid.length >= TOP) { this.s.say("That's as tall as the launch tower goes! Take a piece off to add another."); return; } if (id === "none") return; this.lift(tab, X, null, x, y); }
  lift(t, X, from, x, y) { const g = this.piece(t, X, this.s.d.trim); this.held = {t, X, from, g, h: g.h || 1, at: null}; this.scene.add(g); if (from !== null) { this.s.d.mid.splice(from, 1); this.show(this.s.d); } this.drag(x, y); this.s.snd.pop(); this.s.sel(null); }
  drag(x, y) {
    const h = this.held; if (!h) return; const p = this.s.onSheet(x, y, 2.2); h.g.position.set(p.x, p.y - h.h / 2 + .5, 2.2); h.over = Math.abs(p.x) < Math.max(2.3, this.W / 2) && p.y < this.H + 4; let at = null;
    if (h.t === "mid" && h.over) { const w = this.s.onSheet(x, y, 0).y + .3 - .55; let yy = ENGINES[this.s.d.engine.k].h; at = 0; for (const m of this.s.d.mid) { const mh = MIDDLE[m.k].h; if (w > yy + mh / 2) at++; yy += mh; } } if (at !== h.at) { h.at = at; this.layout(); this.s.tone(500 + (at || 0) * 60, .04, 0, "sine", .05); }
  }
  drop(x, y, ok) {
    const h = this.held; if (!h) return; this.held = null; drop(h.g); const s = this.s, d = s.d;
    if (h.from !== null) { if (!ok) d.mid.splice(h.from, 0, h.X); else if (h.at !== null) d.mid.splice(h.at, 0, h.X); this.show(d); s.changed(); if (h.at !== null) { s.tone(392, .09, 0, "triangle"); s.tone(587, .12, .08, "triangle"); } else { s.snd.swoosh(); this.poof(h.g.position); } }
    else if (ok && h.over) this.fit(h.t, h.X.k, h.at); else { this.layout(); s.snd.swoosh(); this.poof(h.g.position); }
  }
  poof(p) { for (let i = 0; i < 12; i++) { const a = Math.random() * 6.3; this.puffs.add({x: p.x + Math.cos(a) * .5, y: p.y + .6 + Math.sin(a) * .5, z: p.z, vx: Math.cos(a) * 1.6, vy: Math.sin(a) * 1.6, g: 0, s: .22 + Math.random() * .2, life: .5, c: "#ffffff", drag: 3}); } }

  /* ---------- fingers on the rocket */
  find(x, y) { const h = this.s.stage.hit(x, y, [this.ship]); if (!h) return null; if (h.object.userData.mid !== undefined && h.object.userData.own) return {t: "mid", x: this.s.d.mid[h.object.userData.mid], h}; let stick = null, o = h.object; while (o && o !== this.ship) { if (o.userData.stick !== undefined) stick = o.userData.stick; if (o.userData.part) return {...o.userData.part, h, stick, g: o}; o = o.parent; } return null; }
  down(x, y) { if (this.flight) return this.flight.down(x, y); this.at0 = {x, y, spin: this.spinTo ?? this.spin}; const f = this.on = this.find(x, y); this.painted = null; if (f && this.s.tab === "paint") this.paint(f); }
  paint(f) { const s = this.s, b = s.brush; if (this.painted === f.x || (f.x.c === b.c && f.x.p === b.p)) return; if (!this.painted) s.mark(); this.painted = f.x; f.x.c = b.c; f.x.p = b.p; this.show(s.d); s.changed(true); s.snd.brush(); s.tone(560 + Math.random() * 200, .09, 0, "sine", .06); }
  move(x, y, moved) {
    if (this.flight) return this.flight.move(x, y); if (this.held) return this.drag(x, y); if (!moved) return; const f = this.on;
    if (f && this.s.tab === "paint") { const g = this.find(x, y); if (g) this.paint(g); return; }
    if (f && f.t === "mid" && f.stick === null && !["stick", "crew", "name"].includes(this.s.tab) && Math.abs(y - this.at0.y) + Math.abs(x - this.at0.x) > 12) { const i = this.s.d.mid.indexOf(f.x); if (i >= 0) { this.s.mark(); this.on = null; this.lift("mid", f.x, i, x, y); return; } }
    if (!f || f.t !== "mid" || f.stick !== null || ["stick", "crew", "name"].includes(this.s.tab)) { this.spin = this.at0.spin + (x - this.at0.x) * .011; }
  }
  up(x, y, moved, ok) {
    if (this.flight) return this.flight.up(x, y); if (this.held) return this.drop(x, y, ok); if (moved || !ok) return; const f = this.on, s = this.s, d = s.d; if (!f) { s.sel(null); return; } if (s.tab === "paint") return;
    if (f.stick !== null && f.stick !== undefined) return this.tapSticker(f);
    if (s.tab === "stick") return this.stickOn(f);
    this.bump = {x: f.x, t: 0}; s.snd.pop(); const i = f.t === "mid" ? d.mid.indexOf(f.x) : -1, act = (fn) => () => { s.mark(); fn(); this.show(d); s.changed(); };
    const list = [{n: "Paint", svg: SVG.brush, do: () => { s.mark(); f.x.c = s.brush.c; f.x.p = s.brush.p; this.show(d); s.goTab("paint"); s.changed(); s.snd.brush(); }}];
    if (f.t === "mid") { if (i < d.mid.length - 1) list.push({n: "Up", svg: SVG.up, do: () => { act(() => { d.mid.splice(i, 1); d.mid.splice(i + 1, 0, f.x); })(); this.reselect(f.x); s.snd.pop(); }}); if (i > 0) list.push({n: "Down", svg: SVG.down, do: () => { act(() => { d.mid.splice(i, 1); d.mid.splice(i - 1, 0, f.x); })(); this.reselect(f.x); s.snd.pop(); }}); if (d.mid.length < TOP) list.push({n: "Copy", svg: SVG.plus, do: () => { act(() => d.mid.splice(i + 1, 0, JSON.parse(JSON.stringify(f.x))))(); s.sel(null); s.snd.pop(); }}); list.push({n: "Take off", svg: SVG.off, do: () => { act(() => d.mid.splice(i, 1))(); s.sel(null); s.snd.swoosh(); }}); }
    else if (f.t === "fins" || f.t === "boost") list.push({n: "Take off", svg: SVG.off, do: () => { act(() => { f.x.k = "none"; })(); s.sel(null); s.snd.swoosh(); }}); else if (s.tab !== f.t) list.push({n: "Change", svg: SVG.turn, do: () => s.goTab(f.t)}); s.say(""); s.sel(list);
  }
  reselect(x) { const r = this.rows.find((q) => q.x === x); if (r) { this.on = {...r.g.userData.part, stick: null}; this.up(0, 0, false, true); } }
  stickOn(f) {
    const s = this.s; if (!f.g) return; if ((f.x.st || []).length >= 12) return s.say("That piece is full of stickers! Try another piece."); const g = f.g, p = g.worldToLocal(f.h.point.clone()), q = g.getWorldQuaternion(new T.Quaternion()).invert(), n = f.h.face.normal.clone().transformDirection(f.h.object.matrixWorld).applyQuaternion(q).normalize();
    s.mark(); f.x.st = f.x.st || []; f.x.st.push([this.stickK, s.brush.c, r2(p.x), r2(p.y), r2(p.z), r2(n.x), r2(n.y), r2(n.z), .3, 0]); this.show(s.d); s.changed(true); s.snd.pop(); s.tone(900, .06, .05);
  }
  tapSticker(f) { const s = this.s, q = f.x.st[f.stick], act = (fn) => () => { s.mark(); fn(); this.show(s.d); s.changed(true); s.snd.pop(); }; s.say(""); s.sel([{n: "Bigger", svg: SVG.plus, do: act(() => { q[8] = q[8] > .55 ? .2 : r2(q[8] + .1); })}, {n: "Spin", svg: SVG.turn, do: act(() => { q[9] = r2((q[9] + .4) % 6.28); })}, {n: "Colour", svg: SVG.brush, do: act(() => { q[1] = s.brush.c; })}, {n: "Take off", svg: SVG.off, do: () => { act(() => { f.x.st.splice(f.stick, 1); if (!f.x.st.length) delete f.x.st; })(); s.sel(null); }}]); }

  /* ---------- every frame */
  view() { if (this.flight) return this.flight.view(); const H = Math.max(6.4, this.H + 1.6); return {look: [0, .55 + this.H / 2 - .1, 0], dir: [0, .13, 1], need: [Math.max(5.2, this.W + 1), H], fov: 28}; }
  step(dt) {
    const s = this.s, t = s.time; if (this.wiggle > 0) this.wiggle -= dt; if (!s.going) { const goal = s.finger === undefined && s.tab !== "stick" && !this.flight ? Math.round(this.spin / 6.2832) * 6.2832 : this.spin; if (goal !== this.spin && Math.abs(goal - this.spin) > .001) this.spin = lerp(this.spin, goal, ease(dt, 1.6)); }
    this.turn.rotation.y = this.spin + (s.calm || s.going ? 0 : Math.sin(t * .5) * .05);
    for (const r of this.rows) { r.y = lerp(r.y, r.to, s.calm ? 1 : ease(dt, 13)); r.pop = Math.min(1, r.pop + dt * 3.5); const b = this.bump && this.bump.x === r.x ? Math.sin(Math.min(1, this.bump.t * 3) * Math.PI) * .09 : 0, k = r.pop < 1 ? 1 + Math.sin(r.pop * Math.PI) * .14 : 1; r.g.position.y = r.y; r.g.scale.set((r.t === "nose" || r.t === "mid" ? k : 1) + b, r.g.squash && s.going ? 1 + (this.squash || 0) : 1, (r.t === "nose" || r.t === "mid" ? k : 1) + b); if (r.g.live) r.g.live(s.calm ? t * .4 : t); }
    if (this.name) { const r = this.rows[4 + this.name.userData.mid]; if (r) this.name.position.y = r.y + this.name.userData.off; }
    if (this.bump) { this.bump.t += dt; if (this.bump.t > .4) this.bump = null; } for (const p of this.people) p.update(dt); this.puffs.step(dt);
    if (this.test > 0) { this.test -= dt; this.flame(dt, .5); } for (const k in this.sparks) this.sparks[k].step(dt); if (this.flight) this.flight.step(dt); this.clouds(dt);
  }
  clouds(dt) { for (const c of this.ground.puffy) c.position.x += dt * (s2(this.s.calm) * c.k); for (const c of this.ground.puffy) if (c.position.x > 60) c.position.x = -60; }
  /* fire out of every engine that's still attached. k is how hard it pushes. */
  flame(dt, k, boosters = true) {
    const F = FIRES[this.s.d.fire], kind = F.shape || "soft"; if (!this.sparks[kind]) { const geo = kind === "star" ? starGeo() : kind === "heart" ? heartGeo() : kind === "paper" ? new T.BoxGeometry(1.3, .75, .08) : ball(1, 9), m = kind === "bubble" ? new T.MeshStandardMaterial({roughness: .05, transparent: true, opacity: .7}) : kind === "soft" ? new T.MeshBasicMaterial({}) : new T.MeshStandardMaterial({roughness: .4, emissive: "#ffffff", emissiveIntensity: .12}); this.sparks[kind] = new Bits(this.scene, geo, m, 420); }
    const B = this.sparks[kind], list = []; this.ship.updateWorldMatrix(true, false); const e = this.rows[0].g; for (const j of e.jets) list.push([e, j]); if (boosters && this.rows[2].g.tubes) for (const q of this.rows[2].g.tubes) if (!q.gone) for (const j of q.jets) list.push([q, j]);
    this.owed = (this.owed || 0) + dt * (s2(this.s.calm) * 150 * Math.min(1, k)); let n = Math.min(14, Math.floor(this.owed)); this.owed -= Math.floor(this.owed); const v = new T.Vector3(), dn = new T.Vector3(0, -1, 0).applyQuaternion(this.ship.getWorldQuaternion(new T.Quaternion()));
    while (n-- > 0) { const [g, [x, y, z, r]] = list[(this.ji = (this.ji || 0) + 1) % list.length], a = Math.random() * 6.3, q = Math.sqrt(Math.random()) * r * .7, sp = (6 + Math.random() * 6) * (.5 + k * .6); v.set(x + Math.cos(a) * q, y, z + Math.sin(a) * q); g.localToWorld(v); B.add({x: v.x, y: v.y, z: v.z, vx: dn.x * sp + (Math.random() - .5) * 1.4, vy: dn.y * sp, vz: dn.z * sp + (Math.random() - .5) * 1.4, g: 0, s: r * (kind === "soft" ? .62 : .5) * (.7 + Math.random() * .6), life: (.22 + Math.random() * .3) * (kind === "soft" ? 1 : 1.7), c: F.c[Math.floor(Math.random() * F.c.length)], spin: kind === "soft" ? 0 : 5, floor: this.flight && this.flight.floor !== undefined ? this.flight.floor : -.1}); }
  }

  /* ---------- off it goes */
  busy() { return !!this.flight && ["pad", "up", "trip", "land", "board", "takeoff", "chute", "go"].includes(this.flight.phase); }
  playPad = [76, 118];
  go() { this.spin = 0; this.flight = new Flight(this); this.flight.start(); }
  back() { if (this.flight) this.flight.end(); this.flight = null; this.crewKey = null; this.ground.visible = true; this.ground.position.set(0, 0, 0); this.turn.position.set(0, .55, 0); this.turn.rotation.set(0, 0, 0); this.ship.rotation.set(0, 0, 0); this.ship.position.set(0, 0, 0); this.s.skyMix(0); this.s.sky(["#7cc9f7", "#e4f6ff"], ["#0a0d2e", "#27306e"]); this.scene.fog = new T.Fog("#d5effb", 60, 210); for (const [, p] of this.parts) drop(p.g); this.parts.clear(); this.squash = 0; for (const B of [this.puffs, ...Object.values(this.sparks)]) B.list.length = 0; this.show(this.s.d, true); this.s.say("Welcome home! What shall we change?"); }
  end() { if (this.flight) this.flight.end(); for (const p of this.people) p.dispose(); if (this.name) this.name.material.map.dispose(); release(this.scene); this.lights.d.dispose && this.lights.d.dispose(); }
}
const s2 = (calm) => calm ? .5 : 1;
export const suit = (i = 0) => { const p = newPiece("costume", "space"); p.c2 = ["#ff8a1f", "#1fa6e0", "#e0457b"][i % 3]; return {dress: p}; };
import {flat, SHAPES} from "./shop.js";
const starGeo = () => flat(SHAPES.star(), .3, .1), heartGeo = () => flat(SHAPES.heart(), .3, .12);
const NONE = `<svg viewBox="0 0 70 70" aria-hidden="true"><circle cx="35" cy="35" r="20" fill="none" stroke="#b9c3da" stroke-width="6"/><path d="M21 49 49 21" stroke="#b9c3da" stroke-width="6"/></svg>`;
const ALL = `<svg viewBox="0 0 70 70" aria-hidden="true"><path d="M22 22h34v14H22Z" fill="#e0457b"/><path d="M22 29H13v12h23v7" fill="none" stroke="#5a6185" stroke-width="4"/><rect x="31" y="47" width="10" height="17" rx="4" fill="#ffc531"/></svg>`;
const RIM = `<svg viewBox="0 0 70 70" aria-hidden="true"><rect x="21" y="12" width="28" height="46" rx="4" fill="#dfe6f3"/><rect x="17" y="10" width="36" height="8" rx="4" fill="#ffc531"/><rect x="17" y="52" width="36" height="8" rx="4" fill="#ffc531"/></svg>`;

/* the launch field: grass, hills, trees, the pad and its tower */
function makeGround() {
  const g = new T.Group(), rnd = ((s) => () => (s = s * 16807 % 2147483647) / 2147483647)(77), still = new T.Group(); g.add(still);
  const field = put(still, new T.CircleGeometry(150, 48), mat("#93d873", {r: .95}), 0, -.02, -40); field.rotation.x = -Math.PI / 2; field.castShadow = false; field.receiveShadow = true;
  for (let i = 0; i < 9; i++) put(still, ball(1, 20), i % 2 ? mat("#7ccb70", {r: 1}) : mat("#6bbd6b", {r: 1}), (i - 4) * 17 + rnd() * 6, -4, -58 - rnd() * 14, [15 + rnd() * 7, 9 + rnd() * 6, 9]).castShadow = false;
  for (let i = 0; i < 16; i++) { const x = (rnd() - .5) * 74, z = -16 - rnd() * 26, k = 1.1 + rnd() * .9; if (Math.abs(x) < 7) continue; put(still, rod(.16, .24, 1.6, 8), "#a8703f", x, .8 * k, z, k); for (const [a, b, c, r] of [[0, 2.3, 0, 1], [.6, 1.9, .2, .7], [-.6, 1.9, -.1, .75]]) put(still, ball(r, 12), rnd() > .5 ? "#4fae55" : "#5cbc5f", x + a * k, b * k, z + c * k, k); }
  for (let i = 0; i < 34; i++) { const x = (rnd() - .5) * 26, z = -4 - rnd() * 12; if (Math.abs(x) < 4.6 && z > -6) continue; put(still, ball(.1, 7), RAINBOW[i % 7], x, .12, z); }
  const pad = mat("#c9d1e0", {r: .85}), dk = mat("#7d889f", {r: .8}); put(still, rod(4.2, 4.5, .3, 44), pad, 0, .12).receiveShadow = true; put(still, new T.TorusGeometry(3.4, .09, 8, 50), "#ffc531", 0, .28).rotation.x = Math.PI / 2; put(still, rod(1.5, 1.6, .2, 30), dk, 0, .34).receiveShadow = true;
  // the tower stands behind and to the side, with arms that swing away
  const tw = new T.Group(); tw.position.set(-4.4, .2, -3.2); still.add(tw); const red = mat("#e8604c", {r: .6}); for (const [x, z] of [[-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) put(tw, rod(.1, .1, 15, 8), red, x, 7.5, z); for (let i = 0; i < 9; i++) { const y = .8 + i * 1.7; for (const z of [-.7, .7]) { put(tw, rod(.06, .06, 1.4, 6), red, 0, y, z).rotation.z = Math.PI / 2; put(tw, rod(.05, .05, 2.1, 6), red, 0, y + .85, z).rotation.z = (i % 2 ? 1 : -1) * .69; } put(tw, new T.BoxGeometry(1.5, .07, 1.5), "#f3f5fa", 0, y); }
  put(tw, ball(.22, 12), mat("#ffd34d", {glow: "#ffb400", gi: .8}), 0, 15.2, 0);
  bake(still); still.traverse((o) => { if (o.isMesh) o.receiveShadow = true; });
  g.puffy = []; const w = mat("#ffffff", {r: 1}); for (let i = 0; i < 6; i++) { const c = new T.Group(); for (const [x, y, s] of [[-1.7, 0, 1.2], [0, .5, 1.7], [1.8, .05, 1.25], [.2, -.4, 1.4]]) put(c, ball(s, 12), w, x, y, 0, [1.2, .72, .7]).castShadow = false; bake(c); c.position.set(-40 + i * 17 + rnd() * 6, 12 + rnd() * 12, -46 - rnd() * 8); c.scale.setScalar(1.2 + rnd() * .8); c.k = .3 + rnd() * .3; g.add(c); g.puffy.push(c); }
  return g;
}
