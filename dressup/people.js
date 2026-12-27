/* Kids Quiz House dress-up: whole people in 3D, any age from 3 to 99, wearing any clothes from cloth.js.
   Other games can use this file as it is:
     import {makePerson, STARTERS} from "../dressup/people.js";
     const p = makePerson(S.people[0] || STARTERS[0], {calm}); scene.add(p.group);
     p.act("run"); every frame: p.update(dt);  leaving: p.dispose();
   One unit is one metre, the feet are at the origin, and they face +z. S.people is made by the dress-up game: please only read it there.
   The body itself is made of a tee and shorts, so nobody can ever be without clothes. Keep it that way. */
import {T, mat, put, ball, rod, pill, ring, deco, RAINBOW} from "../3d/kit.js";
import {Person, headShape, handOf} from "../3d/person.js";
import {wrap, row, bake, clothTexture, paintCloth, WARDROBE, findPiece, newPiece, slotOf, blend, mul, wand, stamp, loose} from "./cloth.js";
export {WARDROBE, findPiece, newPiece, slotOf};

export const AGE_MIN = 3, AGE_MAX = 99;
const lerpAt = (pts, x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = pts[i - 1], [c, d] = pts[i]; let k = (x - a) / (c - a); k = k * k * (3 - 2 * k) * .5 + k * .5; return b + (d - b) * k; } return pts[pts.length - 1][1]; };
export const ageWord = (a) => a < 5 ? "Little one" : a < 13 ? "Kid" : a < 20 ? "Teenager" : a < 60 ? "Grown-up" : "Grandparent";
const BODY = [[-.13, .02], [-.12, .28], [-.09, .42], [-.03, .62], [.06, .82], [.16, .92], [.3, .94], [.42, .92], [.56, .94], [.7, .97], [.8, .93], [.88, .78], [.94, .58], [1, .44]];
export function sizes(age) {
  const H = lerpAt([[3, .96], [7, 1.2], [10, 1.37], [13, 1.52], [16, 1.64], [20, 1.7], [62, 1.7], [80, 1.63], [99, 1.58]], age), hr = lerpAt([[3, .222], [7, .226], [13, .212], [20, .202], [99, .2]], age);
  const B = H - hr * 1.92, L = B * lerpAt([[3, .43], [7, .47], [13, .5], [20, .51]], age), Th = B - L - hr * .06, tr = lerpAt([[3, .128], [7, .134], [13, .15], [20, .172], [45, .182], [99, .178]], age);
  const armR = tr * .31, legR = tr * .42, arm = B * .5;
  const d = {age, H, hr, B, L, Th, tr, zs: .84, armR, legR, armA: arm * .5, armB: arm * .42, legA: (L - legR * .35) * .5, legB: (L - legR * .35) * .5, old: Math.max(0, (age - 62) / 37)};
  d.bodyR = (t) => { let i = 1; while (i < BODY.length - 1 && t > BODY[i][0]) i++; const [a, b] = BODY[i - 1], [c, e] = BODY[i], k = Math.max(0, Math.min(1, (t - a) / (c - a))); return (b + (e - b) * k) * tr; };
  d.zAt = (t) => { const k = Math.max(0, Math.min(1, (t + .02) / .4)); return .56 + (.84 - .56) * k * k * (3 - 2 * k); };
  return d;
}
export const SKINS = ["#fbe0c8", "#f1c39b", "#dea377", "#c68452", "#a0623c", "#7b4a2d", "#5b3421", "#b9e4ff", "#bdeeb6", "#d9c4ff"];
export const HAIR_COLOURS = ["#2b1d14", "#4d2c1a", "#7a4526", "#b5662e", "#e0b04f", "#f6dc8c", "#d8452b", "#ff7ab8", "#7b5cff", "#1fa6e0", "#17c1b4", "#f1eef6"];
export const HAIRS = [["short", "Short"], ["wavy", "Wavy"], ["bob", "Bob"], ["long", "Long"], ["pony", "Ponytail"], ["bunches", "Bunches"], ["buns", "Buns"], ["curly", "Curls"], ["braids", "Braids"], ["mini", "Mini braids with beads"], ["spiky", "Spiky"], ["none", "No hair"]];

class Face extends Person { makeBody() { this.body = new T.Group(); } }
/* a head shape with nothing drawn: for showing clothes on nobody */
class NoFace { constructor(ch) { this.root = new T.Group(); this.r = headShape(ch.t); } at(...a) { return Person.prototype.at.apply(this, a); } step() {} happy() {} surprise() {} }

/* ---------- hair, shaped to the head */
function cap(face, edge, vol, n = 64, m = 22, tex = null) {
  const pos = [], uv = [], idx = [], W = n + 1;
  for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
    const f = j / n * Math.PI * 2, k = i / m, th = .001 + edge(f) * k, x = Math.sin(th) * Math.sin(f), y = Math.cos(th), z = Math.sin(th) * Math.cos(f);
    const o = (typeof vol === "function" ? vol(f, th, k) : vol) * Math.sqrt(Math.max(0, 1 - Math.pow(k, 7))) + .004 - (k === 1 ? .03 : 0), q = face.at(x, y, z, o); pos.push(q.x, q.y, q.z); uv.push(j / n * 6, k * 3); if (i < m && j < n) { const a = i * W + j; idx.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal; for (let i = 0; i <= m; i++) { const a = i * W, b = a + n, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } for (let j = 0; j <= n; j++) N.setXYZ(j, 0, 1, 0);
  return g;
}
const bumpF = (a, c, w) => { let d = Math.abs(a - c) % (Math.PI * 2); if (d > Math.PI) d = Math.PI * 2 - d; return Math.exp(-(d * d) / w); };
const lineOf = (front, side, back) => (f) => { const c = Math.cos(f); return c > 0 ? side + (front - side) * Math.pow(c, 1.6) : side + (back - side) * Math.pow(-c, .8); };
export function makeHair(face, id, colour, swing, hatOn, beads = RAINBOW) {
  const g = new T.Group(), m = mat(colour, {r: .5}), dark = mat(mul(colour, .82), {r: .55}), strands = (n, a) => (f, th, k) => a * Math.cos(f * n) * k; if (id === "none") return g;
  const flat = hatOn ? .55 : 1, add = (geo, mm, x = 0, y = 0, z = 0, s = 1, p = g) => { const o = put(p, geo, mm, x, y, z, s); o.receiveShadow = true; return o; };
  const hang = (x, y, z, k = 1, rest = 0) => { const p = new T.Group(); p.userData.live = 1; p.position.set(x, y, z); g.add(p); swing.push((t, go) => { p.rotation.x = -.02 + go * .32 * k + Math.sin(t * (1.6 + go * 8) + x) * (.02 + go * .1) * k; p.rotation.z = rest + Math.sin(t * (1.3 + go * 4) + z) * (.02 + go * .05) * k; }); return p; };
  const plait = (p, n, r, bits, len = 1.5) => { for (let i = 0; i < n; i++) { const q = r * (1 - i / n * .35); for (const e of [-1, 1]) add(ball(1, 9), (i + (e > 0)) % 2 ? m : dark, e * q * .42, -i * r * len - (e > 0 ? r * .6 : 0), e * q * .16, [q * .78, q * .95, q * .8], p).rotation.z = e * .5; } const y = -n * r * len; bits.forEach((c, i) => add(ball(r * .62, 12), mat(c, {r: .2}), 0, y - i * r * 1.15, 0, 1, p)); add(ball(1, 10), m, 0, y - bits.length * r * 1.15 - r * .3, 0, [r * .5, r * .8, r * .5], p); };
  const curtain = (len, w, from, amp = .014) => { const o = add(wrap([[1.02, .62, .4], [1.13, .3, 1], [1.17 + w * .3, -.2, 1], [1.16 + w, -.2 - len * .5, 1], [1.08 + w, -.12 - len * .9, 1], [.98 + w, -.2 - len, 1], [.88 + w, -.14 - len, 1], [.92, -.3, 1], [.95, .3, .4]], {n: 60, zs: .98, from, to: Math.PI * 2 - from, wave: 26, amp}), m.two = m.two || twoSided(colour)); return o; };
  if (id === "short") { add(cap(face, (f) => lineOf(1.02, 1.42, 2.0)(f) + .05 * Math.cos(f * 7 + .6), (f, th, k) => (.13 + .06 * bumpF(f, .5, .5) + .02 * Math.cos(f * 11) * k) * flat), m); for (const [a, r] of [[-.5, .2], [-.1, .24], [.35, .22]]) { const p = face.at(Math.sin(a) * .75, .72, .72, .08); add(ball(1, 16), m, p.x, p.y, p.z, [r * 1.25, r * .62, r * .7]).rotation.set(.5, a, -.35); } }
  if (id === "wavy") { add(cap(face, (f) => lineOf(1.0, 1.62, 2.1)(f) + .09 * Math.cos(f * 5 + 1), (f, th, k) => (.16 + .05 * Math.cos(f * 6 + th * 5)) * flat), m); for (let i = 0; i < 5; i++) { const a = -.9 + i * .42, p = face.at(Math.sin(a), 1.05, Math.cos(a), .16); if (!hatOn) add(ball(1, 18), m, p.x, p.y, p.z, [.32, .2, .26]).rotation.z = -a * .6; } }
  if (id === "bob") { add(cap(face, (f) => lineOf(1.16, 1.5, 1.6)(f) + .02 * Math.cos(f * 22), (f, th, k) => (.13 + .012 * Math.cos(f * 26) * k) * flat), m); curtain(.55, .1, .86); }
  if (id === "long") { add(cap(face, (f) => lineOf(.92, 1.5, 1.6)(f) - .22 * bumpF(f, .25, .06), (f, th, k) => (.13 + .012 * Math.cos(f * 26) * k) * flat), m); curtain(1.5, .02, .98, .018); }
  const tight = () => add(cap(face, lineOf(.98, 1.38, 1.95), (f, th, k) => (.1 + .014 * Math.cos(f * 30) * k) * flat), m);
  if (id === "pony") { tight(); const p = hang(0, .92, -.62, 1.2); add(ring(.2, .08, 24), mat(beads[0], {r: .4}), 0, 0, -.06, 1, p).rotation.x = .5; add(wrap(row(12, (i) => [.16 + .3 * Math.sin(Math.min(1, i * 1.25) * Math.PI * .82), .1 - i * 1.55, 1, -.32 * Math.sin(i * 2.2)]), {n: 26, wave: 7, amp: .06}), m, 0, 0, -.1, 1, p); }
  if (id === "bunches") { tight(); for (const e of [-1, 1]) { const p = hang(e * 1.02, .42, -.2, 1, e * .28); add(ring(.16, .08, 22), mat(beads[e > 0 ? 1 : 0], {r: .4}), e * .06, 0, 0, 1, p).rotation.y = Math.PI / 2; add(wrap(row(11, (i) => [.12 + .3 * Math.sin(Math.min(1, i * 1.2) * Math.PI * .84), .14 - i * 1.0, 1]), {n: 24, wave: 6, amp: .07}), m, e * .24, 0, 0, 1, p); } }
  if (id === "buns") { tight(); if (!hatOn) for (const e of [-1, 1]) { add(ball(.4, 24), m, e * .68, .98, -.12, [1, .92, 1]); add(ring(.27, .07, 24), mat(beads[2], {r: .4}), e * .58, .78, -.1).rotation.set(Math.PI / 2, e * .55, 0); add(new T.TorusGeometry(.25, .05, 8, 24), dark, e * .72, 1.02, .2, [1, 1, .6]); } }
  if (id === "curly") { add(cap(face, lineOf(1.0, 1.55, 2.05), .16 * flat), m); let s = 3; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 74; i++) { const y = .95 - i / 74 * 1.35, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y)), x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > .3 && y < .56) continue; if (hatOn && y > .35) continue; const p = face.at(x, y, z, .15); add(ball(.2 + rnd() * .09, 10), rnd() > .25 ? m : dark, p.x, p.y, p.z); } }
  if (id === "braids") { tight(); for (const e of [-1, 1]) { const p = hang(e * .93, -.25, .12, .8, e * .1); plait(p, 6, .19, [beads[e > 0 ? 3 : 0], beads[5], beads[1]]); } }
  if (id === "mini") { add(cap(face, lineOf(.98, 1.42, 1.9), (f, th, k) => (.08 + .035 * Math.abs(Math.cos(f * 9))) * flat, 144, 22), m); for (let r = 0; r < 3; r++) { const p = hang(0, .1, 0, .55); for (let i = 0; i < 5; i++) { const a = 1.22 + (i * 3 + r) / 14 * (Math.PI * 2 - 2.44), q = new T.Group(); q.position.set(Math.sin(a) * 1.07, -.1, Math.cos(a) * 1.02); q.rotation.y = a; p.add(q); plait(q, 7, .115, [beads[(i + r) % 7], beads[(i + r + 3) % 7]], 1.45); } bake(p); } }
  if (id === "spiky") { add(cap(face, (f) => lineOf(1.0, 1.4, 1.95)(f) + .06 * Math.cos(f * 9), .11 * flat), m); if (!hatOn) for (let i = 0; i < 26; i++) { const y = .98 - i / 26 * .8, a = i * 2.39996, r = Math.sqrt(1 - y * y), x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > .72 && y < .45) continue; const p = face.at(x, y, z, .1), o = add(new T.ConeGeometry(.2, .5, 10), m, p.x, p.y, p.z); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(x, y + .55, z + .12).normalize()); } }
  bake(g); return g;
}
const twos = new Map(); function twoSided(c) { return mat(c, {r: .5, two: 1}); }

/* ---------- face paint, drawn in head units: eyes at (.36, -.05), cheeks at (.58, -.3), mouth at (0, -.5) */
const both = (x, fn) => { for (const s of [-1, 1]) { x.save(); x.scale(s, 1); fn(s); x.restore(); } };
const blob = (x, a, b, r, r2 = r, t = 0) => { x.beginPath(); x.ellipse(a, b, r, r2, t, 0, 7); x.fill(); };
const st = (x, kind, a, b, r, c) => { x.save(); x.translate(a, b); x.scale(.01, -.01); stamp(x, kind, 0, 0, r * 100, c); x.restore(); };
const curve = (x, w, c, p) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) x.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); x.stroke(); };
const lips = (x, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(-.2, -.47); x.quadraticCurveTo(-.08, -.4, 0, -.44); x.quadraticCurveTo(.08, -.4, .2, -.47); x.quadraticCurveTo(0, -.66, -.2, -.47); x.fill(); };
export const PAINTS = [
  ["sparkle", "Sparkle", "#c9a3ff", "#ff5c93", (x, c, d) => { both(x, () => { x.globalAlpha = .75; x.fillStyle = c; blob(x, .37, .05, .23, .2, -.1); x.globalAlpha = .55; x.fillStyle = d; blob(x, .6, -.31, .17, .13); x.globalAlpha = 1; for (const [a, b, r] of [[.56, .16, .035], [.64, .06, .025], [.42, .24, .03], [.68, -.12, .022]]) st(x, "star", a, b, r, "#ffffff"); }); lips(x, d); }],
  ["butterfly", "Butterfly", "#7b5cff", "#ff7ab8", (x, c, d) => { both(x, () => { x.fillStyle = c; x.beginPath(); x.moveTo(.06, -.05); x.bezierCurveTo(.12, .42, .8, .62, .82, .2); x.bezierCurveTo(.82, -.02, .6, -.1, .42, -.16); x.bezierCurveTo(.74, -.2, .7, -.52, .46, -.46); x.bezierCurveTo(.26, -.42, .1, -.25, .06, -.05); x.fill(); x.fillStyle = d; x.beginPath(); x.moveTo(.14, .0); x.bezierCurveTo(.22, .34, .7, .46, .7, .2); x.bezierCurveTo(.7, .04, .5, -.04, .36, -.14); x.bezierCurveTo(.24, -.16, .16, -.1, .14, 0); x.fill(); x.fillStyle = "#ffffff"; for (const [a, b, r] of [[.74, .26, .03], [.66, .37, .026], [.54, .43, .022], [.58, -.38, .028]]) blob(x, a, b, r); }); curve(x, .05, "#2b2340", [0, .22, 0, 0, 0, -.12]); }],
  ["tiger", "Tiger", "#ff8a1f", "#2b2340", (x, c, d) => { x.fillStyle = c; x.globalAlpha = .82; x.beginPath(); x.ellipse(0, -.06, .84, .66, 0, 0, 7); x.fill(); x.globalAlpha = 1; x.fillStyle = "#ffffff"; both(x, () => { blob(x, .36, .04, .2, .22); blob(x, .2, -.44, .26, .17); }); both(x, () => { for (const p of [[.78, .22, .62, .2, .56, .1], [.84, .02, .7, .02, .6, -.08], [.8, -.2, .66, -.18, .56, -.24]]) curve(x, .055, d, p); curve(x, .05, d, [.12, .52, .1, .4, .06, .3]); }); curve(x, .05, d, [0, .56, 0, .45, 0, .34]); x.fillStyle = "#ff7aa2"; blob(x, 0, -.24, .11, .08); }],
  ["cat", "Kitty", "#ff7aa2", "#2b2340", (x, c, d) => { x.fillStyle = c; x.beginPath(); x.moveTo(-.1, -.18); x.lineTo(.1, -.18); x.lineTo(0, -.31); x.closePath(); x.fill(); both(x, () => { for (const [a, b] of [[-.24, -.2], [-.32, -.33], [-.4, -.46]]) curve(x, .024, d, [.36, a, .55, (a + b) / 2 + .02, .76, b]); x.fillStyle = d; for (const [a, b] of [[.18, -.34], [.24, -.4], [.16, -.42]]) blob(x, a, b, .016); }); }],
  ["rainbow", "Rainbow", "#7fd0ff", "#ffffff", (x, c, d) => { RAINBOW.slice(0, 6).forEach((q, i) => { x.strokeStyle = q; x.lineWidth = .062; x.beginPath(); x.arc(0, -.34, .86 - i * .055, .32, Math.PI - .32); x.stroke(); }); both(x, () => { x.fillStyle = d; for (const [a, b, r] of [[.72, -.1, .1], [.62, -.15, .09], [.8, -.18, .09], [.7, -.2, .1]]) blob(x, a, b, r); }); }],
  ["stars", "Stars", "#ffc531", "#ffffff", (x, c, d) => { both(x, (s) => { st(x, "star", .62, -.28, .15, c); st(x, "star", .48, -.42, .06, d); st(x, "star", .74, -.06, .07, d); st(x, "star", .5, .3, .06, c); }); st(x, "star", 0, .4, .12, c); }],
  ["hearts", "Hearts", "#ff5c93", "#ffffff", (x, c, d) => { both(x, () => { st(x, "heart", .6, -.29, .13, c); st(x, "heart", .74, -.06, .055, c); st(x, "heart", .46, -.4, .045, c); }); lips(x, c); }],
  ["flowers", "Flowers", "#ff7ab8", "#2bb673", (x, c, d) => { curve(x, .035, d, [-.3, .42, -.62, .4, -.7, .08, -.76, -.2, -.56, -.38]); for (const [a, b, r, q] of [[-.3, .42, .11, c], [-.6, .3, .13, "#ffc531"], [-.72, .02, .1, c], [-.7, -.22, .12, "#c9a3ff"], [-.52, -.4, .09, c]]) st(x, "flower", a, b, r, q); x.fillStyle = d; for (const [a, b, t] of [[-.46, .42, .5], [-.72, .18, 1.4], [-.62, -.34, 2]]) blob(x, a, b, .07, .03, t); }],
  ["hero", "Hero mask", "#1fa6e0", "#ffc531", (x, c, d) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, .16); x.bezierCurveTo(.3, .34, .66, .34, .88, .24); x.bezierCurveTo(.84, -.12, .6, -.32, .36, -.28); x.bezierCurveTo(.2, -.26, .1, -.14, 0, -.12); x.bezierCurveTo(-.1, -.14, -.2, -.26, -.36, -.28); x.bezierCurveTo(-.6, -.32, -.84, -.12, -.88, .24); x.bezierCurveTo(-.66, .34, -.3, .34, 0, .16); x.fill(); x.fillStyle = "#ffffff"; both(x, () => blob(x, .36, -.04, .19, .2)); st(x, "star", 0, .3, .11, d); }],
  ["snow", "Snowflakes", "#7fd0ff", "#ffffff", (x, c, d) => { x.globalAlpha = .6; x.fillStyle = c; both(x, () => blob(x, .38, .06, .24, .2, -.1)); x.globalAlpha = 1; for (const [a, b, r] of [[-.62, -.26, .14], [.6, .28, .13], [.66, -.3, .09], [-.5, .32, .08], [0, .42, .1]]) for (let i = 0; i < 3; i++) { const q = i * Math.PI / 3; curve(x, .026, d, [a + Math.cos(q) * r, b + Math.sin(q) * r, a, b, a - Math.cos(q) * r, b - Math.sin(q) * r]); } }],
];
export const findPaint = (id) => PAINTS.find((p) => p[0] === id);
function makePaint(face, piece, own) {
  const def = findPaint(piece.id); if (!def) return null; const W = 512, Hh = 398, c = document.createElement("canvas"); c.width = W; c.height = Hh; const x = c.getContext("2d");
  x.setTransform(W / 1.8, 0, 0, -Hh / 1.4, W / 2, .62 * Hh / 1.4); def[4](x, piece.c, piece.c2); x.setTransform(1, 0, 0, 1, 0, 0);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.MeshStandardMaterial({map: t, transparent: true, roughness: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}); own.push(m);
  const n = 30, pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const a = -.9 + 1.8 * j / n, b = .62 - 1.4 * i / n, z = Math.sqrt(Math.max(.03, 1 - a * a * .93 - b * b * .93)), q = face.at(a, b, z, .008); pos.push(q.x, q.y, q.z); uv.push(j / n, 1 - i / n); if (i < n && j < n) { const k = i * (n + 1) + j; idx.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const o = new T.Mesh(g, m); o.receiveShadow = true; o.renderOrder = 1; return o;
}

/* ---------- the person */
const JOINTS = ["hips", "chest", "skirt", "head", "armL", "armR", "elbowL", "elbowR", "handL", "handR", "legL", "legR", "kneeL", "kneeR", "footL", "footR"], SLOTS = ["dress", "top", "bottom", "shoes", "hat", "neck", "back", "eyes", "hand"];
const FIELDS = ["t", "c", "e", "m", "ec"], sig = (p) => p ? JSON.stringify(p) : "";
const hex = (c) => /^#[0-9a-f]{6}$/i.test(c || "") ? c : c === "rainbow" ? "#ff7ab8" : "";
/* any hair the character maker or the salon knows, as the nearest one here */
export const hairLike = (h) => !h || h === "none" ? "none" : HAIRS.some((x) => x[0] === h) ? h : /mini|bead/i.test(h) ? "mini" : /braid|plait/i.test(h) ? "braids" : /pony/i.test(h) ? "pony" : /twobun|bunches|pigtail/i.test(h) ? "bunches" : /bun/i.test(h) ? "buns" : /afro|curl|coil|puff/i.test(h) ? "curly" : /knot/i.test(h) ? "buns" : /locs|cornrow/i.test(h) ? "mini" : /spik|mohawk/i.test(h) ? "spiky" : /bob/i.test(h) ? "bob" : /wav/i.test(h) ? "wavy" : /long|sleek|straight/i.test(h) ? "long" : "short";
const keyOf = (slot, p, w) => !p ? "" : sig(p) + (slot === "dress" ? [!!w.shoes, !!w.hat, !!w.eyes, !!w.hand] : slot === "top" ? (w.bottom || {}).id : slot === "bottom" ? loose(w.top) : "");
export class Figure {
  constructor(spec, {calm = false, shadow = true, bare = false} = {}) {
    this.bare = bare; this.calm = calm; this.shadow = shadow; this.group = new T.Group(); this.turn = new T.Group(); this.group.add(this.turn); this.t = Math.random() * 5; this.phase = 0; this.base = "idle"; this.now = null; this.go = 0; this.pace = 1; this.cur = {}; this.worn = {}; this.sigs = {}; this.J = {}; this.swing = {}; this.hairSwing = [];
    for (const j of JOINTS) this.J[j] = new T.Group(); const J = this.J; this.turn.add(J.hips); J.hips.add(J.chest, J.skirt, J.legL, J.legR); J.chest.add(J.head, J.armL, J.armR); for (const s of ["L", "R"]) { J["arm" + s].add(J["elbow" + s]); J["elbow" + s].add(J["hand" + s]); J["leg" + s].add(J["knee" + s]); J["knee" + s].add(J["foot" + s]); }
    this.set(spec);
  }
  /* show this person now. Only the parts that changed are made again. */
  set(spec) {
    const s = this.spec = spec, w = s.wear || {}, age = Math.max(AGE_MIN, Math.min(AGE_MAX, s.age || 7)), faceKey = FIELDS.map((f) => s[f]).join() + (s.t === "kid" || !s.t ? "" : (s.a || "")), newFace = faceKey !== this.faceKey, newBody = age !== this.age || handOf(s) !== this.skinC;
    if (newBody) { this.age = age; this.skinC = handOf(s); this.d = sizes(age); this.makeBody(); }
    if (newFace) { this.faceKey = faceKey; if (this.face) { this.J.head.remove(this.face.root); free(this.face.root); } this.face = new (this.bare ? NoFace : Face)({t: s.t || "kid", c: s.c, e: s.e || "round", m: s.m || "smile", ec: s.ec, hc: hex(s.hc) || "#4d2c1a", a: "none", oc: "#ffffff"}, this.calm); this.J.head.add(this.face.root); this.shade(this.face.root); }
    const d = this.d; this.J.head.scale.setScalar(d.hr);
    const hatOn = !!w.hat && !["crown", "bow", "blooms", "ears", "phones"].includes(w.hat.id) || (!w.hat && w.dress && ["dino", "pirate", "wizard"].includes(w.dress.id)), grey = s.hk ? 0 : Math.max(0, Math.min(1, (age - 52) / 22)), hc = blend(hex(s.hc) || "#4d2c1a", "#eceaf2", grey * .92), hairId = (s.t || "kid") === "kid" || s.h ? s.h || "none" : "none", hood = !w.hat && w.dress && w.dress.id === "dino", hk = [hood ? "none" : hairId, hc, hatOn, newFace].join();
    if (newFace || hk !== this.hairKey) { this.hairKey = [hood ? "none" : hairId, hc, hatOn, false].join(); if (this.hair) { this.J.head.remove(this.hair); free(this.hair); } this.hairSwing = []; this.hair = makeHair(this.face, hood ? "none" : hairId, hc, this.hairSwing, hatOn); this.J.head.add(this.hair); this.shade(this.hair); }
    for (const slot of SLOTS) {
const p = (slot === "top" || slot === "bottom") && w.dress ? null : w[slot], key = keyOf(slot, p, w); if (!newBody && key === this.sigs[slot]) continue;
      this.sigs[slot] = key; this.strip(slot); if (p) this.wear(slot, p);
    }
    const pt = w.paint || (w.dress && w.dress.id === "hero" && !w.eyes ? {id: "hero", c: w.dress.c, c2: w.dress.c2} : null), pk = sig(pt); if (newFace || pk !== this.paintKey) { this.paintKey = pk; if (this.paint) { this.J.head.remove(this.paint); this.paint.geometry.dispose(); this.paint.material.map.dispose(); this.paint.material.dispose(); this.paint = null; } if (pt && !this.bare) { this.paint = makePaint(this.face, pt, []); if (this.paint) this.J.head.add(this.paint); } }
    // the plain tee, shorts and socks show wherever nothing is worn over them
    const W = this.worn; this.under.top.forEach((o) => o.visible = !W.dress && !W.top); this.under.bottom.forEach((o) => o.visible = !W.dress && !W.bottom); this.under.feet.forEach((o) => o.visible = !W.shoes && !(W.dress && W.dress.k.shod));
    this.long = Math.max(0, ...Object.values(W).map((x) => x.k.long || 0)); this.lift = W.shoes ? W.shoes.k.lift || 0 : 0; this.roll = !!(W.shoes && W.shoes.k.roll); this.armUp = Object.values(W).some((x) => x.k.arm === "up"); this.armWand = Object.values(W).some((x) => x.k.arm === "wand"); this.uprights = Object.values(W).map((x) => x.k.upright).filter(Boolean);
    return this;
  }
  /* only the pattern or the drawing changed: paint the cloth again and keep the shape */
  repaint(slot, p) { const w = this.worn[slot]; if (!w || !w.k.f.map) return; paintCloth(w.k.f.map.userData.canvas.getContext("2d"), p); w.k.f.map.needsUpdate = true; this.sigs[slot] = keyOf(slot, p, this.spec.wear); }
  shade(o) { o.traverse((x) => { if (!this.shadow) x.castShadow = x.receiveShadow = false; }); }
  makeBody() {
    if (this.bodyBits) for (const o of this.bodyBits) { o.parent.remove(o); o.geometry.dispose(); }
    const d = this.d, J = this.J, skin = mat(this.skinC, {r: .62}), tee = mat("#ffffff", {r: .8}), short = mat("#9fb2d6", {r: .8}), sock = mat("#ffffff", {r: .85}), bits = this.bodyBits = [], add = (j, g, m, x, y, z, s) => { if (this.bare) { g.dispose(); return {}; } const o = put(J[j], g, m, x, y, z, s); o.receiveShadow = true; o.castShadow = this.shadow; bits.push(o); return o; };
    J.hips.position.y = d.L; J.chest.position.set(0, 0, 0); J.head.position.y = d.Th + d.hr * 1.0;
    // the torso is cloth, all the way up to the shoulders
    add("chest", wrap(row(10, (i) => [d.bodyR(.36 - i * .49), (.36 - i * .49) * d.Th, 0, 0, d.zAt(.36 - i * .49)]), {zs: d.zs}), short); add("chest", wrap(row(12, (i) => [d.bodyR(.87 - i * .53) + .001, (.87 - i * .53) * d.Th, 0, 0, d.zAt(.87 - i * .53)]), {zs: d.zs}), tee);
    add("chest", wrap([[d.hr * .3, d.Th * 1.0 + d.hr * .25], ...row(8, (i) => [d.bodyR(1 - i * .16) * .995, (1 - i * .16) * d.Th])], {zs: d.zs}), skin);
    this.under = {top: [], bottom: [], feet: []}; const u = this.under;
    u.top.push(add("chest", wrap(row(8, (i) => [d.bodyR(.985 - i * .4) + d.tr * .04, (.985 - i * .4) * d.Th]), {zs: d.zs}), tee));
    for (const [s, e] of [["L", -1], ["R", 1]]) {
      J["arm" + s].position.set(e * (d.bodyR(.82) + d.armR * .28), .845 * d.Th, 0); J["elbow" + s].position.y = -d.armA; J["hand" + s].position.y = -d.armB; J["leg" + s].position.set(e * d.bodyR(.1) * .5, 0, 0); J["knee" + s].position.y = -d.legA; J["foot" + s].position.y = -d.legB;
      add("arm" + s, pill(d.armR, d.armA, 16), skin, 0, -d.armA / 2, 0); add("elbow" + s, pill(d.armR * .94, d.armB * .85, 16), skin, 0, -d.armB * .45, 0); add("hand" + s, ball(d.armR * 1.22, 18), skin, 0, -d.armR * .3, 0, [.85, 1.1, 1]); add("hand" + s, ball(d.armR * .5, 12), skin, -e * d.armR * .5, -d.armR * .1, d.armR * .95);
      add("leg" + s, pill(d.legR, d.legA, 18), skin, 0, -d.legA / 2, 0); add("knee" + s, pill(d.legR * .86, d.legB * .86, 18), skin, 0, -d.legB * .47, 0);
      u.feet.push(add("foot" + s, ball(1, 20), sock, 0, d.legR * .22, d.legR * .55, [d.legR * .98, d.legR * .68, d.legR * 1.6]), add("knee" + s, wrap(row(4, (i) => [d.legR * .94, -d.legB * (.62 + i * .4)]), {n: 20}), sock));
      u.top.push(add("arm" + s, wrap([[d.armR * .3, d.armR * 1.2], [d.armR * .9, d.armR * .9], [d.armR * 1.2, d.armR * .3], [d.armR * 1.3, -d.armA * .5]], {n: 20}), tee)); u.bottom.push(add("leg" + s, wrap([[d.legR * .6, d.legR * .9], [d.legR * 1.1, d.legR * .3], [d.legR * 1.16, -d.legA * .3], [d.legR * 1.24, -d.legA * .72]], {n: 22, zs: 1.12}), short));
    }
    this.sigs = {};
  }
  strip(slot) { const w = this.worn[slot]; if (!w) return; for (const g of w.groups) { g.parent && g.parent.remove(g); free(g); } for (const m of w.k.own) { if (m.map) m.map.dispose(); m.dispose(); } delete this.worn[slot]; }
  wear(slot, p) {
    const def = findPiece(p.k + ":" + p.id); if (!def) return; const groups = {}, own = [], d = this.d, w = this.spec.wear || {};
    const tex = clothTexture(p), f = new T.MeshStandardMaterial({map: tex, roughness: p.p === "glitter" ? .35 : .78, metalness: p.p === "glitter" ? .15 : 0, side: T.DoubleSide}); own.push(f);
    const k = {d, p, f, g: mat(p.c2, {r: .7, two: 1}), u: d.tr, tile: d.tr * 2.1, own, swing: [], m: (c, o) => mat(c, {r: .7, ...o}), shoe: !!w.shoes, hat: !!w.hat, eyes: !!w.eyes, hand: !!w.hand, under: loose(w.top), tuck: !!(w.bottom && !w.dress && w.bottom.id !== "dungarees"), on: (j) => { if (!groups[j]) { groups[j] = new T.Group(); this.J[j].add(groups[j]); } return groups[j]; }, net: (c) => { const m = new T.MeshStandardMaterial({color: c, roughness: .8, transparent: true, opacity: .62, side: T.DoubleSide, depthWrite: false}); own.push(m); return m; }};
    def.make(k); if (k.hold === "wand") wand(k, k.g); k.shod = slot === "dress" && !!groups.footL;
    for (const j in groups) { const live = []; groups[j].traverse((o) => { if (o.userData.live) live.push(o); }); live.forEach((o) => { if (o.isGroup) bakeLive(o); }); bake(groups[j]); groups[j].userData.slot = slot; groups[j].traverse((o) => { o.userData.slot = slot; }); this.shade(groups[j]); }
    this.worn[slot] = {k, groups: Object.values(groups)};
  }
  /* what they are doing: idle, walk, run, jog, dance, sit, slide, float. Short ones go back by themselves: jump, wave, cheer, twirl, bounce, pose */
  act(name, secs) { const once = {jump: .9, wave: 1.9, cheer: 1.6, twirl: 1.15, bounce: 1.25, pose: 1.8}[name]; if (once) this.now = {name, t: 0, len: secs || once}; else { this.base = name; this.now = null; } if (once && this.face) this.face.happy((secs || once) + .3); return this; }
  update(dt) {
    dt = Math.min(dt, .06); const d = this.d, J = this.J, c = this.cur, calm = this.calm, n = this.now; this.t += dt; const t = this.t; let name = this.base, q = 0; if (n) { n.t += dt; q = n.t / n.len; if (q >= 1) this.now = null; else name = n.name; }
    const run = this.base === "run" || this.base === "jog", walk = this.base === "walk", moving = run ? 1 : walk ? .45 : 0; this.go += (moving - this.go) * Math.min(1, dt * 6); const spry = 1 - d.old * .3;
    this.phase += dt * this.pace * (run ? (this.roll ? 5.5 : 11.5 - d.L * 5) : walk ? 7.4 - d.L * 3 : 0) * spry; const a = this.phase, sw = Math.sin(a), cw = Math.cos(a), lf = 1 - .5 * Math.min(1, Math.max(0, this.long - .3) / .8);
    const p = {hy: 0, hx: 0, cx: d.old * .16, cy: 0, cz: 0, aLx: .05, aRx: .05, aLz: .16, aRz: .16, eL: -.18, eR: -.18, lL: 0, lR: 0, lLz: .02, lRz: .02, kL: 0, kR: 0, spin: 0, up: 0, hn: 0, ht: 0};
    const breathe = calm ? 0 : Math.sin(t * 1.7); p.aLz += breathe * .015; p.aRz += breathe * .015; p.cz = calm ? 0 : Math.sin(t * .8) * .012;
    if (moving) { const A = (run ? .92 : .5) * lf * spry * (this.roll ? .55 : 1), B = run ? .95 : .5; p.lL = sw * A; p.lR = -sw * A; p.kL = .12 + Math.max(0, -cw) * (run ? 1.15 : .6) * lf; p.kR = .12 + Math.max(0, cw) * (run ? 1.15 : .6) * lf; p.aLx = -sw * B; p.aRx = sw * B; p.eL = p.eR = run ? -1.25 : -.45; p.aLz = p.aRz = run ? .2 : .12; p.cx += run ? .13 : .05; p.cy = sw * .1; p.up = Math.abs(cw) * d.L * (run ? .11 : .035) * (this.roll ? .2 : 1); if (this.roll) { p.aLz = p.aRz = .7; p.eL = p.eR = -.35; } }
    if (name === "dance") { const b = Math.sin(t * 6.2), e = Math.sin(t * 3.1); p.up = Math.abs(b) * d.L * .06; p.cz = e * .13; p.cy = b * .14; p.aLx = -1.3 + b * .5; p.aRx = -1.3 - b * .5; p.aLz = p.aRz = .55; p.eL = p.eR = -1.1; p.lL = Math.max(0, e) * -.35; p.lR = Math.max(0, -e) * -.35; p.kL = Math.max(0, e) * .7; p.kR = Math.max(0, -e) * .7; p.ht = e * .14; }
    if (name === "sit" || name === "slide") { p.hy = -d.L + d.legR * 1.15; p.lL = p.lR = -1.42; p.lLz = p.lRz = .09; p.kL = p.kR = name === "sit" ? .5 : .1; p.cx = name === "slide" ? -.12 : .02; if (name === "slide") { p.aLz = p.aRz = 2.45 + Math.sin(t * 9) * .1; p.eL = p.eR = -.2; } else { p.aLx = p.aRx = -.5; p.eL = p.eR = -.5; } }
    if (name === "float") { p.up = d.L * .3 + Math.sin(t * 1.6) * .05; p.lL = -.25 + Math.sin(t * 1.4) * .15; p.lR = .2 - Math.sin(t * 1.4) * .15; p.kL = .5; p.kR = .4; p.aLz = p.aRz = 1.1 + Math.sin(t * 1.6) * .15; }
    const ease = (x) => x * x * (3 - 2 * x);
    if (name === "jump" || name === "bounce") { const h = Math.sin(q * Math.PI), big = name === "bounce"; p.up = h * (big ? .75 : .32) * (.6 + d.H * .35) * (calm ? .4 : 1); p.aLz = p.aRz = .4 + h * 2.1; p.aLx = p.aRx = 0; p.eL = p.eR = -.2; p.lL = -h * .7; p.lR = h * .5; p.kL = h * 1.2; p.kR = h * .7; if (big && !calm) p.spin = ease(q) * Math.PI * 2; }
    if (name === "cheer") { const b = Math.abs(Math.sin(t * 8)); p.up = b * .07; p.aLz = p.aRz = 2.5 + Math.sin(t * 16) * .14; p.eL = p.eR = -.25; p.lL = p.lR = 0; p.kL = p.kR = 0; }
    if (name === "wave") { const e = Math.min(1, Math.min(q, 1 - q) * 6); p.aRz = .16 + 2.35 * e; p.aRx = 0; p.eR = -.2; p.ew = Math.sin(t * 13) * .45 * e; p.ht = -.1 * e; }
    if (name === "pose") { const e = Math.min(1, Math.min(q, 1 - q) * 6); p.aLz = .16 + .75 * e; p.eL = -.18; p.el = 1.6 * e; p.aRz = .16 + 2.4 * e; p.cz = -.09 * e; p.lR = -.1 * e; p.lRz = .16 * e; p.ht = .12 * e; }
    if (name === "twirl") { p.aLz = p.aRz = 1.05; p.eL = p.eR = -.3; p.lL = 0; p.lR = 0; p.kL = .9 * Math.sin(q * Math.PI); p.lL = -.5 * Math.sin(q * Math.PI); p.up = .04; p.spin = calm ? 0 : ease(q) * Math.PI * 2; this.flare = 1; } else this.flare = Math.max(0, (this.flare || 0) - dt * 2.5);
    if (this.armUp && name !== "cheer" && name !== "slide") { p.aRx = -1.15; p.aRz = .42; p.eR = -.95; p.ew = 0; }
    if (this.armWand && (name === "idle" || moving) && !n) { p.aRx = -.55; p.aRz = .3; p.eR = -1.35; }
    const f = 1 - Math.exp(-dt * (moving || n ? 16 : 9)); for (const k in p) c[k] = k === "spin" ? p.spin : c[k] === undefined ? p[k] : c[k] + (p[k] - c[k]) * f; if (p.ew === undefined) c.ew = (c.ew || 0) * (1 - f); if (p.el === undefined) c.el = (c.el || 0) * (1 - f);
    this.turn.rotation.y = c.spin; J.hips.position.y = d.L + c.hy + c.up + this.lift; J.chest.rotation.set(c.cx, c.cy, c.cz); J.head.rotation.set(-c.cx * .8, -c.cy * .7, c.ht);
    J.armL.rotation.set(c.aLx, 0, -c.aLz); J.armR.rotation.set(c.aRx, 0, c.aRz); J.elbowL.rotation.set(c.eL, 0, c.el || 0); J.elbowR.rotation.set(c.eR, 0, c.ew || 0); J.legL.rotation.set(c.lL, 0, -c.lLz); J.legR.rotation.set(c.lR, 0, c.lRz); J.kneeL.rotation.x = c.kL; J.kneeR.rotation.x = c.kR; J.footL.rotation.x = Math.max(-.4, -(c.lL + c.kL) * .45); J.footR.rotation.x = Math.max(-.4, -(c.lR + c.kR) * .45);
    const g = this.go, fl = this.flare || 0; J.skirt.rotation.set(g * .07 * (this.long > .9 ? .4 : 1) + (name === "sit" || name === "slide" ? -.9 : 0), 0, calm ? 0 : Math.sin(a) * g * .05 + Math.sin(t * 1.2) * .008); J.skirt.scale.set(1 + fl * .28 + g * .05, 1 - fl * .12, 1 + fl * .28 + g * (.16 + .14 * Math.min(1, this.long)));
    for (const s in this.worn) for (const fn of this.worn[s].k.swing) fn(calm ? 0 : t, calm ? 0 : g); for (const fn of this.hairSwing) fn(calm ? 0 : t, calm ? 0 : Math.min(1, g + fl));
    this.face.step(dt);
    if (this.uprights.length) { this.group.updateWorldMatrix(true, true); const Q = this.Q = this.Q || new T.Quaternion(), R = this.R = this.R || new T.Quaternion(), E = this.E = this.E || new T.Quaternion(); this.group.getWorldQuaternion(R); for (const u of this.uprights) { E.copy(u.quaternion); u.parent.getWorldQuaternion(Q).invert(); u.quaternion.copy(Q).multiply(R).multiply(E); } }
  }
  get height() { return this.d.H; }
  dispose() { for (const s of Object.keys(this.worn)) this.strip(s); if (this.paint) { this.paint.material.map.dispose(); this.paint.material.dispose(); } free(this.group); this.group.parent && this.group.parent.remove(this.group); }
}
function bakeLive(o) { const kids = o.children.filter((c) => c.isMesh && !c.userData.live); if (kids.length > 1) { const g = new T.Group(); kids.forEach((k) => g.add(k)); o.add(g); const L = o.userData.live; bake(g); } }
function free(root) { root.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
export const makePerson = (spec, o) => new Figure(spec, o);

/* ---------- people to start with */
const W = (...l) => { const w = {}; for (const [kind, id, c, c2, p] of l) { const n = kind === "paint" ? {k: "paint", id, c: findPaint(id)[2], c2: findPaint(id)[3]} : newPiece(kind, id); if (c) n.c = c; if (c2) n.c2 = c2; if (p) n.p = p; w[kind === "paint" ? "paint" : slotOf(kind, id)] = n; } return w; };
const who = (id, name, g, age, c, h, hc, e, m, wear) => ({id, name, g, age, t: "kid", c, h, hc, e, m, wear});
export const STARTERS = [
  who("s_tilly", "Tilly", "girl", 7, "#c68452", "mini", "#2b1d14", "sparkle", "grin", W(["dress", "party"], ["shoes", "sparkle"])),
  who("s_arlo", "Arlo", "boy", 9, "#fbe0c8", "wavy", "#b5662e", "round", "smile", W(["top", "hoodie", "#2bb673"], ["bottom", "jeans"], ["shoes", "trainers"])),
  who("s_meera", "Meera", "girl", 34, "#a0623c", "long", "#2b1d14", "happy", "smile", W(["dress", "lehenga"], ["shoes", "sandals"], ["hat", "blooms"])),
  who("s_bo", "Bo", "boy", 4, "#7b4a2d", "curly", "#2b1d14", "round", "oh", W(["costume", "dino"])),
  who("s_skye", "Skye", "girl", 15, "#f1c39b", "pony", "#ff7ab8", "wink", "smile", W(["top", "jacket"], ["bottom", "tutu", "#7b5cff"], ["shoes", "skates"])),
  who("s_pop", "Pop", "boy", 72, "#dea377", "short", "#4d2c1a", "happy", "smile", W(["top", "jumper", "#1fa6e0", "#ffffff", "zigzag"], ["bottom", "wide", "#a86b3c"], ["shoes", "trainers", "#ffc531"], ["extra", "specs"])),
  who("s_juno", "Juno", "girl", 28, "#5b3421", "buns", "#7b5cff", "sparkle", "grin", W(["bottom", "dungarees"], ["top", "tee", "#ff7ab8", "#ffffff", "stripes"], ["shoes", "wellies", "#17c1b4"])),
  who("s_ravi", "Ravi", "boy", 41, "#a0623c", "short", "#2b1d14", "round", "grin", W(["top", "kurta"], ["bottom", "wide", "#ffffff"], ["shoes", "sandals"])),
];
export const START_HAIR = {girl: "bunches", boy: "short"};
export const freshPerson = (g = "girl", age = 7) => ({id: Date.now().toString(36), name: "", g, age, t: "kid", c: "#dea377", h: START_HAIR[g], hc: "#4d2c1a", e: "round", m: "smile", wear: {}});
