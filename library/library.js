/* Kids Quiz House: the library (My World). A room with friends reading, a shelf of books, and a book to read or have read aloud. library/README.md says how to add a book.
   Flat drawings only. The stories load one at a time, when a book is opened. Free, nothing counted, nothing locked. */
import {BOOKS, bookOf, coverHtml, coverPic} from "./books.js";
import {who, R, O, P, L, G, each, face, glow, rug, sky, cloud, tree, land, hills, sun} from "./art.js";
let K = null, box = null, D = null, run = 0, picks = {}, B = null, at = 0, mode = "", from = "", aloud = 0, tick = 0, greeted = false, asked = 0;
const $ = (s) => box.querySelector(s), $$ = (s) => [...box.querySelectorAll(s)], pick = (l) => l[Math.floor(Math.random() * l.length)], nice = (t) => t.replace(/(^|[\s(])"/g, "$1“").replace(/"/g, "”").replace(/'/g, "’");
const PLACE = {bakery: "the bakery", sea: "the sea", airport: "the airport", home: "my house", map: "My World"};
const SIZES = [1, 1.25, 1.5, 2];
export const SAY = {hello: "Welcome to the library. Pick a book!", end: "The end.", kept: "It is on your shelf at home now.", found: "You found a book!",
  worm: ["I'm Tansy. I'm a bookworm, and I live in this pile of books.", "I never eat the books. I only nibble the crumbs.", "Every book here is waiting for somebody like you.", "You can stop any time. The ribbon will keep your page.", "Some books like to go exploring. Look out for them!"],
  want: ["I would like this one, please.", "Ooh, can we read this one?", "This one looks funny.", "I like the picture on this one."]};

/* ------------------------------------------------------------------ what is kept: S.library = {at: {book: page}, kept, found, with: ids, size, last, turn}. All of it is optional, so any older save opens. */
export function tidy(S) {
  const d = S.library && typeof S.library === "object" ? S.library : {}, ids = (l) => Array.isArray(l) ? [...new Set(l)].filter((i) => bookOf(i)) : [];
  d.kept = ids(d.kept).slice(0, 24); d.found = ids(d.found); d.with = Array.isArray(d.with) ? d.with.filter((i) => typeof i === "string").slice(0, 3) : null; d.size = Math.max(0, Math.min(3, Math.round(+d.size) || 0)); d.turn = +d.turn || 0;
  const a = {}; for (const b of BOOKS) { const p = d.at && Math.floor(+d.at[b.id]); if (p > 0 && p < 40) a[b.id] = p; } d.at = a; return S.library = d;
}
const known = () => BOOKS.filter((b) => !b.out || D.found.includes(b.id));
const everyone = () => { const own = K.chars() || []; return [...own, ...(K.friends || []).filter((f) => !own.some((c) => c.name === f.name))]; };
/* who is in the library: whoever was invited, or two of the child's own characters and a cat who loves books */
function visitors() { const all = everyone(); let l = D.with ? D.with.map((i) => all.find((c) => c.id === i)).filter(Boolean) : []; if (!D.with) { l = [...(K.chars() || []).slice(-2)]; for (const f of ["f_maple", "f_mochi", "f_juniper"]) if (l.length < 3) { const c = all.find((x) => x.id === f); if (c && !l.includes(c)) l.push(c); } } return l.slice(0, 3); }
const pickFor = (id) => { if (!picks[id] || !known().includes(bookOf(picks[id]))) { const taken = Object.values(picks), l = known().filter((b) => b.id !== D.last && !taken.includes(b.id)); picks[id] = pick(l.length ? l : known()).id; } return bookOf(picks[id]); };
const say = (t) => { stopAloud(); if (K.S.settings.read) K.speak(t); };

// ------------------------------------------------------------------ opening and closing
const css = () => document.getElementById("lbCss") ? Promise.resolve() : new Promise((ok) => { const l = document.createElement("link"); l.id = "lbCss"; l.rel = "stylesheet"; l.href = "library/library.css"; l.onload = l.onerror = ok; document.head.append(l); setTimeout(ok, 2000); });
export async function open(b, kit) {
  K = kit; box = b; run++; const my = run; D = tidy(K.S); picks = {}; window.KQLibrary = {close};
  const to = window.KQLibraryTo; delete window.KQLibraryTo; await css(); if (my !== run || !K.alive()) return;
  box.addEventListener("keydown", keys); document.addEventListener("visibilitychange", hidden);
  if (K.pics) K.pics(D.kept.map((id) => [id, () => coverPic(bookOf(id)), nice(bookOf(id).n)])); const mine = D.kept.find((id) => K.wants && K.wants(id));   // My things (my-world/README.md)
  if (mine && !to) { from = ""; titlePage(bookOf(mine)); } else if (to && bookOf(to.book)) { from = PLACE[to.from] ? to.from : ""; titlePage(bookOf(to.book)); } else { from = ""; room(); if (!greeted) { greeted = true; say(SAY.hello); } }
}
export function close() { run++; stopAloud(); K && K.hush(); if (box) box.removeEventListener("keydown", keys); document.removeEventListener("visibilitychange", hidden); B = null; mode = ""; }
const hidden = () => { if (document.hidden) stopAloud(true); };
const focus = (s) => { const e = typeof s === "string" ? $(s) : s; if (e) e.focus({preventScroll: true}); };
const top = () => { try { const y = box.getBoundingClientRect().top + scrollY - 80; if (scrollY > y) scrollTo(0, Math.max(0, y)); } catch (e) {} };

// ------------------------------------------------------------------ the room
const SPINE = ["#d6452f", "#2f8fc4", "#ffc531", "#3c9a5f", "#8a63ff", "#ff8fc0", "#f2efe6", "#1f8f86"];
const books = (x, y, w, s) => { let o = "", a = 0, i = s; while (a < w - 10) { const b = 9 + (i * 7) % 8, h = 44 + (i * 11) % 18; o += R(x + a, y - h, b, h, SPINE[(i * 5) % 8], 1.500) + R(x + a + 1.500, y - h + 8, b - 3, 3, "rgba(255,255,255,.55)", 0); a += b + 1; i++; } return o; };
const bookcase = (x) => R(x, 40, 210, 300, "#a8703c", 8, true) + each(4, (r) => R(x + 12, 54 + r * 71, 186, 61, "#70451f", 2) + books(x + 16, 114 + r * 71, r === 2 ? 118 : 178, x + r * 5) + (r === 2 ? G(x + 168, 114 + r * 71, .62, P("M-14 0-18-24H18L14 0Z", "#e8895c") + each(3, (i) => L(`M0-24Q${-20 + i * 20}-44 ${-26 + i * 26}-58`, "#3f9a55", 7))) : ""));
const roomSvg = () => `<svg class="lb-bg" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${R(-2, -2, 1004, 344, "#2f7f86", 0)}${each(16, (i) => R(i * 64, -2, 3, 330, "#2a7279", 0))}${R(-2, 318, 1004, 106, "#c98a55", 0)}${each(9, (i) => L(`M${i * 130 - 20} 422L${60 + i * 110} 322`, "#b87b49", 3))}${R(-2, 310, 1004, 12, "#f3dcb4", 0)}
  ${bookcase(96)}${bookcase(694)}
  <path d="M390 262V130a110 110 0 0 1 220 0V262Z" fill="#fff8ea"/><clipPath id="lbWin"><path d="M404 250V130a96 96 0 0 1 192 0V250Z"/></clipPath><g clip-path="url(#lbWin)"><g transform="translate(300 10)">${sky()}${sun(262, 62, 16)}${cloud(170, 96, .8)}${hills(196)}${land(214)}${tree(150, 232, .7)}</g></g><path d="M500 34V250M404 150H596" stroke="#fff8ea" stroke-width="8"/>${R(378, 256, 244, 16, "#fff8ea", 5, "#e0d2b6")}
  ${[330, 670].map((x) => L(`M${x} -4V66`, "#5b3a28", 4) + glow(x, 96, 120, "#ffe7a3", .8) + P(`M${x - 34} 92Q${x - 30} 62 ${x} 62T${x + 34} 92Z`, "#ffc531", true, 2) + O(x, 93, 10, 6, "#fff6cf")).join("")}
  ${rug(500, 376, 330, "#e0688a")}${[[356, "#8a63ff"], [500, "#ffb648"], [644, "#3ccf7e"]].map(([x, c]) => O(x, 388, 56, 17, c, true)).join("")}</svg>`;
/* Tansy the bookworm, in her pile of books */
export const worm = (m = "smile") => `<svg viewBox="0 0 120 130" aria-hidden="true">${O(60, 125, 50, 5, "rgba(40,20,0,.22)")}${P("M50 84Q40 60 54 46T60 16Q74 12 78 26T72 60Q66 72 72 84Z", "#8fcf5a", true, 2)}${L("M54 70Q60 74 68 70M52 56Q60 60 70 55", "#74b243", 3)}${P("M48 48Q62 58 76 47L77 56Q62 67 47 57Z", "#ff6b8a", true)}${P("M72 56 82 74 72 76 67 60Z", "#ff6b8a", true)}${G(63, 26, 1, O(0, 0, 21, 19, "#9ddb66", true) + L("M-9-17Q-14-26-20-26M9-17Q14-26 20-26", "#74b243", 3) + `<circle cx="-20" cy="-26" r="3.500" fill="#ffc531"/><circle cx="20" cy="-26" r="3.500" fill="#ffc531"/>` + face(0, 0, 1.050, m) + `<g fill="none" stroke="#5b3a8a" stroke-width="2.200"><circle cx="-7.500" cy="0" r="6.500"/><circle cx="7.500" cy="0" r="6.500"/><path d="M-1 0H1"/></g>`)}${R(18, 104, 84, 19, "#2f8fc4", 4, true)}${R(24, 108, 78, 11, "#fff8ea", 2)}${R(26, 84, 72, 20, "#d6452f", 4, true)}${R(26, 88, 66, 12, "#fff8ea", 2)}${O(62, 85, 17, 4.500, "#7a2418")}${P("M50 85Q61 91 73 85V78H50Z", "#8fcf5a")}</svg>`;
const readerSvg = (c, b, o = {}) => K.charSvg({...c, a: "book", ai: {a: "book", c: b.c}, ...o}, 100);
const tag = (b) => D.at[b.id] ? `<i class="lb-rib" aria-hidden="true"></i>` : "";
function room(note) {
  B = null; mode = "room"; stopAloud(); const v = visitors(); v.forEach((c) => pickFor(c.id)); const half = (b) => D.at[b.id] ? 0 : D.kept.includes(b.id) ? 1 : 2, l = [...known()].sort((a, b) => half(a) - half(b));
  box.innerHTML = `<div class="lb"><div class="lb-room">${roomSvg()}<div class="lb-seats">${v.map((c, i) => seat(c, i)).join("")}</div><button type="button" class="lb-worm" aria-label="Tansy the bookworm">${worm()}</button><p class="lb-bub" hidden></p></div>
    <div class="lb-under" id="lbUnder"></div><h3 class="lb-h">Books to read</h3>
    <div class="lb-shelf">${l.map((b) => `<button type="button" data-b="${b.id}">${coverHtml(b, tag(b))}<small>${D.at[b.id] ? "Carry on reading" : D.kept.includes(b.id) ? "On my shelf at home" : ""}</small></button>`).join("")}</div></div>`;
  doors(note); $(".lb-worm").onclick = () => { const t = SAY.worm[asked++ % SAY.worm.length]; K.tone(660, .08); bubble(t, 0); say(t); };
  $$("[data-seat]").forEach((x) => x.onclick = () => chosen(x.dataset.seat)); $$("[data-b]").forEach((x) => x.onclick = () => { K.tone(523, .07); titlePage(bookOf(x.dataset.b)); });
}
const seat = (c, i) => { const b = pickFor(c.id); return `<button type="button" data-seat="${K.esc(c.id)}" style="--i:${i}" aria-label="${K.esc(c.name)} is reading ${K.esc(nice(b.n))}">${readerSvg(c, b)}<b>${K.esc(c.name)}</b></button>`; };
let bubT = 0; function bubble(t, who) { const p = $(".lb-bub"); if (!p) return; p.textContent = nice(t); p.className = "lb-bub " + (who ? "mid" : ""); p.hidden = false; clearTimeout(bubT); bubT = setTimeout(() => { if (p.isConnected) p.hidden = true; }, 6000); }
/* the two ways to be handed a book, under the room */
function doors(note) {
  $("#lbUnder").innerHTML = `<p class="lb-note" role="status">${K.esc(note || "")}</p><div class="lb-acts"><button type="button" class="lb-go" id="lbAny">Surprise me</button><button type="button" class="lb-btn" id="lbFriend">Let a friend choose</button></div>`;
  $("#lbAny").onclick = () => { const l = known().filter((b) => b.id !== D.last); K.tone(784, .1); titlePage(pick(l)); }; $("#lbFriend").onclick = friends;
}
function friends() {
  const l = everyone(); $("#lbUnder").innerHTML = `<div class="lb-panel"><h3 tabindex="-1">Who will choose?</h3><div class="lb-faces">${l.map((c) => `<button type="button" data-f="${K.esc(c.id)}">${K.charSvg(c, "face")}<b>${K.esc(c.name)}</b></button>`).join("")}</div><div class="lb-acts"><button type="button" class="lb-btn" id="lbNo">Not now</button></div></div>`;
  focus("#lbUnder h3"); $("#lbNo").onclick = () => { doors(); focus("#lbFriend"); };
  $$("[data-f]").forEach((x) => x.onclick = () => { const id = x.dataset.f, now = visitors().map((c) => c.id); if (!now.includes(id)) { now.push(id); D.with = now.slice(-3); } else D.with = now; delete picks[id]; pickFor(id); K.save(); seats(); chosen(id); });
}
function seats() { $(".lb-seats").innerHTML = visitors().map(seat).join(""); $$("[data-seat]").forEach((x) => x.onclick = () => chosen(x.dataset.seat)); }
/* what somebody picked from the shelf, and reading it with them */
function chosen(id) {
  const c = everyone().find((x) => x.id === id); if (!c) return; const b = pickFor(id), t = SAY.want[asked++ % SAY.want.length]; K.tone(620, .08); K.tone(830, .1, .08);
  $("#lbUnder").innerHTML = `<div class="lb-panel lb-pick"><span class="lb-mini">${coverHtml(b)}</span><div><h3 tabindex="-1">${K.esc(c.name)} chose this book</h3><p>${K.esc(nice(t))}</p><div class="lb-acts"><button type="button" class="lb-go" id="lbWith">Read it together</button><button type="button" class="lb-btn" id="lbSwap">Choose another</button><button type="button" class="lb-btn" id="lbBye">Say goodbye</button></div></div></div>`;
  focus("#lbUnder h3"); say(t); $("#lbWith").onclick = () => titlePage(b);
  $("#lbSwap").onclick = () => { const was = picks[id], l = known().filter((x) => x.id !== was); picks[id] = pick(l).id; seats(); chosen(id); };
  $("#lbBye").onclick = () => { D.with = visitors().map((x) => x.id).filter((x) => x !== id); delete picks[id]; K.save(); seats(); doors(c.name + " waved goodbye."); focus("#lbFriend"); };
}

// ------------------------------------------------------------------ the front of a book
function titlePage(b) {
  B = b; mode = "title"; stopAloud(); top(); const stop = D.at[b.id] || 0, my = run; if (b.out && !D.found.includes(b.id)) { D.found.push(b.id); K.save(); }
  box.innerHTML = `<div class="lb"><div class="lb-title"><div class="lb-big">${coverHtml(b, tag(b))}</div><div class="lb-side"><h3 tabindex="-1">${K.esc(nice(b.n))}</h3><p class="lb-note" role="status">${stop ? "The ribbon kept your page." : ""}</p>
    <button type="button" class="lb-go" id="lbTo">${EAR}Read to me</button><button type="button" class="lb-go two" id="lbMe">${EYE}I’ll read it</button>
    <div class="lb-acts">${stop ? `<button type="button" class="lb-btn" id="lbZero">Go to the first page</button>` : ""}${keepBtn()}<button type="button" class="lb-btn" id="lbBack">${backWords()}</button></div></div></div></div>`;
  focus("h3"); say(b.n.replace(/([^.!?])$/, "$1.")); const load = story(b); load.catch(() => {});
  const go = (p, read) => load.then(() => { if (my === run && B === b) { at = p; pages(read); } }, () => { if (my === run && B === b) { $(".lb-note").textContent = "The pages didn't open. Check the internet, then try again."; titleAgain(b); } });
  $("#lbTo").onclick = () => { wake(); go(stop, true); }; $("#lbMe").onclick = () => go(stop, false); if ($("#lbZero")) $("#lbZero").onclick = () => { delete D.at[b.id]; K.save(); titlePage(b); }; wireKeep(); $("#lbBack").onclick = leave;
}
const titleAgain = (b) => { $("#lbTo").onclick = $("#lbMe").onclick = () => titlePage(b); };
const backWords = () => from ? "Back to " + PLACE[from] : "Back to the library";
function leave() { stopAloud(); K.hush(); if (from === "map") return K.home(); if (from) return K.go(from); room(); focus(".lb-shelf button"); top(); }
/* the first sound has to start inside the tap on an iPad, so make a tiny one now */
const wake = () => K.tone(700, .05, 0, "sine", .03);
const got = {}; const story = (b) => got[b.id] = got[b.id] || import(`./books/${b.id}.js`).then((m) => m.default.grown && !window.KQGrown ? grownUps().then(() => m.default) : m.default).catch((e) => { delete got[b.id]; throw e; });
const grownUps = () => new Promise((ok, no) => { const s = document.createElement("script"); s.src = "office/grown.js"; s.onload = ok; s.onerror = () => { s.remove(); no(new Error("grown")); }; document.head.append(s); });
/* taking a book home puts it on the bookshelf in My house (home.js) */
const keepBtn = () => { const on = D.kept.includes(B.id); return `<button type="button" class="lb-btn" id="lbKeep" aria-pressed="${on}">${HOME}<span>${on ? "It’s on my shelf at home" : "Take it home"}</span></button>`; };
function wireKeep() { const b = $("#lbKeep"); if (b) b.onclick = () => { const i = D.kept.indexOf(B.id), id = B.id; if (i < 0) { D.kept.unshift(id); if (K.pic) K.pic(id, coverPic(B), nice(B.n)); if (!shelfAtHome()) D.van = 1; } else D.kept.splice(i, 1); K.save(); b.outerHTML = keepBtn(); wireKeep(); focus("#lbKeep"); const n = $(".lb-note"); if (n) n.textContent = i < 0 ? "It’s on your shelf in My house now." : "It’s back in the library."; if (i < 0) { K.tone(660, .1); K.tone(880, .14, .1); if (!aloud) say(SAY.kept); } }; }
const shelfAtHome = () => (K.S.houses || []).some((h) => h && Object.values(h.rooms || {}).some((r) => Array.isArray(r) && r.some((t) => t && t.id === "mybooks")));

// ------------------------------------------------------------------ the pages
const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const EAR = ic("M4 10v4h4l5 4V6L8 10ZM17 9a4 4 0 0 1 0 6M19.500 6.500a8 8 0 0 1 0 11"), STOP = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/></svg>`, EYE = ic("M12 7Q8 4.500 3 5.500V18Q8 17 12 19.500 16 17 21 18V5.500Q16 4.500 12 7ZM12 7V19"), HOME = ic("M4 11 12 4l8 7V20H4ZM9 20v-6h6v6"), LEFT = ic("M15 5 8 12l7 7"), RIGHT = ic("M9 5l7 7-7 7");
export const sentences = (t) => (t.match(/[^.!?]+[.!?]*["')]*\s*/g) || [t]).map((s) => s.trim()).filter((s) => /[a-z0-9]/i.test(s));
const FEEL = {wow: {e: "round", m: "oh"}, ha: {e: "happy", m: "laugh"}, aww: {e: "happy", m: "smile"}, oh: {e: "round", m: "smile"}, sleepy: {e: "sleepy", m: "smile"}};
let T = null;   // the story: {pages}
function pages(read) {
  mode = "pages"; const my = run, b = B; story(b).then((m) => {
    if (my !== run || B !== b) return; T = m; at = Math.min(at, T.pages.length - 1); const v = visitors();
    box.innerHTML = `<div class="lb"><div class="lb-read" style="--rs:${SIZES[D.size]}"><div class="lb-bar"><button type="button" class="lb-btn" id="lbShut">${LEFT}Close</button><div class="lb-size" role="group" aria-label="Size of the words"><button type="button" class="lb-btn" id="lbLess" aria-label="Smaller words"><span class="a1">A</span></button><button type="button" class="lb-btn" id="lbMore" aria-label="Bigger words"><span class="a2">A</span></button></div><button type="button" class="lb-btn say" id="lbSay"></button></div>
      <div class="lb-open"><div class="lb-pic" id="lbPic"></div><div class="lb-words"><p id="lbText"></p><span class="lb-num" id="lbNum"></span></div></div><p class="lb-note" role="status" id="lbTell"></p><p class="lb-sr" aria-live="polite" id="lbLive"></p>
      <div class="lb-turn"><button type="button" class="lb-btn" id="lbPrev">${LEFT}Back</button><div class="lb-with" aria-hidden="true">${v.map(() => "<span></span>").join("")}</div><button type="button" class="lb-go" id="lbNext"><span>Next page</span>${RIGHT}</button></div></div></div>`;
    $("#lbShut").onclick = () => { stopAloud(); K.hush(); titlePage(b); }; $("#lbPrev").onclick = () => turn(-1); $("#lbNext").onclick = () => turn(1); $("#lbSay").onclick = () => { if (aloud) stopAloud(true); else { wake(); readAloud(); } };
    $("#lbLess").onclick = () => size(-1); $("#lbMore").onclick = () => size(1); swipe($(".lb-open")); size(0); sayBtn(); show(0); top(); if (read) readAloud(); focus(read ? "#lbSay" : "#lbNext");
  }).catch(() => { if (my === run && B === b) { titlePage(b); $(".lb-note").textContent = "The pages didn't open. Check the internet, then try again."; } });
}
function size(d) { D.size = Math.max(0, Math.min(3, D.size + d)); $(".lb-read").style.setProperty("--rs", SIZES[D.size]); $("#lbLess").setAttribute("aria-disabled", D.size === 0); $("#lbMore").setAttribute("aria-disabled", D.size === 3); if (d) { K.save(); $("#lbTell").textContent = ["Small words", "Bigger words", "Big words", "Biggest words"][D.size]; } }
function show(dir) {
  const p = T.pages[at]; $("#lbPic").innerHTML = `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${K.esc(p.a)}">${p.s()}</svg>`; $("#lbText").textContent = nice(p.t); $("#lbNum").textContent = at + 1; $("#lbNum").setAttribute("aria-label", "Page " + (at + 1)); $("#lbTell").textContent = "";
  $("#lbNext span").textContent = at === T.pages.length - 1 ? "The end" : "Next page";
  const f = FEEL[p.f] || FEEL.oh, v = visitors(); $$(".lb-with span").forEach((s, i) => { if (v[i]) s.innerHTML = K.charSvg({...v[i], ...f}, "face"); });
  if (at > 0) D.at[B.id] = at; else delete D.at[B.id]; D.last = B.id; K.save();
  if (dir) { const o = $(".lb-open"); if (!K.calm) { o.classList.remove("fwd", "bak"); void o.offsetWidth; o.classList.add(dir > 0 ? "fwd" : "bak"); } if (!aloud) $("#lbLive").textContent = `Page ${at + 1}. ${nice(p.t)}`; }
}
function turn(d, byVoice) {
  if (!byVoice && aloud) { const on = aloud; stopAloud(true); if (at + d >= 0 && at + d < T.pages.length && on) { at += d; show(d); readAloud(); return; } }
  if (at + d < 0) return titlePage(B); if (at + d >= T.pages.length) return theEnd(); at += d; if (!byVoice) K.tone(d > 0 ? 440 : 370, .05, 0, "triangle", .05); show(d);
}
function swipe(el) { let x = null, y = 0; el.addEventListener("pointerdown", (e) => { x = e.clientX; y = e.clientY; }); el.addEventListener("pointerup", (e) => { if (x === null) return; const dx = e.clientX - x; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(e.clientY - y) && !String(getSelection && getSelection() || "")) turn(dx < 0 ? 1 : -1); x = null; }); el.addEventListener("pointercancel", () => { x = null; }); }
function keys(e) { if (e.altKey || e.ctrlKey || e.metaKey) return; if (mode === "pages" && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { e.preventDefault(); turn(e.key === "ArrowRight" ? 1 : -1); } else if (e.key === "Escape" && (mode === "pages" || mode === "title" || mode === "end")) { e.preventDefault(); if (mode === "pages") titlePage(B); else leave(); } }

// ------------------------------------------------------------------ reading aloud, with the words marked as they are said
const sayBtn = () => { const b = $("#lbSay"); if (b) { b.innerHTML = aloud ? STOP + "Stop reading" : EAR + "Read to me"; b.classList.toggle("on", !!aloud); } };
function stopAloud(quiet) { clearInterval(tick); tick = 0; if (K && K.hearing) K.hearing(null); if (!aloud) return; aloud = 0; if (quiet) K.hush(); const p = box && $("#lbText"); if (p && T && T.pages[at]) p.textContent = nice(T.pages[at].t); if (box) sayBtn(); }
let n = 0; const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function readAloud() {
  if (!K.S.settings.read) { $("#lbTell").textContent = "The voice is turned off. A grown-up can turn it on, behind the lock at the top."; return; }
  stopAloud(true); const me = aloud = ++n, on = () => me === aloud && K.alive() && mode === "pages"; sayBtn();
  while (on()) {
    const list = sentences(T.pages[at].t), marks = spans(list);
    for (let i = 0; i < list.length; i++) { const t0 = performance.now(); follow(marks[i], list[i]); await K.speak(list[i]); clearInterval(tick); K.hearing && K.hearing(null); if (!on()) return; marks[i].box.classList.remove("now"); marks[i].words.forEach((w) => w.el.classList.remove("on"));
      if (performance.now() - t0 < 80) { stopAloud(); $("#lbTell").textContent = "This device has no voice to read with just now."; return; } }
    await wait(at === T.pages.length - 1 ? 1200 : 1000); if (!on()) return;
    if (at === T.pages.length - 1) { theEnd(); return; } turn(1, true); await wait(K.calm ? 300 : 500);
  }
}
/* the page's words, each in its own piece, only while they're being read out. The rest of the time it's one plain paragraph, which screen readers like best */
function spans(list) {
  const p = $("#lbText"); p.textContent = "";
  return list.map((s, i) => { const b = document.createElement("span"), words = []; b.className = "s"; let pos = 0; for (const w of s.split(/(\s+)/)) { if (/\S/.test(w)) { const e = document.createElement("span"); e.className = "w"; e.textContent = nice(w); words.push({el: e, at: pos, w: w.length + 2 + (/[,.!?]"?$/.test(w) ? 4 : 0)}); b.append(e); } else b.append(w); pos += w.length; } p.append(b); if (i < list.length - 1) p.append(" "); return {box: b, words}; });
}
/* which word is being said: from the voice itself when the device tells us, and otherwise from how long the recording is */
function follow(m, text) {
  m.box.classList.add("now"); let start = 0, len = 0, told = false; const sum = m.words.reduce((a, w) => a + w.w, 0), mark = (i) => m.words.forEach((w, j) => w.el.classList.toggle("on", j === i)), guess = 260 + text.length * 68, born = performance.now();
  if (K.hearing) K.hearing((h) => { if (h.s) { start = performance.now() + 40; len = h.s * 1000 - 120; } else if (h.at >= 0) { told = true; let i = 0; m.words.forEach((w, j) => { if (w.at <= h.at) i = j; }); mark(i); } else if (h.start) { start = performance.now(); len = guess; } });
  clearInterval(tick); tick = setInterval(() => { if (told) { clearInterval(tick); return; } const now = performance.now(); if (!start && (!K.hearing || now - born > 2800)) { start = now; len = guess; } if (!start) return; let q = Math.max(0, Math.min(.999, (now - start) / len)) * sum, i = 0; while (i < m.words.length - 1 && q >= m.words[i].w) q -= m.words[i++].w; mark(i); }, 70);
}

// ------------------------------------------------------------------ the last page
const LIKED = ["That was lovely!", "Again, again!", "I liked the ending."];
function theEnd() {
  const said = aloud; stopAloud(); mode = "end"; delete D.at[B.id]; D.last = B.id; K.save(); const v = visitors(), b = B, next = v[0];
  box.innerHTML = `<div class="lb"><div class="lb-title end"><div class="lb-stage"><svg class="lb-bg" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${R(-2, -2, 404, 264, "#2f7f86", 0)}${each(8, (i) => R(i * 54, -2, 3, 264, "#2a7279", 0))}${glow(200, 90, 210, "#ffe7a3", .85)}${rug(200, 232, 190, "#e0688a")}</svg><div class="lb-pals">${v.length ? v.map((c, i) => `<figure>${K.charSvg({...c, ...FEEL.ha, a: i ? c.a : "book", ai: i ? c.ai : {a: "book", c: b.c}}, 100)}<figcaption>${LIKED[i]}</figcaption></figure>`).join("") : `<figure>${worm("grin")}<figcaption>${LIKED[0]}</figcaption></figure>`}</div></div>
    <div class="lb-side"><h3 tabindex="-1">The end</h3><p class="lb-note" role="status"></p><button type="button" class="lb-go" id="lbBack">${from ? backWords() : "Find another book"}</button>${next ? `<button type="button" class="lb-go two" id="lbNx">${K.esc(next.name)} chooses the next one</button>` : ""}<div class="lb-acts"><button type="button" class="lb-btn" id="lbAgain">Read it again</button>${keepBtn()}</div></div></div></div>`;
  top(); focus("h3"); wireKeep(); $("#lbBack").onclick = leave; $("#lbAgain").onclick = () => titlePage(b); if ($("#lbNx")) $("#lbNx").onclick = () => { from = ""; delete picks[next.id]; room(); chosen(next.id); };
  if (said || K.S.settings.read) say(SAY.end); [523, 659, 784].forEach((f, i) => K.tone(f, .16, .1 + i * .12, "sine", .06));
}
