/* The garden game: two people, one iPad. Ira's idea.
   Both gardeners look for coins hidden in their own garden and buy seeds from Fern, the seed keeper.
   The rich gardener starts with three coins and grows grand flowers. The poor gardener is brilliant at gardening: their
   plants grow faster, and only they can grow the golden strawberry, which wins the game. Then the two can swap.
   Coins live only inside one game. Nothing is counted or kept between games except who the two gardeners were. */
import {PLANTS, plant, potted, packet, seed, coin, drop, can, hide, HIDES, HIDE_NAMES, BUGS, bug, drinks, berry, sparkle} from "./plants.js";
import {ground, wall, cottage, manor, bloom, keeper} from "./scene.js";

const POOR = Object.keys(PLANTS).filter((k) => PLANTS[k].r === "poor"), RICH = Object.keys(PLANTS).filter((k) => PLANTS[k].r === "rich"), NEED = 5, FULL = 6;
const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const one = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (a, x, b) => Math.max(a, Math.min(b, x));
let G = null, kept = null;   // the game that's open, and one left half way (only until the page is closed)

function css() {
  const href = new URL("./garden.css", import.meta.url).href;
  if (document.querySelector("link[data-kqg]")) return Promise.resolve();
  return new Promise((res) => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; l.dataset.kqg = "1"; l.onload = res; l.onerror = () => { l.remove(); res(); }; document.head.append(l); setTimeout(res, 4000); });
}

/* one garden at the start of a game */
function freshSide(rich) {
  const h = mix(Object.keys(HIDES[rich ? "rich" : "poor"])).map((k) => ({k, in: "coin"}));
  h[1].in = one(Object.keys(BUGS)); h[3].in = one(Object.keys(BUGS));
  return {rich, coins: rich ? 3 : 0, hold: null, beds: [null, null, null, null, null, null], hides: mix(h), packs: mix(rich ? RICH : POOR).slice(0, 4), shelf: [], picked: 0, gold: 0};   // gold: 0 not yet, 1 waiting for a free hand, 2 given
}

class Garden {
  constructor(box, kit) {
    this.box = box; this.kit = kit; this.timers = new Set(); this.off = []; this.dead = false; this.view = "";
    const S = kit.S, d = S.garden && typeof S.garden === "object" ? S.garden : (S.garden = {});
    const list = this.people(); if (!Array.isArray(d.who)) d.who = [];
    for (const i of [0, 1]) if (!list.some((c) => c.id === d.who[i])) d.who[i] = (list.find((c) => !d.who.includes(c.id)) || list[i]).id;
    if (d.who[0] === d.who[1]) d.who[1] = (list.find((c) => c.id !== d.who[0]) || list[0]).id;
    if (d.rich !== 0 && d.rich !== 1) d.rich = 1;
    this.d = d;
    const on = (t, e, f, o) => { t.addEventListener(e, f, o); this.off.push(() => t.removeEventListener(e, f, o)); };
    // Playing answers the moment a finger lands, so two people can tap at once. Menus use ordinary clicks.
    on(box, "pointerdown", (e) => { const b = e.target.closest && e.target.closest("[data-a]"); if (b && !(e.button > 0)) { e.preventDefault(); this.tap = Date.now(); this.act(b); } });
    on(box, "click", (e) => { if (!e.target.closest) return; const m = e.target.closest("[data-c]"); if (m) return this.menu(m); const b = e.target.closest("[data-a]"); if (b && !e.detail && Date.now() - (this.tap || 0) > 700) this.act(b); });   // no detail: a keyboard or a screen reader pressed it
    on(box, "contextmenu", (e) => e.preventDefault());
    on(window, "resize", () => { clearTimeout(this.rz); this.rz = setTimeout(() => this.lay(), 120); });
    if (window.ResizeObserver) { this.ro = new ResizeObserver(() => this.lay()); }
  }
  people() { const own = (this.kit.chars() || []).filter((c) => c && c.id), seen = new Set(own.map((c) => c.id)); return [...own, ...this.kit.friends.filter((c) => !seen.has(c.id))]; }
  who(i) { return this.people().find((c) => c.id === this.d.who[i]) || this.kit.friends[i]; }
  name(i) { return String(this.who(i).name || "").trim(); }
  later(ms, f) { const t = setTimeout(() => { this.timers.delete(t); if (!this.dead && this.kit.alive()) f(); }, ms); this.timers.add(t); return t; }
  clear() { for (const t of this.timers) clearTimeout(t); this.timers.clear(); }
  snd(...n) { for (const [f, d, w, t, v] of n) this.kit.tone(f, d, w || 0, t || "sine", v || .09); }
  $(q) { return this.box.querySelector(q); }
  full(on) { document.body.classList.toggle("gardenfull", on); }

  // ------------------------------------------------------------ choosing who plays which gardener
  setup() {
    this.clear(); this.full(false); this.view = "setup"; if (this.ro) this.ro.disconnect(); const {esc} = this.kit;
    const col = (i) => { const c = this.who(i), rich = this.d.rich === i, other = i ? "second" : "first";
      return `<section class="gcol ${rich ? "rich" : "poor"}" aria-label="The ${other} gardener">
        <div class="gpick"><button type="button" class="garr" data-c="prev" data-i="${i}" aria-label="${other[0].toUpperCase() + other.slice(1)} gardener: the friend before">‹</button><div class="gwho">${this.kit.charSvg(c, 150)}<b>${esc(this.name(i) || "Gardener")}</b></div><button type="button" class="garr" data-c="next" data-i="${i}" aria-label="${other[0].toUpperCase() + other.slice(1)} gardener: the next friend">›</button></div>
        <div class="groles">${[["poor", "Poor gardener", cottage], ["rich", "Rich gardener", manor]].map(([r, n, art]) => `<button type="button" class="grole ${r}" data-c="role" data-i="${i}" data-r="${r}" aria-pressed="${(r === "rich") === rich}">${art()}<span>${n}</span></button>`).join("")}</div>
        <p class="gline">${rich ? `<i>${coin()}</i><span>Starts with 3 coins</span>` : `<i><svg viewBox="0 0 60 60" aria-hidden="true">${berry(30, 20, .8, 1)}</svg></i><span>Can grow the golden strawberry</span>`}</p></section>`; };
    this.box.innerHTML = `<div class="gset"><h2>Two gardeners</h2><div class="gcols">${col(0)}${col(1)}</div>
      <div class="ggo">${kept && kept.S === this.kit.S && kept.P === this.kit.P ? `<button type="button" class="gbtn soft" data-c="carry">Carry on</button>` : ""}<button type="button" class="gbtn" data-c="play">Play</button></div></div>`;
  }
  menu(b) {
    const c = b.dataset.c, i = +b.dataset.i;
    if (c === "next" || c === "prev") {
      const l = this.people(), at = l.findIndex((x) => x.id === this.d.who[i]), step = c === "next" ? 1 : -1; let j = at;
      do j = (j + step + l.length) % l.length; while (l[j].id === this.d.who[1 - i] && l.length > 1);
      this.d.who[i] = l[j].id; this.kit.save(); this.snd([520, .1]); this.setup(); this.focus(`[data-c="${c}"][data-i="${i}"]`);
    } else if (c === "role") { this.d.rich = b.dataset.r === "rich" ? i : 1 - i; this.kit.save(); this.snd([440, .1], [660, .12, .08]); this.setup(); this.focus(`[data-c="role"][data-i="${i}"][data-r="${b.dataset.r}"]`); }
    else if (c === "play" || c === "same") this.begin();
    else if (c === "swap") { this.d.rich = 1 - this.d.rich; this.kit.save(); this.begin(); }
    else if (c === "carry") { this.R = kept.R; this.d.rich = this.R.sides[1].rich ? 1 : 0; this.d.who = kept.who.slice(); this.play(); }
    else if (c === "stop" || c === "choose") { this.keep(); this.kit.hush(); this.setup(); }
  }
  focus(q) { const e = this.$(q); if (e) try { e.focus({preventScroll: true}); } catch (x) {} }
  keep() { kept = this.R && !this.R.over && this.view === "play" ? {S: this.kit.S, P: this.kit.P, R: this.R, who: this.d.who.slice()} : this.view === "play" ? null : kept; }

  // ------------------------------------------------------------ the game
  begin() { this.R = {over: false, sides: [freshSide(this.d.rich === 0), freshSide(this.d.rich === 1)]}; kept = null; this.play(true); }
  play(fresh) {
    this.clear(); this.view = "play"; this.full(true); this.kit.save(); this.last = [Date.now(), Date.now()];
    const side = (i) => { const s = this.R.sides[i], r = s.rich, nm = this.name(i);
      return `<section class="gside ${r ? "rich" : "poor"}" data-s="${i}" aria-label="${this.kit.esc(nm || (r ? "Rich gardener" : "Poor gardener"))}'s garden"><div class="gbg"></div><div class="ghome">${r ? manor() : cottage()}</div>${r ? "" : `<div class="gbloom" role="img" aria-label="Strawberry flower"></div>`}<div class="gwall"></div><div class="gshelf"></div>
        ${s.hides.map((h, j) => `<button type="button" class="ghide" data-a="look" data-i="${i}" data-n="${j}" aria-label="Look in the ${HIDE_NAMES[h.k]}"><span class="gin"></span><span class="gob">${hide(r ? "rich" : "poor", h.k)}</span></button>`).join("")}
        ${s.beds.map((b, j) => `<button type="button" class="gbed" data-a="bed" data-i="${i}" data-n="${j}"><span class="gsoil"></span><span class="gplant"></span><span class="gdrop">${drop()}</span></button>`).join("")}
        <div class="gman"><div class="gmanin">${this.kit.charSvg(this.who(i), 100)}</div><span class="ghold"></span></div></section>`; };
    const stall = (i) => `<div class="gshop ${this.R.sides[i].rich ? "rich" : "poor"}" data-s="${i}"><div class="gpurse" role="img"></div><div class="gpacks"></div></div>`;
    this.box.innerHTML = `<div class="gplay"><div class="gtable"><div class="gfield">${side(0)}<div class="ghedge"></div>${side(1)}</div><div class="gstall">${stall(0)}<div class="gmid"><div class="gkeep">${keeper()}</div><div class="gsay" hidden></div><div class="gsign">Seeds</div></div>${stall(1)}</div></div><button type="button" class="gstop" data-c="stop" aria-label="Stop the game"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 18 18M18 6 6 18" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/></svg></button><div class="gair" aria-hidden="true"></div><p class="gsr" aria-live="polite"></p></div>`;
    this.root = this.$(".gplay"); this.air = this.$(".gair");
    if (this.ro) { this.ro.disconnect(); this.ro.observe(this.root); }
    this.size = ""; this.lay();
    for (const i of [0, 1]) { const s = this.R.sides[i]; for (const h of s.hides) h.busy = false; s.beds.forEach((b) => { if (b) b.wet = false; }); this.draw(i); this.home(i); }
    if (this.R.won !== undefined) return this.finish(); for (const i of [0, 1]) if (this.R.sides[i].gold === 1) this.later(900, () => this.giveGold(i));
    this.kit.speak(fresh ? "Find coins in your garden, then buy a seed from Fern!" : "Well done!");
    this.later(1200, () => this.hints());
  }
  el(i, q) { return this.$(`.gside[data-s="${i}"] ${q}`); }
  bedEl(i, n) { return this.el(i, `.gbed[data-n="${n}"]`); }
  hideEl(i, n) { return this.el(i, `.ghide[data-n="${n}"]`); }

  /* put everything where it belongs for this screen: two gardens side by side, whatever the shape */
  lay() {
    if (this.dead || this.view !== "play" || !this.root) return; const f = this.$(".gtable").getBoundingClientRect(), key = f.width + "x" + f.height; if (key === this.size || f.width < 10) return; this.size = key;
    const W = Math.floor(f.width), H = Math.floor(f.height), tall = H > W && W <= 640, st = Math.round(tall ? clamp(150, H * .26, 196) : clamp(92, H * .19, 168)), mid = Math.round(clamp(74, W * .15, 176)), kw = Math.round(clamp(66, Math.min(W * .14, st * .95), 150));
    const put = (e, x, y, w, h) => { e.style.left = Math.round(x) + "px"; e.style.top = Math.round(y) + "px"; e.style.width = Math.round(w) + "px"; e.style.height = Math.round(h) + "px"; };
    const w = Math.floor((W - 8) / 2), h = H - st, cols = w < 270 ? 2 : 3, rows = 6 / cols, gy = Math.round(clamp(62, h * .27, 220));
    const hs = Math.round(clamp(46, Math.min(w / 4.4, h * .15), 96)), wh = Math.round(clamp(14, gy * .18, 32)), sh = Math.round(clamp(24, Math.min(gy * .34, w / 7), 64)), gap = Math.round(clamp(4, w * .02, 12));
    const topA = gy + 4, topB = h - hs - 4, room = topB - (topA + hs) - gap, bw = Math.floor(Math.min((w - gap * (cols + 1)) / cols, 190)), bh = Math.floor(Math.min(room / rows - gap / 2, bw * 1.25)), padX = (w - cols * bw) / (cols + 1), padY = (room - rows * bh) / (rows + 1);
    this.m = {w, h, gy, hs, sh, cols, bw, bh, slots: [5, 5]};
    put(this.$(".gfield"), 0, 0, W, h); put(this.$(".ghedge"), w, 0, W - 2 * w, h); put(this.$(".gstall"), 0, h, W, st); put(this.$(".gmid"), (W - mid) / 2, 0, mid, st);
    put(this.$(".gkeep"), (mid - kw) / 2, st * .72 - kw * 1.214, kw, kw * 1.214); put(this.$(".gsign"), 4, st * .6, mid - 8, st * .4 - 14); this.$(".gsign").style.lineHeight = Math.round(st * .4 - 14) + "px"; this.$(".gsay").style.bottom = Math.round(st * .28 + kw * 1.214 + 8) + "px";
    for (const i of [0, 1]) {
      const s = this.R.sides[i], q = (x) => this.el(i, x), out = (x, k) => i ? w - x - k : x;   // out: measured from the outer edge of the iPad
      put(this.$(`.gside[data-s="${i}"]`), i ? W - w : 0, 0, w, h); q(".gbg").innerHTML = ground(s.rich, w, h, gy, i);
      const hh = gy - wh * .8, hw = Math.min(hh / .65, w * .72), bl = s.rich ? 0 : Math.min(gy * .7, w * .27); put(q(".ghome"), s.rich ? (w - hw) / 2 : out(bl + Math.max(2, (w - bl - hw) * .42), hw), hh - hw * .65 + 3, hw, hw * .65);
      if (!s.rich) put(q(".gbloom"), out(4, bl), gy - bl * 1.3 + 4, bl, bl * 1.3);
      q(".gwall").innerHTML = wall(s.rich, w, wh); put(q(".gwall"), 0, gy - wh * .8, w, wh);
      const sw = w - (bl ? bl + 8 : 0); put(q(".gshelf"), out(bl ? bl + 8 : 0, sw), gy - wh * .8 - sh * 1.5 + 5, sw, sh * 1.5); this.m.slots[i] = Math.max(3, Math.floor((sw - 6) / (sh + 2)));
      const three = [.5 / 3, .5, 2.5 / 3]; s.hides.forEach((o, n) => { const x = n < 3 ? w * three[n] - hs / 2 : n === 3 ? out(6, hs) : out(w - hs - kw / 2 - 6, hs), y = n < 3 ? topA : topB, e = this.hideEl(i, n); put(e, x, y, hs, hs); e.style.zIndex = 3 + Math.round(y / 40); });
      for (let n = 0; n < 6; n++) { const c = n % cols, r = Math.floor(n / cols), y = topA + hs + gap / 2 + padY + r * (bh + padY), e = this.bedEl(i, n); put(e, padX + c * (bw + padX), y, bw, bh); const soil = Math.min(bh * .62, bw * .56), P = e.children[1].style; e.firstChild.style.height = Math.round(soil) + "px"; P.bottom = Math.round(soil * .3) + "px"; P.height = Math.round(Math.min(bh * 1.04, bw * 1.25)) + "px"; e.style.zIndex = 4 + Math.round(y / 40); }
      const mh = clamp(62, h * .21, 160), M = q(".gman"); M.style.width = Math.round(mh / 1.36) + "px"; M.style.height = Math.round(mh) + "px"; this.home(i); this.shelf(i);
      // the seed stall: four packets in a row, or two by two where that makes them bigger
      const zw = Math.floor((W - mid) / 2), ph = Math.round(clamp(20, st * .19, 30)), aw = zw - 8, ah = st - 7 - ph - 14, fit = (c) => Math.floor(Math.min(aw / c - 6, (ah / (4 / c) - 4) / 1.2)), pc = fit(4) >= fit(2) ? 4 : 2; put(this.$(`.gshop[data-s="${i}"]`), i ? W - zw : 0, 0, zw, st);
      Object.assign(this.m, {ph, pw: fit(pc), pc, zw, py: 6 + ph + 4, ah}); this.purse(i); this.packs(i);
    }
  }
  home(i) { const {w, h, hs} = this.m, x = 6 + hs + (parseFloat(this.el(i, ".gman").style.width) || 60) * .55; this.walk(i, i ? w - x : x, h - 6); }
  walk(i, x, y) { const M = this.el(i, ".gman"), mw = parseFloat(M.style.width), mh = parseFloat(M.style.height); const X = clamp(0, x - mw / 2, this.m.w - mw), Y = clamp(this.m.gy - mh * .5, y - mh, this.m.h - mh);
    if (M.dataset.x !== undefined && Math.abs(+M.dataset.x - X) + Math.abs(+M.dataset.y - Y) > 6) { M.classList.toggle("left", X < +M.dataset.x); this.pulse(M, "step"); }
    M.dataset.x = X; M.dataset.y = Y; M.style.transform = `translate(${X.toFixed(0)}px,${Y.toFixed(0)}px)`; M.style.zIndex = 5 + Math.round((Y + mh) / 40); }
  /* stand beside a thing, not in front of it */
  walkTo(i, e) { const x = parseFloat(e.style.left), y = parseFloat(e.style.top), w = parseFloat(e.style.width), h = parseFloat(e.style.height), mw = parseFloat(this.el(i, ".gman").style.width), right = x + w + mw * .75 <= this.m.w; this.walk(i, right ? x + w + mw * .28 : x - mw * .28, y + h); }

  draw(i) { const s = this.R.sides[i]; s.beds.forEach((b, n) => this.bed(i, n)); s.hides.forEach((h, n) => this.hideEl(i, n).classList.remove("open")); this.purse(i); this.packs(i); this.shelf(i); this.hold(i); if (!s.rich) this.flower(i); else this.el(i, ".ghome").dataset.lit = Math.min(5, s.picked); }
  bed(i, n) {
    const s = this.R.sides[i], b = s.beds[n], e = this.bedEl(i, n), done = b && b.st >= drinks(b.k);
    e.className = `gbed${b ? " has" : ""}${done ? " ripe" : ""}${b && !done && !b.wet ? " dry" : ""}${b && b.k === "gold" ? " gold" : ""}`; const key = b ? b.k + b.st : ""; if (e.dataset.k !== key) { e.dataset.k = key; this.el(i, `.gbed[data-n="${n}"] .gplant`).innerHTML = b ? plant(b.k, b.st) : ""; }
    e.setAttribute("aria-label", b ? done ? `Pick: ${PLANTS[b.k].n}` : b.wet ? `${PLANTS[b.k].n}, growing` : `Water: ${PLANTS[b.k].n}` : s.hold ? `Plant the seed in bed ${n + 1}` : `Empty garden bed ${n + 1}`);
  }
  purse(i) { const n = this.R.sides[i].coins, z = Math.min(this.m.ph - 6, Math.floor((this.m.zw - 20) / Math.max(n, 3)) - 2), e = this.$(`.gshop[data-s="${i}"] .gpurse`); e.innerHTML = Array.from({length: Math.max(n, 3)}, (_, j) => `<i class="${j < n ? "" : "none"}" style="left:${7 + j * (z + 2)}px;top:3px;width:${z}px;height:${z}px">${j < n ? coin() : ""}</i>`).join(""); const pw = 14 + Math.max(n, 3) * (z + 2) - 2; e.style.cssText = `left:${Math.round((this.m.zw - pw) / 2)}px;top:5px;width:${pw}px;height:${z + 6}px;border-radius:${z / 2 + 3}px`; e.setAttribute("aria-label", n === 1 ? "1 coin" : `${n} coins`); e.parentNode.classList.toggle("can", n > 0 && !this.R.sides[i].hold); }
  packs(i) { const {pw, pc, zw, py, ah} = this.m, rows = 4 / pc, gx = Math.min(14, (zw - 8 - pc * pw) / pc), H = Math.round(pw * 1.2), x0 = (zw - pc * pw - (pc - 1) * gx) / 2, y0 = py + Math.max(0, (ah - rows * (H + 4)) / 2);
    this.$(`.gshop[data-s="${i}"] .gpacks`).innerHTML = this.R.sides[i].packs.map((k, j) => `<button style="left:${Math.round(x0 + (j % pc) * (pw + gx))}px;top:${Math.round(y0 + Math.floor(j / pc) * (H + 4))}px;width:${pw}px;height:${H}px" type="button" class="gpack" data-a="buy" data-i="${i}" data-k="${k}" aria-label="Buy: ${PLANTS[k].n}">${packet(k)}</button>`).join(""); }
  shelf(i) { const s = this.R.sides[i], e = this.el(i, ".gshelf"), {slots, sh} = this.m, l = s.shelf.slice(-slots[i]), x0 = (parseFloat(e.style.width) - l.length * (sh + 2)) / 2; e.innerHTML = l.map((k, j) => `<button style="left:${Math.round(x0 + j * (sh + 2))}px;top:0;width:${sh}px;height:${Math.round(sh * 1.5)}px" type="button" class="gpot" data-a="pot" data-i="${i}" data-k="${k}" aria-label="${PLANTS[k].n}">${potted(k)}</button>`).join(""); }
  hold(i) { const s = this.R.sides[i], e = this.el(i, ".ghold"); e.innerHTML = s.hold ? seed(s.hold) : ""; this.$(`.gside[data-s="${i}"]`).classList.toggle("holding", !!s.hold); this.purse(i); s.beds.forEach((b, n) => b || this.bed(i, n)); }
  flower(i) { const n = Math.min(NEED, this.R.sides[i].picked), e = this.el(i, ".gbloom"); e.innerHTML = bloom(n); e.setAttribute("aria-label", `Strawberry flower, ${n} of 5 petals are gold`); }
  pulse(e, c, ms = 500) { if (!e) return; e.classList.remove(c); void e.offsetWidth; e.classList.add(c); this.later(ms, () => e.classList.remove(c)); }
  /* a little picture that flies from one thing to another */
  fly(svg, from, to, size, then, ms = 520) {
    const r = this.root.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), e = document.createElement("span"); e.className = "gfly"; e.innerHTML = svg; e.style.width = e.style.height = size + "px";
    const p = (q) => [q.left + q.width / 2 - r.left - size / 2, q.top + q.height / 2 - r.top - size / 2], [x, y] = p(a), [X, Y] = p(b); e.style.transform = `translate(${x}px,${y}px)`; this.air.append(e);
    if (e.animate && !this.kit.calm) e.animate([{transform: `translate(${x}px,${y}px) scale(.7)`}, {transform: `translate(${(x + X) / 2}px,${Math.min(y, Y) - 46}px) scale(1.25)`, offset: .5}, {transform: `translate(${X}px,${Y}px) scale(.8)`}], {duration: ms, easing: "ease-in-out", fill: "forwards"}); else { ms = 120; e.style.transform = `translate(${X}px,${Y}px)`; }
    this.later(ms, () => { e.remove(); then && then(); });
  }
  /* bits of colour where something good happened */
  pops(at, cols, n = 9) {
    if (this.kit.calm) return; const r = this.root.getBoundingClientRect(), a = at.getBoundingClientRect(), x = a.left + a.width / 2 - r.left, y = a.top + a.height * .4 - r.top, o = document.createElement("span"); o.className = "gpops"; o.style.transform = `translate(${x}px,${y}px)`;
    o.innerHTML = Array.from({length: n}, (_, i) => { const g = i / n * 6.28 + Math.random() * .4, d = 34 + Math.random() * 34; return `<i style="--x:${(Math.cos(g) * d).toFixed(0)}px;--y:${(Math.sin(g) * d - 16).toFixed(0)}px;background:${cols[i % cols.length]}"></i>`; }).join(""); this.air.append(o); this.later(800, () => o.remove());
  }
  /* what Fern says, in pictures */
  say(i, html, words) { const e = this.$(".gsay"); e.innerHTML = html; e.className = "gsay to" + i; e.hidden = false; this.$(".gsr").textContent = words; clearTimeout(this.sayT); this.timers.delete(this.sayT); this.sayT = this.later(2200, () => { e.hidden = true; }); }

  // ------------------------------------------------------------ what a tap does
  act(b) {
    if (this.dead || !this.R || this.view !== "play") return; const i = +b.dataset.i, s = this.R.sides[i], a = b.dataset.a; if (!s) return; if (this.R.over && a !== "pot") return;
    this.last[i] = Date.now(); this.$(`.gside[data-s="${i}"]`).classList.remove("hlook", "hbed"); this.$(`.gshop[data-s="${i}"]`).classList.remove("hbuy");
    if (a === "look") this.look(i, +b.dataset.n); else if (a === "buy") this.buy(i, b.dataset.k, b); else if (a === "bed") this.touchBed(i, +b.dataset.n); else if (a === "pot") this.trick(i, b.dataset.k, b);
  }
  look(i, n) {
    const s = this.R.sides[i], h = s.hides[n], e = this.hideEl(i, n); if (h.busy) return; h.busy = true; this.walkTo(i, e);
    const money = h.in === "coin", inn = e.querySelector(".gin"); inn.innerHTML = money ? coin() : bug(h.in); e.classList.add("open");
    if (money) { this.snd([880, .1], [1320, .22, .07]); s.coins++; this.later(this.kit.calm ? 500 : 380, () => { const to = this.$(`.gshop[data-s="${i}"] .gpurse`); this.fly(coin(), inn, to, 40, () => { this.purse(i); this.pulse(to, "got"); }); inn.innerHTML = ""; }); }
    else this.squeak(h.in);
    this.later(1300, () => { e.classList.remove("open"); });
    this.later(1900, () => { inn.innerHTML = ""; h.busy = false; this.refill(s, n); });
  }
  /* there's always a coin to find, unless the purse is already full */
  refill(s, n) { const others = s.hides.filter((x, j) => j !== n && x.in === "coin").length, bugs = Object.keys(BUGS); s.hides[n].in = s.coins >= FULL ? one(bugs) : others < 2 || Math.random() < .55 ? "coin" : one(bugs); if (s.coins < FULL && !s.hides.some((x) => x.in === "coin")) s.hides[n].in = "coin"; }
  squeak(k) { ({frog: () => this.snd([180, .09, 0, "triangle"], [240, .12, .1, "triangle"]), snail: () => this.snd([330, .3, 0, "sine", .06]), worm: () => this.snd([420, .08], [520, .08, .08], [420, .08, .16]), ladybird: () => this.snd([700, .06], [760, .06, .07], [820, .06, .14]), butterfly: () => this.snd([990, .1, 0, "sine", .05], [1180, .16, .09, "sine", .05])}[k] || (() => {}))(); }
  buy(i, k, b) {
    const s = this.R.sides[i], keep = this.$(".gkeep"); if (!s.packs.includes(k)) return;
    if (s.hold) { this.pulse(b, "no"); this.snd([300, .12, 0, "triangle", .06]); this.point(i, "hbed"); return this.say(i, `${seed(s.hold)}<em>→</em><i class="gmini"></i>`, "Plant your seed first."); }
    if (s.coins < 1) { this.pulse(b, "no"); this.snd([300, .12, 0, "triangle", .06]); this.point(i, "hlook"); return this.say(i, `${hide(s.rich ? "rich" : "poor", s.hides[0].k)}<em>→</em>${coin()}`, "Look for a coin first."); }
    s.coins--; s.hold = k; if (!s.hides.some((h) => h.in === "coin")) { const h = s.hides.find((x) => !x.busy); if (h) h.in = "coin"; } this.purse(i); this.pulse(keep, "nod", 700); this.snd([520, .09], [700, .14, .08]); this.fly(coin(), this.$(`.gshop[data-s="${i}"] .gpurse`), keep, 38);
    this.later(260, () => this.fly(seed(k), keep, this.el(i, ".gman"), 46, () => { this.hold(i); this.pulse(this.el(i, ".ghold"), "pop"); }));
    // Fern puts out a different packet in its place
    const all = s.rich ? RICH : POOR; s.packs[s.packs.indexOf(k)] = one(all.filter((x) => !s.packs.includes(x))); this.later(700, () => this.packs(i));
  }
  point(i, c) { const e = c === "hbuy" ? this.$(`.gshop[data-s="${i}"]`) : this.$(`.gside[data-s="${i}"]`); if (e) e.classList.add(c); }
  touchBed(i, n) {
    const s = this.R.sides[i], b = s.beds[n], e = this.bedEl(i, n);
    if (!b) {
      if (!s.hold) { this.pulse(e, "no"); this.snd([260, .1, 0, "triangle", .05]); return this.point(i, s.coins ? "hbuy" : "hlook"); }
      const k = s.hold; s.hold = null; s.beds[n] = {k, st: 0, wet: true}; this.walkTo(i, e); this.bed(i, n); this.hold(i); this.pulse(e, "grow"); this.snd([240, .12, 0, "triangle"], [360, .16, .1, "triangle"]);
      const mine = s.beds[n]; this.later(500, () => { if (s.beds[n] === mine) { mine.wet = false; this.bed(i, n); } }); if (s.gold === 1) this.later(700, () => this.giveGold(i)); return;
    }
    if (b.st >= drinks(b.k)) return this.pick(i, n);
    if (b.wet) return this.pulse(e, "wig");
    b.wet = true; this.walkTo(i, e); this.bed(i, n); const c = document.createElement("span"); c.className = "gcan"; c.innerHTML = can(s.rich); e.append(c); [0, .1, .2, .3].forEach((t, j) => this.snd([900 - j * 90, .08, t, "sine", .035]));
    this.later(this.kit.calm ? 500 : 820, () => { c.remove(); if (s.beds[n] !== b) return; b.st++; const ripe = b.st >= drinks(b.k); this.bed(i, n); this.pulse(e, "grow"); if (ripe) { this.snd([523, .12], [659, .12, .09], [784, .22, .18]); b.wet = false; this.bed(i, n); if (b.k === "gold") { this.kit.fanfare(); this.pops(e, ["#ffc21f", "#fff3a8", "#ff9a3d"], 14); } } else { this.snd([392 + b.st * 90, .14]); this.later(b.k === "gold" ? 500 : 650, () => { if (s.beds[n] === b) { b.wet = false; this.bed(i, n); } }); } });
  }
  pick(i, n) {
    const s = this.R.sides[i], b = s.beds[n], e = this.bedEl(i, n), k = b.k; this.walkTo(i, e);
    if (k === "gold") { this.R.over = true; this.R.won = i; s.beds[n] = null; this.fly(plant("gold", 9), e, this.$(".gkeep"), Math.min(170, this.m.w * .6), () => this.finish(), 900); this.bed(i, n); return this.kit.fanfare(); }
    s.beds[n] = null; s.picked++; s.shelf.push(k); if (s.shelf.length > 12) s.shelf.shift(); this.bed(i, n); this.pops(e, s.rich ? ["#8a6bf0", "#ff8fb4", "#ffc531", "#7fd8ff"] : ["#ff7a5c", "#ffd23f", "#7fc24a", "#fff"]); this.snd([660, .1], [880, .18, .08]);
    this.fly(potted(k), e, this.el(i, ".gshelf"), 54, () => { this.shelf(i); this.pulse(this.el(i, ".gshelf .gpot:last-child"), "hop"); });
    if (s.rich) { this.later(500, () => { this.el(i, ".ghome").dataset.lit = Math.min(5, s.picked); if (s.picked === 5) { this.snd([523, .2], [659, .2, .12], [784, .2, .24], [1047, .4, .36]); this.pops(this.el(i, ".ghome"), ["#ff5d73", "#ffd23f", "#4fc977", "#3fb0f2", "#8a6bf0"], 18); } }); return; }
    this.later(450, () => { this.flower(i); this.pulse(this.el(i, ".gbloom"), "hop"); if (s.picked <= NEED) this.snd([700 + s.picked * 80, .16, 0, "triangle"]); });
    if (s.picked >= NEED && !s.gold) { s.gold = 1; this.later(1100, () => this.giveGold(i)); }
  }
  giveGold(i) {
    const s = this.R.sides[i]; if (s.gold !== 1 || s.hold || this.R.over) return; s.gold = 2; s.hold = "gold"; this.kit.speak("The golden seed!"); this.snd([784, .16], [988, .16, .12], [1175, .16, .24], [1568, .4, .36]); this.pops(this.el(i, ".gbloom"), ["#ffc21f", "#fff3a8"], 12);
    this.fly(seed("gold"), this.el(i, ".gbloom"), this.el(i, ".gman"), 60, () => { this.hold(i); this.pulse(this.el(i, ".ghold"), "pop"); }, 800);
  }
  /* every grown plant does something when it's tapped */
  trick(i, k, b) {
    this.pulse(b, "hop"); const p = {bells: () => this.snd([784, .3, 0, "triangle"], [988, .3, .12, "triangle"], [1175, .3, .24, "triangle"], [1568, .5, .36, "triangle"]), fountain: () => { [0, 1, 2, 3, 4].forEach((j) => this.snd([1200 - j * 120, .1, j * .06, "sine", .05])); this.pops(b, ["#5cc4ff", "#cfeeff"], 12); }, peacock: () => { this.snd([520, .14, 0, "triangle"], [780, .24, .12, "triangle"]); this.pops(b, ["#2a7fe0", "#ffc531", "#3fa96b"], 10); }, jewel: () => { this.snd([1320, .12], [1760, .22, .08]); this.pops(b, ["#e0457b", "#2f9be8", "#ffd23f", "#8a5cf0"], 10); }, rose: () => { this.snd([660, .16], [830, .2, .1]); this.pops(b, ["#ff5d73", "#ff9a3d", "#ffd23f", "#4fc977", "#3fb0f2", "#8a6bf0"], 12); }, corn: () => { [0, 1, 2, 3].forEach((j) => this.snd([500 + Math.random() * 400, .05, j * .07, "square", .03])); this.pops(b, ["#fff3c4", "#ffffff"], 12); }}[k];
    if (p) p(); else { this.snd([440, .1, 0, "triangle"], [587, .16, .08, "triangle"]); this.pops(b, [PLANTS[k].c, "#fff"], 7); }
  }
  /* after a few quiet seconds, the next thing to do gives a little wiggle */
  hints() {
    if (this.R.over) return; for (const i of [0, 1]) { if (Date.now() - this.last[i] < 4500) continue; const s = this.R.sides[i], S = this.$(`.gside[data-s="${i}"]`), busy = s.beds.some((b) => b && !b.wet);
      const next = s.hold ? s.beds.some((b) => !b) ? "hbed" : "" : busy ? "" : s.coins ? "hbuy" : "hlook"; S.classList.toggle("hlook", next === "hlook"); S.classList.toggle("hbed", next === "hbed"); this.$(`.gshop[data-s="${i}"]`).classList.toggle("hbuy", next === "hbuy"); }
    this.later(1000, () => this.hints());
  }

  // ------------------------------------------------------------ the golden strawberry is picked
  finish() {
    if (this.$(".gend")) return; this.kit.hush(); const w = this.R.won, l = 1 - w, {esc} = this.kit, grew = (i) => this.R.sides[i].shelf.slice(-6).map((k) => `<span>${potted(k)}</span>`).join("");
    const pal = (i, win) => `<div class="gpal ${win ? "win" : ""}"><div class="gdance">${this.kit.charSvg(this.who(i), 130, {arms: "up"})}</div><div class="ggrew">${grew(i)}</div></div>`;
    const a = this.name(w), b = this.name(l), o = document.createElement("div"); o.className = "gend"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "The end of the game");
    o.innerHTML = `<div class="gendin"><h2>${a ? esc(a) : "The poor gardener"} grew the golden strawberry!</h2><div class="gwin">${w === 0 ? pal(w, 1) : pal(l)}<div class="gprize"><svg viewBox="0 0 120 130" aria-hidden="true"><g class="gray">${Array.from({length: 12}, (_, j) => `<path transform="rotate(${j * 30} 60 62)" d="M60 62 54 -6H66Z" fill="#fff3b0"/>`).join("")}</g>${berry(60, 48, 1.85, 1)}${sparkle(16, 30, 10, "#ffffff")}${sparkle(106, 24, 12, "#ffffff")}${sparkle(102, 104, 8, "#ffffff")}</svg></div>${w === 0 ? pal(l) : pal(w, 1)}</div>
      <p>${b ? esc(b) + (/s$/i.test(b) ? "'" : "'s") : "The rich"} garden looks so grand!</p><div class="ggo"><button type="button" class="gbtn" data-c="swap">Swap and play again</button><button type="button" class="gbtn soft" data-c="same">Same again</button><button type="button" class="gbtn soft" data-c="choose">Choose gardeners</button></div></div>`;
    this.root.append(o); this.$(".gsr").textContent = ""; this.kit.confetti(); this.kit.fanfare(); this.kit.speak(`${a || "The poor gardener"} grew the golden strawberry! Swap and play again?`); this.focus('[data-c="swap"]');
  }
  end() { if (this.dead) return; this.keep(); this.dead = true; this.clear(); clearTimeout(this.rz); for (const f of this.off) f(); if (this.ro) this.ro.disconnect(); this.full(false); if (window.KQGarden === this.api) delete window.KQGarden; }
}

export async function open(box, kit) {
  await css(); if (!kit.alive()) return; if (G) G.end();
  G = new Garden(box, kit); const g = G; g.api = window.KQGarden = {close() { g.end(); if (G === g) G = null; }, game: g}; g.setup(); return g;
}
