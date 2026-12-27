import {sky, hills, land, sun, cloud, house, tree, bush, duck, puddle, boat, who, R, O, P, L, G, each, shine, daisy, heart} from "../art.js";
const OL = {c: "#f1c39b", h: "tousled", hc: "#a5562a", o: "raincoat", oc: "#ffc531", chair: "#e84a2f", m: "smile"}, BEA = {c: "#5c3317", h: "beads", hc: "#1d1410", o: "raincoat", oc: "#e0457b"}, SAM = {c: "#e0ac69", h: "bowl", hc: "#1d1410", o: "raincoat", oc: "#2bb673"};
const street = (wet) => sky(wet ? "#a9c4da" : "#8fd3ff", wet ? "#e6eef4" : "#e6f7ff") + (wet ? cloud(80, 50, 1.3, "#dfe8f0") + cloud(310, 42, 1.1, "#dfe8f0") : sun(346, 48, 22) + cloud(80, 50, 1)) + house(66, 196, 1.15, "#ffe1ea", "#8a63ff", "#2f8fc4") + house(176, 192, 1.05, "#fff3d6", "#e0604a") + house(330, 196, 1.15, "#e3f6ff", "#3c9a5f", "#e0604a") + tree(252, 200, .7) + R(-2, 194, 404, 16, "#c9c3d6", 0) + R(-2, 208, 404, 96, "#a39db8", 0);
export default {pages: [
  {t: "It rained all night. In the morning, there was a giant puddle in Plum Street.", a: "A huge blue puddle covers a street of bright houses.", f: "wow",
    s: () => street(1) + puddle(200, 256, 176, 36) + each(5, (i) => O(70 + i * 62, 250 + (i % 2) * 14, 10, 3, "none", "#d6efff"))},
  {t: "Ollie rolled up to the edge. A duck was already sitting in the middle.", a: "Ollie, in a wheelchair, meets a yellow duck in the puddle.", f: "ha",
    s: () => street(1) + puddle(260, 262, 134, 32) + duck(266, 256, 1.15, {flip: 1}) + who(OL, 92, 286, 156, {m: "grin"})},
  {t: "Ollie asked, \"Is this your puddle?\" The duck said, \"Quack,\" which meant, \"There is room for you.\"", a: "The duck waves Ollie into the puddle.", f: "ha",
    s: () => street(1) + puddle(200, 270, 196, 38) + duck(286, 264, 1.7, {flip: 1}) + who(OL, 122, 284, 166, {e: "happy"}) + heart(212, 150, 1)},
  {t: "Whoosh! Ollie's wheels made two long waves. The duck rode up and down on them.", a: "Water splashes as Ollie rolls through. The duck rides a wave.", f: "wow",
    s: () => street(1) + puddle(200, 266, 200, 38) + P("M60 270Q30 210 74 226Q90 240 96 268ZM190 270Q226 206 184 226Q170 240 166 268Z", "#8fd0f5", "#c9ebff") + who(OL, 130, 280, 160, {arms: "up", m: "laugh"}) + P("M226 282Q258 214 300 236T372 270Q380 284 300 290Z", "#8fd0f5", "#c9ebff") + duck(306, 234, 1.2, {}) + each(8, (i) => O(40 + i * 46, 176 + (i * 37) % 40, 4, 6, "#a9dbf8"))},
  {t: "Bea came with a paper boat. Sam came with six more.", a: "Bea and Sam float paper boats beside Ollie and the duck.", f: "aww",
    s: () => street(1) + puddle(200, 274, 198, 34) + who(BEA, 58, 262, 132, {e: "happy"}) + who(SAM, 342, 262, 132, {m: "grin"}) + who(OL, 200, 262, 140) + boat(110, 276, .8) + ["#ffd1e6", "#cdefff", "#fff3b8", "#d6f7df", "#e7ddff", "#ffe0c2"].map((c, i) => boat(152 + i * 40, 284 - (i % 2) * 10, .62, c)).join("") + duck(272, 268, .62)},
  {t: "Then the sun came out. The puddle began to get small.", a: "The sun shines and the puddle has shrunk.", f: "oh",
    s: () => street() + puddle(226, 268, 78, 18) + duck(232, 262, .95) + who(OL, 96, 284, 146, {e: "round", m: "oh"}) + who(BEA, 344, 280, 130)},
  {t: "So Ollie rolled round and round, one last time. His wet wheels drew a big flower on the path.", a: "Ollie looks at a giant flower drawn on the path by wet wheels.", f: "wow",
    s: () => street() + G(236, 256, [1.45, .52], each(6, (i) => `<ellipse cx="0" cy="-34" rx="19" ry="29" fill="none" stroke="#6f7fc0" stroke-width="7" transform="rotate(${i * 60})"/>`) + `<circle r="14" fill="none" stroke="#6f7fc0" stroke-width="7"/>`) + who(OL, 82, 276, 146, {arms: "up", m: "laugh"}) + duck(352, 262, .8, {flip: 1})},
  {t: "Ollie looked up at the clouds and said, \"See you next time!\" The duck said, \"Quack,\" which meant, \"Bring more boats.\"", a: "Ollie and the duck wave goodbye to the clouds.", f: "ha",
    s: () => sky() + cloud(96, 58, 1.4) + cloud(300, 74, 1.7) + sun(204, 44, 18) + house(330, 206, 1, "#fff3d6", "#e0604a") + R(-2, 202, 404, 16, "#c9c3d6", 0) + R(-2, 216, 404, 90, "#a39db8", 0) + who(OL, 140, 284, 166, {arms: "up", e: "happy", m: "grin"}) + duck(262, 280, 1.2) + boat(334, 284, .8)},
]};
