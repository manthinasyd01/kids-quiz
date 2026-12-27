/* My house: bedtime. The child chooses when it's bedtime, who goes to bed, where and in which pyjamas. Lights off, dreams, and everyone wakes up the moment they're asked: nothing here has to be waited for.
   This is a pretend night inside the house. It has nothing to do with the grown-ups' play time setting.
   Save, all optional. House: kn {sky, dark, room, d: {character id: dream}} while it's night there. Thing: j the pyjamas, b 2 a sleeping bag (1 is a drawn bed, see houses/home.js). S.kin.bed: bedtime in minutes.
   For other parts of the house: H.KIN.NIGHT.push((on, room) => ...) is called when the lights go off and at wake-up. */
(() => {
const H = window.KQHome, N = H.KIN, K = window.KQHouses, C = window.KQChars, $ = (id) => document.getElementById(id), kit = () => H.kit, pick = H.pick, esc = (s) => kit().esc(s), {F, who, nameOf, here, tile} = N; N.NIGHT = [];
const house = () => kit().houseNow(), rooms = () => kit().roomsOf(house()), list = () => kit().roomList(), folk = () => list().filter((t) => kit().isChar(t.id) && who(t.id.slice(2)));

// ------------------------------------------------------------------ pyjamas
const PJ = {stars: ["Stars", "#2f49c8", "stars", "#ffd23f"], hearts: ["Hearts", "#ffd6e6", "hearts", "#e0457b"], stripes: ["Stripes", "#ffffff", "stripes", "#1fa6e0"], rainbow: ["Rainbow", "#ffffff", "rainbow", "#ffffff"], leopard: ["Leopard", "#ffd98a", "leopard", "#8a4f1c"], flowers: ["Flowers", "#c9f2e0", "flowers", "#ff7ab8"], scales: ["Mermaid", "#9fe8df", "scales", "#17968c"], checks: ["Checks", "#ffe3e0", "checks", "#e8392f"], spots: ["Spots", "#d9c9ff", "spots", "#7b5cff"], lines: ["Lines", "#2b3256", "lines", "#8fd14f"]};
const has = (id) => Object.hasOwn(PJ, id), design = (id) => { const [, c, pat, pc] = PJ[id], tr = pc === "#ffffff" ? "#ff8fa3" : pc; return {id: "pj-" + id, v: 1, top: "tee", sl: "long", neck: "buttons", c, pat, pc, tr, bot: "jeans", bc: c, bpat: pat, bpc: pc, sh: tr}; };
N.WEAR.push((t, c) => has(t.j) ? {...c, o: "mine", mk: design(t.j), a: ["glasses", "teddy"].includes(c.a) ? c.a : "none"} : c);

// ------------------------------------------------------------------ asleep: a sleeping bag on the floor, and what they dream about
const QUILT = ["#7b5cff", "#ff7ab8", "#1fa6e0", "#2bb673", "#ff9a3d", "#e0457b", "#17c1b4", "#ffc531"], hue = (id) => QUILT[[...id].reduce((n, x) => (n * 31 + x.charCodeAt(0)) % 997, 7) % QUILT.length];
const dreamOf = (t) => { const kn = house().kn; return kn && kn.d && kn.d[t.id.slice(2)] || ""; };
N.asleep = (t, c) => {
  if (!t.z) return ""; const dream = dreamOf(t), z = dream ? `<b class="kdream">${esc(dream)}</b>` : `<b class="zzz">💤</b>`;
  if (t.b === 2) return `<b class="kmat" style="--k:${hue(c.id || c.name || "a")}"></b>${kit().charSvg({...c, e: "sleepy", a: "none"}, 40)}<b class="quilt" style="background:${hue(c.id || c.name || "a")}"></b>${z}`;
  if (t.b) return dream ? `${kit().charSvg({...c, e: "sleepy", a: "none"}, 40)}<b class="quilt" style="background:${K.okCol(house().roof, "#7b5cff")}"></b>${z}` : "";
  return dream ? H.figure({...c, e: "sleepy", a: t.w ? "crown" : c.a}, 40) + z : "";
};
const cls0 = H.cls; H.cls = (t) => t.b ? `abed ${t.b === 2 ? "kbag" + (list().filter((o) => o.b === 2).length > 6 ? " kmany" : "") : t.s > 1 ? "kbigbed" : ""}` : cls0(t);
const DREAMS = ["🦄", "🍦", "🚀", "🐬", "🌈", "🎈", "🦕", "🏰", "🧁", "🐶", "⚽", "🍓", "🎠", "🐉", "🌊", "🎸"];

// ------------------------------------------------------------------ who, when and where
let want = {}, where = "", box = null, run = 0, words = "", told = "";
const crew = () => { const l = [], add = (id) => { if (id && who(id) && !l.includes(id)) l.push(id); }; add(N.meId()); N.family().forEach(add); folk().forEach((t) => add(t.id.slice(2))); N.pals().forEach(add); if (H.guest) add(H.guest.who); if (!l.length) { kit().chars().forEach((c) => add(c.id)); Object.keys(H.NEAR).forEach(add); } return l.slice(0, 16); };
const goes = (id) => id in want ? want[id] : N.family().includes(id) || !!here(id) || (H.guest ? id === H.guest.who : false), sleepers = () => crew().filter(goes).slice(0, 12);
N.sleepers = (ids) => { want = {}; crew().forEach((id) => { want[id] = ids.includes(id); }); };
const bedRoom = () => { const l = rooms(), now = house().room, beds = (r) => (K.meta(house(), r).beds || []).length || (house().rooms[r] || []).some((t) => t.id === "bed"); return (beds(now) ? now : (l.find((r) => beds(r[0])) || l.find((r) => /bed|pod|tower|sleep/i.test(r[0] + r[1])) || l.find((r) => r[2] === "in") || l[0])[0]); };
const place = () => rooms().some((r) => r[0] === where) ? where : bedRoom(), bedtime = () => { const b = F().bed; return Number.isFinite(b) ? ((Math.round(b / 30) * 30) % 1440 + 1440) % 1440 : 1170; };
const say = (m) => { const h = Math.floor(m / 60), n = (x) => x % 12 || 12; return m === 0 ? "midnight" : m === 720 ? "midday" : m % 60 ? `half past ${n(h)}` : `${n(h)} o'clock`; }, dark = (m) => m >= 1080 || m < 360;
const mood = (m) => m >= 360 && m < 1020 ? "A cosy daytime nap!" : m >= 1020 && m < 1140 ? "Nice and early!" : m >= 1140 && m < 1260 ? "A lovely bedtime!" : m >= 1260 ? "Ooh, a late night!" : "The middle of the night!";
function clock(m) {
  const night = dark(m), a = (m % 720) / 720 * 360, b = (m % 60) * 6, up = ((m - 360 + 1440) % 720) / 720 * Math.PI, x = 100 - Math.cos(up) * 78, y = 62 - Math.sin(up) * 40;
  return `<svg viewBox="0 0 200 128" role="img" aria-label="Bedtime is ${say(m)}"><rect width="200" height="128" rx="22" fill="${night ? "#232a6b" : "#9fd8ff"}"/>${night ? [[22, 24], [52, 12], [150, 14], [182, 34], [16, 78], [186, 84]].map(([p, q], i) => K.T.star(p, q, i % 2 ? 4 : 6, "#ffe27a")).join("") : `<g fill="#fff"><ellipse cx="34" cy="92" rx="20" ry="8"/><ellipse cx="170" cy="100" rx="18" ry="7"/></g>`}${night ? `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" d="M4-13A13 13 0 1 0 12 7 11 11 0 0 1 4-13Z" fill="#ffe27a"/>` : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="#ffc531"/>`}
    <circle cx="100" cy="76" r="44" fill="#fff" stroke="#e0457b" stroke-width="7"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `<circle cx="${(100 + Math.sin(i * Math.PI / 6) * 34).toFixed(1)}" cy="${(76 - Math.cos(i * Math.PI / 6) * 34).toFixed(1)}" r="${i % 3 ? 1.8 : 3.4}" fill="#2b3256"/>`).join("")}<path d="M100 76V56" stroke="#2b3256" stroke-width="7" stroke-linecap="round" transform="rotate(${a} 100 76)"/><path d="M100 76V48" stroke="#7b5cff" stroke-width="4.500" stroke-linecap="round" transform="rotate(${b} 100 76)"/><circle cx="100" cy="76" r="5" fill="#e0457b"/></svg>`;
}

// ------------------------------------------------------------------ the parts of bedtime. Each has its own button, in any order, and "Bedtime now" does them all
/* everyone who's picked, in the room they'll sleep in */
function everyone() { const h = house(), r = place(), l = sleepers(); if (!l.length) return null; if (h.room !== r) { h.room = r; kit().unselect(); H.draw(); } const was = l.filter((id) => !here(id)).length, ts = l.map((id) => here(id) || N.fetch1(id)).filter(Boolean); if (was) { kit().unselect(); kit().renderStage(); } return ts; }
function dress(ts, id) { for (const t of ts) { if (!has(t.j) || id) t.j = id || F().pj && has(F().pj) && F().pj || pick(Object.keys(PJ)); } kit().renderStage(); kit().SOUNDS.rustle(); ts.forEach((t) => { if (!t.z) kit().fx(t, "spin"); }); if (ts[0] && !ts[0].z) N.say(ts[0], pick(["So cosy!", "Pyjama time!", "Soft and snuggly!"])); kit().save(); }
function teeth(ts) { ts = ts.filter((t) => !t.z); ts.slice(0, 6).forEach((t) => N.pop(t, ["🪥", "🫧"])); [0, 1, 2, 3].forEach((i) => kit().tone(i % 2 ? 700 : 620, .07, i * .16, "triangle", .05)); if (ts[0]) N.say(ts[0], "Brush, brush, brush!"); H.later(() => { const t = ts[ts.length - 1]; if (t && list().includes(t) && !t.z) { N.say(t, "Sparkly teeth!"); N.pop(t, ["✨"]); } }, 1200); }
/* drawn beds first, then a bed from the toy box, then sleeping bags side by side */
function tuck(ts) {
  const l = list(), beds = (K.meta(house(), house().room).beds || []).slice(), toy = beds.length ? [] : l.filter((t) => t.id === "bed"), n = Math.max(1, ts.length - beds.length - toy.length), per = n > 6 ? 4 : n === 4 ? 2 : Math.min(3, n), rows = Math.ceil(n / per), low = beds.length || toy.length ? 74 : 68;
  const spots = []; for (let i = 0; i < n; i++) { const c = i % per, in_row = i >= (rows - 1) * per && n % per ? n % per : per; spots.push([50 + (c - (in_row - 1) / 2) * (per === 4 ? 23 : 29), rows === 1 ? 82 : low + Math.floor(i / per) * (rows === 2 ? 18 : 12)]); }
  for (const t of ts) { t.f = 0; t.z = 1; const b = beds.shift(), y = b ? null : toy.shift(); if (b) { [t.x, t.y] = b; t.b = 1; } else if (y) { t.x = y.x; t.y = Math.max(6, y.y - 5); delete t.b; } else { [t.x, t.y] = spots.shift() || [50, 84]; t.b = 2; } }
  l.sort((a, b) => (a.b === 2 ? a.y + 1000 : 0) - (b.b === 2 ? b.y + 1000 : 0)); kit().unselect(); kit().renderStage(); [392, 330, 262].forEach((f, i) => kit().tone(f, .35, i * .25, "sine", .07)); if (ts[0]) N.say(ts[0], pick(["Night night!", "So snuggly!", "Sweet dreams!"]));
  l.filter((t) => ["dog", "cat", "bunny"].includes(t.id)).forEach((t) => N.pop(t, ["💤"])); kit().save();
}
function lights(off) {
  const h = house(), r = h.room; h.dark = h.dark || {}; if (off && !h.kn) h.kn = {sky: h.sky || 0, dark: !!h.dark[r], room: r, d: {}}; h.dark[r] = off; if (off && dark(bedtime())) h.sky = 3; else if (!off && h.kn) h.sky = h.kn.sky === 3 ? 0 : h.kn.sky;
  kit().tone(off ? 300 : 600, .07, 0, "square", .04); kit().renderStage(); N.NIGHT.forEach((f) => { try { f(off, r); } catch (e) {} }); kit().save();
}
const lullaby = () => [392, 330, 392, 440, 392, 330, 294, 0, 349, 294, 349, 392, 330, 294, 262].forEach((f, i) => f && kit().tone(f, .5, i * .42, "sine", .055));
function dream(text) { const h = house(); if (!h.kn) return; const l = folk().filter((t) => t.z); h.kn.d = h.kn.d || {}; const e = text ? H.emojiFor(text) || text.slice(0, 10) : ""; l.forEach((t, i) => { h.kn.d[t.id.slice(2)] = e || DREAMS[(Math.floor(Math.random() * DREAMS.length) + i) % DREAMS.length]; }); kit().renderStage(); kit().SOUNDS.chime(); kit().save(); }
function allNow() {
  const ts = everyone(); if (!ts || !ts.length) { told = "Tap someone to pick who's sleepy."; return redraw(); } const me = ++run, step = (fn, ms) => H.later(() => { if (run === me) fn(); }, ms), m = bedtime(); N.see(); words = "";
  kit().speak(`It's ${say(m)}. Bedtime!`); ts.forEach((t) => { if (t.z || t.b) { delete t.z; delete t.b; } }); dress(ts); step(() => teeth(ts), 1300); step(() => tuck(ts), 3100); step(() => { lights(true); dream(); redraw(); lullaby(); const p = kit().P; kit().speak(`Night night, ${p && p.name || "everyone"}!`); }, 4500);
}
function wake() {
  run++; const h = house(), l = folk().filter((t) => t.z); for (const t of l) { if (t.b) t.y = Math.max(76, Math.min(88, t.y)); delete t.z; delete t.b; } if (h.kn || (h.dark && h.dark[h.room])) lights(false); delete h.kn; words = ""; kit().renderStage(); [523, 659, 784, 1047].forEach((f, i) => kit().tone(f, .14, i * .12, "sine", .07));
  kit().pops($("stage"), 50, 26, ["🌤️", "☀️", "🐦"]); N.hop(l); if (l.length) H.wave(l[0], "Good morning!"); kit().save(); N.see(); redraw();
}
/* leaving a neighbour's house: it's morning there again */
N.dawn = (g) => { run++; want = {}; where = ""; words = ""; if (!g || !g.kn) return; g.sky = g.kn.sky === 3 ? 0 : g.kn.sky; if (g.dark) g.dark = {}; delete g.kn; for (const r in g.rooms) for (const t of g.rooms[r]) if (t.z) { delete t.z; delete t.b; t.y = 80; } };
H.LEAVE.push(() => { run++; want = {}; where = ""; words = ""; told = ""; });

// ------------------------------------------------------------------ new little stories for bedtime, with the child's own family in them
const STORIES = [
  (a, b) => `One night, ${a} found a tiny door under the bed. Behind it, a mouse was baking moon biscuits. "You're just in time!" said the mouse. ${b} came too, and they ate the warm ones first. Then the mouse yawned, and everybody else yawned too. Goodnight, moon biscuits.`,
  (a, b) => `The moon had lost its blanket. ${a} looked behind the clouds. ${b} looked in the sea. The blanket was on a sleepy whale! "Can we share?" asked the moon. So the moon and the whale snuggled up together, and the whole sky went quiet.`,
  (a, b) => `${a} had a boat made of pillows. ${b} was the captain, with a sock for a flag. They sailed past the lamp and round the wardrobe, all the way to Blanket Island. It was so soft there that nobody wanted to go home. So they slept right where they were.`,
  (a, b) => `A little star fell into the garden, plop. ${a} picked it up. It was warm, like toast. "I only wanted to see what grass feels like," it said. ${b} let it tickle its toes. Then they all blew together, whoosh, and the star floated home to bed.`,
  (a, b) => `${a} and ${b} had one bedtime dragon. It didn't breathe fire. It breathed warm air that smelled of pancakes. Every night it curled round the house, once, twice, three times. Then it said the only word it knew: "Snug."`,
];
function story() { const l = (sleepers().length ? sleepers() : crew()).map(nameOf), a = l[0] || "a little bear", b = l[1] || "a small brave snail"; words = pick(STORIES)(a, b); const t = folk().find((o) => !o.z); if (t) { N.pop(t, ["📖", "✨"]); N.say(t, "Once upon a time..."); } kit().speak(words); redraw(); }

// ------------------------------------------------------------------ the bedtime panel
const redraw = () => { if (box && box.isConnected) { const y = box.scrollTop; panel(box); box.scrollTop = y; } };
function panel(b) {
  box = b; b.classList.add("kpanel"); const h = house(), k = kit(), night = !!h.kn, asleep = folk().filter((t) => t.z).length, on = (s, fn) => b.querySelectorAll(s).forEach((x) => x.onclick = () => fn(x.dataset)); const tale = words ? `<p class="kstory">${esc(words)}</p>` : "";
  if (night) {
    b.innerHTML = `<button type="button" class="kgo sun" id="kWake"><i aria-hidden="true">☀️</i>Wake up!</button><p class="muted kp">Everyone wakes up when you say so. You can also tap just one.</p>${tale}
      <h3 class="tsub">What are they dreaming about?</h3><form class="htype" id="kDr"><label for="kDream">Type a dream</label><div><input id="kDream" maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="unicorns, pizza, the moon"><button class="btn primary">Dream it</button></div></form>
      <div class="kacts">${tile(`id="kMix"`, "💭", "New dreams")}${tile(`id="kSong"`, "🎵", "Lullaby")}${tile(`id="kStory"`, "📖", "Story")}${tile(`id="kLamp"`, "💡", h.dark && h.dark[h.room] ? "Light on" : "Light off")}</div>`;
    $("kWake").onclick = wake; $("kMix").onclick = () => dream(); $("kDr").onsubmit = (e) => { e.preventDefault(); const v = $("kDream").value.trim(); $("kDream").blur(); if (v) { dream(v); N.see(); } }; $("kLamp").onclick = () => { h.dark = h.dark || {}; h.dark[h.room] = !h.dark[h.room]; k.tone(400, .06, 0, "square", .04); k.renderStage(); k.save(); redraw(); };
  } else {
    const m = bedtime(), l = crew(), r = place(), pj = folk().some((t) => has(t.j)), ts = sleepers();
    b.innerHTML = `<div class="kclock"><button type="button" id="kLess" aria-label="Earlier">−</button><div>${clock(m)}<b>Bedtime: ${say(m)}</b><small>${mood(m)}</small></div><button type="button" id="kMore" aria-label="Later">+</button></div>
      <button type="button" class="kgo" id="kNow"><i aria-hidden="true">🌙</i>Bedtime now!</button>${asleep ? `<button type="button" class="kbtn fam wide" id="kWake"><i aria-hidden="true">☀️</i>Wake up!</button>` : ""}${told ? `<p class="hnote" role="status">${esc(told)}</p>` : ""}${tale}
      <h3 class="tsub">Who's sleepy?</h3><div class="hpks">${l.map((id) => `<button type="button" class="hpk" data-who="${esc(id)}" aria-pressed="${ts.includes(id)}">${N.face(id)}<small>${esc(nameOf(id))}</small></button>`).join("")}</div>
      <h3 class="tsub">Pick pyjamas</h3><div class="hpats">${Object.entries(PJ).map(([id, [n, c, p, pc]]) => `<button type="button" data-pj="${id}">${C.swatch(p, c, pc)}<small>${n}</small></button>`).join("")}</div>
      <h3 class="tsub">Get ready</h3><div class="kacts">${tile(`id="kTeeth"`, "🪥", "Brush teeth")}${tile(`id="kStory"`, "📖", "Story")}${tile(`id="kSong"`, "🎵", "Lullaby")}${tile(`id="kTuck"`, "🛏️", "Tuck in")}${tile(`id="kOff"`, "💡", "Lights off")}${pj ? tile(`id="kDay"`, "👕", "Day clothes") : ""}</div>
      ${rooms().length > 1 ? `<h3 class="tsub">Where will they sleep?</h3><div class="seg" role="group" aria-label="Where to sleep">${rooms().map(([id, n]) => `<button type="button" data-where="${id}" aria-pressed="${id === r}">${esc(n)}</button>`).join("")}</div>` : ""}`;
    const move = (d) => { F().bed = (m + d + 1440) % 1440; k.tone(d > 0 ? 660 : 520, .06); k.save(); redraw(); }, need = (fn) => () => { told = ""; words = ""; const x = everyone(); if (!x || !x.length) { told = "Tap someone to pick who's sleepy."; return redraw(); } run++; fn(x); N.see(); redraw(); };
    $("kLess").onclick = () => move(-30); $("kMore").onclick = () => move(30); $("kNow").onclick = () => { told = ""; allNow(); }; if ($("kWake")) $("kWake").onclick = wake;
    on("[data-who]", (d) => { want[d.who] = !ts.includes(d.who); told = ""; k.tone(620, .06); redraw(); }); on("[data-pj]", (d) => { F().pj = d.pj; need((x) => dress(x, d.pj))(); }); on("[data-where]", (d) => { where = d.where; k.tone(620, .06); need(() => {})(); });
    $("kTeeth").onclick = need(teeth); $("kTuck").onclick = need(tuck); $("kOff").onclick = need(() => { lights(true); if (folk().some((t) => t.z)) dream(); }); if ($("kDay")) $("kDay").onclick = () => { list().forEach((t) => delete t.j); k.renderStage(); k.SOUNDS.rustle(); N.hop(folk().filter((t) => !t.z)); k.save(); N.see(); redraw(); };
  }
  $("kSong").onclick = lullaby; $("kStory").onclick = story;
}
H.PARTS.push({id: "sleep", n: "Bedtime", at: "both", art: () => `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="12" fill="#2b3a8c"/><path d="M27 8A11 11 0 1 0 39 23 9 9 0 0 1 27 8Z" fill="#ffe27a"/>${K.T.star(12, 13, 4, "#fff") + K.T.star(40, 10, 3, "#fff")}<path d="M6 41V30M6 37H42V41" fill="none" stroke="#c8a27a" stroke-width="4" stroke-linecap="round"/><rect x="8" y="29" width="11" height="7" rx="3" fill="#fff"/><rect x="18" y="28" width="24" height="9" rx="4" fill="#ff7ab8"/></svg>`, panel});
})();
