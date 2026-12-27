/* Kids Quiz House water park: the water. One see-through sheet for every pool and the river, with ripples where things splash;
   running water for slides and falls; and little things that glow in the evening. */
import {T} from "../3d/kit.js";
import {U} from "../sea/forge.js";
import {OUTER, ISLAND, BIG, WAVES, HOT, edge} from "./plan.js";

export const N = 8, PU = {uRip: {value: Float32Array.from({length: N * 4}, (_, i) => i % 4 === 2 ? -99 : 0)}, uWave: {value: .05}, uNight: {value: 0}, uRun: {value: 0}};
let next = 0;
/* a ring that spreads over the water from (x, z) */
export function ripple(x, z, k = 1) { PU.uRip.value.set([x, z, U.uT.value, k], next * 4); next = (next + 1) % N; }
/* how high the wave pool stands at (x, z). The same sum as in the shader below. */
export function waveY(x, z, t = U.uT.value) { if (x < 5.9 || x > 14 || z < .2 || z > 5.4) return 0; const g = Math.min(1, (x - 5.9) / 3); return PU.uWave.value * g * (Math.sin(x * 1.55 + t * 2.5 + Math.sin(z * .8) * .3) + .35 * Math.sin(x * 2.7 + z * .9 + t * 3.4)); }

const flatShape = (pts, holes = []) => { const s = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z))); s.holes = holes.map((h) => new T.Path(h.map(([x, z]) => new T.Vector2(x, -z)))); return new T.ShapeGeometry(s, 1); };
export function sheet() {
  const pos = [], kind = [], idx = [], push = (g, turn, k) => { const b = pos.length / 3, p = g.attributes.position; for (let i = 0; i < p.count; i++) { kind.push(k); turn ? pos.push(p.getX(i), 0, -p.getY(i)) : pos.push(p.getX(i), p.getY(i), p.getZ(i)); } for (let i = 0; i < g.index.count; i++) idx.push(b + g.index.getX(i)); g.dispose(); };
  push(flatShape(edge(OUTER.box, 14), [edge(ISLAND.box, 14).reverse()]), true, 0); push(flatShape(edge(BIG.box, 12)), true, 1); push(flatShape(edge(HOT.box, 14)), true, 3);
  const g = new T.PlaneGeometry(8.1, 5.2, 44, 14); g.rotateX(-Math.PI / 2); g.translate(9.95, 0, 2.8); push(g, false, 2);
  const o = new T.BufferGeometry(); o.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); o.setAttribute("kind", new T.Float32BufferAttribute(kind, 1)); o.setIndex(idx);
  const m = new T.MeshBasicMaterial({transparent: true, depthWrite: false, side: T.DoubleSide});
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, PU);
    s.vertexShader = `attribute float kind; varying float vK; varying vec3 vP; varying float vH; uniform float uT, uWave;\n` + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      vH = 0.; vK = kind; if (kind > 1.5 && kind < 2.5) { float g = min(1., max(0., position.x - 5.9) / 3.); vH = g * (sin(position.x * 1.55 + uT * 2.5 + sin(position.z * .8) * .3) + .35 * sin(position.x * 2.7 + position.z * .9 + uT * 3.4)); transformed.y += vH * uWave; } vP = transformed;`);
    s.fragmentShader = `varying float vK; varying vec3 vP; varying float vH; uniform float uT, uWave, uNight, uRun; uniform vec4 uRip[${N}];
      float net(vec2 p, float t){ vec2 q = p; for (int i = 0; i < 2; i++) { float k = float(i); q += vec2(sin(q.y * 1.3 + t + k * 1.9), cos(q.x * 1.2 - t * .8 + k * 2.3)) * .55; } float a = 1. - abs(sin(q.x * 1.2) * cos(q.y * 1.05)); return a * a * a * a * a; }
    ` + s.fragmentShader.replace("#include <opaque_fragment>", `
      vec2 p = vP.xz; bool river = vK < .5; vec2 f = p;
      float sd = 0.; if (river) { f += vec2((p.y > 0. ? -1. : 1.) * uRun, 0.); sd = smoothstep(13., 15.6, abs(p.x)) * (1. - smoothstep(2.6, 6.2, p.y)) * smoothstep(-8.6, -5.2, p.y); }
      vec3 c = mix(vec3(.16,.80,.90), vec3(.08,.62,.90), smoothstep(-6., 9., p.x + p.y)); if (river) c = vec3(.10,.68,.93); if (vK > 2.5) c = vec3(.45,.86,.93);
      float a = .50, w = net(f * 1.05, uT * .7) * .55 + net(f * 2.3 + 7., uT) * .28; float r = 0.;
      if (sd > 0.) { vec2 h = p + vec2(0., (p.x > 0. ? 1. : -1.) * uRun); w = mix(w, net(h * 1.05, uT * .7) * .55 + net(h * 2.3 + 7., uT) * .28, sd); }
      for (int i = 0; i < ${N}; i++) { vec4 q = uRip[i]; float age = uT - q.z; if (age < 2.6 && age >= 0.) { float d = distance(p, q.xy), R = age * 1.75; float e = (d - R) * (4.6 - age * 1.1); r += exp(-e * e) * q.w * (1. - age / 2.6); float e2 = (d - R * .55) * 5.; r += exp(-e2 * e2) * q.w * .5 * (1. - age / 2.6); } }
      if (vH != 0.) { w += smoothstep(.55, 1.25, vH) * uWave * 3.2; c = mix(c, vec3(.55,.93,.96), smoothstep(.0, 1.2, vH) * min(1., uWave * 3.)); w += (1. - smoothstep(5.9, 7.1, p.x)) * .5 * (.6 + .4 * sin(uT * 1.6)); }
      w = min(1., w + r); c = mix(c, vec3(1.), w * .82); a = min(.95, a + w * .5);
      c = mix(c, c * vec3(.42,.55,.95) + vec3(.02,.10,.16), uNight); outgoingLight = c; diffuseColor.a = a;
      #include <opaque_fragment>`).replace("#include <tonemapping_fragment>", "");
  };
  const w = new T.Mesh(o, m); w.renderOrder = 3; w.frustumCulled = false; return w;
}
/* running water. uv.y goes along the way it runs, uv.x across it (0 to 1). kind: 0 on a slide, 1 a falling curtain */
export function runMat(kind = 0, colour = "#dff8ff", speed = 1) {
  const m = new T.MeshBasicMaterial({color: colour, transparent: true, depthWrite: false, side: T.DoubleSide}); m.userData.go = {value: 1};
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U, PU, {uGo: m.userData.go});
    s.vertexShader = `varying vec2 vW;\n` + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n vW = uv;`);
    s.fragmentShader = `varying vec2 vW; uniform float uT, uNight, uGo;\n` + s.fragmentShader.replace("#include <opaque_fragment>", `
      float x = vW.x, y = vW.y - uT * ${(kind ? 2.6 : 3.4) * speed}; float a = sin(x * ${kind ? "26." : "19."} + sin(y * 1.7) * 1.3) * sin(y * ${kind ? "3.1" : "2.3"} + sin(x * 11.) * 2.), b = sin(x * ${kind ? "47." : "33."} + y * .6) * sin(y * 5.3 + x * 9.);
      float w = smoothstep(.25, .95, a) * .75 + smoothstep(.5, .98, b) * .45, side = smoothstep(0., .16, x) * smoothstep(0., .16, 1. - x);
      outgoingLight = mix(vec3(.45,.86,1.), vec3(1.), min(1., w + .15)) * diffuse * mix(1., .62, uNight); diffuseColor.a = (${kind ? ".42" : ".26"} + w * .55) * ${kind ? "uGo" : "side * uGo"};
      #include <opaque_fragment>`).replace("#include <tonemapping_fragment>", ""); };
  m.customProgramCacheKey = () => "run" + kind + speed; return m;
}
