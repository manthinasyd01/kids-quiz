/* Kids Quiz House pets: the dog. One soft clay puppy with real legs, made in ten shapes and any colours. It looks along +z and stands on y = 0.
   new Pup(spec, {calm, clay}) -> .root goes in the scene, .step(dt) every frame. spec = {b: kind, c, c2, c3: colours, p: pattern, ec: eyes, w: what it wears}
   Nothing in here ever gets hungry, sad or worn out. "poorly" is only a sleepy look for the vet game. */
import {T, mat, put, ball, rod, pill, ring, flat, SHAPES, deco} from "../3d/kit.js";
import {sculpt, onSkin, egg, limb, both, mix3, step01, wob, cells} from "../animals/sculpt.js";
import {Forge} from "../sea/forge.js";

const PI = Math.PI, lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), ease = (dt, k) => 1 - Math.exp(-dt * k);
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

/* s size, L body length, r body thickness, leg leg length, lr leg thickness, m muzzle [half width, half height, length], ear, tail, fur extra fluff */
export const BREEDS = {
  lab: {n: "Labrador", s: 1, L: .86, r: .33, leg: .52, lr: .118, m: [.2, .15, .27], ear: "flop", tail: "otter", c: "#efc887", c2: "#fdeccb", c3: "#a8713c", p: "soft", ec: "#4a2a18"},
  cavoodle: {n: "Cavoodle", s: .88, L: .7, r: .33, leg: .46, lr: .125, m: [.185, .14, .2], ear: "curl", tail: "pom", fur: "curl", c: "#c9803f", c2: "#e9b478", c3: "#8a4f22", p: "soft", ec: "#33201a"},
  corgi: {n: "Corgi", s: .86, L: .92, r: .34, leg: .33, lr: .12, m: [.18, .14, .28], ear: "tall", tail: "bun", fur: "ruff", c: "#e9984a", c2: "#fffaf0", c3: "#b5662e", p: "bib", ec: "#3a2218"},
  spotty: {n: "Dalmatian", s: 1.04, L: .86, r: .31, leg: .58, lr: .108, m: [.18, .15, .28], ear: "flop", tail: "whip", c: "#fbfaf7", c2: "#fbfaf7", c3: "#2d2a33", p: "spots", ec: "#3f2a1c"},
  husky: {n: "Husky", s: 1.05, L: .86, r: .35, leg: .54, lr: .125, m: [.185, .145, .27], ear: "point", tail: "curl", fur: "ruff", c: "#737c90", c2: "#ffffff", c3: "#454b5d", p: "mask", ec: "#5fb4e8"},
  sausage: {n: "Sausage dog", s: .8, L: 1.22, r: .29, leg: .27, lr: .105, m: [.155, .13, .34], ear: "long", tail: "whip", c: "#7a4526", c2: "#d9975a", c3: "#4d2a16", p: "tan", ec: "#2b1a12"},
  pug: {n: "Pug", s: .78, L: .68, r: .35, leg: .37, lr: .118, m: [.23, .15, .11], ear: "button", tail: "knot", c: "#ecd0a2", c2: "#f7e6c8", c3: "#3a3034", p: "pug", ec: "#2b1a12"},
  beagle: {n: "Beagle", s: .92, L: .82, r: .32, leg: .45, lr: .112, m: [.18, .15, .26], ear: "long", tail: "flag", c: "#c97b3a", c2: "#fffaf0", c3: "#35292b", p: "saddle", ec: "#3f2414"},
  collie: {n: "Border collie", s: 1, L: .86, r: .33, leg: .53, lr: .115, m: [.17, .14, .29], ear: "tip", tail: "plume", fur: "ruff", c: "#2f2c38", c2: "#ffffff", c3: "#2f2c38", p: "bib", ec: "#4a2a18"},
  kelpie: {n: "Kelpie", s: .96, L: .84, r: .3, leg: .55, lr: .105, m: [.165, .135, .29], ear: "point", tail: "otter", c: "#8c4a2b", c2: "#d28c51", c3: "#5f2f1b", p: "tan", ec: "#7a5220"},
  /* friends who only come to the vet */
  cat: {n: "Cat", s: .74, L: .74, r: .28, leg: .44, lr: .095, m: [.15, .1, .09], ear: "cat", tail: "cat", cat: 1, c: "#e8954a", c2: "#fff1dc", c3: "#b9622a", p: "stripes", ec: "#6fae4e", other: 1},
  rabbit: {n: "Rabbit", s: .68, L: .6, r: .33, leg: .3, lr: .11, m: [.16, .12, .1], ear: "bunny", tail: "puff", cat: 1, c: "#c9a27a", c2: "#fff6ea", c3: "#8c6848", p: "bib", ec: "#3a2218", other: 1},
};
export const DOGS = Object.keys(BREEDS).filter((k) => !BREEDS[k].other);
export const PATTERNS = [["soft", "Soft"], ["bib", "White tummy"], ["mask", "Mask"], ["spots", "Spots"], ["patches", "Patches"], ["saddle", "Saddle"], ["tan", "Eyebrows"], ["pug", "Dark face"], ["stripes", "Stripes"], ["rainbow", "Rainbow"]];
export const COATS = ["#fbfaf7", "#f3dfb8", "#efc887", "#e9984a", "#c97b3a", "#8c4a2b", "#5b3421", "#2f2c38", "#737c90", "#c3c8d4", "#ff9ec7", "#c9a3ff", "#8fd0ff", "#8fe0c0", "#ffd84d"];
export const EYES = ["#3a2218", "#7a5220", "#5fb4e8", "#6fae4e", "#8a63ff"];
const BOW = ["#ff6b86", "#ff9f4d", "#ffd84d", "#5fd093", "#55b4f2", "#9a78ff"];
export const freshDog = (b = "lab") => { const q = BREEDS[b]; return {id: Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), n: "", b, c: q.c, c2: q.c2, c3: q.c3, p: q.p, ec: q.ec, w: {collar: {c: "#e8392f"}}}; };

/* ---------- colouring in. part: body, head, jaw, ear, leg, paw, tail. o is the colour being filled */
function painter(s, B) {
  const c = s.c, w = s.c2, d = s.c3 || "#2d2a33", tmp = [0, 0, 0];
  const spots = (x, y, z, k, cut) => { const g = 1 + 0 * k; return cells(x * k * g + 3.1, y * k + 7.7, z * k + 1.3) > cut; };
  const near = (x, y, z, k) => { const X = Math.floor(x * k), Y = Math.floor(y * k), Z = Math.floor(z * k); let a = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let q = -1; q < 2; q++) { const u = X + i, v = Y + j, t = Z + q, h = (n) => { const e = Math.sin(u * 127.1 + v * 311.7 + t * 74.7 + n * 17.3) * 43758.5453; return e - Math.floor(e); }; const dd = Math.hypot(u + h(1) - x * k, v + h(2) - y * k, t + h(3) - z * k) - h(4) * .22; if (dd < a) a = dd; } return a; };
  return (part, x, y, z, o, nx, ny, nz) => {
    mix3(o, c, 1);
    const low = part === "body" ? step01(-.02, -.55, ny) : part === "head" ? step01(-.1, -.7, ny) : 0, muz = part === "head" ? step01(B.m[2] * .35 + .24, B.m[2] * .6 + .32, z) * step01(.24, .12, y) : 0;
    switch (s.p) {
      case "soft": mix3(o, w, Math.max(low * .8, muz * .75, part === "jaw" ? .72 : 0, part === "tail" ? step01(.1, -.1, ny) * .5 : 0)); if (part === "ear") mix3(o, d, .32); break;
      case "bib": {
        if (part === "body") { mix3(o, w, Math.max(step01(.05, -.3, ny + (nz > 0 ? nz * -.5 : 0)), step01(B.L * .98, B.L * 1.12, z + Math.abs(y) * .1) * step01(.75, .5, ny))); }
        if (part === "neck") mix3(o, w, 1); if (part === "head") { const blaze = step01(.095 + Math.max(0, z - .3) * .5, .03 + Math.max(0, z - .3) * .5, Math.abs(x)) * step01(.6, .5, y) * step01(.05, .2, z); mix3(o, w, Math.max(blaze, muz, step01(.12, .02, y) * step01(-.1, .1, z))); }
        if (part === "jaw" || part === "paw") mix3(o, w, 1); if (part === "leg") mix3(o, w, step01(-.02, -.09, y)); if (part === "tail") mix3(o, w, step01(.34, .42, x)); break; }
      case "mask": {
        if (part === "body") mix3(o, w, step01(.02, -.32, ny + (nz > .2 ? -.5 * nz : 0))); if (part === "neck") mix3(o, w, step01(-.1, .35, nz));
        if (part === "head") { const f = step01(.02, .12, z), brow = step01(.1, .06, Math.hypot((Math.abs(x) - .15) * .9, y - .43)), cheek = step01(.33, .24, y + Math.abs(Math.abs(x) - .2) * .35), mid = step01(.075, .045, Math.abs(x)) * step01(.62, .45, y) * step01(.2, .3, y); mix3(o, w, Math.max(cheek, brow) * f * (1 - mid * .9)); mix3(o, d, step01(.42, .56, y) * .55 * (1 - brow)); }
        if (part === "jaw" || part === "paw") mix3(o, w, 1); if (part === "leg") mix3(o, w, .85); if (part === "tail") mix3(o, w, step01(.1, -.3, ny) * .9); if (part === "ear") mix3(o, d, .6); break; }
      case "spots": if (part === "jaw") { mix3(o, w, 1); break; } if (part === "ear") { mix3(o, d, near(x, y, z, 5) < .62 ? 1 : 0); break; } if (muz < .4 && !(part === "body" && ny < -.75)) { const e = near(x + (part === "leg" ? 4 : part === "head" ? 9 : 0), y, z, part === "leg" || part === "paw" ? 9 : part === "head" ? 7.5 : 5.6), cut = part === "leg" || part === "paw" ? .26 : .3; mix3(o, d, step01(cut + .08, cut - .05, e)); } break;
      case "patches": { mix3(o, w, 1); const e = wob(x * 1.5 + .6, y * 1.4 + .2, z * 1.55 + .9); if (part === "body" || part === "neck") mix3(o, c, step01(.02, .07, e)); if (part === "head") mix3(o, c, step01(.05, .1, Math.abs(x)) * step01(.1, .17, y) * step01(.42, .36, z) * (x > 0 ? 1 : .0) + (z < -.04 ? 1 : 0)); if (part === "ear") mix3(o, c, 1); if (part === "tail") mix3(o, c, step01(.22, .16, x)); break; }
      case "saddle": {
        if (part === "body") { mix3(o, w, step01(-.02, -.3, ny + (nz > 0 ? -.55 * nz : 0))); mix3(o, d, step01(.18, .38, ny) * step01(B.L * 1.04, B.L * .9, z)); } if (part === "neck") mix3(o, w, step01(.1, .4, nz));
        if (part === "head") { const blaze = step01(.07, .035, Math.abs(x) - Math.max(0, z - .28) * .4) * step01(.62, .48, y) * step01(.1, .25, z); mix3(o, w, Math.max(blaze, muz)); } if (part === "jaw" || part === "paw") mix3(o, w, 1); if (part === "leg") mix3(o, w, step01(.02, -.12, y)); if (part === "tail") { mix3(o, d, step01(.36, .28, x)); mix3(o, w, step01(.32, .4, x)); } break; }
      case "tan": { mix3(o, w, part === "body" ? step01(-.25, -.6, ny) + step01(.55, .8, nz) * .9 * (Math.abs(x) > .05 ? 1 : .3) : 0); if (part === "head") { const brow = step01(.062, .04, Math.hypot(Math.abs(x) - .15, y - .435)) * (z > 0 ? 1 : 0); mix3(o, w, Math.max(brow, muz * step01(.03, .08, Math.abs(x)), low)); } if (part === "jaw" || part === "paw") mix3(o, w, 1); if (part === "leg") mix3(o, w, step01(0, -.12, y) * .9); if (part === "ear") mix3(o, d, .5); break; }
      case "pug": if (part === "head") { const e = step01(.34, .24, Math.hypot(x * .8, (y - .1) * 1.15)) * step01(.12, .26, z); mix3(o, w, low * .3); mix3(o, d, Math.max(e, step01(.15, .1, Math.hypot(Math.abs(x) - .19, y - .27)) * (z > 0 ? .85 : 0))); } if (part === "jaw" || part === "ear") mix3(o, d, 1); if (part === "body") mix3(o, w, low * .7); break;
      case "stripes": { mix3(o, w, Math.max(low, muz, part === "jaw" ? 1 : 0, part === "paw" ? .8 : 0)); const q = part === "head" ? step01(.3, .36, y) * step01(.35, .6, Math.sin(x * 26 + 1.57)) * step01(.9, .5, Math.abs(x) * 2) : part === "body" ? step01(.2, .5, Math.sin(z * 21 + wob(x * 2, y * 2, z) * 1.4)) * step01(-.25, .15, ny) : part === "tail" ? step01(.2, .5, Math.sin(x * 34)) : part === "leg" ? step01(.3, .6, Math.sin(y * 40)) * .8 : 0; mix3(o, d, q * .85); break; }
      case "rainbow": { const q = part === "body" ? .5 + z * .55 : part === "head" ? .05 + y * .7 : part === "tail" ? x * 1.4 : part === "leg" || part === "paw" ? .3 - y * .9 : part === "ear" ? .6 + y : .1, f = (((q % 1) + 1) % 1) * 6, i = Math.floor(f); mix3(tmp, BOW[i], 1); mix3(tmp, BOW[(i + 1) % 6], step01(.25, .75, f - i)); o[0] = tmp[0]; o[1] = tmp[1]; o[2] = tmp[2]; mix3(o, "#ffffff", Math.max(low, muz, part === "jaw" ? 1 : 0) * .85 + .1); break; }
    }
    if (part === "ear" && nz > .55 && (B.ear === "tall" || B.ear === "point" || B.ear === "cat" || B.ear === "bunny") && y > .02) mix3(o, "#f2b8b0", step01(.095, .05, Math.abs(x)) * .85);
    if (part === "paw" && nz > .3 && ny < .75) mix3(o, "#3a2a2a", step01(.012, .003, Math.abs(Math.abs(x) - .038)) * step01(.06, .1, z) * .5);
    const f = B.fur === "curl" ? .09 : .035; const e = 1 + wob(x * 9, y * 9, z * 9) * f; o[0] *= e; o[1] *= e; o[2] *= e;
    // a jumper is knitted straight on to the body
    const j = s.w && s.w.coat; if (j && (part === "body") && z > .06) knit(o, j, x, y, z, ny);
  };
}
function knit(o, j, x, y, z, ny) { mix3(o, j.c, 1); const two = j.c2 || "#ffffff", a = Math.atan2(x, y + .02); if (j.id === "stripes") mix3(o, two, step01(-.1, .1, Math.sin(z * 30))); if (j.id === "dots") mix3(o, two, step01(.36, .3, Math.hypot(((z * 6.5) % 1 + 1) % 1 - .5, (((a * 2.3 + (Math.floor(z * 6.5) % 2) * .5) % 1) + 1) % 1 - .5))); if (j.id === "check") mix3(o, two, ((Math.floor(z * 9) + Math.floor(a * 3 + 90)) % 2 ? .85 : 0)); const e = .97 + .03 * Math.sin(z * 150); o[0] *= e; o[1] *= e; o[2] *= e; }
export const COATS_ON = [["stripes", "Stripy jumper"], ["dots", "Spotty jumper"], ["check", "Check coat"], ["plain", "Plain jumper"]];

export class Pup {
  constructor(spec, {calm = false, clay = null, fine = 1} = {}) {
    this.spec = spec; this.calm = calm; this.clay = clay || newClay(); this.own = !clay; this.fine = fine; const B = this.B = BREEDS[spec.b] || BREEDS.lab; this.kind = BREEDS[spec.b] ? spec.b : "lab";
    this.root = new T.Group(); this.bob = new T.Group(); this.rolls = new T.Group(); this.inner = new T.Group(); this.trunk = new T.Group(); this.root.add(this.bob); this.bob.add(this.rolls); this.rolls.add(this.inner); this.inner.add(this.trunk); this.root.scale.setScalar(B.s);
    this.t = Math.random() * 9; this.skins = []; this.legs = []; this.ears = []; this.eyes = []; this.pose = "stand"; this.cur = null; this.look = null; this.yaw = this.pitch = this.tilt = 0; this.wantTilt = 0; this.mood = 1; this.wantMood = 1; this.poorly = 0; this.wantPoorly = 0; this.asleep = 0; this.wantSleep = 0; this.open = this.wantOpen = 0; this.pant = 0; this.blinkAt = 2; this.blink = 0; this.hopT = 9; this.hopN = 1; this.shakeT = 9; this.spinT = 9; this.sneezeT = 9; this.barkT = 9; this.chewT = 0; this.wagT = 0; this.nodT = 9; this.lickT = 0; this.scratch = 0; this.dig = 0; this.speed = 0; this.phase = 0; this.dest = null; this.vy = 0; this.earV = 0; this.earA = 0; this.head0 = 0; this.gear = {};
    this.build(); this.wear();
    this.root.traverse((o) => { if (o.isMesh) { o.castShadow = o.userData.noShadow ? false : true; o.receiveShadow = true; o.pup = this; } });
    this.step(0.001, true);
  }
  /* clay skins are kept by shape, so changing colours never means modelling again */
  skin(parent, key, part, list, o = {}) {
    const k = this.kind + "/" + key, C = this.clay; let g = C.geo.get(k); if (!g) { g = sculpt(list, {...o, fine: Math.round((o.fine || 30) * this.fine)}); C.geo.set(k, g); }
    const q = new T.BufferGeometry(); q.setAttribute("position", g.attributes.position); q.setAttribute("normal", g.attributes.normal); q.setAttribute("color", g.attributes.color.clone()); q.setIndex(g.index); q.field = g.field;
    const m = new T.Mesh(q, C.skin); parent.add(m); this.skins.push([part, q]); return m;
  }
  paint() { const f = painter(this.spec, this.B), o = [0, 0, 0]; for (const [part, g] of this.skins) { const p = g.attributes.position.array, n = g.attributes.normal.array, c = g.attributes.color, a = c.array; for (let i = 0; i < a.length; i += 3) { f(part, p[i], p[i + 1], p[i + 2], o, n[i], n[i + 1], n[i + 2]); a[i] = o[0]; a[i + 1] = o[1]; a[i + 2] = o[2]; } c.needsUpdate = true; } }
  build() {
    const B = this.B, L = B.L, r = B.r, W = "#ffffff", tr = this.trunk, curl = B.fur === "curl", bumps = (list, p, R, n, k) => { for (let i = 0; i < n; i++) { const u = (i + .5) / n, th = i * 2.39996, y = 1 - 2 * u, q = Math.sqrt(1 - y * y); list.push(egg([p[0] + Math.cos(th) * q * R[0], p[1] + y * R[1], p[2] + Math.sin(th) * q * R[2]], k, W, null, .035)); } };
    // body, from the hips (0) to the shoulders (L)
    const body = [egg([0, .05, L * .92], [r, r * 1.08, r * 1.02], W), egg([0, .04, L * .45], [r * .93, r * .94, L * .5], W), egg([0, .05, .02], [r * .97, r, r * .98], W)]; if (B.fur === "ruff") body.push(egg([0, .06, L * 1.08], [r * .98, r * 1.08, r * .86], W)); if (curl) { bumps(body, [0, .05, L * .92], [r * .93, r, r * .95], 26, .105); bumps(body, [0, .05, .02], [r * .9, r * .93, r * .9], 24, .105); bumps(body, [0, .04, L * .47], [r * .88, r * .88, L * .4], 20, .1); }
    this.skin(tr, "body", "body", body, {k: .16, fine: curl ? 40 : 30});
    // neck and head: the neck leans, the head stays level
    this.neck = new T.Group(); this.neck.position.set(0, r * .55, L * 1.0); tr.add(this.neck); const nl = this.nl = .3; this.skin(this.neck, "neck", "neck", [limb([0, -.1, 0], [0, nl, .06], r * .72, .2, W), ...(B.fur === "ruff" ? [egg([0, .1, .09], [r * .85, .24, .2], W)] : [])], {k: .12, fine: 13});
    this.head = new T.Group(); this.head.position.set(0, nl, .06); this.neck.add(this.head);
    const [mw, mh, ml] = B.m, hd = [egg([0, .25, .03], [.39, .345, .35], W), ...both((s) => egg([s * .2, .16, .13], [.17, .16, .19], W)), limb([0, .125, .16], [0, .105, .26 + ml * .62], mw * 1.02, mw * .78, W, .13), egg([0, .1 + mh * .25, .26 + ml * .72], [mw * .84, mh * .82, .12], W, null, .07)]; if (curl) { bumps(hd, [0, .32, -.03], [.34, .27, .3], 26, .1); } if (B.fur === "ruff") hd.push(...both((s) => egg([s * .27, .1, -.02], [.17, .22, .15], W)));
    if (this.kind === "pug" || B.cat) hd.push(...both((s) => egg([s * mw * .52, .085, .26 + ml * .8], [mw * .62, mh * .62, .1], W, null, .05)));
    const hm = this.skin(this.head, "head", "head", hd, {k: .1, fine: curl ? 38 : 31}); this.f = hm.geometry.field; const Z = (x, y) => onSkin(this.f, x, y) ?? .3;
    // jaw and tongue
    const jaw = this.jaw = new T.Group(); jaw.position.set(0, .062, .17); this.head.add(jaw); const jl = ml * .62 + .07; this.skin(jaw, "jaw", "jaw", [limb([0, -.035, .02], [0, -.036, jl - .02], mw * .6, mw * .5, W)], {k: .06, fine: 12});
    const mo = put(jaw, ball(1, 14), mat("#8a2c46", {r: .8}), 0, .02, jl * .62, [mw * .5, .022, jl * .56]); const tg = this.tongue = put(jaw, ball(1, 14), mat("#f58ba5", {r: .45}), 0, .035, jl * .75, [mw * .4, .022, jl * .55]); mo.castShadow = tg.castShadow = false; this.gums = [mo, tg];
    // nose, smile, eyes
    const dark = mat("#251c2b", {r: .28}), nz = Z(0, .1 + mh * .55), pink = B.cat; put(this.head, ball(1, 16), pink ? mat("#ee8fa0", {r: .4}) : dark, 0, .1 + mh * .56, nz - .015, pink ? [.042, .032, .03] : [.074, .056, .05]); if (!pink) put(this.head, ball(1, 8), mat("#ffffff", {r: .3, a: .75}), -.022, .1 + mh * .56 + .034, nz + .012, [.02, .011, .012]).userData.noShadow = 1;
    { const y0 = .1 + mh * .28, w = mw * .62, at = (x, y) => { const z = Z(x, y); return V(x, y, z + .004); }, line = (pts, n) => { const m = put(this.head, new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, .0095, 5), mat("#3a2430", {r: .7})); m.userData.noShadow = 1; }; for (const s of [-1, 1]) line([0, .25, .5, .75, 1].map((q) => at(s * q * w, y0 - .062 * Math.sin(Math.min(1, q * 1.15) * PI * .82) - .012 + q * .02)), 9); line([at(0, .1 + mh * .5), at(0, y0 - .008)], 2); }
    const ey = .285, ex = B.cat ? .18 : .172, er = B.cat ? .096 : .094; for (const s of [-1, 1]) { const g = new T.Group(), z = Z(s * ex, ey); g.position.set(s * ex, ey, z - er * .3); g.rotation.set(-.12, s * .36, 0, "YXZ"); g.s = s; g.add(new T.Mesh(this.clay.get("eye" + (this.spec.ec || "#3a2218") + er + (this.kind === "cat"), () => eyeGeo(er, this.spec.ec || "#3a2218", this.kind === "cat")), this.clay.wet)); this.head.add(g); this.eyes.push(g); }
    // eyelids that show only when it's asleep or happy: a little curved line
    this.lids = [-1, 1].map((s) => { const pts = [-1, -.5, 0, .5, 1].map((q) => { const x = s * ex + q * er * .95, y = ey - .02 - (1 - q * q) * .03; return V(x, y, Z(x, y) + .008); }), m = put(this.head, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 10, .011, 6), mat("#3a2430", {r: .7})); m.visible = false; m.userData.noShadow = 1; return m; });
    if (B.cat) for (const s of [-1, 1]) for (const i of [0, 1, 2]) { const m = put(this.head, rod(.004, .003, .2, 4), mat("#ffffff", {r: .6}), s * (mw * .6 + .09), .11 - i * .025, .26 + ml * .7); m.rotation.set(0, s * .5, PI / 2 + s * (i - 1) * .16); m.userData.noShadow = 1; }
    this.makeEars(W); this.makeTail(W);
    // legs: thigh, shin and paw, bent by where the foot should be
    const a = this.a = B.leg * .52, b = this.b = B.leg * .48, lr = B.lr, pr = this.pr = lr * .72, hw = this.hw = r * .62;
    for (const [i, s, f] of [[0, -1, 1], [1, 1, 1], [2, -1, 0], [3, 1, 0]]) {
      const up = new T.Group(), lo = new T.Group(), pw = new T.Group(); up.position.set(s * hw, -.05, f ? L * .96 : 0); tr.add(up); up.add(lo); lo.position.y = -a; lo.add(pw); pw.position.y = -b;
      const th = f ? [limb([0, .03, 0], [0, -a, 0], lr * 1.22, lr * .96, W)] : [egg([s * .02, -.01, .03], [lr * 1.35, a * .72 + .05, lr * 1.65], W), limb([0, 0, 0], [0, -a, 0], lr * 1.2, lr * .9, W)]; if (curl) bumps(th, [0, -a * .4, 0], [lr * 1.05, a * .55, lr * 1.05], 12, .07);
      this.skin(up, "th" + f + s, "thigh", th, {k: .07, fine: 13}); const sh = [limb([0, 0, 0], [0, -b, 0], lr * .95, lr * .88, W)]; if (curl) bumps(sh, [0, -b * .6, 0], [lr * .9, b * .55, lr * .9], 12, .06); this.skin(lo, "sh" + f, "leg", sh, {k: .06, fine: 10}); this.skin(pw, "pw", "paw", [egg([0, -.012, .045], [lr * 1.12, lr * .72, lr * 1.45], W), ...[-1, 0, 1].map((q) => egg([q * lr * .62, -.018, lr * (1.32 - Math.abs(q) * .2)], [lr * .43, lr * .5, lr * .45], W, null, .02))], {k: .05, fine: 14});
      this.legs.push({up, lo, pw, s, f, i, jz: f ? L * .96 : 0, x: s * hw});
    }
    this.hh = B.leg * .97 + pr + .05;
    this.paint();
  }
  makeEars(W) {
    const E = this.B.ear, H = this.head, at = {flop: [.3, .46, -.02], long: [.32, .4, -.03], curl: [.31, .42, -.02], button: [.25, .47, .02], tall: [.21, .52, -.04], point: [.22, .53, -.04], tip: [.24, .52, -.03], cat: [.21, .5, -.02], bunny: [.13, .54, -.04]}[E];
    const shape = (s) => ({flop: [egg([s * .1, -.13, .02], [.115, .2, .055], W, [0, 0, s * .32]), egg([s * .03, 0, 0], [.1, .07, .06], W)], long: [egg([s * .07, -.2, .03], [.125, .27, .05], W, [0, 0, s * .16]), egg([s * .01, 0, 0], [.1, .08, .06], W)], curl: [egg([s * .07, -.15, .02], [.15, .22, .09], W, [0, 0, s * .2]), ...[0, 1, 2, 3, 4, 5, 6].map((i) => egg([s * (.07 + Math.cos(i * 2.4) * .1), -.15 + Math.sin(i * 2.4) * .15, .06 - (i % 2) * .08], .08, W, null, .03))],
      button: [egg([s * .06, -.05, .06], [.1, .11, .04], W, [.45, 0, s * .5])], tall: [limb([0, -.03, 0], [s * .05, .27, 0], .14, .055, W)], point: [limb([0, -.03, 0], [s * .03, .22, 0], .125, .035, W)], tip: [limb([0, -.03, 0], [s * .07, .14, 0], .125, .08, W), limb([s * .07, .14, .02], [s * .13, .06, .12], .075, .045, W)], cat: [limb([0, -.05, 0], [s * .04, .19, 0], .14, .025, W)], bunny: [limb([0, -.02, 0], [s * .09, .5, -.06], .085, .075, W)]})[E];
    for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(at[0] * s, at[1], at[2]); if (["tall", "point", "tip", "cat", "bunny"].includes(E)) { const q = new T.Group(); q.scale.z = .5; q.rotation.y = s * .18; p.add(q); this.skin(q, "ear" + s, "ear", shape(s), {k: .05, fine: 15}); } else this.skin(p, "ear" + s, "ear", shape(s), {k: .05, fine: 16}); H.add(p); p.s = s; p.hang = ["flop", "long", "curl", "button"].includes(E); this.ears.push(p); }
  }
  /* the tail grows along +x of its own little frame, which points back and up */
  makeTail(W) {
    const E = this.B.tail, r = this.B.r, p = this.tail = new T.Group(); p.position.set(0, r * .55, -r * .72); this.trunk.add(p); const q = this.tail2 = new T.Group(); p.add(q); q.rotation.set(0, PI / 2, 0);
    const curve = (n, len, a0, a1, r0, r1, fat = 0) => { const out = []; let x = -.05, y = 0, a = a0; for (let i = 0; i < n; i++) { const u = i / n, k = lerp(a0, a1, u), X = x + Math.cos(k) * len / n, Y = y + Math.sin(k) * len / n, R = (v) => lerp(r0, r1, v) + Math.sin(v * PI) * fat; out.push(limb([x, y, 0], [X, Y, 0], R(u), R((i + 1) / n), W)); x = X; y = Y; } return out; };
    const list = {otter: () => curve(5, .52, .35, .75, .085, .035), whip: () => curve(5, .58, .5, 1.0, .06, .022), flag: () => curve(5, .52, 1.1, 1.45, .07, .035), plume: () => curve(6, .6, -.1, .75, .07, .04, .075), curl: () => curve(7, .82, 1.2, 4.3, .09, .06, .05), knot: () => curve(8, .5, 1.0, 5.8, .06, .035), bun: () => [egg([.04, .02, 0], [.12, .11, .1], W)], pom: () => [...curve(3, .26, .9, 1.2, .06, .05), egg([.13, .27, 0], .12, W), ...[0, 1, 2, 3, 4].map((i) => egg([.13 + Math.cos(i * 1.3) * .08, .28 + Math.sin(i * 1.3) * .08, (i % 2 - .5) * .1], .06, W, null, .03))], cat: () => curve(7, .82, .3, 1.9, .06, .045), puff: () => [egg([.04, .03, 0], .13, W)]}[E]();
    this.skin(q, "tail", "tail", list, {k: .05, fine: 20});
  }
  /* ---------- things it wears: {collar, neck, hat, eyes, coat, fix} */
  wear() {
    for (const k in this.gear) { const g = this.gear[k]; g.parent && g.parent.remove(g); g.traverse((o) => o.geometry && o.geometry.dispose()); } this.gear = {}; const w = this.spec.w || {}, B = this.B, r = B.r, add = (k, p, g) => { p.add(g); this.gear[k] = g; g.traverse((o) => { if (o.isMesh) { o.castShadow = !o.userData.noShadow; o.pup = this; } }); return g; };
    const nr = Math.max(.225, r * .72) + (B.fur ? .055 : 0);
    if (w.collar) { const g = new T.Group(); put(g, new T.TorusGeometry(nr, .034, 8, 30), mat(w.collar.c, {r: .5}), 0, 0, 0).rotation.x = PI / 2; const tag = put(g, flat(SHAPES.heart(), .1, .05), mat("#ffc531", {r: .3, m: .3}), 0, -.06, nr + .03, .062); tag.rotation.x = -.15; g.position.set(0, B.fur ? .15 : .115, .035); g.rotation.x = .12; add("collar", this.neck, g); }
    if (w.neck) { const g = new T.Group(), c = w.neck.c; if (w.neck.id === "bandana") { const s = new T.Shape(); s.moveTo(-.25, .05); s.quadraticCurveTo(0, -.05, .25, .05); s.quadraticCurveTo(.12, -.22, 0, -.3); s.quadraticCurveTo(-.12, -.22, -.25, .05); put(g, new T.TorusGeometry(nr + .012, .046, 8, 28), mat(c, {r: .75}), 0, 0, 0).rotation.x = PI / 2; const m = put(g, flat(s, .012, .012), mat(c, {r: .75}), 0, .005, nr + .035); m.rotation.x = .12; for (const [x, y] of [[-.1, -.02], [.1, -.02], [0, -.1], [0, -.2]]) put(g, ball(.018, 8), "#ffffff", x, y, nr + .055 - y * -.1, [1, 1, .4]); } else if (w.neck.id === "scarf") { put(g, new T.TorusGeometry(nr + .02, .07, 10, 28), mat(c, {r: .9}), 0, 0, 0).rotation.x = PI / 2; put(g, flat(new T.Shape([new T.Vector2(-.06, 0), new T.Vector2(.06, 0), new T.Vector2(.075, -.34), new T.Vector2(-.075, -.34)]), .03, .02), mat(c, {r: .9}), .1, -.02, nr + .05).rotation.set(.1, 0, .14); for (const y of [-.12, -.24]) put(g, rod(.008, .008, .15, 6), "#ffffff", .1 + .02, y, nr + .09).rotation.z = PI / 2 + .14; } else { const d = deco(w.neck.id === "bow" ? "bow" : w.neck.id, c); d.scale.setScalar(.17); d.position.set(0, -.05, nr + .035); g.add(d); } g.position.set(0, B.fur ? .125 : .085, .04); g.rotation.x = .12; add("neck", this.neck, g); }
    if (w.hat) { const g = new T.Group(), c = w.hat.c, id = w.hat.id, top = .57; if (id === "party") { put(g, new T.ConeGeometry(.16, .36, 24), mat(c, {r: .5}), 0, .16, 0); put(g, ball(.05, 12), "#ffffff", 0, .35, 0); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = .03 + i * .03, q = .16 * (1 - (y + .02) / .36); put(g, ball(.018, 8), "#ffffff", Math.cos(a) * q, y, Math.sin(a) * q); } } else if (id === "beanie") { put(g, new T.SphereGeometry(.27, 26, 12, 0, PI * 2, 0, PI / 2), mat(c, {r: .95}), 0, -.1, -.02, [1, .82, 1]); put(g, new T.TorusGeometry(.262, .042, 8, 30), mat("#ffffff", {r: .95}), 0, -.09, -.02).rotation.x = PI / 2; put(g, ball(.075, 14), mat("#ffffff", {r: .95}), 0, .15, -.02); } else if (id === "sunhat") { put(g, new T.CylinderGeometry(.42, .44, .025, 32), mat(c, {r: .9}), 0, -.05, 0); put(g, new T.SphereGeometry(.235, 24, 12, 0, PI * 2, 0, PI / 2), mat(c, {r: .9}), 0, -.05, 0); put(g, new T.TorusGeometry(.235, .025, 8, 28), mat("#ffffff", {r: .8}), 0, -.015, 0).rotation.x = PI / 2; } else { const d = deco(id, c); const side = ["bow", "flower", "butterfly", "star", "heart", "berry"].includes(id); d.scale.setScalar(id === "crown" ? .27 : .19); d.position.set(side ? .17 : 0, side ? .0 : -.06, side ? .12 : -.02); if (side) d.rotation.set(-.5, .3, -.25); g.add(d); } g.position.set(0, top, .02); add("hat", this.head, g); }
    if (w.eyes) { const d = deco("shades", w.eyes.c), g = new T.Group(); g.add(d); d.scale.set(.54, .54, .5); g.position.set(0, .285, .47); add("eyes", this.head, g); }
    if (w.coat) { const g = new T.Group(), c = mat(w.coat.c2 || "#ffffff", {r: .95}); put(g, new T.TorusGeometry(r * .99, .032, 8, 28), c, 0, .05, .07, [1, 1.05, 1]); const q = put(g, new T.TorusGeometry(r * .8, .04, 8, 28), c, 0, r * .72, B.L * 1.03); q.rotation.x = PI / 2 - .25; add("coat", this.trunk, g); }
    for (const [k, v] of Object.entries(w.fix || {})) this.fix(k, v, true);
    const key = JSON.stringify(w.coat || 0); if (this.coatKey !== undefined && this.coatKey !== key) this.paint(); this.coatKey = key;
  }
  /* what the vet puts on: paw, leg, ear (flower collar), back (blanket). c is a colour; null takes it off */
  fix(k, c, quiet) {
    const n = "fix-" + k, was = this.gear[n]; if (was) { was.parent && was.parent.remove(was); was.traverse((o) => o.geometry && o.geometry.dispose()); delete this.gear[n]; } const w = this.spec.w = this.spec.w || {}; if (!quiet) { w.fix = w.fix || {}; if (c) w.fix[k] = c; else delete w.fix[k]; } if (!c) return null;
    const g = new T.Group(), lr = this.B.lr, r = this.B.r, m = mat(c, {r: .9}), W = mat("#ffffff", {r: .9}); let to = this.trunk;
    if (k === "paw") { to = this.legs[1].pw; put(g, ball(1, 18), m, 0, .0, .045, [lr * 1.25, lr * .86, lr * 1.62]); put(g, rod(lr * 1.08, lr * 1.12, lr * .9, 20), m, 0, lr * .8, 0); put(g, new T.TorusGeometry(lr * 1.06, .018, 8, 22), W, 0, lr * 1.2, 0).rotation.x = PI / 2; const h = put(g, flat(SHAPES.heart(), .08, .04), W, 0, .055, lr * 1.42, .05); h.rotation.x = -.75; }
    if (k === "leg") { to = this.legs[1].lo; const h = this.b * .92; put(g, rod(lr * 1.18, lr * 1.12, h, 22), m, 0, -h * .42, 0); for (const y of [.02, -h * .88]) put(g, new T.TorusGeometry(lr * 1.13, .02, 8, 24), W, 0, y, 0).rotation.x = PI / 2; put(g, flat(SHAPES.star(), .08, .04), W, 0, -h * .42, lr * 1.18, .055); }
    if (k === "ear") { to = this.head; for (let i = 0; i < 11; i++) { const a = (i + .5) / 11 * PI * 2, p = new T.Group(); p.rotation.z = a; const q = put(p, ball(1, 14), m, 0, .5, .05, [.155, .21, .028]); q.rotation.x = .42; g.add(p); } put(g, new T.TorusGeometry(.345, .04, 8, 30), mat("#ffd84d", {r: .7}), 0, 0, -.01); g.position.set(0, .2, -.03); }
    if (k === "back") { const s = new T.SphereGeometry(1, 28, 12, 0, PI * 2, 0, PI * .56); const L = this.B.L; put(g, s, mat(c, {r: .95, two: 1}), 0, .05, L * .45, [r * 1.16, r * 1.2, L * .62]); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = .35 + (i % 4) * .18, q = Math.sqrt(1 - y * y); put(g, ball(.028, 8), W, Math.cos(a) * q * r * 1.17, .05 + y * r * 1.2, L * .45 + Math.sin(a) * q * L * .62); } }
    if (k === "head") { to = this.head; put(g, flat(SHAPES.heart(), .1, .05), m, .1, .5, .24, .075).rotation.set(-.8, .3, -.2); }
    to.add(g); this.gear[n] = g; g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.pup = this; o.fixOf = k; } }); return g;
  }
  /* ---------- places on the body, in the world */
  spot(name, v = V()) {
    const L = this.B.L, r = this.B.r, near = this.near || 1, H = this.head; switch (name) {
      case "mouth": return H.localToWorld(v.set(0, .07, .3 + this.B.m[2] * .85)); case "nose": return H.localToWorld(v.set(0, .19, .34 + this.B.m[2] * .85)); case "brow": return H.localToWorld(v.set(0, .5, .26)); case "ear": return this.ears[near > 0 ? 1 : 0].localToWorld(v.set(near * .08, this.ears[0].hang ? -.12 : .08, .06));
      case "tummy": return this.trunk.localToWorld(v.set(near * r * .7, -r * .42, L * .42)); case "chest": return this.trunk.localToWorld(v.set(near * r * .8, .0, L * .92)); case "back": return this.trunk.localToWorld(v.set(near * r * .35, r * 1.02, L * .45)); case "rump": return this.trunk.localToWorld(v.set(near * r * .4, r * .9, 0));
      case "paw": return this.legs[1].pw.localToWorld(v.set(0, .03, this.B.lr * 1.3)); case "leg": return this.legs[1].lo.localToWorld(v.set(0, -this.b * .5, this.B.lr)); default: return this.trunk.localToWorld(v.set(0, r, L * .5)); }
  }
  top() { return this.head.getWorldPosition(V()).y + .6 * this.root.scale.x; }
  /* ---------- what it can do */
  hop(n = 1) { this.hopN = n; this.hopT = 0; } happy(t = 2.5) { this.wagT = Math.max(this.wagT, t); } shake() { this.shakeT = 0; } spin() { this.spinT = 0; } sneeze() { this.sneezeT = 0; } bark() { this.barkT = 0; } nod() { this.nodT = 0; } chew(t = 1.2) { this.chewT = t; } lick(t = 1) { this.lickT = t; }
  be(p) { this.pose = p; }
  goTo(x, z, speed = 1.5, near = .05) { this.pose = "stand"; if (this.dest && this.dest.res) this.dest.res(false); return new Promise((res) => { this.dest = {x, z, speed, near, res}; }); }
  stay() { if (this.dest) { const r = this.dest.res; this.dest = null; r && r(false); } }
  face(a) { this.wantTurn = a; }
  want() {
    const {L, r} = this.B, hh = this.hh, R = this.pr, reach = this.a + this.b, p = {hy: hh, tz: -L / 2, p: 0, fz0: 0, fy0: 0, fz1: 0, fy1: 0, hz: 0, hy2: 0, sp: 0, hs: 0, n: 0, hp: 0, roll: 0, air: 0, tl: 0};
    switch (this.pose) {
      case "sit": case "paw": case "beg": case "scratch": { p.hy = r * .82 + .02; p.tz = -L * .36; p.p = Math.asin(clamp((hh - p.hy + .02) / L, .12, .8)); p.fz0 = p.fz1 = p.tz + L * .96 * Math.cos(p.p) - L * .46; p.hz = p.tz + L / 2 + .27; p.hs = .22; p.n = -.05; p.tl = -.75;
        if (this.pose === "paw") { p.fy1 = hh * .62 + .12; p.fz1 += .34; } if (this.pose === "scratch") { p.hy2 = hh * .9; } break; }
      case "lie": case "sleep": p.hy = r * .88 + .02; p.fz0 = p.fz1 = reach * .82; p.hz = .27; p.hs = .34; p.sp = .1; p.tl = -.5; if (this.pose === "sleep") { p.n = 1.25; p.hp = .1; } break;
      case "bow": p.hy = hh; p.p = -Math.asin(clamp((hh - r * .72) / L, 0, .75)); p.fz0 = p.fz1 = reach * .75; p.n = -.35; p.hp = -.2; p.tl = .35; break;
      case "up": p.hy = hh * .97; p.tz = -.14; p.p = 1.12; p.hz = p.tz + L / 2 + .06; p.air = 1; p.n = .55; break;
      case "belly": p.hy = hh * .9; p.roll = PI; p.air = 1; p.n = 1.95; p.hp = .42; p.p = -.22; break;
      case "sniff": p.n = 1.25; p.hp = .75; p.p = -.1; break;
      case "eat": p.n = 1.5; p.hp = .8; p.p = -.16; p.fz0 = p.fz1 = .06; break;
      case "dig": p.p = -.34; p.n = .8; p.hp = .5; p.tl = .3; break;
    }
    return p;
  }
  step(dt, snap) {
    const t = this.t += dt, calm = this.calm ? .35 : 1, B = this.B, {L, r} = B;
    // walking there
    let want = 0; const d = this.dest; if (d) { const P = this.root.position, dx = d.x - P.x, dz = d.z - P.z, D = Math.hypot(dx, dz); if (D < d.near + this.speed * .03) { this.dest = null; d.res && d.res(true); } else { const a = Math.atan2(dx, dz); let e = a - this.root.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); this.root.rotation.y += e * ease(dt, 9); want = d.speed * Math.min(1, .25 + D * 1.6) * Math.max(.12, Math.cos(clamp(e, -1.5, 1.5))); this.wantTurn = undefined; } }
    else if (this.wantTurn !== undefined) { let e = this.wantTurn - this.root.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); this.root.rotation.y += e * ease(dt, 7); if (Math.abs(e) < .01) this.wantTurn = undefined; this.shuffle = Math.min(1, Math.abs(e) * 2); } else this.shuffle = 0;
    this.speed = lerp(this.speed, want, ease(dt, 8)); if (this.speed > .01) { this.root.position.x += Math.sin(this.root.rotation.y) * this.speed * dt; this.root.position.z += Math.cos(this.root.rotation.y) * this.speed * dt; }
    const go = clamp(Math.max(this.speed / B.s / 1.1, (this.shuffle || 0) * .5), 0, 1), run = clamp((this.speed / B.s - 1.7) / 1.6, 0, 1), stride = lerp(.34, .85, run) * (.5 + B.leg); this.phase += dt * (this.speed > .05 ? this.speed / B.s / stride * PI : 7 * (this.shuffle || 0)) ; if (run > .5) this.pant = Math.min(6, this.pant + dt * 3); else this.pant = Math.max(0, this.pant - dt);
    // ease into the pose
    const w = this.want(), c = this.cur || (this.cur = {...w}), k = snap ? 1 : ease(dt, this.pose === "belly" || c.roll > .1 ? 5 : 8); for (const q in w) c[q] = lerp(c[q], w[q], k);
    // hops, breathing, shivers of joy
    this.asleep = lerp(this.asleep, this.wantSleep, ease(dt, 2.4)); this.poorly = lerp(this.poorly, this.wantPoorly, ease(dt, 2.4)); const br = Math.sin(t * (this.asleep > .5 ? 1.2 : 2.1)) * .014 * (1 + this.asleep); let sy = 1 + br, hop = 0, bz = 0, bx = 0, spin = 0;
    if (this.hopT < this.hopN * .42) { this.hopT += dt; const q = Math.min(1, (this.hopT % .42) / .42); hop = Math.sin(q * PI) * .24 * calm; sy += Math.sin(q * PI * 2) * .06 * calm; }
    if (this.shakeT < 1.25) { this.shakeT += dt; const q = this.shakeT / 1.25; bz = Math.sin(this.shakeT * 34) * .2 * Math.sin(q * PI) * calm; }
    if (this.spinT < .9) { this.spinT += dt; const q = clamp(this.spinT / .9, 0, 1); spin = q * q * (3 - 2 * q) * PI * 2; hop += Math.sin(q * PI) * .1; if (this.spinT >= .9) spin = 0; }
    const ph = this.phase, trot = Math.abs(Math.sin(ph)); hop += (go * (1 - run) * trot * .03 + run * (.5 + .5 * Math.sin(ph * 1)) * .13) * calm; bx = run * Math.cos(ph) * .11 * calm; bz += go * (1 - run) * Math.sin(ph) * .03 * calm; if (this.wagT > 0) { this.wagT -= dt; bz += Math.sin(t * 15) * .02 * calm; }
    this.bob.position.y = hop; this.bob.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy)); this.bob.rotation.set(bx, spin, bz);
    // roll round the middle of the body
    const roll = c.roll + (this.rollBy || 0), cy = c.hy + .05, rk = (1 - Math.cos(roll)) / 2; this.rolls.rotation.z = roll; this.rolls.position.y = lerp(cy, r * 1.05 + .24, rk) + Math.abs(Math.sin(roll)) * .02; this.inner.position.y = -cy;
    const th = -c.p; this.trunk.position.set(0, c.hy, c.tz); this.trunk.rotation.x = th; this.trunk.rotation.z = this.pose === "belly" ? Math.sin(t * 5) * .1 * calm : 0;
    // legs
    const lift = lerp(.1, .22, run) * (.4 + B.leg), sn = Math.sin(th), cs = Math.cos(th);
    for (const g of this.legs) {
      const jy = c.hy - .05 * cs - g.jz * sn, jz = c.tz - .05 * sn + g.jz * cs; let fy = this.pr, fz = (g.f ? L * .46 : -L / 2), ang = 0;
      if (g.f) { fz += g.s < 0 ? c.fz0 : c.fz1; fy += g.s < 0 ? c.fy0 : c.fy1; if (g.s > 0 && c.fy1 > .1) { ang = -.9 * clamp(c.fy1 * 2, 0, 1); fy += Math.sin(t * 6) * .03 * calm * (this.waving || 0); } } else { fz += c.hz; if (g.s > 0 && c.hy2 > .05) { fy += c.hy2 + Math.sin(t * 24) * .07 * calm; fz += .22; } }
      if (go > .01) { const o = run > .3 ? (g.f ? 0 : PI) + g.s * .35 : (g.f ? 0 : PI) + (g.s > 0 ? PI : 0), q = ph + o, S = stride * .5 * go; fz += Math.cos(q) * S * (this.speed > .05 ? 1 : .15); const up = Math.max(0, -Math.sin(q)); fy += up * lift * go; ang = up * .5 * go; }
      if (this.dig > 0 && g.f) { const q = t * 15 + (g.s > 0 ? PI : 0); fz += .16 + Math.cos(q) * .16; fy += Math.max(0, -Math.sin(q)) * .16; }
      if (c.air > .01) { const wv = this.pose === "belly" ? Math.sin(t * 6 + g.i * 1.7) * .05 * calm : 0, ay = jy - (this.a + this.b) * (g.f ? (this.pose === "up" ? .35 : .55) : .6) + wv, az = jz + (g.f ? (this.pose === "up" ? .3 : .16) : .14); if (this.pose !== "up" && !(c.roll < .3 && this.pose !== "belly") || g.f) { fy = lerp(fy, ay, c.air); fz = lerp(fz, az, c.air); ang = lerp(ang, -.6, c.air); } }
      const dy = fy - jy, dz = fz - jz, A = this.a, C = this.b, D = clamp(Math.hypot(dy, dz), Math.abs(A - C) + .03, A + C - .002), ph0 = Math.atan2(-dz, -dy), ca = Math.acos(clamp((A * A + D * D - C * C) / (2 * A * D), -1, 1)), kn = PI - Math.acos(clamp((A * A + C * C - D * D) / (2 * A * C), -1, 1)), side = g.f ? 1 : -1, u = ph0 + side * ca, lo = -side * kn;
      const out = g.s * (g.f ? c.sp : c.hs + c.sp); g.up.rotation.set(u - th, 0, out); g.lo.rotation.x = lo; g.pw.rotation.x = ang - (u + lo);
      g.up.position.x = g.x;
    }
    // head: level whatever the body does, looking at something or about
    this.neck.rotation.x = c.p * .92 + c.n + run * .25; const nx = this.neck.rotation.x + th; let wy = 0, wp = c.hp; const A = this.asleep > .5, busy = this.pose === "eat" || this.pose === "sniff" || this.pose === "dig" || this.pose === "sleep";
    if (this.look && !A && !busy) { this.root.updateWorldMatrix(true, false); const v = this._v || (this._v = V()); v.copy(this.look); this.root.worldToLocal(v); const hx = c.tz + L * Math.cos(c.p) + .1, hyy = c.hy + L * Math.sin(c.p) + r * .55 + this.nl + .25; v.y -= hyy; v.z -= hx; if (roll > 1.5) { v.x *= -1; v.y *= -1; } wy = clamp(Math.atan2(v.x, Math.max(.25, v.z)), -.95, .95); wp += clamp(-Math.atan2(v.y, Math.hypot(v.x, v.z)), -.55, .6); } else if (!A && !busy) { wy = (Math.sin(t * .37) * .32 + Math.sin(t * .83) * .12) * calm * (1 - this.poorly * .7); wp += Math.sin(t * .51) * .07 * calm; } wp += this.poorly * .16;
    this.yaw = lerp(this.yaw, wy, ease(dt, 6)); this.pitch = lerp(this.pitch, wp, ease(dt, 7)); this.tilt = lerp(this.tilt, this.wantTilt + (this.wagT > 0 ? Math.sin(t * 6) * .09 * calm : 0), ease(dt, 7)); let hx = this.pitch, hy = this.yaw, hz = this.tilt;
    if (this.shakeT < 1.25) hy += Math.sin(this.shakeT * 30) * .35 * Math.sin(this.shakeT / 1.25 * PI) * calm; if (this.nodT < .9) { this.nodT += dt; hx += Math.sin(this.nodT / .9 * PI * 4) * .14; } if (this.pose === "scratch") { hz += .34; hx += .12; }
    if (this.sneezeT < .95) { this.sneezeT += dt; const q = this.sneezeT / .95; hx += q < .6 ? -.34 * step01(0, .5, q) : .5 * (1 - (q - .6) / .4); } if (this.barkT < .3) { this.barkT += dt; hx -= Math.sin(this.barkT / .3 * PI) * .16; }
    this.head.rotation.set(hx - nx, hy, hz, "YXZ"); this.head.scale.setScalar(1);
    // mouth: panting after a run, chewing, barking, licking
    let op = this.wantOpen; if (this.chewT > 0) { this.chewT -= dt; op = Math.max(op, .28 + Math.sin(t * 19) * .28); } if (this.barkT < .3) op = Math.sin(this.barkT / .3 * PI); if (this.sneezeT > .5 && this.sneezeT < .85) op = .8; const pant = !A && this.pant > 0 && this.chewT <= 0; if (pant) op = Math.max(op, .5 + Math.sin(t * 14) * .12); else if (this.wagT > .1 && !A) op = Math.max(op, .42); if (this.lickT > 0) { this.lickT -= dt; op = Math.max(op, .35 + Math.sin(t * 12) * .15); }
    this.open = lerp(this.open, op, ease(dt, 18)); this.jaw.rotation.x = this.open * .52; for (const g of this.gums) g.visible = this.open > .06; const out = (pant || this.wagT > .1 || this.lickT > 0) && !A ? 1 : 0; this.out = lerp(this.out || 0, out, ease(dt, 10)); this.tongue.position.z = this.tz0 ??= this.tongue.position.z; this.tongue.position.z = this.tz0 + this.out * .07; this.tongue.position.y = .035 - this.out * .012; this.tongue.rotation.x = this.out * .32;
    // eyes
    this.blinkAt -= dt; if (this.blinkAt < 0) { this.blink = .15; this.blinkAt = 1.8 + Math.random() * 3.6; } this.blink -= dt; const shut = this.asleep > .5 || this.joy > 0 || (this.pose === "belly" && c.roll > 2.4) || (this.sneezeT > .3 && this.sneezeT < .85); if (this.joy > 0) this.joy -= dt; for (const e of this.eyes) { e.visible = !shut; e.scale.y = lerp(e.scale.y, this.blink > 0 ? .08 : 1 - this.poorly * .34, ease(dt, 30)); } for (const l of this.lids) l.visible = shut;
    // ears swing behind the head, tail says how it feels
    const vel = (this.bob.position.y - this.head0) / Math.max(dt, .004); this.head0 = this.bob.position.y; this.earV += ((-vel * .22 - this.earA) * 60 - this.earV * 7) * Math.min(dt, .03); this.earA += this.earV * Math.min(dt, .03); this.earA = clamp(this.earA, -.8, .9); const sh = this.shakeT < 1.25 ? Math.sin(this.shakeT * 34) * .7 * calm : 0;
    for (const e of this.ears) { const tw = Math.sin(t * 1.3 + e.s * 2) > .95 ? Math.sin(t * 32) * .16 : 0; if (e.hang) { e.rotation.z = e.s * (clamp(-this.earA, -.15, .9) + .04 * Math.sin(t * 1.2) - this.poorly * .1) + sh + tw * e.s; e.rotation.x = run * -.35; } else { e.rotation.z = -e.s * (this.poorly * .75 + run * .25) + tw * e.s * .6 + sh * .4; e.rotation.x = -this.poorly * .35 - run * .5; } }
    const wag = A ? .02 : this.poorly > .5 ? .06 : this.wagT > 0 ? .62 : .24 + .1 * this.mood, sp = this.wagT > 0 ? 17 : 7; this.wagP = (this.wagP || 0) + dt * sp; if (!B.cat) this.tail.rotation.y = Math.sin(this.wagP) * wag * calm; else this.tail.rotation.y = Math.sin(t * 1.6) * .35 * calm; this.tail.rotation.x = -th - this.poorly * .8 + c.tl * (["curl", "knot", "bun", "puff", "pom"].includes(B.tail) ? .2 : 1);
    this.extra && this.extra(dt, t);
  }
  dispose() { this.stay(); this.root.parent && this.root.parent.remove(this.root); const keep = new Set(this.clay.geo.values()); this.root.traverse((o) => { if (o.geometry && !keep.has(o.geometry)) o.geometry.dispose(); }); if (this.own) endClay(this.clay); }
}
function eyeGeo(r, c, slit) { const F = new Forge(), rim = "#231a2b"; F.add(new T.SphereGeometry(r, 16, 10), rim, [0, 0, 0], [1, 1.1, .8]); F.add(new T.SphereGeometry(r * .82, 16, 10), c, [0, -r * .03, r * .2], [1, 1.08, .8]); F.add(new T.SphereGeometry(r * .56, 14, 8), "#140e1a", [0, 0, r * .47], slit ? [.62, 1.25, .75] : [1, 1.05, .75]); F.add(new T.SphereGeometry(r * .27, 8, 6), "#ffffff", [-r * .3, r * .42, r * .72]); F.add(new T.SphereGeometry(r * .13, 8, 6), "#ffffff", [r * .3, -r * .28, r * .8]); return F.geo(); }
/* shared shapes and materials, so ten dogs cost little more than one */
export function newClay() { return {geo: new Map(), skin: new T.MeshStandardMaterial({vertexColors: true, roughness: .84}), wet: new T.MeshStandardMaterial({vertexColors: true, roughness: .14}), get(k, f) { let g = this.geo.get(k); if (!g) { g = f(); this.geo.set(k, g); } return g; }}; }
export function endClay(c) { for (const g of c.geo.values()) g.dispose(); c.geo.clear(); c.skin.dispose(); c.wet.dispose(); }
