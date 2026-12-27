/* The plane, seen from outside. Nose towards +x, about 9 long, belly at y = 0. */
import {T, Pen, pack, mix, shade, PI} from "./parts.js";
export function makeJet(c = "#ff7ab8", {gear = true, faces} = {}) {
  const g = new T.Group(), p = new Pen(g), W = "#ffffff", d = shade(c, .72), l = mix(c, "#ffffff", .45);
  const body = p.turn([[0, -4.7], [.16, -4.62], [.42, -4.1], [.78, -3], [.98, -1.9], [1.02, 0], [1.02, 2.1], [.95, 2.9], [.74, 3.6], [.42, 4.05], [.14, 4.24], [0, 4.26]], W, 0, 1.25, 0, 1, 32); body.rotation.z = -PI / 2;
  // the painted belly and a wavy stripe
  const belly = p.turn([[0, -4.6], [.3, -4.3], [.79, -3], [1.0, -1.9], [1.045, 0], [1.045, 2.1], [.97, 2.9], [.76, 3.6], [.3, 4.12], [0, 4.2]], c, 0, 1.2, 0, [1, 1, 1], 32); belly.rotation.z = -PI / 2; belly.scale.set(.86, 1, .985); belly.position.y = 1.07;
  // windows, doors, the pilots' window
  for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) { const x = -2.35 + i * .56; const w = p.ball(1, "~#4a78c8", x, 1.55, s * .965, [.13, .17, .06], 12); w.rotation.x = s * -.3; } for (const x of [-2.95, 2.78]) { const o = p.box(.34, .74, .05, l, x, 1.38, s * (x < 0 ? .84 : .965), .02); o.rotation.x = s * -.12; } }
  for (const s of [-1, 1]) { const w = p.ball(1, "~#35507f", 3.42, 1.72, s * .3, [.36, .19, .34], 14); w.rotation.z = -.62; } p.ball(1, "~#35507f", 3.52, 1.78, 0, [.3, .14, .3], 12).rotation.z = -.62;
  // a smile on the nose
  p.tube([[4.02, 1.02, -.32], [4.2, .94, 0], [4.02, 1.02, .32]], .025, "#2b2340", 0, 0, 0, 10);
  // wings, tail and engines
  const wing = (s) => { const w = p.poly([[-.9, 0], [1.1, 0], [-.55, 4.2], [-1.2, 4.2]], .12, W, .1, .82, s * .7, 1, .05); w.rotation.x = s * PI / 2 - s * .1; const t = p.poly([[-1.22, 0], [-.52, 0], [-.92, .75], [-1.25, .75]], .08, c, .1, 1.24, s * 4.86, 1, .03); t.rotation.x = s * .12; const e = p.sub(.45, .42, s * 1.95); const n = e.turn([[.3, -.75], [.4, -.6], [.43, .2], [.38, .62], [.28, .66], [.3, .4]], c, 0, 0, 0, 1, 20); n.rotation.z = -PI / 2; e.rod(.29, .29, .1, "#3a3f58", .5, 0, 0, 1, 18).rotation.z = PI / 2; e.ball(.09, W, .58, 0, 0); };
  wing(1); wing(-1); p.poly([[-.75, 0], [.9, 0], [-.35, 1.75], [-1.05, 1.75]], .12, c, -3.7, 1.9, 0, 1, .05); p.flat("heart", .16, W, -4.05, 2.85, 0, .3, .03);
  for (const s of [-1, 1]) { const w = p.poly([[-.5, 0], [.5, 0], [-.3, 1.5], [-.7, 1.5]], .09, l, -3.85, 1.55, s * .3, 1, .04); w.rotation.x = s * PI / 2; }
  const wheels = p.part("gear"); for (const [x, z] of [[2.9, 0], [-.5, .55], [-.5, -.55]]) { wheels.rod(.05, .05, .55, "$#c9d0e0", x, .2, z); for (const q of [-.1, .1]) wheels.rod(.2, .2, .13, "#3a3f58", x, -.12, z + q, 1, 16).rotation.x = PI / 2; } if (!gear) wheels.g.visible = false;
  pack(g); g.gear = wheels.g; return g;
}
