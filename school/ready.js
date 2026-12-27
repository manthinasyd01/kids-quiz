/* Getting ready: the school clothes, the bag, what goes in it, and lunch. */
import * as T from "./things.js";
const C = window.KQChars;
const STEPS = [["clothes", "Clothes"], ["bag", "Bag"], ["pack", "Pack"], ["food", "Lunch"]];
const TABS = {clothes: [["style", "Style"], ["cols", "Colours"], ["pats", "Patterns"], ["tie", "Ties"], ["hat", "Hats and socks"]], bag: [["shape", "Shape"], ["cols", "Colours"], ["pat", "Patterns"], ["stk", "Stickers"], ["charm", "Keyrings"]]};
let step = "clothes", tab = {clothes: "style", bag: "shape"}, ink = "own";
export const BAG_MAX = 16, LUNCH_MAX = 8;

export function ready(A, room) {
  const D = A.D, u = () => D.u, me = A.me(), h = (t) => `<h4 aria-level="3">${t}</h4>`;
  const crop = (svg) => svg.replace(/viewBox="[^"]*" width="[^"]*" height="[^"]*"/, 'viewBox="12 50 76 72"');
  const wearing = (U) => { const p = {...A.person(me), a: "none", o: "mine", mk: U.d}; return crop(T.dressSvg(A.kit.charSvg(p, 100), {...U.x, hat: "none", badge: D.badge, noLegs: p.l === "tail"}, U.d)); };
  const withX = (more) => { const p = {...A.person(me), o: "mine", mk: u().d, a: "none"}; return T.dressSvg(A.kit.charSvg(p, 100), {...u().x, ...more, noLegs: p.l === "tail"}, u().d); };

  // the left side: the child's character by the mirror, or the open bag, or the lunchbox
  const show = () => step === "clothes" ? `<div class="smirror"><span class="sfig">${A.look(me, {bag: 0})}</span></div>`
    : step === "bag" ? `<div class="smirror two"><span class="sbigbag">${T.bagSvg(D.bag)}</span><span class="sfig">${A.look(me, {bag: 1})}</span></div>`
    : step === "pack" ? `<div class="sinbag"><span class="sbigbag">${T.bagSvg(D.bag, {open: 1, peek: D.pack.map(([id, c]) => T.thingSvg(id, c))})}</span></div>`
    : `<div class="sinbag">${lunchBox(D)}</div>`;
  const inside = () => step === "pack" ? chips(D.pack.map(([id, c], i) => [`out:${i}`, T.thingSvg(id, c), T.thing(id).n]), "In your bag", "Your bag is empty. Tap something to pack it.") : step === "food" ? chips(D.lunch.map((id, i) => [`eatout:${i}`, T.foodSvg(id), T.food(id).n]), "In your lunchbox", "Tap a food to pack it.") : "";
  const chips = (l, title, none) => `<div class="sin"><h4 aria-level="3">${title}</h4>${l.length ? `<div class="schips">${l.map(([act, art, n]) => `<button type="button" data-do="${act}" aria-label="Take out: ${A.esc(n)}"><span>${art}</span>${T.box(`<circle cx="50" cy="50" r="46" fill="#1d2340"/><path d="M34 34L66 66M66 34L34 66" stroke="#fff" stroke-width="12" stroke-linecap="round"/>`, undefined, "sx")}</button>`).join("")}</div><p class="shint">Tap one to take it out.</p>` : `<p class="shint">${none}</p>`}</div>`;
  const tabs = (k) => `<div class="stabs" role="group" aria-label="What to change" data-roll="tabs">${TABS[k].map(([t, n]) => `<button type="button" data-do="tab:${t}" aria-pressed="${tab[k] === t}">${n}</button>`).join("")}</div>`;

  const panel = {
    clothes() { const U = u(), d = U.d, x = U.x, t = tab.clothes, skirtless = ["dress", "longdress", "party"].includes(d.top);
      return tabs("clothes") + ({
        style: () => A.opts("uni", T.UNIFORMS.map((q) => [q.id, q.n]), U.k, (k) => wearing(T.startUniform(k, D.c, D.c2)), "clo") + (A.kit.sew ? `<button type="button" class="sbtn" data-do="sew">Draw and stick on them</button>` : ""),
        cols: () => h("Top") + A.dots("uc", d.c, T.COLS, "Top colour") + h("Bottoms") + A.dots("ubc", d.bc, T.COLS, "Bottoms colour") + h("Collar and edges") + A.dots("utr", d.tr, T.COLS, "Collar and edges colour") + h("Shoes") + A.dots("ush", d.sh, T.COLS, "Shoe colour"),
        pats: () => h("Top") + A.pats("up", d.pat, d.c, d.pc) + (d.pat !== "plain" && d.pat !== "rainbow" ? A.dots("upc", d.pc, T.COLS, "Pattern colour") : "") + (skirtless ? "" : h("Bottoms") + A.pats("ubp", d.bpat, d.bc, d.bpc) + (d.bpat !== "plain" && d.bpat !== "rainbow" ? A.dots("ubpc", d.bpc, T.COLS, "Pattern colour") : "")),
        tie: () => A.opts("tie", T.TIES, x.tie || "none", (k) => crop(withX({tie: k, hat: "none"})), "clo") + h("Colour") + A.dots("tc", x.tc, T.COLS, "Tie colour") + h("Second colour") + A.dots("tc2", x.tc2, T.COLS, "Second tie colour"),
        hat: () => h("Hats") + A.opts("hat", T.HATS, x.hat || "none", (k) => withX({hat: k}).replace(/viewBox="[^"]*" width="[^"]*" height="[^"]*"/, 'viewBox="10 -10 80 76"'), "clo") + A.dots("hc", x.hc, T.COLS, "Hat colour") + h("Socks") + A.opts("sock", T.SOCKS, x.sock || "short", (k) => { const s = {short: 38, long: 14, stripy: 14}[k], c = C.okCol(x.socc, "#ffffff"); return T.box(`<path d="M38 ${s}H62V58Q80 64 82 78Q82 86 72 86H46Q38 86 38 76Z" fill="${c}" stroke="#8a90a8" stroke-width="3" stroke-linejoin="round"/>${k === "stripy" ? `<path d="M39 28H61M39 42H61M39 56H61" stroke="${C.okCol(x.tc, "#d63d6f")}" stroke-width="6"/>` : `<path d="M39 ${s + 8}H61" stroke="#cfd5e6" stroke-width="4"/>`}`); }, "small") + A.dots("socc", x.socc, T.COLS, "Sock colour"),
      })[t]() + `<div class="sswitch"><button type="button" role="switch" data-do="all" aria-checked="${!!D.all}"><i></i><b>Everyone wears our school clothes</b></button></div>`; },
    bag() { const b = D.bag; return tabs("bag") + ({
        shape: () => A.opts("bk", T.BAGS, b.k, (k) => T.bagSvg({...b, k}), "clo"),
        cols: () => h("Bag") + A.dots("bagc", b.c, T.COLS, "Bag colour") + h("Pocket and straps") + A.dots("bagc2", b.c2, T.COLS, "Pocket and strap colour"),
        pat: () => A.pats("bpat", b.pat, b.c, b.pc) + (b.pat !== "plain" && b.pat !== "rainbow" ? h("Pattern colour") + A.dots("bpc", b.pc, T.COLS, "Pattern colour") : ""),
        stk: () => A.opts("bs", [["none", "None"], ...Object.keys(C.SHAPES).map((k) => [k, k[0].toUpperCase() + k.slice(1)])], b.stk, (k) => k === "none" ? NONE : C.shape(k, lightOn(b.sc)), "small") + h("Sticker colour") + A.dots("bsc", b.sc, T.COLS, "Sticker colour"),
        charm: () => A.opts("ch", T.CHARMS.map((k) => [k, k === "none" ? "None" : k[0].toUpperCase() + k.slice(1)]), b.ch, (k) => k === "none" ? NONE : C.shape(k, lightOn(b.cc)), "small") + h("Keyring colour") + A.dots("cc", b.cc, T.COLS, "Keyring colour"),
      })[tab.bag](); },
    pack: () => `<h4 aria-level="3">Colour</h4><div class="sdots" role="group" aria-label="Colour for the next thing"><button type="button" class="sany" data-do="ink:own" aria-pressed="${ink === "own"}">As it is</button></div>${A.dots("ink", ink, T.COLS.slice(0, 14), "Colour for the next thing")}${T.GROUPS.map(([g, n]) => h(n) + A.opts("in", T.THINGS.filter((t) => t.g === g).map((t) => [t.id, t.n]), "", (k) => T.thingSvg(k, ink === "own" ? "" : ink), "bare")).join("")}`,
    food: () => A.opts("eat", T.FOODS.map((f) => [f.id, f.n]), "", (k) => T.foodSvg(k), "bare"),
  };
  // things to pack are buttons that do something, not choices, so they carry no "pressed"
  const unpress = (html) => html.replace(/(<button type="button" data-do="(?:in|eat):[^"]*") aria-pressed="false"/g, "$1");

  const draw = () => { const next = STEPS[STEPS.findIndex((s) => s[0] === step) + 1]; A.paint(room, `<div class="ssteps four" role="group" aria-label="Getting ready">${STEPS.map(([k, n], i) => `<button type="button" data-do="step:${k}"${k === step ? ' aria-current="step"' : ""}><i>${i + 1}</i>${n}</button>`).join("")}</div>
    <div class="sready"><div class="sshow">${show()}${inside()}<button type="button" class="sbtn main" data-do="${next ? "step:" + next[0] : "off"}">${next ? "Next: " + next[1].toLowerCase() : "Off to school!"}</button></div><div class="spanel">${unpress(panel[step]())}</div></div>`); };
  const pop = (sel = ".sshow .sfig,.sshow .sbigbag") => { const e = room.querySelector(sel); if (e && !A.calm) { e.classList.remove("hop"); void e.offsetWidth; e.classList.add("hop"); } };
  const set = (get, k) => (v) => { get()[k] = v; A.ding(1); A.save(); draw(); };
  const d = () => u().d, x = () => u().x, b = () => D.bag, n1 = (id) => T.thing(id).n;
  A.do = {
    step: (k) => { step = k; A.ding(2); draw(); A.tell({clothes: "Choose your school clothes.", bag: "Choose your bag.", pack: "What will you take to school?", food: "What would you like for lunch?"}[k]); const c = room.querySelector("[aria-current=step]"); if (c && !room.contains(document.activeElement)) c.focus({preventScroll: true}); },
    tab: (t) => { tab[step] = t; A.ding(); draw(); },
    uni: (k) => { const was = u(), nu = T.startUniform(k, D.c, D.c2); nu.x = {...nu.x, hat: was.x.hat, hc: was.x.hc, hc2: was.x.hc2, sock: was.x.sock, socc: was.x.socc}; D.u = nu; A.chime(); A.save(); draw(); pop(); A.tell((T.UNIFORMS.find((q) => q.id === k) || {}).n); },
    uc: set(d, "c"), ubc: set(d, "bc"), utr: set(d, "tr"), ush: set(d, "sh"), up: set(d, "pat"), upc: set(d, "pc"), ubp: set(d, "bpat"), ubpc: set(d, "bpc"), tie: set(x, "tie"), tc: set(x, "tc"), tc2: set(x, "tc2"), hat: set(x, "hat"), hc: set(x, "hc"), sock: set(x, "sock"), socc: set(x, "socc"),
    all: () => { D.all = D.all ? 0 : 1; A.ding(2); A.save(); draw(); A.tell(D.all ? "Everyone wears our school clothes." : "Friends wear their own clothes."); },
    sew: () => sew(), bk: (k) => { b().k = k; A.chime(); A.save(); draw(); pop(); A.nav(); }, bagc: set(b, "c"), bagc2: set(b, "c2"), bpat: set(b, "pat"), bpc: set(b, "pc"), bs: set(b, "stk"), bsc: set(b, "sc"), ch: set(b, "ch"), cc: set(b, "cc"),
    ink: (c) => { ink = c; A.ding(); draw(); },
    in: (id) => { if (D.pack.length >= BAG_MAX) return A.tell("Your bag is full! Take something out to make room."), full("Your bag is full! Take something out to make room."); const c = ink === "own" ? T.thing(id).c : ink; D.pack.push([id, c]); A.tone(420, .07); A.tone(640, .09, .07); A.save(); draw(); pop(); A.tell(n1(id)); },
    out: (i) => { const p = D.pack.splice(+i, 1)[0]; A.tone(500, .08); A.tone(360, .08, .07); A.save(); draw(); if (p) A.tell(`${n1(p[0])}. Taken out.`, false); keep(); },
    eat: (id) => { if (D.lunch.length >= LUNCH_MAX) return A.tell("Your lunchbox is full! Take something out to make room."), full("Your lunchbox is full! Take something out to make room."); D.lunch.push(id); if (!D.pack.some((p) => p[0] === "lunchbox") && D.pack.length < BAG_MAX) D.pack.push(["lunchbox", T.thing("lunchbox").c]); A.tone(520, .07); A.tone(700, .09, .07); A.save(); draw(); pop(".slb"); A.tell(T.food(id).n); },
    eatout: (i) => { const f = D.lunch.splice(+i, 1)[0]; A.tone(500, .08); A.save(); draw(); if (f) A.tell(`${T.food(f).n}. Taken out.`, false); keep(); },
    off: () => { A.chime(); A.ride = 1; A.go("gate"); },
  };
  const full = (w) => { const p = room.querySelector(".sin .shint"); if (p) { p.textContent = w; p.classList.add("full"); } };
  const keep = () => { if (document.activeElement === document.body || !document.activeElement) { const e = room.querySelector(".schips button") || room.querySelector(".sbtn.main"); if (e) e.focus({preventScroll: true}); } };
  // the game's own clothes maker, for drawing and stickers. It takes over the box and hands it back.
  const sew = () => { const c = {...A.person(me), o: "mine", mk: JSON.parse(JSON.stringify(D.u.d)), a: "none"}, was = JSON.stringify(c.mk); A.stop(); A.box.classList.remove("bare");
    A.kit.sew(c, () => { A.box.classList.add("bare"); if (c.mk && JSON.stringify(c.mk) !== was) { D.u.d = c.mk; if (D.u.x.blazer && c.mk.top !== "jumper") delete D.u.x.blazer; A.save(); } A.go("ready", 1); }); };
  draw();
}
const NONE = T.box(`<circle cx="50" cy="50" r="30" fill="none" stroke="#8a90a8" stroke-width="7"/><path d="M29 71L71 29" stroke="#8a90a8" stroke-width="7"/>`);
const lightOn = (c) => c === "#ffffff" ? "#cfd5e6" : c;   // a white sticker still shows on its white button

/* the lunchbox seen from above, with up to eight foods in it */
export function lunchBox(D, bites = {}) {
  const c = C.okCol((D.pack.find((p) => p[0] === "lunchbox") || [])[1], "#e84a2f"), d = C.shade(c, .75), slots = [[12, 16], [60, 16], [108, 16], [156, 16], [12, 74], [60, 74], [108, 74], [156, 74]];
  return T.box(`<rect x="2" y="6" width="212" height="132" rx="24" fill="${d}"/><rect x="2" y="2" width="212" height="130" rx="24" fill="${c}"/><rect x="10" y="10" width="196" height="114" rx="17" fill="#fffdf4"/><path d="M58 12V122M106 12V122M154 12V122M12 68H204" stroke="#ece4d0" stroke-width="3"/>${D.lunch.map((id, i) => slots[i] ? T.inside(T.foodSvg(id), slots[i][0], slots[i][1], 44, 44) : "").join("")}`, "0 0 216 140", "slb");
}
