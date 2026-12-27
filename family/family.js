/* My house: friends, family, sisters and brothers. sleep.js adds bedtime. Loaded after houses/folk.js, and only when My house opens.
   Everyone is a made-up character who lives in the game, never a real player. Everyone always says yes, nothing is counted, and nobody is ever sad or leaves because a child was away.
   Family means living in the same house (a sister, a cousin, a gran, a pet). There is no dating and no marriage here.
   Save: S.kin = {me, fam: {character id: role}, pals: {id: 1}, twin: {id: 1}, stick: id, own: [made-up brothers and sisters], n: family name, bed: bedtime in minutes}. All optional. */
(() => {
const H = window.KQHome, K = window.KQHouses, C = window.KQChars, $ = (id) => document.getElementById(id), kit = () => H.kit, pick = H.pick, esc = (s) => kit().esc(s);
if (!document.getElementById("knCss")) { const l = document.createElement("link"); l.id = "knCss"; l.rel = "stylesheet"; l.href = "family/family.css"; document.head.append(l); }
const obj = (x) => x && typeof x === "object" && !Array.isArray(x) ? x : {};
const F = () => { const S = kit().S, f = S.kin = obj(S.kin); for (const x of ["fam", "pals", "twin"]) f[x] = obj(f[x]); if (!Array.isArray(f.own)) f.own = []; return f; };

// ------------------------------------------------------------------ who's who
// ready-made friends and made-up brothers and sisters can live in a house too, without taking a place in the character maker
const person0 = H.person; H.person = (id) => person0(id) || (H.kit && (F().own.find((x) => x.id === id) || kit().friends.find((x) => x.id === id))) || null;
const who = (id) => id && kit().charById(id) || null, nameOf = (id) => (who(id) || {}).name || "", isNear = (id) => Object.hasOwn(H.NEAR, id), player = () => (kit().P && kit().P.name) || "you";
const meId = () => { const m = F().me; return who(m) ? m : ""; };
const ROLES = [["sister", "Sister", 1], ["brother", "Brother", 1], ["cousin", "Cousin", 1], ["baby", "Baby", .7], ["mum", "Mum", 1.2], ["dad", "Dad", 1.2], ["gran", "Grandma", 1.15], ["grandpa", "Grandpa", 1.15], ["aunt", "Auntie", 1.2], ["uncle", "Uncle", 1.2], ["pet", "Pet", .75]];
const role = (r) => ROLES.find((x) => x[0] === r), roleName = (id) => (role(F().fam[id]) || [])[1] || "Family", sizeOf = (id) => (role(F().fam[id]) || [])[2] || 1;
const family = () => { const m = meId(), l = Object.keys(F().fam).filter((id) => who(id) && id !== m); return m ? [m, ...l] : l; };
const sibs = () => family().filter((id) => id !== meId() && ["sister", "brother"].includes(F().fam[id]));
const face = (id) => `<span class="hface">${kit().charSvg(who(id), "face")}</span>`;

// ------------------------------------------------------------------ getting people into the room and moving them about
const here = (id) => kit().roomList().find((t) => t.id === "c:" + id), stage = () => $("stage");
const see = () => { try { stage().scrollIntoView({block: "nearest", behavior: kit().calm ? "auto" : "smooth"}); } catch (e) {} };
function fetch1(id, x, y = 80) { const was = here(id), t = H.bring(id, x === undefined ? 10 + Math.random() * 80 : x, y); if (!t) return null; if (t.b || t.z) { delete t.b; delete t.z; } if (!was) t.s = sizeOf(id); return t; }
function comeAll(ids) { const l = ids.map((id) => fetch1(id)).filter(Boolean); kit().unselect(); kit().renderStage(); kit().save(); return l; }
function walk(t, x, y, then) {
  const k = kit(), el = k.elOf(t); t.x = x; t.y = y; if (el) { el.style.transition = k.calm ? "none" : "left .8s ease-in-out,top .8s ease-in-out"; el.style.left = x + "%"; el.style.top = y + "%"; k.fx(t, "wob"); }
  H.later(() => { const e = k.elOf(t); if (e) e.style.transition = ""; if (then && k.roomList().includes(t)) then(); }, k.calm ? 60 : 850);
}
function gather(l, cx, cy, gap, then) { const g = Math.min(gap, 78 / Math.max(1, l.length)); l.forEach((t, i) => walk(t, Math.max(7, Math.min(93, cx + (i - (l.length - 1) / 2) * g)), cy + (i % 2) * 4)); H.later(then, kit().calm ? 80 : 900); }
const pop = (t, l) => kit().pops(stage(), t.x, t.y - 12, l), say = (t, w) => kit().sayBubble(t, w), hop = (l) => l.forEach((t, i) => setTimeout(() => kit().roomList().includes(t) && kit().fx(t, i % 2 ? "wob" : "hop"), i * 90));
/* two of them side by side, the child's own character on the left */
function pair(id, then) { const m = meId(), a = m && m !== id ? fetch1(m, 20) : null, b = fetch1(id, 80); if (!b) return; kit().unselect(); kit().renderStage(); see(); if (a) { a.f = 0; walk(a, 41, 80); } walk(b, a ? 59 : 50, 80, () => { then(b, a); kit().save(); }); }
const food = (i, n) => ({i, n}), serve = (f, x, y) => { const t = H.fridge.serve(f, x, y); if (t) t.kd = 1; return t; };
/* the last meal is cleared away before the next one, so a room never fills up with plates */
const clear = () => { const l = kit().roomList(); for (let i = l.length - 1; i >= 0; i--) if (l[i].kd) l.splice(i, 1); kit().unselect(); };

// ------------------------------------------------------------------ things that stay in the room: a family photo and a blanket den
const small = (id) => { const c = who(id); return c ? `<i style="--q:${sizeOf(id)}">${kit().charSvg(c, 40)}</i>` : ""; };
H.KINDS.kphoto = {
  look: (t) => { const l = (Array.isArray(t.who) ? t.who : []).slice(0, 8).map(small).join(""); return `<span class="kphoto ${t.art ? "art" : ""}"><span class="kpin">${l || "💛"}</span>${t.n ? `<em>${esc(t.n)}</em>` : ""}</span>`; },
  name: (t) => t.n || "Family photo", settled: () => true,
  react: (t) => { kit().fx(t, "wob"); kit().SOUNDS.chime(); pop(t, ["💛", "📸", "💛"]); const l = kit().roomList().filter((o) => kit().isChar(o.id) && !o.z); if (l.length) { hop(l); say(l[0], "Cheese!"); } },
};
const DEN = (() => { const {R, L, C: O, E} = K.T; return `<svg class="kden" viewBox="0 0 200 130" aria-hidden="true">${E(100, 124, 96, 6, "rgba(30,20,60,.18)") + R(8, 34, 9, 90, "#a87b52", 3) + R(183, 34, 9, 90, "#a87b52", 3)}<path d="M4 36Q50 8 100 14T196 36L190 122H150Q146 66 100 60 54 66 50 122H10Z" fill="#7b5cff"/><path d="M50 122Q54 66 100 60 146 66 150 122Z" fill="#3a2a78"/><path d="M58 122Q62 74 100 68 138 74 142 122Z" fill="#54409e"/>${[[28, 50], [66, 32], [100, 40], [136, 30], [172, 50], [26, 92], [174, 92]].map(([x, y]) => K.T.star(x, y, 7, "#ffd23f")).join("")}<path d="M56 70Q100 88 144 70" fill="none" stroke="#fff" stroke-width="2"/>${[[66, 74], [83, 78], [100, 79.500], [117, 78], [134, 74]].map(([x, y], i) => O(x, y + 3, 4, ["#ffd23f", "#ff7ab8", "#8fd6f7", "#9ff0b8", "#ffb03a"][i])).join("")}${E(100, 118, 40, 9, "#ff9ac4") + E(78, 113, 14, 8, "#fff") + E(122, 113, 14, 8, "#fff1b8")}</svg>`; })();
H.KINDS.kden = {look: () => DEN, name: () => "Blanket den", settled: () => true, react: (t) => { kit().fx(t, "wob"); kit().SOUNDS.boing(); kit().pops(stage(), t.x, t.y - 6, ["🔦", "✨"]); say(t, pick(["Hee hee!", "What's the password?", "Shh! Secret den!"])); }};
function den(b, a) {
  const l = kit().roomList(); let d = l.find((t) => t.id === "kden");
  if (!d) { if (!kit().addToRoom("kden", 50, 66)) return; d = l.pop(); d.s = 1; l.unshift(d); kit().unselect(); kit().renderStage(); }
  kit().SOUNDS.cheer(); pop(d, ["✨", "🔦", "✨"]); [a, b].filter(Boolean).forEach((t, i, all) => walk(t, d.x + (all.length > 1 ? i ? 7 : -7 : 0), Math.min(92, d.y + 8))); H.later(() => say(b, "Our secret den!"), 950);
}
function photo(ids, art) {
  const k = kit(), f = F(), old = k.roomList().filter((t) => t.id === "kphoto"); if (old.length > 3) k.roomList().splice(k.roomList().indexOf(old[0]), 1); if (!k.addToRoom("kphoto", 30 + Math.random() * 40, art ? 40 : 24)) return; const t = k.roomList().slice(-1)[0]; t.who = ids.slice(0, 8); if (art) t.art = 1; else t.n = f.n || `${player()}'s family`; k.unselect(); k.renderStage(); k.fx(t, "shine", 1000); k.fanfareSoft(); pop(t, ["✨", art ? "🎨" : "📸", "✨"]); k.save();
}

// ------------------------------------------------------------------ things to do together
const JOKES = [["What do you call a sleepy dinosaur?", "A dino-snore!"], ["Why was the broom late?", "It over-swept!"], ["What does a cloud wear under its coat?", "Thunderwear!"], ["Why did the cookie see the doctor?", "It felt crumbly!"]];
const song = (l, gap = .28) => l.forEach((f, i) => f && kit().tone(f, .3, i * gap, "sine", .07));
const SPECIAL = {   // what each neighbour loves doing most
  "nb-pip": ["🎨", "Paint a picture", (b) => { say(b, "I'll paint us!"); pop(b, ["🎨", "🖌️"]); H.later(() => photo([meId(), "nb-pip"].filter(Boolean), 1), 1000); }],
  "nb-amara": ["💦", "Cannonball", (b, a) => { say(b, "3, 2, 1, cannonball!"); hop([b, a].filter(Boolean)); H.later(() => { kit().SOUNDS.splash(); for (const t of [b, a]) if (t) pop(t, ["💦", "💦", "💦"]); }, 700); }],
  "nb-otto": ["💡", "Light the big lamp", (b) => { say(b, "Beep! Big light, on!"); kit().SOUNDS.bell(); [15, 40, 65, 88].forEach((x, i) => setTimeout(() => stage() && kit().pops(stage(), x, 24, ["✨", "💡", "✨"]), i * 300)); }],
  "nb-shelly": ["🐳", "Sing to the whales", (b, a) => { say(b, "La la laaa!"); song([523, 587, 659, 784, 659, 880, 784]); pop(b, ["🎵", "🎶"]); if (a) pop(a, ["🎵"]); H.later(() => { kit().SOUNDS.roar(); kit().pops(stage(), 50, 30, ["🐳", "💦"]); }, 2100); }],
  "nb-gus": ["🍯", "Bake with honey", (b) => { clear(); say(b, "Stir in lots of honey!"); pop(b, ["🍯", "🥣"]); H.later(() => { const s = serve(food("pancakes", "Honey pancakes"), 50, 90); kit().renderStage(); if (s) { kit().fx(s, "hop"); kit().SOUNDS.bell(); say(b, "Honey pancakes! Dig in!"); } }, 1200); }],
  "nb-lumi": ["⭐", "Count the stars", (b) => ["One...", "Two...", "Three...", "Purr... so sleepy."].forEach((w, i) => H.later(() => { say(b, w); if (i < 3) { kit().tone(600 + i * 120, .3, 0, "sine", .07); kit().pops(stage(), 25 + i * 25, 26, ["⭐"]); } }, i * 900))],
  "nb-ravi": ["😂", "Tell a joke", (b, a) => { const [q, w] = pick(JOKES); say(b, q); H.later(() => { say(b, w); kit().SOUNDS.boing(); hop([b, a].filter(Boolean)); pop(b, ["😂", "🤣"]); }, 2300); }],
  "nb-fizz": ["🎸", "Play loud music", (b) => { say(b, "One, two, rock!"); kit().SOUNDS.tune(); pop(b, ["🎸", "🎵", "🥁"]); H.later(() => { kit().SOUNDS.tune(); kit().dance(); }, 800); }],
};
const SECRETS = ["I hid a cookie behind the clock!", "The moon winked at me!", "There's a mouse under the rug!", "I can talk to snails!", "My socks don't match!", "You're my favourite!"];
const ACTS = {
  five: ["🙌", "High five", (b, a) => { kit().SOUNDS.boing(); const l = [a, b].filter(Boolean); l.forEach((t) => H.wave(t)); kit().pops(stage(), 50, 62, ["✨", "🙌", "✨"]); H.later(() => say(b, "High five!"), 200); }],
  hug: ["🤗", "Hug", (b, a) => { if (a) { walk(a, 46, 80); walk(b, 54, 80); } H.later(() => { kit().SOUNDS.chime(); kit().pops(stage(), 50, 58, ["💛", "💗", "💛"]); say(b, "Squeeze!"); }, 700); }],
  snack: ["🍪", "Share a snack", (b, a) => { clear(); const f = pick([food("cookie", "Cookie"), food("cupcake", "Cupcake"), food("fruit-salad", "Fruit salad")]), l = [a && serve(f, 41, 92), serve(f, 59, 92)].filter(Boolean); kit().renderStage(); l.forEach((s) => kit().fx(s, "hop")); say(b, "One for you, one for me!"); }],
  dance: ["💃", "Dance", (b) => { kit().SOUNDS.tune(); pop(b, ["🎵", "🎶"]); kit().dance(); H.later(() => kit().dance(), 800); }],
  pillow: ["🪶", "Pillow fight", (b, a) => { [0, 1, 2, 3].forEach((i) => H.later(() => { const t = i % 2 && a ? a : b; kit().fx(t, "spin"); kit().SOUNDS.boing(); kit().pops(stage(), 50, 66, ["🪶", "🪶", "🪶"]); }, i * 550)); H.later(() => { say(b, "Ha ha! I'm all feathers!"); hop([a, b].filter(Boolean)); }, 2400); }],
  secret: ["🤫", "Tell a secret", (b, a) => { if (a) walk(b, 53, 80); say(b, "Psst..."); H.later(() => { say(b, pick(SECRETS)); kit().SOUNDS.chime(); pop(b, ["🤫"]); }, 1300); }],
  den: ["⛺", "Build a den", den],
};
const tile = (data, e, n, on) => `<button type="button" class="kact" ${data} ${on === undefined ? "" : `aria-pressed="${on}"`}><i aria-hidden="true">${e}</i><b>${n}</b></button>`;
const acts = (l) => `<div class="kacts">${l.map((a) => tile(`data-act="${a}"`, ACTS[a][0], ACTS[a][1])).join("")}</div>`;

// the whole family at once
const all = (then) => { const l = comeAll(family()); see(); if (l.length) then(l); };
const FAM = {
  home: ["🏠", "Everyone here", () => all((l) => gather(l, 50, 80, 15, () => { hop(l); kit().SOUNDS.cheer(); say(l[0], "We're all here!"); }))],
  hug: ["🤗", "Family hug", () => all((l) => gather(l, 50, 80, 8, () => { kit().SOUNDS.chime(); kit().pops(stage(), 50, 56, ["💛", "💗", "💛", "💗", "💛"]); say(l[l.length - 1], "Family hug!"); }))],
  dinner: ["🍝", "Dinner time", () => all((l) => gather(l, 50, 74, 15, () => { clear(); const menu = [food("spaghetti", "Spaghetti"), food("pizza", "Pizza"), food("butter-chicken", "Butter chicken"), food("fried-rice", "Fried rice"), food("dosa", "Dosa"), food("tacos", "Tacos"), food("fruit-salad", "Fruit salad"), food("rainbow-cake", "Rainbow cake")].sort(() => Math.random() - .5).slice(0, 4); const s = menu.map((f, i) => serve(f, 20 + i * 20, 92)).filter(Boolean); kit().renderStage(); s.forEach((t) => kit().fx(t, "hop")); kit().SOUNDS.bell(); say(l[0], "Dinner time! Yum!"); }))],
  dance: ["💃", "Family dance", () => all((l) => { kit().SOUNDS.tune(); [0, 800, 1600].forEach((m) => H.later(() => { kit().dance(); if (m === 800) kit().SOUNDS.tune(); }, m)); pop(l[0], ["🎵", "🎶", "🎵"]); })],
  photo: ["📸", "Family photo", () => all((l) => gather(l, 50, 80, 12, () => { say(l[0], "Say cheese!"); hop(l); H.later(() => photo(family()), 900); }))],
};

// ------------------------------------------------------------------ saying yes
const YES = ["Yes! I'd love to!", "Yes please!", "Hooray! Yes!", "Yes! This is the best day!"];
function befriend(id) { const f = F(), was = f.pals[id]; f.pals[id] = 1; kit().save(); const t = fetch1(id, 60); kit().renderStage(); see(); if (!t) return; if (was) { kit().SOUNDS.chime(); H.wave(t, pick([`Hi, ${player()}! My friend!`, "Friends are the best!"])); pop(t, ["💛"]); return; } kit().fanfare(); kit().confetti(); H.wave(t, "Yes! Let's be friends!"); pop(t, ["💛", "🤝", "💛"]); kit().speak(`${nameOf(id)} is your friend!`); }
function join(id, r) {
  const f = F(), had = Object.hasOwn(f.fam, id); if (!had || r) f.fam[id] = r || "family"; f.pals[id] = 1; kit().save(); const t = fetch1(id, 60); if (t) t.s = sizeOf(id); kit().renderStage(); see(); if (!t) return;
  if (!had) { kit().fanfare(); kit().confetti(); H.wave(t, pick(YES)); pop(t, ["💛", "🏠", "💛"]); kit().speak(`${nameOf(id)} is in your family!`); } else { kit().SOUNDS.chime(); kit().fx(t, "hop"); say(t, role(f.fam[id]) ? `I'm the ${roleName(id).toLowerCase()}!` : "I'm in the family!"); }
}

// ------------------------------------------------------------------ brothers and sisters who look like you
const NAMES = ["Mila", "Zara", "Tilly", "Asha", "Nina", "Ruby", "Leela", "Wren", "Max", "Arlo", "Dev", "Theo", "Finn", "Jai", "Hugo", "Remy", "Bean", "Dot", "Kit", "Robin"], CLOTHES = ["tee", "dress", "overalls", "hoodie", "jumper", "shirt", "tutu", "kurta", "sunny", "raincoat", "hero"], COLS = ["#e0457b", "#ff7ab8", "#ff8a1f", "#ffc531", "#8fd14f", "#2bb673", "#2fc4b2", "#1fa6e0", "#7b5cff", "#b28dff"];
const hairFor = (r) => r === "sister" ? C.GIRL_HAIR : r === "brother" ? C.BOY_HAIR : [...C.GIRL_HAIR, ...C.BOY_HAIR];
function fresh(r, was) {
  const m = who(meId()) || {t: "kid", c: "#c68642", hc: "#2b1d14", h: "bob"}, free = NAMES.filter((n) => !family().some((id) => nameOf(id) === n)), hairy = !m.t || m.t === "kid" || (m.h && m.h !== "none"), skirt = r === "brother" ? ["dress", "tutu", "sunny"] : [];
  return {id: was ? was.id : "kn-" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), name: was ? was.name : pick(free.length ? free : NAMES), t: m.t || "kid", c: was ? was.c : m.c, ec: was ? was.ec : m.ec || "#5b3a24", hc: was ? was.hc : m.hc, e: pick(["round", "sparkle", "happy"]), m: pick(["smile", "grin", "gap", "laugh"]), h: hairy ? pick(hairFor(r)) : "none", o: pick(CLOTHES.filter((x) => !skirt.includes(x))), oc: pick(COLS), a: "none"};
}
const recolour = (c) => ({...c, c: pick(["#fbe0c8", "#f6cfa8", "#f1c39b", "#d99a6c", "#c68642", "#a86b45", "#8d5a3a", "#6e4429"]), hc: pick(["#2b1d14", "#4a2f1d", "#6b3e1f", "#9a5b2c", "#c98b3c", "#f3d36b", "#e84a2f", "#ff7ab8", "#7b5cff"]), ec: pick(["#6b4226", "#3a2418", "#3f8f5a", "#3b82c4"])});

// ------------------------------------------------------------------ the family panel
let view = "fam", cur = "", want = "", made = null, box = null; const back = (to, n) => `<button type="button" class="btn kback" data-to="${to}">‹ ${n}</button>`;
const redraw = () => { if (box && box.isConnected) { const y = box.scrollTop; panel(box); box.scrollTop = y; } }, go = (v, id) => { view = v; if (id !== undefined) cur = id; redraw(); };
const people = (ids, key = "one", tag = () => "") => `<div class="hpks">${ids.map((id) => `<button type="button" class="hpk" data-${key}="${esc(id)}">${face(id)}<small>${esc(nameOf(id))}</small>${tag(id)}</button>`).join("")}</div>`;
const tagOf = (id) => `<em class="ktag">${id === meId() ? "You" : esc(roleName(id))}</em>`;
function others() {   // everyone who could join
  const f = F(), k = kit(), no = (id) => Object.hasOwn(f.fam, id) || id === meId(), mine = k.chars();
  return [["My characters", mine.map((c) => c.id)], ["Neighbours", Object.keys(H.NEAR)], ["More friends", [...f.own.map((c) => c.id), ...k.friends.filter((x) => !mine.some((c) => c.from === x.id)).map((x) => x.id)]]].map(([n, l]) => [n, l.filter((id) => !no(id))]).filter(([, l]) => l.length);
}
/* one person: be friends, join the family, choose who they are, and things to do together */
function sheet(id) {
  const f = F(), c = who(id), fam = Object.hasOwn(f.fam, id), me = id === meId(), pal = f.pals[id], sp = SPECIAL[id], n = isNear(id) ? H.NEAR[id] : null;
  return `<div class="kone"><span class="kbig">${H.figure(c, 90)}</span><div><b>${esc(c.name)}</b><small>${me ? "This is you" : fam ? `Your ${role(f.fam[id]) ? roleName(id).toLowerCase() : "family"}` : n ? `${esc(c.name)} ${esc(n.does)}` : esc(c.bio || "A friend")}</small>
    ${me ? "" : `<div class="kyes"><button type="button" class="kbtn pal" data-pal="${esc(id)}" aria-pressed="${!!pal}"><i aria-hidden="true">💛</i>${pal ? "Friends!" : "Be friends"}</button><button type="button" class="kbtn fam" data-join="${esc(id)}" aria-pressed="${fam}"><i aria-hidden="true">🏠</i>${fam ? "In my family!" : "Join my family"}</button></div>`}</div></div>
    ${fam || me ? `<h3 class="tsub">${me ? "Who are you in the family?" : `Who is ${esc(c.name)}?`}</h3><div class="seg" role="group" aria-label="Who they are">${ROLES.filter(([r]) => r !== "pet" || c.t && c.t !== "kid").map(([r, w]) => `<button type="button" data-role="${r}" aria-pressed="${f.fam[id] === r}">${w}</button>`).join("")}</div>` : ""}
    ${me ? "" : `<h3 class="tsub">Do something together</h3><div class="kacts">${sp ? tile(`data-act="special"`, sp[0], sp[1]) : ""}${["five", "hug", "snack", "dance"].map((a) => tile(`data-act="${a}"`, ACTS[a][0], ACTS[a][1])).join("")}</div>`}`;
}
function wireSheet(b, id) {
  const on = (s, fn) => b.querySelectorAll(s).forEach((x) => x.onclick = () => fn(x.dataset));
  on("[data-pal]", () => { befriend(id); redraw(); }); on("[data-join]", () => { join(id); redraw(); });
  on("[data-role]", (d) => { F().fam[id] = d.role; join(id, d.role); redraw(); });
  on("[data-act]", (d) => { const a = d.act === "special" ? SPECIAL[id] : ACTS[d.act]; kit().tone(620, .06); pair(id, a[2]); });
}
function panel(b) {
  box = b; const f = F(), k = kit(), fam = family(), me = meId(); b.classList.add("kpanel"); const on = (s, fn) => b.querySelectorAll(s).forEach((x) => x.onclick = () => fn(x.dataset));
  if (["one", "new"].includes(view) && view === "one" && !who(cur)) view = "fam"; if (!me && view !== "me") view = "me"; if (view === "new" && !made) view = "add";
  if (view === "me") {
    const l = [...k.chars().map((c) => c.id), ...(k.chars().length ? [] : k.friends.map((x) => x.id))];
    b.innerHTML = `${me ? back("fam", "Our family") : ""}<h3 class="tsub">Which one is you?</h3><p class="muted kp">${k.chars().length ? "Tap the character you want to be." : "Tap a friend to be, or make your own."}</p>${people(l, "me")}<p class="hclear"><button type="button" class="btn" id="kMk">Make a new character</button></p>`;
    on("[data-me]", (d) => { f.me = d.me; if (!Object.hasOwn(f.fam, d.me)) f.fam[d.me] = "family"; k.save(); view = "fam"; const t = fetch1(d.me, 50); k.renderStage(); k.fanfareSoft(); if (t) H.wave(t, "That's me!"); redraw(); });
  } else if (view === "add") {
    b.innerHTML = `${back(want ? "sib" : "fam", want ? "Sisters and brothers" : "Our family")}<h3 class="tsub">${want ? `Who's your ${want}?` : "Who's joining your family?"}</h3><button type="button" class="kbtn fam wide" id="kNew"><i aria-hidden="true">✨</i>Someone new${want ? ", who looks like me" : ""}</button>
      ${others().map(([n, l]) => `<h3 class="tsub">${n}</h3>${people(l, "add")}`).join("")}`;
    $("kNew").onclick = () => { made = fresh(want); k.tone(660, .1); go("new"); }; on("[data-add]", (d) => { const w = want; want = ""; join(d.add, w || undefined); if (w) go("sib", d.add); else go("one", d.add); });
  } else if (view === "new") {
    b.innerHTML = `${back("add", "Pick someone")}<div class="knew"><span class="kbig">${k.charSvg(made, 120)}</span><form class="htype" id="kNm"><label for="kName">What's their name?</label><div><input id="kName" maxlength="14" autocomplete="off" spellcheck="false" value="${esc(made.name)}"></div></form>
      <div class="kacts">${tile(`id="kLook"`, "🎲", "New look")}${tile(`id="kCol"`, "🌈", "New colours")}</div><button type="button" class="kbtn fam wide" id="kOk"><i aria-hidden="true">💛</i>That's my ${want || "new family"}!</button></div>`;
    const keep = () => { const v = $("kName").value.trim(); if (v) made.name = v; }; $("kNm").onsubmit = (e) => { e.preventDefault(); keep(); $("kName").blur(); };
    $("kLook").onclick = () => { keep(); made = fresh(want, made); k.SOUNDS.boing(); redraw(); }; $("kCol").onclick = () => { keep(); made = recolour(made); k.SOUNDS.chime(); redraw(); };
    $("kOk").onclick = () => { keep(); f.own = f.own.filter((c) => c.id !== made.id); while (f.own.length >= 24) { const i = f.own.findIndex((c) => !Object.hasOwn(f.fam, c.id)); if (i < 0) break; f.own.splice(i, 1); } f.own.push(made); const id = made.id, w = want; made = null; want = ""; join(id, w || undefined); if (w) go("sib", id); else go("one", id); };
  } else if (view === "one") {
    const c = who(cur), famly = Object.hasOwn(f.fam, cur);
    b.innerHTML = `${back("fam", "Our family")}${sheet(cur)}<div class="hrow kmore">${cur === me ? `<button type="button" class="btn" data-to="me">Be someone else</button>` : `<button type="button" class="btn" id="kCome">${isNear(cur) && !famly ? "Invite over" : "Come here"}</button>${famly ? `<button type="button" class="btn" id="kOut">${isNear(cur) ? "Live next door again" : "Not in my family now"}</button>` : ""}`}</div>`;
    wireSheet(b, cur); if ($("kCome")) $("kCome").onclick = () => { const t = fetch1(cur, 12); k.renderStage(); see(); if (t) walk(t, 35 + Math.random() * 30, 80, () => { H.wave(t, "Here I am!"); k.save(); }); };
    if ($("kOut")) $("kOut").onclick = () => { delete f.fam[cur]; delete f.twin[cur]; if (f.stick === cur) delete f.stick; k.save(); const t = here(cur); if (t) { t.s = 1; k.renderStage(); H.wave(t, isNear(cur) ? "OK! I'm just next door!" : "OK! Still friends!"); } f.pals[cur] = 1; k.SOUNDS.chime(); redraw(); };
  } else if (view === "sib") {
    const l = sibs(); if (!l.includes(cur)) cur = l[0] || ""; const c = cur, n = esc(nameOf(c));
    b.innerHTML = `${tabs()}${l.length ? `<div class="hpks">${l.map((id) => `<button type="button" class="hpk" data-sib="${esc(id)}" aria-pressed="${id === c}">${face(id)}<small>${esc(nameOf(id))}</small>${tagOf(id)}</button>`).join("")}</div>` : `<p class="hintro">Would you like a sister or a brother?</p>`}
      <div class="kacts two">${tile(`data-want="sister"`, "👧", l.length ? "Another sister" : "A sister")}${tile(`data-want="brother"`, "👦", l.length ? "Another brother" : "A brother")}</div>
      ${c ? `<h3 class="tsub">You and ${n}</h3><div class="kacts">${tile(`id="kTwin"`, "👯", "Match clothes", !!f.twin[c])}${tile(`id="kStick"`, "🧲", "Stick together", f.stick === c)}${["pillow", "secret", "den", "hug", "snack"].map((a) => tile(`data-act="${a}"`, ACTS[a][0], ACTS[a][1])).join("")}${tile(`id="kSleep"`, "🌙", "Bedtime")}</div>` : ""}`;
    on("[data-sib]", (d) => { cur = d.sib; k.tone(620, .06); redraw(); }); on("[data-want]", (d) => { want = d.want; k.tone(660, .08); go("add"); }); on("[data-act]", (d) => { k.tone(620, .06); pair(c, ACTS[d.act][2]); });
    if (c) { $("kTwin").onclick = () => { if (f.twin[c]) delete f.twin[c]; else f.twin[c] = 1; pair(c, (t) => { k.renderStage(); k.SOUNDS.chime(); pop(t, ["✨", "👯", "✨"]); say(t, f.twin[c] ? "We match!" : "My own clothes!"); }); redraw(); };
      $("kStick").onclick = () => { if (f.stick === c) delete f.stick; else f.stick = c; pair(c, (t) => { k.SOUNDS.boing(); say(t, f.stick === c ? "I'll come wherever you go!" : "I'll look around!"); }); redraw(); }; $("kSleep").onclick = () => { if (H.KIN.sleepers) H.KIN.sleepers([me, c]); H.show("sleep"); }; }
  } else {
    const l = fam.filter((id) => id !== me), pals = Object.keys(f.pals).filter((id) => who(id) && !Object.hasOwn(f.fam, id));
    b.innerHTML = `${tabs()}<div class="hpks">${fam.map((id) => `<button type="button" class="hpk" data-one="${esc(id)}">${face(id)}<small>${esc(nameOf(id))}</small>${tagOf(id)}</button>`).join("")}<button type="button" class="hpk kadd" id="kAdd"><span class="hface">＋</span><small>Add someone</small></button></div>
      ${l.length ? `<h3 class="tsub">Do it all together</h3><div class="kacts">${Object.entries(FAM).map(([a, [e, n]]) => tile(`data-fam="${a}"`, e, n)).join("")}</div><form class="htype" id="kFn"><label for="kFam">Our family's name</label><div><input id="kFam" maxlength="22" autocomplete="off" spellcheck="false" placeholder="The Rainbow family" value="${esc(f.n || "")}"><button class="btn primary">OK</button></div></form>` : `<p class="muted kp">Tap <b>Add someone</b>. Everyone says yes!</p>`}
      ${pals.length ? `<h3 class="tsub">My friends</h3>${people(pals, "one")}` : ""}`;
    $("kAdd").onclick = () => { want = ""; k.tone(660, .08); go("add"); }; on("[data-one]", (d) => { k.tone(620, .06); go("one", d.one); }); on("[data-fam]", (d) => { k.tone(620, .06); FAM[d.fam][2](); });
    if ($("kFn")) $("kFn").onsubmit = (e) => { e.preventDefault(); const v = $("kFam").value.trim(); $("kFam").blur(); if (v) f.n = v; else delete f.n; k.save(); for (const h of k.S.houses) for (const r in h.rooms) for (const t of h.rooms[r]) if (t.id === "kphoto" && !t.art && v) t.n = v; k.renderStage(); k.fanfareSoft(); };
  }
  on("[data-tab]", (d) => { k.tone(620, .06); cur = ""; go(d.tab); }); on("[data-to]", (d) => { k.tone(420, .06); if (d.to === "fam") want = ""; go(d.to); });
}
const tabs = () => `<div class="seg ktabs" role="group" aria-label="Family"><button type="button" data-tab="fam" aria-pressed="${view === "fam"}">Our family</button><button type="button" data-tab="sib" aria-pressed="${view === "sib"}">Sisters and brothers</button></div>`;
/* at a neighbour's house: the same card, about them */
function visitPanel(b) {
  box = null; b.classList.add("kpanel"); const id = H.guest.who, fam = Object.hasOwn(F().fam, id), again = () => { const y = b.scrollTop; visitPanel(b); b.scrollTop = y; };
  b.innerHTML = `${sheet(id)}${family().filter((x) => x !== id).length ? `<h3 class="tsub">Visit together</h3><div class="kacts">${tile(`id="kBring"`, "👨‍👩‍👧‍👦", "Bring my family")}</div>` : ""}${fam ? `<p class="hclear"><button type="button" class="kbtn fam wide" id="kLive"><i aria-hidden="true">🧳</i>Come home with me</button></p><p class="muted kp">This house is your family's house too now.</p>` : ""}`;
  wireSheet(b, id); b.querySelectorAll("[data-pal],[data-join],[data-role]").forEach((x) => { const f0 = x.onclick; x.onclick = () => { f0(); again(); }; });
  if ($("kBring")) $("kBring").onclick = () => { const l = comeAll(family().filter((x) => x !== id)); see(); const t = here(id); gather(l, 42, 82, 12, () => { hop(l); kit().SOUNDS.cheer(); if (t) H.wave(t, "Hello, everyone!"); }); };
  if ($("kLive")) $("kLive").onclick = () => H.PARTS.find((p) => p.id === "ask").open();
}

// ------------------------------------------------------------------ how they look: matching clothes (sleep.js adds pyjamas)
H.KIN = {F, who, nameOf, meId, family, sibs, face, fetch1, comeAll, walk, gather, here, see, say, pop, hop, serve, food, tile, player, sizeOf, sheet, join, befriend, pals: () => Object.keys(F().pals).filter((id) => who(id)), WEAR: []};
const look0 = H.look;
H.look = (t, c) => {
  let d = c; const id = c.id, f = F(), m = f.twin[id] && id !== f.me && who(f.me); if (m) d = {...d, o: m.o, oc: m.oc, mk: m.mk}; for (const w of H.KIN.WEAR) d = w(t, d) || d;
  if (H.KIN.asleep) { const s = H.KIN.asleep(t, d); if (s) return s; } const s = look0(t, d); if (s || d === c) return s;
  return H.figure({...d, e: t.z ? "sleepy" : d.e, a: t.w ? "crown" : d.a}, 40) + (t.z ? `<b class="zzz">💤</b>` : "");
};
/* stuck together: when one is carried somewhere, the other comes along */
H.SETTLED.push((t) => { const f = F(), m = meId(), s = f.stick; if (!m || !s || !["c:" + m, "c:" + s].includes(t.id)) return false; const o = here(t.id === "c:" + m ? s : m); if (o && !o.z && !t.z) walk(o, t.x > 50 ? t.x - 15 : t.x + 15, t.y, () => { kit().fx(o, "hop"); kit().save(); }); return false; });

// ------------------------------------------------------------------ the street: a button on every neighbour
const street = H.PARTS.find((p) => p.id === "street"), open0 = street.open;
street.open = () => {
  open0(); const f = F();
  document.querySelectorAll(".hnb").forEach((card) => {
    const id = card.querySelector("[data-hi]").dataset.hi, d = document.createElement("div"), draw = () => { const pal = f.pals[id], fam = Object.hasOwn(f.fam, id); card.classList.toggle("kfam", fam); d.innerHTML = `<button type="button" class="kbtn pal" aria-pressed="${!!pal}"><i aria-hidden="true">💛</i>${pal ? "Friends!" : "Be friends"}</button><button type="button" class="kbtn fam" aria-pressed="${fam}"><i aria-hidden="true">🏠</i>${fam ? esc(roleName(id)) : "Family"}</button>`;
      d.children[0].onclick = () => { const was = f.pals[id]; f.pals[id] = 1; kit().save(); draw(); cheer(was ? "My friend!" : "Yes! Friends!", !was); if (!was) kit().speak(`${nameOf(id)} is your friend!`); };
      d.children[1].onclick = () => { const had = Object.hasOwn(f.fam, id); if (!had) { f.fam[id] = "family"; f.pals[id] = 1; kit().save(); draw(); cheer(pick(YES), true); kit().speak(`${nameOf(id)} is in your family!`); setTimeout(() => { if (d.isConnected) openOne(id); }, kit().calm ? 900 : 1700); } else openOne(id); };
    }, cheer = (words, big) => { const y = card.querySelector(".hyard"), w = y.querySelector(".hwho"); if (big) { kit().fanfare(); kit().confetti(); } else kit().SOUNDS.chime(); if (w) { w.innerHTML = H.figure(who(id), 60, {arms: "up"}); w.classList.remove("hwavy"); void w.offsetWidth; w.classList.add("hwavy"); } y.querySelectorAll(".saybub").forEach((x) => x.remove()); const s = document.createElement("span"); s.className = "saybub"; s.textContent = words; y.append(s); clearTimeout(y.t); y.t = setTimeout(() => { s.remove(); if (w && w.isConnected) w.innerHTML = H.figure(who(id), 60); }, 1900); };
    d.className = "kyes"; card.append(d); draw();
  });
};
function openOne(id) { view = "one"; cur = id; want = ""; if (!meId()) { const l = kit().chars(); if (l.length === 1) F().me = l[0].id; } H.show("kin"); H.toTop(); const t = fetch1(id, 12); kit().renderStage(); if (t) walk(t, 50, 80, () => { H.wave(t, `Hi, ${player()}!`); kit().save(); }); }

// ------------------------------------------------------------------ coming home from a visit: everyone in the family comes too
function bringHome() {
  const g = H.guest; if (!g) return; const S = kit().S, to = S.houses[S.active], l = to.rooms[to.room], fam = family();
  for (const r in g.rooms) g.rooms[r] = g.rooms[r].filter((t) => { const id = String(t.id).slice(2); if (!String(t.id).startsWith("c:") || !fam.includes(id) || !H.PEOPLE[id]) return true; delete t.b; delete t.z; if (l.length < 40 && !l.some((o) => o.id === t.id)) l.push(Object.assign(t, {x: 20 + Math.random() * 60, y: 74 + Math.random() * 12})); return false; });
}
for (const id of ["gohome", "ask"]) { const p = H.PARTS.find((x) => x.id === id), o = p.open; p.open = () => { const g = H.guest, was = g && g.who; if (H.KIN.dawn) H.KIN.dawn(g); bringHome(); o(); if (id === "gohome" && was) kit().renderStage(); }; }
H.LEAVE.unshift(() => { if (H.KIN.dawn && H.guest) H.KIN.dawn(H.guest); bringHome(); view = "fam"; cur = want = ""; made = null; });

const ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 24 24 7 43 24V43H5Z" fill="#ffd45c"/><path d="M2 25 24 5 46 25" fill="none" stroke="#e0457b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="17" cy="29" r="5" fill="#c68642"/><path d="M9 43a8 9 0 0 1 16 0Z" fill="#7b5cff"/><circle cx="31" cy="31" r="4.200" fill="#8d5a3a"/><path d="M24 43a7 8 0 0 1 14 0Z" fill="#2bb673"/><path d="M24 24q-6-4-6-7.500a3.300 3.300 0 0 1 6-1.700 3.300 3.300 0 0 1 6 1.700q0 3.500-6 7.500Z" fill="#fff"/></svg>`;
H.PARTS.push({id: "kin", n: "Family", art: () => ICON, panel}, {id: "pals", n: "Friends", at: "visit", art: () => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 43Q4 29 4 17a10.500 10.500 0 0 1 20-4.500A10.500 10.500 0 0 1 44 17Q44 29 24 43Z" fill="#ffc531"/><circle cx="17" cy="20" r="2.200" fill="#5b3a00"/><circle cx="31" cy="20" r="2.200" fill="#5b3a00"/><path d="M16 26q8 8 16 0" fill="none" stroke="#5b3a00" stroke-width="3" stroke-linecap="round"/></svg>`, panel: visitPanel});
})();
