// Copies the game (the files one folder up, the same ones GitHub Pages serves) into www/ for the apps,
// and adds app-shim.js, which fills in what the iPhone/iPad and Android app views lack.
// Run it (npm run sync) every time the game changes, before building the apps.
import {cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync} from "node:fs";
import {dirname, join} from "node:path";
import {fileURLToPath} from "node:url";

const app = dirname(dirname(fileURLToPath(import.meta.url)));
const game = dirname(app), www = join(app, "www");
// everything the game needs; sw.js is left out because the apps carry all files already
const FILES = ["index.html", "privacy.html", "questions.js", "lessons.js", "telugu.js", "words.js", "icon.png", "icon-512.png", "manifest.webmanifest"];
const DIRS = ["fonts", "voice"];

rmSync(www, {recursive: true, force: true});
mkdirSync(www, {recursive: true});
for (const f of FILES) if (existsSync(join(game, f))) cpSync(join(game, f), join(www, f));
for (const d of DIRS) if (existsSync(join(game, d))) cpSync(join(game, d), join(www, d), {recursive: true});
for (const f of ["index.html", "questions.js", "lessons.js", "telugu.js"]) if (!existsSync(join(www, f))) throw new Error("missing game file: " + f);
cpSync(join(app, "src", "app-shim.js"), join(www, "app-shim.js"));

// app-shim.js must run before the game's own script, so it goes first in <head>
const idx = join(www, "index.html");
let html = readFileSync(idx, "utf8");
if (!html.includes("app-shim.js")) {
  const at = html.indexOf("<meta charset");
  const end = html.indexOf(">", at) + 1;
  if (at < 0) throw new Error("index.html has no <meta charset>");
  html = html.slice(0, end) + '\n<script src="app-shim.js"></script>' + html.slice(end);
}
writeFileSync(idx, html);

// Apple's Kids rules: no links out of the app unless behind a parental gate. The privacy page's
// outside links become plain text with the address written out, so grown-ups can still find them.
const priv = join(www, "privacy.html");
let ph = readFileSync(priv, "utf8").replace(/<a href="(https?:\/\/[^"]+)">([^<]*)<\/a>/g, (m, url, text) => `${text} (${url.replace(/^https?:\/\//, "").replace(/\/$/, "")})`);
if (/href="https?:/.test(ph)) throw new Error("privacy.html still has an outside link");
writeFileSync(priv, ph);
for (const f of ["index.html"]) if (/href="https?:/.test(readFileSync(join(www, f), "utf8"))) throw new Error(f + " has an outside link");
const v = (html.match(/APP_VERSION = "([^"]+)"/) || [])[1];
console.log(`Copied the game (version ${v || "?"}) into www/`);
