/* Every line Monster Wood can say out loud, whole and fixed so that each can be recorded. Names only show on the screen. spoken-lines.txt is made from this list. */
export const SAY = {
  first: "Welcome to Monster Wood! You're safe here at camp.", back: "Welcome back to camp!", home: "What shall we do?",
  when: "When do you want to go out?", out: "Tap where you want to walk.", keys: "Use the arrow keys to walk.",
  night: "It's night time. The monsters are about!", morning: "Good morning! There might be a monster or two.", calm: "Good morning! No monsters today.", day: "It's a sunny day. The monsters are asleep, so have a good look around.",
  carry: "What do you want to carry?", sword: "Make your own sword!", shield: "Make your own shield!", who: "Who is going?", friend: "Who's coming with you?", clothes: "Pick some adventure clothes.", body: "What shape is their body?", near: "Let's see who's home next door.", nobody: "Nobody's in just now.",
  how: "How do you want to play?", gentle: "Gentle. Slow monsters, and your shield helps by itself.", brave: "Brave. More monsters, and they're quicker!", laugh: "No fighting. Tickle the monsters and make them laugh.",
  map: "Where shall we go?", swap: "Pick something. The monsters will wait.",
  bump: "Boing! That's one heart gone.", some: "Careful! Only three hearts left.", block: "Your shield stopped it!", auto: "Your shield jumped up by itself!",
  down: "All your hearts are gone, so a bubble carried you back to camp. Everything you found is safe.", again: "All ten hearts are back. In we go again!", rest: "Rest as long as you like.",
  hearts: "Yum! Heart berries.", full: "You have all ten hearts already.", safe: "The lanterns keep monsters out. You're safe here.",
  quiet: "All the monsters have gone home to bed. Look, the sun is coming up!", still: "All the monsters have gone home. The wood is quiet.", friends: "All the monsters are laughing! Look, the sun is coming up!",
  puff: "Puff! Off home to bed.", tickled: "Ha ha ha! That tickles!", joined: "It wants to be friends. It's going to wait for you at camp.",
  find: "You found a treasure! It's going to camp.", spark: "A box full of sparkles! All your hearts are full.", save: "This device is full, so I couldn't save that just now.",
  ok: "Yes! Let's go!", later: "That's fine. Maybe later.", mine: "I like this one!",
};
export const MEET = {berry: "Look! A Grumbleberry!", sock: "Look! A Sock Snapper! It lost its other sock.", dust: "Look! A Dust Grump, from under the sofa!", kettle: "Look! A Kettle Boo, full of steam!", cone: "Look! A Pricklecone! It likes to roll.", brolly: "Look up! A Flapbrella!", toast: "Look! A Toast Grump! It hasn't had breakfast.", clock: "Look! An Alarm Cluck! What a noise.", mumble: "Oh! Big Mumble woke up. It takes a few goes to send it back to bed."};
export const FOUND = {drum: "A rumble drum!", tele: "A moon telescope!", kite: "A kite!", shell: "A singing shell!", bear: "A moss bear!", globe: "A snow globe!", pin: "A pinwheel!", chime: "Wind chimes!", crown: "An acorn crown!", bloom: "A moonflower!"};
export const WISH = {dell: "Can we go to the Mushroom Dell?", pond: "Can we go to the Crystal Pond?", oak: "Can we go to the Old Tree?", hill: "Can we go to Berry Hill?", tower: "Can we go to the Tumble Tower?", box: "I think there's a treasure near here. Shall we look?", night: "Can we go out at night?", day: "Can we go out in the sunshine?", sword: "Can I make you a new sword?"};
export const THERE = {dell: "The Mushroom Dell!", pond: "The Crystal Pond!", oak: "The Old Tree!", hill: "Berry Hill!", tower: "The Tumble Tower!"};
export const all = () => [SAY, MEET, FOUND, WISH, THERE].flatMap((o) => Object.values(o));
