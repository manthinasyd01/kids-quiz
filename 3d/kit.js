/* Kids Quiz House salon: shared bits. Colours, sounds, little 3D shapes, the tools you hold, and the flying sparkles. */
import * as T from "./three.min.js";
export {T};

export const COLOURS = [["#ff7ab8", "Pink"], ["#e0457b", "Berry"], ["#e8392f", "Red"], ["#ff8a1f", "Orange"], ["#ffc531", "Yellow"], ["#2bb673", "Green"],
  ["#17c1b4", "Mint"], ["#1fa6e0", "Blue"], ["#2f49c8", "Navy"], ["#7b5cff", "Purple"], ["#c9a3ff", "Lilac"], ["#f6f3ff", "White"], ["#2b1d14", "Black"],
  ["#6b3e1f", "Brown"], ["#c98b3c", "Honey"], ["#f3d36b", "Blonde"], ["rainbow", "Rainbow"]];
export const RAINBOW = ["#ff5c7a", "#ff9a3d", "#ffd23f", "#3ccf7e", "#2fa8ee", "#8a63ff", "#ff7ad0"];
export const rainbowAt = (t) => { const n = RAINBOW.length, x = ((t % 1) + 1) % 1 * n, i = Math.floor(x); return new T.Color(RAINBOW[i]).lerp(new T.Color(RAINBOW[(i + 1) % n]), x - i); };

/* Mixing two paints. The pairs children learn first come out the way real paint does; anything else meets in the middle. */
const FAMILY = {"#ff7ab8": "pink", "#e0457b": "pink", "#e8392f": "red", "#ff8a1f": "orange", "#ffc531": "yellow", "#2bb673": "green", "#17c1b4": "green", "#1fa6e0": "blue", "#2f49c8": "blue",
  "#7b5cff": "purple", "#c9a3ff": "purple", "#f6f3ff": "white", "#2b1d14": "black", "#6b3e1f": "brown", "#c98b3c": "brown", "#f3d36b": "yellow"};
const MIXES = {"red+yellow": ["#ff8a2a", "orange"], "blue+yellow": ["#39b54a", "green"], "blue+red": ["#7a3fb5", "purple"], "red+white": ["#ff9aa8", "pink"], "blue+white": ["#9ed8f7", ""], "green+white": ["#a9e8c4", ""],
  "purple+white": ["#d9c8ff", ""], "black+white": ["#9a96a3", ""], "green+red": ["#7a4a25", "brown"], "orange+white": ["#ffd0a3", ""], "pink+blue": ["#a86bd8", "purple"], "blue+pink": ["#a86bd8", "purple"]};
export function mixPaint(a, b) {
  const fa = FAMILY[a] || "", fb = FAMILY[b] || "", m = fa && fb && MIXES[[fa, fb].sort().join("+")];
  if (m) return {c: m[0], say: m[1] ? [fa, fb, m[1]] : null};
  const x = new T.Color(a), y = new T.Color(b);
  return {c: "#" + x.lerp(y, .5).getHexString(), say: null};
}

/* ---------- sounds: short notes come from the game's own tone(); sprays and dryers are soft noise */
export function makeSounds(api) {
  let noise = null, loop = null;
  const buf = (a) => { if (!noise) { noise = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return noise; };
  function hiss(dur, freq, vol = .05, when = 0, type = "bandpass") {
    const a = api.audio(); if (!a) return;
    try {
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t0 = a.currentTime + when;
      s.buffer = buf(a); f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0008, t0 + dur);
      s.connect(f); f.connect(g); g.connect(a.destination); s.start(t0, Math.random() * .4); s.stop(t0 + dur);
    } catch (e) {}
  }
  function hold(freq, vol, hum) {
    if (loop) return; const a = api.audio(); if (!a) return;
    try {
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = buf(a); s.loop = true; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = .6;
      g.gain.setValueAtTime(.0008, a.currentTime); g.gain.linearRampToValueAtTime(vol, a.currentTime + .15); s.connect(f); f.connect(g);
      let o = null; if (hum) { o = a.createOscillator(); const og = a.createGain(); o.type = "triangle"; o.frequency.value = hum; og.gain.value = .35; o.connect(og); og.connect(g); o.start(); }
      g.connect(a.destination); s.start(); loop = {a, s, g, o};
    } catch (e) {}
  }
  function release() {
    if (!loop) return; const {a, s, g, o} = loop; loop = null;
    try { g.gain.cancelScheduledValues(a.currentTime); g.gain.setValueAtTime(g.gain.value, a.currentTime); g.gain.linearRampToValueAtTime(.0001, a.currentTime + .18); s.stop(a.currentTime + .2); o && o.stop(a.currentTime + .2); } catch (e) {}
  }
  const t = api.tone, last = {}, every = (k, ms, fn) => { const n = performance.now(); if (n - (last[k] || 0) > ms) { last[k] = n; fn(); } };
  return {hiss, hold, release, every,
    tap: () => t(620 + Math.random() * 160, .07), snip: () => { hiss(.06, 5200, .16); hiss(.05, 6800, .14, .07); },
    pop: () => t(700 + Math.random() * 700, .07, 0, "sine", .07), giggle: () => [880, 1100, 940, 1180].forEach((f, i) => t(f, .08, i * .075, "triangle", .06)),
    sparkle: () => [1047, 1319, 1568, 2093].forEach((f, i) => t(f, .16, i * .06, "sine", .05)), swoosh: () => hiss(.35, 900, .09), brush: () => hiss(.16, 2600, .035),
    grow: () => t(300 + Math.random() * 220, .16, 0, "sine", .05), clip: () => { t(1200, .04, 0, "square", .02); t(900, .05, .05, "square", .02); }, file: () => hiss(.09, 4200, .05),
    tada: () => [523, 659, 784, 1047].forEach((f, i) => t(f, .32, i * .12, "triangle", .1))};
}

/* ---------- small building blocks */
const mats = new Map();
export function mat(c, o = {}) {
  const k = c + JSON.stringify(o); if (mats.has(k)) return mats.get(k);
  const m = new T.MeshStandardMaterial({color: c, roughness: o.r ?? .55, metalness: o.m ?? 0, transparent: o.a !== undefined, opacity: o.a ?? 1, side: o.two ? T.DoubleSide : 0, emissive: o.glow || "#000000", emissiveIntensity: o.glow ? (o.gi ?? 1) : 0});
  mats.set(k, m); return m;
}
export function clearMats() { for (const m of mats.values()) m.dispose(); mats.clear(); }
export function put(parent, geo, m, x = 0, y = 0, z = 0, s = 1) {
  const o = new T.Mesh(geo, typeof m === "string" ? mat(m) : m); o.position.set(x, y, z);
  if (Array.isArray(s)) o.scale.set(...s); else o.scale.setScalar(s);
  o.castShadow = true; parent.add(o); return o;
}
export const ball = (r = 1, n = 24) => new T.SphereGeometry(r, n, Math.round(n * .7));
export const rod = (r1, r2, h, n = 18) => new T.CylinderGeometry(r1, r2, h, n);
export const pill = (r, h, n = 14) => new T.CapsuleGeometry(r, h, 6, n);
export const ring = (r, t, n = 28) => new T.TorusGeometry(r, t, 10, n);
export const turned = (pts, n = 32) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), n);
export const flat = (shape, d = .12, bevel = .04) => { const g = new T.ExtrudeGeometry(shape, {depth: d, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10}); g.translate(0, 0, -d / 2); g.computeVertexNormals(); return g; };
/* a box with soft edges */
export function soft(w, h, d, r = .08) {
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.absarc(x, y, r * .55, 0, Math.PI / 2); s.absarc(-x, y, r * .55, Math.PI / 2, Math.PI); s.absarc(-x, -y, r * .55, Math.PI, 1.5 * Math.PI); s.absarc(x, -y, r * .55, 1.5 * Math.PI, 2 * Math.PI);
  return flat(s, Math.max(.01, d - r * .9), r * .45);
}
export const SHAPES = {
  heart() { const s = new T.Shape(); s.moveTo(0, -.9); s.bezierCurveTo(-.35, -.55, -1, -.15, -1, .35); s.bezierCurveTo(-1, .95, -.25, 1, 0, .45); s.bezierCurveTo(.25, 1, 1, .95, 1, .35); s.bezierCurveTo(1, -.15, .35, -.55, 0, -.9); return s; },
  star(n = 5, inn = .5) { const s = new T.Shape(); for (let i = 0; i <= n * 2; i++) { const a = Math.PI / 2 + i * Math.PI / n, r = i % 2 ? inn : 1; s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } return s; },
  flower() { const s = new T.Shape(); for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2, r = .72 + .28 * Math.cos(a * 5); s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } return s; },
  moon() { const s = new T.Shape(); s.absarc(0, 0, 1, .9, 5.38, false); s.absarc(.42, 0, .8, 5.0, 1.28, true); return s; },
  wing() { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.2, .9, 1.1, 1.1, 1.1, .5); s.bezierCurveTo(1.1, .1, .7, 0, .5, -.05); s.bezierCurveTo(.9, -.2, .95, -.75, .55, -.8); s.bezierCurveTo(.2, -.8, .05, -.4, 0, 0); return s; },
};

/* ---------- things to wear in your hair (about 1 unit across, sitting on +z) */
export const DECOS = [["bow", "Bow"], ["flower", "Flower"], ["star", "Star"], ["heart", "Heart"], ["butterfly", "Butterfly"], ["clip", "Hair clip"], ["berry", "Strawberry"], ["moon", "Moon"], ["band", "Hairband"], ["crown", "Crown"], ["shades", "Sunglasses"]];
export function deco(id, c) {
  const g = new T.Group(), col = c === "rainbow" ? "#ff7ab8" : c, dark = "#" + new T.Color(col).multiplyScalar(.72).getHexString(), m = mat(col, {r: .4}), gold = mat("#ffc531", {r: .3, m: .35});
  if (id === "bow") { for (const s of [-1, 1]) { put(g, ball(1, 20), m, s * .5, .06, .08, [.46, .34, .2]).rotation.z = s * .3; put(g, ball(1, 14), mat(dark, {r: .5}), s * .42, .06, .2, [.2, .14, .12]); put(g, pill(.11, .42), m, s * .24, -.42, .02).rotation.z = s * .45; } put(g, ball(.2), m, 0, .02, .18); }
  if (id === "flower") { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; put(g, ball(1, 16), m, Math.cos(a) * .42, Math.sin(a) * .42, .06, [.32, .32, .13]); } put(g, ball(.24), gold, 0, 0, .16); }
  if (id === "star") put(g, flat(SHAPES.star(), .2, .09), m, 0, 0, .12, .62);
  if (id === "heart") put(g, flat(SHAPES.heart(), .22, .12), m, 0, 0, .12, .52);
  if (id === "moon") put(g, flat(SHAPES.moon(), .2, .08), m, 0, 0, .12, .6);
  if (id === "butterfly") { const w = flat(SHAPES.wing(), .05, .04); g.wings = [1, -1].map((s) => { const p = new T.Group(); const x = put(p, w, mat(col, {r: .4, two: 1}), 0, 0, 0, [s * .62, .62, .62]); put(p, ball(.1), mat("#ffffff"), s * .42, .3, .06, [1, 1, .4]); x.castShadow = true; g.add(p); p.position.z = .16; p.s = s; return p; }); put(g, pill(.07, .5), mat("#3b2a55"), 0, 0, .18); }
  if (id === "clip") { put(g, soft(1.25, .3, .16, .1), m, 0, 0, .1); for (const x of [-.38, 0, .38]) put(g, ball(.08), mat("#ffffff", {r: .15}), x, 0, .2); }
  if (id === "berry") { put(g, turned([[0, -.55], [.2, -.42], [.42, .05], [.4, .28], [.2, .4], [0, .42]], 20), mat("#ef3e4a", {r: .35}), 0, 0, .2, [1, 1, .7]); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; put(g, new T.ConeGeometry(.1, .34, 8), mat("#2bb673"), Math.cos(a) * .17, .42, .2 + Math.sin(a) * .12).rotation.z = Math.cos(a) * -1.2; } for (let i = 0; i < 7; i++) put(g, ball(.035, 8), mat("#ffe08a"), [-.2, .02, .22, -.1, .12, 0, .28][i], [.15, .2, .12, -.08, -.1, -.3, -.05][i], .46 - Math.abs([0, 0, .04, 0, 0, .1, .08][i])); }
  if (id === "crown") { put(g, turned([[.62, 0], [.66, .02], [.66, .2], [.62, .22]], 36), gold, 0, 0, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; put(g, new T.ConeGeometry(.17, .42, 4), gold, Math.sin(a) * .63, .36, Math.cos(a) * .63); put(g, ball(.075), i % 2 ? m : mat("#ffffff", {r: .15}), Math.sin(a) * .63, .6, Math.cos(a) * .63); put(g, ball(.06), m, Math.sin(a + .45) * .67, .11, Math.cos(a + .45) * .67); } }
  if (id === "band") { const p = new T.TorusGeometry(1.16, .085, 12, 60, Math.PI * 1.12); put(g, p, m, 0, 0, 0).rotation.z = -Math.PI * .06; for (let i = 0; i < 9; i++) { const a = Math.PI * (.14 + i * .09); put(g, ball(.07), i % 2 ? gold : mat("#ffffff", {r: .2}), Math.cos(a) * 1.17, Math.sin(a) * 1.17, .08); } }
  if (id === "shades") { for (const s of [-1, 1]) { put(g, flat(SHAPES.heart(), .1, .07), m, s * .35, 0, 0, .3); put(g, flat(SHAPES.heart(), .1, .02), mat("#3b2a55", {r: .08}), s * .35, 0, .035, .23); put(g, rod(.025, .025, .95), m, s * .72, .06, -.45).rotation.x = Math.PI / 2; } put(g, rod(.03, .03, .2), m, 0, .06, 0).rotation.z = Math.PI / 2; }
  g.traverse((o) => { o.castShadow = true; });
  return g;
}

/* ---------- the tools. The working end is at the origin, the handle comes towards the child and down. */
export function tool(id) {
  const g = new T.Group(), W = "#ffffff", P = "#ff7ab8", V = "#7b5cff", steel = mat("#dfe6f3", {r: .22, m: .75}), tint = new T.MeshStandardMaterial({color: "#ff7ab8", roughness: .35}); g.tint = tint;
  const T1 = (geo, m, x, y, z, s) => put(g, geo, m, x, y, z, s);
  g.icon = [0, 0, -.6];
  if (id === "brush") { T1(soft(.5, .72, .16, .16), P, 0, -.3, .12); T1(soft(.4, .6, .06, .1), W, 0, -.3, .02); for (let x = -1; x < 2; x++) for (let y = 0; y < 5; y++) T1(rod(.018, .012, .16, 6), V, x * .12, -.08 - y * .11, -.08).rotation.x = Math.PI / 2; T1(pill(.1, .6), P, 0, -1.05, .14); T1(flat(SHAPES.heart(), .05, .04), W, 0, -.3, .22, .15); g.icon = [0, 2.6, .5]; }
  if (id === "wash") { const b = new T.Group(); g.add(b); b.position.set(.1, -.3, .5); b.rotation.set(.5, 0, 2.4); put(b, turned([[0, -.55], [.3, -.55], [.34, -.45], [.34, .2], [.2, .4], [.12, .42], [.12, .55]], 24), "#17c1b4"); put(b, rod(.15, .15, .14), W, 0, .55); put(b, soft(.34, .3, .04, .06), W, 0, -.12, .33); put(b, ball(.09), "#9fe3ff", 0, -.12, .37, [1, 1, .4]); g.icon = [0, 0, -2.0]; }
  if (id === "rinse") { const h = T1(rod(.34, .2, .2, 28), steel, 0, -.1, .2); h.rotation.x = Math.PI / 2 - .3; const f = T1(rod(.3, .3, .03, 28), "#9fd6fb", 0, -.07, .09); f.rotation.x = Math.PI / 2 - .3; T1(pill(.09, .8), steel, 0, -.62, .42).rotation.x = -.35; g.icon = [-.5, 2.7, .5]; }
  if (id === "dry") { const b = T1(rod(.24, .3, .8, 24), P, 0, -.05, .55); b.rotation.x = Math.PI / 2; T1(rod(.17, .25, .24, 24), V, 0, -.05, .1).rotation.x = Math.PI / 2; T1(ball(.3), P, 0, -.05, .95, [1, 1, .7]); T1(pill(.12, .5), V, 0, -.55, .72).rotation.x = .15; T1(ring(.17, .035), W, 0, -.05, 1.13); g.icon = [0, 1.25, 0]; }
  if (id === "cut") { g.blades = [1, -1].map((s) => { const p = new T.Group(); p.position.set(0, -.62, 0); const b = put(p, new T.ConeGeometry(.1, .72, 4), steel, 0, .32, s * .02, [1, 1, .35]); b.rotation.y = .78; put(p, pill(.05, .25), P, -s * .06, -.18, 0).rotation.z = -s * .35; put(p, ring(.17, .055), P, -s * .19, -.45, 0); p.s = s; g.add(p); return p; }); T1(ball(.07), mat("#ffc531", {r: .3, m: .4}), 0, -.62, .05); }
  if (id === "grow") { const b = new T.Group(); g.add(b); b.position.set(.05, -.45, .3); put(b, turned([[0, -.4], [.28, -.38], [.4, -.15], [.36, .1], [.14, .3], [.12, .5], [.16, .52]], 28), mat("#e8fbff", {r: .1, a: .45})); put(b, turned([[0, -.36], [.25, -.34], [.36, -.13], [.33, .04], [0, .05]], 28), mat("#58d68d", {r: .25, glow: "#1f9d55", gi: .5})); put(b, rod(.12, .1, .16), "#b57a45", 0, .56); for (const s of [-1, 1]) put(b, ball(1, 14), "#2bb673", s * .13, .74, 0, [.14, .07, .06]).rotation.z = s * .5; g.icon = [0, 0, -.35]; }
  if (id === "dye") { T1(new T.ConeGeometry(.15, .42, 18), tint, 0, -.2, 0); T1(rod(.16, .13, .16), steel, 0, -.48); T1(rod(.12, .06, .95), V, 0, -1.02); T1(ball(.07), W, 0, -1.5); }
  if (id === "curl") { T1(pill(.12, .75), steel, 0, -.42); T1(ring(.17, .035), P, 0, -.9).rotation.x = Math.PI / 2; T1(pill(.16, .5), P, 0, -1.25); T1(ball(.05), "#ffc531", 0, -1.15, .16); }
  if (id === "sleek") { for (const s of [-1, 1]) { const p = T1(soft(.2, .95, .1, .05), V, 0, -.45, s * .12); p.rotation.x = s * -.07; T1(soft(.17, .8, .03, .02), steel, 0, -.42, s * .055); T1(pill(.1, .4), V, 0, -1.15, s * .12); } g.icon = [0, 1.2, -.7]; }
  if (id === "glit") { T1(rod(.2, .24, .6, 24), mat("#fff3b8", {r: .1, a: .55}), 0, -.5, .1); T1(rod(.22, .22, .16, 24), "#ffc531", 0, -.13, .1); [[0, -.4], [.09, -.55], [-.1, -.62], [.02, -.7]].forEach(([x, y], i) => T1(flat(SHAPES.star(), .06, .04), mat(RAINBOW[i * 2], {r: .3}), x, y, .22, .08)); }
  if (id === "beads") { T1(rod(.02, .02, 1.3, 8), "#8a5a33", 0, -.6, 0); ["#ff7ab8", "#ffc531", "#1fa6e0", "#2bb673"].forEach((c, i) => T1(ball(.17, 18), i ? c : tint, 0, -.12 - i * .29, 0, [1, .85, 1])); g.icon = [0, 0, -.5]; }
  if (id === "style") { T1(soft(.95, .2, .12, .06), P, 0, -.42, 0); for (let i = 0; i < 8; i++) T1(pill(.03, .28, 8), P, -.4 + i * .115, -.2, 0); g.icon = [0, 0, .35]; }
  if (id === "deco") { const d = deco("bow", "#ff5c93"); d.scale.setScalar(.8); d.position.y = -.4; g.add(d); g.icon = [0, 0, -.15]; }
  if (id === "polish") { T1(new T.ConeGeometry(.09, .3, 14), tint, 0, -.13, 0, [1, 1, .5]); T1(rod(.03, .03, .35), W, 0, -.4); T1(rod(.17, .22, .8, 24), "#2b2340", 0, -.92); T1(ring(.19, .03), "#ffc531", 0, -.58).rotation.x = Math.PI / 2; }
  if (id === "pattern") { T1(rod(.24, .24, .12, 24), tint, 0, -.06); T1(rod(.16, .2, .25, 24), W, 0, -.24); T1(ball(.24), V, 0, -.55, 0, [1, 1.1, 1]); }
  if (id === "sticker") { const s = T1(flat(SHAPES.star(), .2, .1), tint, 0, -.42, 0, .42); s.rotation.z = .2; T1(flat(SHAPES.heart(), .2, .1), "#ff5c93", .32, -.82, .05, .24); }
  if (id === "shape") { T1(soft(.3, 1.3, .1, .05), P, 0, -.65, 0); T1(soft(.24, 1.1, .03, .02), "#fff0c9", 0, -.62, .06); T1(soft(.24, 1.1, .03, .02), "#fff0c9", 0, -.62, -.06); }
  if (id === "henna") { T1(new T.ConeGeometry(.24, 1.1, 20), tint, 0, -.55, 0).rotation.z = Math.PI; g.children[0].rotation.set(0, 0, 0); T1(ball(.24), "#ffc531", 0, -1.1, 0, [1, .4, 1]); T1(ring(.2, .03), "#ffc531", 0, -.95).rotation.x = Math.PI / 2; }
  if (id === "jewel") { T1(ring(.36, .07), mat("#ffc531", {r: .25, m: .5}), 0, -.72); T1(new T.OctahedronGeometry(.24), new T.MeshStandardMaterial({color: "#4fd0ff", roughness: .05, metalness: .2, flatShading: true}), 0, -.22); }
  if (id === "bubble") { T1(ring(.26, .05), "#1fa6e0", 0, -.24); T1(pill(.05, .7), "#1fa6e0", 0, -.9); T1(ball(.24), mat("#dff4ff", {r: .05, a: .4}), 0, -.24, 0, [1, 1, .3]); }
  if (id === "wipe") { T1(ball(1), mat("#ffffff", {r: .95}), 0, -.22, 0, [.34, .28, .16]); T1(ball(1), mat("#ffe3ee", {r: .95}), .1, -.3, .08, [.24, .2, .12]); T1(pill(.06, .5), steel, .05, -.78, .1); }
  return g;
}

/* ---------- things that fly about: drops, puffs, sparkles, snipped hair */
export class Bits {
  constructor(scene, geo, material, max) {
    this.max = max; this.list = []; this.m = new T.InstancedMesh(geo, material, max); this.m.count = 0; this.m.frustumCulled = false; this.m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    this.m.setColorAt(0, new T.Color("#fff")); scene.add(this.m); this.o = new T.Object3D(); this.c = new T.Color();
  }
  add(p) { if (this.list.length >= this.max) this.list.shift(); this.list.push({x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: -5, s: .06, life: 1, t: 0, c: "#fff", spin: 0, rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6, floor: -99, drag: 0, ...p}); }
  step(dt) {
    const L = this.list, o = this.o; let n = 0;
    for (let i = 0; i < L.length; i++) {
      const b = L[i]; b.t += dt; if (b.t > b.life) continue;
      b.vy += b.g * dt; if (b.drag) { const k = Math.exp(-b.drag * dt); b.vx *= k; b.vy *= k; b.vz *= k; }
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      if (b.y < b.floor) { b.y = b.floor; b.vx = b.vz = b.vy = 0; b.spin = 0; }
      b.rx += b.spin * dt; b.rz += b.spin * .7 * dt;
      const q = b.t / b.life, k = Math.min(1, b.t * 12) * (q > .75 ? (1 - q) * 4 : 1);
      o.position.set(b.x, b.y, b.z); o.rotation.set(b.rx, b.ry, b.rz);
      if (Array.isArray(b.s)) o.scale.set(b.s[0] * k, b.s[1] * k, b.s[2] * k); else o.scale.setScalar(b.s * k);
      o.updateMatrix(); this.m.setMatrixAt(n, o.matrix); this.m.setColorAt(n, b.c.isColor ? b.c : this.c.set(b.c)); L[n++] = b;
    }
    L.length = n; this.m.count = n; if (n) { this.m.instanceMatrix.needsUpdate = true; this.m.instanceColor.needsUpdate = true; }
    return n;
  }
}
export function dotCanvas(bg, dots, n = 128) {
  const c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d"); x.fillStyle = bg; x.fillRect(0, 0, n, n);
  for (const [px, py, r, col] of dots) { x.fillStyle = col; x.beginPath(); x.arc(px * n, py * n, r * n, 0, 7); x.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
export function release(root) {
  root.traverse((o) => { if (o.geometry) o.geometry.dispose(); const l = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of l) { for (const k of ["map", "roughnessMap", "metalnessMap", "bumpMap", "alphaMap", "emissiveMap"]) if (m[k]) m[k].dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); if (o.skeleton) o.skeleton.dispose(); });
}
