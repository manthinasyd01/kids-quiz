/* My house: the fridge. Type any food and it pops up; pick it for the fridge; tap it to put it in the room; drop it on someone, or tap it, and they eat it with their own hands, bite by bite.
   The foods, the forgiving finder and the 3D pictures come from cooking/foods.js, which is only fetched when a fridge is opened or there's food in the room.
   The fridge never runs out and nothing goes off. It's one fridge for all the child's houses: S.fridge = [{i: food id, n: name, l?: look} | {m: {name, shape, c, c2, tops}} | {e: emoji, n}]. Nothing typed leaves the device. */
(() => {
const H = window.KQHome, K = window.KQHouses, $ = (id) => document.getElementById(id), T = K.T, MAX = 48;
const kit = () => H.kit, esc = (s) => kit().esc(s), say = (t) => { const st = $("stage"); if (st) kit().sayBubble({x: 50, y: 40, s: 1}, t); };
let F = null, load = null, dead = false;   // F: cooking/foods.js
const foods = () => load = load || Promise.resolve(H.foodsFrom ? H.foodsFrom() : import("../cooking/foods.js")).then((m) => F = m).catch((e) => { load = null; throw e; });
const START = [["apple", "Apple"], ["milk", "Milk"], ["cheese", "Cheese"], ["strawberries", "Strawberries"], ["carrots", "Carrots"], ["orange-juice", "Orange juice"], ["yoghurt", "Yoghurt"], ["watermelon", "Watermelon"]];
const fridge = () => { const S = kit().S; if (!Array.isArray(S.fridge)) S.fridge = START.map(([i, n]) => ({i, n})); return S.fridge = S.fridge.filter((f) => f && (f.i || f.e || (f.m && f.m.name && f.m.shape))); };
const made = () => { const S = kit().S, mine = fridge().filter((f) => f.m).map((f) => f.m); return [...mine, ...((S.cook && Array.isArray(S.cook.made) && S.cook.made) || []).filter((m) => m && m.name && m.shape && !mine.some((x) => x.name === m.name))]; };
const nameOf = (f) => f.m ? f.m.name : f.n || "Food", keyOf = (f) => f.m ? "m" + [f.m.shape, f.m.c, f.m.c2, (f.m.tops || []).join("+")].join() : f.e ? "e" + f.e : f.i + (f.l && f.l.tint ? "-" + f.l.tint : "");
const fromFind = (r) => { if (r.mine) return {m: {...r.mine, tops: [...(r.mine.tops || [])]}}; const l = r.look || {}, w = l.word || Object.keys(BIG).find((x) => BIG[x] === l.size); return {i: r.food.id, n: (w ? w[0].toUpperCase() + w.slice(1) + " " + r.food.name.toLowerCase() : r.food.name), ...(l.tint || l.size ? {l: {...(l.tint ? {tint: l.tint, word: l.word} : {}), ...(l.size ? {size: l.size} : {})}} : {})}; };
const BIG = {giant: 1.450, big: 1.250, tiny: .55, small: .75, mini: .6, baby: .65};

// ------------------------------------------------------------------ pictures: 3D foods, photographed once each and kept while the game is open
const shots = {}, wait = [], drop = () => { wait.splice(0).forEach((f) => f.ok && f.ok(null)); }; let stage = null, box = null, busy = 0, rest = 0;
const PLATE = `<ellipse cx="24" cy="36" rx="20" ry="7" fill="#dfe5f2"/><ellipse cx="24" cy="34.500" rx="20" ry="7" fill="#fff"/><ellipse cx="24" cy="34.500" rx="13" ry="4" fill="#eef1f8"/>`;
/* without 3D, or before the photo is ready: a plate, with the nearest little picture on it */
function flat(f) { const e = f.e || H.emojiFor(nameOf(f)), c = K.okCol(f.m ? f.m.c === "rainbow" ? "#ff8fd0" : f.m.c : f.l && f.l.tint, "#ffb03a"); return `<svg viewBox="0 0 48 48" aria-hidden="true">${PLATE}${e ? `<text x="24" y="33" font-size="27" text-anchor="middle">${e}</text>` : `<path d="M10 34a14 15 0 0 1 28 0q-14 6-28 0Z" fill="${c}"/><path d="M15 26q3-6 9-7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`}</svg>`; }
const ASK = `<span class="hfood"><svg viewBox="0 0 48 48" aria-hidden="true">${PLATE}<path d="M24 7l2.200 5.800 5.800 2.200-5.800 2.200L24 23l-2.200-5.800L16 15l5.800-2.200Z" fill="#c4285f"/></svg></span>`;   // a new food: an empty plate until the child says what it's like
function pic(f) { if (f.m && !f.m.shape) return ASK; const q = keyOf(f), s = shots[q]; if (f.e) return `<span class="hfood">${flat(f)}</span>`; if (!s && !dead && !wait.some((x) => keyOf(x) === q)) { wait.push(f); snap(); } return `<span class="hfood" data-food="${esc(q)}">${s ? `<img src="${s}" alt="" draggable="false">` : dead ? flat(f) : `<svg viewBox="0 0 48 48" aria-hidden="true">${PLATE}</svg>`}</span>`; }
const fill = (f) => { const q = keyOf(f), s = shots[q]; document.querySelectorAll(".hfood[data-food]").forEach((el) => { if (el.dataset.food === q) el.innerHTML = s ? `<img src="${s}" alt="" draggable="false">` : flat(f); }); };
function snap() {
  if (busy) return; busy = 1; clearTimeout(rest);
  foods().then(async () => {
    if (!stage && !dead) { const m = await (H.stageFrom ? H.stageFrom() : import("../3d/stage.js")); if (!m.canDo3D()) dead = true; else { box = document.createElement("div"); box.style.cssText = "position:fixed;left:-900px;top:0;width:150px;height:150px;overflow:hidden"; document.body.append(box); stage = new m.Stage(box, {calm: true, onLost: () => { dead = true; }}); } }
  }).catch(() => { dead = true; }).then(function step() {
    if (!$("v-house") || !kit().here()) { drop(); busy = 0; end(); return; }
    const f = wait.shift(); if (!f) { busy = 0; rest = setTimeout(end, 4000); return; }
    if (f.eat) { const food = f.eat.m || F.foodById(f.eat.i); if (dead || !food) { f.ok(null); return setTimeout(step, 0); } (H.eatFrom ? H.eatFrom() : import("../eat/shots.js")).then((m) => { const g = m.eatSteps(stage, () => F.foodModel(food, {...(f.eat.l || {}), size: 0}), food), on = () => { if (!stage) { f.ok(null); return step(); } try { const r = g.next(); if (r.done) { f.ok(r.value); setTimeout(step, 24); } else setTimeout(on, 8); } catch (e) { f.ok(null); setTimeout(step, 24); } }; on(); }).catch(() => { f.ok(null); step(); }); return; }
    if (!dead) try { const food = f.m || F.foodById(f.i); if (food) { const g = F.foodModel(food, {...(f.l || {}), size: 0}); shots[keyOf(f)] = stage.shot(g, [.62, -.35, 0], 150); g.traverse((o) => o.geometry && o.geometry.dispose()); } } catch (e) { dead = true; }
    fill(f); setTimeout(step, 24);
  });
}
/* the 3D goes away as soon as the photos are taken, so the older iPad has its memory back */
function end() { clearTimeout(rest); if (stage) { try { stage.end(); } catch (e) {} } if (box) box.remove(); stage = box = null; }
H.LEAVE.push(() => { drop(); end(); if (dead && F) dead = false; });

// ------------------------------------------------------------------ food in the room
const MUNCH = ["Yum!", "Nom nom nom!", "Delicious!", "More, please!", "Mmm, tasty!"];
const biteLook = (t) => { const s = t.v || 0; return `<span class="hbite b${Math.min(2, s)}">${pic(t.fd)}</span>`; };
const relook = (t) => { const el = kit().elOf(t); if (el) el.querySelector(".tk").innerHTML = biteLook(t); };
function bite1(t, who, end) {
  const k = kit(), st = $("stage"); t.v = (t.v || 0) + 1; [190, 160].forEach((f, i) => k.tone(f, .06, i * .09, "square", .05)); if (who) k.fx(who, "hop");
  if (t.v < 3) { relook(t); k.fx(t, "wob"); k.pops(st, t.x, t.y - 7, ["✨"]); k.save(); return false; }
  finish(t, who, end); return true;
}
function finish(t, who, end) {
  const k = kit(), st = $("stage"), l = k.roomList(), i = l.indexOf(t); if (i >= 0) l.splice(i, 1); k.unselect(); k.renderStage(); if (end) end(); else { if (who) k.fx(who, "hop"); k.pops(st, who ? who.x : t.x, (who || t).y - (who ? 12 : 6), ["😋"]); k.sayBubble(who || t, who ? H.pick([...MUNCH, `I love ${nameOf(t.fd).toLowerCase()}!`]) : "All gone! Yum!"); } k.save();
}
const feed = (c, t) => { if (c.z || !t.fd) return false; if (!eaten.has(t) && !eater.has(c)) kit().sayBubble(c, H.pick(["For me? Thank you!", "Ooh, " + nameOf(t.fd).toLowerCase() + "!"])); return dine(c, t, (svg, o) => window.KQEat && window.KQEat.flat && window.KQEat.flat(svg, o)); };
/* someone eats it properly: it's in front of them on a plate or in a cup, their own hand picks it up with what suits it, and each bite goes to their mouth (eat/flat.js, with photos from eat/shots.js) */
const eater = new WeakMap(), eaten = new WeakSet(), sets = new Map();   // eater: who is busy with what, and what they get next. eaten: foods somebody has already started on
function eatPics(f) { const q = keyOf(f); if (sets.has(q)) return Promise.resolve(sets.get(q)); if (f.e || dead) return Promise.resolve(null); return new Promise((ok) => { wait.unshift({eat: f, ok}); snap(); }).then((p) => { if (p) { if (sets.size > 9) sets.delete(sets.keys().next().value); sets.set(q, p); } return p; }); }
const plain = (f) => { const e = f.e || H.emojiFor(nameOf(f)), c = K.okCol(f.m ? f.m.c === "rainbow" ? "#ff8fd0" : f.m.c : f.l && f.l.tint, "#ffb03a"); return `<svg viewBox="0 0 100 100">${e ? `<text x="50" y="80" font-size="80" text-anchor="middle">${e}</text>` : `<path d="M10 80a40 44 0 0 1 80 0q-40 16-80 0Z" fill="${c}"/>`}</svg>`; };
const glass = (f, i) => `<svg viewBox="0 0 100 100"><path d="M28 14H72L66 94H34Z" fill="#e8f3ff" stroke="#b9c9e4" stroke-width="2.500" stroke-linejoin="round"/>${i > 2 ? "" : `<path d="M${30 + i * 1.600} ${28 + i * 20}H${70 - i * 1.600}L64.500 91H35.500Z" fill="${K.okCol(f.m ? f.m.c : f.l && f.l.tint, {milk: "#ffffff", water: "#bfe6ff", "orange-juice": "#ffa62b"}[f.i] || "#ffb45e")}"/>`}</svg>`;
const meal = (f, pics, v) => { const food = f.m || (F && f.i && F.foodById(f.i)) || nameOf(f), sip = window.KQEat && window.KQEat.how && window.KQEat.how(food).mode === "drink"; return {food, ...(pics ? {pics, how: pics.how, straw: pics.straw} : sip ? {arts: [0, 1, 2, 3].map((i) => glass(f, i)), art: glass(f, 0), lip: [50, 14]} : {art: plain(f)}), part: (v || 0) / 3, calm: kit().calm}; };
const nom = (t, i, n) => { t.v = Math.min(3, i + 1 >= n ? 3 : Math.max(1, Math.round((i + 1) * 3 / n))); [190, 160].forEach((f, j) => kit().tone(f, .06, j * .09, "square", .05)); kit().save(); };
/* c eats t. go(svg, meal options) starts the drawing's own way of eating and gives it back, or nothing when it can't */
function dine(c, t, go, end) {
  const q = eater.get(c); if (eaten.has(t)) return true; eaten.add(t); if (q) { q.push([t, go, end]); return true; } eater.set(c, []);
  const over = () => { if (!kit()) return; const l = eater.get(c) || []; eater.delete(c); eaten.delete(t); const x = l.shift(); if (x) { eaten.delete(x[0]); dine(c, ...x); l.forEach((y) => { eaten.delete(y[0]); dine(c, ...y); }); } }, both = () => { if (!$("stage") || !kit().here()) return false; const l = kit().roomList(); return l.includes(t) && l.includes(c); };
  let tries = 0; const run = (pics) => { if (!both()) return over(); const el = kit().elOf(c), dish = kit().elOf(t), svg = el && el.querySelector(".tk svg"), o = meal(t.fd, pics, t.v), bite = (i, last, n) => nom(t, i, n); if (dish) dish.style.visibility = "hidden";
    const done = () => { if (dish) dish.style.visibility = ""; if (!both()) return over(); if (t.v >= 3) { over(); return finish(t, c, end); } if (++tries > 9) return over(); setTimeout(() => run(pics), 60); };
    if (!svg || !go(svg, {...o, onBite: bite, onSip: bite, onDone: done})) { if (dish) dish.style.visibility = ""; over(); const old = () => { if (both() && !bite1(t, c, end)) H.later(old, 520); }; old(); } };
  Promise.all([eatPics(t.fd).catch(() => null), new Promise((ok) => setTimeout(ok, 600))]).then(([p]) => run(p)); return true;
}
const near = (t, ok) => kit().roomList().filter((o) => o !== t && ok(o) && Math.hypot(o.x - t.x, (o.y - t.y) * .75) < 14)[0];
H.KINDS.food = {look: (t) => t.fd ? biteLook(t) : "", name: (t) => t.fd ? nameOf(t.fd) : "", react: (t) => { if (eaten.has(t)) return; const l = kit().roomList().filter((o) => kit().isChar(o.id) && !o.z).map((o) => [Math.hypot(o.x - t.x, (o.y - t.y) * .75) + (eater.has(o) ? 20 : 0), o]).filter(([d]) => d < 45).sort((a, b) => a[0] - b[0]); if (!l.length || !feed(l[0][1], t)) bite1(t); }, settled: (t) => { const c = near(t, (o) => kit().isChar(o.id) && !o.z); return c ? feed(c, t) : false; }};
H.SETTLED.push((t) => { if (!kit().isChar(t.id)) return false; const f = near(t, (o) => o.id === "food" && o.fd); return f ? feed(t, f) : false; });
/* put a food in the room. Returns the thing, or null when the room is full */
function serve(f, x = 30 + Math.random() * 40, y = 70 + Math.random() * 16) { const k = kit(); if (!k.addToRoom("food", x, y)) return null; const t = k.roomList().slice(-1)[0]; t.fd = JSON.parse(JSON.stringify(f)); t.s = Math.max(.7, Math.min(1.6, f.l && f.l.size || 1)); k.unselect(); k.save(); return t; }
function stock(f) { const l = fridge(), q = keyOf(f), i = l.findIndex((x) => keyOf(x) === q && nameOf(x) === nameOf(f)); if (i >= 0) l.splice(i, 1); else if (l.length >= MAX) return false; l.unshift(f); kit().save(); return true; }
/* fruit and vegetables picked in the garden go straight in */
const CROP = {"🥕": ["carrots", "Carrots"], "🍓": ["strawberries", "Strawberries"], "🍅": ["tomato", "Tomato"], "🎃": ["pumpkin", "Pumpkin"], "🌽": ["corn-on-the-cob", "Corn on the cob"], "🫐": ["blueberries", "Blueberries"], "🍍": ["pineapple", "Pineapple"], "🍌": ["banana", "Banana"], "🥭": ["mango", "Mango"], "🍉": ["watermelon", "Watermelon"]};
H.HOOK.picked = (e) => { const c = CROP[e]; if (!c || H.guest) return; if (stock(c[0] ? {i: c[0], n: c[1]} : {e, n: c[1]})) H.later(() => say(`${c[1]} for the fridge!`), 350); };

// ------------------------------------------------------------------ the open fridge, below or beside the room
let grp = "", tidy = false, found = [], note = "", typed = "";
const btn = (f, i, key, extra = "") => `<button type="button" class="hfd" data-${key}="${i}">${pic(f)}<small>${esc(nameOf(f))}</small>${extra}</button>`;
function panel(b) {
  const l = fridge(), names = () => { b.querySelectorAll("[data-in]").forEach((x) => x.onclick = () => { const f = l[+x.dataset.in]; if (!f) return; if (tidy) { l.splice(+x.dataset.in, 1); kit().tone(330, .1); kit().save(); panel(b); return; } const t = serve(f); if (t) { kit().tone(700, .1); kit().renderStage(); kit().fx(t, "hop"); } }); };
  b.innerHTML = `<form class="htype" id="fType"><label for="fWord">Type any food you want</label><div><input id="fWord" maxlength="30" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="pizza, mango, blue pancakes" value="${esc(typed)}"><button class="btn primary">Find it</button></div></form>
    <p class="hnote" id="fNote" role="status">${esc(note)}</p><div class="hfgrid pop" id="fPop"></div>
    <div class="hfridge" style="--fc:${K.okCol(H.kit.houseNow().fc, "#9be3dc")}"><div class="hfin">${l.length ? l.map((f, i) => btn(f, i, "in", tidy ? `<i class="hx" aria-hidden="true">✕</i>` : "")).join("") : `<p>The fridge is empty. Type a food to fill it up!</p>`}</div></div>
    <p class="muted hhint">${tidy ? "Tap a food to take it out of the fridge." : "<b>Tap</b> a food to put it in the room. Tap it there to eat it, or drag it to someone hungry."}</p>
    <p class="hclear"><button type="button" class="btn" id="fTidy" aria-pressed="${tidy}">${tidy ? "Done" : "Take things out"}</button></p>
    <h3 class="tsub">More foods to pick</h3><div class="seg" id="fSeg"></div><div class="hfgrid" id="fMore"></div>`;
  names(); $("fTidy").onclick = () => { tidy = !tidy; panel(b); };
  const alive = () => $("fPop") && b.isConnected, pops = () => { $("fPop").innerHTML = found.map((f, i) => btn(f, i, "pop", f.new ? `<i class="hmk">Make it up!</i>` : `<i class="hadd">+ Fridge</i>`)).join(""); $("fPop").querySelectorAll("[data-pop]").forEach((x) => x.onclick = () => take(found[+x.dataset.pop])); };
  const take = (f) => { if (f.new) return invent(b, f.m); const ok = stock(f); if (ok) { kit().fanfareSoft(); note = `${nameOf(f)}: in the fridge!`; } else note = "The fridge is full! Take something out first."; found = []; typed = ""; panel(b); };
  const tell = (t) => { note = t; $("fNote").textContent = t; };
  const blank = (n) => ({new: 1, m: {name: n, shape: "", c: "#ff8fd0", c2: "#ffd23f", tops: []}});
  const look = (send) => {
    typed = $("fWord").value; const r = F.findFood(typed, made()); if (r.empty) { found = []; pops(); if (send) tell("Type a food, then tap Find it."); return; }
    if (r.no) { found = []; pops(); if (send) { typed = $("fWord").value = ""; tell({rude: "Let's use kind words. What food would you like?", grownup: "That one is for grown-ups. What else would you like?"}[r.no] || "We can't eat that! What food would you like?"); } return; }
    if (r.coffee) { const c = F.findFood("babyccino"); found = c.ok ? [fromFind(c)] : []; if (send) tell("Coffee is for grown-ups. Here's a babyccino!"); pops(); return; }
    const words = typed.trim().replace(/\s+/g, " ").slice(0, 18), nice = words ? words[0].toUpperCase() + words.slice(1) : "", l1 = F.suggest(typed, made(), 6).map(fromFind); if (r.ok) { const f = fromFind(r), i = l1.findIndex((x) => keyOf(x) === keyOf(f) || (x.i && x.i === f.i)); if (i >= 0) l1.splice(i, 1); l1.unshift(f); }
    found = l1.slice(0, 6); if (r.unknown) found.unshift(blank(r.name)); else if (r.ok && !r.sure && !r.mine && words.length > 2) found[r.weak ? "unshift" : "push"](blank(nice)); pops();
    if (send) tell(r.unknown ? "That's a new one! Tap it and make it up." : r.ok && !r.sure && !r.mine ? "Is it one of these? You can make your own too." : "Here it is! Tap it to put it in the fridge.");
  };
  $("fType").onsubmit = (e) => { e.preventDefault(); $("fWord").blur(); foods().then(() => { if (alive()) { look(true); if (found.length) kit().tone(880, .12); } }).catch(lost); };
  $("fWord").oninput = () => { if (F) look(false); }; const lost = () => { if (alive()) tell("The foods didn't open. Check the internet, then try again."); };
  foods().then(() => { if (!alive()) return; const seg = () => { $("fSeg").innerHTML = F.GROUPS.map(([id, n]) => `<button type="button" data-g="${id}" aria-pressed="${grp === id}">${esc(n)}</button>`).join(""); $("fSeg").querySelectorAll("[data-g]").forEach((x) => x.onclick = () => { grp = grp === x.dataset.g ? "" : x.dataset.g; wait.splice(0, wait.length, ...wait.filter((w) => w.eat)); seg(); }); const list = grp ? F.FOODS.filter((f) => f.grp === grp).map((f) => ({i: f.id, n: f.name})) : []; $("fMore").innerHTML = list.map((f, i) => btn(f, i, "more", `<i class="hadd">+ Fridge</i>`)).join(""); $("fMore").querySelectorAll("[data-more]").forEach((x) => x.onclick = () => take(list[+x.dataset.more])); };
    seg(); if (typed) look(false); }).catch(lost);
}
/* a food the game doesn't know: the child says what it's like */
function invent(b, m0) {
  const m = {...m0, tops: [...m0.tops]}, C = [...H.COLS.filter((x, i) => ![3, 6, 9, 12, 14, 20].includes(i)), ["rainbow", "Rainbow"]], swatch = (c) => c === "rainbow" ? "conic-gradient(#ff5c7a,#ff9a3d,#ffd23f,#3ccf7e,#2fa8ee,#8a63ff,#ff5c7a)" : c, dots = (key) => `<div class="hdots">${C.map(([c, n]) => `<button type="button" class="hdot" data-${key}="${c}" aria-label="${n}" aria-pressed="${m[key] === c}" style="background:${swatch(c)}"></button>`).join("")}</div>`;
  const draw = () => { const y = b.scrollTop; b.innerHTML = `<div class="hinv"><b>${esc(m.name)}</b><div class="hbig">${pic({m})}</div><p class="hnote" id="iAsk" role="status"></p></div><h3 class="tsub">What shape is it?</h3><div class="seg">${F.SHAPES_UP.map(([id, n]) => `<button type="button" data-sh="${id}" aria-pressed="${m.shape === id}">${esc(n)}</button>`).join("")}</div>
      <h3 class="tsub">What colours?</h3>${dots("c")}${dots("c2")}<h3 class="tsub">What goes on top?</h3><div class="seg">${F.TOPS_UP.map(([id, n]) => `<button type="button" data-tp="${id}" aria-pressed="${m.tops.includes(id)}">${esc(n)}</button>`).join("")}</div><div class="hrow"><button type="button" class="btn" id="iBack">Back</button><button type="button" class="btn primary" id="iOk">Put it in the fridge</button></div>`; b.scrollTop = y;
    const on = (s, fn) => b.querySelectorAll(s).forEach((x) => x.onclick = () => { fn(x.dataset); kit().tone(660, .07); draw(); }); on("[data-sh]", (d) => m.shape = d.sh); on("[data-c]", (d) => m.c = d.c); on("[data-c2]", (d) => m.c2 = d.c2); on("[data-tp]", (d) => { m.tops = m.tops.includes(d.tp) ? m.tops.filter((x) => x !== d.tp) : [...m.tops, d.tp]; });
    $("iBack").onclick = () => panel(b); $("iOk").onclick = () => { if (!m.shape) { $("iAsk").textContent = "Pick a shape first."; return; } const l = fridge(), i = l.findIndex((x) => x.m && x.m.name === m.name); if (i >= 0) l.splice(i, 1); if (stock({m})) { note = `${m.name}: in the fridge!`; kit().fanfareSoft(); } else note = "The fridge is full! Take something out first."; typed = ""; found = []; panel(b); }; };
  draw();
}
const {R, C, E, L} = T;
H.PARTS.push({id: "fridge", n: "Fridge", art: () => `<svg viewBox="0 0 48 48" aria-hidden="true">${R(11, 4, 26, 40, "#9be3dc", 5) + L("M11 18H37", "none", "#5fb8b0", 2) + R(31, 9, 3, 6, "#fff", 1.500) + R(31, 22, 3, 12, "#fff", 1.500) + C(20, 28, 5, "#ff5c5c") + L("M20 23q1-4 4-4", "none", "#3f8f3a", 2) + R(14, 43, 5, 3, "#5b6470", 1) + R(29, 43, 5, 3, "#5b6470", 1)}</svg>`, panel});
H.HOOK.fridge = ({snd}) => { snd("chime"); note = note || "What's in the fridge?"; H.show("fridge"); };
Object.assign(H, {fridge: {dine, list: fridge, stock, serve, pic, nameOf, foods, find: (t) => foods().then(() => { const r = F.findFood(t, made()); return r.ok ? fromFind(r) : null; })}});
})();
