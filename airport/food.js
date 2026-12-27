/* choosing something to eat and eating it, on the plane and in restaurants */
import {T, PI, ease, pick, RAINBOW} from "./parts.js";
import {findFood, foodById, foodModel, suggest, SHAPES_UP, TOPS_UP} from "../cooking/foods.js";
import {ICON} from "./airport.js";
export {foodById, foodModel};
/* a food is an id from the big list, or our own: {name, kind, cols} */
export const foodOf = (f) => typeof f === "string" ? {food: foodById(f), name: (foodById(f) || {}).name || f} : {food: f, name: f.name};
export const modelOf = (w) => w.mine ? foodModel(w.mine) : foodModel(w.food, w.look || {});
export const foodCard = (a, w, tap, extra = {}) => ({n: w.name, k: "food-" + w.name, pk: "food-" + w.name + (w.mine ? JSON.stringify(w.mine) : "") + JSON.stringify(w.look || {}), rot: [.5, -.3, 0], model: () => modelOf(w), tap, ...extra});
const kids = ["star", "heart", "swirl", "balls", "cone", "cloud"], cols = ["#ff8fc0", "#ffd23f", "#7ee07a", "#7fd0ff", "#c9a3ff", "#ff9d4a"];
/* type any food. Unknown ones get a made-up look, so nothing is ever "wrong". */
export function typeFood(a, title, done) {
  a.sheetOn(title, (b) => {
    b.innerHTML = `<form class="air-find"><input type="text" maxlength="30" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" aria-label="A food or a drink"><button type="submit" class="air-x">Order</button></form><p class="air-note" role="status">Type any food or drink.</p><div class="air-grid"></div>`; const f = b.children[0], i = f.firstChild, note = b.children[1], g = b.children[2], made = (a.kit.S.cook && Array.isArray(a.kit.S.cook.made) && a.kit.S.cook.made) || [];
    const give = (w) => { a.sheetOff(); done(w); }, wrap = (q) => q.mine ? {mine: q.mine, name: q.mine.name} : {food: q.food, look: q.look, name: (q.look && q.look.word ? q.look.word[0].toUpperCase() + q.look.word.slice(1) + " " + q.food.name.toLowerCase() : q.food.name)};
    const draw = () => { g.innerHTML = ""; a.jobs = []; for (const q of suggest(i.value, made, 8)) { const w = wrap(q); g.append(a.card(foodCard(a, w, () => give(w)))); } }; i.oninput = draw;
    f.onsubmit = (e) => { e.preventDefault(); const t = i.value.trim(); if (!t) return; const r = findFood(t, made); if (r.no || r.coffee) { note.textContent = r.no === "notfood" ? "That isn't for eating! Try another." : r.no === "rude" ? "Let's pick something yummy. Try another!" : "That one's for grown-ups. Try another!"; a.kit.speak(note.textContent); i.value = ""; draw(); return; } if (r.ok) return give(wrap(r)); const n = r.name || t, h = [...n].reduce((x, c) => x + c.charCodeAt(0), 0); give({name: n, mine: {name: n, shape: kids[h % kids.length], c: cols[h % 6], c2: cols[(h + 2) % 6], tops: [["sprinkles", "sauce", "berries", "cream"][h % 4]]}}); }; try { i.focus({preventScroll: true}); } catch (e) {}
  }, "Back");
}
/* food flies from `from` to `to`, and `w` (a walker) eats it bite by bite. how: "yum" or "yuck" */
export function feed(sc, w, model, from, to, size, {done, bites = 5, each, wait = .5} = {}) {
  const a = sc.a; w.busy = true; model.scale.setScalar(size); model.position.copy(from); sc.scene.add(model); a.snd.swoosh();
  a.tween(.8, (t) => { model.position.lerpVectors(from, to, ease(t)); model.position.y += Math.sin(t * PI) * .35; }, () => { a.snd.tap(); w.f.face.happy(1); let n = 0; const bite = () => { if (sc.over || !model.parent) return; n++; w.chew = .55; w.f.face.look.set(0, -.6); a.snd.hiss(.08, 1400, .1); a.burst(to.clone().add(new T.Vector3(0, .12, 0)), 4, ["#e9b45e", "#d98a2b", "#fff3d2"], {k: .4}); each && each(n); model.scale.setScalar(size * (1 - n / (bites + .8))); if (n < bites) a.after(.75, bite); else a.after(.6, () => { model.removeFromParent(); model.traverse((o) => o.geometry && o.geometry.dispose()); w.busy = false; w.f.face.look.set(0, 0); done && done(); }); }; a.after(wait, bite); });
}
