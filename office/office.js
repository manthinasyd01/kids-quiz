/* Apartments and the office, for playing parent. Two places on the map (flats, office) and one small world: home, the lift, out of the door with the kids, the way to school, and a desk at work.
   Nothing here is marked, counted, timed, paid or late, and other people get to choose too. All the people are made up. What a child types stays in their own save on this device.
   things.js draws, grown.js draws grown-ups, day.js is home and the way out, work.js the office. How to add to it: README.md.
   One click listener on the root runs every button: data-do="name:argument" calls the scene's own do.name(argument), or one of the shared ones here. */
import * as O from "./things.js";
import {flats, lift, door, ride, gate} from "./day.js";
import {work, idea, meet, pc, call, stamp, snack, deskSheet} from "./work.js";

const {T, box} = O, C = window.KQChars, $ = (s, r = document) => r.querySelector(s);
const SCENES = {flats, lift, door, ride, gate, work, idea, meet, pc, call, stamp, snack};
const TAB = {ride: "door", gate: "door", idea: "work", meet: "work", pc: "work", call: "work", stamp: "work", snack: "work"};
const NAV = [["flats", "Home", (A) => O.ICON.flats(A.flat())], ["lift", "Lift", () => O.ICON.lift()], ["door", "Go out", () => O.ICON.door()], ["work", "Office", (A) => O.ICON.work(A.D.co)]];
const list = (x) => Array.isArray(x) ? x : [], obj = (x) => x && typeof x === "object" && !Array.isArray(x) ? x : {};
export const pick = (l) => l[Math.floor(Math.random() * l.length)];
let A = null, G = null;

/* the save: S.office. Everything may be missing, so every part is checked */
function data(kit) {
  const S = kit.S, D = S.office = obj(S.office), hex = C.okCol;
  D.co = {n: "", logo: "star", make: "everything", ...obj(D.co)}; D.co.n = String(D.co.n || "Bright Ideas").slice(0, 18); D.co.c = hex(D.co.c, "#7b5cff"); D.co.c2 = hex(D.co.c2, "#ffd23f"); if (!O.LOGOS.includes(D.co.logo)) D.co.logo = "star";
  D.desk = {k: "box", c: "#c98b52", chair: "#e84a2f", wall: "#dff3ea", pat: "plain", pc: "#ffffff", view: "city", floor: "#d9b48a", things: [["photo", "#c98b3c"], ["mug", "#1f8fd6"], ["plant", "#e84a2f"]], ...obj(D.desk)};
  D.desk.things = list(D.desk.things).filter((t) => Array.isArray(t) && O.DESKTHINGS.some((x) => x.id === t[0])).slice(0, 4);
  for (const k of ["kids", "home", "crew", "ideas", "mail"]) D[k] = list(D[k]); D.ideas = D.ideas.filter((x) => x && typeof x === "object").slice(0, 12); D.take = obj(D.take); D.ask = obj(D.ask);
  D.call = String(D.call || "Mum").slice(0, 12); if (!O.RIDES.some((r) => r.id === D.ride)) D.ride = "walk"; D.rc = hex(D.rc, "#e84a2f"); D.cup = hex(D.cup, "#1f8fd6"); return D;
}

function make(boxEl, kit) {
  const D = data(kit), timers = new Set(), S = kit.S;
  const a = A = {kit, D, O, T, C, G, box: boxEl, box1: box, navNow: () => nav(), scene: "", do: {}, mem: {}, calm: kit.calm, esc: kit.esc, pick,
    later(fn, ms) { const t = setTimeout(() => { timers.delete(t); if (kit.alive() && A === a) keeping(fn); }, ms); timers.add(t); return t; },
    stop() { timers.forEach(clearTimeout); timers.clear(); },
    save: () => kit.save(), tone: kit.tone, ding: (n = 0) => kit.tone(620 + n * 70, .09), chime: () => [660, 880].forEach((f, i) => kit.tone(f, .16, i * .1)), song: (l, gap = .2, type = "sine") => l.forEach((f, i) => f && kit.tone(f, gap * 1.1, i * gap, type, .07)),
    /* words for a screen reader, and out loud if the Sounds setting reads things out. shown: when the screen says a bit more, like a name */
    tell(words, shown, aloud = true) { const l = $(".olive", boxEl); if (l) { l.textContent = ""; a.later(() => { l.textContent = shown || words; }, 30); } if (aloud) kit.speak(words); },
    // ---- who's who
    chars: () => [...kit.chars(), ...list(obj(S.kin).own)], person: (id) => id && ([...kit.chars(), ...list(obj(S.kin).own), ...kit.friends].find((x) => x.id === id) || G.person(id)) || null, name: (id) => id === a.me() ? D.call : (a.person(id) || {}).name || "Friend",
    me: () => obj(D.me).id, kids: () => D.kids.filter((id) => a.person(id) && id !== a.me()).slice(0, 4), home: () => D.home.filter((id) => a.person(id) && id !== a.me() && !D.kids.includes(id)).slice(0, 3),
    crew: () => { const out = [], add = (id) => { if (out.length < 3 && a.person(id) && id !== a.me() && !out.includes(id)) out.push(id); }; D.crew.forEach(add); ["g-kofi", "g-amina", "g-suki", "g-joe", "g-lani"].forEach(add); return out; },
    tall: (id) => id === a.me() || /^g-/.test(id) || !!(a.big && a.big.includes(id)) || !D.kids.includes(id) && (D.home.includes(id) || D.crew.includes(id)),
    look: (id) => id === a.me() ? D.me : G.start(a.person(id)),
    /* a picture of someone. Parents, colleagues and neighbours are grown-ups, everyone else is as the child made them */
    fig(id, o = {}) { const p = a.person(id); if (!p) return ""; return a.tall(id) ? G.draw(p, a.look(id), o) : o.dress ? o.dress(p) : kit.charSvg(p, 100, o.arms ? {arms: "up"} : undefined); },
    bust(id, o) { const s = a.fig(id, o); return s.replace(/viewBox="[^"]*"/, () => `viewBox="${a.tall(id) ? "-12 -78 124 104" : "0 -16 100 88"}"`).replace(/overflow="visible"/, "").replace(/ (width|height)="[\d.]+"(?=[^>]*aria-hidden)/g, "").replace("<svg ", `<svg style="overflow:hidden" `); },
    face(id) { const p = a.person(id); if (!p) return ""; return a.tall(id) ? G.draw(p, a.look(id)).replace(/viewBox="[^"]*"/, () => a.look(id).wheels ? `viewBox="14 -42 72 72"` : `viewBox="14 -76 72 72"`) : kit.charSvg(p, "face"); },
    flat, go, nav, paint, stage, actor, spot, bubble, say, hop, dots, opts, pats, sheet, closeSheet, head, family: famSheet, deskSheet: (t) => deskSheet(A, t), redraw: () => go(a.scene, 1), goIn,
  };
  // the first visit: the child's own character is the parent, and the family they already have moves in
  const own = kit.chars(), kin = obj(S.kin), fam = obj(kin.fam), old = ["mum", "dad", "gran", "grandpa", "aunt", "uncle"];
  if (!obj(D.me).id || !a.person(D.me.id)) { const id = [kin.me, obj(obj(kit.P).avatar).ch, own.length && own[own.length - 1].id, "g-lani"].find((x) => x && a.person(x)); D.me = G.start(a.person(id)); }
  if (!D.set) { D.set = 1; const l = Object.keys(fam).filter((id) => id !== a.me() && a.person(id)); D.kids = l.filter((id) => !old.includes(fam[id]) && fam[id] !== "pet").slice(0, 3); D.home = l.filter((id) => old.includes(fam[id])).slice(0, 2); for (const x of [...own.map((c) => c.id), "f_rosie", "f_kai"]) if (D.kids.length < 2 && x !== a.me() && !D.home.includes(x) && !D.kids.includes(x) && a.person(x)) D.kids.push(x); if (!D.home.length) D.home = [a.me() === "g-mateo" ? "g-ingrid" : "g-mateo"]; }
  return a;
}
/* the apartment is an ordinary house, so everything in My house works there */
function flat() { const S = A.kit.S, K = window.KQHouses; let h = list(S.houses).find((x) => x && x.type === "flat"); if (!h) { h = K.fresh("flat"); S.houses = list(S.houses); S.houses.push(h); A.save(); } return h; }
/* walk in: whoever lives here comes too, and everything else stays where the child left it */
function goIn(room) {
  const S = A.kit.S, h = flat(), at = {living: [[62, 78], [40, 84], [78, 86], [24, 82]], kids: [[56, 84], [78, 84], [40, 88], [66, 90]]}; let n = 0, m = 0; h.rooms = obj(h.rooms); for (const r of ["living", "kitchen", "kids", "bedroom", "balcony"]) h.rooms[r] = list(h.rooms[r]);
  const put = (id, r, [x, y]) => { const c = "c:" + id; if (Object.values(h.rooms).some((l) => l.some((t) => t.id === c))) return; for (const o of S.houses) for (const q in obj(o.rooms)) o.rooms[q] = list(o.rooms[q]).filter((t) => t.id !== c); h.rooms[r].push({id: c, x, y, s: 1, f: 0}); };
  put(A.me(), "living", at.living[n++]); A.home().forEach((id) => put(id, "living", at.living[n++ % 4])); A.kids().forEach((id) => put(id, "kids", at.kids[m++ % 4]));
  h.room = room || "living"; S.active = S.houses.indexOf(h); A.save(); A.kit.go("home");
}

// ------------------------------------------------------------------ drawing the page
/* does something that may draw the room again, and gives the keyboard its place back if that button is gone: the same button, one like it, or the main one */
function keeping(fn) {
  const root = A.root, on = document.activeElement, had = root && on && on !== document.body && root.contains(on), key = had && on.dataset.do || ""; fn();
  if (!had || !A || !A.root || !A.root.isConnected || A.root.contains(document.activeElement)) return;
  const area = $(".osheet", A.root) || $(".oroom", A.root) || A.root, l = [...area.querySelectorAll("[data-do]")].filter((x) => !x.disabled), b = key && (l.find((x) => x.dataset.do === key) || l.find((x) => x.dataset.do.split(":")[0] === key.split(":")[0])) || l.find((x) => x.classList.contains("main")) || l[0]; if (b) b.focus({preventScroll: true});
}
/* swaps the inside of an element, and keeps the keyboard's place and how far lists were scrolled */
function paint(el, html) {
  const f = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset.do : null; el.innerHTML = html;
  if (f) { const l = [...el.querySelectorAll("[data-do]")], b = l.find((x) => x.dataset.do === f && !x.disabled) || l.find((x) => x.dataset.do.split(":")[0] === f.split(":")[0]) || l.find((x) => x.classList.contains("main")); if (b) b.focus({preventScroll: true}); }
}
const theme = (D) => `--s:${D.co.c};--sd:${T.deep(D.co.c)}`;
function frame() {
  A.box.innerHTML = `<div class="ofc" style="${theme(A.D)}"><nav class="onav" aria-label="Places"></nav><div class="oroom"></div><p class="olive" aria-live="polite" role="status"></p></div>`;
  const root = A.root = $(".ofc", A.box); root.onclick = (e) => { const b = e.target.closest("[data-do]"); if (!b || b.disabled || !root.contains(b)) return; const [k, ...rest] = b.dataset.do.split(":"), fn = A.do[k] || SHARED[k]; if (fn) keeping(() => fn(rest.join(":"), b, e)); };
}
function nav() { A.root.setAttribute("style", theme(A.D)); const on = TAB[A.scene] || A.scene; paint($(".onav", A.root), NAV.map(([k, n, art]) => `<button type="button" data-do="go:${k}"${k === on ? ' aria-current="page"' : ""}><span class="onic">${art(A)}</span><b>${n}</b></button>`).join("")); }
function go(k, same) {
  if (!SCENES[k]) k = "flats"; A.stop(); A.kit.hush(); A.do = {}; A.big = null; const was = A.scene; A.scene = k; if (!$(".ofc", A.box)) frame(); nav();
  const room = $(".oroom", A.root), f = document.activeElement && room.contains(document.activeElement) ? document.activeElement.dataset.do : ""; room.className = "oroom o-" + k; const h2 = A.box.previousElementSibling && $("h2", A.box.previousElementSibling); if (h2) h2.textContent = (TAB[k] || k) === "work" ? "Office" : "Apartments"; SCENES[k](A, room, same ? "" : was);
  if (f) { const l = [...room.querySelectorAll("[data-do]")], b = l.find((x) => x.dataset.do === f && !x.disabled) || (same ? null : $("h3", room) || l[0]); if (b) b.focus({preventScroll: true}); }
  if (!same) try { if (scrollY > 90) A.root.scrollIntoView({block: "start"}); } catch (e) {}
}
const SHARED = {go: (k) => { A.ding(2); go(k); }, close: () => closeSheet(), fam: (t) => famSheet(t || "me"), desk: (t) => A.deskSheet(t || "desk"), in: (r) => goIn(r)};
const head = (title, to = "work", n = "Office") => `<div class="ohead"><button type="button" class="obtn" data-do="go:${to}"><span aria-hidden="true">‹</span> ${n}</button><h3 tabindex="-1">${A.esc(title)}</h3></div>`;

/* a picture of a room, 400 across and 300 down, with people and things on it that can be tapped */
function stage(bg, more = "", label = "") { return `<div class="ostage"><svg class="obg" viewBox="0 0 400 300" role="img" aria-label="${A.esc(label)}">${bg}</svg>${more}</div>`; }
/* someone standing at x, y (their feet). w is how wide a child would be there: grown-ups come out taller by themselves */
function actor(id, x, y, o = {}) {
  const tall = A.tall(id), W = o.w || 58, w = tall ? W * 1.24 : W, h = o.bust ? w * (tall ? 104 / 124 : .88) : w * (tall ? 198 / 124 : 1.36), top = y - h * (o.bust ? 1 : tall ? .985 : .985);
  return `<button type="button" class="oact ${o.cls || ""}" data-do="${o.do || "hi"}:${id}" data-who="${id}" aria-label="${A.esc(o.label || A.name(id))}"${o.on !== undefined ? ` aria-pressed="${!!o.on}"` : ""} style="left:${((x - w / 2) / 4).toFixed(2)}%;top:${(top / 3).toFixed(2)}%;width:${(w / 4).toFixed(2)}%;height:${(h / 3).toFixed(2)}%;z-index:${o.z || Math.round(y)}"><span class="ofig">${o.bust ? A.bust(id, o) : A.fig(id, o)}</span></button>`;
}
/* a thing on the picture that can be tapped: x, y is its middle at the bottom */
const spot = (act, label, x, y, w, h, html = "", z) => `<button type="button" class="okit" data-do="${act}" aria-label="${A.esc(label)}" style="left:${((x - w / 2) / 4).toFixed(2)}%;top:${((y - h) / 3).toFixed(2)}%;width:${(w / 4).toFixed(2)}%;height:${(h / 3).toFixed(2)}%;z-index:${z || Math.round(y)}">${html}</button>`;
const who = (id) => [...A.root.querySelectorAll(".oact")].find((x) => x.dataset.who === id);
function hop(id, cls = "hop") { const el = typeof id === "string" ? who(id) : id, f = el && ($(".ofig", el) || el); if (!f || A.calm) return; f.classList.remove("hop", "wig"); void f.offsetWidth; f.classList.add(cls); }
/* a few words above someone's head */
function bubble(id, words, ms = 2600) {
  const st = $(".ostage", A.root), el = typeof id === "string" ? who(id) : id; if (!st || !el) return; st.querySelectorAll(".obub").forEach((x) => x.remove());
  const b = document.createElement("span"); b.className = "obub"; b.setAttribute("aria-hidden", "true"); b.textContent = words; st.append(b);
  const x = parseFloat(el.style.left) + parseFloat(el.style.width) / 2, half = st.clientWidth ? b.offsetWidth / st.clientWidth * 50 + 1 : 20; b.style.left = Math.max(half, Math.min(100 - half, x)) + "%"; b.style.top = Math.max(18, parseFloat(el.style.top) - 1) + "%";
  A.later(() => b.remove(), ms + words.length * 50);
}
/* someone says something: a bubble, a hop, a sound and the voice. shown: the same words with a name in */
function say(id, words, shown) { hop(id); bubble(id, shown || words); A.ding(3); A.tell(words, `${A.name(id)}: ${shown || words}`); }

// ------------------------------------------------------------------ the choosers every room shares
function dots(act, on, cols = T.COLS, name = "Colours") { return `<div class="odots" role="group" aria-label="${A.esc(name)}">${cols.map((c) => `<button type="button" data-do="${act}:${c}" aria-pressed="${on === c}" aria-label="${T.COL_NAMES[c] || COLN[c] || "Colour"}" style="--c:${c};--t:${T.onCol(c)}"><i>${on === c ? box(`<path d="M24 52L43 70L77 32" fill="none" stroke="var(--t)" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`) : ""}</i></button>`).join("")}</div>`; }
export const SKINS = ["#fbe0cf", "#f1c39b", "#e0a878", "#d99a6c", "#c68642", "#a86b45", "#8d5a3a", "#6e4429", "#4a2c1b"], HAIRC = ["#1d1512", "#2b1d14", "#5a3a26", "#8a4b22", "#c8662a", "#e0b04f", "#d9dce6", "#8a90a8", "#ff7ab8", "#7b5cff", "#17b3a6"];
const COLN = {"#fbe0cf": "Very light skin", "#f1c39b": "Light skin", "#e0a878": "Light brown skin", "#d99a6c": "Tan skin", "#c68642": "Warm brown skin", "#a86b45": "Brown skin", "#8d5a3a": "Deep brown skin", "#6e4429": "Dark brown skin", "#4a2c1b": "Very dark skin", "#1d1512": "Black", "#2b1d14": "Dark brown", "#5a3a26": "Brown", "#8a4b22": "Chestnut", "#c8662a": "Ginger", "#e0b04f": "Blond", "#d9dce6": "White", "#8a90a8": "Grey", "#dff3ea": "Mint", "#fff0d2": "Cream", "#ffd9c4": "Peach", "#d3ecff": "Pale blue", "#e7ddff": "Pale lilac", "#ffd8e8": "Pale pink", "#d9b48a": "Wood", "#c98b52": "Wood", "#8d5a33": "Dark wood", "#c98b3c": "Gold", "#cfd5e6": "Pale grey", "#8fb58a": "Moss green"};
const opts = (act, items, on, art, cls = "") => `<div class="oopts ${cls}" role="group">${items.map(([k, n]) => `<button type="button" data-do="${act}:${k}" aria-pressed="${Array.isArray(on) ? on.includes(k) : on === k}"><span class="oop">${art(k)}</span><b>${A.esc(n)}</b></button>`).join("")}</div>`;
const pats = (act, on, col, pc) => opts(act, C.PATS.map((p) => [p, T.PAT_NAMES[p] || p]), on, (p) => C.swatch(p, col, pc), "small");

/* a panel over the room. Focus goes in, and goes back to the button that opened it. */
let back = null;
function sheet(title, html, dos = {}) {
  const old = $(".osheet", A.root), fresh = !old; if (fresh) back = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.do : null;
  Object.assign(A.do, dos); const inner = `<div class="oshead"><h3 id="oshT" tabindex="-1">${A.esc(title)}</h3><button type="button" class="obtn" data-do="close">Done</button></div><div class="osbody">${html}</div>`;
  if (!fresh) return paint(old, inner);
  const d = document.createElement("section"); d.className = "osheet"; d.setAttribute("aria-labelledby", "oshT"); d.innerHTML = inner; A.root.append(d); A.root.classList.add("sheeted"); d.onkeydown = (e) => { if (e.key === "Escape") closeSheet(); };
  $("h3", d).focus({preventScroll: true}); try { A.root.scrollIntoView({block: "start"}); } catch (e) {}
}
function closeSheet() { const d = $(".osheet", A.root); if (!d) return; d.remove(); A.root.classList.remove("sheeted"); A.save(); const b = back; back = null; A.redraw(); if (b) { const e = [...A.root.querySelectorAll("[data-do]")].find((x) => x.dataset.do === b); if (e) e.focus({preventScroll: true}); } }
export const tabs = (act, items, on) => `<div class="otabs" role="group" aria-label="Choose">${items.map(([k, n]) => `<button type="button" data-do="${act}:${k}" aria-pressed="${on === k}">${n}</button>`).join("")}</div>`;

// ------------------------------------------------------------------ who's in the family: any character can be the parent, and any mix of people is a family
const CALLS = ["Mum", "Dad", "Mummy", "Daddy", "Amma", "Nanna", "Mama", "Papa", "Grandma", "Grandad"];
const HAIRS = [...C.GIRL_HAIR, ...C.BOY_HAIR];
let famTab = "me", lookTab = "body";
function famSheet(tab) {
  if (tab) famTab = tab; const D = A.D, me = A.me(), L = D.me, p = A.person(me), h = (t) => `<h4 aria-level="3">${t}</h4>`, set = {...p, ...obj(L.set)}, people = !p.t || p.t === "kid", again = () => { A.ding(1); A.save(); famSheet(); }, small = [...A.chars(), ...A.kit.friends], every = [...A.chars(), ...G.PEOPLE, ...A.kit.friends];
  const faces = (l, act, on) => { const big = A.big; A.big = act === "fme" || act === "fhome" ? l.map((x) => x.id) : null; const s = opts(act, l.map((x) => [x.id, x.id === me && act !== "fme" ? x.name : x.name]), on, (id) => A.face(id), "who"); A.big = big; return s; };
  const prev = `<div class="oprev tall">${[me, ...A.home(), ...A.kids()].map((id) => `<span class="${A.tall(id) ? "t" : "k"}">${A.fig(id)}</span>`).join("")}</div>`, one = `<div class="oprev tall">${`<span class="t">${A.fig(me)}</span>`}</div>`;
  const looks = {
    body: () => h("Body") + opts("fb", G.BUILDS.map(([k, n]) => [String(k), n]), String(L.b ?? 1), (k) => G.draw(p, {...L, b: +k}), "tall") + h("Getting about") + opts("fwh", [["0", "On foot"], ["1", "Wheelchair"]], L.wheels ? "1" : "0", (k) => G.draw(p, {...L, wheels: +k}), "tall"),
    face: () => (people ? h("Skin") + dots("fsk", set.c, SKINS, "Skin") + h("Hair") + opts("fh", [["none", "No hair"], ...HAIRS.map((k) => [k, C.HAIR_NAMES[k] || k])], set.h, (k) => A.kit.charSvg({...set, h: k, a: "none"}, "face"), "small face") + h("Hair colour") + dots("fhc", set.hc, HAIRC, "Hair colour") + h("Beard") + opts("fbd", [["none", "None"], ["short", "Short"], ["long", "Long"], ["tash", "Moustache"]], L.beard || "none", (k) => G.draw(p, {...L, beard: k}).replace(/viewBox="[^"]*"/, `viewBox="14 -76 72 72"`), "small face") : "")
      + h("On your head") + opts("fcv", [["none", "Nothing"], ["scarf", "Headscarf"], ["turban", "Turban"]], L.cov || "none", (k) => G.draw(p, {...L, wheels: 0, cov: k}).replace(/viewBox="[^"]*"/, `viewBox="14 -76 72 72"`), "small face") + (L.cov && L.cov !== "none" ? h("Its colour") + dots("fcc", L.cc) : "") + h("Glasses") + opts("fgl", [["none", "None"], ["glasses", "Glasses"]], set.a === "glasses" ? "glasses" : "none", (k) => A.kit.charSvg({...set, a: k}, "face"), "small face"),
    wear: () => h("Work clothes") + opts("fw", G.WEAR, L.w, (k) => G.draw(p, {...L, w: k, wheels: 0}), "tall") + h("Colour") + dots("fc1", L.c1) + h("Second colour") + dots("fc2", L.c2) + h("Pattern") + pats("fpt", L.pat || "plain", C.okCol(L.c1, "#1f8fd6"), L.pc || "#ffffff") + (L.pat && L.pat !== "plain" ? h("Pattern colour") + dots("fpc", L.pc || "#ffffff") : ""),
  };
  const body = famTab === "me" ? `<p class="ohint">Pick who you are. Anyone can be a parent!</p>${one}${faces(every, "fme", me)}`
    : famTab === "look" ? `${one}${tabs("flt", [["body", "Body"], ["face", "Face and hair"], ["wear", "Clothes"]], lookTab)}${looks[lookTab]()}`
    : famTab === "kids" ? `<p class="ohint">Pick up to four children.</p>${prev}${faces(small.filter((x) => x.id !== me), "fkid", D.kids)}`
    : famTab === "home" ? `<p class="ohint">Who else lives with you? Pick up to three.</p>${prev}${faces(every.filter((x) => x.id !== me && !D.kids.includes(x.id)), "fhome", D.home)}`
    : `<p class="ohint">What do your children call you?</p>${one}<div class="ochips" role="group" aria-label="What they call you">${CALLS.map((c) => `<button type="button" class="obtn" data-do="fcall:${c}" aria-pressed="${D.call === c}">${c}</button>`).join("")}</div><label class="oname">Or type it<input type="text" id="oCall" maxlength="12" autocomplete="off" value="${A.esc(D.call)}"></label>`;
  const put = (k, v) => { L[k] = v; again(); }, over = (k, v) => { L.set = {...obj(L.set), [k]: v}; again(); };
  sheet("My family", tabs("fam", [["me", "I am"], ["look", "My look"], ["kids", "My children"], ["home", "At home"], ["call", "My name"]], famTab) + body, {
    flt: (k) => { lookTab = k; A.ding(); famSheet(); }, fam: (k) => { A.ding(); famSheet(k); },
    fme: (id) => { if (id !== me) { const keep = D.me; D.me = G.start(A.person(id)); if (!/^g-/.test(id)) D.me.w = keep.w; D.kids = D.kids.filter((x) => x !== id); D.home = D.home.filter((x) => x !== id); D.crew = D.crew.filter((x) => x !== id); } A.tell("That's you today!", `${A.person(id).name}. That's you today!`); again(); },
    fkid: (id) => { const on = D.kids.includes(id); if (!on && A.kids().length >= 4) { A.tell("Four children is a full house! Tap one to swap."); return; } D.kids = on ? D.kids.filter((x) => x !== id) : [...A.kids(), id]; D.home = D.home.filter((x) => x !== id); again(); },
    fhome: (id) => { const on = D.home.includes(id); if (!on && A.home().length >= 3) { A.tell("That's everyone who fits. Tap one to swap."); return; } D.home = on ? D.home.filter((x) => x !== id) : [...A.home(), id]; again(); },
    fcall: (c) => { D.call = c; again(); }, fb: (k) => put("b", +k), fwh: (k) => put("wheels", +k), fsk: (c) => over("c", c), fh: (k) => over("h", k), fhc: (c) => over("hc", c), fgl: (k) => over("a", k), fbd: (k) => put("beard", k), fcv: (k) => put("cov", k), fcc: (c) => put("cc", c), fw: (k) => put("w", k), fc1: (c) => put("c1", c), fc2: (c) => put("c2", c), fpt: (k) => put("pat", k), fpc: (c) => put("pc", c),
  });
  const i = $("#oCall", A.root); if (i) i.oninput = () => { D.call = i.value.replace(/\s+/g, " ").slice(0, 12).trim() || "Mum"; A.save(); };
}

// ------------------------------------------------------------------ in and out
function css() { if (document.getElementById("ofCss")) return Promise.resolve(); return new Promise((ok) => { const l = document.createElement("link"); l.id = "ofCss"; l.rel = "stylesheet"; l.href = "office/office.css"; l.onload = l.onerror = ok; document.head.append(l); setTimeout(ok, 1500); }); }
const grown = () => window.KQGrown ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement("script"); s.src = "office/grown.js"; s.onload = ok; s.onerror = () => { s.remove(); no(new Error("office")); }; document.head.append(s); });
export async function open(boxEl, kit, start = "flats") {
  await Promise.all([css(), grown()]); if (!kit.alive()) return; G = window.KQGrown; if (A) A.stop(); make(boxEl, kit); const to = window.KQOfficeTo; window.KQOfficeTo = null; go(SCENES[to] ? to : start);
}
window.KQOffice = {close() { if (A) { A.stop(); A = null; } }, go: (k) => A && go(k), get at() { return A && A.scene; }, get A() { return A; }};
