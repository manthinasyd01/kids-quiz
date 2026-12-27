/* Kids Quiz House: My house. The house screen, choosing a house, paint and patterns, and what the rooms do. rooms.js draws them. Loaded the first time a child opens their house.
   Free play: nothing here is locked, counted or priced, and what a child types or draws stays in their own save on this device. */
window.KQHome = (() => {
const K = window.KQHouses, $ = (id) => document.getElementById(id); let k = null, panel = "", note = "";   // k: the tools index.html hands over
const pick = (a) => a[Math.floor(Math.random() * a.length)], house = () => k.houseNow(), room = () => house().room, meta = () => K.meta(house(), room());
const SIDE = "(min-width:900px) and (orientation:landscape)", side = () => { try { return matchMedia(SIDE).matches; } catch (e) { return false; } };
const later = (fn, ms) => { const st = $("stage"), r = room(); setTimeout(() => { if ($("stage") && $("stage") === st && room() === r) fn(); }, ms); };
const isOut = () => (k.roomsOf(house()).find((r) => r[0] === room()) || [])[2] === "out";
const houseName = (h) => h.n || k.HOUSES[h.type].name;

// ------------------------------------------------------------------ the buttons along the top
const T = K.T, I = (s) => `<svg viewBox="0 0 48 48" aria-hidden="true">${s}</svg>`, {R, C, E, L} = T;
const ICON = {
  houses: I(L("M4 24 16 12 28 24Z", "#e0457b") + R(7, 23, 18, 17, "#ffd45c", 2) + L("M22 26 33 15 44 26Z", "#1fa6e0") + R(25, 25, 16, 15, "#fff1d6", 2) + R(12, 30, 7, 10, "#7b5cff", 1) + R(30, 29, 6, 6, "#8fd6f7", 1)),
  paint: I(L("M8 12H34V22H8Z", "#ff5c7a") + R(5, 14, 4, 6, "#c5cbd8", 1) + R(33, 14, 4, 6, "#c5cbd8", 1) + L("M37 17H42V27H23V32", "none", "#8a90b5", 3) + R(20, 31, 6, 13, "#ffb03a", 2) + L("M12 22v5M18 22v8M26 22v3", "none", "#ff5c7a", 4)),
  toys: I(R(7, 22, 34, 20, "#2fa8ee", 4) + R(7, 22, 34, 6, "rgba(255,255,255,.4)", 3) + C(17, 15, 8, "#ff9a3d") + C(17, 15, 3.500, "#fff") + T.star(33, 14, 8, "#ffd23f") + T.star(24, 35, 5, "#fff")),
};
/* other parts of the house add their button here: {id, n, art, open(): a screen of its own, or panel(box): shown beside the room}. at: "home" (the usual), "visit" (only at a neighbour's) or "both" */
const PARTS = [
  {id: "houses", n: "Pick a house", art: () => ICON.houses, open: () => houses()},
  {id: "toys", n: "Toy box", art: () => ICON.toys, at: "both", panel: (box) => toyBox(box)},
  {id: "paint", n: "Paint", art: () => ICON.paint, panel: (box) => paint(box)},
];
function draw(kit) {
  if (kit) k = kit; const h = house(), rooms = k.roomsOf(h), g = api.guest, parts = PARTS.filter((p) => p.at === "both" || (p.at === "visit") === !!g); if (!parts.some((p) => p.id === panel && p.panel)) panel = "toys";
  $("v-house").innerHTML = `${g ? k.placeHead("home").replace(/<h2>.*?<\/h2>/, () => `<h2>${k.esc(g.n)}</h2>`) : k.placeHead("home")}
  <div class="card hh"><div class="hbar" role="group" aria-label="${g ? k.esc(g.n) : "My house"}">${parts.map((p) => `<button type="button" data-part="${p.id}" ${p.panel ? `aria-pressed="${panel === p.id}"` : ""}>${p.art()}<b>${p.n}</b></button>`).join("")}</div>
    <div class="hsplit"><div class="hleft"><div class="roomtabs" role="tablist">${rooms.map(([rid, name]) => `<button role="tab" data-room="${rid}" aria-selected="${h.room === rid}">${k.esc(name)}</button>`).join("")}</div>
      <div class="stage" id="stage" aria-label="${k.esc((rooms.find((r) => r[0] === h.room) || rooms[0])[1])}"></div></div>
    <div class="hright"><div class="tools" id="tools"></div><div class="hpanel" id="hpanel"></div></div></div></div>`;
  k.renderStage(); k.wirePlace(); show();
  document.querySelectorAll("[data-part]").forEach((b) => b.onclick = () => { const p = PARTS.find((x) => x.id === b.dataset.part); k.tone(620, .06); if (p.open) { p.open(); toTop(); return; } panel = p.id; document.querySelectorAll("[data-part]").forEach((x) => x.hasAttribute("aria-pressed") && x.setAttribute("aria-pressed", x === b)); show(); });
  document.querySelectorAll("[data-room]").forEach((b) => b.onclick = () => { h.room = b.dataset.room; k.unselect(); k.save(); draw(); });
}
const toTop = () => { try { if (scrollY > 0) scrollTo(0, 0); } catch (e) {} };
function show() { const box = $("hpanel"), p = PARTS.find((x) => x.id === panel); if (box && p) { box.className = "hpanel p-" + p.id; p.panel(box); } }
function toyBox(box) {
  box.innerHTML = `<div class="tray" id="tray"></div><p class="muted hhint"><b>Tap</b> a toy to put it in the room, or <b>drag</b> it where you like. Then tap things to see what they do!</p>${k.roomList().length ? `<p class="hclear"><button class="btn" id="clearHouse">Put everything in this room away</button></p>` : ""}`;
  k.renderTray(); let armed = false; if ($("clearHouse")) $("clearHouse").onclick = (e) => { if (!armed) { armed = true; e.target.textContent = "Tap again to put everything away"; return; } const h = house(); h.rooms[h.room] = []; k.unselect(); k.save(); draw(); };
}

// ------------------------------------------------------------------ choosing a house
const EXTRA = [];   // cards other parts add in front, like "Build your own": {html(), wire(card)}
function houses() {
  const S = k.S, now = house(), card = (h, name, on, data) => `<button type="button" class="hcard ${on ? "on" : ""}" ${data}>${k.houseSvg(h, false)}<b>${k.esc(name)}</b>${on ? `<small>✓ You're here</small>` : ""}</button>`;
  $("v-house").innerHTML = `<div class="phead"><button type="button" class="toworld" id="hBack"><span aria-hidden="true">‹</span> ${k.esc(houseName(now))}</button><h2>Pick a house</h2></div>
    <div class="card"><div class="hpick">${EXTRA.map((x) => x.html()).join("")}${K.ORDER.map((type) => { const i = S.houses.findIndex((x) => x.type === type); return card(i >= 0 ? S.houses[i] : k.freshHome(type), k.HOUSES[type].name, S.houses[i] === now && i >= 0, `data-home="${type}"`); }).join("")}</div></div>`;
  $("hBack").onclick = () => draw(); toTop();
  document.querySelectorAll("[data-home]").forEach((b) => b.onclick = () => { k.openHome(b.dataset.home); draw(); toTop(); const h = house(); k.speak(pick([`Welcome to your ${k.HOUSES[h.type].name.toLowerCase()}!`, `Here's your ${k.HOUSES[h.type].name.toLowerCase()}!`])); });
  EXTRA.forEach((x) => x.wire && x.wire());
}

// ------------------------------------------------------------------ paint: any colour, any pattern
const COLS = [["#ffffff", "White"], ["#fff1b8", "Lemon"], ["#ffd23f", "Yellow"], ["#ffe0c2", "Peach"], ["#ff9a3d", "Orange"], ["#e8392f", "Red"], ["#ffd6e0", "Pale pink"], ["#ff7ab8", "Pink"], ["#e0457b", "Berry"], ["#dfe3ff", "Lilac"], ["#b28dff", "Lavender"], ["#7b5cff", "Purple"], ["#c9ecff", "Sky"], ["#1fa6e0", "Blue"], ["#2f49c8", "Navy"], ["#d6f5e3", "Mint"], ["#17c1b4", "Teal"], ["#2bb673", "Green"], ["#c8a27a", "Wood"], ["#7a4a28", "Brown"], ["#8a90a8", "Grey"], ["#2b2b3c", "Black"]];
const WORDCOL = {white: "#ffffff", cream: "#fff6e0", lemon: "#fff1b8", yellow: "#ffd23f", gold: "#ffc531", golden: "#ffc531", peach: "#ffe0c2", orange: "#ff9a3d", red: "#e8392f", pink: "#ff7ab8", hotpink: "#ff2e93", berry: "#e0457b", magenta: "#d6249f", lilac: "#dfc9ff", lavender: "#b28dff", purple: "#7b5cff", violet: "#7b5cff", blue: "#1fa6e0", navy: "#2f49c8", sky: "#9adcff", aqua: "#4fd6dc", turquoise: "#17c1b4", teal: "#17c1b4", mint: "#b8f0d2", green: "#2bb673", lime: "#a4dc3c", olive: "#8a9a3c", brown: "#7a4a28", tan: "#c8a27a", beige: "#ead9bd", grey: "#8a90a8", gray: "#8a90a8", silver: "#c5cbd8", black: "#2b2b3c"};
const SAME = {stripe: "stripes", stripy: "stripes", stripey: "stripes", striped: "stripes", line: "thin", lines: "thin", pinstripe: "thin", band: "bands", spot: "spots", spotty: "spots", spotted: "spots", polka: "spots", circle: "spots", dot: "dots", dotty: "dots", dots: "dots", bubble: "bubbles", bubbly: "bubbles", star: "stars", starry: "stars", heart: "hearts", love: "hearts", flower: "flowers", flowery: "flowers", floral: "flowers", daisy: "flowers", check: "checks", checked: "checks", checkered: "checks", chequered: "checks", chess: "checks", square: "checks", gingham: "picnic", tartan: "picnic", plaid: "picnic", diamond: "diamonds", zigzag: "zigzag", zig: "zigzag", zag: "zigzag", chevron: "zigzag", wave: "waves", wavy: "waves", scale: "scales", mermaid: "scales", triangle: "triangles", sprinkle: "confetti", confetti: "confetti", party: "confetti", swirl: "swirls", swirly: "swirls", spiral: "swirls", curly: "swirls", rainbow: "", cloud: "clouds", cloudy: "clouds", moon: "moons", leaf: "leaves", leaves: "leaves", leafy: "leaves", crown: "crowns", princess: "crowns", prince: "crowns", royal: "crowns", lightning: "bolts", thunder: "bolts", bolt: "bolts", brick: "bricks", plank: "planks", wood: "planks", wooden: "planks", tile: "tiles", tiled: "tiles", stone: "stones", pebble: "stones", rock: "stones", cobble: "stones", grass: "grass", grassy: "grass", snowflake: "snow", snow: "snow", snowy: "snow", squiggle: "squiggles", squiggly: "squiggles", wiggly: "squiggles", scribble: "squiggles"};
/* words a pattern can be made of. One picture for each, with all the words that mean it */
const PICT = {}; `cat kitten kitty 🐱|dog puppy doggy 🐶|bunny rabbit 🐰|unicorn 🦄|horse pony 🐴|dinosaur dino 🦕|trex tyrannosaurus 🦖|dragon 🐉|lion 🦁|tiger 🐯|bear 🐻|teddy 🧸|panda 🐼|koala 🐨|fox 🦊|monkey 🐵|elephant 🐘|giraffe 🦒|zebra 🦓|cow 🐮|pig piggy 🐷|sheep lamb 🐑|goat 🐐|chicken hen 🐔|chick 🐥|duck ducky 🦆|penguin 🐧|owl 🦉|bird 🐦|parrot 🦜|flamingo 🦩|peacock 🦚|swan 🦢|frog froggy 🐸|turtle tortoise 🐢|snake 🐍|crocodile croc alligator 🐊|lizard gecko 🦎|hedgehog 🦔|squirrel 🐿️|mouse 🐭|hamster 🐹|sloth 🦥|otter 🦦|kangaroo 🦘|hippo 🦛|rhino 🦏|wolf 🐺|bat 🦇|butterfly 🦋|bee 🐝|ladybug ladybird 🐞|snail 🐌|bug beetle 🪲|caterpillar 🐛|spider 🕷️|paw pawprint 🐾|fish fishy 🐠|shark 🦈|dolphin 🐬|whale 🐳|octopus 🐙|crab 🦀|jellyfish 🪼|seal 🦭|shell seashell 🐚|starfish ⭐|merman 🧜‍♂️|tree 🌳|pine 🌲|palm 🌴|cactus 🌵|sunflower 🌻|rose 🌹|tulip 🌷|blossom 🌸|mushroom toadstool 🍄|clover shamrock 🍀|sun sunny ☀️|fire flame 🔥|water rain drop raindrop 💧|snowman ⛄|planet saturn 🪐|space galaxy 🌌|earth world 🌍|rocket spaceship 🚀|ufo 🛸|alien 👽|robot 🤖|ghost 👻|monster 👾|pumpkin 🎃|skeleton skull 💀|witch 🧙‍♀️|wizard 🧙|fairy 🧚|magic wand 🪄|gem jewel crystal 💎|ring 💍|bow ribbon 🎀|balloon 🎈|present gift 🎁|christmas 🎄|santa 🎅|candy lolly sweet 🍬|lollipop 🍭|chocolate 🍫|cake 🎂|cupcake 🧁|donut doughnut 🍩|cookie biscuit 🍪|icecream 🍦|pizza 🍕|burger hamburger 🍔|chip fries 🍟|hotdog 🌭|taco 🌮|sushi 🍣|noodle ramen 🍜|popcorn 🍿|egg 🍳|bread 🍞|cheese 🧀|pancake 🥞|apple 🍎|banana 🍌|strawberry 🍓|cherry 🍒|watermelon melon 🍉|grape 🍇|orange 🍊|pineapple 🍍|mango 🥭|peach 🍑|pear 🍐|kiwi 🥝|coconut 🥥|avocado 🥑|carrot 🥕|corn 🌽|broccoli 🥦|tomato 🍅|car 🚗|racecar racing 🏎️|truck lorry 🚚|digger excavator 🏗️|tractor 🚜|bus 🚌|train 🚂|plane aeroplane airplane ✈️|helicopter 🚁|boat ship ⛵|bike bicycle 🚲|scooter 🛴|skateboard 🛹|football soccer ⚽|ball 🏐|basketball 🏀|tennis 🎾|cricket 🏏|guitar 🎸|piano 🎹|drum 🥁|music musical 🎵|dance ballet dancer 🩰|paint art 🎨|book 📚|pencil ✏️|game gaming 🎮|crayon 🖍️|castle 🏰|house home 🏠|tent camping ⛺|umbrella ☂️|hat 🎩|cap 🧢|shoe sneaker 👟|heel 👠|dress 👗|sock 🧦|glasses sunglasses 😎|smile smiley face happy 😀|laugh funny 😂|kiss 😘|poo poop 💩|hand 👋|eye 👀|foot feet footprint 👣|baby 👶|superhero hero 🦸|ninja 🥷|pirate 🏴‍☠️|treasure 💰|key 🔑|anchor ⚓|sword ⚔️|feather 🪶|volcano 🌋|mountain ⛰️|beach 🏖️|carousel 🎠|circus 🎪|clock ⏰|diya lamp 🪔|firework 🎆|sparkle glitter sparkly glittery ✨|peas pea 🫛|blueberry 🫐|acorn nut 🌰|honey 🍯|worm 🪱|camel 🐫|crow raven 🐦‍⬛|deer reindeer 🦌|llama alpaca 🦙|donkey 🫏|goose 🪿|lobster 🦞|squid 🦑|raccoon 🦝|skunk 🦨|badger 🦡`.split("|").forEach((r) => { const w = r.split(" "), e = w.pop(); w.forEach((x) => PICT[x] = e); });
const single = (w) => [w, w.replace(/ies$/, "y"), w.replace(/ves$/, "f"), w.replace(/es$/, ""), w.replace(/s$/, "")];
const find = (m, w) => { for (const x of single(w)) if (Object.hasOwn(m, x)) return m[x]; };
const pale = (c) => { const n = parseInt(c.slice(1), 16), f = (v) => Math.round(v + (255 - v) * .78); return "#" + [n >> 16, n >> 8 & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join(""); };
/* "pink stars on blue", "rainbow hearts", "tiny cats", "yellow" -> a paint, or null when it's something new */
function readPattern(text, was) {
  const raw = String(text).toLowerCase(), em = raw.match(/\p{Extended_Pictographic}(\uFE0F|\u200D\p{Extended_Pictographic})*/u);
  const w = raw.replace(/hot pink/g, "hotpink").replace(/polka ?dots?/g, "polka").replace(/ice cream/g, "icecream").replace(/hot dog/g, "hotdog").replace(/t[- ]rex/g, "trex").replace(/zig ?zags?/g, "zigzag").replace(/[^a-z ]/g, " ").split(/\s+/).filter(Boolean);
  let on = false, fg = [], bg = null, p = null, z = 1, bow = false;
  for (const x of w) { if (x === "on" || x === "background") { on = true; continue; } if (/^(big|giant|huge|large)$/.test(x)) { z = 1.700; continue; } if (/^(tiny|small|little|mini)$/.test(x)) { z = .6; continue; } if (/^rainbow/.test(x)) { bow = true; continue; }
    const s = find(SAME, x), e = find(PICT, x), c = WORDCOL[x]; if (c && !(x === "orange" && /oranges/.test(raw))) { if (on) bg = c; else fg.push(c); continue; } if (s && !p) p = s; else if (e && !p) p = "e:" + e; }
  if (em && !p) p = "e:" + em[0]; if (!p && bow) return {c: fg[0] || "#ffffff", p: "rainbows", z}; if (!p) return fg[0] || bg ? {c: bg || fg[0]} : null;
  const pic = p.startsWith("e:"); let main = pic ? null : fg.shift() || (bow ? "rainbow" : null), c = bg || fg.shift(); if (bow && !pic) { if (main && main !== "rainbow" && !c) c = main; main = "rainbow"; }
  if (!main && !pic) main = {grass: "#2f8f4a", planks: "#6b4020", bricks: "#c8553d", leaves: "#2bb673", bolts: "#ffc531", crowns: "#ffc531", snow: "#5fb8ee"}[p] || pick(["#ff7ab8", "#7b5cff", "#1fa6e0", "#2bb673", "#ff9a3d"]);
  if (!c) c = main && main !== "rainbow" ? {grass: "#8fd76e", bricks: "#f3e0d0", planks: "#c8a27a"}[p] || pale(main) : was && was !== "#2b2b3c" ? was : "#ffffff"; return {c, p, k: main || "#ffffff", z};
}
let spot = "", pad = null;
const SPOTS = () => isOut() ? [["floor", "Ground"], ["wall", "House walls"], ["roof", "Roof"]] : [["paper", "Wallpaper"], ["floor", "Floor"], ["wall", "Outside walls"], ["roof", "Roof"]];
const getPaint = (s) => { const h = house(), r = room(), p = s === "paper" ? h.paper && h.paper[r] || {c: h.wall} : s === "floor" ? h.floor && h.floor[r] || {c: isOut() ? "#8fd76e" : "#c8a27a"} : h.out && h.out[s] || {c: h[s]}; return p; };
function setPaint(s, p) {
  const h = house(), r = room(); if (s === "paper" || s === "floor") { (h[s] = h[s] || {})[r] = p; } else { h[s] = p.c; h.out = h.out || {}; if (K.plain(p)) delete h.out[s]; else h.out[s] = p; }
  k.save(); k.renderStage();
}
function paint(box) {
  const S1 = SPOTS(); if (!S1.some((x) => x[0] === spot)) spot = S1[0][0]; const p = getPaint(spot), has = !K.plain(p), out = spot === "wall" || spot === "roof";
  const dot = (c, n, key, on) => `<button type="button" class="hdot" data-${key}="${c}" aria-label="${n}" aria-pressed="${on}" style="background:${c === "rainbow" ? "conic-gradient(#ff5c7a,#ff9a3d,#ffd23f,#3ccf7e,#2fa8ee,#8a63ff,#ff5c7a)" : c}"></button>`;
  box.innerHTML = `<div class="seg" role="group" aria-label="What to paint">${S1.map(([id, n]) => `<button type="button" data-spot="${id}" aria-pressed="${spot === id}">${n}</button>`).join("")}</div>${out ? `<div class="hsee">${k.houseSvg(house(), false)}</div>` : ""}
    <form class="htype" id="hType"><label for="hWord">Type any pattern</label><div><input id="hWord" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="pink stars, cats, dinosaurs"><button class="btn primary">Make it</button></div></form><p class="hnote" id="hNote" role="status">${k.esc(note)}</p>
    <h3 class="tsub">Colour</h3><div class="hdots">${COLS.map(([c, n]) => dot(c, n, "c", p.c === c)).join("")}<label class="hdot any" aria-label="Any colour"><span>Any</span><input type="color" id="hAny" value="${K.okCol(p.c, "#ff7ab8")}"></label></div>
    <h3 class="tsub">Pattern</h3><div class="hpats"><button type="button" data-p="" aria-pressed="${!has}"><span class="none"></span><small>Plain</small></button><button type="button" id="hDraw" aria-pressed="${!!p.d}">${p.d ? K.swatch(p) : `<span class="none">✏️</span>`}<small>Draw my own</small></button>${Object.entries(K.PATS).map(([id, [n]]) => `<button type="button" data-p="${id}" aria-pressed="${p.p === id && !p.d}">${K.swatch({c: p.c, p: id, k: p.k && !p.d ? p.k : p.c === "#ffffff" ? "#ff7ab8" : "#ffffff", z: 1})}<small>${n}</small></button>`).join("")}</div>
    ${has && !p.d && !String(p.p).startsWith("e:") ? `<h3 class="tsub">Pattern colour</h3><div class="hdots">${dot("rainbow", "Rainbow", "k", p.k === "rainbow")}${COLS.map(([c, n]) => dot(c, n, "k", p.k === c)).join("")}</div>` : ""}
    ${has ? `<div class="seg" role="group" aria-label="Pattern size">${[[.6, "Small"], [1, "Middle"], [1.700, "Big"]].map(([z, n]) => `<button type="button" data-z="${z}" aria-pressed="${(p.z || 1) === z}">${n}</button>`).join("")}</div>` : ""}${spot === "paper" || (spot === "floor" && !isOut()) ? `<p class="hclear"><button type="button" class="btn" id="hAll">Do every room like this</button></p>` : ""}`;
  const on = (sel, fn) => box.querySelectorAll(sel).forEach((b) => b.onclick = () => fn(b.dataset, b)), set = (q, msg = "") => { note = msg; const y = box.scrollTop; setPaint(spot, q); k.tone(700, .08); paint(box); box.scrollTop = y; };
  on("[data-spot]", (d) => { spot = d.spot; note = ""; paint(box); }); on("[data-c]", (d) => set({...p, c: d.c})); on("[data-k]", (d) => set({...p, k: d.k})); on("[data-z]", (d) => set({...p, z: +d.z}));
  on("[data-p]", (d) => set(d.p ? {c: p.c, p: d.p, k: p.k && !p.d ? p.k : p.c === "#ffffff" ? "#ff7ab8" : "#ffffff", z: p.z || 1} : {c: p.c}));
  $("hAny").onchange = (e) => set({...p, c: e.target.value}); $("hDraw").onclick = () => { note = ""; drawPad(box, p.d ? p : {c: p.c, d: []}); };
  $("hType").onsubmit = (e) => { e.preventDefault(); const t = $("hWord").value.trim(); if (!t) return; $("hWord").blur(); const q = readPattern(t, p.c);
    if (q) { k.fanfareSoft(); set(q, "Ta-da!"); } else drawPad(box, {c: p.c, d: []}, "That's a new one! Draw it once and I'll put it everywhere."); };
  if ($("hAll")) $("hAll").onclick = () => { const h = house(); h[spot] = h[spot] || {}; for (const [r, , kind] of k.roomsOf(h)) if (kind === "in") h[spot][r] = {...p}; k.save(); k.fanfareSoft(); $("hAll").textContent = "Every room matches now"; };
}
/* a little drawing square that repeats all over the wall */
function drawPad(box, start, msg = "Draw something here. It repeats all over!", to = {}) {
  const d = (start.d || []).map((s) => [...s]); let col = "#e0457b", fat = 3, cur = null; const cols = ["#e0457b", "#ff9a3d", "#ffd23f", "#2bb673", "#1fa6e0", "#7b5cff", "#7a4a28", "#2b2b3c", "#ffffff"];
  const pic = () => `<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill="${K.okCol(start.c, "#fff")}"/>${K.tile({d})}</svg>`, use = () => { if (d.length) (to.use || ((p) => setPaint(spot, p)))({c: start.c, d, z: start.z || 1}); };
  box.innerHTML = `<p class="hnote">${msg}</p><div class="hpad" id="hPad" role="img" aria-label="Drawing square">${pic()}</div><div class="hdots">${cols.map((c) => `<button type="button" class="hdot" data-pc="${c}" aria-label="Pen colour" aria-pressed="${c === col}" style="background:${c}"></button>`).join("")}</div>
    <div class="seg"><button type="button" data-fat="1.6">Thin</button><button type="button" data-fat="3" aria-pressed="true">Middle</button><button type="button" data-fat="6">Fat</button></div><div class="hrow"><button type="button" class="btn" id="hUndo">Undo</button><button type="button" class="btn primary" id="hUse">Done</button></div>`;
  const pd = $("hPad"), at = (e) => { const r = pd.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 400) / 10, Math.round((e.clientY - r.top) / r.height * 400) / 10]; };
  pd.onpointerdown = (e) => { e.preventDefault(); if (d.length >= 40) return; try { pd.setPointerCapture(e.pointerId); } catch (x) {} const [x, y] = at(e); cur = [col, fat, x, y, x, y]; d.push(cur); pd.innerHTML = pic(); };
  pd.onpointermove = (e) => { if (!cur || cur.length > 160) return; const [x, y] = at(e), n = cur.length; if (Math.hypot(x - cur[n - 2], y - cur[n - 1]) < 1) return; cur.push(x, y); pd.innerHTML = pic(); };
  pd.onpointerup = pd.onpointercancel = () => { if (cur) { cur = null; use(); } };
  box.querySelectorAll("[data-pc]").forEach((b) => b.onclick = () => { col = b.dataset.pc; box.querySelectorAll("[data-pc]").forEach((x) => x.setAttribute("aria-pressed", x === b)); });
  box.querySelectorAll("[data-fat]").forEach((b) => b.onclick = () => { fat = +b.dataset.fat; box.querySelectorAll("[data-fat]").forEach((x) => x.setAttribute("aria-pressed", x === b)); });
  $("hUndo").onclick = () => { d.pop(); pd.innerHTML = pic(); use(); }; $("hUse").onclick = () => { use(); note = d.length ? "Ta-da!" : ""; k.fanfareSoft(); (to.done || paint)(box); };
}

// ------------------------------------------------------------------ what the room does when it's tapped
// [what pops out, sound, what it says out loud on the screen]
const ACT = {
  clock: [["🕒"], "bell"], books: [["📖"], "chime"], pic: [["🎨"], "chime"], tap: [["💧", "💧", "🫧"], "splash"], pans: [["🍳", "🎵"], "bell"], plant: [["🍃", "🍃"], "rustle"], toys: [["🧸", "🚗", "🪀"], "boing"], light: [["✨"], "chime"], shell: [["🌊"], "splash", "Shhh, it's the sea!"], rope: [["🛟"], "boing"], tea: [["♨️", "🍪"], "splash"], egg: [["🐣"], "quack"],
  throne: [["👑"], "cheer"], toad: [["🍄", "✨"], "boing", "Hello!"], parrot: [["🪶"], "quack", "Hello! Hello!"], drum: [["🥁", "🎵"], "tune"], radio: [["🎵", "🎶", "🎵"], "tune"], jukebox: [["🎶", "🕺", "🎵"], "tune"], moonlamp: [["🌙", "⭐"], "chime"], cloudsofa: [["☁️"], "boing"], chime: [["⭐"], "chime"], hay: [["🌾", "🐭"], "rustle"], cow: [["🥛"], "roar", "Moo!"], horse: [["🥕"], "rustle", "Neigh!"], chick: [["🐥"], "quack", "Cheep!"],
  horn: [["🎵"], "roar", "Ahoy!"], sonar: [["🐟"], "bell"], blink: [["💡"], "chime"], scope: [["🏝️", "🐬"], "whee", "Land ahoy!"], wheel: [["💨"], "whee"], tree: [["🍎", "🍃"], "rustle"], pond: [["🐸"], "splash", "Ribbit!"], house: [["🔔"], "bell"], ball: [["🏐"], "boing"], flamingo: [["💦"], "splash"], swan: [["🪶"], "splash"], fountain: [["💦", "💦"], "splash"], statue: [["🐦"], "chime"], boat: [["💨", "🌊"], "whee"], gull: [["🍟"], "quack", "Squawk!"], crab: [["🦀"], "boing", "Snip snap!"], crow: [["🐦‍⬛"], "rustle", "Shoo!"],
  snowman: [["❄️", "❄️"], "chime", "Brrr!"], penguin: [["🐟"], "quack", "Honk!"], fairy: [["✨", "🌟", "✨"], "chime"], mail: [["💌"], "bell"], bee: [["🐝", "🍯"], "rustle", "Buzz!"], tent: [["🔦"], "rustle"], marsh: [["🍡"], "boing", "Yum!"], falls: [["💦", "🌈", "💦"], "splash"], croc: [["💦"], "roar", "Snap!"], monkey: [["🍌"], "boing", "Ooh ooh!"], balloon: [["🎈"], "whee"], bow: [["🌈"], "chime"], greenhouse: [["🌱"], "rustle"], chest: [["🪙", "💎", "👑"], "cheer"], pool: [["💦", "💦"], "splash"], robe: [["👗", "🎩", "🧦"], "whee"], swing: [["😄"], "whee"],
  fan: [["💨", "💨"], "whee"], vent: [["💨"], "rustle"], lamp: [["✨"], "chime"], ivy: [["🐞"], "rustle"], flap: [["🐱"], "boing", "Meow!"], door: [["👋"], "bell", "Knock knock!"], bricks: [["🐜"], "boing"],
  "sea-whale": [["💦", "🎵"], "roar", "Whoooo!"], "sea-turtle": [["🫧"], "splash"], "sea-dolphin": [["💦"], "whee", "Eee eee!"], "sea-ray": [["🫧", "🫧"], "splash"], "sea-jelly": [["✨"], "chime"], "sea-octopus": [["👋", "👋"], "boing", "Hello!"], "sea-shoal": [["🐟", "🐟", "🐟"], "splash"], "sea-horse": [["🫧"], "chime"], "sea-lamp": [["💡"], "chime"],
};
const JUMP = new Set(["clock", "pans", "toys", "drum", "radio", "jukebox", "ball", "snowman", "penguin", "chick", "crab", "gull", "monkey", "parrot", "toad", "chest", "cow", "horse", "bee", "mail", "horn", "egg", "wheel", "throne", "sonar", "balloon", "croc", "swan", "flamingo", "fairy", "boat"]);
let digs = 0;
function repaint() { const o = $("stage") && $("stage").querySelector(".rsc"); if (!o) return; o.outerHTML = K.scene(house(), room()); }
/* returns true when the picture dealt with the tap */
function poke(e, x, y) {
  const g = e.target.closest && e.target.closest("#stage [data-f]"), st = $("stage"); if (!g) { if (!st.querySelector(".rsc")) return false; k.tone(700, .04, 0, "sine", .04); k.pops(st, x, y, ["✨"]); return true; }
  const f = g.dataset.f, h = house(), snd = (n) => (k.SOUNDS[n] || k.SOUNDS.chime)(), pop = (l) => k.pops(st, x, y, l), say = (t) => k.sayBubble({x, y: Math.max(26, y), s: 1}, t);
  if (HOOK[f]) return HOOK[f]({g, h, x, y, snd, pop, say, st}), true;
  if (f === "win" || f === "sky") { h.sky = ((h.sky === undefined ? (h.type === "caravan" && f === "sky" ? 3 : 0) : h.sky) + 1) % 5; k.tone(500 + h.sky * 80, .12); k.save(); repaint(); return true; }
  if (f === "rug") { digs++; if (digs % 3) { k.tone(240, .06, 0, "triangle"); pop(["💨"]); } else { pop(["🐭"]); say("Squeak!"); } return true; }
  if (f === "fire" || f === "oven" || f === "beam") { h.on = h.on || {}; const was = f === "oven" ? h.on.oven : h.on[f] !== 0; h.on[f] = was ? 0 : 1; snd(was ? "rustle" : "chime"); if (f === "oven" && !was) pop(["🍪"]); if (f === "fire" && !was) pop(["🔥"]); k.save(); repaint(); return true; }
  if (f === "up" || f === "down") { const d = h.deep === undefined ? 1 : h.deep, n = Math.max(0, Math.min(2, d + (f === "up" ? -1 : 1))); snd(f === "up" ? "whee" : "splash"); if (n === d) say(d ? "We're at the bottom!" : "We're at the top!"); else { h.deep = n; k.save(); repaint(); say(["Hello, sunshine!", "Down to the reef!", "It's dark down here!"][n]); } return true; }
  if (f === "grow") { grow(h, +g.dataset.i, g, x, y); return true; }
  if (f === "slide" || f === "dive") { ride(f, x, y); return true; }
  if (f === "bed") { const m = meta(), c = who(); if (c && !c.z && m.beds) return tuck(c), true; k.tone(300, .15); pop(["🪶", "🪶"]); return true; }
  if (f === "swing" || f === "robe") { const c = who(); if (f === "robe" && c) k.fx(c, "spin"); }
  const a = ACT[f]; if (!a) { k.tone(700, .05); pop(["✨"]); return true; } pop(a[0]); snd(a[1]); if (a[2]) say(a[2]);
  if (JUMP.has(f)) { g.classList.remove("hjump"); void g.getBoundingClientRect(); g.classList.add("hjump"); setTimeout(() => g.classList.remove("hjump"), 700); }
  if (["drum", "radio", "jukebox"].includes(f)) k.dance(); if (f === "swing") { g.classList.add("hgo"); setTimeout(() => g.classList.remove("hgo"), 3200); } return true;
}
const KINDS = {}, SETTLED = [], LEAVE = [], DRESS = [];   // KINDS[thing id] = {look, name, react, settled}; SETTLED: (thing) => true when it dealt with being put down; LEAVE: called when the child leaves the house; DRESS: (thing, character) => how to draw them, or nothing
const HOOK = {};   // other parts of the house can take over a tap: HOOK.fridge = ({say, pop}) => ...
/* gardens: soil, a sprout, a little plant, then a flower or something to eat. Another tap picks it. Nothing dies and nothing has to be waited for */
function grow(h, i, g, x, y) {
  const r = room(), l = ((h.beds = h.beds || {})[r] = h.beds[r] || []); while (l.length <= i) l.push(0); l[i] = ((l[i] || 0) + 1) % 4; const v = l[i], t = g.querySelector("text"), e = t ? t.textContent : "";
  const next = document.createElement("div"); next.innerHTML = K.scene(h, r); const n = next.querySelector(`[data-f="grow"][data-i="${i}"]`); if (n) g.replaceWith(n);
  if (v === 0) { (HOOK.picked || (() => {}))(e); k.pops($("stage"), x, y - 6, [e, "✨"]); k.SOUNDS.boing(); } else { k.pops($("stage"), x, y - 4, v === 3 ? ["✨", "✨"] : ["💧"]); k.tone([0, 330, 440, 660][v], .12); } k.save();
}
/* who's going: the character that was tapped last, or the next one along */
let turn = 0; const chars = () => k.roomList().filter((t) => k.isChar(t.id)); function who() { const l = chars(), s = k.selected(); return s && k.isChar(s.id) ? s : l.length ? l[turn++ % l.length] : null; }
const inPool = (t) => { const p = meta().pool; return !!p && t.x > p[0] && t.x < p[2] && t.y > p[1] && t.y < p[3]; };
function ride(f, x, y) {
  const m = meta(), path = m[f], c = who(); if (!path) return; if (!c) { k.SOUNDS.whee(); k.pops($("stage"), x, y, ["😄"]); k.sayBubble({x, y, s: 1}, "Put someone here to have a go!"); return; }
  delete c.z; delete c.b; const go = (i) => { const [px, py] = path[i], el = k.elOf(c), last = i === path.length - 1; c.x = px; c.y = py; if (!el) return;
      el.classList.remove("swim"); el.style.zIndex = 80; el.style.transition = k.calm ? "none" : `left ${last ? .45 : .6}s ease-in, top ${last ? .45 : .6}s ease-in`; el.style.left = px + "%"; el.style.top = py + "%";
      later(() => { if (!last) { k.SOUNDS.whee(); go(i + 1); return; } k.renderStage(); if (inPool(c)) { k.SOUNDS.splash(); k.pops($("stage"), px, py, ["💦", "💦", "💦"]); } k.sayBubble(c, pick(["Wheee!", "Again!", "Splash!", "Woo-hoo!"])); k.save(); }, k.calm ? 60 : last ? 470 : 640); };
  k.tone(420, .08); go(0);
}
function tuck(c) { const l = meta().beds || [], free = l.find(([x, y]) => !k.roomList().some((o) => o !== c && o.b && Math.hypot(o.x - x, o.y - y) < 6)) || l[0]; if (!free) return false; [c.x, c.y] = free; c.z = 1; c.b = 1; c.f = 0; [392, 330, 262].forEach((f, i) => k.tone(f, .35, i * .25, "sine", .07)); k.unselect(); k.renderStage(); k.sayBubble(c, "Night night!"); k.save(); return true; }

/* a character as a picture, with anything they wear on top (x: drawn just under the head) */
const figure = (c, size = 40, o) => { const s = k.charSvg(c, size, o); return c.x ? s.replace('<g class="hd"', () => c.x + '<g class="hd"') : s; };

// ------------------------------------------------------------------ what index.html asks about a thing in the room
const api = {
  guest: null, KINDS, SETTLED, LEAVE, DRESS, figure, emojiFor: (words) => { for (const w of String(words).toLowerCase().split(/[^a-z]+/).reverse()) { const e = w && find(PICT, w); if (e) return e; } return ""; },
  leave() { LEAVE.forEach((f) => f()); }, person: () => null,
  thing: (t) => KINDS[t.id] ? KINDS[t.id].look(t) : "", nameOf: (t) => KINDS[t.id] ? KINDS[t.id].name(t) : "", react: (t) => { if (KINDS[t.id]) KINDS[t.id].react(t); },
  COLS, drawPad, toTop, pick, draw, houses, poke, PARTS, HOOK, EXTRA, ACT, readPattern, show: (p) => { panel = p; draw(); }, get kit() { return k; }, tuck, inPool, repaint, meta, later, who, side,
  setKit(kit) { k = kit; },
  /* extra classes: swimming, floating, or tucked up in bed */
  cls: (t) => t.b ? "abed" : !meta().pool || !inPool(t) ? "" : k.isChar(t.id) ? "swim" : "float",
  /* swimmers change into their swimming things, sleepers get a quilt */
  look(t, c) {
    if (t.b) return k.charSvg({...c, e: "sleepy", a: "none"}, 40) + `<b class="quilt" style="background:${K.okCol(house().roof, "#7b5cff")}"></b><b class="zzz">💤</b>`;
    if (inPool(t)) { const sw = KQChars.SWIM.some((x) => x[0] === c.o) || c.l === "tail"; return k.charSvg({...c, o: sw ? c.o : "rash", mk: sw ? c.mk : undefined, a: ["guitar", "ball", "book", "teddy", "umbrella", "brush", "binoculars", "headphones"].includes(c.a) ? "none" : c.a}, 40, {arms: "up"}) + `<b class="ripple"></b>`; }
    for (const f of DRESS) { const x = f(t, c); if (x) return x; } if (c.x) return figure({...c, e: t.z ? "sleepy" : c.e, a: t.w ? "crown" : c.a}) + (t.z ? `<b class="zzz">💤</b>` : "");
    return "";
  },
  /* something was put down: true when it's been dealt with */
  settled(t) {
    const m = meta(), char = k.isChar(t.id), bedded = t.b; if (char && t.b) { delete t.b; delete t.z; }
    if (char && m.beds && m.beds.some(([x, y]) => Math.abs(t.x - x) < 15 && Math.abs(t.y - y) < 13)) return tuck(t);
    const el = k.elOf(t), was = el && (el.classList.contains("swim") || el.classList.contains("float")), now = inPool(t); if (was !== now || bedded) k.renderStage(); if (now && !was) { k.SOUNDS.splash(); k.pops($("stage"), t.x, t.y, ["💦", "💦"]); if (char) k.sayBubble(t, pick(["Splash!", "It's warm!", "Look, I'm swimming!"])); return true; }
    if (KINDS[t.id] && KINDS[t.id].settled && KINDS[t.id].settled(t)) return true; return SETTLED.some((f) => f(t));
  },
  /* someone in a bed was woken up */
  woke(t) { if (!t.b) return; delete t.b; t.x = Math.min(90, t.x + 4); t.y = 78; k.renderStage(); },
};
return api;
})();
