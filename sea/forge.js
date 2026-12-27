/* Kids Quiz House sea: the water itself, and a way to build lots of little things as one mesh.
   Forge: add rounded shapes with colours, get one mesh back, so a whole reef is a single draw.
   seaMat / wet: materials that go blue with distance, carry the dancing light, and sway. Set U.uT.value every frame. */
import {T} from "../3d/kit.js";

export const U = {uT: {value: 0}, uNear: {value: 14}, uFar: {value: 17}, uGlow: {value: 0}};
/* the colour of the water (or the sky) at a height, in screen colours. The violet part is the Twinkle Deep. */
const TONE = `
varying vec4 vSea; varying float vUp; uniform float uT, uNear, uFar, uGlow;
vec3 seaTone(vec3 p){
  vec3 sky = mix(vec3(.86,.96,1.), vec3(.50,.80,1.), smoothstep(0.,11.,p.y));
  vec3 a = vec3(.50,.91,.93), b = vec3(.20,.73,.90), c = vec3(.15,.51,.83), d = vec3(.19,.33,.72);
  vec3 w = mix(a, b, smoothstep(0.,-5.,p.y)); w = mix(w, c, smoothstep(-5.,-12.,p.y)); w = mix(w, d, smoothstep(-12.,-20.,p.y));
  float v = smoothstep(56.,67.,p.x) * (1. - smoothstep(75.,82.,p.x)) * smoothstep(-3.,-11.,p.y);
  w = mix(w, vec3(.33,.27,.70), v * .8);
  return mix(w, sky, step(0., p.y));
}
float dance(vec2 p){ vec2 q = p; for (int i = 0; i < 3; i++) { float k = float(i); q += vec2(sin(q.y * 1.15 + uT * .55 + k * 1.9), cos(q.x * 1.05 - uT * .47 + k * 2.3)) * .62; } float a = 1. - abs(sin(q.x * 1.1) * cos(q.y * .9)); return a * a * a * a; }
`;
function seaPatch(s) {
  Object.assign(s.uniforms, U);
  s.vertexShader = `varying vec4 vSea; varying float vUp; uniform float uT;
#ifdef SWAY
attribute float sway;
#endif
` + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
#ifdef SWAY
  { vec4 w0 = vec4(position, 1.);
  #ifdef USE_INSTANCING
    w0 = instanceMatrix * w0;
  #endif
  w0 = modelMatrix * w0;
  #ifdef WAG
    float wi = 0.;
    #ifdef USE_INSTANCING
      wi = float(gl_InstanceID) * 1.7;
    #endif
    transformed.z += sin(uT * 8. + position.x * 5. + wi) * sway;
  #else
    transformed.x += sin(uT * 1.15 + w0.x * .5 + w0.y * .55 + w0.z) * sway; transformed.z += cos(uT * .9 + w0.x * .6 + w0.y * .4) * sway * .5;
  #endif
  }
#endif`).replace("#include <project_vertex>", `#include <project_vertex>
  { vec4 sp = vec4(transformed, 1.); vec3 sn = vec3(0., 1., 0.);
  #ifdef STANDARD
    sn = objectNormal;
  #endif
  #ifdef USE_INSTANCING
    sp = instanceMatrix * sp; sn = mat3(instanceMatrix) * sn;
  #endif
  sp = modelMatrix * sp; vSea = vec4(sp.xyz, -mvPosition.z); vUp = normalize(mat3(modelMatrix) * sn).y; }`);
  s.fragmentShader = TONE + s.fragmentShader.replace("#include <opaque_fragment>", `
#ifdef STANDARD
  { float under = smoothstep(.4, -.6, vSea.y), deep = smoothstep(-19., -3., vSea.y);
    outgoingLight *= 1. + dance(vSea.xz * .9 + vSea.y * .35) * smoothstep(-.1, .8, vUp) * under * (.25 + .95 * deep);
    outgoingLight += diffuseColor.rgb * vec3(.10, .32, .42) * under * (1. - .5 * deep) * (.5 - .5 * vUp); }
#endif
#include <opaque_fragment>`).replace("#include <fog_fragment>", `
  { float f = 1. - exp(-pow(max(0., vSea.w - uNear) / uFar, 1.35)); gl_FragColor.rgb = mix(gl_FragColor.rgb, seaTone(vSea.xyz), f * (vSea.y > 0. ? .55 : 1.)); }`);
}
/* make any standard material belong in the water */
export function wet(m) { if (m && m.isMeshStandardMaterial && m.onBeforeCompile !== seaPatch) { m.onBeforeCompile = seaPatch; m.needsUpdate = true; } return m; }
export function wetAll(root) { root.traverse((o) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(wet); }); return root; }
const cache = new Map();
export function seaMat({r = .62, m = 0, two = false, a, sway = false, wag = false, glow = 0} = {}) {
  const k = [r, m, two, a, sway, wag, glow].join(); if (cache.has(k)) return cache.get(k);
  const o = new T.MeshStandardMaterial({color: "#ffffff", vertexColors: true, roughness: r, metalness: m, side: two ? T.DoubleSide : T.FrontSide, transparent: a !== undefined, opacity: a ?? 1, depthWrite: a === undefined});
  o.defines = {...o.defines}; if (sway || wag) o.defines.SWAY = ""; if (wag) o.defines.WAG = "";
  o.onBeforeCompile = glow ? glowPatch(glow) : seaPatch; if (glow) o.customProgramCacheKey = () => "glow" + glow + k; cache.set(k, o); return o;
}
const glowPatch = (g) => (s) => { seaPatch(s); s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `outgoingLight += diffuseColor.rgb * ${g.toFixed(2)} * (.8 + .2 * sin(uT * 1.6 + vSea.x * 2. + vSea.y));\n#include <opaque_fragment>`); };
/* the far water: a big sheet behind everything, with slanting sunbeams */
export function backdrop() {
  const m = new T.MeshBasicMaterial({color: "#ffffff", depthWrite: false});
  m.onBeforeCompile = (s) => { seaPatch(s); s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `#include <opaque_fragment>`).replace(/\{ float f = 1\. - exp[^\n]*\n?/, `{ vec3 p = vSea.xyz; vec3 c = seaTone(p);
      float q = p.x * .22 + p.y * .13; float ray = .5 + .5 * sin(q * 2.1 + sin(q * 5.3 + uT * .12) + uT * .1); ray *= .5 + .5 * sin(q * 3.7 - uT * .07 + 1.); c += vec3(.55,.75,.62) * ray * .34 * smoothstep(-17., 0., p.y) * step(p.y, 0.);
      gl_FragColor = vec4(c, 1.); }\n`); };
  m.customProgramCacheKey = () => "seaback"; const o = new T.Mesh(new T.PlaneGeometry(150, 70), m); o.position.z = -34; o.renderOrder = -10; o.frustumCulled = false; return o;
}
export function dropMats() { for (const m of cache.values()) m.dispose(); cache.clear(); }

const V = new T.Vector3(), N = new T.Vector3(), C = new T.Color(), E = new T.Euler(), Q = new T.Quaternion(), M1 = new T.Matrix4(), M2 = new T.Matrix4(), P = new T.Vector3(), S = new T.Vector3();
export class Forge {
  constructor() { this.p = []; this.n = []; this.c = []; this.s = []; this.i = []; this.stack = [new T.Matrix4()]; this.any = false; }
  /* everything added inside fn is moved, turned and sized together */
  at(pos, rot, s, fn) { const m = this.mx(pos, rot, s).clone(); this.stack.push(new T.Matrix4().multiplyMatrices(this.stack[this.stack.length - 1], m)); fn(this); this.stack.pop(); return this; }
  mx(pos = [0, 0, 0], rot = [0, 0, 0], s = 1) { P.set(...pos); Q.setFromEuler(E.set(...rot)); if (Array.isArray(s)) S.set(...s); else S.setScalar(s); return M1.compose(P, Q, S); }
  /* colour: "#hex" or (x, y, z of the shape before moving, colour to fill in). sway: a number or (x, y, z) => number */
  add(geo, colour, pos, s, rot, sway = 0) {
    M2.multiplyMatrices(this.stack[this.stack.length - 1], this.mx(pos, rot, s)); const e = M2.clone().invert().transpose().elements, g = geo.attributes, b = this.p.length / 3, flip = M2.determinant() < 0, fn = typeof colour === "function"; if (!fn) C.set(colour);
    for (let i = 0; i < g.position.count; i++) {
      const x = g.position.getX(i), y = g.position.getY(i), z = g.position.getZ(i); V.set(x, y, z).applyMatrix4(M2); this.p.push(V.x, V.y, V.z);
      const a = g.normal.getX(i), c = g.normal.getY(i), d = g.normal.getZ(i); N.set(e[0] * a + e[4] * c + e[8] * d, e[1] * a + e[5] * c + e[9] * d, e[2] * a + e[6] * c + e[10] * d).normalize(); this.n.push(N.x, N.y, N.z);
      if (fn) colour(x, y, z, C); this.c.push(C.r, C.g, C.b); const w = typeof sway === "function" ? sway(x, y, z) : sway; if (w) this.any = true; this.s.push(w);
    }
    const ix = geo.index, n = ix ? ix.count : g.position.count; for (let i = 0; i < n; i += 3) for (let k = 0; k < 3; k++) { const q = i + (flip ? 2 - k : k); this.i.push(b + (ix ? ix.getX(q) : q)); }
    return this;
  }
  geo() { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(this.n, 3)); g.setAttribute("color", new T.Float32BufferAttribute(this.c, 3)); if (this.any) g.setAttribute("sway", new T.Float32BufferAttribute(this.s, 1)); g.setIndex(new T.BufferAttribute(this.p.length / 3 > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); return g; }
  mesh(o = {}) { const m = new T.Mesh(this.geo(), seaMat({...o, sway: this.any && !o.wag})); m.castShadow = m.receiveShadow = false; return m; }
}
/* colour that changes from bottom to top (or along another axis) */
export const fade = (c0, c1, lo, hi, axis = 1) => { const a = new T.Color(c0), b = new T.Color(c1); return (x, y, z, c) => { const v = axis === 0 ? x : axis === 1 ? y : z; let k = Math.max(0, Math.min(1, (v - lo) / (hi - lo))); k = k * k * (3 - 2 * k); c.copy(a).lerp(b, k); }; };
export const tintOf = (c, k) => "#" + new T.Color(c).lerp(new T.Color(k > 0 ? "#ffffff" : "#1b2350"), Math.abs(k)).getHexString();
/* the same "random" every time, so the sea looks the same on every visit */
export const dice = (seed = 7) => { let s = seed * 7919 % 2147483647 || 1; const f = (a = 1, b) => { s = s * 16807 % 2147483647; const r = s / 2147483647; return b === undefined ? r * a : a + r * (b - a); }; f.pick = (l) => l[Math.floor(f() * l.length) % l.length]; return f; };
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
