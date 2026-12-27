/* What she carries in Monster Wood: silly toy swords she makes herself, a squeaky hammer, a bubble wand, a tickle feather, and shields.
   Nothing here looks like a real weapon, and it should stay that way. Everything is about life size for a child 1.2 m tall, held at the origin and pointing up (+y). */
import {T, Clay, paint, ball, rod, pill, ring, turned as lathe, flat, SHAPES, TAU} from "../bakery/clay.js";

/* a turned shape always shows its outside, whichever end it was written from */
const turned = (p, n) => lathe(p[0][1] > p[p.length - 1][1] ? [...p].reverse() : p, n);
/* ---------- lists for the workbench: [id, name] */
export const BLADES = [["star", "Star"], ["wood", "Wooden"], ["foam", "Rainbow foam"], ["candy", "Candy cane"], ["leaf", "Leaf"], ["ice", "Crystal"], ["carrot", "Carrot"], ["bread", "Bread stick"]];
export const HILTS = [["bar", "Plain"], ["wings", "Wings"], ["heart", "Heart"], ["flower", "Flower"], ["moon", "Moon"]];
export const CHARMS = [["none", "No charm"], ["star", "Star charm"], ["heart", "Heart charm"], ["bell", "Bell"], ["pom", "Pompom"], ["bow", "Bow"]];
export const SHIELDS = [["round", "Round"], ["crest", "Knight"], ["heart", "Heart"], ["flower", "Flower"], ["cloud", "Cloud"], ["star", "Star"]];
export const SIGNS = [["star", "Star"], ["heart", "Heart"], ["moon", "Moon"], ["paw", "Paw"], ["smile", "Smile"], ["zap", "Zigzag"], ["flower", "Flower"], ["none", "No picture"]];
export const TINTS = [["#ff7ab8", "Pink"], ["#e8392f", "Red"], ["#ff8a1f", "Orange"], ["#ffc531", "Yellow"], ["#2bb673", "Green"], ["#17c1b4", "Mint"], ["#1fa6e0", "Blue"], ["#2f49c8", "Navy"], ["#7b5cff", "Purple"], ["#f6f3ff", "White"], ["#6b3e1f", "Brown"]];
/* the four ways to play. how: what the big button does */
export const TOOLS = [["sword", "Sword", "Swing"], ["hammer", "Squeaky hammer", "Bonk"], ["bubbles", "Bubble wand", "Blow"], ["feather", "Tickle feather", "Tickle"]];
export const NATURAL = {star: "#ffd45c", wood: "#c98b4e", foam: "rainbow", candy: "#e8392f", leaf: "#4cb56a", ice: "#7fd8ff", carrot: "#ff8a2a", bread: "#d9964a", hammer: "#e8392f", bubbles: "#1fa6e0", feather: "#ff7ab8"};
const RB = ["#ff5c7a", "#ff9a3d", "#ffd23f", "#3ccf7e", "#2fa8ee", "#8a63ff"];
const mix = (a, b, k) => "#" + new T.Color(a).lerp(new T.Color(b), k).getHexString(), dark = (c, k = .28) => mix(c, "#1d1440", k), light = (c, k = .4) => mix(c, "#ffffff", k);
const hex = (c) => /^#[0-9a-f]{6}$/i.test(c || ""), has = (l, id) => l.some((x) => x[0] === id);

export const freshSword = () => ({b: "star", c: "", h: "bar", hc: "#7b5cff", m: "none"}), freshShield = () => ({s: "round", c: "#1fa6e0", p: "star"});
export const tidySword = (o) => { const d = freshSword(); if (!o || typeof o !== "object") return d; return {b: has(BLADES, o.b) ? o.b : d.b, c: hex(o.c) ? o.c : "", h: has(HILTS, o.h) ? o.h : d.h, hc: hex(o.hc) ? o.hc : d.hc, m: has(CHARMS, o.m) ? o.m : "none"}; };
export const tidyShield = (o) => { const d = freshShield(); if (!o || typeof o !== "object") return d; return {s: has(SHIELDS, o.s) ? o.s : d.s, c: hex(o.c) ? o.c : d.c, p: has(SIGNS, o.p) ? o.p : d.p}; };
const pickOf = (l) => l[Math.floor(Math.random() * l.length)][0];
export const anySword = () => ({b: pickOf(BLADES), c: Math.random() < .45 ? pickOf(TINTS) : "", h: pickOf(HILTS), hc: pickOf(TINTS), m: pickOf(CHARMS)}), anyShield = () => ({s: pickOf(SHIELDS), c: pickOf(TINTS), p: pickOf(SIGNS)});

/* ---------- outlines */
const shape = (fn) => { const s = new T.Shape(); fn(s); return s; };
const paddle = (w, h) => shape((s) => { s.moveTo(-w, 0); s.lineTo(-w * 1.06, h * .86); s.bezierCurveTo(-w * 1.06, h * 1.05, w * 1.06, h * 1.05, w * 1.06, h * .86); s.lineTo(w, 0); s.closePath(); });
const leafy = (w, h) => shape((s) => { s.moveTo(0, 0); s.bezierCurveTo(-w * 1.5, h * .22, -w * 1.15, h * .72, 0, h); s.bezierCurveTo(w * 1.15, h * .72, w * 1.5, h * .22, 0, 0); });
const plume = (w, h) => shape((s) => { s.moveTo(0, 0); s.bezierCurveTo(-w * 1.1, h * .1, -w * 1.5, h * .42, -w * 1.05, h * .5); s.lineTo(-w * .75, h * .5); s.lineTo(-w * 1.25, h * .6); s.bezierCurveTo(-w * 1.2, h * .86, -w * .5, h * 1.02, w * .25, h); s.bezierCurveTo(w * 1.1, h * .86, w * 1.35, h * .6, w * 1.05, h * .42); s.lineTo(w * .7, h * .38); s.lineTo(w * 1.02, h * .32); s.bezierCurveTo(w * .9, h * .14, w * .4, h * .04, 0, 0); });
const crest = () => shape((s) => { s.moveTo(0, -1.08); s.bezierCurveTo(-.55, -.8, -.92, -.35, -.92, .3); s.lineTo(-.92, .78); s.quadraticCurveTo(-.45, .74, 0, .98); s.quadraticCurveTo(.45, .74, .92, .78); s.lineTo(.92, .3); s.bezierCurveTo(.92, -.35, .55, -.8, 0, -1.08); });
const round = (f, n = 72) => shape((s) => { for (let i = 0; i <= n; i++) { const a = i / n * TAU, r = f(a); s[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r); } });
const cloud = () => { const B = [[-.5, -.12, .48], [.5, -.14, .46], [.02, .3, .6], [0, -.3, .56], [-.36, .22, .42], [.4, .2, .42]]; return round((a) => { let m = 0; for (const [x, y, r] of B) { const u = Math.sin(a), v = Math.cos(a), d = x * u + y * v, h = x * v - y * u; if (Math.abs(h) < r) m = Math.max(m, d + Math.sqrt(r * r - h * h)); } return m; }, 90); };
const OUT = {round: () => round(() => .96), crest, heart: SHAPES.heart, flower: () => round((a) => .86 + .13 * Math.cos(a * 6), 96), cloud, star: () => round((a) => .8 + .2 * Math.cos(a * 5) + .025 * Math.cos(a * 10), 90)};
const arc = (r, a0, a1, w, z = 0) => new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length: 9}, (_, i) => { const a = a0 + (a1 - a0) * i / 8; return new T.Vector3(Math.cos(a) * r, Math.sin(a) * r, z); })), 14, w, 6);
/* little pictures, about 1 unit across, lying in the x, y plane */
export function sign(k, id, c, x = 0, y = 0, z = 0, s = 1) {
  const q = new Clay(), F = (sh, d = .16, b = .07) => q.add(flat(sh, d, b), c);
  if (id === "star") F(SHAPES.star()); if (id === "heart") F(SHAPES.heart()); if (id === "moon") F(SHAPES.moon()); if (id === "flower") { F(SHAPES.flower()); q.add(ball(.27, 14), "#ffc531", 0, 0, .1, [1, 1, .5]); }
  if (id === "paw") { q.add(ball(1, 18), c, 0, -.3, 0, [.6, .48, .16]); for (const [a, b, r] of [[-.72, .2, .22], [-.27, .56, .25], [.27, .56, .25], [.72, .2, .22]]) q.add(ball(1, 12), c, a, b, 0, [r, r * 1.2, .15]); }
  if (id === "smile") { for (const e of [-1, 1]) q.add(ball(1, 12), c, e * .36, .32, 0, [.15, .22, .14]); q.add(arc(.62, Math.PI * 1.14, Math.PI * 1.86, .1), c); }
  if (id === "zap") F(shape((s) => { [[.2, 1], [-.55, -.12], [-.06, -.12], [-.28, -1], [.56, .2], [.06, .2], [.5, 1]].forEach(([a, b], i) => s[i ? "lineTo" : "moveTo"](a, b)); s.closePath(); }), .14, .06);
  k.join(q, x, y, z, s); return k;
}

/* ---------- the blades. Each fills `k` (matte) and `sh` (shiny) from y = 0 up to about .62 */
const BL = {
  wood(k, sh, c) { k.add(flat(paddle(.05, .53), .016, .016), c); k.add(flat(paddle(.024, .42), .004, .003), dark(c, .16), 0, .05, .022); k.add(flat(paddle(.024, .42), .004, .003), dark(c, .16), 0, .05, -.022); for (const [x, y] of [[-.012, .16], [.01, .33]]) k.add(ring(.009, .0022, 12), dark(c, .34), x, y, .0255, [1, 1.7, 1]); },
  foam(k, sh, c) { const all = c === "rainbow"; for (let i = 0; i < 6; i++) k.add(pill(.044, .058, 14), all ? RB[i] : i % 2 ? c : light(c, .45), 0, .05 + i * .096, 0); },
  candy(k, sh, c) { sh.add(rod(.034, .034, .44, 18), "#fffaf4", 0, .22, 0); const pts = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU * 5; pts.push(new T.Vector3(Math.cos(a) * .0255, i / 90 * .44, Math.sin(a) * .0255)); } sh.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 120, .0145, 6), c); for (let i = 0; i < 9; i++) { const a = Math.PI - (i + .5) / 9 * Math.PI * 1.15; sh.add(rod(.034, .034, .036, 14), i % 2 ? "#fffaf4" : c, .075 + Math.cos(a) * .075, .44 + Math.sin(a) * .075, 0, 1, [0, 0, a]); } const e = Math.PI * -.15; sh.add(ball(.034, 12), "#fffaf4", .075 + Math.cos(e) * .075, .44 + Math.sin(e) * .075, 0); },
  leaf(k, sh, c) { k.add(flat(leafy(.075, .6), .008, .01), c); const v = light(c, .5); for (const z of [.0145, -.0145]) { k.add(rod(.002, .006, .54, 6), v, 0, .28, z); for (let i = 0; i < 5; i++) for (const e of [-1, 1]) k.add(rod(.0014, .0032, .075, 5), v, e * .026, .12 + i * .085, z, 1, [0, 0, -e * .95]); } },
  ice(k, sh, c) { const facet = (r, h) => { const g = new T.CylinderGeometry(r * .96, r * .72, h * .8, 6, 1).toNonIndexed(), t = new T.CylinderGeometry(r * .34, r * .96, h * .2, 6, 1).toNonIndexed(); g.translate(0, h * .4, 0); t.translate(0, h * .9, 0); g.computeVertexNormals(); t.computeVertexNormals(); return [g, t]; }; for (const [x, r, h, z, q] of [[0, .066, .54, 0, c], [.05, .042, .3, -.24, light(c, .35)], [-.05, .04, .24, .28, light(c, .2)], [.012, .034, .2, -.1, light(c, .5)]]) for (const g of facet(r, h)) sh.add(g, q, x, 0, 0, [1, 1, .72], [0, .5, z]); },
  carrot(k, sh, c) { k.add(turned([[0, 0], [.04, .004], [.058, .03], [.055, .12], [.056, .13], [.047, .24], [.048, .25], [.034, .4], [.035, .41], [.018, .53], [.008, .59], [0, .6]], 22), c); for (const [y, a, r] of [[.1, .4, .054], [.21, 2.2, .049], [.33, 4.1, .04], [.16, 5.2, .052], [.4, 1.3, .034]]) k.add(ball(1, 8), dark(c, .22), Math.sin(a) * r, y, Math.cos(a) * r, [.018, .003, .006], [0, a, 0]); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.add(ball(1, 10), i % 2 ? "#2fa85c" : "#4cc474", Math.sin(a) * .045, -.012, Math.cos(a) * .045, [.017, .055, .017], [Math.cos(a) * 1.25, 0, -Math.sin(a) * 1.25]); } },
  bread(k, sh, c) { k.add(pill(.056, .46, 18), c, 0, .29, 0, [1, 1, .85]); for (let i = 0; i < 5; i++) for (const z of [1, -1]) k.add(ball(1, 12), light(c, .62), 0, .1 + i * .095, z * .0415, [.012, .046, .011], [0, 0, .95]); },
  star(k, sh, c) { k.add(rod(.017, .03, .42, 14), light(c, .55), 0, .21, 0, [1, 1, .7]); sh.add(flat(SHAPES.star(5, .52), .26, .16), c, 0, .5, 0, .098); for (const [x, y, s] of [[.05, .3, .026], [-.05, .2, .022], [.044, .12, .017]]) sh.add(flat(SHAPES.star(5, .52), .3, .1), light(c, .3), x, y, .004, s, [0, 0, x * 4]); },
};
const HI = {
  bar(k, c) { k.add(pill(.021, .13, 12), c, 0, .072, 0, 1, [0, 0, Math.PI / 2]); for (const e of [-1, 1]) k.add(ball(.029, 12), light(c, .3), e * .083, .072, 0); },
  wings(k, c) { for (const e of [-1, 1]) for (let i = 0; i < 3; i++) k.add(ball(1, 12), i % 2 ? c : light(c, .35), e * (.05 + i * .017), .08 + i * .021, 0, [.052 - i * .006, .0145, .02], [0, 0, e * (.25 + i * .3)]); k.add(ball(.03, 12), light(c, .55), 0, .074, .008); },
  heart(k, c) { k.add(flat(SHAPES.heart(), .3, .16), c, 0, .066, 0, .066); },
  flower(k, c) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.add(ball(1, 12), i % 2 ? c : light(c, .28), Math.cos(a) * .048, .068 + Math.sin(a) * .048, 0, [.031, .031, .021]); } for (const z of [1, -1]) k.add(ball(.026, 12), "#ffc531", 0, .068, z * .016); },
  moon(k, c) { k.add(flat(SHAPES.moon(), .3, .12), c, 0, .085, 0, .072, [0, 0, Math.PI / 2]); },
};
const CH = {none() {}, star(k) { sign(k, "star", "#ffd45c", 0, 0, 0, .034); }, heart(k) { sign(k, "heart", "#ff5c93", 0, 0, 0, .032); }, bell(k) { k.add(turned([[0, .034], [.012, .032], [.021, .012], [.027, -.018], [.034, -.028], [0, -.028]], 16), "#ffc531"); k.add(ball(.0085, 8), "#8a5a1f", 0, -.034, 0); }, pom(k) { for (let i = 0; i < 26; i++) { const y = 1 - i / 25 * 2, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4; k.add(ball(.014, 7), i % 3 ? "#ff9ccf" : "#ffffff", Math.cos(a) * r * .025, y * .025, Math.sin(a) * r * .025); } }, bow(k) { for (const e of [-1, 1]) k.add(ball(1, 12), "#ff5c93", e * .023, 0, 0, [.024, .017, .011], [0, 0, e * .35]); k.add(ball(.0095, 10), "#ffffff", 0, 0, .006); }};

const done = (g, k, sh, glow) => { if (k.l.length) g.add(k.mesh(paint(.62), false)); if (sh.l.length) g.add(sh.mesh(paint(.2, {m: .06}), false)); return g; };
export function makeSword(o) {
  o = tidySword(o); const g = new T.Group(), k = new Clay(), sh = new Clay(), c = o.c || NATURAL[o.b], b = new Clay(), bs = new Clay(); BL[o.b](b, bs, c); k.join(b, 0, .088, 0); sh.join(bs, 0, .088, 0);
  k.add(pill(.021, .1, 12), dark(o.hc, .3), 0, 0, 0); for (let i = 0; i < 4; i++) k.add(ring(.0215, .0052, 16), light(o.hc, .25), 0, -.04 + i * .027, 0, 1, [Math.PI / 2 + .25, 0, 0]); k.add(ball(.03, 14), o.hc, 0, -.082, 0); HI[o.h](k, o.hc); done(g, k, sh);
  if (o.m !== "none") { const s = g.swing = new T.Group(), q = new Clay(); s.position.set(0, -.1, 0); for (let i = 0; i < 3; i++) q.add(ball(.0055, 6), "#fff1b8", 0, -.008 - i * .011, 0); const h = new Clay(); CH[o.m](h); q.join(h, 0, -.068, 0); s.add(q.mesh(paint(.35), false)); g.add(s); }
  g.len = .7; return g;
}
export function makeTool(id, sword) {
  if (id === "sword") return makeSword(sword); const g = new T.Group(), k = new Clay(), sh = new Clay();
  if (id === "hammer") {
    k.add(pill(.021, .46, 12), "#ffc531", 0, .16, 0); for (let i = 0; i < 4; i++) k.add(ring(.022, .005, 16), "#ff8a1f", 0, -.05 + i * .028, 0, 1, [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 5; i++) k.add(new T.TorusGeometry(.076, .022, 8, 24), i % 2 ? "#ff8a80" : "#e8392f", 0, .43, -.062 + i * .031); k.add(rod(.074, .074, .14, 24), "#c92a2a", 0, .43, 0, 1, [Math.PI / 2, 0, 0]);
    for (const e of [-1, 1]) { k.add(turned([[0, .058], [.07, .054], [.096, .036], [.1, .01], [.092, 0], [0, 0]], 26), "#ffd45c", 0, .43, e * .08, 1, [e * Math.PI / 2, 0, 0]); const f = new Clay(); sign(f, "smile", "#7a3a10", 0, 0, 0, .058); k.join(f, 0, .43, e * .139, 1, [0, e < 0 ? Math.PI : 0, 0]); } g.len = .55;
  }
  if (id === "bubbles") { sh.add(pill(.018, .3, 12), "#1fa6e0", 0, .07, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; sh.add(ball(.021, 10), i % 2 ? "#ff7ab8" : "#ffd45c", Math.cos(a) * .1, .34 + Math.sin(a) * .1, 0); } sh.add(ring(.1, .016, 30), "#1fa6e0", 0, .34, 0); const f = new T.Mesh(new T.CircleGeometry(.095, 28), new T.MeshBasicMaterial({color: "#c9f3ff", transparent: true, opacity: .38, side: T.DoubleSide, depthWrite: false})); f.position.y = .34; f.userData.own = 1; g.add(f); g.film = f; g.len = .45; }
  if (id === "feather") { const c = "#ff7ab8"; k.add(flat(plume(.082, .52), .006, .008), c, 0, .1, 0); k.add(flat(plume(.05, .4), .004, .003), light(c, .45), 0, .16, .0125); k.add(flat(plume(.05, .4), .004, .003), light(c, .45), 0, .16, -.0125); k.add(rod(.003, .012, .66, 8), "#fff6e4", 0, .24, .0); k.add(rod(.004, .004, .46, 6), "#fff6e4", 0, .34, .016); k.add(rod(.004, .004, .46, 6), "#fff6e4", 0, .34, -.016); for (let i = 0; i < 4; i++) k.add(ball(1, 9), i % 2 ? "#ffd1e6" : "#ff9ccf", (i - 1.5) * .02, .1, .008, [.012, .04, .012], [0, 0, (1.5 - i) * .6]); g.len = .6; }
  return done(g, k, sh);
}
/* faces +z, about half a metre across; the handle is behind */
export function makeShield(o) {
  o = tidyShield(o); const g = new T.Group(), k = new Clay(), c = o.c, R = .235; k.add(flat(OUT[o.s](), .1, .11), dark(c, .42), 0, 0, 0, R); k.add(flat(OUT[o.s](), .1, .06), c, 0, 0, .022, R * .82); k.add(flat(OUT[o.s](), .06, .03), light(c, .3), 0, 0, .031, R * .62);
  if (o.p !== "none") sign(k, o.p, c === "#f6f3ff" ? "#7b5cff" : c === "#ffc531" ? "#ffffff" : "#fff3c4", 0, o.s === "heart" ? .02 : 0, .048, R * .38);
  for (let i = 0; i < 6; i++) { if (o.s !== "round") break; const a = i / 6 * TAU + .52; k.add(ball(.0155, 10), "#ffe08a", Math.sin(a) * R * .95, Math.cos(a) * R * .95, .026, [1, 1, .6]); }
  k.add(ring(.05, .011, 18), dark(c, .5), 0, 0, -.045, [1, 1.3, 1]); g.add(k.mesh(paint(.5), false)); return g;
}
export const dropGear = (g) => { if (!g) return; g.removeFromParent(); g.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.userData.own) o.material.dispose(); } }); };
