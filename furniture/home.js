/* Kids Quiz House: furniture from the shop, inside My house. Loaded after the house (houses/home.js) and furniture/pieces.js.
   A piece in a room is a thing {id: "furn", x, y, s, f, fu: the piece, v: taps}. What came home is kept in S.furn.mine, so a piece can go in any room of any house, as often as the child likes. */
(() => {
const H = window.KQHome, F = window.KQFurn, K = window.KQHouses; if (!H || !F || H.KINDS.furn) return;
const $ = (id) => document.getElementById(id), k = () => H.kit, S = () => F.store(H.kit.S), pick = H.pick, each = (n, fn) => Array.from({length: n}, (_, i) => fn(i));
if (!$("fuCss")) { const l = document.createElement("link"); l.id = "fuCss"; l.rel = "stylesheet"; l.href = "furniture/furniture.css"; document.head.append(l); }
// how much of the room one unit of a drawing takes: a letter is 13% of the room wide, and the room is 4 by 3
const UX = 13 / 44, UY = UX * 4 / 3, kind = (t) => F.kindOf(t.fu), base = (t) => t.y + kind(t).h / 2 * UY * t.s;
const st = () => $("stage"), furn = (o) => o.id === "furn" && F.known(o.fu), chars = () => k().roomList().filter((o) => k().isChar(o.id));
const relook = (t) => { const el = k().elOf(t); if (el) el.querySelector(".tk").innerHTML = look(t); };
const look = (t) => F.known(t.fu) ? F.pic(t.fu, {v: t.v || 0, em: 1}) : "";

// ------------------------------------------------------------------ sitting down and going to bed
const over = (c, t) => { const q = kind(t), top = t.y - q.h / 2 * UY * t.s; return Math.abs(c.x - t.x) < q.w / 2 * UX * t.s + 4 && c.y > top - 16 && c.y < t.y + 7; };
/* the places on a seat, from the middle outwards */
function spots(t) {
  const q = kind(t), b = base(t), bed = q.act === "bed" || q.bed;
  if (bed) return [q.seat, ...(q.i === "bunk" ? [88] : [])].map((h) => [t.x + (t.f ? 2 : -2) * t.s, b - (h + 6) * UY * t.s]);
  const n = Math.max(1, Math.floor(q.w * t.s / 48)); return each(n, (i) => [t.x + (i - (n - 1) / 2) * 46 * UX, b - q.seat * UY * t.s - 10.5]).sort((a, c) => Math.abs(a[0] - t.x) - Math.abs(c[0] - t.x));
}
const DEEP = new Set(["bath", "hottub", "ballpit"]);
function settle(c, t) {
  const q = kind(t), l = k().roomList(), bed = q.act === "bed" || q.bed, all = spots(t), free = all.find(([x, y]) => !chars().some((o) => o !== c && Math.hypot(o.x - x, o.y - y) < 7)) || all[0];
  c.x = Math.max(4, Math.min(96, free[0])); c.y = Math.max(8, Math.min(94, free[1])); l.splice(l.indexOf(c), 1); l.splice(l.indexOf(t) + (DEEP.has(q.i) || q.deep ? 0 : 1), 0, c); k().unselect();   // in a bath, the side of the bath is in front
  if (bed) { c.z = 1; c.b = 1; c.f = 0; [392, 330, 262].forEach((f, i) => k().tone(f, .35, i * .25, "sine", .07)); } else { delete c.z; k().SOUNDS.boing(); }
  k().renderStage(); if (!bed) k().fx(t, "squash"); k().sayBubble(c, bed ? pick(["Night night!", "So snuggly!"]) : pick(q.act === "swing" || q.act === "rock" ? ["Wheee!", "Higher!"] : q.act === "water" ? ["Bubbles!", "Splish splash!"] : q.act === "bounce" ? ["Boing!", "Bouncy!"] : q.act === "go" ? [q.say || "Whoosh!", "Here we go!"] : ["So comfy!", "Ahh!", "I like this one!", "Can I live here?"])); k().save(); return true;
}
/* down the slide: up at the top, then whoosh */
function whoosh(c, t) {
  const s = t.f ? -1 : 1, go = (x, y, slow) => { c.x = x; c.y = y; const el = k().elOf(c); if (!el) return; el.classList.toggle("glide", !!slow); el.style.left = x + "%"; el.style.top = y + "%"; };
  delete c.z; go(t.x - s * 40 * UX * t.s, base(t) - 58 * UY * t.s - 14); k().tone(420, .08); H.later(() => { k().SOUNDS.whee(); go(Math.max(5, Math.min(95, t.x + s * 62 * UX * t.s)), base(t) - 18, !k().calm); H.later(() => { const el = k().elOf(c); if (el) el.classList.remove("glide"); k().sayBubble(c, pick(["Wheee!", "Again!"])); k().save(); }, 1050); }, 350); return true;
}
const meet = (c, t) => kind(t).act === "slide" ? whoosh(c, t) : kind(t).seat ? settle(c, t) : false;
H.SETTLED.push((c) => { if (!k().isChar(c.id)) return false; const t = k().roomList().filter((o) => furn(o) && over(c, o) && (kind(o).seat || kind(o).act === "slide")).sort((a, b) => Math.abs(a.x - c.x) - Math.abs(b.x - c.x))[0]; return t ? meet(c, t) : false; });

// ------------------------------------------------------------------ what a piece does when it's tapped
const flip = (t, n = 2) => { t.v = ((t.v || 0) + 1) % n; relook(t); }, isOn = (t) => kind(t).on ? !((t.v || 0) % 2) : !!((t.v || 0) % 2);
const TUNES = [[262, 330, 392, 523, 392, 330, 262], [392, 440, 494, 587, 494, 440, 392], [330, 392, 440, 392, 523, 440, 392]]; let tune = 0;
const pop = (t, l) => k().pops(st(), t.x, Math.max(8, t.y - kind(t).h / 2 * UY * t.s + 6), l), say = (t, w) => k().sayBubble({x: t.x, y: Math.max(26, t.y), s: 1}, w), snd = (n) => (k().SOUNDS[n] || k().SOUNDS.chime)();
const sitters = (t) => chars().filter((c) => !c.z && over(c, t)), hop = (t, how = "hop") => sitters(t).forEach((c) => k().fx(c, how));
const toggle = (t, on, off, sound = "chime") => { flip(t); snd(isOn(t) ? sound : "rustle"); k().fx(t, "wob"); if (isOn(t) ? on : off) pop(t, isOn(t) ? on : off); };
const ACTS = {
  sit: (t) => { k().fx(t, "squash"); snd("boing"); hop(t); pop(t, [pick(["💗", "✨", "🪶"])]); }, soft: (t) => { k().fx(t, "squash"); snd("boing"); hop(t); pop(t, ["💨", "💨"]); },
  bed: (t) => { const c = chars().filter((o) => over(o, t)); k().fx(t, "squash"); if (c.length && c.every((o) => !o.z)) { settle(c[0], t); return; } k().tone(300, .15); pop(t, c.length ? ["💤"] : ["🪶", "🪶"]); },
  light: (t) => { flip(t); k().tone(isOn(t) ? 700 : 350, .07, 0, "square", .04); if (isOn(t)) pop(t, ["✨"]); }, xlights: (t) => { flip(t); snd("chime"); if (isOn(t)) pop(t, ["✨", "🌟", "✨"]); }, fire: (t) => toggle(t, ["🔥"], ["💨"]),
  door: (t) => toggle(t, [pick(["👗", "🧦", "🎩", "✨"])], null, "whee"), drawer: (t) => toggle(t, [pick(["🧦", "🧤", "🧣"])], null, "whee"), toys: (t) => { flip(t); snd("boing"); if (isOn(t) || kind(t).i === "laundry") pop(t, ["🧸", "🚗", "🪀"]); }, hide: (t) => { flip(t); snd("rustle"); if (isOn(t)) say(t, pick(["Peekaboo!", "Boo!"])); },
  table: (t) => { k().fx(t, "wob"); snd("bell"); pop(t, [pick(["🍎", "🧁", "🥪", "🍉"]), "🫖"]); }, oven: (t) => toggle(t, [kind(t).i === "bbq" ? "🌽" : "🍪"], null), fridge: (t) => { flip(t); snd("chime"); if (isOn(t)) pop(t, ["🥛", "🍓"]); },
  tv: (t) => { flip(t); if (isOn(t)) { snd("tune"); hop(t); } else k().tone(200, .1); }, game: (t) => { flip(t); if (isOn(t)) { [523, 659, 523, 784].forEach((f, i) => k().tone(f, .08, i * .09, "square", .04)); pop(t, ["👾", "⭐"]); } else k().tone(200, .1); }, desk: (t) => toggle(t, ["✏️", "📎"], null),
  music: (t) => { if (kind(t).i === "record") flip(t); TUNES[tune++ % TUNES.length].forEach((f, i) => k().tone(f, .3, i * .17, kind(t).i === "drums" ? "square" : "triangle", kind(t).i === "drums" ? .04 : .1)); pop(t, ["🎵", "🎶"]); k().fx(t, "wob"); k().dance(); },
  books: (t) => { k().fx(t, "wob"); snd("chime"); pop(t, ["📖", pick(["🐉", "🧚", "🚀", "🦕"])]); }, bell: (t) => { snd("bell"); k().fx(t, "wob"); say(t, pick(["Ding dong!", "Tick tock!", "Cuckoo!"])); }, art: (t) => { flip(t, 4); k().tone(660, .08); pop(t, ["🎨"]); }, mirror: (t) => { flip(t); snd("chime"); pop(t, ["✨", "😊"]); }, curtain: (t) => { flip(t); snd("whee"); },
  rug: (t) => { snd("rustle"); pop(t, [pick(["💨", "🐭", "🪙"])]); }, plant: (t) => { k().fx(t, "grow"); snd("splash"); pop(t, ["💧", "🍃"]); }, water: (t) => { flip(t); snd("splash"); pop(t, ["🫧", "🫧", "🫧"]); hop(t); }, flush: (t) => { [600, 480, 380, 300, 240].forEach((f, i) => k().tone(f, .16, i * .11, "sine", .08)); k().fx(t, "wob"); pop(t, ["💦", "🧻"]); }, fish: (t) => { snd("splash"); pop(t, ["🐠", "🫧"]); },
  spin: (t) => { flip(t); k().fx(t, "spin"); snd("whee"); hop(t, "spin"); }, swing: (t) => { k().fx(t, "wob"); snd("whee"); hop(t, "wob"); const g = k().elOf(t), s = g && g.querySelector(".hr"); if (s) { s.classList.add("fuswing"); setTimeout(() => s.classList.remove("fuswing"), 3200); } }, rock: (t) => { k().fx(t, "wob"); snd("bell"); hop(t, "wob"); if (kind(t).i !== "rchair") say(t, "Giddy up!"); }, hop: (t) => { k().fx(t, "hop"); snd("boing"); pop(t, ["🧥"]); },
  bounce: (t) => { k().fx(t, "squash"); snd("boing"); hop(t); pop(t, ["✨"]); }, balls: (t) => { k().fx(t, "wob"); snd("boing"); hop(t); pop(t, ["🔴", "🟡", "🔵"]); }, slide: (t) => { const c = chars().filter((o) => !o.z).sort((a, b) => Math.abs(a.x - t.x) - Math.abs(b.x - t.x))[0]; if (c) whoosh(c, t); else { snd("whee"); say(t, "Who wants a go?"); } },
  rocket: (t) => { flip(t); k().fx(t, "hop"); snd("launch"); pop(t, ["🚀", "⭐"]); say(t, "3, 2, 1…"); }, roar: (t) => { snd("roar"); k().fx(t, "wob"); say(t, "Rawr!"); hop(t); }, purr: (t) => { [0, .12, .24, .36].forEach((w) => k().tone(70, .1, w, "sawtooth", .05)); k().fx(t, "squash"); say(t, "Purr…"); }, ho: (t) => { snd("bell"); k().fx(t, "squash"); say(t, "Ho ho ho!"); }, present: (t) => toggle(t, ["🎁", "✨"], null, "cheer"), snow: (t) => { flip(t); k().fx(t, "wob"); snd("chime"); pop(t, ["❄️", "❄️", "❄️"]); },
  robot: (t) => { flip(t); [660, 440, 880].forEach((f, i) => k().tone(f, .07, i * .09, "square", .04)); k().fx(t, "wob"); say(t, pick(["Beep boop!", "Socks found!", "Hello, human!"])); },
  fly: (t) => { k().fx(t, "away", 2600); snd("whee"); hop(t); say(t, kind(t).say || "Up, up and away!"); }, bubbles: (t) => { snd("splash"); k().fx(t, "wob"); pop(t, ["🫧", "🫧", "🫧", "🫧"]); }, // the things that aren't furniture (furniture/pieces.js): animals say hello in their own way, cars go, food gets nibbled
  pet: (t) => { k().fx(t, "hop"); snd("boing"); say(t, kind(t).say || "Hello!"); pop(t, ["💗"]); }, roar2: (t) => { snd("roar"); k().fx(t, "wob"); say(t, kind(t).say || "Rawr!"); }, yum: (t) => { if (/^(microwave|toaster|popmachine|vending)$/.test(kind(t).i)) flip(t); k().fx(t, "squash"); snd("chime"); say(t, pick(["Yum!", "Mmm!", "Delicious!"])); pop(t, ["✨"]); },
  go: (t) => { k().fx(t, "hop"); snd("whee"); hop(t); say(t, kind(t).say || "Whoosh!"); pop(t, ["💨", "💨"]); }, slide2: (t) => { k().fx(t, "wob"); snd("whee"); say(t, "Wheee!"); pop(t, ["✨", "💨"]); }, boing: (t) => { k().fx(t, "hop"); snd("boing"); pop(t, ["✨"]); }, toy: (t) => { k().fx(t, "wob"); snd("chime"); pop(t, ["✨", "💗"]); }, magic: (t) => { k().fx(t, "hop"); snd("chime"); pop(t, ["✨", "🌟", "✨"]); if (kind(t).say) say(t, kind(t).say); },
  talk: (t) => { k().fx(t, "hop"); snd("quack"); say(t, pick(["Hello! I'm " + F.nameOf(t.fu) + "!", "Come and sit with me!", "What a lovely room!", "I love it here!"])); },
};
H.KINDS.furn = {
  look, name: (t) => F.known(t.fu) ? F.nameOf(t.fu) : "", react: (t) => { if (F.known(t.fu)) (ACTS[kind(t).act] || ACTS.sit)(t); },
  /* put down on, or next to, someone who's standing there: they sit on it */
  settled: (t) => { if (!furn(t) || !kind(t).seat || kind(t).act === "slide") return false; const c = chars().find((o) => !o.z && Math.abs(o.x - t.x) < 8 && over(o, t)); return c ? settle(c, t) : false; },
};

// ------------------------------------------------------------------ putting it in the room
/* a sensible place to start: on the wall, hanging up, or on the floor where there's space. Tall things go at the back */
function place(p, polite) {
  const q = F.kindOf(p), s = Math.max(.5, Math.min(2, +p.s || 1)), hh = q.h / 2 * UY * s, hw = Math.min(46, q.w / 2 * UX * s), l = k().roomList(), mates = l.filter((o) => o.id === "furn" && F.known(o.fu) && (kind(o).at || "") === (q.at || ""));
  const y = q.at === "top" ? hh + .5 : q.at === "wall" ? Math.max(hh + 4, 31) : q.at === "rug" ? 97 - hh : (hh > 17 ? 75 : hh > 11 ? 82 : 91) - hh, xs = each(9, (i) => hw + 4 + i * (92 - 2 * hw) / 8), room = (x) => mates.length ? Math.min(...mates.map((o) => Math.abs(o.x - x) - kind(o).w / 2 * UX * o.s - hw + Math.abs(base(o) - y - hh) * .3)) : 20 - Math.abs(x - 50) * .1;
  const [gap, x] = xs.map((v) => [room(v) + Math.random(), v]).sort((a, b) => b[0] - a[0])[0]; if (polite && gap < -hw * .8) return null; if (!k().addToRoom("furn", Math.round(x * 10) / 10, Math.round(Math.max(6, y) * 10) / 10)) return null;
  const t = l.pop(); t.fu = F.copy(p); delete t.fu.s; t.s = s; const at = q.at === "rug" ? l.findIndex((o) => !(o.id === "furn" && F.known(o.fu) && kind(o).at === "rug")) : q.at ? 0 : l.findIndex((o) => k().isChar(o.id) || (furn(o) && !kind(o).at && base(o) > base(t) + .5)); l.splice(at < 0 ? l.length : at, 0, t); k().unselect(); k().save(); return t;
}
/* the van is here: everything off the trolley goes into the room, one after the other */
let note = "", tidy = false, off = null;
function unpack() {
  const f = S(), van = f.van, h = k().houseNow(), rooms = k().roomsOf(h), now = rooms.find((r) => r[0] === h.room) || rooms[0];
  if (now[2] === "out" && van.some((p) => !F.kindOf(p).out)) { const i = rooms.find((r) => r[2] === "in"); if (i) h.room = i[0]; }
  f.van = []; van.forEach((p) => F.keep(k().S, p)); const done = [...van].sort((a, b) => F.kindOf(b).h - F.kindOf(a).h).map((p) => place(p, true)), here = done.filter(Boolean); tidy = false;
  note = here.length === van.length ? "Your furniture is here! Drag it where you like." : here.length ? "Your furniture is here! The rest is waiting down here. Tap a piece to put it in any room." : "This room is full. Your new furniture is down here!"; k().save(); H.show("furn");
  k().SOUNDS.bell(); here.forEach((t, i) => H.later(() => { k().fx(t, "hop"); k().tone(400 + i * 60, .1); k().pops(st(), t.x, t.y, ["✨"]); }, k().calm ? 0 : 350 + i * 220));
}
/* the tapped piece can be moved and used with buttons too, so nothing needs a drag */
const ARR = {l: ["M30 10 14 24 30 38", "Move left", -5, 0], u: ["M10 30 24 14 38 30", "Move up", 0, -5], d: ["M10 18 24 34 38 18", "Move down", 0, 5], r: ["M18 10 34 24 18 38", "Move right", 5, 0]};
function movers() {
  const b = $("tools"), t = H.guest ? null : k().selected(); if (!b || !t || !furn(t) || !b.firstChild || b.querySelector("[data-mv]")) return; const q = kind(t), use = q.act === "slide" ? "Slide" : q.act === "bed" || q.bed ? "Sleep" : q.seat ? "Sit" : "";
  b.insertAdjacentHTML("beforeend", Object.entries(ARR).map(([i, [d, n]]) => `<button type="button" data-mv="${i}" aria-label="${n}"><svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg><small>${n.slice(5, 6).toUpperCase() + n.slice(6)}</small></button>`).join("") + (use && chars().length ? `<button type="button" id="fuUse"><svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true"><circle cx="24" cy="14" r="9" fill="currentColor"/><path d="M8 44a16 16 0 0 1 32 0Z" fill="currentColor"/></svg><small>${use}</small></button>` : ""));
  b.querySelectorAll("[data-mv]").forEach((x) => x.onclick = () => { const [, , dx, dy] = ARR[x.dataset.mv], el = k().elOf(t); t.x = Math.max(3, Math.min(97, t.x + dx)); t.y = Math.max(5, Math.min(97, t.y + dy)); if (el) { el.style.left = t.x + "%"; el.style.top = t.y + "%"; } k().tone(500, .05); k().save(); });
  if ($("fuUse")) $("fuUse").onclick = () => { const c = chars().filter((o) => !over(o, t)).sort((a, c2) => Math.abs(a.x - t.x) - Math.abs(c2.x - t.x))[0] || chars()[0]; if (c) meet(c, t); };
}
let eye = null; const watch = () => { if (!eye && window.MutationObserver) { eye = new MutationObserver(() => { if (H.kit && k().here()) movers(); }); eye.observe($("v-house"), {childList: true, subtree: true}); } };
const enter = H.draw; H.draw = (kit) => { enter(kit); if (kit) watch(); if (kit && !H.guest && st() && S().van.length) unpack(); };
H.LEAVE.push(() => { note = ""; tidy = false; off = null; if (eye) eye.disconnect(); eye = null; });

// ------------------------------------------------------------------ the Furniture button
const {R, C, E, L} = K.T;
function panel(b) {
  const l = S().mine;
  b.innerHTML = `<p class="hnote" role="status">${k().esc(note)}</p>${l.length ? `<div class="hfgrid fugrid">${l.map((p, i) => `<button type="button" class="hfd" data-fu="${i}">${F.pic(p)}<small>${k().esc(F.nameOf(p))}</small>${tidy ? `<i class="hx" aria-hidden="true">✕</i>` : ""}</button>`).join("")}</div>
    <p class="muted hhint">${tidy ? "Tap a piece to take it off this list. The ones in your rooms stay." : "<b>Tap</b> a piece to put it in the room. Then drag it where you like."}</p>` : `<p class="fuempty">Your furniture from the shop comes here.</p>`}
    <p class="hclear hrow fugo"><button type="button" class="btn primary" id="fuShop">Go to the furniture shop</button>${l.length ? `<button type="button" class="btn" id="fuTidy" aria-pressed="${tidy}">${tidy ? "Done" : "Tidy this list"}</button>` : ""}${tidy && off ? `<button type="button" class="btn" id="fuUn">Undo</button>` : ""}</p>`; if ($("fuUn")) $("fuUn").onclick = () => { l.splice(off.i, 0, off.p); off = null; note = ""; k().save(); panel(b); $("fuTidy").focus(); };
  $("fuShop").onclick = () => k().go("furniture"); if ($("fuTidy")) $("fuTidy").onclick = () => { tidy = !tidy; note = ""; off = null; panel(b); $(l.length ? "fuTidy" : "fuShop").focus(); };
  b.querySelectorAll("[data-fu]").forEach((x) => x.onclick = () => { const p = l[+x.dataset.fu]; if (!p) return; if (tidy) { off = {p, i: +x.dataset.fu}; l.splice(off.i, 1); k().tone(330, .1); note = F.nameOf(p) + " is off the list."; k().save(); panel(b); $("fuUn").focus(); return; } const t = place(p); if (!t) return; k().renderStage(); k().fx(t, "hop"); k().tone(700, .1); });
}
H.PARTS.push({id: "furn", n: "Furniture", art: () => `<svg viewBox="0 0 48 48" aria-hidden="true">${R(9, 9, 30, 26, "#8a3a78", 9) + R(12, 12, 24, 4, "rgba(255,255,255,.35)", 2) + R(9, 25, 30, 10, "#ff9a3d", 4) + R(4, 19, 9, 20, "#a04b8c", 4) + R(35, 19, 9, 20, "#a04b8c", 4) + R(9, 39, 5, 5, "#8d5a33", 1) + R(34, 39, 5, 5, "#8d5a33", 1)}</svg>`, panel});
H.furniture = {place, unpack};
})();
