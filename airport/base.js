/* one part of the trip: a 3D scene, what it does every frame, and tidying up when you leave it */
import {T, release, Pen, pack, blob} from "./parts.js";
export class Scene {
  constructor(a) { this.a = a; this.scene = new T.Scene(); this.folk = []; this.t = 0; }
  light(o = {}) { const l = this.a.st.light(this.scene, {size: 7, skyK: .95, sunK: 1.9, envK: .5, ...o}); if (o.map) l.d.shadow.mapSize.set(o.map, o.map); if (o.far) { l.d.shadow.camera.far = o.far; } this.sun = l.d; this.hemi = l.h; return l; }
  /* build(pen, group): drawn once, joined into a few shapes */
  still(build, parent = this.scene) { const g = new T.Group(); parent.add(g); build(new Pen(g), g); pack(g); return g; }
  add(o, x = 0, y = 0, z = 0, r = 0, s = 1) { o.position.set(x, y, z); o.rotation.y = r; o.scale.setScalar(s); this.scene.add(o); return o; }
  bg(o, x, z, r = 0, y = 0) { this.add(o, x, y, z, r); if (!y) { const b = blob(.62 + (o.userData.H || 1.4) * .2); b.position.set(x, .015, z); this.scene.add(b); } return o; }
  walkers(l) { for (const w of l) { this.scene.add(w.g); this.folk.push(w); } return l; }
  step(dt) { this.t += dt; for (const w of this.folk) w.step(dt); }
  end() { this.over = true; for (const w of this.folk) w.end(); this.folk = []; this.scene.traverse((o) => { if (o.isLight && o.shadow) o.dispose(); }); release(this.scene); }
}
