/* The monsters of Monster Wood: nine silly cartoon grumps, all made up for this game. They're soft, clumsy and a bit cross, never frightening: no sharp teeth, no blood, nobody gets hurt.
   new Beast("sock", {calm}) has .g for the scene (feet at the origin, facing +z), .step(dt), .mood(name), .r how wide, .h how tall. Bopped ones vanish in a puff and go home to bed; tickled ones laugh and make friends. */
import {T, Clay, paint, ball, rod, pill, ring, turned as lathe, flat, SHAPES, TAU, rope} from "../bakery/clay.js";
/* a turned shape always shows its outside, whichever end it was written from */
const turned = (p, n) => lathe(p[0][1] > p[p.length - 1][1] ? [...p].reverse() : p, n);
const mix = (a, b, k) => "#" + new T.Color(a).lerp(new T.Color(b), k).getHexString(), dark = (c, k = .28) => mix(c, "#1d1440", k), light = (c, k = .35) => mix(c, "#ffffff", k);
const V = (x, y, z) => new T.Vector3(x, y, z), INK = "#2b1b4d";
const tube = (pts, r, n = 14, m = 7) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p))), n, r, m);
const golden = (n, fn) => { for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; fn(Math.sin(a) * r, y, Math.cos(a) * r, i); } };

/* id: name, how it's talked about, size, and make(): body clay plus where the face, feet and arms go. eyes: [half gap, y, z, r]; mouth: [y, z, size]; feet: [half gap, z, size, colour]; arms: [x, y, z, length, colour] */
export const KINDS = {
  berry: {n: "Grumbleberry", h: .98, r: .46, puff: "#a889ff", make(k) {
    const c = "#6b46d6"; k.add(ball(.36, 22), dark(c, .2), 0, .5, 0); golden(54, (x, y, z, i) => { if (z > .62 && Math.abs(x) < .56 && y < .5 && y > -.62) return; k.add(ball(.108, 11), i % 3 ? c : light(c, .16), x * .355, .5 + y * .355, z * .355); });
    k.add(ball(1, 22), light(c, .3), 0, .47, .2, [.29, .29, .25]); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.add(ball(1, 12), i % 2 ? "#3fae5f" : "#58c777", Math.sin(a) * .17, .9, Math.cos(a) * .17, [.075, .03, .16], [Math.cos(a) * .12, a, 0]); } k.add(tube([[0, .88, 0], [.01, .98, 0], [.07, 1.06, .01]], .028), "#2f8a4c");
    return {eyes: [.125, .57, .425, .098], mouth: [.37, .452, .8], feet: [.17, .05, 1, "#ff8a1f"], arms: [.4, .46, .08, .2, c], hand: "#ff8a1f"}; }},
  sock: {n: "Sock Snapper", h: 1.12, r: .38, puff: "#ffb0a0", make(k, x) {
    /* a stripy sock that lost its other half. The toe is its mouth */
    const A = "#ff6b57", B = "#fff3da"; for (let i = 0; i < 7; i++) k.add(new T.TorusGeometry(.125, .062, 12, 26), i % 2 ? B : A, 0, .22 + i * .092, -.05 + Math.sin(i * .5) * .02, [1.25, 1.1, 1], [Math.PI / 2, 0, 0]); k.add(rod(.15, .15, .6, 20), A, 0, .48, -.04, [1.2, 1, 1.05]);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; k.add(pill(.026, .08, 8), i % 2 ? "#17b3a6" : light("#17b3a6"), Math.sin(a) * .2, .17, Math.cos(a) * .19 - .04); }
    k.add(ball(1, 22), "#17b3a6", 0, .9, -.09, [.235, .21, .2]); const jaw = new Clay(); jaw.add(ball(1, 20), "#17b3a6", 0, 0, .26, [.19, .065, .17]); jaw.add(ball(1, 20), B, 0, -.004, .1, [.215, .068, .23]); jaw.add(ball(1, 16), "#c92a50", 0, .034, .16, [.165, .036, .2]); jaw.add(ball(1, 14), "#ff8fb0", 0, .062, .19, [.085, .02, .13]); x.jaw = {c: jaw, at: [0, .8, 0]};
    k.add(ball(1, 22), B, 0, .95, .1, [.235, .13, .25]); k.add(ball(1, 22), "#17b3a6", 0, .945, .28, [.2, .115, .16]); for (const e of [-1, 1]) k.add(ball(1, 10), "#ffffff", e * .07, .862, .37, [.026, .034, .02]);
    return {eyes: [.115, 1.075, .12, .092], brow: .09, mouth: null, feet: [.13, .03, .9, "#17b3a6"], arms: null}; }},
  dust: {n: "Dust Grump", h: .98, r: .46, puff: "#cfc8e8", make(k) {
    const c = "#a79bd0"; k.add(ball(.34, 20), c, 0, .46, 0); let s = 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; golden(96, (x, y, z, i) => { if (z > .66 && Math.abs(x) < .58 && y < .52 && y > -.6) return; const q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(x + (rnd() - .5) * .6, y - .25 + (rnd() - .5) * .5, z + (rnd() - .5) * .6).normalize()); k.add(ball(1, 7), i % 3 === 0 ? light(c, .3) : i % 3 === 1 ? c : dark(c, .1), x * .35, .46 + y * .35, z * .35, [.062, .125, .062], q); });
    k.add(ball(1, 20), light(c, .42), 0, .44, .19, [.27, .27, .23]); for (const e of [-1, 1]) { k.add(ball(1, 14), c, e * .16, .92, -.02, [.075, .2, .06], [0, 0, -e * .3]); k.add(ball(1, 12), "#ffb3cf", e * .165, .92, .028, [.04, .135, .03], [0, 0, -e * .3]); }
    /* things it picked up under the sofa */
    k.add(rod(.055, .055, .02, 18), "#ff5c7a", .3, .66, .2, 1, [1.1, 0, -.7]); for (const [a, b] of [[-.012, -.012], [.012, .012]]) k.add(ball(.009, 6), "#ffffff", .315 + a, .672 + b, .222); k.add(pill(.024, .15, 9), "#1fa6e0", -.32, .62, .14, 1, [.5, 0, .8]); k.add(new T.ConeGeometry(.024, .05, 9), light("#1fa6e0"), -.396, .7, .17, 1, [.5, 0, .8]);
    return {eyes: [.12, .54, .405, .096], mouth: [.35, .425, .78], feet: [.16, .05, .95, "#7a6bb0"], arms: null}; }},
  kettle: {n: "Kettle Boo", h: 1.0, r: .5, puff: "#e6fbff", spit: "steam", make(k, x) {
    const c = "#1fa99c", w = "#ffd45c"; k.add(turned([[0, .16], [.22, .165], [.35, .26], [.395, .42], [.35, .6], [.24, .7], [.2, .715], [0, .715]], 34), c); k.add(ring(.212, .02, 30), w, 0, .715, 0, 1, [Math.PI / 2, 0, 0]); k.add(ring(.385, .013, 40), light(c, .5), 0, .5, 0, 1, [Math.PI / 2, 0, 0]); for (let i = 0; i < 9; i++) { const a = 1.0 + i / 8 * (TAU - 2); k.add(ball(1, 9), light(c, .5), Math.sin(a) * .392, .42, Math.cos(a) * .392, [.024, .036, .012], [0, a, 0]); }
    k.add(tube([[.32, .4, .02], [.47, .43, .03], [.5, .6, .03], [.6, .7, .03]], .06, 16, 10), c); k.add(ring(.06, .017, 18), w, .612, .715, .03, 1, [1.1, 0, -.8]); k.add(tube([[-.34, .58, 0], [-.5, .62, 0], [-.58, .46, 0], [-.5, .3, 0], [-.35, .28, 0]], .034, 20, 9), w);
    const lid = new Clay(); lid.add(turned([[0, .1], [.09, .092], [.18, .04], [.205, 0], [0, 0]], 28), light(c, .16)); lid.add(ball(.048, 14), "#ff7ab8", 0, .135, 0); x.lid = {c: lid, at: [0, .725, 0]};
    return {eyes: [.125, .52, .335, .098], mouth: [.33, .355, .82], feet: [.17, .04, 1, w], arms: null}; }},
  cone: {n: "Pricklecone", h: .92, r: .42, puff: "#e9b98a", roll: 1, make(k) {
    const c = "#b06a35"; k.add(turned([[0, .1], [.2, .13], [.31, .28], [.32, .42], [.25, .62], [.12, .8], [0, .88]], 26), dark(c, .3)); const R = (y) => .33 * Math.sin(Math.min(1, .17 + (y - .1) / .8 * .86) * Math.PI) ** .72; for (let j = 0; j < 8; j++) { const y = .17 + j * .092, n = Math.max(5, Math.round(R(y) * 36)); for (let i = 0; i < n; i++) { const a = (i + (j % 2) * .5) / n * TAU, z = Math.cos(a); if (z > .55 && y < .66 && y > .2) continue; const q = new T.Quaternion().setFromEuler(new T.Euler(-.95, 0, 0)).premultiply(new T.Quaternion().setFromEuler(new T.Euler(0, a, 0))); k.add(ball(1, 9), (i + j) % 3 ? c : light(c, .24), Math.sin(a) * R(y) * 1.03, y, z * R(y) * 1.03, [.066, .1, .034], q); } }
    k.add(ball(1, 20), "#f3d3a4", 0, .44, .15, [.235, .24, .2]); k.add(tube([[0, .86, 0], [0, .93, 0], [-.05, .98, 0]], .022), "#7a4526"); for (const e of [-1, 1]) k.add(ball(1, 10), "#4cb56a", e * .07 - .03, .96, 0, [.075, .025, .035], [0, 0, e * .5]);
    return {eyes: [.105, .53, .32, .088], mouth: [.36, .345, .7], nose: ["#7a4526", .045, .44, .355], feet: [.14, .04, .9, "#7a4526"], arms: [.3, .42, .1, .13, "#f3d3a4"]}; }},
  brolly: {n: "Flapbrella", h: .9, r: .5, puff: "#ffd0e6", fly: 1.0, make(k, x) {
    /* a grumpy umbrella that thinks it's a bat: eight panels, and the crook is its tail */
    const A = "#e0457b", B = "#ffc531"; k.add(ball(1, 24), A, 0, .42, 0, [.25, .235, .235]); k.add(rod(.013, .013, .5, 10), "#7a4526", 0, .06, 0); k.add(tube([[0, -.17, 0], [0, -.25, 0], [.03, -.3, 0], [.08, -.3, 0], [.1, -.25, 0]], .021, 14, 9), "#7a4526"); k.add(pill(.012, .07, 8), "#7a4526", 0, .71, 0); k.add(ball(.024, 10), B, 0, .765, 0);
    x.wing = (e) => { const q = new Clay(), n = 3; for (let i = 0; i < n; i++) { const s = new T.Shape(), a0 = -.62 + i * .42, a1 = a0 + .42, L = .56, P = (a, r) => [Math.cos(a) * r, Math.sin(a) * r]; s.moveTo(0, 0); s.lineTo(...P(a0, L)); s.quadraticCurveTo(...P((a0 + a1) / 2, L * .76), ...P(a1, L)); s.closePath(); q.add(flat(s, .016, .008), i % 2 ? B : A, 0, 0, 0, [e, 1, 1]); q.add(ball(.019, 8), "#fff3da", e * P(a0, L)[0], P(a0, L)[1], 0); } q.add(ball(.019, 8), "#fff3da", e * Math.cos(.64) * .56, Math.sin(.64) * .56, 0); return {c: q, at: [e * .17, .46, 0]}; };
    for (let i = 0; i < 5; i++) { const a = -.95 + i * .475; k.add(ball(1, 10), i % 2 ? B : light(A, .12), Math.sin(a) * .2, .62, Math.cos(a) * .15, [.066, .05, .056]); } for (const e of [-1, 1]) k.add(new T.ConeGeometry(.06, .13, 10), A, e * .13, .67, 0, 1, [0, 0, -e * .35]);
    return {eyes: [.1, .47, .205, .085], mouth: [.32, .228, .64], feet: null, arms: null}; }},
  toast: {n: "Toast Grump", h: 1.0, r: .42, puff: "#ffe0a8", make(k) {
    const S = (w) => { const s = new T.Shape(), b = w; s.moveTo(-.3 * b, 0); s.lineTo(-.3 * b, .42 * b); s.bezierCurveTo(-.5 * b, .48 * b, -.43 * b, .8 * b, -.16 * b, .72 * b); s.quadraticCurveTo(0, .78 * b, .16 * b, .72 * b); s.bezierCurveTo(.43 * b, .8 * b, .5 * b, .48 * b, .3 * b, .42 * b); s.lineTo(.3 * b, 0); s.quadraticCurveTo(0, -.03 * b, -.3 * b, 0); return s; };
    k.add(flat(S(1), .12, .045), "#b5702f", 0, .15, 0); k.add(flat(S(.86), .13, .03), "#f4cf92", 0, .195, .024); k.add(flat(S(.86), .02, .012), "#f4cf92", 0, .195, -.1);
    /* butter hat, melting a little */
    k.add(flat((() => { const s = new T.Shape(); s.moveTo(-.12, -.05); s.lineTo(.12, -.05); s.lineTo(.12, .05); s.lineTo(-.12, .05); s.closePath(); return s; })(), .15, .03), "#ffe45c", .05, .97, 0, 1, [0, .3, -.12]); for (const [x, y, r] of [[-.02, .88, .05], [.12, .87, .042], [.13, .8, .03]]) k.add(ball(1, 12), "#ffd23f", x, y, .105, [r, r * 1.25, .03]); for (const [x, y] of [[-.2, .3], [.21, .36], [.15, .24], [-.14, .22], [-.24, .7], [.26, .66]]) k.add(ball(1, 8), "#dda65c", x, y, .115, [.022, .016, .008]);
    return {eyes: [.115, .62, .125, .092], mouth: [.42, .135, .8], feet: [.15, .02, .95, "#e8392f"], arms: [.36, .44, .02, .2, "#b5702f"], hand: "#e8392f"}; }},
  clock: {n: "Alarm Cluck", h: 1.12, r: .42, puff: "#bfe9ff", make(k, x) {
    /* an alarm clock that thinks it's a rooster */
    const c = "#1f8fd6"; k.add(rod(.33, .33, .26, 40), c, 0, .55, 0, 1, [Math.PI / 2, 0, 0]); for (const z of [.13, -.13]) k.add(ring(.32, .032, 40), "#ffd45c", 0, .55, z); k.add(rod(.29, .29, .02, 36), "#fffaf0", 0, .55, .138, 1, [Math.PI / 2, 0, 0]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.add(ball(1, 8), i % 3 ? "#8fb9dc" : c, Math.sin(a) * .25, .55 + Math.cos(a) * .25, .15, i % 3 ? [.012, .012, .008] : [.02, .02, .01]); }
    const bells = new Clay(); for (const e of [-1, 1]) { bells.add(turned([[0, .095], [.06, .085], [.1, .045], [.112, 0], [0, 0]], 22), "#ffd45c", e * .19, 0, 0, 1, [0, 0, -e * .5]); bells.add(ball(.022, 9), "#e8392f", e * .24, .095, 0); } x.bells = {c: bells, at: [0, .85, 0]}; for (const [y, z, r] of [[.93, .06, .07], [.99, 0, .085], [.95, -.07, .07]]) k.add(ball(1, 14), "#e8392f", 0, y, z, [.034, r, r]);
    for (const e of [-1, 1]) k.add(ball(1, 12), "#ff6b57", e * .035, .335, .16, [.034, .062, .022]); for (let i = 0; i < 4; i++) k.add(ball(1, 12), ["#ff7ab8", "#ffc531", "#2bb673", "#7b5cff"][i], (i - 1.5) * .07, .66 + Math.abs(i - 1.5) * -.05, -.26, [.036, .17, .05], [-.5, 0, -(i - 1.5) * .32]);
    return {eyes: [.108, .62, .165, .09], beak: ["#ff8a1f", .47, .2], mouth: null, feet: [.14, .06, 1, "#ff8a1f"], arms: [.33, .5, 0, .13, "#ffd45c"]}; }},
  mumble: {n: "Big Mumble", h: 1.72, r: .85, big: 1, puff: "#b9dca6", make(k) {
    /* a mossy hill who was having a nap */
    const c = "#7f8aa8", m = "#5fb56a"; const lump = (r, x, y, z, s) => k.add(new T.IcosahedronGeometry(r, 3), c, x, y, z, s); lump(.66, 0, .76, 0, [1.08, 1, .96]); lump(.36, -.5, .5, .06, 1); lump(.36, .5, .5, .06, 1); lump(.4, .2, 1.12, -.12, 1); k.add(ball(1, 26), light(c, .22), 0, .72, .3, [.46, .42, .38]); golden(40, (x, y, z, i) => { if (y < .18 || (z > .42 && y < .72)) return; k.add(ball(1, 12), i % 3 ? m : light(m, .22), x * .63, .8 + y * .585, z * .57, [.24, .16, .23]); });
    for (let i = 0; i < 9; i++) { const a = -1.1 + i * .275; k.add(ball(1, 9), i % 2 ? m : light(m, .2), Math.sin(a) * .6, 1.13 - Math.abs(i - 4) * .018, Math.cos(a) * .52, [.065, .1 + (i % 3) * .03, .05]); }
    for (const [x, y, z, q] of [[-.3, 1.42, .1, "#ff7ab8"], [.08, 1.5, .16, "#ffd45c"], [.4, 1.38, 0, "#ffffff"], [-.05, 1.46, -.25, "#c9a3ff"]]) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.add(ball(.045, 9), q, x + Math.sin(a) * .055, y, z + Math.cos(a) * .055, [1, .5, 1]); } k.add(ball(.036, 9), "#ffb648", x, y + .018, z); } k.add(rod(.05, .065, .2, 12), "#fff3da", .3, 1.52, .16); k.add(turned([[0, .13], [.09, .11], [.17, .03], [.17, 0], [0, .0]], 22), "#7b5cff", .3, 1.6, .16); for (const [a, b] of [[.05, .1], [-.08, .06], [.02, -.09]]) k.add(ball(.022, 8), "#ffffff", .3 + a, 1.695, .16 + b, [1, .5, 1]);
    return {eyes: [.19, .93, .56, .125], mouth: [.62, .665, 1.35], nose: [light(c, .05), .1, .78, .69], feet: [.32, .1, 1.9, dark(c, .12)], arms: [.78, .72, .12, .34, c], hand: dark(c, .1), wide: 1.9}; }},
};
export const NIGHT = ["berry", "sock", "dust", "kettle", "cone", "brolly"], MORNING = ["toast", "clock"], ALL = Object.keys(KINDS);

/* ---------- shapes that every monster shares are only made once */
let kept = {}; const once = (key, make) => kept[key] || (kept[key] = make()); export const dropKept = () => { for (const k in kept) kept[k].dispose(); kept = {}; };
const mesh = (geo, r) => { const m = new T.Mesh(geo, paint(r)); return m; };
const eyeGeo = () => { const k = new Clay(); k.add(ball(1, 20), "#ffffff", 0, 0, 0, [1, 1.08, .62]); return k.geo(); }, pupGeo = () => { const k = new Clay(); k.add(ball(1, 16), INK, 0, 0, 0, [.52, .6, .2]); k.add(ball(1, 8), "#ffffff", -.17, .24, .17, [.17, .17, .06]); k.add(ball(1, 6), "#ffffff", .16, -.2, .17, [.085, .085, .04]); return k.geo(); };
const shutGeo = () => { const k = new Clay(); k.add(tube([[-.8, -.14, .5], [-.42, .32, .6], [0, .46, .64], [.42, .32, .6], [.8, -.14, .5]], .13, 14, 7), INK); return k.geo(); };
const MOUTH = {
  grump(k) { k.add(tube([[-.13, -.045, 0], [-.07, .022, .012], [0, .036, .016], [.07, .022, .012], [.13, -.045, 0]], .0155, 16, 7), INK); k.add(ball(1, 10), "#ffffff", -.052, .043, .014, [.019, .026, .012]); },
  oh(k) { k.add(ball(1, 16), INK, 0, 0, 0, [.056, .068, .02]); k.add(ball(1, 12), "#ff6b8f", 0, -.03, .009, [.034, .024, .014]); },
  ha(k) { const s = new T.Shape(); s.moveTo(-.135, .035); s.quadraticCurveTo(0, .062, .135, .035); s.bezierCurveTo(.12, -.12, -.12, -.12, -.135, .035); k.add(flat(s, .012, .008), INK); k.add(ball(1, 12), "#ff6b8f", 0, -.048, .009, [.062, .03, .012]); k.add(ball(1, 10), "#ffffff", -.04, .032, .012, [.022, .019, .008]); k.add(ball(1, 10), "#ffffff", .034, .034, .012, [.022, .019, .008]); },
};

export class Beast {
  constructor(kind, {calm = false} = {}) {
    const K = KINDS[kind]; Object.assign(this, {kind, K, calm, r: K.r, h: K.h, fly: K.fly || 0, t: Math.random() * 9, k: 0, m: "idle", go: 0, hop: 0, phase: Math.random() * 6, sq: 0, sqv: 0, size: 1, look: new T.Vector2()}); this.own = [];
    const g = this.g = new T.Group(), b = this.b = new T.Group(); g.add(b); const c = new Clay(), x = {}, P = this.P = K.make(c, x); this.body = this.add(b, c.mesh(paint(.6), false));
    for (const n of ["jaw", "lid", "bells"]) if (x[n]) { const q = this[n] = new T.Group(); q.position.set(...x[n].at); q.base = x[n].at; this.add(q, x[n].c.mesh(paint(.6), false)); b.add(q); }
    if (x.wing) this.wings = [-1, 1].map((e) => { const w = x.wing(e), q = new T.Group(); q.position.set(...w.at); q.e = e; this.add(q, w.c.mesh(paint(.6, {two: 1}), false)); b.add(q); return q; });
    /* the face */
    const [gap, ey, ez, er] = P.eyes; this.eyes = [-1, 1].map((e) => { const q = new T.Group(); q.position.set(e * gap, ey, ez); q.rotation.y = e * .13; q.scale.setScalar(er); const w = mesh(once("eye", eyeGeo), .25), p = mesh(once("pup", pupGeo), .15), s = mesh(once("shut", shutGeo), .5); p.position.z = .54; s.visible = false; q.add(w, p, s); b.add(q); return {q, w, p, s, e}; });
    { const col = dark(new T.Color().setRGB(...[0, 1, 2].map((i) => this.body.geometry.attributes.color.array[i])).getStyle(), .55); this.brow = [-1, 1].map((e) => { const q = new T.Group(), k = new Clay(); k.add(ball(1, 12), col, 0, 0, 0, [er * 1.02, er * .27, er * .34]); this.add(q, k.mesh(paint(.7), false)); q.position.set(e * gap, ey + er * 1.02, ez + er * .42); q.y0 = q.position.y; q.e = e; b.add(q); return q; }); }
    if (P.mouth) { const [my, mz, s] = P.mouth; this.mouth = new T.Group(); this.mouth.position.set(0, my, mz); this.mouth.scale.setScalar(s); this.mouths = {}; for (const n in MOUTH) { const o = this.mouths[n] = mesh(once("m" + n, () => { const k = new Clay(); MOUTH[n](k); return k.geo(); }), .45); this.mouth.add(o); } b.add(this.mouth); }
    if (P.nose) { const [q, r, y, z] = P.nose, k = new Clay(); k.add(ball(r, 14), q, 0, y, z, [1.1, .9, .9]); this.add(b, k.mesh(paint(.35), false)); }
    if (P.beak) { const [q, y, z] = P.beak; this.beak = [1, -1].map((e) => { const o = new T.Group(), k = new Clay(); k.add(new T.ConeGeometry(.07, .15, 14), e > 0 ? q : dark(q, .12), 0, 0, .06, [1.1, 1, .5], [Math.PI / 2, 0, 0]); this.add(o, k.mesh(paint(.45), false)); o.position.set(0, y + e * .012, z - .02); o.e = e; b.add(o); return o; }); }
    if (P.feet) { const [fx, fz, s, q] = P.feet; this.feet = [-1, 1].map((e) => { const o = new T.Group(), k = new Clay(); k.add(ball(1, 14), q, 0, .062, .04, [.1, .066, .15]); for (const a of [-.05, 0, .05]) k.add(ball(1, 9), light(q, .2), a, .05, .172, [.029, .034, .025]); k.add(rod(.03, .036, .16, 10), q, 0, .14, -.01); this.add(o, k.mesh(paint(.6), false)); o.position.set(e * fx, 0, fz); o.scale.setScalar(s); o.x0 = e * fx; o.z0 = fz; o.e = e; g.add(o); return o; }); }
    if (P.arms) { const [ax, ay, az, L, q] = P.arms, th = P.wide || 1; this.arms = [-1, 1].map((e) => { const o = new T.Group(), k = new Clay(); k.add(pill(.036 * th, L, 10), q, 0, -L / 2, 0); k.add(ball(.064 * th, 14), P.hand || q, 0, -L - .03 * th, 0, [1, 1, .9]); for (const a of [-.5, .1, .7]) k.add(ball(.026 * th, 9), light(P.hand || q, .1), e * Math.sin(a) * .06 * th, -L - .03 * th - Math.cos(a) * .058 * th, .012); this.add(o, k.mesh(paint(.6), false)); o.position.set(e * ax, ay, az); o.e = e; b.add(o); return o; }); }
    this.show("grump"); this.step(0);
  }
  add(p, m) { p.add(m); this.own.push(m); return m; }
  show(m) { if (this.mouths) for (const n in this.mouths) this.mouths[n].visible = n === m; this.mo = m; }
  lids(shut) { if (this.shut === shut) return; this.shut = shut; for (const e of this.eyes) { e.w.visible = e.p.visible = !shut; e.s.visible = shut; } }
  /* idle, walk, tell (about to bump), lunge, dizzy, hit, laugh, sit, wave, pop (coming out of a bush), gone */
  mood(m) { this.m = m; this.k = 0; const ha = m === "laugh" || m === "wave" || m === "dance"; this.show(ha ? "ha" : m === "tell" || m === "dizzy" || m === "hit" || m === "pop" ? "oh" : "grump"); this.lids(m === "laugh" || m === "hit" || m === "sleep"); this.glad = ha || m === "sit"; if (m === "sit") this.show("ha"); return this; }
  bump(v) { this.sqv += v; }
  step(dt) {
    dt = Math.min(dt, .05); this.t += dt; this.k += dt; const t = this.t, k = this.k, m = this.m, calm = this.calm ? .25 : 1, b = this.b; let y = this.fly, lean = 0, tilt = 0, turn = 0, sx = 1, sy = 1, arm = [.35, 0], swing = 0, foot = 0, brow = this.glad ? -.25 : .42, flap = 7;
    this.sqv += (-this.sq * 210 - this.sqv * 15) * dt; this.sq += this.sqv * dt; const mv = m === "walk" ? 1 : 0; this.go += (mv - this.go) * Math.min(1, dt * 8); this.phase += dt * (this.K.big ? 5.4 : 9.5) * (this.pace || 1) * this.go; const p = this.phase;
    if (this.go > .02) { const h = Math.abs(Math.sin(p)) * this.go; y += h * (this.K.big ? .06 : .1) * calm; tilt += Math.sin(p) * .11 * this.go * calm; swing = Math.sin(p) * .6 * this.go; foot = this.go; sy += (h - .5) * .05 * this.go; }
    if (m === "idle" || m === "sit" || m === "walk") sy += Math.sin(t * 2.2) * .016 * calm;
    if (m === "tell") { const q = Math.min(1, k / .35); sy -= .2 * q; sx += .13 * q; lean = -.16 * q; tilt += Math.sin(t * 34) * .035 * q * calm; arm = [.35 + 1.9 * q, 0]; brow = .62; y += .02; flap = 15; }
    if (m === "lunge") { const q = Math.min(1, k / .38), h = Math.sin(q * Math.PI); y += h * .42; sy += h * .16; sx -= h * .08; lean = .38 * h; arm = [1.9, -.6]; }
    if (m === "hit") { const q = Math.min(1, k / .4); lean = -.45 * (1 - q); sy -= .24 * (1 - q); sx += .2 * (1 - q); arm = [2.3 * (1 - q) + .3, 0]; }
    if (m === "dizzy") { tilt += Math.sin(t * 5) * .17 * calm; lean = Math.cos(t * 5) * .1 * calm; arm = [.8 + Math.sin(t * 5) * .3, 0]; brow = -.35; flap = 4; }
    if (m === "laugh") { const w = Math.sin(t * 15); y += Math.abs(w) * .035 * calm; tilt += Math.sin(t * 7.5) * .13 * calm; lean = -.14; arm = [1.1 + w * .25, -.7]; sy += w * .04 * calm; }
    if (m === "wave") { arm = [2.5 + Math.sin(t * 11) * .35 * calm, 0, 1]; y += Math.abs(Math.sin(t * 5.5)) * .05 * calm; }
    if (m === "dance") { y += Math.abs(Math.sin(t * 5)) * .09 * calm; tilt += Math.sin(t * 5) * .16 * calm; turn = Math.sin(t * 2.5) * .5 * calm; arm = [1.6 + Math.sin(t * 5) * .7, 0]; }
    if (m === "sit") { y -= this.fly * .72; arm = [.5, -.4]; }
    if (m === "pop") { const q = Math.min(1, k / .55), s = 1 - Math.pow(1 - q, 3) * Math.cos(q * 7); this.grow = Math.max(.02, s); y += Math.sin(q * Math.PI) * .3 * calm; } else this.grow = 1;
    if (m === "gone") { const q = Math.min(1, k / .34); this.grow = Math.max(.001, (1 - q * q) * (1 + q * .7)); turn = q * 5 * calm; y += q * .35; }
    if (this.fly && m !== "sit") y += Math.sin(t * 2.6) * .07 * calm;
    b.position.y = y; b.rotation.set(lean, turn, tilt); const s = this.sq; b.scale.set(sx - s * .5, sy + s, sx - s * .5); this.g.scale.setScalar(this.size * this.grow);
    for (const e of this.eyes) { const bl = !this.shut && (t * .31 + this.phase * 0) % 1 > .965 ? .12 : 1; e.w.scale.y = e.p.scale.y = bl; const lx = this.look.x, ly = this.look.y; e.p.position.x = lx * .3 + (m === "dizzy" ? Math.sin(t * 9 + e.e) * .28 : 0); e.p.position.y = ly * .22 + (m === "dizzy" ? Math.cos(t * 9 + e.e) * .24 : 0); }
    for (const q of this.brow) { q.rotation.z = q.e * brow; q.position.y = q.y0 + (this.glad ? .035 : m === "tell" ? -.018 : 0); }
    if (this.feet) for (const f of this.feet) { const a = Math.sin(p + (f.e > 0 ? Math.PI : 0)); f.position.z = f.z0 + a * .11 * foot * f.scale.x; f.position.y = Math.max(0, Math.cos(p + (f.e > 0 ? Math.PI : 0))) * .075 * foot * f.scale.x + (m === "lunge" ? b.position.y * .8 : m === "laugh" && f.e > 0 ? Math.abs(Math.sin(t * 9)) * .06 * calm : 0) + (m === "gone" ? b.position.y : 0); f.rotation.x = foot * -a * .3; }
    if (this.arms) for (const a of this.arms) { const up = arm[2] && a.e < 0 ? .35 : arm[0]; a.rotation.set(arm[1] + swing * a.e, 0, a.e * up); }
    if (this.wings) for (const w of this.wings) { w.rotation.y = -w.e * .25; w.rotation.z = w.e * (.12 + Math.sin(t * flap) * (m === "sit" ? .06 : .5 * (this.calm ? .4 : 1))); }
    if (this.jaw) { const o = m === "tell" ? .75 : m === "lunge" ? .1 : this.mo === "ha" ? .45 + Math.sin(t * 15) * .15 * calm : m === "hit" || m === "dizzy" ? .5 : .16 + Math.sin(t * 3) * .05; this.jaw.rotation.x = o; }
    if (this.lid) { const r = m === "tell" || m === "laugh" ? 1 : .15; this.lid.position.y = this.lid.base[1] + Math.abs(Math.sin(t * 17)) * .05 * r * calm; this.lid.rotation.z = Math.sin(t * 23) * .12 * r * calm; }
    if (this.bells) { const r = m === "tell" || m === "laugh" ? 1 : .05; this.bells.rotation.z = Math.sin(t * 40) * .1 * r * calm; }
    if (this.beak) { const o = this.mo === "grump" ? .04 : .3 + Math.abs(Math.sin(t * 10)) * .15 * calm; for (const q of this.beak) q.rotation.x = -q.e * o; }
  }
  dispose() { this.g.removeFromParent(); for (const m of this.own) m.geometry.dispose(); }
}
