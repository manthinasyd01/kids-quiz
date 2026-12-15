/*
  Kids Quiz House offline support.
  Keeps a copy of the game's own files on the device so it works without internet.
  When online it always gets the newest version first (never a stale browser copy), then falls back to the saved copy.
  Voice clips (voice/*.mp3) are saved the first time each one plays, so lines already heard work offline too.
  After changing the list of files, bump VERSION so devices refresh their saved copy.
*/
const VERSION = "kqh-v12";
const FILES = [
  "./", "index.html", "privacy.html", "questions.js", "lessons.js", "telugu.js", "words.js", "manifest.webmanifest", "icon.png", "icon-512.png",
  "voice/clips.js", "voice/silence.mp3",
  "fonts/fredoka-latin-500-normal.woff2", "fonts/fredoka-latin-600-normal.woff2", "fonts/fredoka-latin-700-normal.woff2",
  "fonts/nunito-latin-500-normal.woff2", "fonts/nunito-latin-700-normal.woff2", "fonts/nunito-latin-800-normal.woff2",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    try {
      // "no-cache" checks with the server every time (a quick "not changed" answer when nothing is new),
      // so nobody is stuck on an old copy from the browser's own cache
      const fresh = await Promise.race([fetch(req.mode === "navigate" ? new Request(req.url, {cache: "no-cache", credentials: "same-origin"}) : new Request(req, {cache: "no-cache"})), new Promise((_, no) => setTimeout(() => no(new Error("slow")), req.mode === "navigate" ? 6000 : 4000))]);
      if (fresh && fresh.status === 200) cache.put(req, fresh.clone());
      return fresh;
    } catch (err) {
      const saved = await cache.match(req, {ignoreSearch: true}) || (req.mode === "navigate" ? await cache.match("index.html") : null);
      return saved || Response.error();
    }
  })());
});
