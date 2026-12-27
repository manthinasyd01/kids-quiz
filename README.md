# Kids Quiz House

A read-aloud learning quiz for ages 4 to 12: maths, spelling, science, geography, space, animals, chemistry, history, words and cartoon trivia. Each child creates a player with their name and age, then picks one of three places: Learn (quizzes and lessons), Games, and My World (homes, a town, characters and places to visit). Questions start at their age level and adjust as they play, and the game picks up where they left off. Ira the unicorn gives hints. Everything is open from the start: there are no points, prices or levels. It runs entirely in the browser, with no login and no server. Progress is saved on the device it's played on.

## Put it online with GitHub Pages

1. On github.com, click **+** → **New repository**. Name it `kids-quiz`, choose **Public**, and click **Create repository**.
2. Click **uploading an existing file**, drag in every file and folder here, and click **Commit changes**.
3. Go to **Settings** → **Pages**. Under "Build and deployment", set **Source** to **Deploy from a branch**, choose **main** and **/ (root)**, and click **Save**.
4. After a minute or two, it's live at `https://<your-username>.github.io/kids-quiz/`

## Put it on the iPad

1. Open the link in **Safari**.
2. Tap **Share** → **Add to Home Screen**. It opens full screen with its own icon.
3. The first time she taps the microphone in the Help screen, Safari asks for permission. Tap Allow.

## Adding questions

All the built-in questions live in `questions.js`. Open it on GitHub, click the pencil icon, copy a line in the right topic and change the words, then commit. Each line has:
- `age`: the youngest age band it suits (5, 7, 9 or 11)
- `d`: difficulty within that band (1 to 3)
- `q`, `a`, `w`: the question, the right answer, and three wrong answers
- `why`: the short tip shown after a wrong answer

Questions added in the Grown-ups tab are saved on that device only.

## Lessons

The Learn tab's lessons live in `lessons.js`. Each lesson has a title, an age range, and 3 or 4 short steps (a picture and a sentence) that Ira reads aloud, followed by 3 practice questions. To add a lesson, copy one in the same subject and change it.

## Privacy

Everything is saved on the device only. See `privacy.html`, which is linked from the game, for the full privacy and security note. Grown-ups can back up and restore progress from the Grown-ups tab.

## Offline

`sw.js` keeps a copy of the game on the device after the first visit, so it works without internet. If you add or rename files, add them to a list in `sw.js` (`FILES` for what the game needs to open, `PLACES` for the places in My World) and change `VERSION` (e.g. to `kqh-v19`).

## Ira's voice
Ira speaks with recorded voice clips (the Kokoro "Bella" voice), so she sounds the same on every device. The clips live in the `voice` folder: `index.json` lists every recorded sentence and piece, and the `pack-*.mp3` files hold the audio. The game fetches only the few KB of each clip when Ira first says it (not whole packs), and keeps it for offline play. Sentences that aren't recorded, such as questions added in the Grown-ups tab, use the device's own voice instead. Grown-ups can switch to the device voice in Grown-ups → Settings. If you change or add questions, ask for the voice clips to be re-recorded.

## Telugu

Telugu words, numbers and letters live in `telugu.js`. Check them with a Telugu speaker and edit any line to match how your family says it. Turn Telugu on per child in Grown-ups → Topics, and record your own voice for each word under Grown-ups → Telugu.


## End of the day
The "I'm done for today" button (on the home screen and after each round) shows a summary of the day: minutes played, questions, right first time, lessons and topics practised, and what to practise tomorrow. Grown-ups → Stats to date shows totals per topic and one row per day; tap a day to see its summary. Day-by-day stats are kept on the device only, for the last 400 days.

## Games
The Games page has Memory match, Bubble pop, Copy the colours, Tic-tac-toe, Word tiles and Knock knock (add more jokes to `JOKES` in `index.html`). `words.js` is the word list for Word tiles (about 10,000 common words, with rude and grown-up words removed). Grown-ups can hide the page or unlock it only after a quiz round.

## My World
Each place in My World has its own folder (for example `sea`, `school` and `airport`), loaded only when a child opens it. `3d` is the drawing kit they share. `ease.js` holds the easier-to-use settings and keyboard help, `characters.js` the character maker, `things.js` the "My things" page and favourites, and `lesson-art.js` the lesson pictures.

The "I want to add…" button sends an idea to the GoatCounter address below, only after a grown-up has answered a times-table question, read the words and pressed Send. In the dashboard, filter for "idea".

## Anonymous stats
The game sends a few anonymous counts to GoatCounter at `pavan01.goatcounter.com`: visits, device type, visit length bands, which parts were opened, the game version, and error messages. No names, ages or answers are sent, and no cookies are set. Stats are only sent from kidsquizhouse.com, not from test copies. To change the GoatCounter address, edit `STATS_URL` in `index.html` and the two `goatcounter` entries in its Content-Security-Policy line.

## Updates reach everyone
When you change any file, also change `VERSION` in `sw.js` (for example `kqh-v18` to `kqh-v19`) and `APP_VERSION` in `index.html`. Devices then fetch the new version the next time the game is opened. The game never reloads in the middle of a round. The Stats dashboard shows which versions are still in use.
