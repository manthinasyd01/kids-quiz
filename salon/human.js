/* A person for the salon chair: a real face with a nose, lips, lashes and ears, any skin tone, from little ones to grandparents.
   The body and clothes come from the dress-up game (dressup/people.js). If that can't load, a salon cape takes their place. */
import {T, mat, put, ball, rod, ring} from "../3d/kit.js";
import {Person} from "../3d/person.js";

export const SKINS = [["#fbe3d2", "Very light"], ["#f6d2b5", "Light"], ["#eebb92", "Peach"], ["#d99e6c", "Tan"], ["#c68452", "Golden brown"], ["#a96b41", "Warm brown"], ["#8a5232", "Brown"], ["#6b3e26", "Deep brown"], ["#4a2a1b", "Very deep brown"]];
export const EYES = [["#4a2c1c", "Dark brown"], ["#7a4a24", "Brown"], ["#a5772c", "Hazel"], ["#4f8a4b", "Green"], ["#3d86c6", "Blue"], ["#7d8b99", "Grey"], ["#7b5cff", "Violet"]];
export const AGES = [["little", "Little one", 4], ["kid", "Kid", 8], ["teen", "Teenager", 15], ["grown", "Grown-up", 32], ["grand", "Grandparent", 72]];
export const ageId = (a) => a < 5 ? "little" : a < 13 ? "kid" : a < 20 ? "teen" : a < 60 ? "grown" : "grand";
export const isHuman = (c) => !!c && (c.t || "kid") === "kid" && c.id !== "ira";
/* the hairdos of the dress-up people, as names the salon's hair knows */
export const HAIR_AS = {mini: "beads", braids: "plaits", pony: "ponytail", buns: "spacebuns", wavy: "shaggy"};

/* a grandparent arrives with silver hair, unless a colour was chosen for them */
export const arrives = (c) => { const k = Math.max(0, Math.min(1, ((c.age || 8) - 55) / 15)), hc = /^#[0-9a-f]{6}$/i.test(c.hc || "") ? "#" + new T.Color(c.hc).lerp(new T.Color("#d9d6de"), c.hk ? 0 : k * .85).getHexString() : c.hc; return {...c, h: HAIR_AS[c.h] || c.h, hc}; };
/* someone brand new for the chair */
export const someone = () => { const a = (l) => l[Math.floor(Math.random() * l.length)], g = a(["girl", "boy"]); return {g, age: 8, t: "kid", c: a(SKINS)[0], ec: a(EYES.slice(0, 5))[0], h: g === "girl" ? a(["long", "curly", "wavy", "bunches", "plaits"]) : a(["short", "curly", "tousled", "wavy"]), hc: a(["#2b1d14", "#4d2c1a", "#7a4526", "#b5662e", "#e0b04f"]), oc: a(["#ff7ab8", "#1fa6e0", "#2bb673", "#ffc531", "#7b5cff"]), e: "round", m: "smile"}; };
/* another outfit from the dress-up wardrobe */
export function outfit(g) { if (!dress) return null; const a = (l) => l[Math.floor(Math.random() * l.length)], tint = () => a(["#ff7ab8", "#e0457b", "#ff8a1f", "#ffc531", "#2bb673", "#17c1b4", "#1fa6e0", "#7b5cff"]), have = (k, i) => dress.findPiece(k + ":" + i), tops = ["tee", "hoodie", "jacket", "jumper", "kurta"].filter((i) => have("top", i)), dresses = ["party", "sun", "lehenga"].filter((i) => have("dress", i)); try { const d = g === "girl" && dresses.length && Math.random() < .5, p = dress.newPiece(d ? "dress" : "top", a(d ? dresses : tops)); p.c = tint(); if (Math.random() < .5) p.p = a(["stripes", "zigzag"]); return d ? {dress: p} : {top: p}; } catch (e) { return null; } }

/* people for the days when the dress-up wardrobe can't be reached */
export const STANDBY = [["Tilly", "girl", 7, "#c68452", "beads", "#2b1d14"], ["Arlo", "boy", 9, "#fbe3d2", "shaggy", "#b5662e"], ["Meera", "girl", 34, "#a96b41", "long", "#2b1d14"], ["Bo", "boy", 4, "#6b3e26", "curly", "#2b1d14"], ["Skye", "girl", 15, "#f6d2b5", "ponytail", "#ff7ab8"], ["Pop", "boy", 72, "#d99e6c", "short", "#4d2c1a"]].map(([name, g, age, c, h, hc], i) => ({id: "s_" + name.toLowerCase(), name, g, age, t: "kid", c, h, hc, e: "round", m: i % 2 ? "smile" : "grin", oc: ["#ff7ab8", "#2bb673", "#e0457b", "#ffc531", "#7b5cff", "#1fa6e0"][i]}));

let dress = null, asked = null;
export const loadDress = () => asked || (asked = import("../dressup/people.js").then((m) => { dress = m; return m; }).catch(() => null));
export const dressed = () => dress;

const G = (x, w) => Math.exp(-(x * x) / (w * w)), smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/* the plain head everyone shares, so any hairdo fits anyone */
const base = (x, y, z) => { let r = 1 / Math.sqrt((x / .95) ** 2 + (y / 1.0) ** 2 + (z / .97) ** 2); if (y < 0) { const k = smooth(0, .9, -y); r *= 1 - .05 * k * Math.abs(x); r += .055 * G(Math.abs(x) - .62, .3) * G(y + .55, .3); } return r; };
/* what makes it a face: eye sockets, nose, lips, chin and cheeks. o is how grown-up the face is, 0 to 1 */
const detail = (x, y, z, o) => { if (z < .1) return 0; const a = Math.abs(x), f = smooth(.1, .45, z), n = .62 + .38 * o;
  return f * (-.05 * G(a - .33, .17) * G(y + .02, .13) + .012 * G(a - .3, .2) * G(y - .19, .07)
    + n * (.075 * G(x, .085) * smooth(.12, -.26, y) * smooth(-.42, -.34, y) + .125 * G(x, .085) * G(y + .305, .075) + .06 * G(a - .095, .05) * G(y + .335, .05))
    + (.05 - .03 * o) * G(a - .5, .22) * G(y + .36, .2) + .03 * G(x, .2) * G(y + .56, .1) - .025 * G(x, .22) * G(y + .72, .05) + (.035 + .03 * o) * G(x, .17) * G(y + .9, .12) + .02 * o * G(a - .42, .16) * G(y + .78, .16)); };

export class Human extends Person {
  makeHead() {
    const c = this.ch, age = this.age = c.age || 8, o = this.o = age < 5 ? 0 : age < 13 ? .18 : age < 20 ? .6 : 1; this.human = true; this.r = base; this.old = Math.max(0, Math.min(1, (age - 55) / 20));
    this.skullM = new T.MeshStandardMaterial({color: c.c, vertexColors: true, roughness: .52, envMapIntensity: .7}); this.skin = new T.MeshStandardMaterial({color: c.c, roughness: .55, envMapIntensity: .7}); this.skin2 = new T.MeshStandardMaterial({roughness: .6}); this.lipM = new T.MeshStandardMaterial({roughness: .34, side: T.DoubleSide}); this.lidM = new T.MeshStandardMaterial({roughness: .6, side: T.DoubleSide});
    const N = 112, M = 84, g = new T.SphereGeometry(1, N, M), p = g.attributes.position, col = new Float32Array(p.count * 3), d = (x, y, z) => { const k = base(x, y, z) + detail(x, y, z, o); return [x * k, y * k, z * k]; };
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), v = d(x, y, z), a = Math.abs(x), red = z > .1 ? .55 * G(a - .5, .2) * G(y + .3, .16) + .35 * G(x, .1) * G(y + .3, .08) : 0; p.setXYZ(i, ...v); col.set([1, 1 - red * .3, 1 - red * .26], i * 3); }
    g.setAttribute("color", new T.BufferAttribute(col, 3)); g.computeVertexNormals(); const n = g.attributes.normal, W = N + 1; for (let j = 0; j <= M; j++) { const a = j * W, b = a + N, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
    this.skull = put(this.head, g, this.skullM); this.skull.receiveShadow = true; this.faceParts = [this.skull]; this.dv = d;
    for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(s * .945, -.13, -.04); e.rotation.set(0, s * .42, -s * .1); const k = .9 + .12 * o; e.scale.setScalar(k); put(e, ball(1, 20), this.skin, 0, 0, 0, [.075, .2, .13]); const rim = put(e, ring(.135, .036, 26), this.skin, s * .045, .02, 0, [.72, 1.3, 1]); rim.rotation.y = Math.PI / 2; put(e, ball(1, 14), this.skin2, s * .062, .0, .015, [.03, .1, .055]); put(e, ball(1, 12), this.skin, s * .005, -.15, .02, [.045, .055, .05]); this.head.add(e); }
    this.nose = null; this.paintSkin(c.c);
  }
  /* any skin tone, at any time */
  paintSkin(c) {
    this.ch.c = c; const a = new T.Color(c), dark = a.getHSL({}).l < .3; this.skullM.color.copy(a); this.skin.color.copy(a); this.skin2.color.copy(a).multiplyScalar(.72); this.lidM.color.copy(a).lerp(new T.Color("#7a2f2a"), .16).multiplyScalar(.9);
    this.lipM.color.copy(a).lerp(new T.Color(dark ? "#a8434f" : "#cf4d5c"), dark ? .34 : .5).multiplyScalar(dark ? .95 : .92); if (this.fig) { this.fig.set({...this.fig.spec, c}); this.trimBody(); }
  }
  /* the point on the face straight in front of (x, y) */
  front(x, y, off = 0) { let z = Math.sqrt(Math.max(.02, 1 - x * x - y * y)), l, p; for (let i = 0; i < 6; i++) { l = Math.hypot(x, y, z) || 1; p = this.dv(x / l, y / l, z / l); const k = Math.hypot(x, y) / (Math.hypot(p[0], p[1]) || 1); z = Math.max(.05, p[2] * k + (z - z * 1) * 0); if (k > .999 && k < 1.001) break; } return new T.Vector3(x, y, z + off); }
  onFace(x, y) { return this.front(x, y); }
  /* a soft piece of skin, lip or paint lying on the face between an upper and a lower line. Lines give y for t from -1 to 1. */
  patch(cx, w, up, low, m, {bulge = .012, off = .004, nx = 20, ny = 6, at = null, uv = null, z = null} = {}) {
    const pos = [], uvs = [], idx = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const t = i / nx * 2 - 1, a = up(t), b = low(t), y = a + (b - a) * j / ny, x = cx + t * w, p = this.front(x, y, off + bulge * Math.sin(j / ny * Math.PI) * Math.sqrt(Math.max(0, 1 - t * t))); if (z !== null) p.z = Math.max(p.z, z); if (at) p.sub(at); pos.push(p.x, p.y, p.z); if (uv) uvs.push(...uv(x, y)); if (i < nx && j < ny) { const k = j * (nx + 1) + i; idx.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); if (uv) g.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals(); const o = new T.Mesh(g, m); o.receiveShadow = true; return o;
  }
  /* a line on the face that is thick in the middle and thin at its ends */
  stroke(pts, w, m, off = .008, at = null) { const c = new T.CatmullRomCurve3(pts.map(([x, y]) => { const p = this.front(x, y, off); return at ? p.sub(at) : p; })), g = new T.TubeGeometry(c, 22, 1, 6), p = g.attributes.position, q = new T.Vector3(); for (let i = 0; i <= 22; i++) { const e = c.getPointAt(i / 22), k = w * (.3 + .7 * Math.sin(Math.min(1, i / 22 * .94 + .06) * Math.PI)); for (let j = 0; j <= 6; j++) { const n = i * 7 + j; q.fromBufferAttribute(p, n).sub(e).multiplyScalar(k).add(e); p.setXYZ(n, q.x, q.y, q.z); } } g.computeVertexNormals(); const o = new T.Mesh(g, m); o.castShadow = false; return o; }
  makeFace() {
    const c = this.ch, H = this.head, o = this.o, girl = c.g === "girl" || (!c.g && /long|plait|bunch|pony|bun|braid|wavy|beads/i.test(c.h || "")), ink = mat("#2a1a18", {r: .5}), hair = /^#[0-9a-f]{6}$/i.test(c.hc || "") ? c.hc : "#5a3420", grey = new T.Color(hair).lerp(new T.Color("#d9d6de"), this.old * .85);
    const browC = grey.clone(); const l = browC.getHSL({}); browC.multiplyScalar(l.l > .45 ? .62 : .8); if (l.s > .75 && l.l > .3) browC.lerp(new T.Color("#4a2f22"), .55); this.browM = new T.MeshStandardMaterial({color: browC, roughness: .8});
    // eyes: a painted eyeball slides about behind an almond-shaped opening
    const cv = document.createElement("canvas"); cv.width = cv.height = 256; this.eyeX = cv.getContext("2d"); this.eyes = []; this.brows = []; this.cheeks = []; const ew = .188 - .036 * o, eh = (c.e === "sparkle" ? .142 : .13) - .04 * o, ex = .335, ey = -.03;
    for (const s of [-1, 1]) {
      const at = this.front(s * ex, ey), g = new T.Group(); g.position.copy(at); H.add(g); const open = new T.Group(); g.add(open); const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
      const up = (t) => ey + eh * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t * s < 0 ? t * .98 : t), 2.3)), .62) + t * s * .018, low = (t) => ey - eh * .74 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.2)), .7) + t * s * .018, span = .26;
      open.add(this.patch(s * ex, ew, up, low, new T.MeshPhysicalMaterial({map: tex, roughness: .12, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .5}), {bulge: .035, off: .006, nx: 22, ny: 12, at, uv: (x, y) => [(x - s * ex) / span / 2 + .5, (y - ey) / span / 2 + .5]}));
      const lash = [-1, -.6, -.2, .2, .6, 1].map((t) => [s * ex + t * ew * 1.03, up(t) + .004]); if (s < 0) lash.reverse(); open.add(this.stroke(lash, girl ? .021 : .015, ink, .024, at)); open.add(this.stroke([-1, -.5, 0, .5, 1].map((t) => [s * ex + t * ew, low(t) - .004]), .008, this.skin2, .008, at));
      if (girl) for (const [t, dx, dy] of [[.98, .05, .035], [.8, .045, .055], [.55, .03, .06]]) open.add(this.stroke([[s * (ex + t * ew), up(t * s)], [s * (ex + t * ew + dx * .6), up(t * s) + dy * .55], [s * (ex + t * ew + dx), up(t * s) + dy]], .009, ink, .03, at));
      const crease = this.stroke([-.9, -.4, .1, .6, 1].map((t) => [s * ex + t * ew, up(t) + .042]), .008, this.skin2, .002); H.add(crease);
      const hl = new T.Group(); hl.position.z = 0; open.add(hl); const w = new T.MeshBasicMaterial({color: "#ffffff"}); put(hl, ball(1, 12), w, .032, .036, .047, [.02, .023, .006]).castShadow = false; put(hl, ball(1, 8), w, -.028, -.03, .045, [.01, .011, .005]).castShadow = false;
      const shut = this.stroke([[-1, -.02], [-.4, .035], [.4, .035], [1, -.02]].map(([t, y]) => [s * ex + t * ew * .95, ey + y]), .018, ink, .012); H.add(shut); const nap = this.stroke([[-1, 0], [-.4, -.05], [.4, -.05], [1, 0]].map(([t, y]) => [s * ex + t * ew, ey + y]), girl ? .021 : .016, ink, .014); H.add(nap);
      this.eyes.push({g, open, hl, shut, nap, s, tex});
      const bw = girl ? .034 : .046, by = .2 - .03 * o, b = this.patch(s * (ex + .01), .185, (t) => by + .03 * (1 - t * t) + t * s * .0 + bw * .5 * (1 - .75 * smooth(0, 1, t * s)), (t) => by + .03 * (1 - t * t) - bw * .5 * (1 - .75 * smooth(0, 1, t * s)), this.browM, {bulge: .012, off: .006, ny: 4}); b.castShadow = false; H.add(b); this.brows.push(b);
    }
    this.paintEyes(c.ec); if (c.a === "glasses" || (c.wear && c.wear.eyes)) { const m = mat(c.wear && c.wear.eyes ? c.wear.eyes.c || "#3b3b5c" : "#7b5cff", {r: .3}); for (const s of [-1, 1]) { const r = put(H, ring(.235, .02, 36), m, s * ex, ey, this.front(s * ex, ey).z + .1); r.rotation.y = s * .14; const a = put(H, rod(.014, .014, .9), m, s * .8, ey + .05, .42); a.rotation.set(Math.PI / 2, 0, s * .36); } put(H, rod(.018, .018, .2), m, 0, ey + .03, this.front(0, ey).z + .1).rotation.z = Math.PI / 2; }
    // little lines that come with a long and happy life
    if (this.old > .1) for (const s of [-1, 1]) { H.add(this.stroke([[s * .19, -.36], [s * .27, -.46], [s * .29, -.58]], .01, this.skin2, .002)); for (const k of [0, 1]) H.add(this.stroke([[s * .53, -.02 - k * .05], [s * .6, .0 - k * .07], [s * .66, .03 - k * .1]], .007, this.skin2, .001)); H.add(this.stroke([[-.25, .38 + s * .035], [0, .4 + s * .035], [.25, .38 + s * .035]], .007, this.skin2, .001)); }
    if (c.fr) for (const s of [-1, 1]) for (const [x, y] of [[.42, -.26], [.5, -.21], [.55, -.29], [.36, -.3], [.47, -.32], [.62, -.24]]) put(H, ball(1, 8), this.skin2, ...h3(this.front(s * x, y, .001)), [.012, .012, .004]).castShadow = false;
    for (const s of [-1, 1]) put(H, ball(1, 10), this.skin2, ...h3(this.front(s * .05, -.365, -.012)), [.024, .012, .02]).castShadow = false;
    // the mouth, one set of lips for every mood
    const y0 = -.56, M = this.mouths = {}, inside = mat("#4a1522", {r: .8}), teeth = mat("#fffdf8", {r: .25}), tongue = mat("#e0637a", {r: .5}), full = girl ? 1.12 : 1, w0 = .185 + .02 * o, two = (m) => { m.material.side = T.DoubleSide; return m; }; inside.side = teeth.side = T.DoubleSide;
    const lips = (w, bend, gap, k = 1) => { const g = new T.Group(), e = (t) => Math.sqrt(Math.max(0, 1 - t * t)), mid = (t) => y0 + bend * t * t, a = (t) => mid(t) + gap * .25 * e(t), b = (t) => mid(t) - gap * e(t);
      if (gap > .01) { g.add(this.patch(0, w * .97, (t) => a(t) + .008, (t) => b(t) - .008, inside, {bulge: 0, off: .004})); }
      g.add(this.patch(0, w, (t) => a(t) + full * k * (.05 * Math.pow(e(t), .8) - .014 * G(t, .16)), a, this.lipM, {bulge: .02, off: .003})); g.add(this.patch(0, w * .96, b, (t) => b(t) - full * k * .058 * Math.pow(e(t), .8), this.lipM, {bulge: .026, off: .003})); if (gap <= .01) g.add(this.stroke([-1.08, -.6, -.2, .2, .6, 1.08].map((t) => [t * w, mid(t)]), .009, inside, .012)); return g; };
    M.smile = lips(w0, .045, 0); M.cat = lips(w0 * 1.1, .07, 0); M.oh = lips(.09, 0, .1, .9);
    M.grin = lips(w0 * 1.28, .085, .115); { const e = (t) => Math.sqrt(Math.max(0, 1 - t * t)), w = w0 * 1.28, mid = (t) => y0 + .085 * t * t; M.grin.add(this.patch(0, w * .84, (t) => mid(t * .84) + .03 * e(t), (t) => mid(t * .84) - .035 * e(t), teeth, {bulge: .004, off: .01})); M.grin.add(this.patch(0, w * .5, (t) => y0 - .06 + .02 * e(t), (t) => y0 - .062 - .042 * e(t), tongue, {bulge: .01, off: .007})); }
    M.tongue = lips(w0 * 1.1, .06, .05); M.tongue.add(two(this.patch(.02, .07, (t) => y0 - .02, (t) => y0 - .06 - .09 * Math.sqrt(Math.max(0, 1 - t * t)), tongue, {bulge: .03, off: .02})));
    for (const k in M) { M[k].visible = false; M[k].traverse((q) => { q.castShadow = false; }); H.add(M[k]); } this.rest = M[c.m] ? c.m : "smile"; this.setMood(this.rest);
  }
  paintEyes(c) {
    const e = /^#[0-9a-f]{6}$/i.test(c || "") ? c : "#5a3420", x = this.eyeX, R = 256 * (.107 - .014 * this.o) / .52; this.ch.ec = e; x.fillStyle = "#fffdfb"; x.fillRect(0, 0, 256, 256); let g = x.createLinearGradient(0, 60, 0, 130); g.addColorStop(0, "#b9b3c9"); g.addColorStop(1, "#b9b3c900"); x.fillStyle = g; x.fillRect(0, 0, 256, 130);
    const a = new T.Color(e), st = (k) => "#" + a.clone().multiplyScalar(k).getHexString(); g = x.createRadialGradient(128, 136, 4, 128, 128, R); g.addColorStop(0, st(1.7)); g.addColorStop(.62, st(1.12)); g.addColorStop(.86, st(.7)); g.addColorStop(1, st(.28)); x.fillStyle = g; x.beginPath(); x.arc(128, 128, R, 0, 7); x.fill();
    x.globalAlpha = .28; x.strokeStyle = st(2.3); x.lineWidth = 1.4; for (let i = 0; i < 36; i++) { const n = i / 36 * 6.283, k = R * (.72 + .16 * ((i * 7) % 5) / 5); x.beginPath(); x.moveTo(128 + Math.cos(n) * R * .45, 128 + Math.sin(n) * R * .45); x.lineTo(128 + Math.cos(n) * k, 128 + Math.sin(n) * k); x.stroke(); } x.globalAlpha = 1; x.fillStyle = "#120c12"; x.beginPath(); x.arc(128, 128, R * .47, 0, 7); x.fill(); for (const q of this.eyes) q.tex.needsUpdate = true;
  }
  makeBody() {
    const c = this.ch; if (!dress) { super.makeBody(); this.body.children[0].material = this.skin; return; }
    const B = this.body = new T.Group(); this.root.add(B); let wear = {...(c.wear || {})}; for (const k of ["hat", "eyes", "hand", "back", "paint"]) delete wear[k];
    try { if (!wear.dress && !wear.top) { const p = dress.newPiece("top", "tee"); p.c = c.oc && c.oc !== "#ffffff" ? c.oc : "#8fd3ff"; wear.top = p; } } catch (e) {}
    const f = this.fig = dress.makePerson({t: "kid", c: c.c, g: c.g, age: this.age, h: "none", hc: "#4d2c1a", e: "round", m: "smile", wear}, {calm: this.calm}), d = f.d, hr = d.hr; this.trimBody(); f.group.scale.setScalar(1 / hr); f.group.position.y = -(d.L + d.Th + hr) / hr; B.add(f.group); f.update(1 / 60);
    // where hair rests: a neck, then round the shoulders and arms
    const W = (d.bodyR(.82) + d.armR * 1.35) / hr, sh = -1 - (d.Th * .155 - d.armR) / hr, zs = Math.min(.95, (d.tr * d.zs + .035) / hr / W); this.capeZ = zs; this.capeR = (y) => y > -.92 ? 0 : y > sh ? .36 + (-.92 - y) * .5 : Math.min(W, .42 + (W - .42) * Math.sqrt(Math.min(1, (sh - y) / .3)));
  }
  trimBody() { const J = this.fig.J; for (const j of ["skirt", "legL", "legR"]) J[j].visible = false; J.head.children.forEach((o) => { o.visible = false; }); }
  wave(name) { if (this.fig && !this.calm) this.fig.act(name); }
  step(dt) {
    super.step(dt); const joy = this.joy > 0;
    for (const e of this.eyes) { if (e.shut.visible) { e.open.visible = true; e.shut.visible = false; } e.open.position.set(0, 0, 0); e.open.scale.y *= joy ? .8 : 1; e.hl.position.set(this.lookNow.x * .006, this.lookNow.y * .006, 0); e.tex.offset.set(-this.lookNow.x * .085, -this.lookNow.y * .06); }
    if (this.fig) { const J = this.fig.J.head.rotation; this.fig.update(dt); void J; this.body.scale.y = 1; this.body.position.y = this.head.position.y * .5; }
  }
  drop() { if (this.fig) this.fig.dispose(); }
}
const h3 = (v) => [v.x, v.y, v.z];
