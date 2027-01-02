/* Kids Quiz House: how each food is eaten. One list for the whole game, for the 3D places (eat.js) and the flat ones (flat.js).
   A plain script and a module at once: it only sets KQEat.how(food). food is an entry of cooking/foods.js, a made-up food {name, shape}, or a word ("pizza").
   Answer: {tool, mode, ...}
     tool  fork | knife (fork and knife) | spoon | sticks (chopsticks) | hand | hands (both) | drink
     mode  sweep (eaten across the plate) | level (goes down in a bowl) | hold (picked up and bitten) | drink
     one   it is a single thing, however many bits it is drawn with      in   the colour inside, seen where it was bitten
     dir   the side that goes to the mouth, in the food's own drawing    up   how steeply it is held (radians)    lick  licked, not bitten
   To add a food: nothing, if its shape is here already. Otherwise one word in KIND (by shape) or ONE (by food id). */
(() => {
const G = typeof globalThis !== "undefined" ? globalThis : window; if (G.KQEat && G.KQEat.how) return;
const KIND = {
  burger: "hands one", pizza: "hand slice", drum: "hand in#fff0dc", drumred: "hand in#fff0dc", nuggets: "hand in#fff6e0", fishchips: "fork", sticks: "hand in#fff3dc", hotdog: "hand one end", sausages: "knife", mash: "fork", noodle: "fork level twirl", pasta: "fork level", slab: "fork", dumpling: "sticks", balls: "hand in#fff6e0",
  roast: "knife", steak: "knife", pie: "hand one in#7a4527", roll: "hand in#8a4b2a", rolls: "hand in#a9c46a", flat: "hand one", soup: "spoon level", rice: "spoon level", dosa: "hand one end in#ffd75a", donuts: "hand in#f8e6c0", samosa: "hand in#e8c050", cubes: "hand", sushi: "sticks", onigiri: "hand in#ff8a60", skewer: "hand end", salad: "fork level", sub: "hands one end", bowlfun: "spoon level", taco: "hand", nachos: "hand", dip: "hand",
  pretzel: "hand one", chips: "hand", popcorn: "hand", bowlballs: "spoon level", cheese: "hand", crackers: "hand", sandwich: "hand", toastie: "hand", egg: "spoon", dessertbowl: "spoon level", bar: "hand one", toast: "hand", bigbreak: "knife", pancakes: "knife", waffle: "knife", cereal: "spoon level", croissant: "hand one in#f8e6c0", scroll: "hand one", cupcake: "hand in#f6dfae", fruit: "hand in#fff6dc", banana: "hand end in#fffbe6", pear: "hand one in#fffbe6", mango: "spoon", berries: "hand in#ffb0b8", melon: "hand top",
  pineapple: "fork", coconut: "drink", carrots: "hand end", broccoli: "fork", cob: "hands", slices: "hand", potato: "knife", pumpkin: "fork", slice: "fork", cookies: "hand", ginger: "hand one", macaron: "hand", eggs: "hand in#6b3a1f", icecream: "spoon level", pop: "hand far lick", jelly: "spoon", floss: "hand one top lick", lollipop: "hand top lick", pav: "fork", fishy: "fork", fillet: "knife", prawns: "hand", crab: "fork", lobster: "fork", bacon: "knife", friedegg: "fork",
  loaf: "hand one in#f8e6c0", partycake: "fork", canes: "hand top lick", leafy: "fork", eggplant: "knife", bulbs: "fork", spears: "fork", pot: "spoon level", jar: "spoon taste", bottle: "spoon taste", butter: "knife", ice: "spoon", lunchbox: "hand", drink: "drink", mug: "drink",
};
/* foods that are not eaten the way their shape says */
const ONE = {
  ramen: "sticks level twirl", "chow-mein": "sticks level twirl", "pad-thai": "sticks level twirl", pho: "sticks level twirl", laksa: "sticks level twirl", ravioli: "fork", pierogi: "fork", gnocchi: "fork", meatballs: "fork", "gulab-jamun": "spoon", snails: "fork", calamari: "fork", omelette: "fork", uttapam: "hand one", "scrambled-eggs": "fork level", paella: "fork level", "teriyaki-chicken": "sticks level", "fried-rice": "spoon level", kimchi: "sticks level",
  paneer: "fork", "sweet-and-sour-chicken": "fork", tofu: "sticks", "roast-vegetables": "fork", "apple-pie": "fork", "fruit-tart": "fork", "shepherds-pie": "fork", tempura: "sticks", tteokbokki: "sticks", "green-beans": "fork", enchiladas: "knife", dolmades: "fork", crepes: "fork", "peking-duck": "hand", poutine: "fork", "halal-snack-pack": "fork", zucchini: "fork", "beans-on-toast": "knife", "eggs-on-toast": "knife", "french-toast": "knife", "ham": "knife",
  "party-mix": "hand level", nuts: "hand level", grapes: "hand level", "green-grapes": "hand level", cherries: "hand level", olives: "hand level", lychees: "hand level", raspberries: "hand level", blackberries: "hand level", edamame: "hand level", raisins: "hand level", bubblegum: "hand level", mushrooms: "fork level", "sweet-potato": "hand", "kiwi-fruit": "spoon", papaya: "spoon", passionfruit: "spoon", "dragon-fruit": "spoon", "banana-split": "spoon level", idli: "hand", tomato: "hand in#ff8a7a", capsicum: "hand in#fff3dc", plum: "hand in#f0b04a", mandarin: "hand in#ffc27a", orange: "hand in#ffc27a", "toffee-apple": "hand in#fff6dc",
  /* My World's own pictures and the school lunch */
  apple: "hand in#fff6dc", muffin: "hand", juice: "drink", milk: "drink", water: "drink", bottle: "drink", carrot: "hand", yoghurt: "spoon level", grapesbox: "hand", wrap: "hand one end", egg: "spoon",
};
const MADE = {stack: "fork", balls: "hand", star: "hand one", heart: "hand one", cone: "fork", noodles: "fork twirl", soup: "spoon level", swirl: "spoon", cloud: "hand", blocks: "hand"};
/* what a made-up name tells us, when it says more than the shape does */
const WORDS = [[/\b(soup|stew|curry|porridge|cereal|yog\w*|custard|pudding|jelly|ice ?cream|dal|rice|biryani)\b/i, "spoon"], [/\b(noodles?|pasta|spaghetti|salad|steak|cake|pie|omelette|egg)\b/i, "fork"], [/\b(sandwich|burger|cookies?|biscuits?|bread|toast|pizza|apple|bar|chips?|lolly|lollies|candy|sweets?|donut|wrap|roti|dosa|naan)\b/i, "hand"]];
const read = (s) => { const w = s.split(" "), o = {tool: w[0]}; for (const q of w.slice(1)) { if (q.startsWith("in#")) o.in = q.slice(2); else o[q] = 1; } const hand = /^hands?$/.test(o.tool); o.mode = o.tool === "drink" ? "drink" : o.level ? "level" : hand ? "hold" : "sweep"; return o; };
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function how(f) {
  if (!f) return read("fork"); if (typeof f === "string") return read(ONE[norm(f)] || KIND[norm(f)] || KIND[norm(f).replace(/s$/, "")] || "hand");
  if (f.shape) { const o = read(MADE[f.shape] || "fork"), w = WORDS.find(([r]) => r.test(f.name || "")); if (w && f.shape !== "soup" && f.shape !== "noodles") { const n = read(w[1] + (w[1] === "hand" && !/^(balls|cloud|blocks)$/.test(f.shape) ? " one" : "")); return {...n, mode: n.mode}; } return o; }
  return read(ONE[f.id || norm(f.name)] || KIND[f.kind] || "fork");
}
/* what each tool is called, for the words a screen reader hears */
const NAMES = {fork: "a fork", knife: "a knife and fork", spoon: "a spoon", sticks: "chopsticks", hand: "their hand", hands: "both hands", drink: "a cup"};
G.KQEat = Object.assign(G.KQEat || {}, {how, NAMES, KIND, ONE, MADE});
})();
