/* The apartment building (window.KQFlat). Loaded when the game starts, after houses/kinds.js, so it only draws and stays tiny.
   It makes "Apartment" one more kind of house, so paint, furniture, the fridge, family and bedtime all work in it. Its rooms are in office/rooms.js, its people and the parent's day in office/office.js.
   A flat is an ordinary house in S.houses {type: "flat"} with, all optional: fl (the floor you live on, 1 is the lowest), fls (how many floors), top (the roof). */
window.KQFlat = (() => {
const K = window.KQHouses; if (!K) return null; const T = K.T, {R, C, E, L, G, rows, SH, SH2, HI} = T;
const TOPS = [["garden", "Roof garden"], ["point", "Pointy"], ["dome", "Dome"], ["pool", "Pool"]], FH = 38, W = 150, BASE = 44;
const num = (v, a, b, d) => { v = Math.round(+v); return v >= a && v <= b ? v : d; };
const floors = (h) => num(h.fls, 3, 6, 5), mine = (h) => num(h.fl, 1, floors(h), Math.min(3, floors(h)));
/* the building, its middle at 0 and its foot at 0. wall and roof can be colours or patterns. Windows are at winAt(floor, 0 to 2). */
const winAt = (f, i) => [-50 + i * 50, -BASE - (f - .5) * FH];
function tower(h, o = {}) {
  const n = floors(h), top = -BASE - n * FH, me = mine(h), wall = h.wall, roof = h.roof, k = h.top || "garden"; let s = "";
  if (k === "garden") s += G(-46, top, .5, T.tree(0, 0, 1)) + G(40, top, .4, T.tree(0, 0, 1.100)) + G(2, top, .5, L("M-26 0V-34Q0-52 26-34V0", "none", "#fff", 5) + rows(5, (i) => C(-26 + i * 13, -34 - Math.sin(i * .785) * 10, 5, T.BOW[i])));
  if (k === "point") s += L(`M${-W / 2 - 10} ${top + 2}L0 ${top - 54}L${W / 2 + 10} ${top + 2}Z`, roof) + L(`M0 ${top - 54}L${W / 2 + 10} ${top + 2}H${W / 2 - 14}Z`, SH) + C(0, top - 20, 9, "#fff") + C(0, top - 20, 6.500, "#bfe9ff");
  if (k === "dome") s += L(`M${-W / 2 + 14} ${top}Q${-W / 2 + 14} ${top - 56} 0 ${top - 56}T${W / 2 - 14} ${top}Z`, "#bfe9ff", "#fff", 4) + L(`M0 ${top - 56}V${top}M-34 ${top}Q-32 ${top - 44} 0 ${top - 56}Q32 ${top - 44} 34 ${top}`, "none", "#fff", 3) + G(-14, top, .3, T.palm(0, 0, 1));
  if (k === "pool") s += R(-52, top - 18, 104, 20, "#fff", 6) + R(-46, top - 14, 92, 14, "#38b9ea", 5) + L(`M-34 ${top - 8}q6-5 12 0t12 0M6 ${top - 8}q6-5 12 0t12 0`, "none", "#fff", 2) + G(56, top, .42, T.palm(0, 0, .8));
  s += R(-W / 2, top, W, -top, wall, 5) + R(W / 2 - 22, top, 22, -top, SH) + R(-W / 2 - 6, top - 7, W + 12, 11, roof, 4) + R(-W / 2 - 6, top + 1, W + 12, 3, SH);
  for (let f = 1; f <= n; f++) { const y = -BASE - (f - .5) * FH, on = f === me; if (f > 1) s += R(-W / 2, y + FH / 2 - 1.500, W, 3, HI);
    for (let i = 0; i < 3; i++) { const [x] = winAt(f, i), lit = o.lit ? o.lit(f, i) : on; s += R(x - 16, y - 14, 32, 27, "#fff", 3) + R(x - 13.500, y - 11.500, 27, 22, lit ? "#ffe08a" : "#a9dcfb", 2) + (o.inside ? o.inside(f, i, x, y) : "") + (lit ? "" : L(`M${x - 9} ${y + 7}L${x + 2} ${y - 9}`, "none", "rgba(255,255,255,.6)", 3)); }
    s += on ? R(-73, y + 11, 146, 5, roof, 2) + rows(13, (i) => R(-71 + i * 11.600, y + 1, 2.500, 12, "#fff")) + rows(6, (i) => C(-60 + i * 24, y + 2, 4, ["#ff7ab8", "#ffd23f", "#fff"][i % 3]) + C(-60 + i * 24, y + 2, 1.500, "#ffb03a")) : R(-68 + (f % 2) * 50, y + 13, 36, 4, "#fff", 2) + rows(4, (i) => C(-62 + (f % 2) * 50 + i * 8, y + 11, 3.500, "#4fae66")); }
  s += R(-W / 2, -BASE, W, 4, "#fff") + R(-64, -34, 34, 26, "#fff", 3) + R(-61, -31, 28, 20, "#d9f1ff", 2) + R(30, -34, 34, 26, "#fff", 3) + R(33, -31, 28, 20, "#d9f1ff", 2) + R(-20, -36, 40, 36, "#fff", 4) + R(-17, -33, 16, 33, "#8fd3ff", 2) + R(1, -33, 16, 33, "#8fd3ff", 2) + R(-28, -44, 56, 9, roof, 3) + R(-26, -3, 52, 4, "#cdbfa8", 1);
  return s;
}
const scale = (h) => 1.020 + (5 - floors(h)) * .13;
K.NEW.flat = {name: "Apartment", rooms: [["living", "Living room", "in"], ["kitchen", "Kitchen", "in"], ["kids", "Kids' room", "in"], ["bedroom", "Big bedroom", "in"], ["balcony", "Balcony", "out"]], slots: [], box: [196, 26, 288, 336],
  back: () => K.NEW.city.back({}), body: (h) => G(340, 358, scale(h), tower(h))};
K.NEW.flat.draw = (h) => K.make(() => K.NEW.flat.back(h) + K.NEW.flat.body(h) + T.tree(150, 358, .8) + T.tree(538, 358, .9));
if (!K.ORDER.includes("flat")) K.ORDER.push("flat"); K.LOOK.flat = ["#ffd9c4", "#1f8fd6"];
return {tower, winAt, floors, mine, TOPS, FH, BASE, W};
})();
