/* Who the customers are inside: each one has their own faces, moves and things to say. Everybody has one, and it is always the same one.
   To add a personality: one entry in CAST. To add a face: one entry in FACES. Nothing else needs to change. */

/* A face: mouth, how far the lids come down (.25 is wide open, 0 is half shut), tilt of the lids, lower lid, brows [their right, their left] up or down, brow slant,
   where they look, a wink (1 or -1), cross eyes, puffed cheeks, head tilt */
export const FACES = {
  cheeky: {mouth: "smirk", top: .1, brow: [.0, .1], slant: -.1, tilt: -.1},
  wink: {mouth: "tongue", wink: 1, brow: [.06, -.05], tilt: .12},
  cross: {mouth: "tongue", cross: 1, brow: [.08, .08], slant: .25},
  puff: {mouth: "tiny", puff: 1, brow: [.1, .1], cross: .35},
  fish: {mouth: "tiny", puff: -.55, brow: [.1, .1], wide: 1},
  dream: {mouth: "smile", top: .11, low: -.12, look: [.35, .7], slant: .22, tilt: .13},
  shy: {mouth: "cat", top: .13, look: [-.55, -.6], slant: .3, tilt: .16, low: -.12},
  brave: {mouth: "grin", top: .12, topTilt: -.35, slant: -.32, brow: [-.04, -.04]},
  proud: {mouth: "smile", shut: 1, brow: [.09, .09], tilt: -.08, look: [0, .5]},
  yawn: {mouth: "yawn", shut: 1, brow: [.1, .1], slant: .2},
  sleepy: {mouth: "wavy", top: .02, brow: [.03, .03], slant: .15, tilt: .1},
  gasp: {mouth: "oh", wide: 1, brow: [.12, .12], slant: .1},
  think: {mouth: "wavy", top: .13, look: [.7, .8], brow: [.1, -.03], tilt: .1},
  raspberry: {mouth: "tongue", puff: .8, shut: 1, brow: [.08, .08], slant: .1},
  laugh: {mouth: "grin", shut: 1, brow: [.06, .06], slant: .12},
};

/* hi: the first thing they say. idle: [face, move, words]. silly: what a tap on the face brings, one after another. love: when they like what you did.
   fast: how lively they are. moves: how they cheer. dance: how much they dance to the radio */
export const CAST = {
  giggler: {hi: "Hee hee, hello! I'm NAME!", rest: "grin", silly: ["laugh", "puff", "wink"], tickled: ["Hee hee hee!", "Stop it! No, don't stop!", "Ha ha ha!"], love: ["Hee hee, I love it!", "Eeee! So pretty!", "I can't stop smiling!"], idle: [["laugh", "wave", "Hee hee!"], ["puff", "", "Mmmf!"], ["wink", "pose", ""]], moves: ["cheer", "wave"]},
  goofball: {hi: "I'm NAME! Watch my face!", rest: "smirk", silly: ["cross", "fish", "puff", "wink"], tickled: ["Blub blub!", "Bleh!", "Can you do this one?"], love: ["Whoa! Goofy and gorgeous!", "Ha! Best hair in the world!", "My hair says hi!"], idle: [["cross", "", "I can see my nose!"], ["fish", "", "Blub blub blub"], ["cheeky", "pose", "What? It wasn't me!"], ["puff", "", ""]], moves: ["jump", "cheer"]},
  star: {hi: "NAME has arrived! Ta-da!", rest: "smile", silly: ["proud", "gasp", "wink"], tickled: ["Oh! My giggles!", "Gasp!", "Marvellous!"], love: ["Magnificent!", "The crowd goes wild!", "I shall wear it forever!"], idle: [["proud", "pose", "This is my best side."], ["gasp", "", "Is that... me?"], ["dream", "", "La la laaa!"]], moves: ["pose", "cheer"]},
  brave: {hi: "RAWR! I'm NAME the brave!", rest: "grin", silly: ["brave", "puff", "laugh"], tickled: ["Rawr!", "Grrr! Hee hee!", "I'm not ticklish! Hee!"], love: ["Hero hair!", "RAWR! Yes!", "Now I can fly!"], idle: [["brave", "jump", "RAWR!"], ["puff", "", "Look how strong I am!"], ["cheeky", "pose", ""]], moves: ["jump", "pose"]},
  dancer: {hi: "I'm NAME! Is there music?", rest: "smile", silly: ["wink", "laugh", "cheeky"], tickled: ["Wiggle wiggle!", "Shake it!", "Whee!"], love: ["Watch it swish!", "This hair can dance!", "Shimmy shimmy!"], idle: [["laugh", "groove", "La la la!"], ["wink", "twirl", ""], ["dream", "groove", "Can you hear that song?"]], moves: ["groove", "cheer"], dance: 1},
  sleepy: {hi: "Oh! Hello. I'm NAME. Yaaawn.", rest: "smile", silly: ["yawn", "gasp", "laugh"], tickled: ["Oh! I'm awake!", "Ho ho ho!", "Who did that?"], love: ["Ooh, that woke me up!", "Ho ho! Look at me!", "I feel young again!"], idle: [["yawn", "", "Yaaawn..."], ["sleepy", "", "Zzz... oh! Hello!"], ["cheeky", "wave", ""]], moves: ["wave", "cheer"]},
  thinker: {hi: "I'm NAME, and I have an idea!", rest: "smile", silly: ["think", "gasp", "cross"], tickled: ["Interesting!", "Aha!", "Ticklish: proven!"], love: ["It works!", "Even better than my plan!", "Eureka hair!"], idle: [["think", "", "What if hair could glow?"], ["gasp", "jump", "AHA!"], ["cross", "", "Thinking makes me dizzy"]], moves: ["jump", "cheer"]},
  joker: {hi: "I'm NAME! Want to hear a joke?", rest: "smirk", silly: ["cheeky", "laugh", "fish"], tickled: ["Ha ha!", "That's a good one!", "You're funny!"], love: ["No joke, I love it!", "Hair-larious!", "Ha! Brilliant!"], idle: [["cheeky", "", ""], ["wink", "pose", ""]], moves: ["cheer", "wave"],
    jokes: [["What do clouds wear?", "Thunderwear!"], ["Why did the banana see the doctor?", "It wasn't peeling well!"], ["What is a cat's best colour?", "Purrr-ple!"], ["How do bees fix their hair?", "With a honeycomb!"], ["What do you call a sleeping dinosaur?", "A dino-snore!"], ["Where do sheep get a haircut?", "At the baa-baa shop!"]]},
  shy: {hi: "Um... hi. I'm NAME.", rest: "cat", silly: ["shy", "laugh", "puff"], tickled: ["Tee hee.", "Oh! Hee hee.", "You're nice."], love: ["Is it really me?", "Oh, I love it!", "I feel sparkly."], idle: [["shy", "", "Hee."], ["dream", "", "I like it here."], ["cheeky", "wave", ""]], moves: ["wave", "cheer"]},
  /* the story customers (heroes.js) */
  captain: {hi: "Ahoy! Princess Tansy, sky captain!", rest: "smirk", silly: ["brave", "wink", "gasp"], tickled: ["Ha! Man the sails!", "Turbulence! Hee hee!", "You found my tickle spot!"], love: ["Full speed ahead!", "Hair fit for the clouds!", "My crew will cheer!"], idle: [["brave", "pose", "I once raced a thunderstorm."], ["think", "", "Which way is north?"], ["cheeky", "wave", "Want to fly my ship?"], ["wink", "", "Princesses can steer, you know."]], moves: ["pose", "cheer"]},
  wild: {hi: "Shh, a snail is asleep on my crown.", rest: "smile", silly: ["fish", "brave", "laugh"], tickled: ["Hoo hoo! That's owl for hee hee.", "Leaf me alone! Ha!", "You giggle like a frog!"], love: ["The foxes will be so jealous!", "Berry, berry good!", "Wild and wonderful!"], idle: [["gasp", "", "Did you hear that badger?"], ["brave", "jump", "I climbed the tallest tree!"], ["dream", "", "It smells like rain."], ["cheeky", "", "My pet is a very small bear."]], moves: ["jump", "cheer"]},
  wobbly: {hi: "I am Captain Wobble! Wobble wobble!", rest: "grin", wobble: 1, silly: ["puff", "cross", "brave"], tickled: ["Wibble!", "Wobble!", "Jelly belly!", "Boi-oi-oing!"], love: ["Wobble-tastic!", "My hair has powers now!", "Look out, bad hair days!"], idle: [["brave", "pose", "I saved a cake today."], ["puff", "", "Charging jelly power..."], ["cross", "", "Too much wobble!"], ["laugh", "jump", "Boing!"]], moves: ["pose", "jump"]},
  whoosh: {hi: "Whoosh! Granny's here. Was I quick?", rest: "smirk", silly: ["wink", "fish", "laugh"], tickled: ["Ho ho! Too slow!", "Cheeky!", "I'm faster than I look!"], love: ["Speedy and stylish!", "Zoom! That's the one!", "Not bad for a hundred, eh?"], idle: [["cheeky", "twirl", "I just ran to the shops and back."], ["wink", "pose", "I knitted this suit myself."], ["yawn", "", "Quick nap. Done!"], ["brave", "", "Somewhere, a cat is up a tree."]], moves: ["twirl", "cheer"]},
  raspberry: {hi: "Pffft! I'm Flumpet. Mind the wool!", rest: "smile", silly: ["raspberry", "cross", "fish"], tickled: ["Pfffffft!", "Hum hum hum!", "Not the ears! Ha!"], love: ["Fluff-tastic!", "I'm the fanciest in the field!", "Pfft! That means I love it."], idle: [["raspberry", "", "Pfffft! Excuse me."], ["proud", "pose", "It takes hours to be this fluffy."], ["think", "", "Is that... a carrot?"], ["laugh", "groove", "Hum hum hummm!"]], moves: ["groove", "cheer"]},
  splashy: {hi: "Bloop! I'm Splodge!", rest: "smile", silly: ["fish", "puff", "wink"], tickled: ["Bloop bloop!", "Splish!", "My frills are giggling!"], love: ["Splashy!", "Bloop! Best day ever!", "Can I wear it in the bath?"], idle: [["fish", "", "Bloop."], ["laugh", "groove", "Watch my frills dance!"], ["gasp", "", "I'm growing a new idea!"], ["puff", "", "Holding my breath..."]], moves: ["jump", "groove"]},
};
const KNOWN = {s_tilly: "giggler", s_arlo: "goofball", s_meera: "star", s_bo: "brave", s_skye: "dancer", s_pop: "sleepy", s_juno: "thinker", s_ravi: "joker"}, ALL = Object.keys(CAST).slice(0, 9);
export const personality = (c, seed) => CAST[c.way] || CAST[KNOWN[c.id]] || CAST[ALL[seed % ALL.length]];
