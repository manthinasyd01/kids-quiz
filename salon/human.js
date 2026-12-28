/* A person for the salon chair: a real face with a nose, lips, lashes and ears, any skin tone, from little ones to grandparents.
   The body and clothes come from the dress-up game (dressup/people.js). If that can't load, a salon cape takes their place. */
import {T, mat, put, ball, rod, ring} from "../3d/kit.js";
import {Person} from "../3d/person.js";
import {FACES, CAST, personality} from "./cast.js";
import {fit, mask, suit} from "./heroes.js";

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
/* what makes it a face: soft eye sockets, a button nose, a little chin and round cheeks. o is how grown-up the face is, 0 to 1; v is what makes this one theirs */
const detail = (x, y, z, o, v) => { if (z < .1) return 0; const a = Math.abs(x), f = smooth(.1, .45, z), n = (.8 + .3 * o) * v.nose, w = .095 * v.noseW;
  return f * (-.03 * G(a - .36, .2) * G(y + .05, .2) + .02 * o * v.nose * G(x, .09) * smooth(.1, -.2, y) * smooth(-.4, -.3, y)
    + n * (.105 * G(x, w) * G(y + .29, .075) + .03 * G(a - w * .95, .05) * G(y + .315, .045))
    + (v.muzzle || 0) * (.24 * G(x, .34) * G(y + .47, .24) - .02 * G(x, .05) * G(y + .5, .08))
    + (.055 - .02 * o) * v.cheek * G(a - .54, .22) * G(y + .36, .2) + .02 * G(x, .2) * G(y + .55, .11) + (.045 + .02 * o) * v.chin * G(x, .2) * G(y + .88, .14) + .05 * v.jaw * G(a - .46, .2) * G(y + .78, .18)); };
/* how far cheeks move when they are puffed up, and when they are pushed up by a smile */
const puffed = (x, y, z) => z < .1 ? [0, 0] : [.25 * G(Math.abs(x) - .5, .2) * G(y + .44, .2), .045 * G(Math.abs(x) - .5, .16) * G(y + .3, .11)];
/* everybody's face is a little different, and always the same for the same person */
export const seedOf = (c) => { let h = 7; for (const k of String(c.id || c.name || c.c + c.h)) h = (h * 31 + k.charCodeAt(0)) >>> 0; return h; };
export function faceShape(c) { const h = seedOf(c), k = (i, a, b) => a + (b - a) * ((h >>> (i * 4)) % 16) / 15; return {eye: k(0, .95, 1.06), gap: k(1, -.012, .014), nose: k(2, .8, 1.25), noseW: k(3, .85, 1.25), cheek: k(4, .7, 1.5), chin: k(5, .5, 1.5), jaw: k(6, -.4, c.g === "boy" ? 1 : .3), brow: k(7, .85, 1.3), ...(c.look || {})}; }

export class Human extends Person {
  makeHead() {
    const c = this.ch, V = this.v = faceShape(c), age = this.age = c.age || 8, o = this.o = age < 5 ? 0 : age < 13 ? .18 : age < 20 ? .6 : 1; this.human = true; this.r = base; this.old = Math.max(0, Math.min(1, (age - 55) / 20));
    this.skullM = new T.MeshStandardMaterial({color: c.c, vertexColors: true, roughness: .52, envMapIntensity: .7}); this.skin = new T.MeshStandardMaterial({color: c.c, roughness: .55, envMapIntensity: .7}); this.skin2 = new T.MeshStandardMaterial({roughness: .6}); this.lipM = new T.MeshStandardMaterial({roughness: .34, side: T.DoubleSide}); this.lidM = new T.MeshStandardMaterial({roughness: .6, side: T.DoubleSide});
    const N = 112, M = 84, g = new T.SphereGeometry(1, N, M), p = g.attributes.position, col = new Float32Array(p.count * 3), puf = new Float32Array(p.count * 4), d = (x, y, z) => { const k = base(x, y, z) + detail(x, y, z, o, V); return [x * k, y * k, z * k]; };
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), v = d(x, y, z), a = Math.abs(x), red = z > .1 ? G(a - .56, .17) * G(y + .33, .13) + .3 * G(x, .09) * G(y + .3, .07) : 0; p.setXYZ(i, ...v); col.set([1, 1 - red * .3, 1 - red * .22], i * 3); const e = puffed(x, y, z), l = Math.hypot(...v); puf.set([v[0] / l, v[1] / l, e[0], e[1]], i * 4); }
    g.setAttribute("color", new T.BufferAttribute(col, 3)); g.setAttribute("puf", new T.BufferAttribute(puf, 4)); g.computeVertexNormals(); const n = g.attributes.normal, W = N + 1; for (let j = 0; j <= M; j++) { const a = j * W, b = a + N, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
    // cheeks that can move: pushed up by a smile, or blown up like balloons
    this.puff = {value: new T.Vector2()}; this.skullM.onBeforeCompile = (h) => { h.uniforms.uPuff = this.puff; h.vertexShader = "attribute vec4 puf;\nuniform vec2 uPuff;\n" + h.vertexShader.replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nfloat pk = puf.z * uPuff.x + puf.w * uPuff.y; vec3 pd = vec3(puf.xy, sqrt(max(0., 1. - dot(puf.xy, puf.xy))) * sign(position.z)); { vec3 pc = vec3(sign(position.x) * .5, -.46, .7); objectNormal = normalize(objectNormal + (pd - normalize(pc)) * pk * 9.); }").replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed += pd * pk;"); };
    this.skull = put(this.head, g, this.skullM); this.skull.receiveShadow = true; this.faceParts = [this.skull]; this.dv = d;
    if (!c.beast) for (const s of [-1, 1]) { const e = new T.Group(); e.position.set(s * .945, -.13, -.04); e.rotation.set(0, s * .42, -s * .1); const k = .9 + .12 * o; e.scale.setScalar(k); put(e, ball(1, 20), this.skin, 0, 0, 0, [.075, .2, .13]); const rim = put(e, ring(.135, .036, 26), this.skin, s * .045, .02, 0, [.72, 1.3, 1]); rim.rotation.y = Math.PI / 2; put(e, ball(1, 14), this.skin2, s * .062, .0, .015, [.03, .1, .055]); put(e, ball(1, 12), this.skin, s * .005, -.15, .02, [.045, .055, .05]); this.head.add(e); }
    this.nose = null; this.paintSkin(c.c);
  }
  /* any skin tone, at any time */
  paintSkin(c) {
    this.ch.c = c; const a = new T.Color(c), dark = a.getHSL({}).l < .3; this.skullM.color.copy(a); this.skin.color.copy(a); this.skin2.color.copy(a).multiplyScalar(.72); this.lidM.color.copy(a).lerp(new T.Color("#7a2f2a"), .1).multiplyScalar(.93); if (this.eyes) for (const e of this.eyes) if (e.lidC) e.lidC.value.copy(this.ch.mask ? new T.Color(this.ch.mask).multiplyScalar(.9) : this.lidM.color);
    this.lipM.color.copy(a).lerp(new T.Color(dark ? "#a8434f" : "#cf4d5c"), dark ? .36 : .42).multiplyScalar(dark ? .98 : .95); if (this.fig) { this.fig.set({...this.fig.spec, c}); this.trimBody(); }
  }
  /* the point on the face straight in front of (x, y) */
  front(x, y, off = 0) { if (this.v.muzzle) { let a = .05, b = 1.7; for (let i = 0; i < 13; i++) { const z = (a + b) / 2, l = Math.hypot(x, y, z), p = this.dv(x / l, y / l, z / l); if (Math.hypot(...p) > l) a = z; else b = z; } return new T.Vector3(x, y, a + off); } let z = Math.sqrt(Math.max(.02, 1 - x * x - y * y)), l, p; for (let i = 0; i < 6; i++) { l = Math.hypot(x, y, z) || 1; p = this.dv(x / l, y / l, z / l); const k = Math.hypot(x, y) / (Math.hypot(p[0], p[1]) || 1); z = Math.max(.05, p[2] * k + (z - z * 1) * 0); if (k > .999 && k < 1.001) break; } return new T.Vector3(x, y, z + off); }
  onFace(x, y) { return this.front(x, y); }
  /* a soft piece of skin, lip or paint lying on the face between an upper and a lower line. Lines give y for t from -1 to 1. */
  patch(cx, w, up, low, m, {bulge = .012, off = .004, nx = 20, ny = 6, at = null, uv = null, z = null} = {}) {
    const pos = [], uvs = [], idx = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const t = i / nx * 2 - 1, a = up(t), b = low(t), y = a + (b - a) * j / ny, x = cx + t * w, p = this.front(x, y, off + bulge * Math.sin(j / ny * Math.PI) * Math.sqrt(Math.max(0, 1 - t * t))); if (z !== null) p.z = Math.max(p.z, z); if (at) p.sub(at); pos.push(p.x, p.y, p.z); if (uv) uvs.push(...uv(x, y)); if (i < nx && j < ny) { const k = j * (nx + 1) + i; idx.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); if (uv) g.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals(); const o = new T.Mesh(g, m); o.receiveShadow = true; return o;
  }
  /* a line on the face that is thick in the middle and thin at its ends */
  stroke(pts, w, m, off = .008, at = null) { const c = new T.CatmullRomCurve3(pts.map(([x, y]) => { const p = this.front(x, y, off); return at ? p.sub(at) : p; })), g = new T.TubeGeometry(c, 22, 1, 6), p = g.attributes.position, q = new T.Vector3(); for (let i = 0; i <= 22; i++) { const e = c.getPointAt(i / 22), k = w * (.3 + .7 * Math.sin(Math.min(1, i / 22 * .94 + .06) * Math.PI)); for (let j = 0; j <= 6; j++) { const n = i * 7 + j; q.fromBufferAttribute(p, n).sub(e).multiplyScalar(k).add(e); p.setXYZ(n, q.x, q.y, q.z); } } g.computeVertexNormals(); const o = new T.Mesh(g, m); o.castShadow = false; return o; }
  makeFace() {
    const c = this.ch, H = this.head, o = this.o, V = this.v, girl = c.g === "girl" || (!c.g && /long|plait|bunch|pony|bun|braid|wavy|beads/i.test(c.h || "")), ink = mat("#2a1a1c", {r: .5}), hair = /^#[0-9a-f]{6}$/i.test(c.hc || "") ? c.hc : "#5a3420", grey = new T.Color(hair).lerp(new T.Color("#d9d6de"), this.old * .85);
    const browC = grey.clone(); const l = browC.getHSL({}); browC.multiplyScalar(l.l > .45 ? .62 : .8); if (l.s > .75 && l.l > .3) browC.lerp(new T.Color("#4a2f22"), .45); this.browM = new T.MeshStandardMaterial({color: browC, roughness: .8});
    // eyes: big and round. A painted eyeball slides about behind the opening, and lids can come over it from above and below
    const cv = document.createElement("canvas"); cv.width = cv.height = 256; this.eyeX = cv.getContext("2d"); this.eyes = []; this.brows = []; this.cheeks = []; const ew = (.232 - .034 * o) * V.eye, eh = ((c.e === "sparkle" ? .262 : .25) - .062 * o) * V.eye, ex = .365 + V.gap, ey = -.05, span = SPAN;
    if (c.mask) mask(this); const lift = c.mask ? .024 : .008;
    for (const s of [-1, 1]) {
      const at = this.front(s * ex, ey), g = new T.Group(); g.position.copy(at); H.add(g); const open = new T.Group(); g.add(open); const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
      const up = (t) => ey + eh * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.15)), .52) * .96 + t * s * .012, low = (t) => ey - eh * .8 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.1)), .56) + t * s * .012;
      const lid = {value: {x: 1, y: 0, z: -1, w: 0}}, lidC = {value: c.mask ? new T.Color(c.mask).multiplyScalar(.9) : this.lidM.color.clone()}, m = new T.MeshPhysicalMaterial({map: tex, roughness: .16, clearcoat: .7, clearcoatRoughness: .06, envMapIntensity: .4}); m.onBeforeCompile = (h) => { h.uniforms.uLid = lid; h.uniforms.uSkin = lidC; h.vertexShader = "varying vec2 vEye;\n" + h.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvEye = (uv - .5) * " + (span * 2).toFixed(3) + ";"); h.fragmentShader = "varying vec2 vEye;\nuniform vec4 uLid;\nuniform vec3 uSkin;\n" + h.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
  float lt = vEye.y - (uLid.x + uLid.y * vEye.x * ${s.toFixed(1)} - 1.1 * vEye.x * vEye.x), lb = (uLid.z - 1.6 * vEye.x * vEye.x) - vEye.y, lid = smoothstep(-.004, .004, max(lt, lb));
  float hi = max(1. - smoothstep(.047, .056, length(vEye - vec2(.052, .078))), 1. - smoothstep(.02, .027, length(vEye - vec2(-.062, -.062)))) * (1. - lid);
  diffuseColor.rgb = mix(mix(diffuseColor.rgb, vec3(1.), hi), uSkin, lid); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.03, .012, .014), (1. - smoothstep(.006, .013, abs(lt))) * step(uLid.x, .9)); diffuseColor.rgb = mix(diffuseColor.rgb, uSkin * .6, (1. - smoothstep(.003, .008, abs(lb))) * step(-.9, uLid.z));`).replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(.55) * hi;").replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .8, lid);").replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\nmaterial.clearcoat *= 1. - lid;"); };
      m.customProgramCacheKey = () => "eye" + s + span; open.add(this.patch(s * ex, ew, up, low, m, {bulge: .05, off: lift, nx: 26, ny: 16, at, uv: (x, y) => [(x - s * ex) / span / 2 + .5, (y - ey) / span / 2 + .5]}));
      const lash = [-1, -.85, -.5, 0, .5, .85, 1].map((t) => [s * ex + t * ew * 1.02, up(t) + .006]); if (girl) { const e = s > 0 ? lash.length - 1 : 0; lash[e] = [s * (ex + ew * 1.17), up(s) + .075]; } if (s < 0) lash.reverse(); open.add(this.stroke(lash, girl ? .027 : .02, ink, lift + .022, at)); open.add(this.stroke([-.8, -.4, 0, .4, .8].map((t) => [s * ex + t * ew, low(t) - .003]), .007, this.skin2, lift + .004, at));
      if (girl) for (const [t, dx, dy] of [[.86, .07, .055], [.62, .05, .075]]) open.add(this.stroke([[s * (ex + t * ew), up(t * s)], [s * (ex + t * ew + dx * .6), up(t * s) + dy * .5], [s * (ex + t * ew + dx), up(t * s) + dy]], .015, ink, .034, at));
      const shut = this.stroke([[-1, -.07], [-.55, .05], [0, .095], [.55, .05], [1, -.07]].map(([t, y]) => [s * ex + t * ew * .92, ey + y]), .027, ink, lift + .012); H.add(shut); const nap = this.stroke([[-1, .02], [-.5, -.06], [0, -.085], [.5, -.06], [1, .02]].map(([t, y]) => [s * ex + t * ew * .95, ey + y]), .025, ink, lift + .012); H.add(nap);
      const hl = new T.Group(); this.eyes.push({g, open, hl, shut, nap, s, tex, lid, lidC, now: [1, 0, -1]});
      const bw = (girl ? .042 : .06) * V.brow, by = ey + eh + .1, bc = this.front(s * (ex + .015), by), bg = new T.Group(), b = this.patch(s * (ex + .015), .185, (t) => by + .045 * (1 - t * t) + bw * .5 * (1 - .8 * smooth(-.1, 1, t * s)) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t), 6))), (t) => by + .045 * (1 - t * t) - bw * .5 * (1 - .8 * smooth(-.1, 1, t * s)) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t), 6))), this.browM, {bulge: .02, off: .012, ny: 5, at: bc}); b.castShadow = false; b.position.copy(bc); bg.add(b); bg.brow = b; bg.at = bc; bg.s = s; H.add(bg); this.brows.push(bg);
    }
    this.paintEyes(c.ec); if (c.a === "glasses" || (c.wear && c.wear.eyes)) { const m = mat(c.wear && c.wear.eyes ? c.wear.eyes.c || "#3b3b5c" : "#7b5cff", {r: .3}), R = Math.max(ew, eh) + .055; for (const s of [-1, 1]) { const r = put(H, ring(R, .021, 40), m, s * ex, ey, this.front(s * ex, ey).z + .1); r.rotation.y = s * .14; const a = put(H, rod(.014, .014, .8), m, s * .86, ey + .05, .42); a.rotation.set(Math.PI / 2, 0, s * .3); } put(H, rod(.018, .018, Math.max(.04, 2 * (ex - R))), m, 0, ey + .03, this.front(0, ey).z + .1).rotation.z = Math.PI / 2; }
    // little lines that come with a long and happy life
    if (this.old > .1) for (const s of [-1, 1]) { H.add(this.stroke([[s * .27, -.42], [s * .34, -.5], [s * .35, -.6]], .009, this.skin2, .002)); for (const k of [0, 1]) H.add(this.stroke([[s * .63, -.03 - k * .05], [s * .69, -.01 - k * .07], [s * .74, .02 - k * .1]], .007, this.skin2, .001)); H.add(this.stroke([[-.22, .46 + s * .03], [0, .48 + s * .03], [.22, .46 + s * .03]], .006, this.skin2, .001)); }
    if (c.fr) for (const s of [-1, 1]) for (const [x, y] of [[.42, -.33], [.5, -.29], [.57, -.35], [.36, -.37], [.48, -.4], [.64, -.31]]) put(H, ball(1, 8), this.skin2, ...h3(this.front(s * x, y, .001)), [.014, .014, .004]).castShadow = false;
    if (!c.beast) for (const s of [-1, 1]) put(H, ball(1, 10), this.skin2, ...h3(this.front(s * .045 * V.noseW, -.352, -.01)), [.018, .009, .016]).castShadow = false;
    // the mouth, one set of lips for every mood
    const y0 = -.565, M = this.mouths = {}, inside = mat("#5a1a2a", {r: .8}), teeth = mat("#fffdf8", {r: .25}), tongue = mat("#ee6f86", {r: .5}), full = (girl ? 1 : .72) * (.85 + .25 * o), w0 = (.17 + .02 * o) * (V.mouth || 1), two = (m) => { m.material.side = T.DoubleSide; return m; }; inside.side = teeth.side = T.DoubleSide;
    const e1 = (t) => Math.sqrt(Math.max(0, 1 - t * t)), lips = (w, bend, gap, k = 1, lean = 0, roof = .18) => { const g = new T.Group(), mid = (t) => y0 + bend * t * t + lean * t, a = (t) => mid(t) + gap * roof * e1(t), b = (t) => mid(t) - gap * e1(t);
      if (gap > .01) g.add(this.patch(0, w * .98, (t) => a(t) + .006, (t) => b(t) - .006, inside, {bulge: roof > .3 ? .02 : 0, off: .005}));
      g.add(this.patch(0, w, (t) => a(t) + full * k * (.034 * Math.pow(e1(t), .8) - .008 * G(t, .16)), a, this.lipM, {bulge: .014, off: .003})); g.add(this.patch(0, w * .97, b, (t) => b(t) - full * k * .04 * Math.pow(e1(t), .8), this.lipM, {bulge: .02, off: .003})); if (gap <= .01) { g.add(this.stroke([-1.1, -.6, -.2, .2, .6, 1.1].map((t) => [t * w, mid(t)]), .013, inside, .013)); } return g; };
    /* a wide open laugh: the top is nearly straight, the bottom is a big round curve */
    const laugh = (w, deep, bend) => { const g = lips(w, bend, deep, .8), mid = (t) => y0 + bend * t * t; g.add(this.patch(0, w * .9, (t) => mid(t * .9) + deep * .16 * e1(t * .9), (t) => mid(t * .9) - .05 * e1(t), teeth, {bulge: .004, off: .012})); g.add(this.patch(0, w * .6, (t) => y0 - deep * .62 + .035 * e1(t), (t) => y0 - deep * .62 - (deep * .32) * e1(t), tongue, {bulge: .014, off: .008})); return g; };
    M.smile = lips(w0 * 1.15, .1, 0); M.cat = lips(w0 * 1.0, .075, 0); M.oh = lips(.085, 0, .11, .9, 0, .5); M.grin = laugh(w0 * 1.42, .2, .075); M.smirk = lips(w0 * 1.05, .06, 0, 1, .035); M.tiny = lips(.07, .012, 0, 1.3); M.wavy = new T.Group(); M.wavy.add(this.stroke([-1, -.66, -.33, 0, .33, .66, 1].map((t, i) => [t * w0 * .9, y0 + (i % 2 ? .02 : -.012)]), .017, inside, .014)); M.yawn = lips(.115, 0, .15, .9, 0, .55); M.yawn.add(this.patch(0, .075, (t) => y0 - .09 + .02 * e1(t), (t) => y0 - .09 - .045 * e1(t), tongue, {bulge: .012, off: .024}));
    M.tongue = laugh(w0 * 1.3, .1, .075); M.tongue.add(two(this.patch(.02, .085, (t) => y0 - .05, (t) => y0 - .1 - .14 * e1(t), tongue, {bulge: .035, off: .03})));
    for (const k in M) { M[k].visible = false; M[k].traverse((q) => { q.castShadow = false; }); H.add(M[k]); } this.way = personality(c, seedOf(c)); this.rest = M[this.way.rest] && (!c.m || c.m === "smile" || c.m === "grin") ? this.way.rest : M[c.m] ? c.m : "smile"; fit(this); this.setMood(this.rest);
  }
  paintEyes(c) {
    const e = /^#[0-9a-f]{6}$/i.test(c || "") ? c : "#5a3420", x = this.eyeX, R = 256 * (.186 - .024 * this.o) * this.v.eye / (SPAN * 2); this.ch.ec = e; x.fillStyle = "#fffdfb"; x.fillRect(0, 0, 256, 256); let g = x.createLinearGradient(0, 20, 0, 100); g.addColorStop(0, "#b9b3c9"); g.addColorStop(1, "#b9b3c900"); x.fillStyle = g; x.fillRect(0, 0, 256, 100);
    const a = new T.Color(e), st = (k) => "#" + a.clone().multiplyScalar(k).getHexString(); g = x.createLinearGradient(0, 128 - R, 0, 128 + R); g.addColorStop(0, st(.42)); g.addColorStop(.45, st(1.05)); g.addColorStop(1, st(2.3)); x.fillStyle = g; x.beginPath(); x.arc(128, 128, R, 0, 7); x.fill();
    x.globalAlpha = .28; x.strokeStyle = st(2.3); x.lineWidth = 1.4; for (let i = 0; i < 36; i++) { const n = i / 36 * 6.283, k = R * (.72 + .16 * ((i * 7) % 5) / 5); x.beginPath(); x.moveTo(128 + Math.cos(n) * R * .45, 128 + Math.sin(n) * R * .45); x.lineTo(128 + Math.cos(n) * k, 128 + Math.sin(n) * k); x.stroke(); } x.globalAlpha = 1; x.fillStyle = "#120c12"; x.beginPath(); x.arc(128, 128, R * .56, 0, 7); x.fill(); x.lineWidth = R * .1; x.strokeStyle = st(.22); x.beginPath(); x.arc(128, 128, R * .96, 0, 7); x.stroke(); for (const q of this.eyes) q.tex.needsUpdate = true;
  }
  makeBody() {
    const c = this.ch; if (!dress) { super.makeBody(); this.body.children[0].material = this.skin; return; }
    const B = this.body = new T.Group(); this.root.add(B); let wear = {...(c.wear || {})}; for (const k of ["hat", "eyes", "hand", "back", "paint"]) delete wear[k];
    try { if (!wear.dress && !wear.top) { const p = dress.newPiece("top", "tee"); p.c = c.oc && c.oc !== "#ffffff" ? c.oc : "#8fd3ff"; wear.top = p; } } catch (e) {}
    const f = this.fig = dress.makePerson({t: "kid", c: c.c, g: c.g, age: this.age, h: "none", hc: "#4d2c1a", e: "round", m: "smile", wear}, {calm: this.calm}), d = f.d, hr = d.hr; this.trimBody(); f.group.scale.setScalar(1 / hr); f.group.position.y = -(d.L + d.Th + hr) / hr; B.add(f.group); f.update(1 / 60); suit(this);
    // where hair rests: a neck, then round the shoulders and arms
    const W = (d.bodyR(.82) + d.armR * 1.35) / hr, sh = -1 - (d.Th * .155 - d.armR) / hr, zs = Math.min(.95, (d.tr * d.zs + .035) / hr / W); this.capeZ = zs; this.capeR = (y) => y > -.92 ? 0 : y > sh ? .36 + (-.92 - y) * .5 : Math.min(W, .42 + (W - .42) * Math.sqrt(Math.min(1, (sh - y) / .3)));
  }
  trimBody() { const J = this.fig.J; for (const j of ["skirt", "legL", "legR"]) J[j].visible = false; J.head.children.forEach((o) => { o.visible = false; }); }
  wave(name) { if (!this.fig || this.calm || !name) return; if (name === "groove") { this.dance = Math.max(this.dance, 2.4); this.groove = 2.4; } else this.fig.act(name); }
  setMood(m, secs = 0) { this.face = null; super.setMood(m, secs); }
  /* pull a face from cast.js for a while */
  hop() { super.hop(); if (this.way && this.way.wobble) this.jelly = 1; }
  pull(k, secs = 1.8) { const f = FACES[k]; if (!f) return; this.joy = this.wide = 0; this.setMood(this.mouths[f.mouth] ? f.mouth : this.rest, secs); this.face = f; }
  /* lids, brows and cheeks follow the face that is being pulled */
  mimic(dt) {
    const f = this.face, joy = this.joy > 0, wide = this.wide > 0 || (f && f.wide), k = 1 - Math.exp(-dt * 14), e2 = this.mood === "grin" || this.mood === "tongue";
    for (const e of this.eyes) { const L = e.now, top = f && f.top !== undefined ? f.top : .3, low = f && f.low !== undefined ? f.low : joy ? -.105 : e2 && !wide ? -.15 : -.3, sl = f && f.topTilt || 0;
      L[0] += (top - L[0]) * k; L[1] += (sl - L[1]) * k; L[2] += (low - L[2]) * k; const u = e.lid.value; u.x = L[0] > .27 ? 1 : L[0]; u.y = L[1]; u.z = L[2] < -.27 ? -1 : L[2];
      const shut = f && (f.shut || f.wink === e.s); if (shut) { e.open.visible = e.nap.visible = false; e.shut.visible = true; } if (f && f.wide) e.open.scale.set(1.06, 1.12, 1); e.x = (e.x || 0) + ((f && f.cross ? -e.s * f.cross * 2.1 : 0) - (e.x || 0)) * k; e.tex.offset.x -= e.x * .07; }
    this.brows.forEach((b, i) => { const y = (f && f.brow ? f.brow[i] : joy ? .035 : wide ? .08 : 0), a = f && f.slant || (wide ? .1 : 0); b.hi = (b.hi || 0) + (y - (b.hi || 0)) * k; b.sl = (b.sl || 0) + (a - (b.sl || 0)) * k; b.position.y = 0; b.brow.position.y = b.at.y + b.hi; b.brow.rotation.z = -b.s * b.sl; });
    const P = this.puff.value, wob = f && f.puff > 0 && !this.calm ? Math.sin(this.t * 9) * .08 : 0; P.x += ((f && f.puff || 0) + wob - P.x) * k; P.y += ((joy || e2 || (f && f.shut) ? 1 : 0) - P.y) * k; this.lean = (this.lean || 0) + ((f && f.tilt || 0) - (this.lean || 0)) * k; this.head.rotation.z += this.lean;
  }
  step(dt) {
    if (this.face && this.face.look) this.look.set(...this.face.look); super.step(dt);
    for (const e of this.eyes) { if (e.shut.visible) { e.open.visible = true; e.shut.visible = false; } e.open.position.set(0, 0, 0); e.tex.offset.set(-this.lookNow.x * .07, -this.lookNow.y * .055); }
    this.mimic(dt); if (this.frills) for (const w of this.frills) w.rotation.z = this.calm ? 0 : Math.sin(this.t * (this.joy > 0 ? 9 : 2.2) + w.i * 1.1) * (this.joy > 0 ? .22 : .09) * w.s; if (this.teeth) for (const q of this.teeth) q.visible = !["oh", "yawn", "tiny", "tongue"].includes(this.mood);
    if (this.fig) { const F = this.fig, on = this.dancing || (this.groove = Math.max(0, (this.groove || 0) - dt)) > 0; if (!this.calm && F.base !== (on ? "dance" : "idle")) F.base = on ? "dance" : "idle"; F.update(dt); const up = Math.min(.26, (F.cur.up || 0) / F.d.hr * .3); F.J.hips.position.y -= F.cur.up || 0; this.head.position.y += up; this.body.scale.y = 1; this.body.position.y = this.head.position.y * .5 + up * .5; if (this.jelly > 0) { this.jelly = Math.max(0, this.jelly - dt * .8); const j = this.calm ? 0 : Math.sin(this.t * 22) * this.jelly * .09; this.body.scale.set(1 + j, 1 - j * .7, 1 + j); this.head.rotation.z += Math.sin(this.t * 22 + 1) * this.jelly * .07; } }
  }
  drop() { if (this.fig) this.fig.dispose(); }
}
/* half the width of the picture an eye looks at */
const SPAN = .3;
const h3 = (v) => [v.x, v.y, v.z];
