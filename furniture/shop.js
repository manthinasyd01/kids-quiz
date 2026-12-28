/* Kids Quiz House: Plumpety's, the furniture shop. Nine rooms to wander through, a box to type any furniture into, and a workbench for making up your own.
   open(box, kit) and close(), as in my-world/README.md. The pieces are in pieces.js, and home.js unpacks the trolley (S.furn.van) when the child gets home.
   Everything is free and open from the start: no prices, no counters. What a child types stays on this device. */
let F = null, K = null, kit = null, box = null, ui = null, timers = [];
const V = new URL(".", import.meta.url).href, $ = (id) => document.getElementById(id), q = (s) => box.querySelector(s), qa = (s) => [...box.querySelectorAll(s)], pick = (a) => a[Math.floor(Math.random() * a.length)];
const later = (fn, ms) => { timers.push(setTimeout(() => { if (kit && kit.alive() && ui && box.isConnected) fn(); }, ms)); };
const need = () => window.KQFurn ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement("script"); s.src = V + "pieces.js"; s.onload = ok; s.onerror = () => { s.remove(); no(new Error("furniture")); }; document.head.append(s); });
const css = () => { if ($("fuCss")) return; const l = document.createElement("link"); l.id = "fuCss"; l.rel = "stylesheet"; l.href = V + "furniture.css"; document.head.append(l); };

export async function open(b, k) {
  css(); await need(); if (!k.alive()) return;
  F = window.KQFurn; K = window.KQHouses; kit = k; box = b; const f = F.store(k.S); ui = {room: F.ROOMS[f.at] ? f.at : 0, bench: null, found: null, note: "", typed: "", left: 0};
  window.KQFurniture = {close, busy: () => !!(ui && ui.bench)}; shop(); hello(pick(["Welcome to Plumpety's! Everything here is for you.", "Hello! Have a wander, or type any furniture you want."]));
}
export function close() { timers.forEach(clearTimeout); timers = []; if (kit) kit.hush(); ui = null; gone = null; }

// ------------------------------------------------------------------ Plumpety, who runs the shop: a wombat in an apron
const wombat = () => { const {R, C, E, L} = K.T; return `<svg viewBox="0 0 120 122" aria-hidden="true">${E(60, 116, 40, 6, "rgba(38,24,70,.18)") + E(44, 112, 13, 8, "#6d5748") + E(76, 112, 13, 8, "#6d5748") + L("M18 92Q14 44 60 42 106 44 102 92 100 114 60 114 20 114 18 92Z", "#8d7363") + L("M34 78Q60 70 86 78L92 108Q60 118 28 108Z", "#8a3a78") + L("M36 80Q44 62 42 56M84 80Q76 62 78 56", "none", "#8a3a78", 5) + R(46, 90, 28, 16, "#a04b8c", 5) + L("M52 88v-9l5 2 4-8 4 8 5-2v9Z", "#ffc531") + `<g class="fuwave">${L("M96 74Q112 66 108 48", "none", "#8d7363", 13) + C(108, 46, 7.5, "#6d5748")}</g>` + L("M24 74Q10 84 18 98", "none", "#8d7363", 13) + C(18, 98, 7, "#6d5748") + E(34, 17, 9, 11, "#8d7363") + E(86, 17, 9, 11, "#8d7363") + E(34, 18, 5, 6.5, "#e9a9a0") + E(86, 18, 5, 6.5, "#e9a9a0") + L("M24 38Q22 10 60 9 98 10 96 38 94 66 60 67 26 66 24 38Z", "#9b8070") + E(60, 47, 22, 15, "#c4ab9a") + E(60, 38, 12, 8.5, "#3a2c30") + E(56, 35, 4, 2, "rgba(255,255,255,.45)") + C(40, 30, 4.6, "#2b2340") + C(80, 30, 4.6, "#2b2340") + C(38.500, 28.500, 1.6, "#fff") + C(78.500, 28.500, 1.6, "#fff") + L("M52 50q8 8 16 0", "none", "#3a2c30", 2.6) + E(33, 42, 5, 3.2, "#ff9f9a", `opacity=".75"`) + E(87, 42, 5, 3.2, "#ff9f9a", `opacity=".75"`)}</svg>`; };
/* every line said out loud is whole and fixed, so it can be recorded: they are all in spoken-lines.txt (project files) */
function hello(t, quiet) { const b = q("#fuSay"); if (b) { b.textContent = t; b.classList.remove("fupop"); void b.offsetWidth; b.classList.add("fupop"); } if (!quiet) kit.speak(t); }

// ------------------------------------------------------------------ the rooms. [wall, its pattern, pattern colour, floor, floor pattern, floor colour, trim]
const LOOK = {
  living: ["#ffe3c4", "stripes", "#ffd9b0", "#c98f5d", "planks", "#a87144", "#fffaf0"], bedroom: ["#e2dcff", "stars", "#f2eeff", "#b7a4e8", "", "", "#ffffff"], kitchen: ["#dff3e2", "tiles", "#ffffff", "#ffffff", "checks", "#ff9a86", "#ffb03a"],
  play: ["#fff0b3", "spots", "#ffe385", "#7ed0c0", "triangles", "#97dccd", "#ff7ab8"], bath: ["#cdeef6", "scales", "#dff6fb", "#ffffff", "tiles", "#a9dbe8", "#17a5b8"], study: ["#2f6f6a", "diamonds", "#347873", "#8d5a33", "planks", "#734627", "#e9c58b"],
  garden: ["#bfe8ff", "", "", "#8fd46b", "grass", "#74bd52", "#ffffff"], wonder: ["#40307f", "stars", "#6a57b4", "#c9b8ff", "clouds", "#e3daff", "#ffc531"], xmas: ["#1f6b4a", "snow", "#2d7d59", "#b98556", "planks", "#9c6b41", "#e8392f"],
};
const H = 190, FLOOR = 52;   // the room is 190 units tall and the floor starts 52 up
/* pieces stand in a long row. Things for the wall and the ceiling go above the short ones, rugs lie under the wide ones */
function lay(rid) {
  const all = Object.values(F.KIND).filter((k) => k.room === rid), ground = all.filter((k) => !k.at), up = all.filter((k) => k.at === "wall" || k.at === "top"), rugs = all.filter((k) => k.at === "rug"), out = []; let x = 96;
  const nextUp = (k) => k.h < 70 ? up.shift() : null; const row = [...ground]; row.forEach((k, i) => {
    const u = nextUp(k), r = k.w > 80 && i % 3 === 0 ? rugs.shift() : null, w = Math.max(k.w, u ? u.w : 0, r ? r.w : 0), c = x + w / 2;
    if (r) out.push({k: r, x: c, y: 3}); if (u) out.push({k: u, x: c, y: u.at === "top" ? H - u.h - 1 : Math.max(112, 44 + k.h + 8)}); out.push({k, x: c, y: 32 + (i % 2) * 6}); x += w + 20; });
  for (const u of up) { out.push({k: u, x: x + u.w / 2, y: u.at === "top" ? H - u.h - 1 : 104}); x += u.w + 20; } for (const r of rugs) { out.push({k: r, x: x + r.w / 2, y: 3}); x += r.w + 20; }
  return {list: out, w: x + 76};
}
const doorway = (x, c, dark) => { const {R, L} = K.T; return R(x - 33, H - FLOOR - 116, 66, 118, c, 33) + L(`M${x - 26} ${H - FLOOR + 1}V${H - FLOOR - 82}a26 26 0 0 1 52 0V${H - FLOOR + 1}Z`, dark); };
function backdrop(rid, w, i) {
  const {R, C, L, cloud, sun, rows, star} = K.T, [wc, wp, wk, fc, fp, fk, trim] = LOOK[rid], n = F.ROOMS.length, next = LOOK[F.ROOMS[(i + 1) % n][0]], prev = LOOK[F.ROOMS[(i + n - 1) % n][0]], y = H - FLOOR;
  return K.make(() => R(0, 0, w, y, K.fill({c: wc, p: wp, k: wk, z: 1.1})) + R(0, y, w, FLOOR, K.fill({c: fc, p: fp, k: fk, z: .9}))
    + (rid === "garden" ? sun(170, 34, 15) + rows(Math.ceil(w / 260), (j) => cloud(290 + j * 260, 36 + (j % 2) * 16, .7)) + rows(Math.ceil(w / 22), (j) => L(`M${j * 22 + 3} ${y + 3}V${y - 34}l7-8 7 8V${y + 3}Z`, trim)) + R(0, y - 24, w, 5, trim) + R(0, y - 9, w, 5, trim)
      : R(0, y - 5, w, 8, trim) + R(0, y + 3, w, 5, "rgba(38,24,70,.13)") + R(0, 0, w, 7, trim))
    + (rid === "xmas" ? rows(Math.ceil(w / 60), (j) => L(`M${j * 60} 7q30 24 60 0`, "none", "#3cae66", 5) + C(j * 60 + 15, 17, 3, "#ffd23f") + C(j * 60 + 30, 20, 3, "#ff5c7a") + C(j * 60 + 45, 17, 3, "#8fd6ff")) : rid === "play" ? rows(Math.ceil(w / 26), (j) => L(`M${j * 26} 7h22l-11 17Z`, ["#ff7ab8", "#2fa8ee", "#ff9a3d", "#3ccf7e"][j % 4])) : rid === "wonder" ? rows(Math.ceil(w / 150), (j) => star(90 + j * 150, 26 + (j % 3) * 9, 8, "#ffc531")) : "")
    + doorway(44, trim, prev[0]) + R(18, y - 14, 52, 15, prev[3]) + doorway(w - 44, trim, next[0]) + R(w - 70, y - 14, 52, 15, next[3]));
}

// ------------------------------------------------------------------ the shop itself
const awning = `<svg class="fuawn" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true">${Array.from({length: 15}, (_, i) => `<path d="M${i * 40} 0h40v22a20 16 0 0 1-40 0Z" fill="${i % 2 ? "#fff3df" : "#ff9a3d"}"/>`).join("")}</svg>`;
function shop() {
  ui.bench = null; box.innerHTML = `<div class="fu"><header class="fuhead"><div class="fuwho">${wombat()}</div><div class="futop"><h3>Plumpety's</h3><p class="fusay" id="fuSay" role="status">Hello!</p></div>
      <form class="fuform" id="fuForm"><label for="fuWord">Type anything you want</label><div><input id="fuWord" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="violin, bunk bed, cat" value="${kit.esc(ui.typed)}"><button class="fubtn">Find it</button></div></form></header>${awning}
    <div class="fures" id="fuRes" hidden></div>
    <div class="furoom"><button type="button" class="fuarrow l" id="fuL" aria-label="Walk left">‹</button><div class="fuscroll" id="fuScroll" tabindex="0" role="region"></div><button type="button" class="fuarrow r" id="fuR" aria-label="Walk right">›</button><b class="funame" id="fuName"></b></div>
    <nav class="fumap" aria-label="Rooms in the shop">${F.ROOMS.map(([id, n], i) => `<button type="button" data-room="${i}">${F.pic(F.fresh({living: "armchair", bedroom: "nightlight", kitchen: "roundtable", play: "toychest", bath: "bath", study: "piano", garden: "parasol", wonder: "octolamp", xmas: "xtree"}[id]))}<span>${n}</span></button>`).join("")}<button type="button" class="fuown" id="fuOwn"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M30 6 42 18 20 40 6 42 8 28Z" fill="#ffc531"/><path d="M8 28 6 42 20 40Z" fill="#fff3df"/><path d="M27 9 39 21 42 18 30 6Z" fill="#ff7ab8"/></svg><span>Make my own</span></button></nav>
    <div class="futro" id="fuTro"></div></div>`;
  room(ui.room, 0, true); trolley(); if (ui.found) results();
  qa("[data-room]").forEach((b) => b.onclick = () => { kit.tone(520 + b.dataset.room * 30, .07); room(+b.dataset.room); hello(F.ROOMS[ui.room][1] + "!"); });
  q("#fuOwn").onclick = () => { kit.tone(660, .08); ui.from = "#fuOwn"; bench(F.dream(""), true); };
  q("#fuL").onclick = () => wander(-1); q("#fuR").onclick = () => wander(1); q("#fuScroll").onscroll = () => { if (ui) ui.left = q("#fuScroll").scrollLeft; };
  q("#fuForm").onsubmit = (e) => { e.preventDefault(); q("#fuWord").blur(); search(q("#fuWord").value, true); }; q("#fuWord").oninput = () => search(q("#fuWord").value, false);
}
/* walk into a room. from: 1 when they came through the door on the left, -1 the one on the right */
function room(i, from = 1, stay) {
  const n = F.ROOMS.length; ui.room = (i + n) % n; F.store(kit.S).at = ui.room; if (!stay) kit.save(); const [rid, name] = F.ROOMS[ui.room], {list, w} = lay(rid), s = q("#fuScroll"), pc = (v, t) => (v / t * 100).toFixed(3) + "%";
  s.innerHTML = `<div class="fuin" style="aspect-ratio:${w}/${H}"><svg class="fubg" viewBox="0 0 ${w} ${H}" aria-hidden="true">${backdrop(rid, w, ui.room)}</svg>${[[-1, 0], [1, w - 80]].map(([d, x]) => `<button type="button" class="fudoor" data-d="${d}" aria-label="To the ${F.ROOMS[(ui.room + d + n) % n][1]}" style="left:${pc(x, w)};width:${pc(80, w)}"></button>`).join("")}${list.map(({k, x, y}) => `<button type="button" class="fuitem" data-i="${k.i}" aria-label="${kit.esc(k.n)}" style="left:${pc(x - k.w / 2 - 3, w)};bottom:${pc(y - 3, H)};width:${pc(k.w + 6, w)};height:${pc(k.h + 6, H)};z-index:${k.at === "rug" ? 1 : k.at ? 2 : 3}">${F.pic(F.fresh(k.i))}</button>`).join("")}</div>`;
  q("#fuName").textContent = name; s.setAttribute("aria-label", name + ", things to look at"); qa("[data-room]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.room === ui.room)); s.scrollLeft = stay ? ui.left : from < 0 ? s.scrollWidth : 0; ui.left = s.scrollLeft;
  if (!stay && !kit.calm) { s.classList.remove("fuwalk"); void s.offsetWidth; s.classList.add("fuwalk"); }
  qa(".fuitem").forEach((b) => b.onclick = () => { ui.left = s.scrollLeft; kit.tone(620, .08); ui.from = `.fuitem[data-i="${b.dataset.i}"]`; bench(F.fresh(b.dataset.i)); }); qa(".fudoor").forEach((b) => b.onclick = () => through(+b.dataset.d));
}
const through = (d) => { const door = document.activeElement && document.activeElement.classList.contains("fudoor"); [330, 415].forEach((f, i) => kit.tone(f, .1, i * .09)); room(ui.room + d, d); if (door) focus("#fuScroll"); hello(F.ROOMS[ui.room][1] + "!"); };
function wander(d) { const s = q("#fuScroll"), end = d > 0 ? s.scrollLeft + s.clientWidth >= s.scrollWidth - 6 : s.scrollLeft <= 6; kit.tone(d > 0 ? 520 : 460, .05); if (end) return through(d); const to = s.scrollLeft + d * s.clientWidth * .75; try { s.scrollTo({left: to, behavior: kit.calm ? "auto" : "smooth"}); } catch (e) { s.scrollLeft = to; } }

// ------------------------------------------------------------------ typing
const made = () => [...F.store(kit.S).mine, ...F.store(kit.S).van].filter((p) => p.i === "made"); let ask = 0;
async function search(text, send) {
  ui.typed = text; const run = ++ask, r = F.find(text, made()); if (r.empty) { ui.found = null; results(); if (send) hello("Type a furniture, then tap Find it."); return; }
  let list = r.list; if (!send && !r.sure) { const g = F.guess(text); if (g.length) list = g; else if (!list.length) return; }
  let no = ""; if (send && (r.unknown || r.left.length || !r.sure)) { try { no = (await import("../cooking/foods.js")).findFood(text).no; } catch (e) {} if (run !== ask || !ui || !kit.alive() || !q("#fuRes")) return; if (no === "rude") { ui.typed = q("#fuWord").value = ""; ui.found = null; results(); hello("Let's use kind words. What would you like?"); return; } }
  // a word the shop can't make gets an empty sheet to draw it on, never a different thing with that name
  const stop = r.stop || no === "grownup", fresh = r.unknown && !stop; if (stop && !list.length) list = F.find("toys").list;
  ui.found = {list: list.slice(0, 13), dream: !stop && (r.unknown || r.left.length || !r.sure) && (send || !list.length) ? F.dream(text) : null, first: fresh}; results();
  if (send) { [660, 880].forEach((f, i) => kit.tone(f, .1, i * .1)); hello(fresh ? "That's a new one! Tap it and make it up." : r.sure ? "Here it is! Tap the one you like." : "How about one of these?"); try { q("#fuRes").scrollIntoView({block: "nearest", behavior: kit.calm ? "auto" : "smooth"}); } catch (e) {} }
}
const view = (p, o) => F.blank(p) ? F.sheet : F.pic(p, o);
function results() {
  const r = q("#fuRes"), f = ui.found; r.hidden = !f; if (!f) { r.innerHTML = ""; return; } const own = f.dream ? `<button type="button" class="fucard new" id="fuNew">${view(f.dream)}<b>${kit.esc(f.dream.n)}</b><i>Draw it!</i></button>` : "";
  r.innerHTML = (f.first ? own : "") + f.list.map((p, i) => `<button type="button" class="fucard" data-p="${i}">${view(p)}<b>${kit.esc(F.nameOf(p))}</b>${p.i === "made" ? "<i>You made this</i>" : ""}</button>`).join("") + (f.first ? "" : own) + `<button type="button" class="fux" id="fuShut" aria-label="Put these away">✕</button>`;
  qa("[data-p]").forEach((b) => b.onclick = () => { kit.tone(620, .08); ui.from = `[data-p="${b.dataset.p}"]`; bench(F.copy(f.list[+b.dataset.p])); }); if (q("#fuNew")) q("#fuNew").onclick = () => { kit.tone(660, .08); ui.from = "#fuNew"; bench(F.copy(f.dream), true); }; q("#fuShut").onclick = () => { ui.found = null; ui.typed = q("#fuWord").value = ""; results(); };
}

// ------------------------------------------------------------------ the trolley, which one of the child's characters pushes
let gone = null;
function trolley(land) {
  const t = q("#fuTro"), v = F.store(kit.S).van, own = kit.chars(), who = own[own.length - 1] || kit.friends[0], big = v.reduce((n, p) => n + F.kindOf(p).w, 0);
  t.innerHTML = `<div class="fupush">${who ? kit.charSvg(who, 40) : ""}</div><div class="fucart"><div class="fupile">${v.length ? v.map((p, i) => `<button type="button" data-van="${i}" aria-label="Put back: ${kit.esc(F.nameOf(p))}" class="${land && i === v.length - 1 ? "fuland" : ""}">${F.pic(p)}<i aria-hidden="true">✕</i></button>`).join("") : `<p>Your trolley is empty. Tap something you like!</p>`}</div><svg class="fuwheels" viewBox="0 0 400 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H400V12H0Z" fill="#8a3a78"/></svg><u></u><u></u></div>${gone ? `<button type="button" class="fuundo" id="fuUn">Undo</button>` : ""}${v.length ? `<button type="button" class="fubtn big" id="fuHome">Take it home</button>` : ""}`;
  qa("[data-van]").forEach((b) => b.onclick = () => { const i = +b.dataset.van; gone = {p: v.splice(i, 1)[0], i}; kit.tone(330, .1); kit.save(); trolley(); hello(F.nameOf(gone.p) + " is back in the shop.", true); focus("#fuUn"); }); if (q("#fuUn")) q("#fuUn").onclick = () => { v.splice(gone.i, 0, gone.p); gone = null; kit.tone(660, .08); kit.save(); trolley(); hello("Back on the trolley!", true); focus("#fuHome"); }; if (q("#fuHome")) q("#fuHome").onclick = () => { [392, 523, 659].forEach((f, i) => kit.tone(f, .12, i * .1)); kit.saveNow(); kit.go("home"); };
}

// ------------------------------------------------------------------ up close: its colours, patterns and size, or making one up
const PATS = ["stripes", "thin", "bands", "spots", "dots", "bubbles", "stars", "hearts", "flowers", "checks", "picnic", "diamonds", "zigzag", "waves", "scales", "triangles", "confetti", "swirls", "rainbows", "clouds", "moons", "leaves", "crowns", "bolts", "snow"], SIZES = [[.7, "Small"], [1, "Just right"], [1.400, "Big"]];
const SAID = true;   // every name is recorded in the quiz voice (voice/furniture). Add a piece without recording it and its name comes out in the device voice: make this false until it is
function bench(p, isNew) {
  ui.bench = p; const own = p.i === "made", kind = F.kindOf(p); let taps = 0; p.c = p.c || kind.c; p.c2 = p.c2 || kind.c2; const saved = isNew ? null : p.n;
  const dots = (key, l) => `<div class="fudots" role="group">${l.map(([c, n]) => `<button type="button" data-${key}="${c}" aria-label="${n}" aria-pressed="${p[key] === c}" style="background:${c}"></button>`).join("")}<label class="any" aria-label="Any colour"><span>Any</span><input type="color" data-any="${key}" value="${p[key]}"></label></div>`;
  const seg = (key, l, on) => `<div class="fuseg" role="group">${l.map(([id, n]) => `<button type="button" data-${key}="${id}" aria-pressed="${on(id)}">${n}</button>`).join("")}</div>`;
  const sw = (id, inner, name) => `<button type="button" data-pt="${id}" aria-label="${name}" aria-pressed="${(p.p ? p.p.p : "") === id}">${inner}</button>`;
  box.innerHTML = `<div class="fu fubench"><div class="fusee"><button type="button" class="toworld fuback" id="fuBack"><span aria-hidden="true">‹</span> Shop</button><button type="button" class="fushow" id="fuShow" aria-label="Try it: ${kit.esc(F.nameOf(p))}"></button>${own ? `<input id="fuNm" class="funm" maxlength="26" autocomplete="off" spellcheck="false" aria-label="Its name" placeholder="Give it a name" value="${kit.esc(p.n === "My own" ? "" : p.n)}">` : `<h3 class="funm" id="fuTitle">${kit.esc(F.nameOf(p))}</h3>`}<button type="button" class="fubtn big" id="fuOk">Put it on my trolley</button></div><div class="fuopts" id="fuOpts"></div></div>`;
  const show = () => { q("#fuShow").innerHTML = view(p, {v: taps}); }, opts = () => { const o = q("#fuOpts"), y = o.scrollTop, cl = F.COLS; o.innerHTML = `${own ? `<h4 aria-level="3">What is it?</h4>${seg("b", Object.entries(F.BODIES).map(([i, x]) => [i, x[0]]), (i) => p.b === i)}${p.b === "draw" ? `<p class="fuhint">Draw it here, or tap some shapes.</p><div class="fupad" id="fuPad"></div><div class="fushapes" role="group" aria-label="Add a shape">${SHAPES.map(([id, n, d]) => `<button type="button" data-shape="${id}" aria-label="${n}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="${d}" fill="currentColor"/></svg></button>`).join("")}</div><div class="fudots pens" role="group" aria-label="Pens">${[["#e0457b", "Berry"], ["#ff9a3d", "Orange"], ["#ffd23f", "Yellow"], ["#3ccf7e", "Green"], ["#2fa8ee", "Blue"], ["#7b5cff", "Purple"], ["#7a4a28", "Brown"], ["#2b2b3c", "Black"], ["#ffffff", "White"]].map(([c, n]) => `<button type="button" data-pen="${c}" aria-label="${n} pen" aria-pressed="${ui.pen === c}" style="background:${c}"></button>`).join("")}<button type="button" class="fuundo" id="fuUndo">Undo</button></div>` : ""}<h4 aria-level="3">What does it stand on?</h4>${seg("l", Object.entries(F.LEGS).map(([i, x]) => [i, x[0]]), (i) => p.l === i)}<h4 aria-level="3">What goes on it?</h4>${seg("t", Object.entries(F.TOPS).map(([i, x]) => [i, x[0]]), (i) => (p.t || []).includes(i))}<h4 aria-level="3">What does it do?</h4>${seg("a", Object.entries(F.DOES).map(([i, x]) => [i, x[0]]), (i) => p.a === i)}` : ""}
      <h4 aria-level="3">Colour</h4>${dots("c", cl)}<h4 aria-level="3">${own ? "Second colour" : "The other bits"}</h4>${dots("c2", cl)}<h4 aria-level="3">Pattern</h4><div class="fupats">${sw("", `<b>None</b>`, "None, no pattern")}${PATS.map((id) => sw(id, K.swatch({c: p.c, p: id, k: pk(id), z: 1}), K.PATS[id][0])).join("")}${p.p && String(p.p.p).startsWith("e:") ? sw(p.p.p, K.swatch({c: p.c, p: p.p.p, z: 1}), "Its own pictures") : ""}</div>
      <h4 aria-level="3">Size</h4>${seg("s", SIZES, (z) => (p.s || 1) === z || (z === 1.400 && p.s > 1.200) || (z === .7 && p.s < .9))}`; o.scrollTop = y; wire(); };
  const pk = (id) => id === "bolts" || id === "crowns" ? (p.c === "#ffd23f" ? "#ffffff" : "#ffd23f") : ["#ffffff", "#fff1b8"].includes(p.c) ? "#ff7ab8" : "#ffffff";
  const did = (f = 700) => { const a = document.activeElement, d = a && box.contains(a) && Object.entries(a.dataset)[0]; kit.tone(f, .07); show(); opts(); if (d) focus(`#fuOpts [data-${d[0]}="${d[1]}"]`); }, on = (s, fn) => qa(s).forEach((b) => b.onclick = () => { fn(b.dataset); did(); });
  const plain = () => { if (!own && p.n) { delete p.n; q("#fuTitle").textContent = F.nameOf(p); } };   // "Pink sofa" is only its name while it is pink
  const wire = () => {
    on("[data-c]", (d) => { p.c = d.c; plain(); if (p.p && !String(p.p.p).startsWith("e:") && p.p.k !== "rainbow") p.p.k = pk(p.p.p); }); on("[data-c2]", (d) => p.c2 = d.c2); on("[data-pt]", (d) => { plain(); if (d.pt) p.p = {p: d.pt, k: pk(d.pt), z: .9}; else delete p.p; }); on("[data-s]", (d) => { if (+d.s === 1) delete p.s; else p.s = +d.s; });
    on("[data-b]", (d) => { p.b = d.b; if (d.b === "draw") p.d = p.d || []; }); on("[data-l]", (d) => p.l = d.l); on("[data-t]", (d) => { p.t = p.t || []; p.t = p.t.includes(d.t) ? p.t.filter((x) => x !== d.t) : [...p.t, d.t]; }); on("[data-a]", (d) => { p.a = d.a; later(demo, 60); }); qa("[data-any]").forEach((i) => i.onchange = () => { p[i.dataset.any] = i.value; plain(); did(); });
    if (q("#fuPad")) pad(p, show);
  };
  const demo = () => { const a = F.kindOf(p).act, s = q("#fuShow"); if (!s) return; taps = (taps + 1) % 4; show(); s.classList.remove("fuhop", "fuspin", "fufly"); void s.offsetWidth; s.classList.add(a === "spin" ? "fuspin" : a === "fly" ? "fufly" : "fuhop"); if (a === "music") [262, 330, 392, 523].forEach((f, i) => kit.tone(f, .25, i * .15, "triangle", .1)); else if (a === "talk") kit.speak("Hello! Come and sit with me!"); else [420, 560].forEach((f, i) => kit.tone(f, .08, i * .07)); };
  show(); opts(); toTop(); q("#fuShow").onclick = demo; const back = () => { kit.tone(440, .06); shop(); hello("What else would you like?", true); focus(ui.from); }; q("#fuBack").onclick = back; q(".fubench").onkeydown = (e) => { if (e.key === "Escape") { e.preventDefault(); back(); } }; focus("#fuShow"); if (!own && (SAID || F.isRoom(kind))) kit.speak(kind.n + "."); else if (isNew) kit.speak("Let's make something new!");
  if (q("#fuNm")) q("#fuNm").oninput = () => { p.n = F.cap(q("#fuNm").value.trim().replace(/\s+/g, " ")) || "My own"; };
  q("#fuOk").onclick = async () => {
    if (F.blank(p)) { kit.speak("Let's make something new!"); const e = q("#fuPad"); if (e) { try { e.scrollIntoView({block: "center", behavior: kit.calm ? "auto" : "smooth"}); } catch (x) {} e.classList.remove("fupop"); void e.offsetWidth; e.classList.add("fupop"); } focus("[data-shape]"); return; }   // nothing is drawn yet
    if (own && p.n && p.n !== "My own" && p.n !== saved) { let no = ""; try { no = (await import("../cooking/foods.js")).findFood(p.n).no; } catch (e) {} if (!ui || !kit.alive() || ui.bench !== p) return; if (no === "rude") { p.n = "My own"; q("#fuNm").value = ""; kit.speak("Let's use kind words. What shall we call it?"); return; } }
    const v = F.store(kit.S).van; if (v.length >= 16) { shop(); hello("The trolley is full! Take these home first."); return; } v.push(F.copy(p)); gone = null; kit.save(); ui.found = null; ui.typed = ""; shop(); trolley(true); [523, 659, 784].forEach((f, i) => kit.tone(f, .12, i * .08)); hello(pick(["Lovely choice!", "On the trolley it goes!", "Ooh, I like that one too!"])); focus("#fuHome"); try { q("#fuTro").scrollIntoView({block: "nearest", behavior: kit.calm ? "auto" : "smooth"}); } catch (e) {} };
}
/* the keyboard, a switch or a screen reader carries on from the right place */
const focus = (s) => { const e = s && q(s); if (e) try { e.focus({preventScroll: true}); } catch (x) {} };
const toTop = () => { try { if (scrollY > 0) scrollTo(0, 0); } catch (e) {} };
/* shapes to build a drawing from with taps alone: [id, name, its button] */
const SHAPES = [["circle", "Circle", "M20 5a15 15 0 1 0 .01 0Z"], ["square", "Square", "M6 6H34V34H6Z"], ["tri", "Triangle", "M20 5 36 34H4Z"], ["long", "Long piece", "M4 15H36V25H4Z"], ["tall", "Tall piece", "M15 4H25V36H15Z"], ["star", "Star", "M20 3 25 15 38 16 28 24 31 37 20 30 9 37 12 24 2 16 15 15Z"], ["heart", "Heart", "M20 36C-6 18 6 0 20 12 34 0 46 18 20 36Z"]];
const ring = (id) => { const l = [], T = Math.PI * 2, push = (n, fn) => { for (let i = 0; i <= n; i++) l.push(fn(i / n * T)); }; if (id === "circle") push(14, (a) => [Math.sin(a), -Math.cos(a)]); else if (id === "star") push(10, (a) => { const r = Math.round(a / T * 10) % 2 ? .45 : 1; return [Math.sin(a) * r, -Math.cos(a) * r]; }); else if (id === "heart") push(16, (a) => [Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]); else if (id === "tri") l.push([0, -1], [1, .8], [-1, .8], [0, -1]); else { const [w, h] = {square: [.85, .85], long: [1.200, .3], tall: [.3, 1.200]}[id]; l.push([-w, -h], [w, -h], [w, h], [-w, h], [-w, -h]); } return l; };
/* a filled shape is one line that goes round it, then round again further in, so it's kept like any other line */
const SPOTS = [[20, 21, 11], [20, 9, 6], [10, 30, 6], [30, 30, 6], [9, 13, 5], [31, 13, 5], [20, 33, 6]];
const stamp = (id, n) => { const [x, y, r] = SPOTS[n % SPOTS.length], w = r > 8 ? 5 : 3.5, o = ring(id), f = (v) => Math.round(Math.max(1, Math.min(39, v)) * 10) / 10, out = [ui.pen, w]; for (let k = r - w / 2; k > 0; k -= w * .8) for (const [a, b] of o) out.push(f(x + a * k), f(y + b * k)); return out; };
/* the drawing square: what's drawn becomes the furniture */
function pad(p, show) {
  const el = q("#fuPad"), pic = () => { el.innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true">${K.tile({d: p.d})}</svg>`; }; let cur = null; ui.pen = ui.pen || "#e0457b"; pic();
  const at = (e) => { const r = el.getBoundingClientRect(), f = (v) => Math.max(1, Math.min(39, Math.round(v * 400) / 10)); return [f((e.clientX - r.left) / r.width), f((e.clientY - r.top) / r.height)]; };
  el.onpointerdown = (e) => { e.preventDefault(); if (p.d.length >= 40 || p.d.flat().length > 1200) return; try { el.setPointerCapture(e.pointerId); } catch (x) {} const [x, y] = at(e); cur = [ui.pen, 3, x, y, x, y]; p.d.push(cur); pic(); };
  el.onpointermove = (e) => { if (!cur || cur.length > 160) return; const [x, y] = at(e), n = cur.length; if (Math.hypot(x - cur[n - 2], y - cur[n - 1]) < 1) return; cur.push(x, y); pic(); }; el.onpointerup = el.onpointercancel = () => { if (cur) { cur = null; show(); } };
  qa("[data-pen]").forEach((b) => b.onclick = () => { ui.pen = b.dataset.pen; qa("[data-pen]").forEach((x) => x.setAttribute("aria-pressed", x === b)); }); q("#fuUndo").onclick = () => { p.d.pop(); pic(); show(); }; el.setAttribute("role", "img"); el.setAttribute("aria-label", "Your drawing");
  qa("[data-shape]").forEach((b) => b.onclick = () => { if (p.d.length >= 40 || p.d.flat().length > 1200) return; p.d.push(stamp(b.dataset.shape, p.d.length)); kit.tone(600 + p.d.length * 20, .06); pic(); show(); });
}
