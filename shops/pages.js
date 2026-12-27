/* The words and pictures inside the diaries. They're kept under their own key on this device, away from the game's save: so they are never in a backup, and never sent anywhere.
   {player: {diary: [page, page...]}}, and a page is {t: words, f: feeling, ink: [lines], st: [[sticker, x, y, colour]]} */
const KEY = "kqhDiaries";
const all = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } };
const who = (A) => String((A.kit.P || {}).id || "me"), own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export const MAXP = 20, MAXT = 400;
const page = (p) => { p = p && typeof p === "object" ? p : {}; return {t: String(p.t || "").slice(0, MAXT), f: typeof p.f === "string" ? p.f : "", ink: (Array.isArray(p.ink) ? p.ink : []).filter((x) => typeof x === "string"), st: (Array.isArray(p.st) ? p.st : []).filter(Array.isArray).slice(0, 12)}; };
export function get(A, id) { const o = all(), m = own(o, who(A)) ? o[who(A)] : null; return (m && own(m, id) && Array.isArray(m[id]) ? m[id] : []).slice(0, MAXP).map(page); }
export function put(A, id, pages) { const o = all(), w = who(A), m = own(o, w) && o[w] && typeof o[w] === "object" ? o[w] : (o[w] = {}); if (pages && pages.length) m[id] = pages; else delete m[id]; if (!Object.keys(m).length) delete o[w]; try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }
export const any = (pages) => pages.some((p) => p.t.trim() || p.f || p.ink.length || p.st.length);
