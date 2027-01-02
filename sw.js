/*
  Kids Quiz House offline support.
  Keeps a copy of the game's own files on the device so it works without internet.
  When online it always gets the newest version first (never a stale browser copy), then falls back to the saved copy.
  After changing the list of files, bump VERSION so devices refresh their saved copy.
*/
const VERSION = "kqh-v21";
// needed to open the game: saved while it installs. If one of these is missing, nothing is saved, so check the list after renaming a file.
const FILES = [
  "./", "index.html", "manifest.webmanifest", "icon-512.png", "characters.js", "ease.js", "fonts/fredoka-latin-500-normal.woff2",
  "fonts/fredoka-latin-600-normal.woff2", "fonts/fredoka-latin-700-normal.woff2", "fonts/nunito-latin-500-normal.woff2",
  "fonts/nunito-latin-700-normal.woff2", "fonts/nunito-latin-800-normal.woff2", "houses/kinds.js", "icon.png", "lesson-art.js", "lessons.js",
  "office/flat.js", "privacy.html", "questions.js", "telugu.js", "things.js", "words.js",
];
// the places in My World: saved quietly, one at a time, once the game is open, so the first visit stays light.
// The recorded voices are too big for that. Each line is kept once it has played, and the device's own voice fills in for the rest.
const PLACES = [
  "3d/kit.js", "3d/person.js", "3d/stage.js", "3d/three.min.js", "airport/airport.css", "airport/airport.js", "airport/base.js", "airport/bits.js",
  "airport/cases.js", "airport/eat.js", "airport/folk.js", "airport/food.js", "airport/globe.js", "airport/hall.js", "airport/ice.js",
  "airport/jet.js", "airport/land.js", "airport/lands.js", "airport/lands/au.js", "airport/lands/br.js", "airport/lands/cn.js",
  "airport/lands/eg.js", "airport/lands/fr.js", "airport/lands/gb.js", "airport/lands/in.js", "airport/lands/it.js", "airport/lands/jp.js",
  "airport/lands/ke.js", "airport/lands/nz.js", "airport/lands/us.js", "airport/oops.js", "airport/parts.js", "airport/plane.js",
  "airport/scoops.js", "airport/suitcase.js", "animals/animals.css", "animals/animals.js", "animals/beasts.js", "animals/foods.js",
  "animals/places.js", "animals/sculpt.js", "bakery/bakery.css", "bakery/bakery.js", "bakery/bakes.js", "bakery/bench.js", "bakery/clay.js",
  "bakery/puff.js", "bakery/shop.js", "ballroom/ballroom.css", "ballroom/ballroom.js", "ballroom/cake.js", "ballroom/dance.js", "ballroom/guests.js",
  "ballroom/lines.js", "ballroom/music.js", "ballroom/pics.js", "ballroom/plume.js", "ballroom/room.js",
  "bottles/art.js", "bottles/bottles.css", "bottles/bottles.js", "candles/art.js", "candles/candles.css",
  "candles/folk.js", "candles/home.js", "candles/shop.js", "celebrations/build.js", "celebrations/eve.js", "celebrations/fun.js",
  "celebrations/gifts.js", "celebrations/houses.js", "celebrations/modes.js", "celebrations/munch.js", "celebrations/party.css", "celebrations/party.js",
  "celebrations/things.js", "cooking/buffet.js", "cooking/burger.js", "cooking/cake.js", "cooking/carnival.js", "cooking/chicken.js",
  "cooking/cook.css", "cooking/cook.js", "cooking/diner.js", "cooking/drinks.js", "cooking/foods.js", "cooking/guest.js", "cooking/make.js",
  "cooking/menu.js", "cooking/person.js", "cooking/pizza.js", "cooking/place.js", "cooking/room.js", "cooking/tables.js", "dressup/cloth.js",
  "dressup/dressup.css", "dressup/dressup.js", "dressup/people.js", "dressup/worlds.js", "eat/eat.js", "eat/flat.js", "eat/food3.js", "eat/how.js", "eat/shots.js",
  "family/family.css", "family/family.js", "family/sleep.js",
  "furniture/furniture.css", "furniture/home.js", "furniture/pieces.js", "furniture/shop.js", "garden/garden.css", "garden/garden.js",
  "garden/plants.js", "garden/scene.js", "houses/build.js", "houses/folk.js", "houses/fridge.js", "houses/home.css", "houses/home.js",
  "houses/rooms.js", "library/art.js", "library/books.js", "library/books/berry.js", "library/books/bun.js", "library/books/case.js",
  "library/books/dragon.js", "library/books/drum.js", "library/books/hum.js", "library/books/kite.js", "library/books/lamp.js",
  "library/books/moon.js", "library/books/puddle.js", "library/books/snail.js", "library/books/socks.js", "library/find.js", "library/home.js",
  "library/library.css", "library/library.js", "monsters/beasts.js", "monsters/gear.js", "monsters/hero.js", "monsters/lines.js",
  "monsters/monsters.css", "monsters/monsters.js", "monsters/pics.js", "monsters/play.js", "monsters/wood.js", "northpole/folk.js",
  "northpole/land.js", "northpole/lines.js", "northpole/pole.css", "northpole/pole.js", "northpole/sleigh.js", "northpole/toys.js", "office/day.js",
  "office/grown.js", "office/office.css", "office/office.js", "office/rooms.js", "office/things.js", "office/work.js", "pets/dog.js",
  "pets/house.js", "pets/pets.css", "pets/pets.js", "pets/picture.js", "pets/rooms.js", "pets/things.js", "salon/cast.js", "salon/heroes.js", "salon/hair.js", "salon/hairroom.js",
  "salon/human.js", "salon/nails.js", "salon/people.js", "salon/places.js", "salon/print.js", "salon/salon.css", "salon/salon.js", "salon/till.js",
  "school/class.js", "school/play.js", "school/ready.js", "school/school.css", "school/school.js", "school/things.js", "sea/creatures.js",
  "sea/forge.js", "sea/sea.css", "sea/sea.js", "sea/swimmer.js", "sea/toys.js", "sea/world.js", "shops/apps.js", "shops/diary.js", "shops/gear.js",
  "shops/home.js", "shops/kind.js", "shops/lane.css", "shops/lane.js", "shops/lines.js", "shops/out.js", "shops/pad.js", "shops/pages.js",
  "shops/shop.js", "shops/street.js", "shops/teach.js", "tablet/art.js", "tablet/home.js", "tablet/play.js", "tablet/tablet.css", "tablet/tablet.js",
  "talk/lines.js", "talk/lines.json", "talk/talk.css", "talk/talk.js", "talk/voices.js", "waterpark/build.js", "waterpark/floats.js",
  "waterpark/pal.js", "waterpark/park.css", "waterpark/park.js", "waterpark/plan.js", "waterpark/slides.js", "waterpark/water.js",
  "workshop/bike-parts.js", "workshop/bike-ride.js", "workshop/bike.js", "workshop/boards.js", "workshop/circuit.js", "workshop/machine.js",
  "workshop/rocket-flight.js", "workshop/rocket-parts.js", "workshop/rocket.js", "workshop/shop.css", "workshop/shop.js",
];
let filling = null;
const fill = () => filling || (filling = (async () => {
  await new Promise((r) => setTimeout(r, 10000));
  const c = self.navigator && self.navigator.connection;
  if (c && c.saveData) return;
  const cache = await caches.open(VERSION);
  for (const f of PLACES) {
    if (await cache.match(f)) continue;
    const r = await fetch(f, {cache: "no-cache"});
    if (r.ok) await cache.put(f, r);
  }
})().catch(() => { filling = null; }));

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
  e.waitUntil(fill());
  // one voice clip (a byte range of a voice pack, named by "?r=offset-length"): keep each clip once it has played,
  // so Ira can still talk offline. Clips only change with a new VERSION, which clears this cache.
  if (new URL(req.url).searchParams.has("r") && new URL(req.url).pathname.includes("/voice/")) {
    e.respondWith((async () => {
      const cache = await caches.open(VERSION);
      const saved = await cache.match(req.url);
      if (saved) return saved;
      const fresh = await fetch(req);
      if (fresh.status !== 206) return fresh;
      const body = await fresh.arrayBuffer();
      const make = () => new Response(body.slice(0), {headers: {"Content-Type": "audio/mpeg"}});
      cache.put(req.url, make()).catch(() => {});
      return make();
    })());
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    try {
      // "no-cache" checks with the server every time (a quick "not changed" answer when nothing is new),
      // so nobody is stuck on an old copy from the browser's own cache
      // voice clips are big: let them take as long as they need on a slow connection
      const big = new URL(req.url).pathname.includes("/voice/") || req.url.endsWith("/talk/lines.mp3");
      const request = req.mode === "navigate" ? new Request(req.url, {cache: "no-cache", credentials: "same-origin"}) : new Request(req, {cache: "no-cache"});
      const net = fetch(request);
      let fresh = big ? await net : await Promise.race([net, new Promise((r) => setTimeout(() => r(null), req.mode === "navigate" ? 6000 : 4000))]);
      // slow internet: use the saved copy if there is one, and otherwise keep waiting
      if (!fresh) { net.catch(() => {}); const saved = await cache.match(req, {ignoreSearch: true}); if (saved) return saved; fresh = await net; }
      if (fresh && fresh.status === 200) cache.put(req, fresh.clone()).catch(() => {});
      return fresh;
    } catch (err) {
      const saved = await cache.match(req, {ignoreSearch: true}) || (req.mode === "navigate" ? await cache.match("index.html") : null);
      return saved || Response.error();
    }
  })());
});
