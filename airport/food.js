/* choosing something to eat and eating it, on the plane and in restaurants */
import {T, PI, ease, pick, RAINBOW} from "./parts.js";
import {findFood, foodById, foodModel, suggest, SHAPES_UP, TOPS_UP} from "../cooking/foods.js";
import {ICON} from "./airport.js";
import {dine} from "../eat/eat.js";
export {foodById, foodModel};
/* a food is an id from the big list, or our own: {name, kind, cols} */
export const foodOf = (f) => typeof f === "string" ? {food: foodById(f), name: (foodById(f) || {}).name || f} : {food: f, name: f.name};
export const modelOf = (w) => w.mine ? foodModel(w.mine) : foodModel(w.food, w.look || {});
export const foodCard = (a, w, tap, extra = {}) => ({n: w.name, k: "food-" + w.name, pk: "food-" + w.name + (w.mine ? JSON.stringify(w.mine) : "") + JSON.stringify(w.look || {}), rot: [.5, -.3, 0], model: () => modelOf(w), tap, ...extra});
/* type any food. One we know is served as itself. A word that's only a bit like one shows the near ones to tap. A word we don't know is never
   served as some other food: the child makes it, starting from an empty plate. */
const PLATE = `<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="30" rx="21" ry="10" fill="#d9d2ec"/><ellipse cx="24" cy="28" rx="21" ry="10" fill="#fff"/><ellipse cx="24" cy="28" rx="14" ry="6" fill="#f1eefa"/><path d="M24 5l1.800 4.700 4.700 1.800-4.700 1.800L24 18l-1.800-4.700-4.700-1.800 4.700-1.800Z" fill="#c4285f"/></svg>`;
const wrap = (q) => q.mine ? {mine: q.mine, name: q.mine.name} : {food: q.food, look: q.look, name: (q.look && q.look.word ? q.look.word[0].toUpperCase() + q.look.word.slice(1) + " " + q.food.name.toLowerCase() : q.food.name)};
const DABS = [["#ff8fc0", "Pink"], ["#e8392f", "Red"], ["#ff8a1f", "Orange"], ["#ffd23f", "Yellow"], ["#5cbf4a", "Green"], ["#38a6f0", "Blue"], ["#8a63ff", "Purple"], ["#8a4b2a", "Brown"], ["#fffaf0", "White"], ["rainbow", "Rainbow"]];
export function typeFood(a, title, done) {
  const box = () => { const c = a.kit.S.cook = a.kit.S.cook && typeof a.kit.S.cook === "object" ? a.kit.S.cook : {}; return c.made = Array.isArray(c.made) ? c.made : []; };
  const made = () => { const c = a.kit.S.cook; return ((c && Array.isArray(c.made) && c.made) || []).filter((m) => m && m.name && m.shape); };
  a.sheetOn(title, (b) => {
    const give = (w) => { a.sheetOff(); done(w); };
    const ask = (typed = "") => {
      b.innerHTML = `<form class="air-find"><input type="text" maxlength="30" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" aria-label="A food or a drink"><button type="submit" class="air-x">Order</button></form><p class="air-note" role="status">Type any food or drink.</p><div class="air-grid"></div>`; const f = b.children[0], i = f.firstChild, note = b.children[1], g = b.children[2], tell = (t) => { note.textContent = t; a.kit.speak(t); }; i.value = typed;
      const nice = () => { const t = i.value.trim().replace(/\s+/g, " ").slice(0, 18); return t && t[0].toUpperCase() + t.slice(1); };
      const draw = () => { g.innerHTML = ""; a.jobs = []; const r = findFood(i.value, made()), own = r.unknown ? r.name : r.ok && !r.sure && !r.mine && i.value.trim().length > 2 ? nice() : ""; for (const q of suggest(i.value, made(), 8)) { const w = wrap(q); g.append(a.card(foodCard(a, w, () => give(w)))); } if (own) g.append(a.card({n: "Make " + own, k: "make-own", pic: PLATE, tap: () => make(own)})); return r; }; i.oninput = draw;
      f.onsubmit = (e) => { e.preventDefault(); if (!i.value.trim()) return; const r = draw(); if (r.no || r.coffee) { i.value = ""; draw(); return tell(r.no === "notfood" ? "That isn't for eating! Try another." : r.no === "rude" ? "Let's pick something yummy. Try another!" : "That one's for grown-ups. Try another!"); } if (r.empty) return; i.blur(); if (r.unknown) return make(r.name); if (r.sure || r.mine) return give(wrap(r)); tell("Tap the one you want, or make your own."); };
      if (typed) draw(); try { i.focus({preventScroll: true}); } catch (e) {}
    };
    /* a food of the child's own: its shape, its colours, what goes on top */
    const make = (name) => {
      const m = {name, shape: "", c: "#ff8fc0", c2: "#ffd23f", tops: []}; let turn = 0; b.innerHTML = `<div class="air-own"><span class="air-ownpic"></span><div><b></b><p class="air-note" role="status"></p><button type="button" class="air-x">Serve it!</button></div></div><h4 aria-level="3">What shape is it?</h4><div class="air-grid"></div><h4 aria-level="3">What colours?</h4><div class="air-grid air-dabs"></div><h4 aria-level="3">What goes on top?</h4><div class="air-grid"></div><p><button type="button" class="air-x">Type another</button></p>`; b.querySelector("b").textContent = name; a.jobs = [];
      const pic = b.querySelector(".air-ownpic"), note = b.querySelector(".air-note"), [G1, G2, G3] = b.querySelectorAll(".air-grid"), [go, back] = b.querySelectorAll(".air-x"), tell = (t) => { note.textContent = t; a.kit.speak(t); };
      const show = () => { pic.innerHTML = m.shape ? `<img alt="" src="${a.icon("own" + JSON.stringify([m.shape, m.c, m.c2, m.tops]), () => foodModel(m), [.5, -.3, 0])}">` : PLATE; for (const [G, on] of [[G1, (k) => m.shape === k], [G2, (k) => m.c === k || m.c2 === k], [G3, (k) => m.tops.includes(k)]]) for (const e of G.children) e.setAttribute("aria-pressed", String(on(e.dataset.k.slice(3)))); };
      for (const [id, n] of SHAPES_UP) G1.append(a.card({n, k: "sh-" + id, pk: "upsh-" + id, rot: [.5, -.3, 0], on: false, model: () => foodModel({shape: id, c: "#ff8fc0", c2: "#ffd23f", tops: []}), tap: () => { m.shape = id; note.textContent = ""; show(); }}));
      for (const [c, n] of DABS) G2.append(a.card({n, k: "co-" + c, dab: c, on: false, tap: () => { if (m.c === c) m.c2 = c; else if (m.c2 === c) m.c = c; else if (turn++ % 2) m.c2 = c; else m.c = c; show(); }}));
      for (const [id, n] of TOPS_UP) G3.append(a.card({n, k: "to-" + id, pk: "upto-" + id, rot: [.35, -.25, 0], on: false, model: () => foodModel({shape: "stack", c: "#fff0c4", c2: "#fff0c4", tops: [id]}), tap: () => { m.tops = m.tops.includes(id) ? m.tops.filter((x) => x !== id) : [...m.tops, id]; show(); }}));
      go.onclick = () => { if (!m.shape) { a.snd.tap(); return tell("Pick a shape first."); } const l = box(), k = l.findIndex((x) => x && x.name === name), keep = {...m, tops: [...m.tops]}; if (k >= 0) l.splice(k, 1); l.push(keep); if (l.length > 40) l.shift(); a.kit.save(); give({name, mine: keep}); }; back.onclick = () => { a.snd.tap(); ask(); }; show(); tell("That's a new one! What is it like?"); const h = b.closest(".air-sheet"); if (h) h.scrollTop = 0; go.focus({preventScroll: true});
    };
    ask();
  }, "Back");
}
/* food goes from `from` to `to`, the place in front of `w` (a walker), who eats it bite by bite with whatever suits it (eat/eat.js) */
export function feed(sc, w, model, from, to, size, {done, bites = 4, wait = .4} = {}) {
  const a = sc.a, bin = () => { model.removeFromParent(); model.traverse((o) => o.geometry && o.geometry.dispose()); }; w.busy = true; model.scale.setScalar(size); model.position.copy(from); sc.scene.add(model); a.snd.swoosh();
  a.tween(.8, (t) => { model.position.lerpVectors(from, to, ease(t)); model.position.y += Math.sin(t * PI) * .35; }, () => { a.snd.tap(); w.f.face.happy(1); a.after(wait, () => { if (sc.over || !model.parent) return;
    dine(w.f, model, {scene: sc.scene, calm: a.calm, bites, alive: () => !sc.over, onPick: () => a.snd.tap(), onSip: () => a.snd.hiss(.14, 520, .07), onBite: (i, m) => { a.snd.hiss(.08, 1400, .1); if (w.f.meal && w.f.meal.how.mode !== "drink") a.burst(m, 4, ["#e9b45e", "#d98a2b", "#fff3d2"], {k: .4}); }, onDone: () => { bin(); w.busy = false; done && done(); }}); }); });
}
