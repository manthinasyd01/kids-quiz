import {night, stars, hills, land, tree, bush, puddle, owl, button, moonCoat, cloud, frog, who, head, bed, room, windowPane, R, O, P, L, G, each, shine, house, moon, heart, grassTuft} from "../art.js";
const T = {c: "#a86b45", h: "curlyfade", hc: "#1d1410", o: "pyjamas", oc: "#ff8a1f"};
const out = () => night() + stars(30, 170) + hills(206, "#4b568f") + tree(22, 236, 1.1, "#2f6458", "#3f7d6a") + land(228, "#4f8a6a", {top: 0});
const pond = (x, y, r) => O(x, y, r + 8, r * .3 + 6, "#8f9a78") + O(x, y, r, r * .3, "#3f6fb0", "#6f9fe0") + O(x - r * .3, y - r * .1, r * .4, r * .05, "#7fb0ea");
const ribbon = (pts, bx, by) => pts.map(([x, y]) => L(`M${x} ${y}Q${(x + bx) / 2} ${(y + by) / 2 + 14} ${bx} ${by - 12}`, "#ff8fc0", 3)).join("");
export default {pages: [
  {t: "One night, something small fell out of the sky. Plop! It landed in Tomasi's pond.", a: "Something shiny splashes into a dark pond under the stars.", f: "wow",
    s: () => out() + house(338, 232, 1.1, "#cfd3f0", "#5b4a7a") + pond(196, 264, 120) + L("M196 30V150", "#dfe6f5", 3, `stroke-dasharray="6 12" opacity=".7"`) + P("M168 258Q150 214 176 226Q190 196 204 226Q236 206 224 258Z", "#a9d0f5") + button(196, 208, .8) + each(6, (i) => O(150 + i * 19, 196 + (i % 2) * 16, 3, 5, "#cfe6fb"))},
  {t: "It was round, and silver, and as big as a plate. It had four holes in it.", a: "Tomasi holds up a big silver button with four holes.", f: "oh",
    s: () => out() + pond(320, 272, 70) + who(T, 130, 284, 178, {arms: "up", m: "oh"}) + button(236, 150, 2.6)},
  {t: "Tomasi looked up. The moon was holding its coat shut with one hand.", a: "The moon wears a blue coat with a button missing.", f: "ha",
    s: () => night() + stars(40, 280, 9) + cloud(70, 240, 1.300, "#8a90cf") + cloud(330, 262, 1.500, "#8a90cf") + moonCoat(200, 172, 2)},
  {t: "Tomasi asked, \"Is this your button?\" The moon said, \"Yes, and it is chilly up here!\"", a: "Tomasi shows the button to the moon.", f: "aww",
    s: () => out() + moonCoat(290, 108, 1.250, {m: "oh"}) + who(T, 122, 284, 164, {arms: "up"}) + button(178, 176, 1.200)},
  {t: "Tomasi had no ladder as long as that. So he asked the owls to help.", a: "Four owls sit on a branch and listen to Tomasi.", f: "aww",
    s: () => night() + stars(24, 120) + land(262, "#4f8a6a", {top: 0}) + P("M410 122Q250 140 96 128L92 138Q250 156 410 146Z", "#6b4a3a") + R(376, -4, 40, 306, "#6b4a3a", 0) + owl(136, 118, 1, "#a9774c") + owl(202, 124, 1, "#8f86b8") + owl(268, 124, 1, "#c98f5c") + owl(334, 120, 1, "#8a9a6f") + who(T, 86, 292, 132, {m: "oh"}) + button(150, 268, 1)},
  {t: "Four owls held a ribbon in their beaks. Up went the button, past the trees and past the clouds.", a: "Four owls fly up with the button on pink ribbons.", f: "wow",
    s: () => night() + stars(30, 290, 7) + cloud(56, 214, 1.200, "#8a90cf") + cloud(344, 232, 1.300, "#8a90cf") + tree(120, 316, .9, "#2f6458", "#3f7d6a") + tree(290, 322, .9, "#2f6458", "#3f7d6a") + ribbon([[86, 92], [160, 54], [240, 54], [314, 92]], 200, 176) + button(200, 180, 1.500) + owl(82, 100, 1, "#a9774c") + owl(160, 62, 1, "#8f86b8") + owl(240, 62, 1, "#c98f5c") + owl(318, 100, 1, "#8a9a6f")},
  {t: "The moon did up its coat. It glowed warm and bright.", a: "The moon smiles in its buttoned coat, glowing.", f: "aww",
    s: () => night() + stars(40, 280, 9) + cloud(70, 246, 1.300, "#a9aede") + cloud(330, 262, 1.500, "#a9aede") + moonCoat(200, 172, 2, {shut: 1}) + shine(82, 92, 1.300, "#ffe9a8") + shine(322, 80, 1.300, "#ffe9a8") + shine(316, 180, 1, "#ffe9a8")},
  {t: "Now, when Tomasi goes to bed, a silver light comes in. It is the moon, saying thank you.", a: "Moonlight shines on Tomasi, asleep in bed.", f: "sleepy",
    s: () => room("#4f5598", "#6f5148") + windowPane(236, 30, 124, 104, night() + stars(16, 130) + moonCoat(298, 92, .62, {shut: 1})) + P("M240 140 356 140 250 276 60 276Z", "#dfe6ff").replace("/>", ` opacity=".16"/>`) + bed(168, 276, 1.450, "#ff9a5c", head(T, -34, -56, 54, {e: "sleepy"}))},
]};
