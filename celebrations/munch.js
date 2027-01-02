/* Party food really gets eaten: one piece leaves the plate, the nearest guest takes it in their hand and bites it, and there is less on the plate.
   The guests are flat drawings on a card, so their own drawing does the eating (eat/flat.js) and is painted on the card again about 12 times a second while they eat, then let go.
     munch(g, it)               g: the party, it: a thing whose do is "eat". Gives back how many seconds it takes, or 0 when nobody is near
     nibbles(g, o, colour)      gives back a function: each time it is called, a bite is gone from o; after three it is all gone (for the two in the Christmas Eve story) */
import {T, shade} from "./build.js";
import "../eat/how.js";
import "../eat/flat.js";
import {Food} from "../eat/food3.js";
const S = Math.sin, PI = Math.PI, V = (...a) => new T.Vector3(...a), ease = (q) => q * q * (3 - 2 * q), box = (d) => `<svg viewBox="0 0 100 100">${d}</svg>`, O = (x, y, r, f, m = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${m}/>`, dots = (n, f) => Array.from({length: n}, (_, i) => f(i / n * PI * 2)).join("");
/* one piece of each party food, seen from the front, in the colour the child chose */
const ART = {
  ladoos: (c) => box(O(50, 52, 40, shade(c, .8)) + O(50, 50, 37, c) + dots(9, (a) => O(50 + Math.cos(a) * 23, 50 + S(a) * 23, 6, shade(c, .9))) + O(50, 50, 8, "#7cc142")),
  barfi: (c) => box(`<path d="M50 10L92 46 50 82 8 46Z" fill="${c}"/><path d="M8 46L50 82 92 46V60L50 96 8 60Z" fill="${shade(c, .82)}"/><path d="M50 24L76 46 50 68 24 46Z" fill="#eef2fa"/>`),
  gujiya: (c) => box(`<path d="M8 66A42 46 0 0 1 92 66Q50 80 8 66Z" fill="${c}" stroke="${shade(c, .8)}" stroke-width="3"/>${Array.from({length: 8}, (_, i) => O(50 - Math.cos((i + .5) / 8 * PI) * 41, 66 - S((i + .5) / 8 * PI) * 44, 6.5, shade(c, .88))).join("")}`),
  cookies: (c) => box(O(50, 52, 41, shade(c, .84)) + O(50, 49, 40, c) + O(50, 49, 26, "#ffffff") + dots(6, (a) => O(50 + Math.cos(a) * 33, 49 + S(a) * 33, 4.500, shade(c, .86)))),
  ricecake: (c) => box(`<path d="M10 42V64Q10 84 50 84T90 64V42Z" fill="${shade(c, .9)}"/><ellipse cx="50" cy="42" rx="40" ry="20" fill="${c}"/>${dots(5, (a) => O(50 + Math.cos(a) * 9, 41 + S(a) * 5, 6, "#e8392f"))}${O(50, 41, 4, "#ffc531")}`),
  cupcakes: (c) => box(`<path d="M22 54H78L70 94H30Z" fill="#ffe0b0"/><path d="M34 56L38 92M50 56V92M66 56L62 92" stroke="#e6bd84" stroke-width="3"/><path d="M14 56Q12 38 32 36 34 18 50 18T68 36Q88 38 86 56 50 66 14 56Z" fill="${c}"/>${O(50, 15, 8, "#e8392f")}`),
  drinks: (c) => box(`<path d="M58 26L68 2" stroke="#e8392f" stroke-width="6" stroke-linecap="round"/><path d="M24 22H76L69 94H31Z" fill="#ffffff" opacity=".85"/><path d="M27 38H73L68 90H32Z" fill="${c}"/>${O(44, 60, 4, "#fff", 'opacity=".7"')}${O(56, 74, 3, "#fff", 'opacity=".7"')}`),
};
const drinkArt = (c, i) => ART.drinks(c).replace(/<path d="M27 38H73L68 90H32Z"[^>]*>/, i > 2 ? "" : `<path d="M${27 + i * 1.300} ${38 + i * 16}H${73 - i * 1.300}L68 90H32Z" fill="${c}"/>`);
/* how many there are on each plate. Every piece is drawn the same way, one after the other (things.js), so each has the same number of parts */
const MANY = {ladoos: 11, barfi: 9, gujiya: 4, cookies: 10, ricecake: 4, cupcakes: 11, drinks: 4};
function apart(it, near) {
  const n = MANY[it.id] || 1, out = Array.from({length: n}, () => []); for (const me of it.food.meshes) { const l = it.food.parts.filter((p) => p.me === me && !p.dish), k = l.length / n; l.forEach((p, i) => out[Math.min(n - 1, Math.floor(i / k))].push(p)); }
  const top = (l) => Math.max(...l.map((p) => p.hi.y)); return out.filter((l) => l.length).sort((a, b) => Math.round((top(b) - top(a)) * 12) || b[0].mid.dot(near) - a[0].mid.dot(near));
}
/* its own colour: not every cupcake on a plate has the same icing */
function tone(it, l) { const big = l.map((p) => { const a = p.me.o.geometry.attributes.color, i = p.ids[0]; return a ? [p.size.x, "#" + new T.Color(a.getX(i), a.getY(i), a.getZ(i)).getHexString()] : [0, ""]; }).filter(([, c]) => it.id !== "drinks" || c !== "#ffffff").sort((a, b) => b[0] - a[0])[0]; return big && big[1] || it.d[6] || it.def.c; }
/* lifts one piece off the plate as its own little model. Everything on the plate is copied first, because the same kind of plate may stand somewhere else */
function piece(it, to) {
  if (it.food && it.food.model !== it.o) drop(it);   // the plate was made again in another colour
  if (!it.food) { const old = []; it.o.traverse((m) => { if (m.isMesh && m.geometry && !m.userData.own) { m.geometry = m.geometry.clone(); old.push(m.geometry); } }); it.o.updateMatrixWorld(true); const near = it.o.worldToLocal(to.clone()).setY(0).normalize(); it.food = new Food(it.o, {tool: "hand", mode: "hold"}, near); it.mine = old; it.left = apart(it, near); }
  const l = it.left.shift(), F = it.food; if (!l) return null; const holder = new T.Group(), at = V(); l.forEach((p) => at.add(p.mid)); at.divideScalar(l.length); const o = F.copy({l}); l.forEach((p) => F.gone(p)); F.flush(l.filter((p) => p.me)); o.scale.multiplyScalar(it.d[5]); o.rotation.y = it.o.rotation.y; it.o.localToWorld(at); holder.add(o); holder.position.copy(at); holder.c = tone(it, l); return holder;
}
const bin = (o) => { if (!o) return; o.removeFromParent(); o.traverse((m) => m.isMesh && m.geometry.dispose()); };
/* lets go of the copies made for eating */
export function drop(it) { (it.mine || []).forEach((x) => x.dispose()); it.food = it.left = it.mine = null; }
/* a plate that is nearly empty is filled up again */
export function refill(g, it) { const old = it.mine; it.mine = null; g.redo(it); it.mine = old; drop(it); }
const crumbs = (g, p, c) => g.bits && [...Array(g.calm ? 2 : 6)].forEach(() => g.bits.add({x: p.x + (Math.random() - .5) * .1, y: p.y, z: p.z + .02, vx: (Math.random() - .5) * .5, vy: .25 * Math.random(), vz: .1 + Math.random() * .2, g: -2.6, s: .012 + Math.random() * .012, life: .6, c: Math.random() < .6 ? c : "#ffe0b0", spin: 4, floor: .02}));
const nearest = (g, it) => g.items.filter((x) => x.id.startsWith("who:") && !x.busy && x.parts.body && x.parts.body.visible && g.char(x.id)).map((x) => [Math.hypot(x.d[1] - it.d[1], x.d[3] - it.d[3]), x]).filter(([d]) => d < 4.5).sort((a, b) => a[0] - b[0]).map(([, x]) => x)[0];

export function munch(g, it) {
  const who = nearest(g, it); let from, col; const eye = g.camera.position.clone();
  if (!who) { const o = piece(it, eye); if (!o) { refill(g, it); return .3; } g.scene.add(o); col = o.c; from = o.position.clone(); const to = from.clone().add(V(0, .55 * it.d[5], .1)); g.kit.tone(500, .07); g.tween(.45, (q) => { o.position.lerpVectors(from, to, ease(q)); }, () => bites(g, o, col, () => { if (!it.left || !it.left.length) refill(g, it); })); return 2.1; }
  /* the guest's own drawing, off the page, painted on their card */
  const c = g.char(who.id), div = document.createElement("div"); div.innerHTML = g.kit.charSvg(c, 400); const svg = div.querySelector("svg"), b = who.parts.body, m = b.material, was = m.map; if (!svg) return .3;
  const o = piece(it, who.o.position); if (!o) { refill(g, it); return .3; } g.scene.add(o); col = o.c; from = o.position.clone(); who.busy = 1; const cv = document.createElement("canvas"); cv.width = 353; cv.height = 480; const x = cv.getContext("2d"), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 2;
  const k = who.d[5], hand = () => { const p = V(.0, .66 + .68 - (76 + 16) / 100, .06); return b.parent.localToWorld(p); }; let busy = false, over = false, shown = false, wait = 0;
  const paint = () => { if (busy || over) return; busy = true; let s = svg.outerHTML; if (!/xmlns=/.test(s.slice(0, 400))) s = s.replace("<svg", `<svg xmlns="http://www.w3.org/2000/svg"`); s = s.replace(/<svg([^>]*)>/, (_, a) => `<svg${a.replace(/\s(width|height|style)="[^"]*"/g, "")} width="353" height="480">`); const im = new Image(); im.onload = () => { busy = false; if (over || g.over) return; x.clearRect(0, 0, 353, 480); x.drawImage(im, 0, 0, 353, 480); tex.needsUpdate = true; if (!shown) { shown = true; m.map = tex; m.needsUpdate = true; } }; im.onerror = () => { busy = false; }; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s); };
  const drink = it.id === "drinks", tw = {t: 0, len: 60, done: () => {}}, end = () => { if (over) return; over = true; meal && meal.stop(); m.map = was; m.needsUpdate = true; tex.dispose(); bin(o); who.busy = 0; tw.len = tw.t; if (!g.over && who.o.parent && it.o.parent) { g.kit.tone(660, .16); g.burst(b.parent.localToWorld(V(0, 1.250, .1)), 5, .5, ["#ff8fb1", "#ffd84d"]); if (!it.left || !it.left.length) refill(g, it); } };
  let meal = null; const start = () => { meal = globalThis.KQEat.flat(svg, {food: drink ? "drink" : it.id === "ricecake" ? "cookie" : "cookie", how: drink ? {tool: "drink", mode: "drink"} : {tool: "hand", mode: "hold"}, art: ART[it.id] ? ART[it.id](col) : ART.cookies(col), arts: drink ? [0, 1, 2, 3].map((i) => drinkArt(col, i)) : null, straw: drink, lip: [68, 4], bites: 3, plate: false, at: [50, 84, drink ? 30 : 27], loose: 1, manual: 1, calm: g.calm, onPick: () => { o.visible = false; }, onSip: () => g.kit.tone(520, .06, 0, "sine", .06), onBite: () => { g.kit.tone(300, .06); g.kit.tone(240, .05, .07); crumbs(g, b.parent.localToWorld(V(0, .65, .12)), col); }, onDone: () => { paint(); setTimeout(end, 60); }}); if (!meal) end(); };
  g.kit.tone(500, .07); tw.fn = (q, dt) => { if (over) return; if (!who.o.parent || !it.o.parent || g.over) return end(); const e = Math.min(1, tw.t / (g.calm ? .3 : .55)); if (o.visible) { const h = hand(); o.position.lerpVectors(from, h, ease(e)); if (!g.calm) o.position.y += S(e * PI) * .35; o.scale.setScalar(1); } if (tw.t > (g.calm ? .1 : .2) && !meal) start(); if (meal) { meal.step(dt); wait -= dt; if (wait <= 0) { wait = g.calm ? .2 : .08; paint(); } } }; tw.done = () => end(); g.tw.push(tw); return g.calm ? 1 : .6;
}
/* o, hanging in the air, bitten until it's gone */
export function nibbles(g, o, c) { let F = null, n = 0, d, hi, lo; return () => { if (!F) { F = new Food(o, {tool: "hand", mode: "hold"}, V(0, 0, 1)); d = F.all.size.y > F.all.size.x * .8 ? V(0, 1, 0) : V(1, 0, 0); hi = F.all.hi.dot(d); lo = F.all.lo.dot(d); } n++; const cut = hi - (hi - lo) * [0, .36, .68, 1][n], L = F.eat.filter((p) => F.clip(p, d, () => cut)); if (d.y) for (const p of L) if (p.me && !p.eaten) for (const i of p.ids) if (Math.abs(p.me.now[i * 3 + 1] - cut) < 1e-4) p.me.now[i * 3] *= .4; F.flush(L); g.kit.tone(300 + n * 20, .06); g.kit.tone(240, .05, .07); crumbs(g, o.position.clone().add(V(0, .16, .04)), c); if (n >= 3) o.visible = false; return n >= 3; }; }
function bites(g, o, c, then) { const bite = nibbles(g, o, c), one = () => { if (bite()) { bin(o); then && then(); } else g.tween(.42, null, one); }; one(); }
