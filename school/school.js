/* The school in My World. A child names it, designs its look, makes the school clothes and a bag, packs it, and goes to class, lunch and the playground with their characters.
   It's a place to play, not a test: nothing is marked, counted, timed or locked, and whatever a child brings (or forgets) is fine.
   Flat drawings only, so the older iPad stays quick. How other places can open the school or add to it is in README.md.
   One click listener on the root runs every button: data-do="name:argument" calls the scene's own do.name(argument), or one of the shared ones here. */
import * as T from "./things.js";
import {ready} from "./ready.js";
import {klass, art as picture} from "./class.js";
import {lunch, play} from "./play.js";

const C = window.KQChars, $ = (s, r = document) => r.querySelector(s);
const SCENES = {gate, ready, class: klass, lunch, play};
const NAV = [["gate", "School", (D) => T.box(`<path d="M50 10L92 40H8Z" fill="${D.c}"/><rect x="14" y="40" width="72" height="50" rx="4" fill="${D.wall}"/><path d="M40 90V66a10 10 0 0 1 20 0V90Z" fill="${D.c2}"/><rect x="21" y="50" width="13" height="14" rx="3" fill="#bfe6ff"/><rect x="66" y="50" width="13" height="14" rx="3" fill="#bfe6ff"/><circle cx="50" cy="28" r="6" fill="#fff"/>`)],
  ["ready", "Get ready", (D) => T.bagSvg(D.bag)],
  ["class", "Class", () => T.box(`<rect x="8" y="14" width="84" height="56" rx="6" fill="#a8683a"/><rect x="14" y="20" width="72" height="44" rx="3" fill="#24604a"/><path d="M24 50Q34 26 44 42T64 38T78 32" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M30 70L22 92M70 70L78 92" stroke="#a8683a" stroke-width="7" stroke-linecap="round"/>`)],
  ["lunch", "Lunch", (D) => T.thingSvg("lunchbox", lunchCol(D))],
  ["play", "Play", () => T.box(`<path d="M14 90V26M30 90V26M14 42H30M14 58H30M14 74H30" stroke="#2b3a7a" stroke-width="6" stroke-linecap="round"/><path d="M26 26H42Q50 26 54 38L66 72Q70 82 84 82H94" fill="none" stroke="#e84a2f" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 26Q50 26 54 38L66 72Q70 82 84 82H94" fill="none" stroke="#ff9d7d" stroke-width="4" stroke-linecap="round"/>`)]];
const lunchCol = (D) => (D.pack.find((p) => p[0] === "lunchbox") || [])[1];
export const WALLS = ["#fff0d2", "#ffd9c4", "#f3b89b", "#d3ecff", "#d8f3dc", "#e7ddff", "#ffd8e8", "#ffffff"];
export const KINDS = [["big", "Big school"], ["tree", "Treehouse"], ["castle", "Castle"], ["space", "Space dome"]];

let A = null, near = [];
const list = (x) => Array.isArray(x) ? x : [], obj = (x) => x && typeof x === "object" && !Array.isArray(x) ? x : {};

/* the save: S.school. Everything may be missing, so every part is checked */
/* the drawings on the wall, for My things */
const pictures = (kit, l) => { if (kit.pics) kit.pics(l.map((p) => [p, () => picture(p), "My picture"])); };
function data(kit) {
  const S = kit.S, D = S.school = obj(S.school), def = (k, v) => { if (D[k] === undefined || D[k] === null) D[k] = v; };
  def("name", `${kit.P && kit.P.name ? kit.P.name + "'s" : "Our"} School`); D.name = String(D.name).slice(0, 24);
  def("kind", "big"); D.c = C.okCol(D.c, "#1f8fd6"); D.c2 = C.okCol(D.c2, "#ffc531"); D.wall = C.okCol(D.wall, WALLS[0]);
  D.badge = {sh: "shield", c: "#ffc531", c2: "#ffffff", stk: "star", sc: "#d63d6f", ...obj(D.badge)};
  if (!D.u || !D.u.d) D.u = T.startUniform("polo", D.c, D.c2); D.u.x = obj(D.u.x);
  def("all", 1); D.bag = {k: "backpack", c: "#7b5cff", c2: "#ffc531", pat: "plain", pc: "#ffffff", stk: "none", sc: "#ffffff", ch: "none", cc: "#ff7ab8", ...obj(D.bag)};
  D.pack = list(D.pack).filter((p) => Array.isArray(p) && T.thing(p[0])); D.lunch = list(D.lunch).filter(T.food); D.mates = list(D.mates); D.wallArt = list(D.wallArt); D.board = list(D.board); D.paper = {bg: "#fffdf4", ...obj(D.paper)}; D.paper.ink = list(D.paper.ink);
  return D;
}

/* one open visit */
function make(box, kit) {
  const D = data(kit), timers = new Set(), visit = obj(window.KQSchoolVisit); window.KQSchoolVisit = null;
  pictures(kit, D.wallArt); const a = A = {kit, D, T, C, box, scene: "", do: {}, meNow: "", visit, calm: kit.calm, esc: kit.esc,
    later(fn, ms) { const t = setTimeout(() => { timers.delete(t); if (kit.alive() && A === a) fn(); }, ms); timers.add(t); return t; },
    stop() { timers.forEach(clearTimeout); timers.clear(); },
    save: () => kit.save(), tone: kit.tone, ding: (n = 0) => kit.tone(620 + n * 70, .09), chime: () => [660, 880].forEach((f, i) => kit.tone(f, .16, i * .1)),
    /* words for a screen reader, and out loud if the Sounds setting reads things out */
    tell(words, aloud = true) { const l = $(".slive", box); if (l) { l.textContent = ""; a.later(() => { l.textContent = words; }, 30); } if (aloud) kit.speak(words); },
    everyone: () => [...kit.chars(), ...list(obj(kit.S.kin).own), ...near, ...kit.friends],
    person: (id) => a.everyone().find((x) => x.id === id) || T.TEACHERS.find((x) => x.id === id) || null,
    name: (id) => (a.person(id) || {}).name || "Friend",
    me: () => { const S = kit.S, ch = obj(obj(kit.P).avatar).ch, own = kit.chars(); return [a.meNow, D.me, obj(S.kin).me, ch, own.length && own[own.length - 1].id, kit.friends[6] && kit.friends[6].id, kit.friends[0].id].find((id) => id && a.person(id)); },
    teacher: () => a.person(D.teach) ? D.teach : "t-olive",
    /* five classmates: the ones the child picked, then family and other characters, then friends. Never the child's own character or the teacher twice. */
    mates() { const not = [a.me(), a.teacher()], out = []; const add = (id) => { if (out.length < 5 && !not.includes(id) && !out.includes(id) && a.person(id)) out.push(id); };
      D.mates.forEach(add); if (visit.kids) visit.kids.slice(1).forEach(add); if (!D.picked) { list(obj(kit.S.kin).own).forEach((x) => add(x.id)); kit.chars().forEach((x) => add(x.id)); } kit.friends.forEach((x) => add(x.id)); return out; },
    /* a picture of someone at school. o: {bag, arms, own (their own clothes), nohat} */
    look(id, o = {}) {
      const p = a.person(id); if (!p) return ""; const uni = !o.own && !T.TEACHERS.some((t) => t.id === id) && id !== a.teacher() && (D.all || id === a.me()), x = uni ? D.u.x : {}, c = {...p};
      if (uni) { c.o = "mine"; c.mk = D.u.d; const I = C.ITEMS[c.a]; if (!I || I.on === "hand" || I.on === "body" || (x.hat && x.hat !== "none" && !o.nohat && !["glasses", "hearts"].includes(c.a))) c.a = "none"; }
      if (o.e) c.e = o.e;
      return T.dressSvg(kit.charSvg(c, 100, o.arms ? {arms: "up"} : undefined), {...x, hat: o.nohat ? "none" : x.hat, badge: uni ? D.badge : null, bag: o.bag ? (id === a.me() ? D.bag : T.bagFor(id)) : null, noLegs: p.l === "tail", extra: o.extra}, uni ? D.u.d : null); },
    face: (id) => { const p = a.person(id); return p ? kit.charSvg(p, "face") : ""; },
    go, nav, paint, stage, actor, bubble, hop, dots, opts, pats, sheet, neighbours, redraw: () => go(a.scene, 1),
  };
  return a;
}

// ------------------------------------------------------------------ drawing the page
/* swaps the inside of an element, and keeps the keyboard's place and how far lists were scrolled */
function paint(el, html) {
  const f = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset.do : null, rolls = [...el.querySelectorAll("[data-roll]")].map((x) => [x.dataset.roll, x.scrollLeft, x.scrollTop]);
  el.innerHTML = html;
  rolls.forEach(([k, l, t]) => { const x = el.querySelector(`[data-roll="${k}"]`); if (x) { x.scrollLeft = l; x.scrollTop = t; } });
  if (f) { const b = [...el.querySelectorAll("[data-do]")].find((x) => x.dataset.do === f); if (b) b.focus({preventScroll: true}); }
}
const theme = (D) => `--s:${D.c};--son:${T.onCol(D.c)};--sd:${T.deep(D.c)};--s2:${D.c2};--s2on:${T.onCol(D.c2)}`;
function frame() {
  A.box.innerHTML = `<div class="sch" style="${theme(A.D)}"><nav class="snav" aria-label="Places in the school"></nav><div class="sroom"></div><p class="slive" aria-live="polite" role="status"></p></div>`;
  const root = $(".sch", A.box); root.onclick = (e) => {
    const b = e.target.closest("[data-do]"); if (!b || b.disabled || !root.contains(b)) return; const [k, ...rest] = b.dataset.do.split(":"), v = rest.join(":");
    const fn = A.do[k] || SHARED[k]; if (fn) fn(v, b, e); };
  A.root = root;
}
function nav() { A.root.setAttribute("style", theme(A.D)); paint($(".snav", A.root), NAV.map(([k, n, art]) => `<button type="button" data-do="go:${k}"${k === A.scene ? ' aria-current="page"' : ""}><span class="snic">${art(A.D)}</span><b>${n}</b></button>`).join("")); }
function go(k, same) {
  if (!SCENES[k]) k = "gate"; A.stop(); A.kit.hush(); A.do = {}; const was = A.scene; A.scene = k; if (!$(".sch", A.box)) frame(); nav();
  const room = $(".sroom", A.root); room.className = "sroom s-" + k; SCENES[k](A, room, same ? "" : was);
  if (!same) try { if (scrollY > 90) A.root.scrollIntoView({block: "start"}); } catch (e) {}
}
const SHARED = {go: (k) => { A.ding(2); go(k); }, close: () => closeSheet()};

/* a picture of a room, 400 across and 300 down, with people and things on it that can be tapped */
function stage(bg, more = "", label = "") { return `<div class="sstage"><svg class="sbg" viewBox="0 0 400 300" role="img" aria-label="${A.esc(label)}">${bg}</svg>${more}</div>`; }
/* someone standing at x, y (their feet). w is how wide the picture is, in the same units */
function actor(id, x, y, o = {}) {
  const w = o.w || 62, h = w * 1.36, top = y - h * .985;
  return `<button type="button" class="sact ${o.cls || ""}" data-do="${o.do || "kid"}:${id}" data-who="${id}" aria-label="${A.esc(o.label || A.name(id))}"${o.on !== undefined ? ` aria-pressed="${!!o.on}"` : ""} style="left:${((x - w / 2) / 4).toFixed(2)}%;top:${(top / 3).toFixed(2)}%;width:${(w / 4).toFixed(2)}%;z-index:${o.z || Math.round(y)}"><span class="sfig">${o.html || A.look(id, o)}</span>${o.tag ? `<i class="stag">${A.esc(o.tag)}</i>` : ""}</button>`;
}
const who = (id) => [...A.root.querySelectorAll(".sact")].find((x) => x.dataset.who === id);
function hop(id, cls = "hop") { const el = typeof id === "string" ? who(id) : id, f = el && ($(".sfig", el) || el); if (!f || A.calm) return; f.classList.remove("hop", "wig", "spin"); void f.offsetWidth; f.classList.add(cls); }
/* a few words above someone's head */
function bubble(id, words, ms = 2200) {
  const st = $(".sstage", A.root), el = typeof id === "string" ? who(id) : id; if (!st || !el) return; st.querySelectorAll(".sbub").forEach((x) => x.remove());
  const b = document.createElement("span"); b.className = "sbub"; b.setAttribute("aria-hidden", "true"); b.textContent = words; st.append(b);
  const x = parseFloat(el.style.left) + parseFloat(el.style.width) / 2, half = st.clientWidth ? b.offsetWidth / st.clientWidth * 50 + 1 : 20; b.style.left = Math.max(half, Math.min(100 - half, x)) + "%"; b.style.top = Math.max(16, parseFloat(el.style.top) + 1) + "%";
  A.later(() => b.remove(), ms + words.length * 45);
}

// ------------------------------------------------------------------ the choosers every room shares
/* a row of colours. The chosen one has a tick as well as a ring. */
function dots(act, on, cols = T.COLS, name = "") { return `<div class="sdots" role="group" aria-label="${A.esc(name || "Colours")}">${cols.map((c) => `<button type="button" data-do="${act}:${c}" aria-pressed="${on === c}" aria-label="${T.COL_NAMES[c] || "Colour"}" style="--c:${c};--t:${T.onCol(c)}"><i>${on === c ? T.box(`<path d="M24 52L43 70L77 32" fill="none" stroke="var(--t)" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`) : ""}</i></button>`).join("")}</div>`; }
const opts = (act, items, on, art, cls = "") => `<div class="sopts ${cls}" role="group">${items.map(([k, n]) => `<button type="button" data-do="${act}:${k}" aria-pressed="${on === k}"><span class="sop">${art(k)}</span><b>${A.esc(n)}</b></button>`).join("")}</div>`;
const pats = (act, on, col, pc) => opts(act, C.PATS.map((p) => [p, T.PAT_NAMES[p] || p]), on, (p) => C.swatch(p, col, pc), "small");

/* a panel over the room. Focus goes in, and goes back to the button that opened it. */
let back = null;
function sheet(title, html, dos = {}) {
  const old = $(".ssheet", A.root), fresh = !old; if (fresh) back = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.do : null;
  Object.assign(A.do, dos); const inner = `<div class="sshead"><h3 id="sshT" tabindex="-1">${A.esc(title)}</h3><button type="button" class="sbtn" data-do="close">Done</button></div><div class="ssbody" data-roll="sheet">${html}</div>`;
  if (!fresh) return paint(old, inner);
  const d = document.createElement("section"); d.className = "ssheet"; d.setAttribute("aria-labelledby", "sshT"); d.innerHTML = inner; A.root.append(d); A.root.classList.add("sheeted"); d.onkeydown = (e) => { if (e.key === "Escape") closeSheet(); };
  $("h3", d).focus({preventScroll: true}); try { A.root.scrollIntoView({block: "start"}); } catch (e) {}
}
function closeSheet() { const d = $(".ssheet", A.root); if (!d) return; d.remove(); A.root.classList.remove("sheeted"); A.save(); const b = back; back = null; A.redraw(); if (b) { const e = [...A.root.querySelectorAll("[data-do]")].find((x) => x.dataset.do === b); if (e) e.focus({preventScroll: true}); } }

/* the neighbours live in the house files, which are only fetched if a child wants to ask them to school */
async function neighbours() { if (near.length || !A.kit.neighbours) return near; const N = await A.kit.neighbours(); near = Object.entries(N || {}).map(([id, p]) => ({...p, id})); return near; }

// ------------------------------------------------------------------ the school from outside
export function building(D, k = D.kind) {
  const c = D.c, c2 = D.c2, w = D.wall, d = C.shade(c, .76), wd = C.shade(w, .86), win = (x, y, s = 24, h = s) => `<rect x="${x}" y="${y}" width="${s}" height="${h}" rx="4" fill="#fff"/><rect x="${x + 2.500}" y="${y + 2.500}" width="${s - 5}" height="${h - 5}" rx="2.500" fill="#a9dcfb"/><path d="M${x + 4} ${y + h - 6}L${x + s - 8} ${y + 4}" stroke="#fff" stroke-width="3" opacity=".6"/>`;
  const door = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0V-38Q-22 -56 0 -56Q22 -56 22 -38V0Z" fill="${C.shade(c2, .72)}"/><path d="M-18 0V-37Q-18 -52 -1 -52V0ZM1 0V-52Q18 -52 18 -37V0Z" fill="${c2}"/><circle cx="-5" cy="-22" r="2.200" fill="${d}"/><circle cx="5" cy="-22" r="2.200" fill="${d}"/><path d="M-28 0H28V5H-28Z" fill="#cdbfa8"/></g>`;
  const bell = (x, y) => `<g class="sbell"><path d="M${x - 9} ${y + 9}Q${x - 7} ${y - 9} ${x} ${y - 10}Q${x + 7} ${y - 9} ${x + 9} ${y + 9}Z" fill="#ffc531" stroke="#c98f1a" stroke-width="1.500"/><circle cx="${x}" cy="${y + 11}" r="3" fill="#c98f1a"/></g>`;
  const flag = (x, y) => `<path d="M${x} ${y}V${y - 34}" stroke="#8a90a8" stroke-width="3" stroke-linecap="round"/><path class="sflag" d="M${x + 1} ${y - 33}Q${x + 12} ${y - 38} ${x + 22} ${y - 32}T${x + 40} ${y - 32}V${y - 14}Q${x + 30} ${y - 9} ${x + 22} ${y - 14}T${x + 1} ${y - 14}Z" fill="${c2}"/>`;
  const crest = (x, y, s) => T.badgeIn(D.badge, x, y, s);
  if (k === "tree") return `<path d="M176 216Q186 160 178 110H226Q216 160 230 216Z" fill="#8d5a33"/><path d="M186 216Q194 160 190 110H198Q200 170 200 216Z" fill="#7a4a26"/><g fill="#2f8a56"><circle cx="110" cy="92" r="46"/><circle cx="292" cy="92" r="46"/><circle cx="200" cy="58" r="58"/></g><g fill="#4fae66"><circle cx="126" cy="70" r="34"/><circle cx="276" cy="70" r="34"/><circle cx="200" cy="38" r="38"/></g><rect x="92" y="140" width="216" height="10" rx="4" fill="#b98556"/><rect x="124" y="84" width="152" height="58" rx="4" fill="${w}"/><path d="M112 88L200 40L288 88Z" fill="${c}"/><path d="M112 88L200 40L288 88L280 90L200 48L120 90Z" fill="${d}"/>${win(134, 98)}${win(240, 98)}<g transform="translate(200 141) scale(.72)">${door(0, 0)}</g><path d="M96 140V122M118 140V122M282 140V122M304 140V122M94 122H120M280 122H306" stroke="#b98556" stroke-width="4" stroke-linecap="round"/><path d="M240 150V216M262 150V216M240 164H262M240 180H262M240 196H262" stroke="#b98556" stroke-width="4" stroke-linecap="round"/>${crest(200, 68, .95)}${bell(150, 158)}${flag(286, 86)}`;
  if (k === "castle") return `<rect x="104" y="96" width="192" height="120" fill="${w}"/><path d="M104 100V84H122V94H140V84H158V94H176V84H194V94H206V84H224V94H242V84H260V94H278V84H296V100Z" fill="${wd}"/>${[[78, 46], [276, 46]].map(([x, W]) => `<rect x="${x}" y="78" width="${W}" height="138" fill="${w}"/><rect x="${x}" y="78" width="${W}" height="9" fill="${wd}"/><path d="M${x - 7} 80L${x + W / 2} 42L${x + W + 7} 80Z" fill="${c}"/><path d="M${x + W / 2} 42L${x + W + 7} 80H${x + W / 2 + 8}Z" fill="${d}"/>`).join("")}${win(89, 104)}${win(287, 104)}${win(89, 156)}${win(287, 156)}${win(138, 118)}${win(238, 118)}${door(200, 216, 1.15)}${crest(200, 122, 1.3)}${flag(101, 44)}${flag(299, 44)}`;
  if (k === "space") return `<ellipse cx="200" cy="216" rx="150" ry="10" fill="#c3c9dc"/><path d="M62 216Q62 128 124 128Q186 128 186 216Z" fill="${w}"/><path d="M214 216Q214 128 276 128Q338 128 338 216Z" fill="${w}"/><path d="M112 216Q112 70 200 70Q288 70 288 216Z" fill="${w}"/><path d="M118 168Q128 78 200 70Q272 78 282 168Q200 148 118 168Z" fill="${c}"/><path d="M200 70Q272 78 282 168Q250 159 226 157Q236 100 200 70Z" fill="${d}"/><g fill="#a9dcfb" stroke="#fff" stroke-width="4"><circle cx="88" cy="176" r="13"/><circle cx="312" cy="176" r="13"/><circle cx="146" cy="186" r="12"/><circle cx="254" cy="186" r="12"/></g>${door(200, 216, .95)}${crest(200, 118, 1.35)}<path d="M200 70V46" stroke="#8a90a8" stroke-width="4"/><circle cx="200" cy="42" r="7" fill="${c2}"/>${bell(276, 116)}${flag(124, 130)}`;
  return `<rect x="64" y="122" width="272" height="94" rx="3" fill="${w}"/><path d="M52 126L78 94H322L348 126Z" fill="${c}"/><path d="M52 126L56 121H344L348 126Z" fill="${d}"/><rect x="150" y="88" width="100" height="128" fill="${w}"/><path d="M138 92L200 44L262 92Z" fill="${c}"/><path d="M138 92L200 44L262 92L254 94L200 53L146 94Z" fill="${d}"/><rect x="184" y="22" width="32" height="30" rx="3" fill="${w}"/><path d="M178 26L200 8L222 26Z" fill="${c}"/>${bell(200, 38)}${[76, 112, 264, 300].map((x) => win(x, 138, 26, 32)).join("")}${win(160, 122, 20)}${win(220, 122, 20)}${door(200, 216, 1.05)}${crest(200, 78, 1.05)}<path d="M64 200H150M250 200H336" stroke="${wd}" stroke-width="5"/>${flag(330, 94)}`;
}
const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="1" rx="22" ry="4" fill="#1d2340" opacity=".12"/><rect x="-5" y="-30" width="10" height="30" rx="3" fill="#8d5a33"/><circle cx="-13" cy="-38" r="17" fill="#2f8a56"/><circle cx="13" cy="-38" r="17" fill="#2f8a56"/><circle cx="0" cy="-54" r="20" fill="#4fae66"/><circle cx="-7" cy="-60" r="6" fill="#7ccb8a"/></g>`;
export const outdoors = (more, ground = "#8fd07c") => `<rect width="400" height="300" fill="#bfe6ff"/><circle cx="352" cy="40" r="19" fill="#ffd45c"/><g fill="#fff"><g class="sdrift"><circle cx="52" cy="44" r="12"/><circle cx="68" cy="37" r="16"/><circle cx="86" cy="45" r="11"/><rect x="42" y="42" width="54" height="13" rx="6.500"/></g></g><path d="M0 176Q80 142 170 168T400 150V300H0Z" fill="#a9dc93"/><path d="M0 206Q200 194 400 206V300H0Z" fill="${ground}"/>${more}`;
const bus = (D) => T.box(`<rect x="4" y="16" width="152" height="60" rx="13" fill="#ffc531"/><rect x="4" y="52" width="152" height="9" fill="#2b3a7a"/>${[14, 45, 76].map((x) => `<rect x="${x}" y="25" width="25" height="20" rx="5" fill="#d9f1ff"/>`).join("")}<path d="M112 24H140Q149 24 150 34L151 45H112Z" fill="#d9f1ff"/><rect x="106" y="24" width="3" height="50" fill="#e0a61a"/><rect x="150" y="60" width="8" height="7" rx="3" fill="#fff3c4"/><circle cx="38" cy="77" r="13" fill="#1d2340"/><circle cx="38" cy="77" r="5.500" fill="#cfd5e6"/><circle cx="124" cy="77" r="13" fill="#1d2340"/><circle cx="124" cy="77" r="5.500" fill="#cfd5e6"/><rect x="30" y="8" width="70" height="13" rx="5" fill="#fff"/><text x="65" y="18" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="10" fill="#1d2340">SCHOOL</text>`, "0 0 162 92");

const HELLO = ["Hi! You're here!", "Let's play!", "I saved you a seat!", "I like your bag!", "Hello, hello!", "Shall we go in?"];
function gate(A, room, from) {
  const D = A.D, me = A.me(), m = A.mates(), by = A.visit.by && A.person(A.visit.by) ? A.visit.by : "", ride = from === "ready" && A.ride; A.ride = 0;
  const long = D.name.length > 15, sign = `<g><path d="M90 236V262M212 236V262" stroke="#8a90a8" stroke-width="5"/><rect x="${long ? 54 : 74}" y="229" width="${long ? 200 : 156}" height="26" rx="8" fill="${D.c}" stroke="#fff" stroke-width="3"/><text x="${long ? 154 : 152}" y="247" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="${long ? 13 : 16}" fill="${T.onCol(D.c)}">${A.esc(D.name)}</text></g>`;
  const bg = outdoors(`${tree(34, 214, 1)}${tree(372, 214, 1.050)}${building(D)}<path d="M172 216H228L262 300H138Z" fill="#eadcc0"/><rect y="272" width="400" height="28" fill="#8a90a8"/><path d="M10 286H50M80 286H120M150 286H190M220 286H260M290 286H330M360 286H400" stroke="#fff" stroke-width="3"/>${sign}`);
  room.innerHTML = stage(bg, `${actor(m[0], 36, 270, {w: 58, bag: 1})}${actor(m[1], 362, 270, {w: 58, bag: 1})}${by ? actor(by, 312, 280, {w: 72, own: 1, z: 280}) : ""}${actor(me, by ? 248 : 284, 292, {w: 74, bag: 1, z: 292, cls: ride ? "off" : ""})}${ride ? `<span class="sbus" aria-hidden="true">${bus(D)}</span>` : ""}`, `${D.name}, from outside`)
    + `<div class="sside"><button type="button" class="sbtn main" data-do="go:class">Go to class</button><div class="spair"><button type="button" class="sbtn" data-do="who">Who's going?</button><button type="button" class="sbtn" data-do="change">Change the school</button></div></div>`;
  const hi = (id, w) => { hop(id); bubble(id, w); A.ding(3); };
  A.do = {kid: (id) => { if (id === by) return hi(id, "Have a lovely day!"); hi(id, id === me ? T.by(id + Date.now(), ["School time!", "I've got my bag!", "Here we go!"]) : T.by(id + Date.now(), HELLO)); }, who: () => whoSheet(), change: () => changeSheet("look")};
  if (ride) { A.tone(330, .2, .1, "square", .05); A.tone(330, .3, .4, "square", .05); A.later(() => { const el = who(me); if (el) el.classList.remove("off"); hi(me, "We're here!"); A.later(() => { const el2 = who(m[0]); if (el2) hi(m[0], `Hi, ${A.name(me)}!`); }, 1700); }, A.calm ? 50 : 1500); }
  else if (by) A.later(() => { hi(by, "Have a lovely day!"); A.tell("Have a lovely day!"); }, 700);
}

// ------------------------------------------------------------------ who goes to the school, and the school's own look
let whoTab = "me";
function whoSheet(first) {
  if (first) whoTab = first; const D = A.D, me = A.me(), m = A.mates(), t = A.teacher(), all = A.everyone(), pool = whoTab === "teach" ? [...T.TEACHERS, ...all.filter((x) => x.id !== me || t === me)] : whoTab === "me" ? all : all.filter((x) => x.id !== me && x.id !== t), on = (id) => whoTab === "me" ? id === me : whoTab === "teach" ? id === t : m.includes(id);
  sheet("Who's going?", `<div class="ssteps three" role="group" aria-label="Choose">${[["me", "I am"], ["class", "My class"], ["teach", "The teacher"]].map(([k, n]) => `<button type="button" data-do="wt:${k}" aria-pressed="${whoTab === k}">${n}</button>`).join("")}</div>
    <p class="shint">${{me: "Pick who you are at school today.", class: "Pick five friends for your class.", teach: "Pick a teacher. Your own characters can teach too!"}[whoTab]}</p>
    <div class="sopts who" role="group">${pool.map((p) => `<button type="button" data-do="pick:${p.id}" aria-pressed="${on(p.id)}"><span class="sop">${A.kit.charSvg(p, "face")}</span><b>${A.esc(p.name)}</b></button>`).join("")}</div>
    ${whoTab !== "teach" && A.kit.neighbours && !near.length ? `<button type="button" class="sbtn" data-do="near">Ask the neighbours too</button>` : ""}`, {
    wt: (k) => { whoTab = k; A.ding(); whoSheet(); },
    near: async (v, b) => { b.disabled = true; b.textContent = "Knocking on doors…"; const a = A; try { await neighbours(); } catch (e) {} if (A !== a || !$(".ssheet", A.root)) return; if (!near.length) { b.disabled = false; b.textContent = "Nobody answered. Try again"; return; } whoSheet(); A.tell("The neighbours can come too.", false); },
    pick: (id) => { A.ding(2);
      if (whoTab === "me") { const was = A.me(); A.meNow = ""; D.me = id; if (D.teach === id) D.teach = ""; if (D.mates.includes(id)) D.mates = D.mates.map((x) => x === id ? was : x); A.tell(`${A.name(id)}. That's who you are today.`); }
      else if (whoTab === "teach") { D.teach = id; if (id === D.me || id === A.me()) { D.teach = id; } D.mates = D.mates.filter((x) => x !== id); A.tell(`${A.name(id)}. Your new teacher!`); }
      else { const now = A.mates(); D.picked = 1; if (now.includes(id)) { D.mates = now.filter((x) => x !== id); D.mates = [...D.mates, ...all.filter((x) => ![...now, me, t].includes(x.id)).slice(0, 1).map((x) => x.id)]; } else D.mates = [id, ...now].slice(0, 5); A.tell(`${A.name(id)}. ${A.mates().includes(id) ? "In your class now!" : "See you another day!"}`); }
      A.save(); whoSheet(); },
  });
}
let lookTab = "look";
function changeSheet(tab) {
  if (tab) lookTab = tab; const D = A.D, B = D.badge, h = (t) => `<h4 aria-level="3">${t}</h4>`;
  const body = lookTab === "look" ? `<label class="sname">School name<input type="text" id="sName" maxlength="24" autocomplete="off" value="${A.esc(D.name)}"></label>${h("Building")}${opts("kind", KINDS, D.kind, (k) => T.box(building(D, k), "44 0 312 222"), "wide")}${h("Walls")}${dots("wall", D.wall, WALLS, "Wall colours")}${h("Main colour")}${dots("c", D.c, T.COLS, "Main colour")}${h("Second colour")}${dots("c2", D.c2, T.COLS, "Second colour")}`
    : `${h("Shape")}${opts("bsh", T.BADGES, B.sh, (k) => T.badgeSvg({...B, sh: k}), "small")}${h("Picture")}${opts("bstk", Object.keys(C.SHAPES).map((k) => [k, k[0].toUpperCase() + k.slice(1)]), B.stk, (k) => T.badgeSvg({...B, stk: k}), "small")}${h("Badge colour")}${dots("bc", B.c)}${h("Edge colour")}${dots("bc2", B.c2)}${h("Picture colour")}${dots("bsc", B.sc)}`;
  const set = (o, k) => (v) => { o[k] = v; A.ding(1); A.save(); nav(); changeSheet(); };
  sheet("My school", `<div class="sprev">${lookTab === "look" ? T.box(building(D), "44 0 312 222") : T.badgeSvg(B)}</div><div class="ssteps" role="group" aria-label="Choose">${[["look", "The building"], ["badge", "The badge"]].map(([k, n]) => `<button type="button" data-do="lt:${k}" aria-pressed="${lookTab === k}">${n}</button>`).join("")}</div>${body}`,
    {lt: (k) => changeSheet(k), kind: set(D, "kind"), wall: set(D, "wall"), c: set(D, "c"), c2: set(D, "c2"), bsh: set(B, "sh"), bstk: set(B, "stk"), bc: set(B, "c"), bc2: set(B, "c2"), bsc: set(B, "sc")});
  const i = $("#sName", A.root); if (i) i.oninput = () => { D.name = i.value.replace(/\s+/g, " ").slice(0, 24).trim() || "Our School"; A.save(); };
}

// ------------------------------------------------------------------ in and out
function css() { if (document.getElementById("scCss")) return Promise.resolve(); return new Promise((ok) => { const l = document.createElement("link"); l.id = "scCss"; l.rel = "stylesheet"; l.href = "school/school.css"; l.onload = l.onerror = ok; document.head.append(l); setTimeout(ok, 1500); }); }
export async function open(box, kit) {
  await css(); if (!kit.alive()) return; if (A) A.stop(); const a = make(box, kit), k = a.visit.scene;
  if (a.visit.kids && a.person(a.visit.kids[0])) a.meNow = a.visit.kids[0];
  a.whoSheet = whoSheet; a.changeSheet = changeSheet; a.who = who; go(SCENES[k] ? k : "gate");
}
window.KQSchool = {close() { if (A) { A.stop(); A = null; } }, go: (k) => A && go(k), get at() { return A && A.scene; }, get A() { return A; }};
