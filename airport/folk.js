/* people who live in the places you visit, and the ones who bring your food */
import {newPiece, slotOf} from "./parts.js";
export const who = (id, name, g, age, c, h, hc, wear, e = "round", m = "smile") => { const w = {}; for (const [k, i, a, b, p] of wear) { const q = newPiece(k, i); if (a) q.c = a; if (b) q.c2 = b; if (p) q.p = p; w[slotOf(k, i)] = q; } return {id, name, g, age, t: "kid", c, h, hc, e, m, wear: w}; };
