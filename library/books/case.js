import {sky, cloud, sun, room, rug, windowPane, suitcase, cat, catCurl, basket, who, head, grown, hat, house, land, hills, tree, bush, daisy, R, O, P, L, G, each, heart, shine, inside, sock} from "../art.js";
const H = {c: "#f3d3b0", h: "bunches", hc: "#1d1410", kc: "#e0457b", a: "glasses", o: "dress", oc: "#2bb673"}, GRAN = {c: "#f3d3b0", h: "bun", hc: "#d9dce6", e: "happy", m: "smile"}, GL = {b: 1, w: "kurta", c1: "#8a63ff", c2: "#5b4a7a"}, MAN = {c: "#a86b45", h: "sidepart", hc: "#2b1d14", m: "grin", e: "happy"}, ML = {b: 1, w: "blazer", c1: "#1f6fb0", c2: "#ffc531"};
const CAT = "#e8964a";
const hall = () => R(-2, -2, 404, 226, "#d3e9f7", 0) + R(20, 26, 360, 136, "#8fd3ff", 8, "#fff") + inside(sky() + cloud(120, 80, .8) + cloud(300, 60, .7) + G(214, 122, 1, P("M-70 0Q-62-16-30-16H44Q66-16 74-2Q60 8 30 8H-40Q-62 8-70 0Z", "#fff", "#c5cfe2") + P("M-62-10-80-38H-66L-40-14Z", "#e8504a", true) + P("M-6 0-34 26H-18L22 2Z", "#dfe6f5", "#c5cfe2") + each(5, (i) => O(-26 + i * 14, -6, 3, 3, "#5fb8f0"))) + R(20, 146, 360, 20, "#a9b4c9", 0), 24, 30, 352, 128, 6) + [140, 260].map((x) => R(x, 26, 6, 136, "#fff", 0)).join("") + R(-2, 222, 404, 82, "#c5cfe2", 0) + R(-2, 218, 404, 7, "#e8eef8", 0);
const cabin = () => R(-2, -2, 404, 304, "#e8eef8", 0) + R(-2, 210, 404, 94, "#b9c6dd", 0);
export default {grown: true, pages: [
  {t: "Hana was going to see her grandma. She packed her socks, her book, and her best hat.", a: "Hana stands by an open suitcase full of her things.", f: "aww",
    s: () => room("#ffe1ea", "#d9a066") + windowPane(44, 40, 90, 78, sky() + cloud(90, 80, .5)) + rug(230, 264, 140, "#8a63ff") + who(H, 118, 280, 172, {m: "grin"}) + suitcase(268, 274, 1.6, {open: 1, in: sock(-18, -48, .5, "#2fa8ee", {legs: 0}) + G(2, -56, 1, R(-9, -14, 18, 24, "#e8504a", 2, true) + R(-5, -9, 10, 3, "#fff", 1)) + hat(24, -52, .6, "#ffc531")})},
  {t: "At the airport, her suitcase went, \"Purr.\" Hana said, \"Suitcases do not purr.\"", a: "Hana frowns at her suitcase in the airport.", f: "ha",
    s: () => hall() + who(H, 146, 288, 172, {m: "oh"}) + suitcase(284, 288, 1.500, {purr: 1})},
  {t: "The suitcase went, \"Purr, purr.\" Then it grew a tail.", a: "An orange tail pokes out of the suitcase.", f: "ha",
    s: () => hall() + suitcase(256, 290, 1.900, {purr: 1, tail: 1}) + who(H, 96, 292, 166, {m: "oh", e: "round"})},
  {t: "Hana opened the lid. There was her cat, Dumpling, asleep in the hat.", a: "An orange cat sleeps in the open suitcase.", f: "aww",
    s: () => hall() + suitcase(236, 292, 2.300, {open: 1, in: G(0, -46, .92, catCurl(0, 0, 1, CAT))}) + who(H, 76, 290, 160, {arms: "up", m: "laugh"})},
  {t: "Dumpling said, \"Miaow,\" which meant, \"You forgot to pack me.\"", a: "Dumpling the cat sits up and looks at Hana.", f: "ha",
    s: () => hall() + who(H, 118, 292, 184, {e: "happy"}) + cat(266, 288, 2.100, CAT)},
  {t: "The man at the desk smiled. He found a cosy cat basket with a window.", a: "A smiling man at a desk gives Hana a cat basket.", f: "aww",
    s: () => hall() + grown(MAN, ML, 292, 300, 226) + R(214, 206, 190, 100, "#2f8fc4", 6, true) + R(206, 198, 206, 14, "#fff", 4, "#c5cfe2") + basket(268, 200, .85, G(0, -14, .55, cat(0, 6, 1, CAT))) + who(H, 104, 290, 164, {m: "grin", arms: "up"})},
  {t: "So Dumpling had a seat next to Hana, and they watched the clouds go by.", a: "Hana and Dumpling look out of the plane window.", f: "aww",
    s: () => cabin() + [70, 200, 330].map((x) => R(x - 40, 24, 80, 108, "#fff", 38, "#c5cfe2") + inside(sky("#6cbcf5", "#d9f2ff") + cloud(x - 10, 92, .9) + cloud(x + 24, 54, .5), x - 31, 33, 62, 90, 30)).join("") + R(40, 140, 130, 150, "#4f6fc0", 20, true) + R(214, 140, 130, 150, "#4f6fc0", 20, true) + who(H, 106, 306, 176, {e: "happy", noshadow: 1}) + basket(280, 262, 1.350, G(0, -14, .62, cat(0, 6, 1, CAT))) + R(28, 226, 20, 66, "#3f5aa0", 8, true) + R(168, 226, 20, 66, "#3f5aa0", 8, true) + R(336, 226, 20, 66, "#3f5aa0", 8, true)},
  {t: "Grandma opened her arms wide. She said, \"I was hoping you would both come.\"", a: "Grandma greets Hana and Dumpling at her garden gate.", f: "aww",
    s: () => sky() + sun(56, 48, 20) + cloud(170, 52, .8) + hills(204) + house(316, 238, 2, "#fff3d6", "#8a63ff", "#2bb673") + land(230) + grown(GRAN, GL, 256, 284, 196, {arms: "up", both: 1}) + who(H, 136, 286, 150, {arms: "up", m: "laugh", e: "happy"}) + cat(66, 288, 1.150, CAT) + heart(194, 104, 1.400) + daisy(356, 288) + daisy(376, 278, .8, "#ffd1e6")},
]};
