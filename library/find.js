/* A book found lying somewhere in My World: what it is, read it now, or leave it at the library for later. index.html loads this only when a found book is tapped. */
import {bookOf, coverHtml} from "./books.js";
import {tidy, SAY} from "./library.js";
/* k: {S, save, esc, speak, tone, go(book)}; from: the place it was in; gone(): takes the little book away */
export function show(id, k, gone) {
  const b = bookOf(id); if (!b) return; const D = tidy(k.S), isNew = b.out && !D.found.includes(id), back = document.activeElement;
  if (!document.getElementById("lbCss")) { const l = document.createElement("link"); l.id = "lbCss"; l.rel = "stylesheet"; l.href = "library/library.css"; document.head.append(l); }
  const d = document.createElement("dialog"); d.className = "lb-dlg"; d.setAttribute("aria-labelledby", "lbFound");
  d.innerHTML = `<div class="lb"><div class="lb-title"><div class="lb-big">${coverHtml(b)}</div><div class="lb-side"><h3 id="lbFound" tabindex="-1">You found a book!</h3><button type="button" class="lb-go" data-d="read">Read it now</button><div class="lb-acts"><button type="button" class="lb-btn" data-d="later">${isNew ? "Keep it for later" : "Leave it here"}</button></div></div></div></div>`;
  const shut = () => { if (d.open) d.close(); };
  d.addEventListener("close", () => { d.remove(); if (back && back.isConnected) back.focus(); });
  d.addEventListener("click", (e) => { if (e.target === d) shut(); });
  d.querySelector("[data-d=read]").onclick = () => { shut(); k.go(id); };
  d.querySelector("[data-d=later]").onclick = () => { if (isNew) { D.found.push(id); k.save(); const n = d.querySelector(".lb-side"); n.innerHTML = `<h3 tabindex="-1" role="status">It’s waiting for you in the library.</h3><button type="button" class="lb-go" data-d="ok">OK</button>`; gone(); n.querySelector("button").onclick = shut; n.querySelector("button").focus(); k.tone(660, .1); } else shut(); };
  document.body.append(d); d.showModal(); d.querySelector("h3").focus(); if (k.S.settings.read) k.speak(SAY.found);
}
