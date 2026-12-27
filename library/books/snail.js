import {sky, sunset, hills, land, sun, cloud, tree, bush, daisy, snail, cart, sunflower, puddle, frog, fish, who, R, O, P, L, G, each, grassTuft, shine, heart, puff, stars} from "../art.js";
const S = {c: "#e0ac69", h: "wavy", hc: "#6b3e1f", o: "tee", oc: "#2bb673"};
const path = (y = 262) => P(`M-2 ${y + 24}Q100 ${y - 8} 200 ${y + 6}T402 ${y - 6}V${y + 24}Q300 ${y + 12} 200 ${y + 32}T-2 302Z`, "#f7e2ae");
const out = () => sky() + sun(56, 48, 20) + cloud(300, 52, 1) + hills(206) + land(226) + path();
const pond = (x, y, r) => O(x, y, r + 6, r * .32 + 5, "#d9c48a") + puddle(x, y, r, r * .32);
export default {pages: [
  {t: "Dash was a snail who loved to go fast. He could cross a leaf before lunch.", a: "Dash the snail zooms along a big green leaf.", f: "ha",
    s: () => sky("#d9f5c9", "#bfe8a5") + P("M-6 232Q90 170 250 186Q370 196 408 246Q330 286 180 280Q60 276-6 232Z", "#5dbb63", true, 3) + L("M-2 234Q190 214 404 246M120 222Q140 196 176 188M220 226Q246 204 286 194M150 226Q170 254 210 276", "#48a050", 4) + snail(196, 236, 2.4, {c: "#ff6b8a"}) + L("M64 176H110M52 200H104M70 224H108", "#fff", 5) + each(6, (i) => grassTuft(20 + i * 74, 302, 2.2, "#7cc866"))},
  {t: "His friend Sofia had a red cart. Dash asked, \"Can your cart go faster than me?\"", a: "Dash looks up at Sofia and her red cart.", f: "oh",
    s: () => out() + tree(360, 236, .9) + cart(246, 276, 1.5) + who(S, 156, 276, 168) + snail(62, 290, .95, {c: "#ff6b8a"})},
  {t: "Sofia said, \"Let's find out!\" They raced to the big sunflower.", a: "Sofia and Dash line up. A tall sunflower stands far away.", f: "wow",
    s: () => out() + sunflower(346, 230, 1) + L("M236 250 226 300", "#fff", 6) + who(S, 128, 276, 152, {arms: "up", m: "grin"}) + cart(46, 280, 1.05) + snail(174, 294, .85, {c: "#ff6b8a"})},
  {t: "Zoom! Sofia's cart flew past the pond. She did not see the pond at all.", a: "Sofia speeds past a pond in a blur.", f: "wow",
    s: () => out() + pond(116, 244, 66) + who(S, 274, 262, 142, {arms: "up", m: "laugh", e: "happy", r: 8}) + cart(280, 280, 1.7) + L("M120 188H206M100 214H196M134 160H214M158 276H212", "#fff", 6)},
  {t: "Dash went slowly past the pond. He saw a frog, a golden fish, and his own face.", a: "Dash looks into the pond at a frog, a fish and himself.", f: "aww",
    s: () => sky("#c9efff", "#e9faff") + land(120, "#8ed073") + O(236, 226, 172, 72, "#d9c48a") + O(236, 228, 160, 63, "#5fb2e4") + O(190, 206, 60, 12, "#8accf0") + frog(330, 200, 1.35) + O(330, 202, 34, 9, "#58b85f", true) + frog(330, 200, 1.35) + fish(262, 250, 1.6, "#ffb020") + snail(78, 190, 1.7, {c: "#ff6b8a"}) + `<g opacity=".45">${G(118, 208, [1.1, -1.1], snail(0, 0, 1, {c: "#ff6b8a"}))}</g>` + daisy(30, 288, 1.300) + daisy(372, 150, 1)},
  {t: "Sofia got to the sunflower first. She waited, and waited, and counted all the petals.", a: "Sofia stands by a very tall sunflower, tired of waiting.", f: "sleepy",
    s: () => out() + sunflower(268, 276, 1.75) + cart(74, 280, 1.2) + who(S, 164, 282, 146, {e: "sleepy", m: "small"})},
  {t: "At last, Dash came round the corner. He had so many stories to tell.", a: "Dash arrives, and Sofia listens happily.", f: "aww",
    s: () => out() + sunflower(350, 270, 1.35) + who(S, 246, 282, 166, {e: "happy", m: "oh"}) + snail(112, 286, 1.7, {c: "#ff6b8a"}) + G(110, 128, 1, P("M-62 0Q-62-44 0-44T62 0Q62 40 6 40L-6 62-14 40Q-62 38-62 0Z", "#fff", "#cfd8ec") + G(-26, 14, .8, frog(0, 0, 1)) + fish(28, 2, .9, "#ffb020"))},
  {t: "Sofia asked, \"Can we go back the slow way?\" So they did, and it took all day, and it was the best race ever.", a: "Sofia and Dash go home side by side at sunset.", f: "aww",
    s: () => sunset() + sun(300, 120, 34) + hills(206, "#e0a98a") + land(226, "#a8bf6a") + path() + who(S, 174, 280, 150, {e: "happy", a: "none"}) + cart(66, 284, 1.15) + snail(254, 288, 1.2, {c: "#ff6b8a"}) + daisy(350, 288, 1.200) + daisy(374, 276, .9, "#ffd1e6")},
]};
