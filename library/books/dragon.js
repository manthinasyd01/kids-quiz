import {sky, hills, land, sun, cloud, tree, bush, cave, bubble, hat, cake, kite, goat, goatHat, bunting, who, R, O, P, L, G, each, rug, glow, shine, puff, daisy, heart} from "../art.js";
const T = {c: "#6e4429", h: "flattop", hc: "#1d1410", o: "hoodie", oc: "#e8504a"}, D = {t: "dragon", c: "#8bd67a", h: "none", o: "overalls", oc: "#ffb648", e: "round", m: "smile"};
const W1 = {c: "#f1c39b", h: "plaits", hc: "#c9682f", o: "dress", oc: "#2fa8ee"}, W2 = {c: "#e0ac69", h: "topknot", hc: "#1d1410", o: "tee", oc: "#2bb673"}, W3 = {c: "#c68642", scarf: "#17b3a6", o: "jumper", oc: "#8a63ff"};
const home = () => cave() + P("M-2 302V256Q200 236 402 256V302Z", "#8f7f9e") + rug(200, 276, 150, "#e0688a");
const warm = glow(200, 200, 190, "#ffd98a", .6, 130);
const hill = () => sky() + sun(350, 48, 20) + cloud(70, 50, .9) + hills(214) + P("M-2 302V250Q110 170 250 188T402 236V302Z", "#8ed073") + P("M270 210Q276 140 330 138T392 232Z", "#8d86a8", true) + P("M300 218Q304 166 332 166T366 226Z", "#4a4560");
export default {pages: [
  {t: "Crumpet was a small green dragon. He lived in a cave with his best friend, Theo.", a: "Theo and a small green dragon stand together in a cosy cave.", f: "aww",
    s: () => home() + warm + who(D, 142, 276, 160, {e: "happy"}) + who(T, 256, 276, 160, {m: "grin"}) + G(340, 262, 1, P("M-16 0H16L12-10H-12Z", "#b5793f") + P("M0-44Q18-24 8-8H-8Q-20-22 0-44Z", "#ff9a3d") + P("M0-28Q9-18 4-8H-4Q-9-16 0-28Z", "#ffe08a"))},
  {t: "One day, Crumpet's nose began to tickle. \"Ah, ah, ah,\" went Crumpet.", a: "Crumpet screws up his eyes, about to sneeze. Theo stares.", f: "oh",
    s: () => home() + warm + who(D, 164, 282, 206, {e: "sleepy", m: "oh"}) + who(T, 312, 282, 146, {m: "oh"}) + L("M96 90l-14-10M88 116H70M108 68l-6-16", "#ffe08a", 4)},
  {t: "Choo! Out came a hundred bubbles.", a: "The cave fills with bubbles.", f: "wow",
    s: () => home() + warm + who(D, 98, 282, 176, {e: "happy", m: "laugh"}) + who(T, 300, 284, 140, {arms: "up", m: "laugh"}) + each(36, (i) => { const x = 122 + (i * 61.8) % 268, y = 22 + (i * i * 17 + i * 29) % 210; return Math.hypot(x - 300, y - 180) < 40 ? "" : bubble(Math.round(x), y, 6 + (i * 7) % 15); })},
  {t: "Theo said, \"Bless you, Crumpet.\" Then Crumpet sneezed again, and out came seven hats.", a: "Seven coloured hats fly out of Crumpet's sneeze.", f: "ha",
    s: () => home() + warm + who(D, 92, 282, 172, {e: "sleepy", m: "laugh"}) + who(T, 316, 284, 140, {m: "grin"}) + [["#e8384f", 176, 116, -14], ["#ffc531", 232, 74, 10], ["#2fa8ee", 296, 104, 22], ["#8a63ff", 210, 164, 8], ["#3ccf7e", 352, 60, -18], ["#ff8fc0", 160, 58, 16], ["#ff9a3d", 252, 226, -8]].map(([c, x, y, r]) => hat(x, y, 1, c, r)).join("")},
  {t: "Choo! Out came a cake, a kite, and a very surprised goat.", a: "A cake, a red kite and a goat land in the cave.", f: "ha",
    s: () => home() + warm + who(D, 72, 284, 156, {m: "oh"}) + goat(266, 282, 1.55) + kite(330, 84, 1, {r: 20, m: "oh"}) + cake(178, 278, 1) + L("M126 176l22-8M130 200h24M124 150l18-18", "#fff", 4)},
  {t: "Crumpet said, \"I am sorry about the mess.\" Theo said, \"It is not a mess. It is a party!\"", a: "Theo puts a party hat on Crumpet.", f: "aww",
    s: () => home() + warm + bunting(74, 9) + who(D, 144, 282, 172, {m: "smile"}) + hat(144, 133, 1.05, "#e8384f") + who(T, 258, 282, 164, {arms: "up", m: "laugh"}) + cake(350, 278, .95)},
  {t: "So they called all their friends up the hill. There was a hat for everyone, and the goat had two.", a: "Friends in hats dance on the hill. The goat wears two hats.", f: "wow",
    s: () => hill() + who(D, 62, 280, 124, {e: "happy", m: "grin"}) + hat(62, 172, .8, "#e8384f") + who(T, 128, 286, 118, {m: "grin"}) + hat(128, 179, .74, "#ffc531") + who(W1, 190, 280, 112, {arms: "up", m: "laugh"}) + hat(190, 179, .7, "#3ccf7e") + who(W3, 246, 288, 114, {e: "happy"}) + hat(246, 186, .72, "#ff9a3d") + goat(318, 286, 1.15) + goatHat(318, 286, 1.15, "#2fa8ee") + G(350, 188, .62, hat(0, 0, 1.15, "#ff8fc0"))},
  {t: "Theo gave Crumpet some warm soup, and his nose felt much better. Then the goat's nose began to tickle.", a: "Crumpet has soup. Beside him, the goat is about to sneeze.", f: "ha",
    s: () => home() + warm + who(T, 58, 280, 138, {e: "happy"}) + who(D, 148, 282, 150, {e: "happy"}) + G(148, 238, 1, O(0, 0, 26, 7, "#ff9a5c", "#5f8fd0") + P("M-27 1Q-22 22 0 22T27 1Q0 12-27 1Z", "#7fb4f0", true) + L("M-8-12q-5-7 0-13t0-13M8-12q-5-7 0-13t0-13", "#fff", 2.500, `opacity=".8"`)) + goat(276, 284, 1.75, {m: "sneeze"}) + L("M352 146l14-12M366 170h18M344 124l4-16", "#ffe08a", 4)},
]};
