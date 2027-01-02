/* Kids Quiz House: photos of a food while it is being eaten, for eat/flat.js. Uses the same food code as the 3D places (food3.js), so a bite takes away the same bit.
     const pics = eatShots(stage, make, food)   stage: a 3d/stage.js Stage, make: () => a new model of the food
     const steps = eatSteps(stage, make, food)   the same, one photo each time steps.next() is called, so a slow iPad never stops for long. The last answer holds the photos.
   Gives {n, plate: [full ... empty], piece: [...]} for forks, spoons and small pieces, {n, plate, held: [...]} for one thing in the hand, {n, plate, items: [...], ratio: [...]} for several things in the hand one after the other, {n, cup: [...]} for drinks. */
import {T} from "../3d/kit.js";
import "./how.js";
import {Food, spoonful} from "./food3.js";
import {Meal} from "./eat.js";
const ROT = [.62, -.35, 0], bin = (g) => g.traverse((o) => o.isMesh && o.geometry.dispose());
export const eatShots = (...a) => { const g = eatSteps(...a); let r; do r = g.next(); while (!r.done); return r.value; };
export function* eatSteps(stage, make, food, n = 3, size = 170) {
  const how = globalThis.KQEat.how(food), m = make(), near = new T.Vector3(.55, 0, -.83).normalize(); m.rotation.set(...ROT); m.updateMatrixWorld(true); const b = new T.Box3().setFromObject(m), q = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()), fit = {at: [c.x, c.y, c.z], w: Math.max(q.x, q.y) * 1.02}; m.rotation.set(0, 0, 0); m.updateMatrixWorld(true); const snap = (g) => stage.shot(g, ROT, size, fit), small = (g) => { const u = stage.shot(g, ROT, 72); bin(g); return u; };
  if (how.mode === "drink") { const F = new Food(m, how, near), cup = [snap(m)]; for (let i = 1; i <= 3; i++) { F.drinkTo(1 - i / 3); m.rotation.set(0, 0, 0); yield; cup.push(snap(m)); } bin(m); return {n: 3, how, cup, straw: !!(m.userData.straw)}; }
  const F = new Food(m, how, near), S = how.mode === "hold" ? F.clusters() : [], big = S.filter((s) => s.wide >= .5), plate = [snap(m)], back = () => { m.rotation.set(0, 0, 0); m.updateMatrixWorld(true); };
  if (how.mode === "hold" && !how.slice && big.length === 1) {
    const h = make(), H = new Food(h, {...how, one: 1}, near); H.parts.filter((p) => p.dish).forEach((p) => H.gone(p)); H.flush(H.parts); const held = [snap(h)]; H.plan(n); for (let i = 1; i < n; i++) { h.rotation.set(0, 0, 0); H.take(); yield; held.push(snap(h)); } bin(h); back(); F.eat.forEach((p) => F.gone(p)); F.flush(F.eat); yield; plate.push(snap(m)); bin(m); return {n, how, plate, held};
  }
  const piece = []; back();
  /* several things to hold, or a pizza to cut: each trip takes one (or a few small ones) to the mouth */
  const wideAll = fit.w;
  if (how.slice) { const items = [], ratio = [], me = {food: F, near, both: Meal.prototype.both, wedge: Meal.prototype.wedge}; for (let i = 0; i < 3; i++) { const t = {l: [S[0]], wedge: [i, 3]}; back(); me.wedge(t); const g = Meal.prototype.slice.call(me, t); g.rotation.set(0, 0, 0); items.push(stage.shot(g, [.75, t.a + 2.6, 0], 130)); bin(g); ratio.push(1.15 / wideAll); back(); yield; plate.push(snap(m)); } (me.mats || []).forEach((x) => x.dispose()); bin(m); return {n: 6, how, plate, items, ratio}; }
  if (how.mode === "hold" && big.length > 1 && big.length >= S.filter((s) => s.wide >= .2).length / 2 && Math.max(...big.map((s) => s.wide)) >= .7) { const L = big.slice().sort((a, b) => b.hi.y - a.hi.y), k = Math.min(3, L.length), items = [], ratio = []; for (let i = 0; i < k; i++) { const group = L.filter((_, j) => j % k === i).concat(i === k - 1 ? S.filter((s) => s.wide < .5) : []); back(); const g = F.copy(group[0]); items.push(stage.shot(g, ROT, 130)); bin(g); ratio.push(group[0].wide / wideAll); back(); group.forEach((s) => s.l.forEach((p) => F.gone(p))); F.flush(F.eat.filter((p) => p.me)); yield; plate.push(snap(m)); } bin(m); return {n: k * 2, how, plate, items, ratio}; }
  if (how.mode === "hold" && !how.slice && S.length > 1) { const L = S.slice().sort((a, b) => b.hi.y - a.hi.y || b.wide - a.wide), k = Math.min(n, L.length); for (let i = 0; i < k; i++) { const group = L.filter((_, j) => j % k === i); back(); piece.push(small(F.copy(group[0]))); back(); group.forEach((s) => s.l.forEach((p) => F.gone(p))); F.flush(F.eat.filter((p) => p.me)); yield; plate.push(snap(m)); } bin(m); return {n: k, how, plate, piece}; }
  const level = how.mode === "level"; if (level || how.taste) F.levels(n); if (!level) F.plan(n); if (how.twirl) F.noodle = F.mats[0];
  for (let i = 0; i < n; i++) { back(); if (level) { piece.push(small(spoonful(F, how.twirl, how.tool === "hand"))); F.lower(1 - (i + 1) / n); } else { piece.push(small(how.taste ? spoonful(F) : F.next().piece)); if (!how.taste) { F.take(); if (i === n - 1) { F.eat.forEach((p) => F.gone(p)); F.flush(F.eat.filter((p) => p.me)); } } } yield; plate.push(snap(m)); }
  bin(m); return {n, how, plate, piece};
}
