/* My house: the neighbours, the boss and the helpers. All of them are made-up characters who live in the game, never real players.
   PEOPLE[id] is a whole character for KQChars.svg. In a room they are things with the id "c:" + id, like the child's own characters, so they swim, sleep, eat, dance and talk the same way.
   Kindness is the rule: helpers are asked, thanked and can have a rest, and nobody is ever cross or sad. */
(() => {
const H = window.KQHome, K = window.KQHouses, $ = (id) => document.getElementById(id), T = K.T, {R, C, E, L} = T, kit = () => H.kit, esc = (s) => kit().esc(s), pick = H.pick, S = () => kit().S;
const person = (t, c, o, more) => ({t, c, e: "happy", ec: "#5b3a24", m: "smile", h: "none", hc: "#2b1d14", o, a: "none", ...more});
const NEAR = {   // home: the kind of house. x: walls, roof, wallpaper pattern
  "nb-pip": {...person("bunny", "#ffd9e6", "overalls", {oc: "#7b5cff", a: "brush"}), name: "Pip", does: "paints everything", home: "burrow", x0: ["#fff1b8", "#7b5cff", {c: "#fff6e0", p: "spots", k: "rainbow", z: 1}], says: ["I painted my door today!", "Purple is my best colour!", "Want to paint with me?"]},
  "nb-amara": {...person("kid", "#6e4429", "sunny", {oc: "#ffc531", h: "puffs", e: "sparkle", m: "grin", a: "sunhat"}), name: "Amara", does: "swims like a dolphin", home: "villa", x0: ["#ffe0c2", "#e0457b", {c: "#ffffff", p: "waves", k: "#17c1b4", z: 1}], says: ["Come and swim in my pool!", "I love cannonballs!", "Splash time!"]},
  "nb-otto": {...person("robot", "#b9e4ff", "raincoat", {oc: "#ffd23f"}), name: "Otto", does: "looks after the lighthouse", home: "light", x0: ["#ffffff", "#1fa6e0", {c: "#e4f4ff", p: "stripes", k: "#ffffff", z: 1}], says: ["Beep! All the boats are home.", "I polish the big lamp!", "Boop! Nice to see you."]},
  "nb-shelly": {...person("kid", "#d99a6c", "rash", {oc: "#b28dff", h: "longcurly", hc: "#7b5cff", l: "tail", tc: "#17c1b4", tp: "scales", ts: 1, a: "flower"}), name: "Shelly", does: "sings to the whales", home: "glass", x0: ["#d6f5e3", "#ff7ab8", {c: "#d6f5e3", p: "scales", k: "#ffffff", z: 1}], says: ["A whale waved at me!", "La la la!", "Mind the crab!"]},
  "nb-gus": {...person("bear", "#a86b45", "shirt", {oc: "#e84a2f", a: "cap"}), name: "Gus", does: "bakes with honey", home: "farm", x0: ["#ffe08a", "#2bb673", {c: "#fff1b8", p: "picnic", k: "#e8392f", z: 1}], says: ["Do you like honey cake?", "The chicks say hello!", "Big bear hug!"]},
  "nb-lumi": {...person("cat", "#d3d5de", "pyjamas", {oc: "#7b5cff", e: "sleepy", m: "cat"}), name: "Lumi", does: "naps on clouds", home: "cloud", x0: ["#ffffff", "#b28dff", {c: "#dfe3ff", p: "moons", k: "#ffd23f", z: 1}], says: ["I just had a lovely nap.", "Purr... clouds are so soft.", "Shall we count stars?"]},
  "nb-ravi": {...person("kid", "#c68642", "kurta", {oc: "#ff8a1f", h: "sidepart", a: "book", m: "grin"}), name: "Ravi", does: "tells funny jokes", home: "city", x0: ["#dfe3ff", "#2f49c8", {c: "#fff1b8", p: "checks", k: "#ff9a3d", z: 1}], says: ["Knock knock! It's me!", "A sleepy dinosaur is a dino-snore!", "Ha ha ha!"]},
  "nb-fizz": {...person("dragon", "#8fdcc0", "hoodie", {oc: "#ff7ab8", m: "tongue", a: "guitar"}), name: "Fizz", does: "plays loud music", home: "caravan", x0: ["#ffffff", "#ff7ab8", {c: "#2b2b3c", p: "stars", k: "#ffd23f", z: 1}], says: ["Rock and roll!", "Rawr! That means hello.", "Let's dance!"]},
};
const lapel = `<path d="M43.500 64Q50 71 56.500 64L53 84H47Z" fill="#fff"/><path d="M50 69l-7-4v8Zm0 0 7-4v8Z" fill="#e0457b" stroke="#b02d5d" stroke-width=".6" stroke-linejoin="round"/><circle cx="50" cy="69" r="1.700" fill="#ff7ab8"/><circle cx="50" cy="77" r="1" fill="#2b3256"/><circle cx="50" cy="81.500" r="1" fill="#2b3256"/>`;
const scarf = (c) => `<path d="M42 64Q50 71 58 64L57 68Q50 74 43 68Z" fill="${c}"/><path d="M50 71l-4 7h8Z" fill="${c}"/>`, sprig = `<path d="M40 74q-3-5 0-8 4 3 0 8Z" fill="#8fd14f"/><circle cx="40.500" cy="75.500" r="2" fill="#ff7ab8"/>`;
const ROLES = [["butler", "Butler", "Opens the door and brings treats"], ["cook", "Cook", "Makes yummy food"], ["gardener", "Gardener", "Makes everything grow"]];
const HELP = {
  "help-percy": {...person("kid", "#8d5a3a", "tee", {oc: "#2b3256", h: "sidepart", x: lapel}), name: "Percy", role: "butler"}, "help-dot": {...person("robot", "#ffe08a", "tee", {oc: "#2b3256", x: lapel}), name: "Dot", role: "butler"}, "help-mabel": {...person("koala", "#d3d5de", "tee", {oc: "#2b3256", e: "round", x: lapel}), name: "Mabel", role: "butler"},
  "help-pepper": {...person("kid", "#f1c39b", "tee", {oc: "#ffffff", h: "bob", hc: "#e84a2f", a: "chef", m: "grin", x: scarf("#e8392f")}), name: "Pepper", role: "cook"}, "help-dumpling": {...person("panda", "#ffffff", "tee", {oc: "#ffd3e2", a: "chef", x: scarf("#1fa6e0")}), name: "Dumpling", role: "cook"}, "help-basil": {...person("fox", "#ff9f6e", "tee", {oc: "#ffffff", a: "chef", x: scarf("#2bb673")}), name: "Basil", role: "cook"},
  "help-fern": {...person("kid", "#6e4429", "overalls", {oc: "#2bb673", h: "plaits", a: "sunhat", x: sprig}), name: "Fern", role: "gardener"}, "help-sprout": {...person("alien", "#bdeeb6", "overalls", {oc: "#a8683a", a: "sunhat", x: sprig}), name: "Sprout", role: "gardener"}, "help-clover": {...person("bunny", "#ffffff", "overalls", {oc: "#2fc4b2", a: "flowercrown", x: sprig}), name: "Clover", role: "gardener"},
};
const YES = ["Of course!", "Right away!", "With pleasure!", "Coming up!"]; for (const h of Object.values(HELP)) h.says = {butler: ["Lovely day!", "Welcome home!", "Shall I fetch a treat?"], cook: ["Something smells yummy!", "Taste this!", "Stir, stir, stir!"], gardener: ["Look, a ladybird!", "The flowers say hello!", "I love muddy boots!"]}[h.role];
const PEOPLE = {}; for (const m of [NEAR, HELP]) for (const id in m) PEOPLE[id] = {...m[id], id}; H.person = (id) => PEOPLE[id] || null;

// ------------------------------------------------------------------ where someone is, and bringing them here
const at = (id) => S().houses.some((h) => Object.values(h.rooms).some((l) => l.some((t) => t.id === "c:" + id))), here = (id) => kit().roomList().find((t) => t.id === "c:" + id);
const away = (id) => { for (const h of S().houses) for (const r in h.rooms) h.rooms[r] = h.rooms[r].filter((t) => t.id !== "c:" + id); };
function bring(id, x = 12, y = 78) { const now = here(id); if (now) { delete now.z; return now; } if (!kit().addToRoom("c:" + id, x, y)) return null; const t = here(id); kit().unselect(); return t; }
/* walk to a spot in the room */
function walk(t, x, y, then) { const k = kit(), el = k.elOf(t); t.x = x; t.y = y; delete t.b; delete t.z; if (el) { el.classList.remove("abed"); el.style.transition = k.calm ? "none" : "left .8s ease-in-out,top .8s ease-in-out"; el.style.left = x + "%"; el.style.top = y + "%"; } k.fx(t, "wob"); H.later(() => { const e = k.elOf(t); if (e) e.style.transition = ""; if (k.roomList().includes(t)) then && then(); }, k.calm ? 60 : 850); }
/* arms up and a wiggle */
const waving = new Set(); const redress = (t) => { const el = kit().elOf(t), c = kit().charById(t.id.slice(2)); if (el && c) el.querySelector(".tk").innerHTML = H.look(t, c) || kit().charSvg({...c, a: t.w ? "crown" : c.a}, 40); };
function wave(t, words) { const k = kit(); if (!t || t.z) return; waving.add(t.id); redress(t); const el = k.elOf(t); if (el) el.classList.add("hwavy"); if (words) k.sayBubble(t, words); setTimeout(() => { waving.delete(t.id); if ($("stage") && k.roomList().includes(t)) { redress(t); const e = k.elOf(t); if (e) e.classList.remove("hwavy"); } }, 1500); }
const me = () => (kit().P && kit().P.name) || "you";

// ------------------------------------------------------------------ the boss: how they look, and what the helpers call them
const HATS = [["crown", "Gold crown"], ["tiara", "Tiara"], ["tophat", "Top hat"], ["glasses", "Smart glasses"], ["wizard", "Magic hat"], ["none", "No hat"]], TITLES = ["Boss", "Queen", "King", "Princess", "Prince", "Captain", "Chief"];
const boss = () => { const b = H.guest ? null : kit().houseNow().boss; return b && kit().charById(b.id) ? b : null; };
const called = () => { const b = boss(); return b ? `${b.n} ${kit().charById(b.id).name}` : ""; };
const TOPHAT = `<g transform="translate(50 6) rotate(6)"><ellipse cx="0" cy="8" rx="25" ry="5" fill="#2b2b3c"/><path d="M-15 8-17-15Q0-20 17-15L15 8Q0 12-15 8Z" fill="#3a3a52"/><path d="M-15.600 2 15.600 2 15 8Q0 12-15 8Z" fill="#ffc531"/></g>`;
H.DRESS.push((t, c) => {
  const b = boss(), top = b && t.id === "c:" + b.id, up = waving.has(t.id); if (!top && !up) return ""; const hat = top && b.a && b.a !== "keep" ? b.a : "", a = t.w ? "crown" : hat === "tophat" ? "none" : hat || c.a;
  let s = H.figure({...c, e: t.z ? "sleepy" : c.e, a}, 40, up ? {arms: "up"} : undefined); if (hat === "tophat" && !t.w) s = s.replace(/<\/svg>\s*$/, TOPHAT + "</svg>");
  return s + (t.z ? `<b class="zzz">💤</b>` : "") + (top ? `<b class="btag">${esc(b.n)}</b>` : "");
});

// ------------------------------------------------------------------ the street
const nbHouse = (p) => { const h = kit().freshHome(p.home); [h.wall, h.roof] = p.x0; h.paper = {}; for (const [r, , w] of kit().roomsOf(h)) if (w === "in") h.paper[r] = p.x0[2]; return h; };
const homes = {}, hello = (p) => pick([`Hi, ${me()}!`, `Hello, ${me()}!`, `Yoo-hoo, ${me()}!`]);
function street() {
  const k = kit(), h0 = k.houseNow(), sky = `<rect width="200" height="150" fill="#c9ecff"/><circle cx="170" cy="26" r="13" fill="#ffd23f"/><path d="M0 96Q60 78 120 92T200 86V150H0Z" fill="#9bdc7c"/><path d="M0 128H200V150H0Z" fill="#8a90a8"/><path d="M8 139h22M52 139h22M96 139h22M140 139h22M184 139h16" stroke="#fff" stroke-width="3"/>`;
  $("v-house").innerHTML = `<div class="phead"><button type="button" class="toworld" id="hBack"><span aria-hidden="true">‹</span> My house</button><h2>Next door</h2></div>
    <div class="card"><p class="hintro">These are your neighbours. <b>Tap</b> one to wave!</p><div class="hstreet">${Object.entries(NEAR).map(([id, p]) => { const h = homes[id] = homes[id] || nbHouse(p), out = at(id);
      return `<div class="hnb"><button type="button" class="hyard" data-hi="${id}" aria-label="Wave to ${esc(p.name)}"><svg class="hroad" viewBox="0 0 200 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${sky}</svg><span class="hart">${K.art(h, k.HOUSES[h.type])}</span>${out ? `<i class="hout">At your house</i>` : `<span class="hwho">${H.figure(p, 60)}</span>`}</button><b>${esc(p.name)}</b><small>${esc(p.does)}</small><div class="hrow"><button type="button" class="btn primary" data-go="${id}">Visit</button>${out ? "" : `<button type="button" class="btn" data-ask="${id}">Invite over</button>`}</div></div>`; }).join("")}</div></div>`;
  $("hBack").onclick = () => { H.draw(); H.toTop(); }; const on = (s, fn) => document.querySelectorAll(s).forEach((b) => b.onclick = () => fn(b));
  on("[data-hi]", (b) => { const p = NEAR[b.dataset.hi], w = b.querySelector(".hwho"); if (!w) { k.tone(500, .08); return; } k.SOUNDS.chime(); w.innerHTML = H.figure(p, 60, {arms: "up"}); w.classList.remove("hwavy"); void w.offsetWidth; w.classList.add("hwavy"); b.querySelectorAll(".saybub").forEach((x) => x.remove()); const s = document.createElement("span"); s.className = "saybub"; s.textContent = b.dataset.n ? pick(p.says) : hello(p); b.dataset.n = 1; b.append(s); clearTimeout(b.t); b.t = setTimeout(() => { s.remove(); if (w.isConnected) { w.innerHTML = H.figure(p, 60); w.classList.remove("hwavy"); } }, 1900); });
  on("[data-go]", (b) => visit(b.dataset.go)); on("[data-ask]", (b) => { H.draw(); H.toTop(); invite(b.dataset.ask); });
}
function visit(id) {
  const k = kit(), p = NEAR[id], h = homes[id] = homes[id] || nbHouse(p), r = k.roomsOf(h)[0][0]; away(id); for (const x in h.rooms) h.rooms[x] = h.rooms[x].filter((t) => t.id !== "c:" + id); h.rooms[r].push({id: "c:" + id, x: 60, y: 78, s: 1, f: 0}); h.room = r;
  H.guest = Object.assign(h, {n: `${p.name}'s house`, who: id}); k.unselect(); k.save(); H.show("toys"); H.toTop(); k.SOUNDS.bell(); k.speak(`Welcome to ${p.name}'s house!`); H.later(() => wave(here(id), `Come in, ${me()}!`), 350);
}
/* home again. Any of the child's own characters who came along come home too */
function home() {
  const h = H.guest; if (!h) return; const mine = Object.values(h.rooms).flat().filter((t) => kit().isChar(t.id) && !PEOPLE[t.id.slice(2)]); for (const r in h.rooms) h.rooms[r] = h.rooms[r].filter((t) => !kit().isChar(t.id)); H.guest = null; kit().unselect();
  for (const t of mine) { delete t.b; delete t.z; kit().roomList().push(Object.assign(t, {x: 20 + Math.random() * 60, y: 72 + Math.random() * 14})); } kit().save();
}
function invite(id) { const k = kit(), t = bring(id); if (!t) return; k.save(); k.renderStage(); k.SOUNDS.bell(); k.sayBubble(t, "Knock knock!"); walk(t, 34 + Math.random() * 30, 80, () => wave(t, pick(["Thank you for having me!", "I love your house!", `Hi, ${me()}!`]))); }
H.LEAVE.push(home);
const face = (id) => `<span class="hface">${kit().charSvg(PEOPLE[id], "face")}</span>`;
H.PARTS.push({id: "street", n: "Next door", art: () => `<svg viewBox="0 0 48 48" aria-hidden="true">${R(0, 34, 48, 10, "#9bdc7c", 4) + L("M3 24 13 14 23 24Z", "#7b5cff") + R(6, 23, 14, 14, "#fff1b8", 1) + R(11, 28, 5, 9, "#e0457b", 1) + L("M25 24 35 14 45 24Z", "#e8392f") + R(28, 23, 14, 14, "#c9ecff", 1) + R(33, 28, 5, 9, "#2bb673", 1) + L("M24 8v0", "none", "#fff", 1)}<text x="24" y="14" font-size="13" text-anchor="middle">👋</text></svg>`, open: street},
  {id: "gohome", n: "Go home", at: "visit", art: () => `<svg viewBox="0 0 48 48" aria-hidden="true">${L("M4 26 24 8 44 26Z", "#e0457b") + R(10, 25, 28, 18, "#ffd45c", 2) + R(20, 30, 9, 13, "#7b5cff", 1)}</svg>`, open: () => { home(); H.draw(); }},
  {id: "wave", n: "Wave", at: "visit", art: () => `<svg viewBox="0 0 48 48" aria-hidden="true"><text x="24" y="37" font-size="36" text-anchor="middle">👋</text></svg>`, open: () => { const k = kit(), id = H.guest.who; k.SOUNDS.chime(); let t = here(id); if (!t) { for (const r in H.guest.rooms) H.guest.rooms[r] = H.guest.rooms[r].filter((x) => x.id !== "c:" + id); t = bring(id, 60, 78); k.renderStage(); } if (t && t.z) delete t.z; if (t) wave(t, pick(NEAR[id].says)); k.roomList().filter((x) => x !== t && k.isChar(x.id)).forEach((x) => wave(x)); }},
  {id: "ask", n: "Invite over", at: "visit", art: () => `<svg viewBox="0 0 48 48" aria-hidden="true">${R(5, 12, 38, 26, "#fff6e0", 4) + L("M6 14 24 28 42 14", "none", "#e0457b", 3)}<path d="M24 34q-7-5-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2q0 4-7 9Z" fill="#e0457b"/></svg>`, open: () => { const id = H.guest.who; home(); H.draw(); invite(id); }});

// ------------------------------------------------------------------ the boss and the helpers, beside the room
const thanks = ["You're welcome!", "My pleasure!", "Aw, thank you!", "That made my day!"];
const TREATS = [["cupcake", "Cupcake"], ["cookie", "Cookie"], ["hot-chocolate", "Hot chocolate"], ["fruit-salad", "Fruit salad"], ["pancakes", "Pancakes"]], DINNERS = [["pizza", "Pizza"], ["spaghetti", "Spaghetti"], ["sushi", "Sushi"], ["butter-chicken", "Butter chicken"], ["tacos", "Tacos"], ["fried-rice", "Fried rice"], ["dosa", "Dosa"], ["rainbow-cake", "Rainbow cake"], ["burger", "Burger"], ["waffles", "Waffles"]];
const food = ([i, n]) => ({i, n});
const yes = (t) => { const c = called(); kit().sayBubble(t, c ? pick([`Of course, ${c}!`, `Right away, ${c}!`, `With pleasure, ${c}!`]) : pick(YES)); };
function plateUp(t, f) { const k = kit(), b = boss(), who = b && here(b.id), x = who ? Math.max(14, Math.min(86, who.x + (who.x > 55 ? -20 : 20))) : 40 + Math.random() * 20, y = Math.min(90, who ? who.y + 6 : 86); walk(t, Math.max(10, x - 14), Math.min(84, y), () => { const s = H.fridge.serve(f, x, y); if (!s) return; k.renderStage(); k.fx(s, "hop"); k.SOUNDS.bell(); k.pops($("stage"), x, y - 8, ["✨", "✨"]); k.sayBubble(t, `${H.fridge.nameOf(f)}! Enjoy!`); }); }
const JOBS = {
  butler: [["Bring a treat", (t) => { yes(t); H.later(() => plateUp(t, food(pick(TREATS))), 700); }], ["Open the door", (t) => { yes(t); walk(t, 10, 78, () => { const l = Object.keys(NEAR).filter((id) => !at(id)); kit().SOUNDS.bell(); if (!l.length) { kit().sayBubble(t, "Everyone is here already!"); return; } const id = pick(l); kit().sayBubble(t, `It's ${NEAR[id].name}!`); H.later(() => invite(id), 900); }); }], ["Play music", (t) => { yes(t); kit().SOUNDS.tune(); kit().pops($("stage"), t.x, t.y - 12, ["🎵", "🎶", "🎵"]); H.later(() => kit().dance(), 300); }]],
  cook: [["Make dinner", (t) => { yes(t); kit().pops($("stage"), t.x, t.y - 12, ["🍳", "♨️"]); H.later(() => plateUp(t, food(pick(DINNERS))), 900); }], ["Cook from my fridge", (t) => { yes(t); const l = H.fridge.list(); H.later(() => plateUp(t, l.length ? pick(l) : food(pick(DINNERS))), 800); }]],
  gardener: [["Make it all grow", (t) => garden(t)], ["Pick some flowers", (t) => { yes(t); walk(t, 25 + Math.random() * 40, 80, () => { const k = kit(); if (!k.addToRoom("flowers", Math.min(90, t.x + 14), 82)) return; k.unselect(); k.renderStage(); k.save(); k.pops($("stage"), t.x + 14, 74, ["🌷", "✨", "🌼"]); }); }]],
};
/* everything in the garden grows at once. In a house with no flower beds, up come sunflowers */
function garden(t) {
  const k = kit(), h = k.houseNow(), id = t.id.slice(2), rooms = k.roomsOf(h).filter((r) => r[2] === "out"), n = (r) => ((K.scene(h, r) || "").match(/data-f="grow"/g) || []).length, spot = rooms.find((r) => r[0] === h.room) || rooms.find((r) => n(r[0])) || rooms[0]; if (!spot) return;
  if (h.room !== spot[0]) { h.room = spot[0]; bring(id, 20, 80); H.draw(); } const w = here(id); if (!w) return; k.save(); k.renderStage(); yes(w); const c = n(spot[0]);
  walk(w, 40, 80, () => { if (c) { (h.beds = h.beds || {})[spot[0]] = Array.from({length: c}, () => 3); H.repaint(); k.pops($("stage"), 60, 70, ["🌷", "✨", "🌻", "✨", "🍓"]); k.sayBubble(w, "Look at them all!"); } else for (const x of [30, 58, 80]) if (!k.addToRoom("sunflower", x, 74)) break; k.unselect(); if (!c) k.renderStage(); k.SOUNDS.chime(); k.save(); });
}
function panel(b) {
  const k = kit(), h = k.houseNow(), chars = k.chars(), now = boss(), help = h.help = h.help && typeof h.help === "object" ? h.help : {};
  const one = (id, c, on, key) => `<button type="button" class="hpk" data-${key}="${esc(id)}" aria-pressed="${on}"><span class="hface">${k.charSvg(c, "face")}</span><small>${esc(c.name)}</small></button>`;
  b.innerHTML = `<h3 class="tsub">Who's the fancy boss?</h3>${chars.length ? `<div class="hpks">${chars.map((c) => one(c.id, c, now && now.id === c.id, "boss")).join("")}</div>` : `<p class="muted">Make a character first, then they can be the boss.</p><p class="hclear"><button type="button" class="btn" id="kMake">Make a character</button></p>`}
    ${now ? `<div class="seg" role="group" aria-label="What to call the boss">${TITLES.map((n) => `<button type="button" data-n="${n}" aria-pressed="${now.n === n}">${n}</button>`).join("")}</div><div class="seg" role="group" aria-label="Boss hat">${HATS.map(([a, n]) => `<button type="button" data-a="${a}" aria-pressed="${now.a === a}">${n}</button>`).join("")}</div>` : ""}
    <h3 class="tsub">Pick your helpers</h3>${ROLES.map(([r, n, does]) => { const id = PEOPLE[help[r]] ? help[r] : ""; return `<div class="hrole"><div class="hrl"><b>${n}</b><small>${does}</small></div><div class="hpks">${Object.keys(HELP).filter((x) => HELP[x].role === r).map((x) => one(x, HELP[x], x === id, "help")).join("")}</div>${id ? `<div class="seg">${JOBS[r].map(([j], i) => `<button type="button" data-job="${r},${i}">${j}</button>`).join("")}<button type="button" class="thx" data-thx="${r}">Say thank you</button><button type="button" data-rest="${r}">Have a rest</button></div>` : ""}</div>`; }).join("")}`;
  const on = (s, fn) => b.querySelectorAll(s).forEach((x) => x.onclick = () => fn(x.dataset)), re = () => { const y = b.scrollTop; k.save(); panel(b); b.scrollTop = y; };
  if ($("kMake")) $("kMake").onclick = () => k.go("chars");
  on("[data-boss]", (d) => { if (now && now.id === d.boss) { delete h.boss; const t = here(d.boss); if (t) redress(t); return re(); } h.boss = {id: d.boss, n: now ? now.n : "Boss", a: now ? now.a : "crown"}; const t = bring(d.boss, 50, 76); k.renderStage(); re(); if (t) { k.fanfareSoft(); k.fx(t, "shine", 1000); k.sayBubble(t, "I'm the boss!"); k.roomList().filter((o) => HELP[o.id.slice(2)] && !o.z).forEach((o) => k.fx(o, "bow")); } });
  const dressed = () => { const t = here(h.boss.id); if (t) { redress(t); k.fx(t, "hop"); } k.tone(700, .08); re(); }; on("[data-n]", (d) => { h.boss.n = d.n; dressed(); }); on("[data-a]", (d) => { h.boss.a = d.a; dressed(); });
  on("[data-help]", (d) => { const r = HELP[d.help].role, was = help[r]; if (was) for (const l in h.rooms) h.rooms[l] = h.rooms[l].filter((t) => t.id !== "c:" + was); if (was === d.help) { delete help[r]; k.unselect(); k.renderStage(); k.tone(330, .1); return re(); } help[r] = d.help; const t = bring(d.help, {butler: 14, cook: 86, gardener: 28}[r], 80); k.renderStage(); re(); if (t) { k.SOUNDS.chime(); wave(t, `Hello! I'm ${HELP[d.help].name}, your ${r}!`); } });
  const get = (r) => { const was = here(help[r]), t = bring(help[r], 12, 80); if (t && (!was || !k.elOf(t))) k.renderStage(); else if (t) k.renderStage(); return t; };
  on("[data-job]", (d) => { const [r, i] = d.job.split(","), t = get(r); if (t) { k.tone(620, .06); JOBS[r][+i][1](t); k.save(); } });
  on("[data-thx]", (d) => { const t = get(d.thx); if (!t) return; k.SOUNDS.chime(); k.pops($("stage"), t.x, t.y - 12, ["💛", "💗", "💛"]); wave(t, pick(thanks)); });
  on("[data-rest]", (d) => { const t = get(d.rest); if (!t) return; k.sayBubble(t, "Ooh, lovely. Thank you!"); H.later(() => { if (!k.roomList().includes(t)) return; t.z = 1; redress(t); const e = k.elOf(t); if (e && !e.querySelector(".zzz")) k.renderStage(); k.save(); }, 900); });
}
H.PARTS.push({id: "help", n: "Helpers", art: () => `<svg viewBox="0 0 48 48" aria-hidden="true">${E(24, 35, 20, 5, "#c5cbd8") + L("M8 33a16 17 0 0 1 32 0Z", "#ffc531") + L("M14 27q2-6 8-8", "none", "rgba(255,255,255,.8)", 3) + C(24, 13, 3.500, "#e0457b") + E(24, 34, 20, 3, "#eef1f8")}</svg>`, panel});
Object.assign(H, {PEOPLE, NEAR, HELP, visit, invite, wave, bring, goHome: home, boss});
})();
