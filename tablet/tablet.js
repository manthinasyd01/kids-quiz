/* Kids Quiz House: the tiny game on the toy tablet. A module, fetched when a tablet is opened (KQTab.open in home.js).
   It's a small drawing of the game and never the game itself: Learn, Games and My World in miniature, a few things in each that really work.
   In the tiny house stands a tinier tablet. Four tablets down, an ant is already playing. "Real game" is always in the same corner and goes all the way out.
   Nothing here reads or changes what the child made in the real game, apart from their own S.tablet. Characters are only looked at, as copies. */
import {svg, PIC, NAME, LOOK, SPOT, DOOR, GAME, land, room, SKY, THING, FLAV, TOPS, bigcake, parachute, antPlays, giant} from "./art.js";
const D = document, T = window.KQTab, ANT = 5, pick = (a) => a[Math.floor(Math.random() * a.length)], shuffle = (a) => { const l = [...a]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

/* everything that is said out loud. Whole lines, so they can be recorded: spoken-lines.txt is made from this list */
export const SAY = {
  hi: ["", "This is your game, but tiny!", "An even tinier game! It's night time in here.", "Smaller again! Everything in here is made of sweets.", "So tiny, nobody has coloured it in! Tap things to colour them."],
  ant: ["Excuse me! I'm playing my game.", "It's called The Giant. A giant pokes a tablet all day long.", "Poke, poke, poke! Look, the giant is doing it again.", "Oh! It IS you! Hello, giant! Say hi to the real game for me."],
  yes: ["Yes! That's right.", "You got it!", "Well done!"], no: "Nearly! Have another go.", count: "Nearly! Let's count them together.",
  bubbles: "Pop the bubbles!", popped: "All popped!", pairs: "Find the two that match.", two: "Two different ones. Try again!", match: "A match!", every: "You found every pair!", tune: "Tap the bars to play a tune.",
  house: "Look what's on the table!", cake: "Build a tiny cake!", salon: "Try some new hair. It's only for the tiny game.", ready: "Paint it, then blast off!", rocket: "Three, two, one, blast off!", home: "Home again, safe and sound!", sea: "Tap the sea creatures.", tall: "That's as tall as a tiny cake goes!", yum: "Yum! All gone.", who: "Who's playing?", mine: "Ooh, this one!",
};
/* q: the question, o: answers, right: which one, pic: a picture above, pics: the answers are pictures */
const QUIZ = [
  () => { const a = 2 + Math.floor(Math.random() * 4), b = 1 + Math.floor(Math.random() * 4), n = a + b; return {q: "How many ladybirds are there altogether?", bugs: [a, b], o: shuffle([n, n + 1, n - 1]).map(String), right: String(n)}; },
  () => ({q: "Which animal is the smallest?", pics: 1, o: shuffle(["elephant", "cat", "ant"]), right: "ant"}),
  () => ({q: "Which word rhymes with bee?", o: shuffle(["tree", "cup", "hat"]), right: "tree"}),
  () => ({q: "How many legs does an ant have?", pic: "ant", o: ["4", "6", "8"], right: "6"}),
  () => ({q: "Which word means very, very small?", o: shuffle(["tiny", "giant", "loud"]), right: "tiny"}),
  () => ({q: "What is half of ten?", o: shuffle(["5", "2", "8"]), right: "5"}),
  () => ({q: "Which animal lives in the sea?", pics: 1, o: shuffle(["fish", "cat", "bug"]), right: "fish"}),
  () => ({q: "What are three lots of three?", dots: 3, o: shuffle(["9", "6", "12"]), right: "9"}),
  () => ({q: "Which one is spelt the right way?", o: shuffle(["house", "howse", "hause"]), right: "house"}),
];
export const QUESTIONS = QUIZ.map((f) => f().q);
export const lines = () => [...new Set([...Object.values(SAY).flat(), ...QUESTIONS].filter(Boolean))];

const NAMES = ["", "Tiny Quiz House", "Teeny Quiz House", "Teeny-Weeny Quiz House", "Itsy-Bitsy Quiz House", "The very smallest tablet"], PLACES = {house: "House", cake: "Cake shop", salon: "Salon", rocket: "Rocket", sea: "The sea"}, GAMES = {pop: "Bubble pop", pairs: "Tiny pairs", tune: "Tap a tune"};
const HAIRC = [["#2b1d14", "Black"], ["#8a4b22", "Brown"], ["#ffd23f", "Yellow"], ["#ff7ab8", "Pink"], ["#8a63ff", "Purple"], ["#2fa8ee", "Blue"], ["#3ccf7e", "Green"], ["rainbow", "Rainbow"]], WALLS = ["", "#c9f0dc", "#ffd1e2", "#cfe4ff", "#ffe08a", "#dccfff"], ROCK = ["#e0457b", "#2fa8ee", "#3ba56b", "#8a63ff", "#ff9a3d"], NOTE = [262, 294, 330, 349, 392, 440, 494, 523], DO = ["Do", "Re", "Mi", "Fa", "So", "La", "Ti", "Do"], BAR = ["#e8392f", "#ff9a3d", "#ffd23f", "#8fd14f", "#17a890", "#2fa8ee", "#7b5cff", "#e0457b"], TWINK = [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0];
const SMILES = ["Hee hee!", "Hello, big you!", "I'm so small in here!", "Boing!", "Is that my finger?"];

let kit = null, root = null, done = null, fr = [], lv = 1, who = null, choosing = false, picking = 0, ts = [], leaving = false, ant = false, cased = "", held = null;
const $ = (s) => root.querySelector(s), later = (f, ms) => { const id = setTimeout(() => { ts = ts.filter((x) => x !== id); if (root) f(); }, ms); ts.push(id); return id; }, still = () => { ts.forEach(clearTimeout); ts = []; picking = 0; if (fr[lv]) fr[lv].fly = 0; };
const F = () => fr[lv], tone = (...a) => kit.tone(...a), esc = (t) => kit.esc(t), ding = () => { tone(784, .1, 0, "sine", .09); tone(1047, .14, .08, "sine", .09); };
const frame = () => ({tab: "home", at: "", msg: "", col: new Set()});
/* what was made in the tiny game at this level. Old or broken saves are tidied */
function made() {
  const g = T.store(kit.S).g, n = Math.min(lv, 4), o = g[n] && typeof g[n] === "object" && !Array.isArray(g[n]) ? g[n] : (g[n] = {}), int = (k, m) => { if (!(Number.isInteger(o[k]) && o[k] >= 0 && o[k] < m)) delete o[k]; };
  int("w", WALLS.length); int("p", 4); int("s", 4); int("l", 2); int("t", TOPS.length); int("r", ROCK.length); int("hc", HAIRC.length); int("h", KQChars.HAIR.length); o.k = Array.isArray(o.k) ? o.k.filter((x) => Number.isInteger(x) && x >= 0 && x < FLAV.length).slice(0, 6) : []; return o;
}
const keep = () => kit.save(), casec = (n) => n === 1 ? cased : T.next(cased, n - 1), her = () => { const h = (kit.S.houses || [])[kit.S.active || 0] || {}; return {wall: T.hex(h.wall, "#fff1b8"), roof: T.hex(h.roof, "#e0457b")}; };
const everyone = () => { const l = [...kit.chars(), ...kit.friends], ids = new Set(); return l.filter((c) => c && c.id && !ids.has(c.id) && ids.add(c.id)); }, byId = (id) => id && (everyone().find((c) => c.id === id) || (kit.charById && kit.charById(id)));
/* the character in the tiny game: a copy, with the hair from the tiny salon */
const mini = () => { const g = made(), c = {...who}; if (g.hc !== undefined) c.hc = HAIRC[g.hc][0]; if (g.h !== undefined) c.h = KQChars.HAIR[g.h]; return c; };
const night = () => lv === 2;

// ------------------------------------------------------------------ the screens
const back = (k, n) => `<button type="button" class="tb-back b-${k}" data-k="back"><span aria-hidden="true">‹</span> ${n}</button>`;
const top = (n, b = "") => `<header class="tb-top">${b || `<span class="tb-uni" aria-hidden="true">${kit.uni}</span>`}<h2 tabindex="-1">${n}</h2></header>`;
const msg = () => `<p class="tb-msg" role="status">${esc(F().msg)}</p>`;
const tabs = () => { const t = F().tab; return `<nav class="tb-tabs" aria-label="${NAMES[lv]}">${[["learn", "Learn"], ["games", "Games"], ["world", "My World"]].map(([k, n]) => `<button type="button" class="t-${k}" data-k="tab:${k}" aria-pressed="${t === k}">${n}</button>`).join("")}</nav>`; };
const SCREEN = {
  home: () => top(NAMES[lv]) + `<div class="tb-main tb-home">${msg()}<div class="tb-doors">${[["learn", "Learn", DOOR.learn()], ["games", "Games", DOOR.games()], ["world", "My World", DOOR.world(her(), lv)]].map(([k, n, a]) => `<button type="button" class="tb-door b-${k}" data-k="tab:${k}">${svg(a)}<b>${n}</b></button>`).join("")}</div></div>`,
  learn() {
    const f = F(), q = f.q = f.q || ask(f), opt = (o) => { const w = q.wrong.includes(o), r = q.ok && o === q.right; return `<button type="button" class="tb-opt${w ? " wrong" : ""}${r ? " right" : ""}${q.pics ? " pic" : ""}" data-k="ans:${o}" ${w || q.ok ? 'aria-disabled="true"' : ""} ${q.pics ? `aria-label="${NAME[o]}${w ? ", not this one" : r ? ", right" : ""}"` : ""}>${q.pics ? svg(PIC[o]()) : o}${w ? `<i aria-hidden="true">✕</i>` : r ? `<i aria-hidden="true">✓</i>` : ""}</button>`; };
    let n = 0; const pic = q.bugs ? `<div class="tb-bugs" role="img" aria-label="${q.bugs[0]} ladybirds and ${q.bugs[1]} more">${q.bugs.map((c) => `<span>${Array.from({length: c}, () => { n++; return `<em>${svg(PIC.bug())}${q.wrong.length || q.ok ? `<b>${n}</b>` : ""}</em>`; }).join("")}</span>`).join(`<strong aria-hidden="true">+</strong>`)}</div>` : q.dots ? `<div class="tb-dots" role="img" aria-label="Three rows of three stars">${Array.from({length: 9}, () => svg(PIC.star())).join("")}</div>` : q.pic ? `<div class="tb-qpic">${svg(PIC[q.pic]())}</div>` : "";
    return top("Learn") + `<div class="tb-main"><div class="tb-card"><h3 tabindex="-1" class="tb-q">${q.q}</h3>${pic}<div class="tb-opts">${q.o.map(opt).join("")}</div>${msg()}${q.ok ? `<button type="button" class="tb-go b-learn" data-k="next">Next question</button>` : ""}</div></div>`;
  },
  games: () => top("Games") + `<div class="tb-main tb-home"><div class="tb-doors">${Object.entries(GAMES).map(([k, n]) => `<button type="button" class="tb-door b-games" data-k="at:${k}">${svg(GAME[k]())}<b>${n}</b></button>`).join("")}</div></div>`,
  world: () => top("My World") + `<div class="tb-main tb-map">${land(lv)}<div class="tb-spots">${Object.entries(PLACES).map(([k, n]) => `<button type="button" class="tb-spot" data-k="at:${k}">${svg(SPOT[k](her()))}<b>${n}</b></button>`).join("")}</div></div>`,
  pop() { const f = F(); f.pop = f.pop || blow(); return sub("games", "Games", "pop") + `<div class="tb-main"><div class="tb-card">${msg()}<div class="tb-bub">${f.pop.map((b, i) => `<button type="button" data-k="pop:${i}" class="${b.x ? "gone" : ""}" style="--b:${b.c};--w:${b.w}%" ${b.x ? 'aria-disabled="true"' : ""} aria-label="${b.x ? "Popped! It was " + NAME[b.p] : "Bubble " + (i + 1)}"><span>${b.x ? svg(PIC[b.p]()) : ""}</span></button>`).join("")}</div>${f.pop.every((b) => b.x) ? `<button type="button" class="tb-go b-games" data-k="more">More bubbles</button>` : ""}</div></div>`; },
  pairs() { const f = F(); f.cards = f.cards || deal(); return sub("games", "Games", "pairs") + `<div class="tb-main"><div class="tb-card">${msg()}<div class="tb-cards">${f.cards.map((c, i) => `<button type="button" data-k="card:${i}" class="${c.up || c.ok ? "up" : ""}${c.ok ? " ok" : ""}" ${c.up || c.ok ? 'aria-disabled="true"' : ""} aria-label="Card ${i + 1}, ${c.up || c.ok ? NAME[c.p] : "face down"}${c.ok ? ", matched" : ""}">${c.up || c.ok ? svg(PIC[c.p]()) : `<span aria-hidden="true">?</span>`}</button>`).join("")}</div>${f.cards.every((c) => c.ok) ? `<button type="button" class="tb-go b-games" data-k="again">Play again</button>` : ""}</div></div>`; },
  tune: () => sub("games", "Games", "tune") + `<div class="tb-main"><div class="tb-card">${msg()}<div class="tb-bars">${DO.map((n, i) => `<button type="button" data-k="bar:${i}" style="--b:${BAR[i]};--h:${100 - i * 5}%" aria-label="${n}${i === 7 ? ", the high one" : ""}"><b>${n}</b></button>`).join("")}</div><button type="button" class="tb-go b-games" data-k="song">Hear a tune</button></div></div>`,
  house() {
    const g = made(), hot = (k, x, y, w, name, s) => `<button type="button" class="tb-hot h-${k}" data-k="${k}" style="left:${x}%;top:${y}%;width:${w}%" aria-label="${name}">${s}</button>`;
    return sub("world", "My World", "house") + `<div class="tb-main tb-stage"><div class="tb-room${g.l ? " lit" : ""}">${room(lv, {w: g.w ? WALLS[g.w] : ""})}${hot("win", 63, 7, 29, "Window: " + SKY[g.s || 0].toLowerCase(), THING.window(g.s || 0))}${hot("pict", 31, 9, 25, "Picture", THING.picture(g.p || 0))}${hot("lamp", 3, 28, 19, g.l ? "Lamp, on" : "Lamp, off", THING.lamp(!!g.l))}${hot("me", 24, 40, 22, esc(who.name), kit.charSvg(night() ? {...mini(), o: "pyjamas"} : mini(), 60))}${hot("paint", 48, 63, 17, "Paint pot", THING.paint(WALLS[((g.w || 0) + 1) % WALLS.length] || LOOK[lv].wall))}${hot("deep", 68, 32, 30, "A tinier tablet", T.pic(casec(lv + 1)) + `<i class="tb-ring" aria-hidden="true"></i>`)}</div>${msg()}</div>`;
  },
  cake() { const g = made(); return sub("world", "My World", "cake") + `<div class="tb-main tb-two"><div class="tb-show" role="img" aria-label="${g.k.length ? `A cake with ${g.k.length} ${g.k.length > 1 ? "layers" : "layer"}: ${g.k.map((x) => FLAV[x][0].toLowerCase()).join(", ")}, and ${TOPS[g.t || 0]}` : "An empty plate"}">${bigcake(g.k, g.t || 0)}</div><div class="tb-side">${msg()}<div class="tb-btns">${FLAV.map(([n, c], i) => `<button type="button" data-k="flav:${i}"><i style="background:${c}"></i>${n}</button>`).join("")}<button type="button" data-k="topit" ${g.k.length ? "" : 'aria-disabled="true"'}><i class="p">${svg(PIC.star())}</i>Something on top</button><button type="button" data-k="eat" ${g.k.length ? "" : 'aria-disabled="true"'}><i class="p">${svg(PIC.cake())}</i>Eat it</button></div></div></div>`; },
  salon() { const g = made(); return sub("world", "My World", "salon") + `<div class="tb-main tb-two"><div class="tb-show" role="img" aria-label="${esc(who.name)} at the tiny salon"><span class="tb-mirror">${kit.charSvg(mini(), "face")}</span></div><div class="tb-side">${msg()}<div class="tb-cols" role="group" aria-label="Hair colour">${HAIRC.map(([c, n], i) => `<button type="button" data-k="hc:${i}" aria-label="${n}" aria-pressed="${g.hc === i}" style="background:${c === "rainbow" ? "conic-gradient(#ff5c7a,#ff9a3d,#ffd23f,#3ccf7e,#2fa8ee,#8a63ff,#ff5c7a)" : c}"></button>`).join("")}</div><div class="tb-btns"><button type="button" data-k="hair">New hair</button><button type="button" data-k="same" ${g.h === undefined && g.hc === undefined ? 'aria-disabled="true"' : ""}>Back to how it was</button></div></div></div>`; },
  rocket() { const f = F(), c = ROCK[made().r || 0], up = f.fly; return sub("world", "My World", "rocket") + `<div class="tb-main tb-two"><div class="tb-show tb-sky${up ? " up" : ""}" role="img" aria-label="${up === 1 ? "The rocket is flying" : up === 2 ? "The rocket floats down on a parachute" : "The rocket is ready to go"}"><span class="tb-rk r${up || 0}">${svg(up === 2 ? parachute(c, PIC.rocket(c)) : PIC.rocket(c, up === 1))}</span><s></s></div><div class="tb-side">${msg()}<div class="tb-btns"><button type="button" class="big" data-k="launch" ${up ? 'aria-disabled="true"' : ""}><i class="p">${svg(PIC.rocket(c, 1))}</i>Blast off!</button><button type="button" data-k="spray"><i style="background:${ROCK[((made().r || 0) + 1) % ROCK.length]}"></i>Paint it</button></div></div></div>`; },
  sea() { const f = F(); return sub("world", "My World", "sea") + `<div class="tb-main tb-stage"><div class="tb-room tb-sea">${svg(`<rect width="400" height="300" fill="${lv === 2 ? "#1d3f86" : lv === 4 ? "#dfe5ee" : "#58c3f2"}"/><path d="M0 26q25-18 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V0H0Z" fill="${LOOK[lv].sky2}"/><path d="M0 268Q100 240 210 262T400 250V300H0Z" fill="#f6dfa8"/><path d="M40 276Q28 240 44 216 58 196 48 172M360 268Q374 236 358 208 344 186 356 160M72 278Q82 250 70 232" fill="none" stroke="#2f9a6b" stroke-width="10" stroke-linecap="round"/>`, "0 0 400 300", ' class="tb-rsc"')}${FISH.map(([k, n, x, y, w, a]) => `<button type="button" class="tb-hot s-${k}${f.fish === k ? " go" : ""}" data-k="fish:${k}" style="left:${x}%;top:${y}%;width:${w}%" aria-label="${n}">${svg(a(f.chest))}</button>`).join("")}</div>${msg()}</div>`; },
  who: () => top(SAY.who, back("world", "Back").replace('data-k="back"', 'data-k="nowho"')) + `<div class="tb-main"><div class="tb-faces">${everyone().map((c) => `<button type="button" data-k="who:${esc(c.id)}" aria-pressed="${c.id === who.id}">${kit.charSvg(c, "face")}<b>${esc(c.name || "Someone")}</b></button>`).join("")}</div></div>`,
  ant() { const f = F(), s = f.s = f.s || 0, tab = T.pic(casec(5), {deep: 1}).replace(/^<svg[^>]*>|<\/svg>$/g, ""); return `<div class="tb-main tb-ant"><h2 tabindex="-1" class="tb-hush">${NAMES[ANT]}</h2><p class="tb-bubble" role="status">${SAY.ant[s]}</p><button type="button" class="tb-antb" data-k="tickle" aria-label="${s === 2 ? "What the ant sees: a giant finger poking a tablet" : "An ant, playing on a tablet"}">${s === 2 ? giant(tab) : antPlays(tab)}</button><button type="button" class="tb-go b-learn" data-k="${s === 3 ? "popout" : "talk"}">${["What are you playing?", "Can I see?", "Hang on. Is that me?", "Pop all the way out!"][s]}</button></div>`; },
};
const sub = (b, n, at) => top(at === "house" ? ["", "Tiny house", "Teeny house", "Teeny-weeny house", "Itsy-bitsy house"][lv] : PLACES[at] || GAMES[at], back(b, n));
const FISH = [["a", "Orange fish", 10, 22, 25, () => PIC.fish()], ["b", "Pink fish", 58, 15, 20, () => PIC.fish("#ff7ab8", "#ffd23f")], ["c", "Purple fish", 40, 42, 22, () => PIC.fish("#8a63ff", "#c9f0ff")],
  ["crab", "Crab", 14, 66, 20, () => `<path d="M30 62 14 72M30 70 18 84M70 62 86 72M70 70 82 84" stroke="#c9302a" stroke-width="6" stroke-linecap="round"/><path d="M24 50Q10 46 14 30M76 50Q90 46 86 30" fill="none" stroke="#e8392f" stroke-width="7" stroke-linecap="round"/><path d="M14 34A12 12 0 1 1 26 20L16 24ZM86 34A12 12 0 1 0 74 20L84 24Z" fill="#e8392f"/><ellipse cx="50" cy="62" rx="28" ry="20" fill="#e8392f"/><circle cx="41" cy="40" r="8" fill="#fff"/><circle cx="59" cy="40" r="8" fill="#fff"/><circle cx="42" cy="41" r="4" fill="#1d2340"/><circle cx="58" cy="41" r="4" fill="#1d2340"/><path d="M41 64Q50 72 59 64" fill="none" stroke="#7d1717" stroke-width="3" stroke-linecap="round"/>`],
  ["chest", "Treasure chest", 62, 58, 26, (open) => `${open ? `<path d="M16 46 24 14H76L84 46Z" fill="#7a4a28"/><path d="M22 44 28 20H72L78 44Z" fill="#4d2c1a"/><path d="M20 56Q30 24 50 28T80 56Z" fill="#f3cf7a"/><path d="M26 44Q50 30 74 44L70 52H30Z" fill="#e9b15a"/><path d="M28 48Q50 38 72 48" stroke="#5fbf6a" stroke-width="5" fill="none" stroke-linecap="round"/>` : `<path d="M14 54Q14 26 34 26H66Q86 26 86 54Z" fill="#a8683a"/><path d="M28 28V54M72 28V54" stroke="#ffc531" stroke-width="5"/>`}<rect x="14" y="52" width="72" height="36" rx="4" fill="#8d5a33"/><path d="M28 52V88M72 52V88" stroke="#ffc531" stroke-width="5"/><rect x="42" y="48" width="16" height="16" rx="3" fill="#ffc531"/><circle cx="50" cy="56" r="3" fill="#5b3a00"/>`]];
const SPLISH = {a: "Blub! The orange fish blows you a kiss.", b: "Swish! The pink fish does a loop.", c: "Glub glub! That means hello.", crab: "Snip snap! The crab waves its claws."};

// ------------------------------------------------------------------ what's in them
function ask(f) { if (!f.order || !f.order.length) { const l = shuffle(QUIZ.keys()); f.order = f.last === l[l.length - 1] ? l.reverse() : l; } f.last = f.order.pop(); return {...QUIZ[f.last](), wrong: [], ok: false}; }
const blow = () => { const c = ["#8fd6f7", "#ff9fc8", "#ffd23f", "#9be3b8", "#c3adff", "#ffb98a"]; return Array.from({length: 12}, (_, i) => ({c: c[(i * 5 + Math.floor(i / 6)) % 6], w: pick([72, 84, 96]), p: pick(Object.keys(PIC)), x: 0})); };
const deal = () => { const p = shuffle(["cat", "ant", "bug", "fish", "rocket", "cake"]).slice(0, 3); return shuffle([...p, ...p]).map((x) => ({p: x, up: 0, ok: 0})); };
const HELLO = {learn: () => (F().q = F().q || ask(F())).q, pop: () => SAY.bubbles, pairs: () => SAY.pairs, tune: () => SAY.tune, house: () => SAY.house, cake: () => SAY.cake, salon: () => SAY.salon, rocket: () => SAY.ready, sea: () => SAY.sea};
const DEED = {
  tab(k) { still(); const f = F(); f.tab = k; f.at = ""; tone(620, .06); enter(); },
  at(k) { still(); const f = F(); f.at = k; f.fly = 0; tone(700, .07); enter(); },
  back() { step(); },
  ans(o) { const q = F().q; if (q.ok || q.wrong.includes(o)) return; if (o === q.right) { q.ok = true; ding(); tell(pick(SAY.yes), "next"); } else { q.wrong.push(o); tone(300, .14, 0, "sine", .08); tell(q.bugs ? SAY.count : SAY.no, "ans:" + o); } },
  next() { const f = F(); f.q = null; f.msg = ""; tone(660, .07); show(".tb-q"); talk(f.q.q); },
  pop(i) { const f = F(), b = f.pop[i]; if (b.x) { tone(240, .06); return; } b.x = 1; const n = f.pop.filter((x) => x.x).length; tone(420 + n * 60, .07, 0, "sine", .12); tone(900 + n * 40, .05, .05, "sine", .06); if (n === f.pop.length) { ding(); tell(SAY.popped, "more"); } else { f.msg = "Pop! It was " + NAME[b.p] + "."; show("pop:" + i); } },
  more() { F().pop = blow(); tone(520, .08); F().msg = SAY.bubbles; show("pop:0"); },
  card(i) { const l = F().cards, c = l[i]; if (c.up || c.ok) return; const up = l.filter((x) => x.up); if (up.length === 2) up.forEach((x) => x.up = 0); c.up = 1; tone(560, .06); const o = l.find((x) => x !== c && x.up); if (!o) { F().msg = "It's " + NAME[c.p] + ". Where's the other one?"; return show("card:" + i); } if (o.p === c.p) { [o, c].forEach((x) => { x.up = 0; x.ok = 1; }); ding(); const all = l.every((x) => x.ok); tell(all ? SAY.every : SAY.match, all ? "again" : "card:" + i); } else tell(SAY.two, "card:" + i); },
  again() { F().cards = deal(); F().msg = SAY.pairs; tone(520, .08); show("card:0"); },
  bar(i) { hit(+i); }, song() { still(); TWINK.forEach((n, i) => later(() => hit(n), i * 380 + (i > 6 ? 380 : 0))); },
  win() { const g = made(); g.s = ((g.s || 0) + 1) % 4; tone(500 + g.s * 90, .12); keep(); note(["The sun is out!", "Pitter patter. It's raining.", "A tiny rainbow!", "Hello, moon!"][g.s], "win"); },
  pict() { const g = made(); g.p = ((g.p || 0) + 1) % 4; tone(660, .08); keep(); note(["A cat picture!", "A fish picture!", "An elephant! How does it fit in there?", "A star picture!"][g.p], "pict"); },
  lamp() { const g = made(); g.l = g.l ? 0 : 1; tone(g.l ? 700 : 350, .07, 0, "square", .04); keep(); note(g.l ? "Light on!" : "Light off!", "lamp"); },
  paint() { const g = made(); g.w = ((g.w || 0) + 1) % WALLS.length; [900, 700, 1100].forEach((f, i) => tone(f, .07, i * .04, "sine", .05)); keep(); note("Splosh! New walls.", "paint"); },
  me() { tone(480, .08); tone(640, .1, .09); note(night() ? "Shh! It's night time in here." : pick(SMILES), "me"); jump(".h-me"); },
  deep(_, b) { dive(b); },
  flav(i) { const g = made(); if (g.k.length >= 6) { tone(260, .1); return tell(SAY.tall, "flav:" + i); } g.k.push(+i); tone(330 + g.k.length * 60, .1, 0, "triangle", .12); keep(); note(["Plop! Strawberry.", "Plop! Chocolate.", "Plop! Lemon.", "Plop! Mint."][i], "flav:" + i); },
  topit() { const g = made(); if (!g.k.length) return note("Build a layer first!", "topit"); g.t = ((g.t || 0) + 1) % TOPS.length; tone(880, .09); keep(); note(["All plain again.", "A cherry on top!", "A star on top!", "An ant! It wanted to see."][g.t], "topit"); },
  eat() { const g = made(); if (!g.k.length) return note("There's no cake yet!", "eat"); g.k = []; delete g.t; [220, 200, 240].forEach((f, i) => tone(f, .08, i * .14, "square", .04)); keep(); tell(SAY.yum, "eat"); },
  hc(i) { made().hc = +i; tone(660, .08); keep(); note(HAIRC[i][1] + " hair!", "hc:" + i); },
  hair() { const g = made(), n = KQChars.HAIR.length; let i = g.h === undefined ? Math.max(0, KQChars.HAIR.indexOf(who.h)) : g.h; i = (i + 1 + Math.floor(Math.random() * (n - 2))) % n; g.h = i || 1; tone(760, .06); tone(900, .06, .07); keep(); note("Snip snip! " + (KQChars.HAIR_NAMES && KQChars.HAIR_NAMES[KQChars.HAIR[g.h]] || "New hair") + ".", "hair"); },
  same() { const g = made(); if (g.h === undefined && g.hc === undefined) return; delete g.h; delete g.hc; tone(440, .08); keep(); note("All back to how it was.", "same"); },
  launch() { const f = F(); if (f.fly) return; f.fly = 1; [110, 160, 240, 360, 520, 700].forEach((x, i) => tone(x, .16, i * .09, "sawtooth", .05)); tell(SAY.rocket, "launch"); later(() => { f.fly = 2; if (F() === f && f.at === "rocket" && !choosing) show("launch"); later(() => { f.fly = 0; if (F() === f && f.at === "rocket" && !choosing) { tone(180, .1); tell(SAY.home, "launch"); } }, 1900); }, 1900); },
  spray() { const g = made(); g.r = ((g.r || 0) + 1) % ROCK.length; tone(520 + g.r * 60, .09); keep(); note("Pssst! A new colour.", "spray"); },
  fish(k) { const f = F(); f.fish = k; if (k === "chest") { f.chest = !f.chest; tone(f.chest ? 523 : 330, .12); note(f.chest ? "Treasure! Oh. It's a sandwich." : "Shh. Keep the sandwich secret.", "fish:chest"); } else { [600, 480, 720].forEach((x, i) => tone(x, .06, i * .06, "sine", .07)); note(SPLISH[k], "fish:" + k); } f.fish = ""; },
  who(id) { const c = byId(id); if (c) { who = c; T.store(kit.S).who = c.id; keep(); ding(); } choosing = false; paint(); foot(); (root.querySelector("[data-k=whos]") || root).focus({preventScroll: true}); },
  nowho() { choosing = false; paint(); $("[data-k=whos]").focus({preventScroll: true}); },
  whos() { if (choosing) return DEED.nowho(); still(); choosing = true; tone(560, .06); paint(); $(".tb-scr h2").focus({preventScroll: true}); talk(SAY.who); },
  talk() { const f = F(); f.s = (f.s || 0) + 1; tone(500 + f.s * 110, .08); show("popout"); if (!$("[data-k=popout]")) $("[data-k=talk]").focus({preventScroll: true}); talk(SAY.ant[f.s]); },
  tickle() { tone(1200, .05); tone(1500, .05, .06); jump(".tb-antb"); }, popout() { out(); },
  real() { out(); }, up() { up(); }, choose() { choose(); },
};
function hit(i) { tone(NOTE[i], .5, 0, "triangle", .15); const b = root && $(`[data-k="bar:${i}"]`); if (!b) return; b.classList.add("on"); setTimeout(() => b.classList.remove("on"), 180); }
function jump(q) { const e = $(q); if (e && e.animate && !kit.calm) e.animate([{transform: "none"}, {transform: "translateY(-9%)"}, {transform: "none"}], {duration: 320, easing: "ease-out"}); }
const talk = (t) => kit.speak(t);
/* shows new words on the screen. tell: and says them out loud */
function note(t, k) { F().msg = t; show(k); }
function tell(t, k) { note(t, k); talk(t); }

// ------------------------------------------------------------------ putting it on the screen
/* the tablets around this one, like rings. The one being played is the inner one */
const cases = (n, inside) => { let s = `<div class="tb-scr l${n}">${inside}</div>`; for (let i = n; i > 0; i--) s = `<div class="tb-case${i === n ? " in" : ""}" style="--c:${casec(i)};--d:${T.mix(casec(i), .74)}">${s}</div>`; return s; };
const screen = () => choosing ? SCREEN.who() + "" : lv === ANT ? SCREEN.ant() : SCREEN[F().at || F().tab]() + tabs();
function paint() {   // the same tablet, a new screen
  const s = $(".tb-scr"), old = s.querySelector(".tb-main"), y = old ? old.scrollTop : 0, was = s.dataset.at, now = (choosing ? "who" : F().at || F().tab) + lv; s.innerHTML = screen(); s.dataset.at = now; s.classList.toggle("in-place", !!F().at && !choosing); if (was === now) s.querySelector(".tb-main").scrollTop = y;
  if (lv === 4) for (const b of s.querySelectorAll("[data-k]")) if (F().col.has(b.dataset.k)) b.classList.add("col");
}
/* redraws and leaves the keyboard on the same button (k), or at a heading */
function show(k) { paint(); const e = $(k && k[0] === "." ? k : `[data-k="${k}"]`) || $(".tb-scr h2"); if (e) e.focus({preventScroll: false}); }
function enter() { const f = F(), p = f.at || f.tab, h = HELLO[p]; f.msg = h && p !== "learn" ? h() : p === "home" ? SAY.hi[lv] : p === "learn" && f.q && f.q.ok ? f.msg : ""; paint(); $(".tb-scr h2").focus({preventScroll: true}); if (h) talk(h()); }
function whole(rect) {   // every tablet, after going in or out
  root.className = "tb deep" + lv; $(".tb-wrap").innerHTML = cases(lv, ""); paint(); const u = $("[data-k=up]"); u.hidden = lv === 1; foot(); if (rect) grow($(".tb-case.in"), rect);
}
function foot() { $(".tb-foot").innerHTML = `<button type="button" class="tb-whos" data-k="whos" aria-label="Change who's playing. Now it's ${esc(who.name)}">${kit.charSvg(mini(), "face")}</button><button type="button" class="tb-let" data-k="choose"><span>Let ${esc(who.name)} choose</span></button>`; }
function grow(el, r) { const q = el && el.getBoundingClientRect(); if (kit.calm || !q || !q.width || !el.animate) return; el.animate([{transformOrigin: "0 0", transform: `translate(${r.left - q.left}px,${r.top - q.top}px) scale(${r.width / q.width},${r.height / q.height})`}, {transformOrigin: "0 0", transform: "none"}], {duration: 340, easing: "cubic-bezier(.2,.8,.3,1)"}); }
/* into the tinier tablet */
function dive(b) {
  if (lv >= ANT) return; still(); const r = b.getBoundingClientRect(); [523, 659, 784, 1047].forEach((f, i) => tone(f * (1 + lv * .12), .09, i * .06, "sine", .09)); lv++; fr[lv] = frame(); F().msg = SAY.hi[lv] || ""; if (lv === ANT) ant = true; whole(r); $(".tb-scr h2").focus({preventScroll: true}); talk(lv === ANT ? SAY.ant[0] : SAY.hi[lv]);
}
/* back out to the tablet around this one, still in its tiny house */
function up() { if (lv < 2) return out(); still(); choosing = false; kit.hush(); lv--; fr.length = lv + 1; F().msg = ""; tone(660, .08); tone(440, .1, .07); whole(); const s = $(".tb-scr"); if (s.animate && !kit.calm) s.animate([{transform: "scale(1.18)", opacity: .5}, {transform: "none", opacity: 1}], {duration: 240, easing: "ease-out"}); ($("[data-k=deep]") || $(".tb-scr h2")).focus({preventScroll: true}); }
/* one step back: out of a place, to the start, out of this tablet, and at last to the real game */
function step() { const f = F(); if (choosing) return DEED.nowho(); if (lv < ANT && f.at) { still(); const k = "at:" + f.at; f.at = ""; f.fly = 0; f.msg = ""; tone(500, .07); return show(k); } if (lv < ANT && f.tab !== "home") { still(); const k = "tab:" + f.tab; f.tab = "home"; f.msg = SAY.hi[lv]; tone(500, .07); return show(k); } up(); }
/* somebody else chooses: any button on the screen, mostly the ones in the middle */
function choose() {
  if (picking) return; if (choosing) DEED.nowho(); const ok = (b) => b.getAttribute("aria-disabled") !== "true" && !b.disabled, mid = [...root.querySelectorAll(".tb-main [data-k]")].filter(ok), all = [...root.querySelectorAll(".tb-scr [data-k]")].filter(ok), outs = all.filter((x) => !mid.includes(x)), f = F(), stay = f.stay === f.at + f.tab ? f.stays = (f.stays || 0) + 1 : (f.stay = f.at + f.tab, f.stays = 0), b = pick(!outs.length || (mid.length && (stay < 2 || (stay < 5 && Math.random() < .7))) ? mid : outs); if (!b) return;   // a few goes in one place, then somewhere else
  b.classList.add("tb-pick"); try { b.scrollIntoView({block: "nearest"}); } catch (e) {} const s = $(".tb-let span"), words = s.textContent; s.textContent = SAY.mine; tone(700, .06); tone(880, .07, .08); if (lv !== ANT) talk(SAY.mine);
  picking = later(() => { picking = 0; if ($(".tb-let span")) $(".tb-let span").textContent = words; if (b.isConnected) { b.classList.remove("tb-pick"); act(b); if (root && !root.contains(D.activeElement)) $(".tb-let").focus({preventScroll: true}); } }, 750);
}
function act(b) { const v = b.dataset.k, i = v.indexOf(":"), k = i < 0 ? v : v.slice(0, i), a = i < 0 ? "" : v.slice(i + 1); if (leaving || !Object.hasOwn(DEED, k)) return; if (lv === 4 && b.closest(".tb-scr") && !choosing) F().col.add(v); DEED[k](a, b); }

// ------------------------------------------------------------------ in and out
const keys = (e) => { if (!on()) return shut(); if (e.key !== "Escape" || e.defaultPrevented) return; e.preventDefault(); step(); };
/* all the way out, from anywhere: the tablets pop off one after the other, in under half a second */
function out() {
  if (leaving || !root) return; leaving = true; still(); kit.hush(); if (kit.calm || lv === 1) return end(); let n = lv;
  const pop = () => { if (!root) return; if (--n < 1) return end(); $(".tb-wrap").innerHTML = cases(n, ""); tone(380 + (ANT - n) * 130, .08, 0, "sine", .12); const s = $(".tb-case.in"); if (s && s.animate) s.animate([{transform: "scale(.93)"}, {transform: "none"}], {duration: 90}); setTimeout(pop, 100); }; pop();
}
function end() { const f = done, r = {popped: ant}; done = null; shut(); tone(523, .1); tone(784, .14, .08); if (f) f(r); }
export const on = () => !!(root && root.isConnected && !root.closest("[hidden]"));
/* closes at once, without a sound: for a place that is being left */
export function shut() {
  still(); D.removeEventListener("keydown", keys); if (held) held.forEach((x) => x.inert = false); held = null; const f = done; done = null; if (root) root.remove(); root = null; fr = []; lv = 1; choosing = leaving = false; if (kit) kit.save(); if (f) f({popped: false});
}
/* o: {c: case colour, who: the character who plays, from: what it grows out of} */
export function open(k, o = {}) {
  if (root) shut(); kit = k; const d = T.store(kit.S); cased = T.hex(o.c, d.c); who = byId(o.who) || byId(d.who) || everyone()[0]; who = {...who, name: who.name || "Someone"}; lv = 1; fr = [null, frame()]; leaving = ant = choosing = false; F().msg = SAY.hi[1];
  const host = D.getElementById("v-house") || D.querySelector("main") || D.body, r = o.from && o.from.getBoundingClientRect ? o.from.getBoundingClientRect() : null;
  root = D.createElement("div"); root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Toy tablet");
  root.innerHTML = `<div class="tb-bar"><button type="button" class="tb-real" data-k="real"><span aria-hidden="true">‹</span> Real game</button><button type="button" class="tb-up" data-k="up" hidden>Out one tablet</button></div><div class="tb-wrap"></div><div class="tb-foot"></div>`;
  root.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b && root && root.contains(b)) { if (picking && b.dataset.k !== "choose") { clearTimeout(picking); picking = 0; root.querySelectorAll(".tb-pick").forEach((x) => x.classList.remove("tb-pick")); foot(); } act(b); } });
  held = [...host.children].filter((x) => !x.inert); held.forEach((x) => x.inert = true); host.append(root); D.addEventListener("keydown", keys); whole(r); $(".tb-scr h2").focus({preventScroll: true}); talk(SAY.hi[1]);
  return new Promise((ok) => done = ok);
}
