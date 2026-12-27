/* Inside a shop: the shelf, the other shoppers, the bench where a thing is made the child's own, and the page about one thing. The four shops share all of this. */
import * as G from "./gear.js";
import {hop, bubble, holding} from "./street.js";
import {get as pagesOf, put as putPages, any} from "./pages.js";
const WHY = {
  laptop: ["This one! The keys look like sweets.", "I want to write a story about a snail.", "It has a face! I love it.", "This one matches my shoes."],
  tablet: ["This one! It looks ready to jump.", "I'm going to paint a rainbow on it.", "I like the colours best.", "It fits in my bag!"],
  diary: ["This one! I'll write about today.", "I have lots of secrets to keep.", "It's so pretty!", "I'll draw in mine."],
  kit: ["This one! Let's play school.", "I want to be a teacher too.", "Ooh, this looks fun!", "I'll share it with my class."],
};
const WAND = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 42 28 20" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M32 5l3.500 8 8.500 1-6.500 6 2 8.500L32 24l-7.500 4.500 2-8.500-6.500-6 8.500-1Z" fill="#ffd84a"/></svg>`;
const BOX = `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="18" width="34" height="25" rx="4" fill="#7b5cff"/><rect x="4" y="13" width="40" height="10" rx="3" fill="#9b82ff"/><rect x="20" y="13" width="8" height="30" fill="#ffc531"/><path d="M24 13C16 2 8 6 11 11q3 3 13 2C32 2 40 6 37 11q-3 3-13 2Z" fill="#ffc531" stroke="#d99a10" stroke-width="1.500"/></svg>`;

export function shop(A, el, k) {
  if (!A.SHOPS[k]) return A.go("street"); const S = A.SHOPS[k], kit = k === "kit", who = {...S.who, look: S.look}, ready = G.READY[k].map((x) => ({k, ...x})), folk = A.crowd(3), got = {};
  el.innerHTML = `${A.head(S.sign, "go:street", "The lane")}${A.sayBox(A.fig(who, {arms: "up"}))}
    <div class="lnrow big"><button type="button" class="lnbtn main" data-do="${kit ? "go:corner" : "make"}">${WAND}${kit ? "Play teacher" : "Make my own"}</button><button type="button" class="lnbtn big" data-do="lucky">${BOX}Surprise me</button>${kit ? `<button type="button" class="lnbtn big" data-do="go:teacher">Choose the teacher</button>` : ""}</div>
    <div class="lnshelf"><div class="lngrid wood">${ready.map((it, i) => `<button type="button" class="lncard" data-do="take:${i}"><span class="lnpic">${G.pic(it)}</span><b>${A.esc(G.nameOf(it))}</b></button>`).join("")}</div></div>
    <section><h4>They're shopping too</h4><div class="lnthree">${folk.map((p, i) => `<div class="lnwho ${p.look ? "tall" : ""}" id="lnW${i}"><span class="lnfg">${A.fig(p)}</span><button type="button" class="lnbtn" data-do="let:${i}">Let ${A.esc(p.name || "them")} choose</button></div>`).join("")}</div></section>`;
  A.item = null; A.from = "";
  const start = (it, n) => { A.item = {...JSON.parse(JSON.stringify(it)), k}; A.go("bench", "", {say: n}); };
  A.do = {make: () => { A.chime(); start({s: G.SHAPE[k][0][0], c: S.c === "#6a4be0" ? "#7b5cff" : G.READY[k][0].c, c2: "#ffc531", p: "plain", pc: "#ffffff", ...(k === "laptop" ? {ks: "rainbow", v: "hills", st: "star", sc: "#ffc531"} : k === "tablet" ? {v: "sea", st: "none"} : {cl: "ribbon", pap: "lines", papc: "#fffdf4", stk: []})}, "make"); }, lucky: () => { A.chime(); start(G.lucky(k), "lucky"); }, take: (i) => { A.ding(1); start(ready[+i], "make"); },
    /* someone looks along the shelf and picks for themselves */
    let(i, b) {
      const p = folk[+i], w = el.querySelector("#lnW" + i), cards = [...el.querySelectorAll(".lnshelf .lncard")]; if (got[i] === "busy") return; got[i] = "busy"; b.setAttribute("aria-disabled", "true"); A.say("look"); w.querySelectorAll(".lnhold").forEach((x) => x.remove());
      const n = Math.floor(Math.random() * cards.length), steps = A.calm ? [n] : [Math.floor(Math.random() * cards.length), Math.floor(Math.random() * cards.length), n], mine = Math.random() < .65 || kit ? ready[n] : G.lucky(k);
      steps.forEach((c, j) => A.later(() => { cards.forEach((x, q) => x.classList.toggle("eye", q === c)); A.tone(480 + j * 90, .07); }, 380 + j * 520));
      A.later(() => { cards.forEach((x) => x.classList.remove("eye")); const it = JSON.parse(JSON.stringify({...mine, k})); delete it.d; if (k !== "kit") it.n = String(p.name || "Friend").slice(0, 16); A.D.gave[p.id] = it; tidy(A); A.save(); w.querySelector(".lnfg").insertAdjacentHTML("beforeend", holding(it)); hop(A, w); bubble(A, w, A.pick(WHY[k])); A.chime(); A.say("chose"); got[i] = ""; b.removeAttribute("aria-disabled"); b.textContent = `Let ${p.name || "them"} choose again`; }, 380 + steps.length * 520 + 200);
    }};
  if (A.opt.say) A.say(A.opt.say); else A.say(k);
}
const tidy = (A) => { const k = Object.keys(A.D.gave); if (k.length > 12) delete A.D.gave[k[0]]; };

// ------------------------------------------------------------------ the bench
const TABS = {laptop: [["shape", "Shape"], ["colour", "Colour"], ["pattern", "Pattern"], ["sticker", "Sticker"], ["keys", "Keys"], ["screen", "Screen"], ["name", "Name"]], tablet: [["shape", "Shape"], ["colour", "Colour"], ["pattern", "Pattern"], ["sticker", "Sticker"], ["screen", "Screen"], ["name", "Name"]],
  diary: [["shape", "Shape"], ["colour", "Colour"], ["pattern", "Pattern"], ["stickers", "Stickers"], ["close", "Closing"], ["paper", "Paper"], ["name", "Name"]], kit: [["colour", "Colour"]]};
export function bench(A, el) {
  const it = A.item; if (!it) return A.go("street"); const k = it.k, mine = !!it.id, tabs = TABS[k]; let tab = tabs[0][0], shut = false, open = false, sel = -1, brush = {k: "star", c: "#ffc531", z: 3.200}, busy = false; const typed0 = it.n || "";
  el.innerHTML = `${A.head(mine ? "Change how it looks" : k === "kit" ? A.esc(G.nameOf(it)) : `Make a ${k}`, mine ? `go:thing/${it.id}` : `go:shop/${k}`, mine ? "Back" : A.SHOPS[k].sign)}${A.sayBox()}
    <div class="lnbench"><div class="lnside"><div class="lnshow" id="lnShow"></div><button type="button" class="lnbtn main wide" data-do="keep">${mine ? "Save it" : "This one's mine!"}</button></div>
    <div class="lntools">${tabs.length > 1 ? `<div class="lntabs" role="group" aria-label="What to change"></div>` : ""}<div class="lnpanel"></div></div></div>`;
  const show = el.querySelector("#lnShow"), panel = el.querySelector(".lnpanel"), tabBox = el.querySelector(".lntabs");
  const small = (more) => { const x = {...it, ...more}; return G.pic(x, {open: 1, bare: 0}); }, h = (t) => `<h4>${t}</h4>`;
  const view = () => {
    const placing = k === "diary" && tab === "stickers"; show.innerHTML = placing ? `<div class="lncover" id="lnCover" data-hand="The cover">${G.pic(it, {bare: 1})}${sel >= 0 && it.stk[sel] ? `<i class="lnring" style="left:${pc(it.stk[sel][1], 0)};top:${pc(it.stk[sel][2], 1)}"></i>` : ""}</div>` : `<button type="button" class="lntry" data-do="try" aria-label="${k === "laptop" ? (shut ? "Open it" : "Close it") : k === "kit" ? "Try it" : "Look at it"}">${G.pic(it, {open: shut ? 0 : 1, unlocked: open})}</button>`;
    const c = show.querySelector("#lnCover"); if (c) c.onclick = (e) => { const r = c.getBoundingClientRect(), [x0, y0, w, hh] = [-2, 2, 164, 176]; stamp(x0 + (e.clientX - r.left) / (r.width || 1) * w, y0 + (e.clientY - r.top) / (r.height || 1) * hh); };
  };
  const pc = (v, y) => ((y ? (v - 2) / 176 : (v + 2) / 164) * 100).toFixed(1) + "%";
  const stamp = (x, y) => { it.stk = it.stk || []; if (it.stk.length >= 14) it.stk.shift(); it.stk.push([brush.k, Math.round(Math.max(26, Math.min(130, x))), Math.round(Math.max(22, Math.min(156, y))), brush.z, brush.c]); sel = it.stk.length - 1; A.tone(700, .07); view(); draw(); };
  const P = {
    shape: () => h("Shape") + A.opts("s", G.SHAPE[k], it.s, (s) => small({s, st: "none", stk: [], n: ""}), "wide") + (k === "tablet" ? h("Paint pen") + A.opts("pen", [["1", "With a pen"], ["0", "No pen"]], it.pen === 0 ? "0" : "1", (v) => small({pen: +v}), "wide") : ""),
    colour: () => k === "kit" ? h("Colour") + A.dots("c", it.c, "Colour") : h("Main colour") + A.dots("c", it.c, "Main colour") + h(k === "diary" ? "Ribbons and buttons" : "The other bits") + A.dots("c2", it.c2, "Second colour"),
    pattern: () => h("Pattern") + A.opts("p", G.PATS, it.p || "plain", (p) => window.KQChars.swatch(p, it.c, it.pc), "small") + (it.p && !["plain", "rainbow"].includes(it.p) ? h("Pattern colour") + A.dots("pc", it.pc, "Pattern colour") : ""),
    sticker: () => h("Sticker") + A.opts("st", G.STICKERS, it.st || "none", (s) => s === "none" ? NONE : G.svg(G.sticker(s, it.sc), "-9 -9 18 18"), "small") + h("Sticker colour") + A.dots("sc", it.sc, "Sticker colour"),
    keys: () => h("Keys") + A.opts("ks", G.KEYS, it.ks || "rainbow", (ks) => small({ks, st: "none"}).replace(/viewBox="[^"]*"/, 'viewBox="8 106 184 54"'), "wide"),
    screen: () => h("Picture on the screen") + A.opts("v", [...G.VIEWS, ...(it.d && G.okDots(it.d.dots) ? [["dots", "My dot picture"]] : []), ...(it.d && it.d.ink && it.d.ink.length ? [["ink", "My painting"]] : [])], it.v || "hills", (v) => G.svg(G.screenIn({...it, v}, 120, 80), "0 0 120 80"), "wide pic"),
    stickers: () => { const s = (it.stk || [])[sel]; return `<p class="lnhint">Choose a sticker, then tap the cover, or press Put it on.</p>` + A.opts("bk", G.STICKERS.slice(1), brush.k, (q) => G.svg(G.sticker(q, brush.c), "-9 -9 18 18"), "small") + h("Sticker colour") + A.dots("bc", brush.c, "Sticker colour") + `<p class="lnrow"><button type="button" class="lnbtn" data-do="put">Put it on</button>${(it.stk || []).length ? `<button type="button" class="lnbtn" data-do="off">Take ${s ? "this one" : "the last one"} off</button>` : ""}</p>`
      + (s ? `<div class="lnmove" role="group" aria-label="Move the sticker">${[["l", "Left", "M30 10 14 24 30 38"], ["u", "Up", "M10 30 24 14 38 30"], ["d", "Down", "M10 18 24 34 38 18"], ["r", "Right", "M18 10 34 24 18 38"]].map(([q, n, d]) => `<button type="button" class="lnbtn sq" data-do="mv:${q}" aria-label="${n}"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join("")}<button type="button" class="lnbtn" data-do="mv:s">Smaller</button><button type="button" class="lnbtn" data-do="mv:b">Bigger</button></div>` : ""); },
    close: () => h("How it closes") + A.opts("cl", G.CLOSE, it.cl || "none", (cl) => small({cl, n: "", stk: []}), "wide") + (it.cl === "lock" ? `<p class="lnhint">It's a pretend lock. The key always works, so you can never be locked out.</p>` : "") + `<p class="lnprivate">${PRIVATE}</p>`,
    paper: () => h("Paper") + A.opts("pap", G.PAPER, it.pap || "plain", (p) => G.svg(G.paperIn(p, 110, 80, it.papc), "0 0 110 80"), "wide pic") + h("Paper colour") + A.dots("papc", it.papc || "#fffdf4", "Paper colour", G.PAPER_COLS),
    name: () => `<label class="lnname">What is it called?<input id="lnN" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" value="${A.esc(it.n || "")}" placeholder="${k === "diary" ? "My diary" : k === "laptop" ? "Clicky" : "Tappy"}"></label>${k === "diary" ? `<p class="lnhint">Its name goes on the cover.</p>` : ""}`,
  };
  const draw = () => { if (tabBox) A.paint(tabBox, tabs.map(([t, n]) => `<button type="button" data-do="tab:${t}" aria-pressed="${t === tab}">${n}</button>`).join("")); A.paint(panel, P[tab]()); const n = el.querySelector("#lnN"); if (n) { n.oninput = () => { it.n = n.value.trim().slice(0, 16); view(); }; n.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); n.blur(); A.focus(".lnbtn.main"); } }; } };
  const set = (key, f) => (v) => { it[key] = f ? f(v) : v; A.ding(1); if (key === "ks" || key === "v") shut = false; view(); draw(); };
  A.do = {tab: (t) => { tab = t; A.ding(); sel = -1; shut = false; view(); draw(); if (t === "stickers") A.say("sticker"); if (t === "close" && !A.told) { A.told = 1; A.say("private"); } }, s: set("s"), c: set("c"), c2: set("c2"), p: (p) => { const light = ["#ffffff", "#8fd3ff", "#ffc531"].includes(it.c); if (!it.pc || it.pc === it.c) it.pc = light ? "#d63d6f" : "#ffffff"; set("p")(p); }, pc: set("pc"), st: set("st"), sc: set("sc"), ks: set("ks"), v: set("v"), cl: set("cl"), pap: set("pap"), papc: set("papc"), pen: set("pen", Number),
    bk: (q) => { brush.k = q; A.ding(1); if (it.stk && it.stk[sel]) { it.stk[sel][0] = q; view(); } draw(); }, bc: (c) => { brush.c = c; A.ding(1); if (it.stk && it.stk[sel]) { it.stk[sel][4] = c; view(); } draw(); },
    put: () => { const n = (it.stk || []).length, spots = [[78, 124], [50, 112], [106, 124], [56, 142], [100, 142], [78, 36], [48, 40]]; stamp(...spots[n % spots.length]); }, off: () => { it.stk.splice(sel >= 0 ? sel : it.stk.length - 1, 1); sel = -1; A.low(); view(); draw(); A.focus('[data-do="put"]'); },
    mv: (q) => { const s = it.stk[sel]; if (!s) return; if (q === "l") s[1] = Math.max(26, s[1] - 5); if (q === "r") s[1] = Math.min(130, s[1] + 5); if (q === "u") s[2] = Math.max(22, s[2] - 5); if (q === "d") s[2] = Math.min(156, s[2] + 5); if (q === "s") s[3] = Math.max(1.600, +(s[3] - .4).toFixed(1)); if (q === "b") s[3] = Math.min(5, +(s[3] + .4).toFixed(1)); brush.z = s[3]; A.tone(500, .05); view(); },
    try: () => { if (k === "laptop") { shut = !shut; A.tone(shut ? 300 : 620, .08); } else if (k === "diary" && it.cl === "lock") { open = !open; A.tone(open ? 720 : 420, .08); } else if (k === "kit") { A.part("teach").then((m) => m.act(A, it, show)).catch(() => {}); return; } else A.ding(3); view(); if (!A.calm) { const t = show.querySelector(".lntry"); t.classList.add("lnhop"); } A.focus(".lntry"); },
    async keep() {
      if (busy) return; busy = true; if (it.n && it.n !== typed0 && !await A.kind(it.n)) { busy = false; if (A.view !== "bench") return; it.n = typed0; tab = "name"; view(); draw(); A.say("kind"); A.focus("#lnN"); return; } busy = false; if (A.view !== "bench" || A.item !== it) return; if (!it.n) delete it.n;
      if (mine) { const i = A.D.mine.findIndex((x) => x.id === it.id); if (i >= 0) A.D.mine[i] = {...it, ...(A.D.mine[i].d ? {d: A.D.mine[i].d} : {})}; A.save(); A.chime(); A.go("thing", it.id, {say: "changed"}); return; }
      if (A.D.mine.length >= A.MAX) { A.say("full"); return; } const x = A.fresh(it); A.D.mine.push(x); A.save(); A.kit.fanfare(); A.go("thing", x.id, {say: "yours", party: 1});
    }};
  view(); draw(); if (A.opt.say) A.say(A.opt.say); else A.say("make");
}
const NONE = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="#5a6076" stroke-width="2.500"/><path d="M6.500 17.500l11-11" stroke="#5a6076" stroke-width="2.500"/></svg>`;
export const PRIVATE = "What you write stays on this device. A grown-up who uses it could still see it, and that's okay.";

// ------------------------------------------------------------------ one thing: play with it, take it home, give one to a friend
const USE = {laptop: "Play with it", tablet: "Play with it", diary: "Open my diary", kit: "Play teacher"};
export function thing(A, el, id) {
  const it = A.get(id); if (!it) return A.go("street"); let shut = false, ask = false; const O = A.kit.S.office, desk = it.k === "diary" ? null : O && O.desk && Array.isArray(O.desk.things) ? O.desk.things : null;
  const paint = () => { el.innerHTML = `${A.head(A.esc(G.nameOf(it)), "go:street", "The lane")}${A.sayBox()}<div class="lnone"><button type="button" class="lntry big" data-do="try" aria-label="Look at it">${G.pic(it, {open: shut ? 0 : 1})}</button>
    <div class="lnacts">${ask ? `<p class="lnask">This diary has pages in it. Give it back, and the pages go too.</p><button type="button" class="lnbtn main" data-do="stay">Keep it</button><button type="button" class="lnbtn" data-do="give">Give it back</button>` : `<button type="button" class="lnbtn main" data-do="go:${it.k === "kit" ? "corner" : "use/" + id}">${USE[it.k]}</button><button type="button" class="lnbtn" data-do="house">Take it to my house</button><button type="button" class="lnbtn" data-do="edit">Change how it looks</button><button type="button" class="lnbtn" data-do="go:friend/${id}">Get one for a friend</button>${desk ? `<button type="button" class="lnbtn" data-do="desk">Put it on my office desk</button>` : ""}${it.k === "kit" ? `<button type="button" class="lnbtn" data-do="pack">Put it in my school bag</button>` : ""}<button type="button" class="lnbtn quiet" data-do="give">Give it back to the shop</button>`}</div></div>`; };
  paint();
  A.do = {try: () => { if (it.k === "laptop") shut = !shut; A.tone(shut ? 300 : 620, .08); el.querySelector(".lntry").innerHTML = G.pic(it, {open: shut ? 0 : 1}); if (it.k === "kit") A.part("teach").then((m) => m.act(A, it, el.querySelector(".lnone"))).catch(() => {}); },
    house: () => { if (!A.D.van.includes(id)) A.D.van.push(id); [392, 523, 659].forEach((f, i) => A.tone(f, .12, i * .1)); A.kit.saveNow(); A.kit.go("home"); }, edit: () => { A.ding(1); A.item = JSON.parse(JSON.stringify(it)); A.go("bench"); },
    desk: () => { const key = "lane-" + id; if (desk.some((t) => t[0] === key)) { A.say("desk"); return; } if (desk.length >= 4) { A.say("deskfull"); return; } desk.push([key, it.c]); A.D.out = 1; A.save(); A.chime(); A.say("desk"); },
    pack: () => { const S = A.kit.S, D = S.school = S.school && typeof S.school === "object" ? S.school : {}; D.pack = Array.isArray(D.pack) ? D.pack : []; const key = "lane-" + it.s; if (!D.pack.some((p) => p && p[0] === key)) { if (D.pack.length >= 16) { A.say("packfull"); return; } D.pack.push([key, it.c]); } A.D.out = 1; A.save(); A.chime(); A.say("packed"); },
    stay: () => { ask = false; A.ding(); paint(); A.focus("[data-do^='go:use'],.lnbtn.main"); },
    give: () => { const pages = it.k === "diary" ? pagesOf(A, id) : []; if (!ask && any(pages)) { ask = true; paint(); A.say("wait"); A.focus('[data-do="stay"]'); return; }
      const i = A.D.mine.indexOf(it); A.D.mine.splice(i, 1); A.D.van = A.D.van.filter((x) => x !== id); A.gone = {it, i, pages}; if (it.k === "diary") putPages(A, id, null); A.save(); A.low(); A.go("street", "", {again: "It's back in the shop."}); A.kit.speak("It's back in the shop."); A.focus('[data-do="undo"]'); }};
  if (A.opt.say) A.say(A.opt.say); else A.note(G.nameOf(it) + (/[.!?]$/.test(G.nameOf(it)) ? "" : ".")); if (A.opt.party) A.kit.confetti();
}

// ------------------------------------------------------------------ a friend gets one just like it
export function friend(A, el, id) {
  const it = A.get(id); if (!it) return A.go("street"); const all = A.everyone().slice(0, 30);
  el.innerHTML = `${A.head("Who is it for?", `go:thing/${id}`, "Back")}${A.sayBox()}<div class="lngift" hidden></div><div class="lnopts face" role="group" aria-label="Friends">${all.map((p, i) => `<button type="button" data-do="to:${i}"><span class="lnop">${A.face(p)}</span><b>${A.esc(p.name || "Friend")}</b></button>`).join("")}</div>`;
  A.do = {to: (i) => { const p = all[+i], g = JSON.parse(JSON.stringify(it)); delete g.d; delete g.id; if (it.k !== "kit") g.n = String(p.name || "Friend").slice(0, 16); delete A.D.gave[p.id]; A.D.gave[p.id] = g; tidy(A); A.save(); const b = el.querySelector(".lngift"); b.hidden = false; b.innerHTML = `<div class="lnwho ${p.look ? "tall" : ""}"><span class="lnfg">${A.fig(p, {arms: "up"})}${holding(g)}</span><p>${A.esc(p.name || "Your friend")} has one too now. You keep yours!</p></div>`; hop(A, b); A.chime(); A.say("gift"); try { b.scrollIntoView({block: "nearest", behavior: A.calm ? "auto" : "smooth"}); } catch (e) {} }};
  A.say("who");
}
