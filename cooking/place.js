/* A place: one 3D scene with a list of steps. */
import {T, Bits, release} from "../3d/kit.js";
import {wagon, SKY} from "./room.js";
import {back, mat} from "./make.js";
export class Place {
  constructor(g) { this.g = g; this.scene = new T.Scene(); this.i = -1; this.list = []; this.props = null; this.bits = new Bits(this.scene, new T.IcosahedronGeometry(1, 0), new T.MeshStandardMaterial({color: "#ffffff", roughness: .5}), 240); this.puffs = new Bits(this.scene, new T.SphereGeometry(1, 12, 8), new T.MeshStandardMaterial({color: "#ffffff", roughness: 1, transparent: true, opacity: .5, depthWrite: false}), 90); }
  kitchen() { this.scene.background = new T.Color(SKY); this.room = wagon(); this.scene.add(this.room); this.g.stage.light(this.scene, {size: 7.5, look: [0, .5, 0]}); }
  start() { this.go(0); }
  /* the old things slide off one way and the new ones come in from the other */
  go(i) {
    const g = this.g, old = this.props, dir = i >= this.i ? 1 : -1, first = this.i < 0; this.leave && this.leave(); this.i = i; const p = this.props = new T.Group(); this.scene.add(p); this.touch = null;
    if (old) { if (g.calm) this.drop(old); else g.tween(.32, (t) => { old.position.x = -dir * 11 * t * t; }, () => this.drop(old)); }
    g.newStep && g.newStep(); g.steps(this.list, i, (k) => this.go(k)); this["step" + i](p); if (!first && !g.calm) { p.position.x = dir * 11; g.tween(.55, (t) => { p.position.x = dir * 11 * (1 - (1 - (1 - t) ** 3)); }, () => { p.position.x = 0; }, .05); }
  }
  drop(o) { if (!o) return; this.scene.remove(o); o.traverse((m) => { if (!m.isMesh) return; m.geometry.dispose(); if (m.material.map) { m.material.map.dispose(); m.material.dispose(); } if (m.isInstancedMesh) m.dispose(); }); }
  next() { this.i < this.list.length - 1 ? this.go(this.i + 1) : this.finish ? this.finish() : this.go(0); }
  steam(x, y, z, s = .14, c = "#ffffff") { this.puffs.add({x: x + (Math.random() - .5) * .3, y, z: z + (Math.random() - .5) * .2, vy: .7 + Math.random() * .4, vx: (Math.random() - .5) * .25, g: 0, s: s * (.7 + Math.random() * .7), life: 1.1, c}); }
  tick(dt) { this.t = (this.t || 0) + dt; this.bits.step(dt); this.puffs.step(dt); if (this.room) this.room.clouds.forEach((c, i) => { c.position.x += this.g.calm ? 0 : dt * (.09 + i * .05); if (c.position.x > 10) c.position.x = -10; }); this.step && this.step(dt); }
  end() { this.over = true; this.scene.traverse((o) => { if (o.isLight && o.dispose) o.dispose(); }); release(this.scene); }
}
/* finds which of a list of groups was touched */
export function touched(g, x, y, groups) { const h = g.stage.hit(x, y, groups.filter((o) => o && o.visible)); if (!h) return null; let o = h.object; while (o && !groups.includes(o)) o = o.parent; return o ? {o, p: h.point, uv: h.uv, face: h.face, mesh: h.object} : null; }
/* where a finger is on a flat surface at height y */
export function onFloor(g, x, y, h) { const r = g.stage.aim(x, y).ray, t = (h - r.origin.y) / r.direction.y; return t > 0 ? r.origin.clone().addScaledVector(r.direction, t) : null; }
export {back, mat};
