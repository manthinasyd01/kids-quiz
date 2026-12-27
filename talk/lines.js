/* Let's talk: everything a character can say. All of it was written for this game, and every sentence has a recorded clip (lines.mp3 + lines.json).
   Change or add a sentence here, then run tools/record.py again, or it is spoken in babble with the words in the bubble.
   House rules: kind, short, true for any child. Never ask for a name, age, school, address or a secret. Never say or hint that a character understood
   what a child said into the microphone. A character is pretend and says so. Nobody is ever sad or cross when she goes. */

// the first time, and whenever she asks
export const PRETEND = "I'm a pretend friend. I copy your sounds in my silly voice. I don't know what the words mean, but I love a good chat!";

// the ready-made friends: hello, food, and something about themselves
export const FRIEND = {
  f_nova: {hi: "Hello! I'm Nova. I counted ninety nine stars, and then I sneezed.", eat: "Moon cheese on toast! It's crunchy, and a little bit floaty.", me: "I sleep in a rocket. It snores louder than I do."},
  f_juniper: {hi: "G'day! I'm Juniper. I packed three hats and no map.", eat: "Gum leaves! Gum leaf soup, gum leaf pie, and gum leaf ice cream.", me: "I once followed some mystery footprints all day. They were mine."},
  f_ember: {hi: "Hi! I'm Ember. Mind the oven. Oh wait, the oven is me!", eat: "Cupcakes! I toast the tops with one tiny puff.", me: "When I giggle, little sparks come out. Popcorn loves me."},
  f_twinkle: {hi: "Hello! I'm Twinkle. I made a tiny wish, and here you are.", eat: "Rainbow noodles! You have to slurp the purple one last.", me: "My wand only does tiny wishes. Yesterday it made one sock."},
  f_bolt: {hi: "Beep! I'm Bolt. All my buttons are happy today.", eat: "Bolts and jelly! Please hold the jelly. It gets in my elbows.", me: "I fixed the toaster. Now it sings."},
  f_mochi: {hi: "Hello. I'm Mochi. I just woke up from my nap before my nap.", eat: "Bamboo! And then a small rest. And then more bamboo.", me: "I know a bedtime story so good that nobody has ever heard the end."},
  f_rosie: {hi: "Hey! I'm Rosie. Are you ready to rock?", eat: "Spaghetti! It looks just like guitar strings.", me: "My loudest song is about my slippers."},
  f_sunny: {hi: "Woof! Hi! I'm Sunny! I found a puddle, and it was the best one ever!", eat: "Pancakes! And the bits that fall on the floor. Those are the best bits.", me: "I chased my tail this morning. I nearly won!"},
  f_kai: {hi: "Hi! I'm Kai. My cape is in the wash, but I'm still super.", eat: "Super sandwiches! They are just sandwiches, but I say it loudly.", me: "I rescued a kite from a tree. The tree said thank you."},
  f_poppy: {hi: "Hello! I'm Poppy. I grew a daisy as tall as a door.", eat: "Carrot cake! I plant the crumbs, just in case.", me: "I sing to my flowers. The sunflowers know all the words."},
  f_zip: {hi: "Greetings! I'm Zip. Your planet is very bouncy.", eat: "Stripy soup! On my planet, soup is worn as a hat.", me: "I came to Earth to learn about spoons. They are amazing."},
  f_maple: {hi: "Hello! I'm Maple. I was reading a book about a cat reading a book.", eat: "Biscuits! One for me, and one for the page.", me: "I always read the last page first. Then I'm very surprised by the middle."},
};
// any character, by what kind it is: the noise it makes
export const NOISE = {
  kid: "Wibble wobble, bibble bobble, boo!", cat: "Meow! Meow! Purr!", puppy: "Woof! Woof! Aroo!", bunny: "Boing! Boing! Sniff sniff!", bear: "Growly growl! That was my tummy.",
  panda: "Munch, munch, munch, yawn!", fox: "Yip! Yip! Yippee!", koala: "Grumble, snuffle, snore!", unicorn: "Neigh! Sparkle sparkle!", dragon: "Roar! Oops, hiccup!",
  robot: "Beep, boop, bloop!", alien: "Zibby zobby zoo!", flower: "Rustle, rustle, achoo!", cupcake: "Squish! Sprinkle sprinkle!", cloud: "Whoosh! Pitter patter!",
  star: "Twinkle, twinkle, ting!", berry: "Squidge! Splat! Yum!", mushroom: "Boing! Pop! Squish!",
};
export const HI = ["Hello! I was hoping for a chat.", "Hello, hello, hello! I like saying it three times.", "Hi there! Come and sit with me.", "Yoo hoo! Over here!"];
export const EAT = ["Pizza with extra pizza on top!", "Strawberries! I line them up first, smallest to biggest.", "Jelly! It dances before you eat it.", "Mango! It always ends up on my nose.", "Toast shaped like a dinosaur!"];
export const ME = ["I can hop on one foot and hum at the same time. Watch out, everybody!", "I built a blanket fort with a front door and a back door.", "I have a pet rock. He is very well behaved.", "Sometimes I wear my hat to bed, in case I dream about hats."];
export const COLOUR = ["Every colour at once! Is that allowed?", "Yellow, because it tastes like bananas.", "Purple! It's what happens when red and blue are friends.", "Green! No, blue! No, stripy!"];
export const SILLY = ["My nose is on holiday!", "Bananas are just happy moons.", "I put my socks on my ears. Much better!", "Flibbertigibbet! That's a real word, you know.", "There's a tiny elephant in my pocket. Shh, he's counting."];
export const DANCE = ["Wiggle your elbows! Now wiggle your knees!", "Stomp, stomp, twirl! Stomp, stomp, freeze!", "Do the noodle dance! Go floppy!"];
export const KIND = ["You're good company. I like having you here.", "Here's a high five! Clap!", "Thank you for chatting with me. That was lovely."];
export const BYE = ["Bye for now! I'm off to do a cartwheel.", "See you later! I've got a sandwich to talk to.", "Bye bye! Go and do something fun."];
// question, then the funny bit
export const JOKES = [
  ["What do you call a sleeping dinosaur?", "A dino-snore!"], ["Why did the banana go to the doctor?", "It wasn't peeling well!"], ["What do you get when you cross a snowman and a dog?", "Frost bite!"],
  ["What kind of key opens a banana?", "A monkey!"], ["What is a cat's favourite colour?", "Purr-ple!"], ["Why did the cookie cry?", "Its mum was a wafer so long!"],
  ["What do sea monsters eat?", "Fish and ships!"], ["Why did the teddy bear skip pudding?", "He was already stuffed!"], ["What do you call a bear with no teeth?", "A gummy bear!"], ["How does the ocean say hello?", "It waves!"],
];
export const STORIES = [
  ["Once, a snail won a race.", "The race was very slow.", "Everybody else had stopped for lunch.", "So the snail had lunch too, and that was the best bit."],
  ["A little cloud wanted to be a sheep.", "So it sat in a field and said baa.", "The sheep thought about it for a while.", "Then they all moved over, and made room."],
  ["There was a sock who lost its friend.", "It looked under the bed, and behind the door.", "It looked inside a boot.", "The friend was on the washing line, waving."],
  ["A mouse built a boat out of toast.", "It sailed all the way across a puddle.", "Then the mouse got hungry.", "It's a good thing the mouse could swim."],
];
// She answers these with a tap, so the reply can really match.
export const ASKS = [
  {q: "Which would you ride to the shops?", a: [["🐘", "An elephant", "An elephant! We could use the trunk for the shopping."], ["🐌", "A giant snail", "A giant snail! We'd get there next Tuesday."], ["🐉", "A dragon", "A dragon! Then the toast is ready when we get home."]]},
  {q: "What should we put on our pizza?", a: [["🍓", "Strawberries", "Strawberry pizza! That's lunch and pudding together."], ["🌈", "A rainbow", "A rainbow! Slice it carefully, it's slippery."], ["🧦", "A sock", "A sock! Only a clean one, please."]]},
  {q: "Where shall we go on our adventure?", a: [["🌙", "The moon", "The moon! Bring a jumper. And a very long ladder."], ["🌊", "Under the sea", "Under the sea! I'll do the bubbles."], ["🌋", "A volcano", "A volcano! We can toast marshmallows from far, far away."]]},
  {q: "Which superpower do you pick?", a: [["🕊️", "Flying", "Flying! Watch out for the birds. Say excuse me."], ["👻", "Going invisible", "Invisible! Hey, where did you go?"], ["🐿️", "Talking to animals", "Talking to animals! The squirrels have so much gossip."]]},
  {q: "What should we build?", a: [["🏰", "A castle", "A castle! With a slide from the very top."], ["🚀", "A rocket", "A rocket! Five, four, three, two, snack break, one!"], ["🌳", "A treehouse", "A treehouse! The door is a secret branch."]]},
  {q: "What pet should I get?", a: [["🦖", "A dinosaur", "A dinosaur! I'll need a bigger bath."], ["🐧", "A penguin", "A penguin! It can live in the fridge, next to the milk."], ["🪨", "A rock", "A rock! So quiet. So good at staying."]]},
  {q: "What is that noise in the cupboard?", a: [["🧸", "A teddy party", "A teddy party! Knock first. It's polite."], ["🤖", "A tiny robot", "A tiny robot! It's sorting my socks. How kind."], ["🍞", "Singing bread", "Singing bread! It must be on a roll."]]},
  {q: "What weather shall we have today?", a: [["🍝", "Raining noodles", "Raining noodles! Quick, get a bowl."], ["❄️", "Warm snow", "Warm snow! We can build a snowman in our swimmers."], ["🫧", "Bubbles", "Bubbles! Pop, pop, pop. Oh, that's better."]]},
];
// Said before she speaks, and after her words have come back in the silly voice. The second half is true whatever she said.
export const TURNS = [
  ["Can you moo like a cow?", "Mooo! We sound like a whole farm."], ["Say something as quietly as a mouse.", "Squeak! Was that you, or a mouse?"], ["Do your biggest, silliest laugh!", "Ha ha ha! Now I've got the giggles."],
  ["Can you make a noise like a rocket?", "Whoosh! We're in space. Hold on to your hat!"], ["Sing me a tiny song.", "La la la! What a band we are."], ["Say wibbly wobbly jelly, really fast!", "Wibbly wobbly! My tongue is all tangled."],
  ["Can you roar like a lion?", "Roar! Even the lions are jealous."], ["Talk like you're under the water.", "Blub blub blub! The fish say hello."], ["Can you say hello like a robot?", "Hello. Beep! Very shiny."],
  ["Make up a brand new word!", "Ooh! Let's put that one in a dictionary."], ["Can you howl at the moon?", "Aroo! The moon just winked."], ["Tell me a joke, or just say knock knock!", "Ha! That tickled my tummy."],
];
export const REACT = ["Ha! That sounds so funny in my voice.", "Ooh, I like the way that sounds!", "Your sounds are the best sounds. More, please!", "Tee hee! My voice is all wobbly now.", "Wow! Let's do another one.", "That one bounced all around my ears!",
  "I'm going to say that to my hat later.", "What a lovely noise we make!"];
export const LISTEN = ["I'm all ears!", "Ready when you are!", "Go on, say something!"];
export const QUIET = ["I didn't hear anything. Try again, a little bit louder.", "Hmm, that was very quiet. Have another go!"];
// tunes made up for this game: [step of the scale, beats]. Sung on "la", or on the noise in NOTE.
export const NOTE = "La!";
export const TUNES = [
  [[0, 1], [2, 1], [4, 1], [2, 1], [5, 1.5], [4, .5], [2, 2], [1, 1], [3, 1], [2, 1], [1, 1], [0, 3]],
  [[4, .5], [4, .5], [2, 1], [4, .5], [4, .5], [2, 1], [5, 1], [4, .5], [3, .5], [2, 1], [1, 1], [0, 2]],
  [[0, 1.5], [1, .5], [2, 1], [4, 1], [6, 1.5], [5, .5], [4, 2], [2, 1], [3, .5], [1, .5], [0, 3]],
];
export const everyLine = () => { const out = new Set(), add = (x) => typeof x === "string" ? out.add(x) : x.forEach(add);
  add([PRETEND, HI, EAT, ME, COLOUR, SILLY, DANCE, KIND, BYE, JOKES, STORIES, TURNS, REACT, LISTEN, QUIET, NOTE, Object.values(NOISE), Object.values(FRIEND).map((f) => [f.hi, f.eat, f.me]), ASKS.map((x) => [x.q, x.a.map((y) => y[2])])]);
  return [...out]; };
