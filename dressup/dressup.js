/* Kids Quiz House dress-up. Make a person of any age, run through portals to try things on, then make the clothes your own at the mirror.
   Nothing to win, lose, buy or wait for. Everyone made here lives in S.people, so other places in My World can invite them. */
import {T, mat, put, ball, rod, ring, turned, flat, soft, SHAPES, RAINBOW, Bits, release} from "../3d/kit.js";
import {Stage, canDo3D} from "../3d/stage.js";
import {makePerson, freshPerson, WARDROBE, findPiece, newPiece, slotOf, PAINTS, findPaint, HAIRS, HAIR_COLOURS, SKINS, START_HAIR, AGE_MIN, AGE_MAX, ageWord, hairLike} from "./people.js";
import {DYES, PATTERNS, paintCloth, drawArt, bake, wrap, row, mul, blend, CUTS, cutOf, partName, sketch} from "./cloth.js";
import {World, PLACES, findPlace, PATH} from "./worlds.js";

const KINDS = {
  dress: {n: "Dresses", say: "Dresses", e: "👗", c: "#ff7ab8"}, top: {n: "Tops", say: "Tops", e: "👕", c: "#1fa6e0"}, bottom: {n: "Skirts and pants", say: "Skirts and pants", e: "👖", c: "#2f49c8"}, costume: {n: "Costumes", say: "Costumes", e: "🦸", c: "#e8392f"},
  shoes: {n: "Shoes", say: "Shoes", e: "👟", c: "#17c1b4"}, hat: {n: "Hats", say: "Hats", e: "🎩", c: "#7b5cff"}, hair: {n: "Hair", say: "Hair", e: "💇", c: "#c98b3c"}, paint: {n: "Makeup", say: "Makeup", e: "🎨", c: "#e0457b"}, extra: {n: "Extras", say: "Extras", e: "🎒", c: "#ff8a1f"},
};
const NAMES = ["Zuri", "Milo", "Asha", "Theo", "Lulu", "Finn", "Priya", "Oscar", "Wren", "Kofi", "Ivy", "Dev", "Nora", "Jax", "Hana", "Rafi", "Maya", "Bruno", "Suki", "Alfie", "Leela", "Remy", "Tara", "Zane"];
const copy = (o) => JSON.parse(JSON.stringify(o)), MAX_MADE = 24;
const MAX = 24, LANES = [-1.86, 0, 1.86], pick = (a) => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const some = (list, n) => { const a = [...list], out = []; while (a.length && out.length < n) out.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]); return out; };
const BRUSHES = ["#ffffff", "#2b2340", "#e8392f", "#ff8a1f", "#ffc531", "#2bb673", "#1fa6e0", "#7b5cff", "#ff7ab8", "#a86b3c"], STAMPS = [["star", "Star"], ["heart", "Heart"], ["flower", "Flower"], ["smile", "Smile"], ["bolt", "Lightning"], ["dot", "Dot"]];

let game = null;
/* our own style sheet, fetched the first time only */
function style() { let l = document.getElementById("duCss"); if (l) return l.ready || Promise.resolve(); l = document.createElement("link"); l.id = "duCss"; l.rel = "stylesheet"; l.href = new URL("./dressup.css", import.meta.url).href; l.ready = new Promise((r) => { l.onload = l.onerror = r; setTimeout(r, 2500); }); document.head.append(l); return l.ready; }
export async function open(box, kit) { close(); await style(); if (kit.alive && !kit.alive()) return; return start(box, kit); }
function start(box, kit) { close(); if (!canDo3D()) { box.innerHTML = `<div class="du-no"><p style="font-size:64px;margin:0">👗</p><h2>Dress-up needs a newer browser</h2><p>This device can't draw 3D pictures. Try it on another tablet or computer.</p></div>`; return; } game = new Dress(box, kit); return game; }
export function close() { if (game) { const g = game; game = null; g.end(); } }

/* ---------- small pictures for buttons */
function faceIcon(id, skin, c, c2, n = 116) {
  const cv = document.createElement("canvas"); cv.width = cv.height = n; const x = cv.getContext("2d"), k = n / 2.3; x.setTransform(k, 0, 0, -k, n / 2, n / 2 - n * .04); x.fillStyle = skin; x.beginPath(); x.ellipse(0, 0, 1.02, .98, 0, 0, 7); x.fill();
  if (id) { x.save(); x.beginPath(); x.ellipse(0, 0, 1.02, .98, 0, 0, 7); x.clip(); findPaint(id)[4](x, c, c2); x.restore(); }
  for (const s of [-1, 1]) { x.fillStyle = "#2b2340"; x.beginPath(); x.ellipse(s * .36, -.05, .13, .17, 0, 0, 7); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.ellipse(s * .36 + .04, .02, .045, .05, 0, 0, 7); x.fill(); }
  x.strokeStyle = "#2b2340"; x.lineWidth = .05; x.lineCap = "round"; x.beginPath(); x.moveTo(-.15, -.47); x.quadraticCurveTo(0, -.6, .15, -.47); x.stroke(); return cv;
}
const nameOf = (kind, id) => kind === "hair" ? HAIRS.find((h) => h[0] === id)[1] : kind === "paint" ? findPaint(id)[1] : findPiece(kind + ":" + id).n;
const idsOf = (kind) => kind === "hair" ? HAIRS.map((h) => h[0]) : kind === "paint" ? PAINTS.map((p) => p[0]) : WARDROBE[kind].items.map((i) => i[0]);
const btn = (cls, attrs, inner) => `<button type="button" class="${cls}" ${attrs}>${inner}</button>`;

class Dress {
  constructor(box, kit) {
    this.box = box; this.k = kit; this.calm = !!kit.calm; const S = this.S = kit.S; S.people = Array.isArray(S.people) ? S.people : []; S.dressup = S.dressup || {}; S.dressup.made = Array.isArray(S.dressup.made) ? S.dressup.made.filter((q) => q && CUTS[q.k] && q.mid) : []; this.alive = true; this.icons = []; this.sayAt = 0;
    box.innerHTML = `<div class="du"><div class="du-ui"><div class="du-bar"></div><div class="du-say" role="status" hidden></div><div class="du-panel"></div></div><div class="du-flash" aria-hidden="true"></div></div>`;
    this.el = box.firstChild; this.ui = this.el.querySelector(".du-ui"); this.bar = this.el.querySelector(".du-bar"); this.panel = this.el.querySelector(".du-panel"); this.bubble = this.el.querySelector(".du-say"); this.flash = this.el.querySelector(".du-flash");
    this.fit(); this.st = new Stage(this.el, {calm: this.calm, onLost: () => this.lost()}); this.cam = new T.PerspectiveCamera(34, 1, .1, 160); this.st.camera = this.cam; this.st.size();
    this.look = new T.Vector3(0, .8, 0); this.bare = makePerson({age: 7, t: "kid", c: SKINS[2], h: "none", wear: {}}, {bare: true, shadow: false, calm: true});
    this.on = (t, e, f, o) => { t.addEventListener(e, f, o); (this.offs = this.offs || []).push(() => t.removeEventListener(e, f, o)); };
    this.on(window, "resize", () => this.resize()); this.on(this.el, "click", (e) => this.click(e)); this.on(this.el, "input", (e) => this.input(e)); this.on(this.el, "change", (e) => { if (e.target.id === "duAge") this.speak(String(this.p.age)); });
    const c = this.st.canvas; this.on(c, "pointerdown", (e) => this.down(e)); this.on(c, "pointermove", (e) => this.move(e)); this.on(c, "pointerup", (e) => this.up(e)); this.on(c, "pointercancel", () => { this.drag = null; }); this.on(window, "keydown", (e) => this.key(e));
    this.on(this.el, "scroll", () => this.cue(), {capture: true, passive: true}); this.makeStudio(); this.makeRun(); this.st.start((dt) => this.step(dt));
    const cur = S.people.find((p) => p.id === S.dressup.cur); S.people.length ? this.people(cur) : this.fresh(); const w = kit.wants && S.dressup.made.find((m) => kit.wants(m.mid)); if (w && S.people.length) { this.use(cur || S.people[0]); this.studio(w.k); }
    this.keepPics();
  }
  /* pictures for My things */
  keepPics() { if (this.k.pics) this.k.pics(this.S.dressup.made.map((m) => [m, () => { this.frameNow = true; return this.st.icon("made:" + JSON.stringify(m), () => this.bareWith({[m.k]: m}), [0, 0, 0], 132); }])); }
  /* ---------- odds and ends */
  /* fill the screen between the page's own top and bottom bars. On a phone some of it can be further down the page, and then a finger may slide the page too */
  fit() {
    const top = this.el.getBoundingClientRect().top + (window.scrollY || 0), nav = document.querySelector(".tabs"), under = nav && nav.offsetHeight ? nav.offsetHeight + 36 : 14, W = window.innerWidth || 1000, H = window.innerHeight || 700, room = H - Math.max(0, top) - under, h = Math.max(W > H ? 330 : 450, Math.min(1000, room)), w = this.el.clientWidth || W;
    this.el.style.height = h + "px"; const c = this.el.classList; c.toggle("du-over", h > room + 4); c.toggle("du-tall", w <= h * 1.05); c.toggle("du-phone", w <= 480); c.toggle("du-low", w > h * 1.05 && h <= 430); c.toggle("du-short", w <= h * 1.05 && h <= 640);
  }
  resize() { this.fit(); this.st.size(); this.frameNow = true; this.cue(); this.sizeCloth(); }
  /* the biggest square that fits */
  sizeCloth() { const c = this.panel.querySelector(".du-cloth"); if (!c) return; const b = c.parentNode, n = Math.floor(Math.min(b.clientWidth - 8, b.clientHeight - 8, 460)); if (n > 60) c.style.width = c.style.height = n + "px"; }
  lost() { if (!this.alive) return; this.ui.innerHTML = `<div class="du-no"><h2>The dress-up room had a little nap</h2>${btn("du-go", 'data-a="again"', "Wake it up")}</div>`; }
  save() { this.k.save(); }
  speak(t) { try { const r = this.k.speak(t); r && r.catch && r.catch(() => {}); } catch (e) {} }
  cheer() { this.speak(pick(["Wow!", "Beautiful!", "Perfect!", "Woohoo!", "Yay!"])); }
  say(t, secs = 3) { this.bubble.textContent = t; this.bubble.hidden = !t; this.sayAt = t ? secs : 0; }
  tone(...a) { this.k.tone(...a); }
  tap() { this.tone(620 + Math.random() * 160, .07); }
  tada() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .3, i * .1, "triangle", .09)); }
  sparkle() { [1047, 1319, 1568, 2093].forEach((f, i) => this.tone(f, .16, i * .06, "sine", .05)); }
  get p() { return this.person; }
  /* icons are drawn one a frame so that opening a drawer never makes the picture jump */
  want(img, key, make) { if (this.st.icons[key]) img.src = this.st.icons[key]; else this.icons.push({img, key, make}); }
  drawIcons() {
    let q; while ((q = this.icons.shift())) { if (!q.img.isConnected) continue; const url = q.make ? this.st.icon(q.key, q.make, q.rot || [0, 0, 0], 132) : ""; q.img.src = url; if (q.make) this.frameNow = true; return; }
  }
  bareWith(wear, h = "none", hc = "#4d2c1a") { const b = this.bare; b.set({age: 7, t: "kid", c: SKINS[2], h, hc, wear}); b.act("idle"); b.update(.016); b.turn.position.set(0, 0, 0); b.turn.rotation.set(0, 0, 0); return b.turn; }
  iconFor(img, kind, id) {
    if (kind === "paint") { const d = findPaint(id); img.src = faceIcon(id, this.p.c, d[2], d[3]).toDataURL(); return; }
    if (kind === "hair") { if (id === "none") { img.src = faceIcon(null, this.p.c).toDataURL(); return; } const hc = this.p.hc; return this.want(img, "hair:" + id + hc, () => this.bareWith({}, id, hc)); }
    this.want(img, kind + ":" + id, () => this.bareWith({[slotOf(kind, id)]: newPiece(kind, id)}));
  }
  fillIcons(root) { root.querySelectorAll("img[data-ic]").forEach((i) => { const [k, id] = i.dataset.ic.split(":"); this.iconFor(i, k, id); }); root.querySelectorAll("img[data-made]").forEach((i) => { const m = this.S.dressup.made.find((q) => q.mid === i.dataset.made); if (m) this.want(i, "made:" + JSON.stringify(m), () => this.bareWith({[m.k]: m})); }); }

  /* a button that says there is more further down, for as long as there is */
  cue() { const b = this.panel.querySelector(".du-body"), m = this.panel.querySelector(".du-more"); if (b && m) m.hidden = b.scrollHeight - b.clientHeight - b.scrollTop < 14; }
  withCue() { this.panel.insertAdjacentHTML("beforeend", btn("du-more", 'data-a="more" hidden', `More <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M10 3V16M4 10.500L10 16.500L16 10.500" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`)); this.cue(); }

  /* ---------- who is being dressed */
  use(p) { this.person = p; this.S.dressup.cur = p.id; if (!this.fig) this.fig = makePerson(p, {calm: this.calm}); else this.fig.set(p); this.turnY = 0; this.save(); }
  fresh(from) {
    const S = this.S; if (S.people.length >= MAX) { this.say("That's a lot of people! Say goodbye to one first.", 5); return; }
    const p = freshPerson(pick(["girl", "boy"]), 7); p.id = "p" + Date.now().toString(36); p.name = pick(NAMES.filter((n) => !S.people.some((q) => q.name === n)).concat(NAMES.slice(0, 1))); p.c = pick(SKINS.slice(0, 7)); p.hc = pick(HAIR_COLOURS.slice(0, 6)); if (from) Object.assign(p, {t: from.t, c: from.c, e: from.e, m: from.m, ec: from.ec, h: hairLike(from.h), hc: /^#[0-9a-f]{6}$/i.test(from.hc || "") ? from.hc : "#ff7ab8", name: from.name, from: from.id});
    S.people.push(p); this.use(p); this.newOne = true; this.studio("who"); this.fig.act("wave"); this.speak("Hi!");
  }
  people(cur) {
    this.view = "people"; this.el.dataset.view = "people"; this.fig && this.fig.group.removeFromParent(); this.st.scene = this.studioScene; this.say(""); if (cur) { this.use(cur); this.studioScene.add(this.fig.group); this.fig.group.position.set(0, .14, 0); this.fig.group.rotation.y = 0; this.fig.act("idle"); }
    const S = this.S, chars = this.k.chars ? this.k.chars() : S.chars || []; this.bar.innerHTML = "";
    this.panel.innerHTML = `<div class="du-body"><h2>Who are we dressing up?</h2><div class="du-people">${btn("du-card du-new", 'data-a="new"', `<span class="du-plus">+</span><b>Make someone new</b>`)}${S.people.map((p) => btn("du-card", `data-who="${p.id}"`, `<img alt="" data-p="${p.id}"><b>${this.k.esc(p.name)}</b><small>${p.age}</small>`)).join("")}</div>
      ${chars.length ? `<h3>Or dress up one of your characters</h3><div class="du-people">${chars.map((c) => btn("du-card", `data-char="${c.id}"`, `${this.k.charSvg(c, 62)}<b>${this.k.esc(c.name)}</b>`)).join("")}</div>` : ""}</div>`; this.withCue();
    this.panel.querySelectorAll("img[data-p]").forEach((i) => { const p = S.people.find((q) => q.id === i.dataset.p); this.want(i, "who:" + JSON.stringify(p), () => { if (this.thumb) this.thumb.dispose(); const f = this.thumb = makePerson(p, {calm: true, shadow: false}); f.update(.016); return f.turn; }); });
    this.panel.querySelector(".du-body").scrollTop = 0; this.cue(); this.frameNow = true;
  }

  /* ---------- the mirror room */
  makeStudio() {
    const s = this.studioScene = new T.Scene(); this.st.light(s, {size: 3, at: [2.4, 5, 5], look: [0, .8, 0], ground: "#ffe6f2"}); const g = new T.Group();
    put(g, rod(3.4, 3.4, .06, 48), "#ffe3ee", 0, -.06, 0); put(g, rod(1.0, 1.08, .14, 48), "#ffffff", 0, .07, 0); put(g, rod(.86, .86, .02, 48), "#ffc9de", 0, .145, 0); put(g, ring(1.02, .04, 60), "#ffc531", 0, .13, 0).rotation.x = Math.PI / 2;
    const arch = new T.Shape(); arch.moveTo(-1.35, 0); arch.lineTo(-1.35, 1.5); arch.absarc(0, 1.5, 1.35, Math.PI, 0, true); arch.lineTo(1.35, 0); arch.lineTo(-1.35, 0); put(g, flat(arch, .1, .05), "#7b5cff", 0, 0, -1.75); const glass = put(g, new T.ShapeGeometry(arch, 30), mat("#dff4ff", {r: .08, m: .35}), 0, .08, -1.62, .9); glass.castShadow = false;
    for (let i = 0; i < 13; i++) { const a = Math.PI * i / 12; put(g, ball(.075, 12), mat("#fff3c4", {glow: "#ffe08a", gi: .9}), Math.cos(a) * 1.37, 1.5 + Math.sin(a) * 1.37, -1.62); } for (const e of [-1, 1]) for (const y of [.25, .7, 1.12]) put(g, ball(.075, 12), mat("#fff3c4", {glow: "#ffe08a", gi: .9}), e * 1.37, y, -1.62);
    for (const e of [-1, 1]) { const c = put(g, wrap(row(8, (i) => [.62 - .16 * Math.sin(i * Math.PI) , 3.4 - i * 3.4, 1]), {n: 54, wave: 9, amp: .09}), "#ff7ab8", e * 2.35, 0, -1.5); c.receiveShadow = true; put(g, ring(.5, .06, 26), "#ffc531", e * 2.35, 1.7, -1.5).rotation.x = Math.PI / 2; }
    // a rail of clothes and a hat box, just for the look of the room
    const rail = new T.Group(); rail.position.set(-1.85, 0, -.55); rail.rotation.y = .5; for (const x of [-.55, .55]) put(rail, rod(.03, .03, 1.35, 8), "#c9a3ff", x, .68, 0); put(rail, rod(.03, .03, 1.2, 8), "#c9a3ff", 0, 1.33, 0).rotation.z = Math.PI / 2; RAINBOW.slice(0, 6).forEach((c, i) => { put(rail, wrap(row(6, (q) => [.05 + .2 * q, 1.22 - q * .72, q]), {n: 14, zs: .35, wave: 5, amp: .1}), mat(c, {two: 1}), -.4 + i * .16, 0, 0).rotation.y = 1.3; }); g.add(rail);
    const hb = new T.Group(); hb.position.set(1.75, 0, -.5); put(hb, rod(.36, .36, .36, 28), "#17c1b4", 0, .18); put(hb, rod(.39, .39, .1, 28), "#ffffff", 0, .39); put(hb, rod(.27, .27, .28, 28), "#ffc531", 0, .58); put(hb, rod(.3, .3, .08, 28), "#e0457b", 0, .75); g.add(hb);
    bake(g); g.traverse((o) => { if (o.isMesh) o.receiveShadow = true; }); s.add(g);
    this.bitsA = new Bits(s, new T.PlaneGeometry(1, .6), new T.MeshBasicMaterial({side: T.DoubleSide}), 160);
  }
  studio(tab) {
    if (tab !== "who") this.newOne = false; if (this.row) this.clearRun(); this.view = "studio"; this.el.dataset.view = "studio"; this.st.scene = this.studioScene; this.studioScene.add(this.fig.group); this.fig.group.position.set(0, .14, 0); this.fig.act("idle"); this.cam.fov = 34; this.cam.near = .1; this.tab = tab || this.tab || "dress"; this.spin = 0; this.fig.group.rotation.y = this.turnY = 0;
    this.bar.innerHTML = `${btn("du-b", 'data-a="people"', `<i>👥</i><span>People</span>`)}<span class="du-gap"></span>${btn("du-b", 'data-a="pose"', `<i>💃</i><span>Dance</span>`)}${btn("du-b", 'data-a="show"', `<i>🎉</i><span>Show time</span>`)}${btn("du-b du-yes", 'data-a="run"', `<i>🏃</i><span>Run!</span>`)}`;
    this.say(""); this.drawPanel(true);
  }
  drawPanel(top) {
    if (this.view !== "studio") return; const t = this.tab, tabs = [["who", "🙂", "Skin and face"], ...Object.entries(KINDS).map(([k, v]) => [k, v.e, v.n])]; if (t === "draw") return this.drawingPanel(); delete this.el.dataset.draw; if (t === "make") return this.makerPanel(top); const keep = this.panel.querySelector(".du-tabs"), sx = keep ? keep.scrollLeft : 0, sy = this.panel.querySelector(".du-body");
    const y = sy ? sy.scrollTop : 0; this.panel.innerHTML = `<div class="du-tabs" role="tablist">${tabs.map(([k, e, n]) => btn("", `role="tab" data-tab="${k}" aria-selected="${k === t}" aria-label="${n}"`, `<i>${e}</i><small>${n}</small>`)).join("")}</div><div class="du-body">${t === "who" ? this.whoHtml() : this.drawerHtml(t)}</div>`; this.withCue();
    const nt = this.panel.querySelector(".du-tabs"), on = nt.querySelector('[aria-selected="true"]'); nt.scrollLeft = sx; if (top && on && on.scrollIntoView) nt.scrollLeft = Math.max(0, on.offsetLeft - nt.clientWidth / 2 + 40); if (!top) this.panel.querySelector(".du-body").scrollTop = y;
    this.fillIcons(this.panel); this.panel.querySelectorAll("canvas[data-pat]").forEach((c) => { const q = this.piece(); paintCloth(c.getContext("2d"), {c: q.c, c2: q.c2, p: c.dataset.pat}, 96); }); this.cue(); this.frameNow = true;
  }
  dots(list, on, what) { return `<div class="du-dots">${list.map((c) => { const [h, n] = Array.isArray(c) ? c : [c, "colour"]; return btn("du-dot", `data-${what}="${h}" style="--c:${h}" aria-label="${n}" aria-pressed="${h === on}"`, ""); }).join("")}</div>`; }
  whoHtml() {
    const p = this.p; return `${this.newOne ? `<h2 class="du-ask">Who are you making?</h2>` : ""}<div class="du-two">${btn("du-big", `data-g="girl" aria-pressed="${p.g === "girl"}"`, "👧 Girl")}${btn("du-big", `data-g="boy" aria-pressed="${p.g === "boy"}"`, "👦 Boy")}</div><h3>Skin colour</h3>${this.dots(SKINS.includes(p.c) ? SKINS : [p.c, ...SKINS], p.c, "skin")}
      <label class="du-age" for="duAge"><span>How old?</span><b id="duAgeN">${p.age}</b><em id="duAgeW">${ageWord(p.age)}</em></label><input type="range" id="duAge" min="${AGE_MIN}" max="${AGE_MAX}" value="${p.age}">
      <h3>Hair colour</h3>${this.dots(HAIR_COLOURS.includes(p.hc) ? HAIR_COLOURS : [p.hc, ...HAIR_COLOURS], p.hc, "hc")}
      <h3>Face</h3><div class="du-two">${["round", "happy", "sparkle", "sleepy", "wink"].map((e) => btn("du-chip", `data-eye="${e}" aria-pressed="${p.e === e}"`, {round: "Round eyes", happy: "Happy eyes", sparkle: "Big eyes", sleepy: "Sleepy eyes", wink: "Winking"}[e])).join("")}${["smile", "grin", "oh", "tongue"].map((m) => btn("du-chip", `data-mouth="${m}" aria-pressed="${p.m === m}"`, {smile: "Smile", grin: "Big grin", oh: "Ooh!", tongue: "Cheeky"}[m])).join("")}</div>
      <label class="du-name" for="duName"><span>Name</span><input id="duName" maxlength="14" autocomplete="off" value="${this.k.esc(p.name)}"></label>
      <div class="du-two">${btn("du-chip", 'data-a="dice"', "🎲 Surprise me")}${btn("du-chip", 'data-a="bye"', `👋 Say goodbye to ${this.k.esc(p.name)}`)}</div>${this.newOne ? `<div class="du-foot">${btn("du-chip du-strong", 'data-a="clothes"', "Now the clothes ›")}</div>` : ""}`;
  }
  madeOf(kind) { return this.S.dressup.made.filter((m) => m.k === kind); }
  wearing(m) { const q = this.p.wear[m.k]; return !!q && q.mid === m.mid; }
  /* a change to something they made is a change to the one in the drawer too */
  keep(q) { if (!q || !q.mid) return; const L = this.S.dressup.made, i = L.findIndex((m) => m.mid === q.mid); if (i >= 0) L[i] = copy(q); }
  slot(kind = this.tab === "make" ? this.makeKind : this.tab) { if (kind !== "extra") return kind === "costume" ? "dress" : kind; const w = this.p.wear; return this.exSlot && w[this.exSlot] ? this.exSlot : ["hand", "eyes", "back", "neck"].find((s) => w[s]) || "neck"; }
  piece(kind = this.drawKind && this.tab === "draw" ? this.drawKind : this.tab === "make" ? this.makeKind : this.tab) { const q = this.p.wear[this.slot(kind)]; return q && (kind === "paint" || q.k === kind) ? q : null; }
  worn(kind, id) { const w = this.p.wear; if (kind === "hair") return this.p.h === id; if (kind === "paint") return !!w.paint && w.paint.id === id; const q = w[slotOf(kind, id)]; return !!q && q.k === kind && q.id === id; }
  /* "Make my own" comes first, then everything made before, then the wardrobe */
  itemsHtml(kind) { return (CUTS[kind] ? btn("du-item du-mk", `data-make="${kind}"`, `<span>${sketch({k: kind, c: "#ff7ab8", c2: "#ffffff", cut: {...CUTS[kind].cut, puff: 2, sleeve: 1}})}</span><b>Make my own</b>`) + this.madeOf(kind).map((m) => btn("du-item", `data-mine="${m.mid}" aria-pressed="${this.wearing(m)}" aria-label="One you made"`, `<img alt="" data-made="${m.mid}">`)).join("") : "") + idsOf(kind).map((id) => btn("du-item", `data-put="${kind}:${id}" aria-pressed="${this.worn(kind, id)}" aria-label="${nameOf(kind, id)}"`, `<img alt="" data-ic="${kind}:${id}">`)).join(""); }
  drawerHtml(kind) {
    const q = this.piece(kind), cloth = q && !["paint", "extra"].includes(kind);
    return `<h2>${KINDS[kind].n}</h2><div class="du-items">${this.itemsHtml(kind)}</div>${kind === "hair" ? `<h3>Colour</h3>${this.dots(HAIR_COLOURS, this.p.hc, "hc")}` : !q ? `<p class="du-tip">Tap one to try it on. You can change its colours after.</p>` : `<div class="du-two">${btn("du-chip du-strong", 'data-a="off"', "Take it off")}${cloth ? btn("du-chip du-strong", 'data-a="draw"', "✏️ Draw on it") : ""}${q.id === "own" ? btn("du-chip du-strong", 'data-a="cut"', "✂️ Change the shape") + btn("du-chip", 'data-a="bin"', "Throw it away") : ""}</div>
      <h3>Colour</h3>${this.dots(DYES, q.c, "c")}<h3>${kind === "paint" ? "Other colour" : "Trim and pattern"}</h3>${this.dots(DYES, q.c2, "c2")}${cloth ? `<h3>Pattern</h3><div class="du-pats">${PATTERNS.map(([id, n]) => btn("du-pat", `data-p="${id}" aria-label="${n}" aria-pressed="${q.p === id}"`, `<canvas width="96" height="96" data-pat="${id}"></canvas>`)).join("")}</div>` : ""}`}`;
  }
  /* ---------- making clothes from scratch */
  make(kind) {
    const L = this.S.dressup.made; if (L.length >= MAX_MADE) { this.say("Your drawer is full! Throw one away first.", 5); return; } const run = this.view === "run", c = pick(DYES.slice(0, 13))[0], q = {...newPiece(kind, "own"), c, c2: c === "#ffffff" ? "#ff7ab8" : "#ffffff", mid: "m" + Date.now().toString(36) + Math.floor(Math.random() * 99)};
    L.push(copy(q)); this.wearOwn(q); this.makeKind = kind; this.part = CUTS[kind].parts[0][0]; if (run) this.studio("make"); else { this.tab = "make"; this.changed(true); this.drawPanel(true); } this.fig.act("twirl"); this.sparkle();
  }
  wearOwn(q) { const w = this.p.wear; w[q.k] = q; if (q.k !== "dress") delete w.dress; this.changed(true); }
  makerPanel(top) {
    const q = this.piece(this.makeKind); if (!q || q.id !== "own") { this.tab = this.makeKind; return this.drawPanel(top); }
    const C = CUTS[q.k], cut = cutOf(q), tabs = [...C.parts.map(([k, n, e]) => [k, e, n]), ["col", "🎨", "Colours"], ["pat", "⭐", "Pattern"], ["draw", "✏️", "Draw"]], on = this.part, was = this.panel.querySelector(".du-tabs"), sx = was ? was.scrollLeft : 0, body = this.panel.querySelector(".du-body"), sy = body ? body.scrollTop : 0, part = C.parts.find((x) => x[0] === on); let h = "";
    if (part) { const many = part[0] === "x", list = many ? part[3] : part[3].map((_, i) => i); h = `<div class="du-cuts">${list.map((v) => { const is = many ? cut.x.includes(v) : cut[part[0]] === v, n = {...cut, [part[0]]: many ? (is ? cut.x : [...cut.x, v]) : v}; return btn("du-cut", `data-cut="${v}" aria-pressed="${is}"`, `${sketch({...q, cut: n})}<b>${partName(part, v)}</b>`); }).join("")}</div>`; }
    if (on === "col") h = `<h3>Main colour</h3>${this.dots(DYES, q.c, "c")}<h3>Second colour</h3>${this.dots(DYES, q.c2, "c2")}`; if (on === "pat") h = `<div class="du-pats">${PATTERNS.map(([id, n]) => btn("du-pat", `data-p="${id}" aria-label="${n}" aria-pressed="${q.p === id}"`, `<canvas width="96" height="96" data-pat="${id}"></canvas>`)).join("")}</div>`;
    this.panel.innerHTML = `<div class="du-mktop"><h2>My ${q.k === "bottom" ? ["skirt", "pants"][cut.type] : C.n}</h2>${btn("du-chip", 'data-a="mix" aria-label="Surprise me"', "🎲<span> Surprise me</span>")}${btn("du-chip du-strong", 'data-a="made"', "✓ Finished")}</div><div class="du-tabs" role="tablist">${tabs.map(([k, e, n]) => btn("", `role="tab" data-part="${k}" aria-selected="${k === on}" aria-label="${n}"`, `<i>${e}</i><small>${n}</small>`)).join("")}</div><div class="du-body">${h}</div>`; this.withCue();
    const nt = this.panel.querySelector(".du-tabs"), sel = nt.querySelector('[aria-selected="true"]'); nt.scrollLeft = top && sel ? Math.max(0, sel.offsetLeft - nt.clientWidth / 2 + 40) : sx; if (!top) this.panel.querySelector(".du-body").scrollTop = sy;
    this.panel.querySelectorAll("canvas[data-pat]").forEach((c) => paintCloth(c.getContext("2d"), {c: q.c, c2: q.c2, p: c.dataset.pat}, 96)); this.cue(); this.frameNow = true;
  }
  recut(v) { const q = this.piece(), C = CUTS[q.k], cut = cutOf(q); if (this.part === "x") cut.x = cut.x.includes(v) ? cut.x.filter((x) => x !== v) : [...cut.x, v]; else cut[this.part] = +v; q.cut = cut; this.keep(q); this.tone(500 + Math.random() * 300, .08, 0, "triangle", .08); this.changed(true); this.fig.face.happy(1); this.drawPanel(); }
  mix() { const q = this.piece(), cut = {}; for (const [k, , , l] of CUTS[q.k].parts) cut[k] = k === "x" ? some(l, Math.floor(Math.random() * 3)) : k === "type" ? cutOf(q).type : Math.floor(Math.random() * l.length); q.cut = cut; q.c = pick(DYES)[0]; q.c2 = pick(DYES.filter((d) => d[0] !== q.c))[0]; q.p = pick(PATTERNS)[0]; this.keep(q); this.fig.act("twirl"); this.sparkle(); this.changed(true); this.drawPanel(); }

  /* ---------- drawing on the cloth */
  /* Done, Undo and Clear stay put on top; the cloth takes all the room that is left, so nothing needs scrolling to draw */
  drawingPanel() {
    if (!this.piece()) { this.tab = this.drawKind || "dress"; this.drawKind = this.drawBack = null; return this.drawPanel(true); }
    this.el.dataset.draw = "1"; const b = this.brush = this.brush || {c: BRUSHES[2], w: 14, stamp: ""}; const cl = this.piece().c; if (b.c === cl) b.c = cl === "#ffffff" ? "#e8392f" : "#ffffff"; // never start with ink that would not show
    this.panel.innerHTML = `<div class="du-drawtop">${btn("du-chip du-strong", 'data-a="drawn"', "✓ Done")}<span class="du-gap"></span>${btn("du-chip", 'data-a="undo"', "↩️ Undo")}${btn("du-chip du-clear", 'data-a="wipe" aria-label="Clear the drawing"', "🧽 Clear")}</div><div class="du-body du-drawing"><div class="du-cw"><canvas class="du-cloth" width="384" height="384" aria-label="Cloth to draw on"></canvas></div>
      <div class="du-tools">${this.dots(BRUSHES, b.c, "ink")}<div class="du-brs">${[[7, "Thin"], [14, "Middle"], [28, "Thick"]].map(([w, n]) => btn("du-chip", `data-w="${w}" aria-label="${n} pen"`, `<i class="du-nib" style="width:${6 + w * .6}px;height:${6 + w * .6}px"></i>`)).join("")}${STAMPS.map(([k, n]) => btn("du-chip", `data-stamp="${k}" aria-label="${n} stamp"`, {star: "⭐", heart: "❤️", flower: "🌸", smile: "🙂", bolt: "⚡", dot: "⚪"}[k])).join("")}</div></div></div>`;
    this.sizeCloth(); this.wireDraw(); this.markBrush(); this.frameNow = true;
  }
  markBrush() { const b = this.brush, set = (k, on) => this.panel.querySelectorAll(`[data-${k}]`).forEach((x) => x.setAttribute("aria-pressed", on(x.dataset[k]))); set("ink", (v) => v === b.c); set("w", (v) => !b.stamp && +v === b.w); set("stamp", (v) => v === b.stamp); }
  markDraw(q) { const n = (q.art || []).length, u = this.panel.querySelector('[data-a="undo"]'), c = this.panel.querySelector('[data-a="wipe"]'); if (u) u.disabled = !n && !(this.wiped && this.wiped.q === q); if (c) c.disabled = !n; }
  wireDraw() {
    const c = this.panel.querySelector(".du-cloth"), x = c.getContext("2d"), q = this.piece(); if (!q) return; const show = this.showCloth = () => { paintCloth(x, q, 384); this.markDraw(q); }, pt = (e) => { const r = c.getBoundingClientRect(); return [Math.round(clamp((e.clientX - r.left) / r.width, 0, 1) * 256), Math.round(clamp((e.clientY - r.top) / r.height, 0, 1) * 256)]; }; show(); let op = null, last = 0;
    const live = (force) => { const n = performance.now(); if (force || n - last > 90) { last = n; this.fig.repaint(this.slot(this.drawKind), q); } };
    c.onpointerdown = (e) => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (_) {} q.art = q.art || []; if (q.art.length >= 70) q.art.shift(); const [a, b] = pt(e), B = this.brush; if (B.stamp) { q.art.push(["s", B.stamp, B.c, 26, a, b]); this.tone(700 + Math.random() * 500, .08); show(); live(true); this.keep(q); this.save(); } else { op = ["l", B.c, B.w, [a, b]]; q.art.push(op); show(); live(); } };
    c.onpointermove = (e) => { if (!op) return; const [a, b] = pt(e), l = op[3], dx = a - l[l.length - 2], dy = b - l[l.length - 1]; if (dx * dx + dy * dy < 20) return; l.push(a, b); if (l.length > 160) { op = ["l", op[1], op[2], [a, b], 1]; q.art.push(op); if (q.art.length > 70) q.art.shift(); } drawArt(x, [["l", op[1], op[2], l.slice(-4)]], 384); live(); if (Math.random() < .12) this.tone(500 + b * 2, .05, 0, "sine", .03); };
    c.onpointerup = c.onpointercancel = () => { if (op) { op = null; live(true); this.keep(q); this.save(); this.markDraw(q); } };
  }

  /* ---------- changing things */
  put(kind, id, over) {
    const p = this.p, w = p.wear; if (kind === "hair") { p.h = id; } else if (kind === "paint") { const d = findPaint(id); w.paint = {k: "paint", id, c: d[2], c2: d[3]}; }
    else { const s = slotOf(kind, id), old = w[s], n = newPiece(kind, id); w[s] = n; if (old && old.k === kind && old.id === id) Object.assign(n, old); if (over) Object.assign(n, over); if (kind === "extra") this.exSlot = s; if (s === "top" || s === "bottom") delete w.dress; if (kind === "costume") delete w.hat; }
    this.changed();
  }
  changed(quiet) { this.fig.set(this.p); this.save(); if (!quiet) this.drawPanel(); }
  takeOff() { const s = this.slot(); delete this.p.wear[s]; this.changed(); }
  dress(kind) { return kind === "dress" ? pick(["dress", "costume"]) : kind; }
  surprise() { const p = this.p, w = p.wear = {}; p.c = pick(SKINS); p.hc = pick(HAIR_COLOURS); p.h = pick(idsOf("hair").slice(0, 11)); p.hk = 1; p.age = pick([4, 6, 7, 8, 10, 13, 16, 24, 38, 55, 70, 85]); const r = Math.random(); const add = (k) => { const id = pick(idsOf(k)), n = newPiece(k, id); if (Math.random() < .5) { n.c = pick(DYES)[0]; n.p = pick(PATTERNS)[0]; } w[slotOf(k, id)] = n; }; if (r < .35) add("dress"); else if (r < .6) add("costume"); else { add("top"); add("bottom"); } add("shoes"); if (Math.random() < .4) add("hat"); if (Math.random() < .5) add("extra"); if (Math.random() < .35) { const d = pick(PAINTS); w.paint = {k: "paint", id: d[0], c: d[2], c2: d[3]}; } this.fig.act("twirl"); this.sparkle(); this.changed(); }

  /* ---------- buttons */
  click(e) {
    const b = e.target.closest && e.target.closest("button"); if (!b || !this.el.contains(b) || !this.alive) return; const d = b.dataset, p = this.p;
    if (d.a) return this.action(d.a, b); if (d.who) { this.tap(); const q = this.S.people.find((x) => x.id === d.who); this.use(q); this.studio("dress"); this.fig.act("wave"); this.speak("Hi!"); return; }
    if (d.char) { this.tap(); return this.fresh((this.k.chars ? this.k.chars() : this.S.chars).find((c) => c.id === d.char)); }
    if (d.tab) { this.tap(); this.tab = d.tab; this.newOne = false; if (KINDS[d.tab]) this.speak(KINDS[d.tab].say); return this.drawPanel(true); }
    if (d.put) { const [k, id] = d.put.split(":"); this.tap(); if (this.view === "run") { this.showT = 4.5; this.put(k, id); this.fig.act("twirl"); this.tray(k); return; } this.put(k, id); if (!["hair", "paint", "hat"].includes(k)) this.fig.act("twirl"); else this.fig.face.happy(1); return; }
    if (d.make) { this.tap(); return this.make(d.make); } if (d.cut !== undefined) return this.recut(d.cut);
    if (d.part) { this.tap(); if (d.part === "draw") { this.drawKind = this.makeKind; this.drawBack = "make"; this.tab = "draw"; } else { this.tab = "make"; this.drawKind = null; this.part = d.part; } return this.drawPanel(true); }
    if (d.mine) { const m = this.S.dressup.made.find((q) => q.mid === d.mine); if (!m) return; this.tap(); this.wearOwn(copy(m)); this.fig.act("twirl"); if (this.view === "run") { this.showT = 4.5; return this.tray(m.k); } return this.drawPanel(); }
    if (d.g) { this.tap(); const other = START_HAIR[p.g]; p.g = d.g; if (p.h === other && p.t === "kid") p.h = START_HAIR[d.g]; this.fig.act("wave"); return this.changed(); }
    if (d.skin) { this.tap(); p.c = d.skin; return this.changed(); } if (d.eye) { this.tap(); p.e = d.eye; return this.changed(); } if (d.mouth) { this.tap(); p.m = d.mouth; return this.changed(); }
    if (d.hc) { this.tap(); p.hc = d.hc; p.hk = p.age > 50 ? 1 : 0; this.changed(this.view === "run"); if (this.view === "run") { this.showT = 4.5; this.tray("hair"); } return; }
    const kind = this.view === "run" ? this.trayKind : this.tab, q = this.view === "run" ? this.trayPiece() : this.piece(); if (d.c && q) { this.tap(); q.c = d.c; if (q.c2 === q.c) q.c2 = q.c === "#ffffff" ? "#ff7ab8" : "#ffffff"; this.keep(q); this.changed(this.view === "run"); if (this.view === "run") { this.showT = 4.5; this.tray(kind); } return; }
    if (d.c2 && q) { this.tap(); q.c2 = d.c2; this.keep(q); return this.changed(); } if (d.p && q) { this.tap(); q.p = d.p; this.keep(q); return this.changed(); }
    if (d.ink) { this.tap(); this.brush.c = d.ink; return this.markBrush(); } if (d.w) { this.tap(); this.brush.w = +d.w; this.brush.stamp = ""; return this.markBrush(); } if (d.stamp) { this.tap(); this.brush.stamp = d.stamp; return this.markBrush(); }
    if (d.lane) return this.choose(+d.lane); if (d.want) { this.tap(); return this.wantPortal(d.want); }
  }
  action(a, b) {
    const p = this.p; if (a !== "bye") this.tap();
    if (a === "again") { const {box, k} = this; close(); return start(box, k); } if (a === "new") return this.fresh(); if (a === "clothes") { this.newOne = false; this.tab = "dress"; this.speak(KINDS.dress.say); return this.drawPanel(true); } if (a === "people") return this.people(p); if (a === "run") return this.run(); if (a === "mirror") return this.studio(KINDS[this.trayKind] ? this.trayKind : "dress");
    if (a === "pose") { const on = this.fig.base === "dance"; this.fig.act(on ? "idle" : "dance"); if (!on) { this.tuneN = 0; this.tuneT = 0; this.speak("Dance"); } return; } if (a === "show") return this.showTime(); if (a === "off") return this.takeOff(); if (a === "dice") return this.surprise();
    if (a === "draw") { this.drawKind = this.tab; this.drawBack = null; this.tab = "draw"; return this.drawPanel(true); } if (a === "drawn") { this.tab = this.drawBack || this.drawKind; this.drawKind = this.drawBack = null; this.fig.act("twirl"); this.cheer(); return this.drawPanel(true); }
    if (a === "mix") return this.mix(); if (a === "made") { const k = this.makeKind; this.drawKind = this.drawBack = null; this.tab = k; this.fig.act("twirl"); this.party(this.bitsA, 0, .6, .2, 40); this.tada(); this.cheer(); return this.drawPanel(true); }
    if (a === "cut") { this.makeKind = this.tab; this.part = CUTS[this.tab].parts[0][0]; this.tab = "make"; return this.drawPanel(true); }
    if (a === "bin") { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Tap again to throw it away"; return; } const q = this.piece(); this.S.dressup.made = this.S.dressup.made.filter((m) => m.mid !== q.mid); return this.takeOff(); }
    if (a === "more") { const y = this.panel.querySelector(".du-body"); if (y.scrollBy) y.scrollBy({top: y.clientHeight * .75, behavior: this.calm ? "auto" : "smooth"}); else y.scrollTop += y.clientHeight * .75; return this.cue(); }
    /* Clear can be undone too. A long line is kept in pieces (the 1 at the end says "goes on from the last"), and comes off in one go */
    if (a === "undo" || a === "wipe") {
      const q = this.piece(); if (!q) return; q.art = q.art || []; if (a === "wipe") { if (q.art.length) { this.wiped = {q, art: q.art}; q.art = []; } } else if (q.art.length) { let o; do o = q.art.pop(); while (o[4] && q.art.length); } else if (this.wiped && this.wiped.q === q) { q.art = this.wiped.art; this.wiped = null; }
      this.keep(q); this.fig.repaint(this.slot(this.drawKind), q); this.save(); this.frameNow = true; return this.showCloth && this.showCloth();
    }
    if (a === "bye") { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Tap again to say goodbye"; return; } const S = this.S; S.people = S.people.filter((q) => q.id !== p.id); this.save(); return S.people.length ? this.people(S.people[0]) : this.fresh(); }
    if (a === "next") { this.showT = 0; return this.choices(); } if (a === "all") return this.allPortals(); if (a === "back") return this.choices();
  }
  input(e) {
    const p = this.p; if (e.target.id === "duAge") { p.age = +e.target.value; this.el.querySelector("#duAgeN").textContent = p.age; this.el.querySelector("#duAgeW").textContent = ageWord(p.age); this.ageWait = true; this.every("age", 60, () => this.tone(300 + p.age * 7, .05, 0, "sine", .05)); }
    if (e.target.id === "duName") { p.name = e.target.value.trim().slice(0, 14) || p.name; this.save(); }
  }
  every(k, ms, fn) { const t = this.times = this.times || {}, n = performance.now(); if (n - (t[k] || 0) > ms) { t[k] = n; fn(); } }
  showTime() { this.showSeq = ["wave", "twirl", "pose", "cheer", "bounce"]; this.fig.act("idle"); this.showGap = 0; this.spin = 0; this.speak("Ta-da!"); }

  /* ---------- fingers */
  xy(e) { const r = this.st.canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  down(e) { if (!this.alive || this.view === "people") return; try { this.st.canvas.setPointerCapture(e.pointerId); } catch (_) {} const [x, y] = this.xy(e); this.drag = {id: e.pointerId, x, y, x0: x, y0: y, moved: 0, at: this.tx}; this.spin = 0; }
  move(e) {
    const g = this.drag; if (!g || g.id !== e.pointerId) return; const [x, y] = this.xy(e), dx = x - g.x; g.moved = Math.max(g.moved, Math.hypot(x - g.x0, y - g.y0)); g.x = x; g.y = y;
    if (this.view === "studio") { this.turnY += dx * .011; this.spin = dx * .5; } if (this.view === "run" && g.moved > 8) { this.tx = clamp(g.at + (x - g.x0) / this.st.W * PATH * 1.7 * (this.front > .5 ? -1 : 1), -PATH / 2 + .5, PATH / 2 - .5); if (this.row && this.row.d - this.d < 13 && this.front < .5) this.lane = this.near(this.tx); }
  }
  up(e) {
    const g = this.drag; this.drag = null; if (!g || g.moved > 10) return; const [x, y] = this.xy(e);
    const h = this.st.hit(x, y, [this.fig.group]); if (h) { let o = h.object, s = null; while (o && !s) { s = o.userData.slot; o = o.parent; } if (this.view === "studio" && !["make", "draw"].includes(this.tab) && s && this.p.wear[s]) { const q = this.p.wear[s]; this.tab = q.k; if (q.k === "extra") this.exSlot = s; this.tap(); this.drawPanel(true); } this.fig.face.happy(1.4); if (!s) { [880, 1100, 940, 1180].forEach((f, i) => this.tone(f, .08, i * .075, "triangle", .06)); this.fig.act(this.view === "run" ? "jump" : pick(["wave", "jump", "twirl"])); } return; }
    if (this.view !== "run") { if (this.spin === 0) this.fig.face.look.set(clamp((x / this.st.W - .5) * 2, -1, 1), clamp((.5 - y / this.st.H) * 2, -1, 1)); return; }
    if (this.row) { const G = this.row.gates.map((q) => q.g), t = this.st.hit(x, y, G); if (t) { let o = t.object; while (o && !G.includes(o)) o = o.parent; return this.choose(G.indexOf(o)); } }
    const w = this.st.hit(x, y, [this.world.root]); if (w && w.distance < 60) { this.puff(w.point.x, w.point.y + .1, w.point.z, 9, .05, 1.6); this.tone(pick([523, 587, 659, 784, 880]), .18, 0, "sine", .07); }
  }
  key(e) { if (this.view !== "run" || /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || "")) return; const s = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0; if (s) { e.preventDefault(); this.lane = clamp((this.lane ?? 1) + s, 0, 2); this.tx = LANES[this.lane]; } else if (e.key === " " || e.key === "ArrowUp") { if (document.activeElement && document.activeElement.tagName === "BUTTON") return; e.preventDefault(); this.fig.act("jump"); } }
  near(x) { let b = 0; LANES.forEach((l, i) => { if (Math.abs(l - x) < Math.abs(LANES[b] - x)) b = i; }); return b; }

  /* ---------- the run */
  makeRun() {
    const s = this.runScene = new T.Scene(); this.sun = this.st.light(s, {size: 8.5, at: [4, 9, 5], look: [0, 0, -2]}); this.world = new World(s, this.calm); this.track = new T.Group(); s.add(this.track);
    this.bitsB = new Bits(s, new T.PlaneGeometry(1, .6), new T.MeshBasicMaterial({side: T.DoubleSide}), 200); this.dotsB = new Bits(s, ball(1, 8), new T.MeshStandardMaterial({roughness: .3}), 120); this.front = 0; this.d = 0; this.x = 0; this.tx = 0; this.things = [];
  }
  run() {
    this.view = "run"; this.el.dataset.view = "run"; this.say(""); if (!this.world.place) this.goPlace(this.S.dressup.place || "meadow"); else this.sky(); this.st.scene = this.runScene; this.runScene.add(this.fig.group); this.fig.group.rotation.y = Math.PI; this.fig.act("run"); this.cam.fov = 50; this.cam.near = .2; this.front = 0; this.showT = 0; this.trayKind = null; this.speed = 0; this.tx = this.x = 0; this.camAt = null;
    this.bar.innerHTML = `${btn("du-b", 'data-a="mirror"', `<i>🪞</i><span>Mirror</span>`)}<span class="du-gap"></span>${btn("du-b", 'data-a="all"', `<i>🚪</i><span>Pick a portal</span>`)}`; this.clearRun(); this.spawn(); this.choices(); this.speak("Let's go!");
  }
  goPlace(id) { const p = this.world.go(id); this.S.dressup.place = p.id; this.save(); const c = new T.Color(p.sun || "#fff3e2"); this.sun.d.color.copy(c); this.sun.d.intensity = p.stars ? 1.5 : 2.1; this.sun.h.intensity = p.stars ? .95 : .75; this.sky(); this.world.lay(this.d); }
  sky() { const p = this.world.place; this.el.style.setProperty("--sky1", p.sky[0]); this.el.style.setProperty("--sky2", p.sky[1]); }
  clearRun() { this.track.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const r of [this.row, this.old]) if (r) for (const g of r.gates) g.end(); this.track.clear(); this.row = this.old = null; this.things = []; }
  /* what the next three portals hold. Everything comes round soon, and a place to go is offered often. */
  deal(must) {
    this.bag = this.bag && this.bag.length > 3 ? this.bag : [...(this.bag || []), ...some(Object.keys(KINDS), 9)]; let ks = []; while (ks.length < 3) { const k = this.bag.shift(); if (!k) { this.bag = some(Object.keys(KINDS), 9); continue; } if (!ks.includes(k)) ks.push(k); }
    this.rows = (this.rows || 0) + 1; if (this.rows === 1) ks = ["dress", "costume", "top"]; else if (this.rows % 2 === 0) ks[Math.floor(Math.random() * 3)] = "place:" + pick(PLACES.filter((q) => q.id !== this.world.place.id)).id;
    if (must) { ks = ks.filter((k) => k !== must).slice(0, 2); ks.splice(1, 0, must); } return ks.map((k) => { const mine = this.S.dressup.made.filter((m) => m.k === k && !this.wearing(m)); return k.startsWith("place:") ? {kind: "place", id: k.slice(6)} : mine.length && Math.random() < .4 ? {kind: k, id: "own", made: copy(pick(mine))} : {kind: k, id: pick(idsOf(k).filter((i) => i !== "none" && !this.worn(k, i)))}; });
  }
  spawn(must, ahead = 27) {
    const list = this.deal(must), row = {d: this.d + ahead, gates: []}; if (this.old) { for (const g of this.old.gates) g.end(); } this.old = this.row; this.row = row; this.lane = must ? 1 : null; if (must) this.tx = 0; this.asked = false;
    list.forEach((it, i) => { const g = this.gate(it); g.g.position.set(LANES[i], 0, -row.d); if (i !== 1) g.g.rotation.y = i ? -.2 : .2; this.track.add(g.g); row.gates.push(g); });
    if (ahead > 20) { const kinds = some(["pop", "bounce", "puddle", "blocks", "confetti"], 2); this.thing(kinds[0], this.d + 12.5); this.thing(kinds[1], this.d + 18.5); }
  }
  gate(it) {
    const g = new T.Group(), own = [], pl = it.kind === "place" ? findPlace(it.id) : null, K = pl ? {n: pl.n, say: pl.say, c: pl.sky[0], e: pl.e} : KINDS[it.kind], col = pl && pl.stars ? "#6a4fb0" : K.c; const pts = [[-.78, 0], [-.78, 1.0], ...row(10, (i) => { const a = Math.PI * (1 - i); return [Math.cos(a) * .78, 1.45 + Math.sin(a) * .78]; }), [.78, 1.0], [.78, 0]].map(([x, y]) => new T.Vector3(x, y, 0));
    const frame = new T.Group(); put(frame, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .11, 10), mat(col, {r: .4})); for (const e of [-1, 1]) put(frame, rod(.2, .24, .16, 18), "#ffffff", e * .78, .08); for (let i = 0; i < 9; i++) { const a = Math.PI * (i / 8); put(frame, ball(.065, 10), i % 2 ? "#ffffff" : "#ffc531", Math.cos(a) * .78, 1.45 + Math.sin(a) * .78, .1); } put(frame, soft(1.72, .44, .1, .16), "#ffffff", 0, 2.58, 0); put(frame, soft(1.8, .52, .06, .18), mat(col, {r: .4}), 0, 2.58, -.04); bake(frame); frame.traverse((o) => { o.castShadow = o.isMesh; }); g.add(frame);
    const arch = new T.Shape(); arch.moveTo(-.76, 0); arch.lineTo(-.76, 1.45); arch.absarc(0, 1.45, .76, Math.PI, 0, true); arch.lineTo(.76, 0); const sw = document.createElement("canvas"); sw.width = sw.height = 256; const x = sw.getContext("2d");
    if (pl) { const q = x.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, pl.sky[0]); q.addColorStop(.62, pl.sky[1]); q.addColorStop(.63, pl.ground); q.addColorStop(1, pl.ground); x.fillStyle = q; x.fillRect(0, 0, 256, 256); x.font = "92px sans-serif"; x.textAlign = "center"; x.fillText(pl.e, 128, 178); }
    else { x.fillStyle = blend(col, "#ffffff", .72); x.fillRect(0, 0, 256, 256); x.translate(128, 128); for (let i = 0; i < 9; i++) { x.rotate(Math.PI * 2 / 9); x.fillStyle = i % 2 ? blend(col, "#ffffff", .5) : "#ffffff"; x.globalAlpha = .75; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(90, 20, 190, 130); x.lineTo(130, 190); x.quadraticCurveTo(50, 80, 0, 0); x.fill(); } }
    const tex = new T.CanvasTexture(sw); tex.colorSpace = T.SRGBColorSpace; tex.center.set(.5, .5); const geo = new T.ShapeGeometry(arch, 18), uv = geo.attributes.uv, ps = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / (pl ? 1.6 : 2.6) + .5, (ps.getY(i) - 1.12) / (pl ? 2.3 : 2.6) + .5); const sm = new T.MeshBasicMaterial({map: tex, transparent: true, opacity: .93, side: T.DoubleSide}); own.push(tex, sm); const swirl = new T.Mesh(geo, sm); swirl.position.z = -.06; g.add(swirl);
    const sc = document.createElement("canvas"); sc.width = 512; sc.height = 128; const y = sc.getContext("2d"); y.fillStyle = "#1d2340"; y.textAlign = "center"; y.textBaseline = "middle"; let px = 74; do { y.font = `600 ${px}px Fredoka, Nunito, sans-serif`; px -= 4; } while (y.measureText && y.measureText(K.n).width > 480 && px > 30); y.fillText(K.n, 256, 68); const st = new T.CanvasTexture(sc); st.colorSpace = T.SRGBColorSpace; st.anisotropy = 4; const tm = new T.MeshBasicMaterial({map: st, transparent: true}); own.push(st, tm); const txt = new T.Mesh(new T.PlaneGeometry(1.6, .4), tm); txt.position.set(0, 2.58, .09); g.add(txt);
    let fig = null, item = null; if (it.kind === "paint") { const d = findPaint(it.id), ft = new T.CanvasTexture(faceIcon(it.id, this.p.c, d[2], d[3], 256)); ft.colorSpace = T.SRGBColorSpace; const fm = new T.MeshBasicMaterial({map: ft, transparent: true}); own.push(ft, fm); item = new T.Mesh(new T.PlaneGeometry(1.1, 1.1), fm); item.position.set(0, 1.25, .12); g.add(item); }
    else if (!pl) { fig = makePerson({age: 7, t: "kid", c: SKINS[2], h: it.kind === "hair" ? it.id : "none", hc: this.p.hc, wear: it.kind === "hair" ? {} : {[slotOf(it.kind, it.id)]: it.made || newPiece(it.kind, it.id)}}, {bare: true, shadow: false, calm: true}); fig.update(.016); const b = new T.Box3().setFromObject(fig.turn), c = b.getCenter(new T.Vector3()), z = b.getSize(new T.Vector3()), k = Math.min(1.2 / Math.max(.01, z.x), 1.45 / Math.max(.01, z.y), 2.6); item = new T.Group(); fig.group.position.copy(c).multiplyScalar(-1); const holder = new T.Group(); holder.add(fig.group); holder.scale.setScalar(k); item.add(holder); item.position.set(0, 1.2, .25); g.add(item); }
    return {...it, n: K.n, say: K.say, e: K.e, c: col, g, swirl: tex, spinSwirl: !pl, item, flat: it.kind === "paint", end: () => { if (fig) fig.dispose(); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const m of own) m.dispose(); g.removeFromParent(); }};
  }
  /* things on the path to run through. Running past them is fine too. */
  thing(kind, d) {
    const g = new T.Group(), t = {kind, d, g, hit: false, parts: []}; g.position.z = -d; const pl = this.world.place;
    if (kind === "pop") for (let i = 0; i < 9; i++) { const x = -2.2 + (i % 5) * 1.1 + (i > 4 ? .55 : 0), y = i > 4 ? 1.75 : .8, bub = pl.pop === "bubble" || pl.pop === "star"; const m = put(g, ball(bub ? .3 : .27, 16), bub ? mat("#dff6ff", {r: .04, a: .5}) : mat(RAINBOW[i % 7], {r: .2}), x, y, 0, bub ? 1 : [1, 1.18, 1]); if (!bub) put(m, new T.ConeGeometry(.05, .08, 7), RAINBOW[i % 7], 0, -.29); t.parts.push({m, x, y}); }
    if (kind === "bounce") { t.x = pick([-1.3, 0, 1.3]); const c = pick(["#e8392f", "#7b5cff", "#ff8a1f"]); g.position.x = t.x; const top = t.top = new T.Group(); put(g, rod(.42, .55, .28, 20), "#fff3df", 0, .14); put(top, turned(row(8, (i) => [1.0 * Math.sin(i * 1.6), .28 + .3 * Math.cos(i * 1.6)]).reverse(), 26), c); for (let i = 0; i < 6; i++) put(top, ball(.12, 10), "#ffffff", Math.sin(i * 1.05) * .58, .5, Math.cos(i * 1.05) * .58, [1, .4, 1]); g.add(top); }
    if (kind === "puddle") { t.x = pick([-1, 0, 1]); g.position.x = t.x; const c = pl.low ? "#c9a3ff" : pl.id === "snow" ? "#bfe6ff" : pick(["#5cc4ff", "#ff9cc8", "#8fe08a", "#ffd23f"]); t.c = c; for (const [x, z, s] of [[0, 0, 1], [.7, .25, .6], [-.65, -.2, .7], [.15, -.6, .5]]) { const m = put(g, new T.CircleGeometry(s, 26), mat(c, {r: .06}), x, .022 + s * .002, z); m.rotation.x = -Math.PI / 2; m.castShadow = false; } }
    if (kind === "blocks") for (let i = 0; i < 9; i++) { const m = put(g, soft(.68, .5, .5, .12), pl.id === "snow" ? (i % 2 ? "#ffffff" : "#d6ebfa") : RAINBOW[(i * 2) % 7], (i % 3 - 1) * .74 + (Math.floor(i / 3) % 2 ? .2 : -.1), .26 + Math.floor(i / 3) * .52, 0); t.parts.push({m, v: null}); }
    if (kind === "confetti") for (const e of [-1, 1]) { const c = put(g, new T.ConeGeometry(.24, .7, 16), e > 0 ? "#ffc531" : "#ff7ab8", e * 2.35, .42, 0); c.rotation.set(Math.PI, 0, -e * .45); put(g, ring(.24, .05, 18), "#ffffff", e * 2.2, .74, 0).rotation.set(Math.PI / 2, -e * .45, 0); }
    this.track.add(g); this.things.push(t);
  }
  puff(x, y, z, n, s = .07, v = 2.4, cols = RAINBOW, bits = this.dotsB) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3; bits.add({x, y, z, vx: Math.cos(a) * v * Math.random(), vy: v * (.5 + Math.random()), vz: Math.sin(a) * v * Math.random(), g: this.world && this.world.place && this.world.place.low ? -2 : -6, s: s * (.6 + Math.random()), life: .9 + Math.random() * .6, c: cols[i % cols.length], floor: .03, spin: 4}); } }
  party(bits, x, y, z, n) { if (this.calm) n = Math.ceil(n / 4); for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 1 + Math.random() * 2.2; bits.add({x: x + (Math.random() - .5) * .4, y, z, vx: Math.cos(a) * v, vy: 2 + Math.random() * 3.4, vz: Math.sin(a) * v, g: -4.2, drag: 1.1, s: .055 + Math.random() * .05, life: 2 + Math.random(), c: RAINBOW[i % 7], spin: 7, floor: .02}); } }
  stepThings(dt) {
    for (const t of this.things) {
      const near = this.d - t.d; if (near > 9 && !t.gone) { t.gone = true; this.track.remove(t.g); t.g.traverse((o) => o.geometry && o.geometry.dispose()); }
      if (t.kind === "pop") { const s = this.world.t; t.parts.forEach((p, i) => { if (p.off) return; if (!this.calm) p.m.position.y = p.y + Math.sin(s * 2 + i) * .08; if (Math.abs(near) < .35 && Math.abs(p.x - this.x) < .75) { p.off = true; p.m.visible = false; this.puff(p.x, p.y, -t.d, 7, .05, 2); this.tone(600 + i * 90, .09, 0, "sine", .09); } }); }
      if (!t.hit && near > -.3 && near < .7) {
        if (t.kind === "bounce" && Math.abs(this.x - t.x) < 1.0) { t.hit = true; this.fig.act("bounce"); t.sq = 1; [220, 330, 440, 620].forEach((f, i) => this.tone(f, .1, i * .045, "sine", .1)); }
        if (t.kind === "puddle" && Math.abs(this.x - t.x) < 1.2) { t.hit = true; this.puff(this.x, .15, -this.d, 26, .07, 3, [t.c, "#ffffff", t.c]); [900, 700, 1100, 600].forEach((f, i) => this.tone(f, .07, i * .04, "sine", .06)); this.fig.face.happy(1.2); }
        if (t.kind === "blocks" && Math.abs(this.x) < 1.7) { t.hit = true; for (const p of t.parts) p.v = [(p.m.position.x - this.x) * 2.4 + (Math.random() - .5), 2 + Math.random() * 2.6, -3.2 - Math.random() * 3, Math.random() * 7 - 3.5]; [160, 200, 140, 180].forEach((f, i) => this.tone(f, .12, i * .05, "triangle", .12)); this.fig.face.happy(1.2); }
        if (t.kind === "confetti") { t.hit = true; for (const e of [-1, 1]) this.party(this.bitsB, e * 2.1, .9, -t.d, 34); this.sparkle(); this.fig.act("jump"); }
      }
      if (t.sq !== undefined && t.top) { t.sq = Math.max(0, t.sq - dt * 1.4); t.top.scale.y = 1 - Math.sin(t.sq * 14) * t.sq * .4; }
      if (t.hit && t.kind === "blocks") for (const p of t.parts) if (p.v) { const m = p.m, v = p.v; v[1] -= (this.world.place.low ? 4 : 10) * dt; m.position.x += v[0] * dt; m.position.y += v[1] * dt; m.position.z += v[2] * dt; m.rotation.x += v[3] * dt; m.rotation.z += v[3] * .6 * dt; if (m.position.y < .24) { m.position.y = .24; v[1] *= -.35; v[0] *= .7; v[2] *= .7; v[3] *= .6; } }
    }
    this.things = this.things.filter((t) => !t.gone);
  }
  choose(i) { if (!this.row) return; this.tap(); const l = this.panel.querySelector(".du-lanes"); l && l.classList.remove("du-nudge"); this.lane = i; this.tx = LANES[i]; this.showT = 0; this.panel.querySelectorAll("[data-lane]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.lane === i)); }
  choices() {
    if (this.view !== "run" || !this.row) return; this.mode = "choose"; this.panel.innerHTML = `<div class="du-lanes">${this.row.gates.map((g, i) => btn("du-lane", `data-lane="${i}" aria-pressed="${this.lane === i}" style="--c:${g.c}"`, `${g.kind === "place" ? `<i>${g.e}</i>` : `<img alt="" ${g.made ? `data-made="${g.made.mid}"` : `data-ic="${g.kind}:${g.id}"`}>`}<b>${g.made ? "You made this!" : g.n}</b>`)).join("")}</div>`; this.fillIcons(this.panel); this.frameNow = true;
  }
  trayPiece() { const k = this.trayKind; if (!k) return null; if (k === "extra") return this.p.wear[this.exSlot] || null; const q = this.p.wear[k === "costume" ? "dress" : k]; return q || null; }
  tray(kind) {
    this.mode = "tray"; this.trayKind = kind; const old = this.panel.querySelector(".du-items"), sx = old && this.trayWas === kind ? old.scrollLeft : null, q = this.trayPiece(); this.trayWas = kind;
    this.panel.innerHTML = `<div class="du-tray"><div class="du-items du-line">${this.itemsHtml(kind)}</div><div class="du-row">${kind === "hair" ? this.dots(HAIR_COLOURS, this.p.hc, "hc") : q ? this.dots(DYES, q.c, "c") : ""}${btn("du-chip du-strong", 'data-a="next"', "Next ›")}</div></div>`; const l = this.panel.querySelector(".du-items"), on = l.querySelector('[aria-pressed="true"]'); l.scrollLeft = sx !== null ? sx : on ? Math.max(0, on.offsetLeft - l.clientWidth / 2 + 40) : 0; this.fillIcons(this.panel); this.frameNow = true;
  }
  allPortals() { this.mode = "all"; this.panel.innerHTML = `<div class="du-tray"><div class="du-row"><h3>Which portal?</h3>${btn("du-chip", 'data-a="back"', "Close")}</div><div class="du-all">${Object.entries(KINDS).map(([k, v]) => btn("du-chip", `data-want="${k}"`, `${v.e} ${v.n}`)).join("")}${PLACES.map((p) => btn("du-chip du-pl", `data-want="place:${p.id}"`, `${p.e} ${p.n}`)).join("")}</div></div>`; this.frameNow = true; }
  wantPortal(k) { for (const t of this.things) if (t.d > this.d + 4) { t.gone = true; this.track.remove(t.g); } this.things = this.things.filter((t) => !t.gone); if (this.row) { for (const g of this.row.gates) g.end(); this.row = null; } this.showT = 0; this.spawn(k, 13); this.choices(); }
  through(g) {
    this.asked = false; this.tx = 0; const from = this.row; this.old && this.old.gates.forEach((q) => q.end()); this.old = null; this.party(this.bitsB, this.x, 1, -this.d - .4, 40); this.tada();
    if (g.kind === "place") { this.flash.style.background = findPlace(g.id).sky[1]; this.flash.classList.remove("on"); void this.flash.offsetWidth; this.flash.classList.add("on"); this.clearRun(); this.goPlace(g.id); this.fig.act("cheer"); this.speak(g.say); this.say(findPlace(g.id).n + "!", 2.5); this.trayKind = null; this.showT = 0; this.spawn(); this.choices(); return; }
    if (g.made) this.wearOwn(copy(this.S.dressup.made.find((m) => m.mid === g.made.mid) || g.made)); else this.put(g.kind, g.id); this.fig.act(this.calm ? "wave" : pick(["twirl", "bounce", "twirl"])); this.cheer(); this.showT = 4; this.old = from; this.row = null; this.spawn(); this.tray(g.kind);
  }

  /* ---------- every frame */
  step(dt) {
    if (!this.alive) return; if (!this.box.isConnected || (this.k.alive && !this.k.alive())) return close(); this.time = (this.time || 0) + dt; if (this.sayAt > 0 && (this.sayAt -= dt) <= 0) this.bubble.hidden = true;
    if (this.ageWait) { this.ageWait = false; this.fig.set(this.p); this.save(); this.frameNow = true; }
    if (this.fig && this.fig.base === "dance" && this.view === "studio") { this.tuneT = (this.tuneT || 0) - dt; if (this.tuneT <= 0) { this.tuneT = .254; const n = this.tuneN = (this.tuneN || 0) + 1, m = [523, 0, 659, 784, 0, 784, 659, 0, 587, 0, 698, 880, 0, 784, 698, 0]; const f = m[n % 16]; if (f) this.tone(f, .16, 0, "triangle", .06); if (n % 4 === 0) this.tone(n % 8 ? 196 : 131, .18, 0, "sine", .1); } }
    this.drawIcons(); if (this.view === "run") this.stepRun(dt); else this.stepStudio(dt); this.frameNow = false;
  }
  stepStudio(dt) {
    const f = this.fig; if (f) { if (!this.drag && this.spin) { this.turnY += this.spin * dt * 1.2; this.spin *= Math.exp(-dt * 2.4); if (Math.abs(this.spin) < .02) this.spin = 0; } f.group.rotation.y += (this.turnY - f.group.rotation.y) * Math.min(1, dt * 14); f.update(dt); }
    if (this.showSeq) { this.showGap -= dt; if (!f.now && this.showGap <= 0) { const a = this.showSeq.shift(); if (!a) { this.showSeq = null; this.cheer(); } else { f.act(a); this.party(this.bitsA, 0, .6, .2, a === "bounce" ? 70 : 26); this.tada(); this.showGap = .15; } } }
    this.bitsA.step(dt); this.aimStudio(dt);
  }
  aimStudio(dt) {
    const st = this.st, W = st.W, H = st.H, r = this.el.getBoundingClientRect(), q = this.panel.getBoundingClientRect(), wide = q.left - r.left > 60, ppl = this.view === "people"; const F = st.free; if (wide) { F.x = 0; F.y = 50; F.w = Math.max(160, q.left - r.left); F.h = H - 64; } else { F.x = 0; F.y = 52; F.w = W; F.h = Math.max(150, q.top - r.top - 58); } if (ppl && !wide) { F.y = 0; }
    const h = this.fig ? this.fig.height : 1.2, hatty = this.fig && this.p && (this.p.wear.hat || (this.p.wear.dress && ["wizard", "pirate"].includes(this.p.wear.dress.id)) || (this.p.wear.hand && ["balloon", "brolly"].includes(this.p.wear.hand.id))) ? .5 : .16, close = this.view === "studio" && ["paint", "hair"].includes(this.tab) || this.view === "studio" && this.tab === "extra" && this.exSlot === "eyes"; let to;
    if (close) { const d = this.fig.d; to = st.frame(this.cam, [0, .14 + h - d.hr * 1.0, 0], [0, .02, 1], [d.hr * 3.4, d.hr * 3.6]); } else to = st.frame(this.cam, [0, .1 + (h + hatty) / 2, 0], [0, .16, 1], [1.7, h + hatty + .34]);
    const k = !this.camAt || this.camView !== this.view ? 1 : 1 - Math.exp(-dt * 6); this.camView = this.view; this.camAt = this.camAt || to.pos.clone(); this.camAt.lerp(to.pos, k); this.look.lerp(to.look, k); this.cam.position.copy(this.camAt); this.cam.lookAt(this.look); this.cam.updateProjectionMatrix();
  }
  stepRun(dt) {
    const f = this.fig, row = this.row, slow = this.calm ? .6 : 1; let want = 3.5 * slow * (this.world.place.low ? .85 : 1), act = "run"; this.showT = Math.max(0, (this.showT || 0) - dt); const show = this.showT > 0 && this.mode === "tray"; if (this.mode === "tray" && !show) this.choices();
    const ahead = row ? row.d - this.d : 99, first = this.things.find((t) => !t.hit && t.d > this.d); if (show || this.mode === "all") { want = 1.15 * slow; act = "walk"; if (Math.min(ahead, first ? first.d - this.d : 99) < 7.5) { want = 0; act = "idle"; } }
    if (this.lane !== null && ahead < 13) this.tx = this.drag && this.drag.moved > 8 ? this.tx : LANES[this.lane];
    if (row && ahead < 3.4 && this.lane === null) { want = 0; act = "idle"; if (!this.asked) { this.asked = true; this.fig.act("wave"); if (this.mode === "choose") { const l = this.panel.querySelector(".du-lanes"); l && l.classList.add("du-nudge"); } this.speak(row.gates.map((g) => g.say).join(", ").replace(/, ([^,]*)$/, " or $1") + "?"); } }
    this.speed += (want - this.speed) * Math.min(1, dt * (want < this.speed ? 7 : 3)); if (f.base !== act && !(act === "idle" && this.speed > .5)) { f.base = act; } f.pace = act === "run" ? clamp(this.speed / 3.5, .5, 1.1) : 1;
    this.d += this.speed * dt; this.x += (this.tx - this.x) * Math.min(1, dt * 5.5) * (this.speed > .3 ? 1 : 0); const lean = clamp((this.tx - this.x) * .5, -.5, .5) * (this.speed > .5 ? 1 : 0);
    f.group.position.set(this.x, 0, -this.d); f.group.rotation.y = Math.PI - lean; f.update(dt);
    if (row) { if (this.d >= row.d) this.through(row.gates[this.lane ?? this.near(this.x)]); }
    for (const r of [this.row, this.old]) if (r) r.gates.forEach((g, i) => { if (g.item && !this.calm) { g.item.rotation.y = g.flat ? Math.sin(this.time * 1.5 + i) * .3 : Math.sin(this.time * .9 + i) * .7; g.item.position.y = (g.flat ? 1.25 : 1.2) + Math.sin(this.time * 2 + i) * .04; } if (g.spinSwirl && !this.calm) g.swirl.rotation -= dt * .8; const on = r === this.row && this.lane === i; const s = g.g.scale.x + ((on ? 1.07 : 1) - g.g.scale.x) * Math.min(1, dt * 8); g.g.scale.setScalar(s); });
    if (this.old && this.d - this.old.d > 7) { this.old.gates.forEach((g) => g.end()); this.old = null; }
    this.stepThings(dt); this.world.step(dt, this.d); this.bitsB.step(dt); this.dotsB.step(dt); const L = this.sun.d; L.position.set(this.x * .3 + 4, 9, 5 - this.d); L.target.position.set(this.x * .3, 0, -2 - this.d); L.target.updateMatrixWorld();
    // the camera follows behind, and comes round to the front to see something new
    const goal = (show && !this.calm) || (show && this.calm) ? 1 : 0; this.front += (goal - this.front) * Math.min(1, dt * (this.calm ? 20 : 3.2)); const st = this.st, W = st.W, H = st.H, tall = W < H, e = this.front * this.front * (3 - 2 * this.front), a = e * Math.PI * .93, h = f.height, back = (tall ? 5.6 : 4.7) * (1 - e) + (tall ? 3.9 : 2.8) * e * (.68 + h * .28), fly = (f.cur.up || 0) * .75, up = (h * .55 + 1.95) * (1 - e) + (h * .75 + .1) * e + fly;
    this.cam.aspect = W / H; const ph = this.panel.getBoundingClientRect().height || 0; this.cam.setViewOffset(W, H, 0, Math.round(ph * .42), W, H); this.cam.position.set(this.x * (.55 + .45 * e) + Math.sin(a) * back * .9, up, -this.d + Math.cos(a) * back); this.look.set(this.x * (.6 + .4 * e), h * (.62 - .1 * e) + fly, -this.d - 3 * (1 - e)); this.cam.lookAt(this.look); this.cam.updateProjectionMatrix();
  }
  end() {
    if (!this.alive) return; this.alive = false; for (const f of this.offs || []) f(); try { this.clearRun(); this.world.clear(); for (const x of [this.fig, this.bare, this.thumb]) if (x) x.dispose(); release(this.studioScene); release(this.runScene); } catch (e) {} this.st.end(); this.k.save(); if (this.el.parentNode) this.el.remove();
  }
}
