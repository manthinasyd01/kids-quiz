/* Patterns printed on hair: stripes, spots, stars, hearts and more, thin or thick, on any style and any braid.
   The shapes are drawn by the graphics chip across the whole hairdo, so a heart stays a heart even where locks meet. */
import {T, RAINBOW} from "../3d/kit.js";
export const PRINTS = [["stripes", "Stripes"], ["spots", "Spots"], ["stars", "Stars"], ["hearts", "Hearts"], ["leopard", "Leopard"], ["zigzag", "Zigzag"], ["checks", "Checks"], ["flowers", "Flowers"]];
export const MAXP = 4;

export function wearPrints(m) {
  const U = {uP: {value: Array.from({length: MAXP}, () => new T.Vector3())}, uC: {value: Array.from({length: MAXP}, () => new T.Color())}, uR: {value: RAINBOW.map((c) => new T.Color(c))}, uShine: {value: 1}, uSoft: {value: .62}};
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 rest; attribute float slot; varying vec3 vRest; varying float vSlot; varying vec2 vLock; varying vec3 vGrain; varying float vFront; uniform float uSoft;")
      // light falls on the hairdo as one soft shape, not on every lock by itself, or the locks look like crumpled paper
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
vec3 vol = normalize(vec3(position.x, position.y * smoothstep(-1.5, -.3, position.y), position.z) + 1e-4); objectNormal = normalize(mix(objectNormal, vol, uSoft));
vec3 down = vec3(0., -1., 0.) + vol * vol.y; vGrain = normalMatrix * normalize(down + vec3(vol.x, 0., vol.z) * .001); vLock = uv; vFront = (modelViewMatrix * vec4(position, 1.)).z - (modelViewMatrix * vec4(0., 0., 0., 1.)).z;`).replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest = rest; vSlot = slot;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vRest; varying float vSlot; varying vec2 vLock; varying vec3 vGrain; varying float vFront; uniform float uShine; uniform vec3 uP[${MAXP}]; uniform vec3 uC[${MAXP}]; uniform vec3 uR[7];
float hash2(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float heartD(vec2 p) { p.x = abs(p.x); p.y += .5; if (p.y + p.x > 1.) return length(p - vec2(.25, .75)) - .35355; vec2 a = p - vec2(0., 1.); vec2 b = p - .5 * max(p.x + p.y, 0.); return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y); }
float starD(vec2 p, float r) { const vec2 k1 = vec2(.809017, -.587785), k2 = vec2(-.809017, -.587785); p.x = abs(p.x); p -= 2. * max(dot(k1, p), 0.) * k1; p -= 2. * max(dot(k2, p), 0.) * k2; p.x = abs(p.x); p.y -= r; vec2 ba = .48 * vec2(-k1.y, k1.x) - vec2(0., 1.); float h = clamp(dot(p, ba) / dot(ba, ba), 0., r); return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y); }
/* x: how much pattern is here, y: which shape this is, z: how dark */
vec3 printAt(vec3 p, vec3 o) {
  float r = max(length(p), .001), an = atan(p.x, p.z) / 6.28318 + .5, s = p.y > 0. ? acos(clamp(p.y / r, -1., 1.)) : 1.5708 - p.y, z = o.y, row = floor(s / z), f = fract(s / z), sc = (row + .5) * z, n = max(1., floor(6.28318 * 1.16 * (sc < 1.5708 ? sin(sc) : 1.) / z + .5)), w = fwidth(s) / z + .004;
  if (o.x < 1.5) return vec3(1. - smoothstep(.25 - w, .25 + w, abs(f - .5)), row, 1.);
  if (o.x > 5.5 && o.x < 6.5) { float m = max(6., floor(7.3 / z)), t = s / z + abs(fract(an * m) - .5) * 1.1, g = fract(t); return vec3(1. - smoothstep(.24 - w, .24 + w, abs(g - .5)), floor(t), 1.); }
  if (o.x > 6.5 && o.x < 7.5) { n = max(2., 2. * floor(n / 2. + .5)); float i = floor(an * n); return vec3(mod(i + row, 2.), i + row, 1.); }
  float u = an * n + mod(row, 2.) * .5, i = mod(floor(u), n); vec2 q = vec2(fract(u) - .5, .5 - f), h = vec2(hash2(vec2(i, row)), hash2(vec2(row + 7., i))); float d, dark = 1.; w = max(w, .012);
  if (o.x < 2.5) d = length(q) - .3; else if (o.x < 3.5) d = starD(q, .42); else if (o.x < 4.5) d = heartD((q + vec2(0., .03)) * 1.38) / 1.38;
  else if (o.x < 5.5) { q += (h - .5) * .18; float a = atan(q.y, q.x), l = length(q * vec2(1., 1. + (h.x - .5) * .5)), rad = .27 + .05 * sin(a * 3. + h.y * 6.); d = abs(l - rad) - .085; float gap = cos(a - h.x * 6.28); d = max(d, (gap - .72) * .5); if (l < rad - .02 && d > 0.) return vec3(.38, i + row, .8); }
  else { float a = atan(q.x, q.y); d = length(q) - (.27 + .11 * cos(a * 5.)); if (length(q) < .1) return vec3(1., -1., 1.); }
  return vec3(1. - smoothstep(-w, w, d), i + row, dark);
}`).replace("#include <color_fragment>", `#include <color_fragment>
float lockN = floor(vLock.y), lockR = fract(sin(lockN * 12.9898) * 43758.5), along = fract(vLock.y), fine = 1. - smoothstep(.12, .5, fwidth(vLock.x)), strand = (sin(vLock.x * 7. + lockR * 40. + sin(along * 7. + lockR * 9.) * .7) * .6 + sin(vLock.x * 17. + lockR * 90.) * .4) * fine;
{ int k = int(vSlot + .5); if (k > 0) { vec3 o = uP[k - 1], a = printAt(vRest, o), c = uC[k - 1]; if (o.z > .5) { int i = int(mod(a.y + 70., 7.)); c = uR[i]; } if (a.y < -.5 && o.x > 7.5) c = vec3(1., .72, .12); float L = dot(diffuseColor.rgb, vec3(.3, .6, .1)); diffuseColor.rgb = mix(diffuseColor.rgb, c * a.z * (.88 + .24 * smoothstep(0., .5, L)), a.x); } }
diffuseColor.rgb *= (1. + .1 * strand) * mix(1., .74, step(0., vLock.y) * smoothstep(.5, 1., abs(vLock.x)) * (.35 + .65 * fine)) * mix(.54, 1.06, smoothstep(-1.35, .25, vFront));`)
      // the shine runs round the head in a band, broken up by the strands
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
{ vec3 V = normalize(vViewPosition), Lh = normalize(directionalLights[0].direction + vec3(0., .25, .5) + V), G = normalize(normalize(vGrain) + normal * (.16 * strand + .22 * (lockR - .5))); float c1 = dot(G, Lh), s1 = sqrt(max(0., 1. - c1 * c1)), up = smoothstep(-.1, .5, dot(normal, V)); vec3 tint = diffuseColor.rgb;
  reflectedLight.directSpecular += (pow(s1, 70.) * mix(vec3(1.), tint, .35) * (.16 + .3 * smoothstep(.02, .35, max(tint.r, max(tint.g, tint.b)))) + pow(s1, 16.) * tint * .3) * up * uShine * smoothstep(-.9, .5, vFront); reflectedLight.indirectDiffuse += tint * .2; }
#endif`);
  };
  m.customProgramCacheKey = () => "hairprint2"; return U;
}

/* a lock of hair with the pattern on it, for the buttons */
export function printPic(id, base, colour, thick) {
  const c = document.createElement("canvas"); c.width = c.height = 110; const x = c.getContext("2d"), k = thick ? 1.45 : .85, rb = colour === "rainbow", col = (i) => rb ? RAINBOW[((i % 7) + 7) % 7] : colour; x.beginPath(); x.moveTo(22, 100); x.quadraticCurveTo(6, 40, 30, 14); x.quadraticCurveTo(55, 0, 80, 14); x.quadraticCurveTo(104, 40, 88, 100); x.quadraticCurveTo(72, 88, 62, 104); x.quadraticCurveTo(50, 90, 40, 104); x.closePath(); x.fillStyle = base; x.fill(); if (!id) return c.toDataURL("image/png"); x.save(); x.clip();
  if (id === "stripes") for (let i = 0; i < 12; i++) { x.fillStyle = col(i); x.fillRect(0, 6 + i * 20 * k, 110, 10 * k); }
  else if (id === "zigzag") { x.lineWidth = 8 * k; for (let i = 0; i < 9; i++) { x.strokeStyle = col(i); x.beginPath(); for (let j = 0; j < 14; j++) x[j ? "lineTo" : "moveTo"](j * 12 * k - 6, 10 + i * 22 * k + (j % 2 ? 7 : -7) * k); x.stroke(); } }
  else if (id === "checks") { for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) if ((i + j) % 2) { x.fillStyle = col(i + j); x.fillRect(i * 16 * k, j * 16 * k, 16 * k, 16 * k); } }
  else for (let j = 0; j < 9; j++) for (let i = -1; i < 9; i++) { x.save(); x.translate((i + (j % 2) * .5 + .3) * 27 * k, 14 + j * 25 * k); x.scale(10 * k, 10 * k); x.fillStyle = x.strokeStyle = col(i + j); x.beginPath();
    if (id === "spots") x.arc(0, 0, .82, 0, 7); if (id === "stars") for (let q = 0; q < 10; q++) { const a = q * Math.PI / 5 - Math.PI / 2, r = q % 2 ? .5 : 1.1; x[q ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
    if (id === "hearts") { x.moveTo(0, .95); x.bezierCurveTo(-1.5, 0, -1, -1.2, 0, -.4); x.bezierCurveTo(1, -1.2, 1.5, 0, 0, .95); } if (id === "flowers") for (let q = 0; q <= 40; q++) { const a = q / 40 * 6.283, r = .72 + .34 * Math.cos(a * 5); x[q ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
    if (id === "leopard") { x.lineWidth = .5; x.globalAlpha = .4; x.arc(0, 0, .7, 0, 7); x.fill(); x.globalAlpha = 1; x.beginPath(); x.arc(0, 0, .8, i, i + 5); x.stroke(); } else x.fill(); if (id === "flowers") { x.fillStyle = "#ffc531"; x.beginPath(); x.arc(0, 0, .3, 0, 7); x.fill(); } x.restore(); }
  x.restore(); return c.toDataURL("image/png");
}
