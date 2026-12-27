/* Foods from all over the world, and a way to find one from what a 7-year-old types. Everything here stays on the device: nothing typed is sent anywhere.
   Other games can use it:  import {findFood, FOODS, foodModel} from "../cooking/foods.js"
     findFood("spagety") -> {ok: 1, food, look}   findFood("floobydoo") -> {unknown: 1, name}   findFood("wine") -> {no: "grownup"}
     foodModel(food, look) -> a 3D group on a plate or in a bowl, about 2 units across, sitting on y = 0
   A line is: name | shape | colours | other names (separated by commas). Add foods by adding lines. No real brands: a typed brand gets our own plain version. */
import {T, mat, put, ball, rod, pill, ring, soft, turned, flat, SHAPES, RAINBOW, disc, lumpy, bake, seeded, layer, crumbs, tint, chicken, coatCrumbs, fryColour, chip, topping} from "./make.js";

export const GROUPS = [["meal", "Big meals"], ["world", "Around the world"], ["snack", "Snacks"], ["bread", "Breakfast and bread"], ["fruit", "Fruit and veg"], ["sweet", "Sweet things"], ["drink", "Drinks"]];
const LIST = {
  meal: `Burger|burger||hamburger,cheeseburger,beef burger,maccas,mcdonalds,mcdonald,big mac,hungry jacks,burger king,whopper,slider
Veggie burger|burger|veg|bean burger,plant burger
Chicken burger|burger|crispy|zinger
Pizza|pizza||pepperoni pizza,cheese pizza,dominos,pizza hut,margherita,marguerita
Crispy chicken|drum||fried chicken,kfc,chicken drumstick,drumstick,chicken wings,wings,kentucky
Chicken nuggets|nuggets|#dc9434|nuggets,chicken nugget,mcnuggets,popcorn chicken,chicken
Fish and chips|fishchips||fish n chips,fish chips,fish
Fish fingers|sticks|#dc9434|fish sticks,fish finger
Hot dog|hotdog||hotdog,sausage in bread,frankfurter,sausage sandwich,bunnings sausage
Sausages|sausages|#a8552f|sausage,snags,snag,bangers
Sausages and mash|mash|#a8552f|bangers and mash,sausage and mash
Mashed potato|mash||mash potato,mash,mashed potatoes
Spaghetti|noodle|#f3d27a,#d5301f,#7a4527|spaghetti bolognese,spag bol,bolognese,pasta,spaghetti and meatballs,spaghetti meatballs
Mac and cheese|pasta|#ffc23a|macaroni cheese,macaroni and cheese,macaroni,kraft dinner,cheesy pasta
Pesto pasta|pasta|#8fbf4a|green pasta,penne
Lasagne|slab|#d5301f,#f3d27a,#fff0c4|lasagna
Ravioli|dumpling|#f3d27a,#d5301f|tortellini
Gnocchi|balls|#f6e6bd,#d5301f|
Meatballs|balls|#7a4527,#d5301f|meat balls,swedish meatballs
Roast dinner|roast||roast chicken,roast lamb,sunday roast,roast,turkey,roast turkey,christmas dinner,lamb
Steak|steak|#7a4030|beef,steak and chips,meat,lamb chop,lamb chops
Schnitzel|steak|#dc9434|chicken schnitzel,schnitty,parmi,parma,parmigiana,cutlet,katsu
Meat pie|pie|#d9973f|pie,aussie pie,beef pie,chicken pie,party pie
Shepherd's pie|slab|#7a4527,#e8b04a,#f6dfae|shepherds pie,cottage pie
Sausage roll|roll|#d9973f,#a8552f|sausage rolls
Omelette|flat|#ffd75a|omelet,frittata
Stew|soup|#8a4b2a,#ff8a1f,#e8c07a|beef stew,casserole,goulash
Baked potato|potato||jacket potato,potato,potatoes
Barbecue|skewer|#a8552f,#2bb673,#e8392f|bbq,barbeque,kebab,kebabs,shish kebab,skewers
Salad|salad||green salad,caesar salad,greek salad,garden salad,lettuce
Ham|steak|#ff9aa8|bacon,gammon`,
  world: `Butter chicken|soup|#f08a3c,#e8b98a,#fff3d6|butter chicken and rice,tikka masala,chicken tikka masala,chicken tikka,murgh makhani
Curry|soup|#d99a2b,#ff8a1f,#3f8f3a|curry and rice,chicken curry,korma,vindaloo,massaman
Biryani|rice|#f0c050,#c96a2b,#3f8f3a|biriyani,briyani,hyderabadi biryani,pulao,pilaf,pilau
Dosa|dosa|#e0a24a|masala dosa,dosai,dhosa
Idli|balls|#ffffff,#e08a2b|idly,idlis
Vada|donuts|#b9742f|medu vada,vadai
Pongal|rice|#f3d27a,#8a4b2a|khichdi
Upma|rice|#f6e3b4,#3f8f3a,#ff8a1f|
Pesarattu|flat|#9cbf4a|
Samosa|samosa|#dc9434|samosas,samoosa
Pakora|nuggets|#c98a2b|pakoras,bhaji,onion bhaji,bajji,pakoda
Naan|flat|#f0d29a|naan bread,nan,garlic naan,kulcha
Roti|flat|#e2bd84|chapati,chapatti,paratha,phulka,roti canai,parotta
Dal|soup|#f0b52e,#3f8f3a|daal,dhal,lentils,sambar,rasam,pappu
Paneer|cubes|#fff3d6,#d9602b|palak paneer,paneer tikka,paneer butter masala
Chole|soup|#a8602b,#e0b060|chickpeas,chana masala,chana,chickpea
Pani puri|balls|#dca24a,#6a9a3a|golgappa,puchka,puri,poori
Pav bhaji|soup|#d9502b,#f3d27a|
Tandoori chicken|drumred||tandoori
Sushi|sushi||sushi rolls,sushi roll,nigiri,california roll,maki,sashimi
Ramen|noodle|#f3dc9a,#c98a4a,#ffffff|instant noodles,noodle soup,udon,soba,2 minute noodles,noodles,noodle,maggi,indomie
Tempura|sticks|#f0cf80|prawn tempura
Teriyaki chicken|rice|#ffffff,#8a4b2a,#3f8f3a|teriyaki,donburi
Onigiri|onigiri||rice ball
Gyoza|dumpling|#f3dcae,#8a4b2a|dumplings,dumpling,potstickers,wonton,wontons,jiaozi
Dim sum|dumpling|#fff3e2,#d9602b|dimsum,dim sims,dim sim,yum cha,xiao long bao
Momo|dumpling|#fff3e2,#d5301f|momos
Bao bun|balls|#ffffff,#fff3e2|bao,steamed bun,pork bun,pork buns
Fried rice|rice|#f3dc9a,#3f8f3a,#ff8a1f|egg fried rice,special fried rice,nasi goreng,chinese food,chinese
Rice|rice|#ffffff|plain rice,white rice,steamed rice,annam,rice bowl
Spring rolls|rolls|#dc9434|spring roll,lumpia,egg roll,egg rolls,rice paper rolls,rice paper roll
Sweet and sour chicken|cubes|#ff7a3c,#ffd23f|sweet and sour,sweet and sour pork,orange chicken
Peking duck|rolls|#e2bd84|duck,duck pancakes
Chow mein|noodle|#e0b04f,#8a4b2a,#3f8f3a|stir fry,stirfry,hokkien noodles,lo mein
Pad thai|noodle|#e8b070,#d9602b,#3f8f3a|pad see ew,thai noodles
Green curry|soup|#a9c46a,#ffffff,#3f8f3a|thai green curry,thai curry,laksa,tom yum
Satay|skewer|#c98a2b,#c98a2b,#8a4b2a|satay sticks,chicken satay,yakitori
Pho|noodle|#fff3e2,#c98a4a,#3f8f3a|vietnamese soup
Banh mi|sub|#e2a85a|bahn mi
Bibimbap|bowlfun||korean food,poke,poke bowl,burrito bowl,sushi bowl
Kimchi|salad|#e8502f|
Korean fried chicken|drumred||
Tteokbokki|sticks|#e8502f|rice cakes
Tacos|taco||taco,taco bell,fish tacos
Burrito|roll|#f0d29a,#8a4b2a|burritos,wrap,chicken wrap,kathi roll,shawarma,doner,doner kebab,souvlaki,gyros,yiros,snack pack
Nachos|nachos||nacho,guacamole,corn chips and salsa
Quesadilla|samosa|#f0d29a|quesadillas,cheese quesadilla
Enchiladas|rolls|#d9502b|enchilada
Paella|rice|#f0b52e,#e8502f,#3f8f3a|jollof rice,jollof,risotto
Falafel|balls|#8a6a2b,#a9c46a|falafels
Hummus|dip|#ecd3a0|hommus,houmous,humus
Tabouli|salad|#3f9a3a|tabbouleh,tabouleh
Moussaka|slab|#7a4a5a,#d5301f,#fff0c4|
Dolmades|rolls|#5f8a3a|dolma
Couscous|rice|#f3dc9a,#ff8a1f,#3f8f3a|tagine
Injera|flat|#b98a6a|
Fufu|balls|#fff3d6,#c96a2b|ugali,pap
Pierogi|dumpling|#f6e3b4,#e8b04a|perogies
Borscht|soup|#b3204d,#ffffff|beetroot soup
Pretzel|pretzel|#a8602b|pretzels
Fondue|soup|#ffc23a,#f0d29a|cheese fondue,raclette
Snails|balls|#8a6a4a,#3f8f3a|escargot
Croque monsieur|toastie||
Hangi|roast||
Pavlova|pav||pav
Poutine|chips|cheese|loaded fries,cheesy fries,cheesy chips
Halal snack pack|chips|cheese|hsp`,
  snack: `Chips|chips||hot chips,french fries,fries,potato chips,crisps,wedges,potato wedges,curly fries,pringles,smiths,chippies
Popcorn|popcorn||pop corn,caramel popcorn
Party mix|bowlballs|rainbow|lollies,lolly,candy,sweets,skittles,smarties,jelly beans,m and ms,mms,haribo,gummy bears,gummies,lolly bag,jellybeans
Cheese|cheese||cheddar,cheese stick,babybel,cheese cubes
Cheese and crackers|crackers||crackers,cracker,biscuits and cheese,ritz,shapes,jatz
Corn chips|nachos|plain|doritos,cc's,tortilla chips
Sandwich|sandwich||sandwiches,cheese sandwich,ham sandwich,ham and cheese,peanut butter sandwich,pb and j,jam sandwich,subway,club sandwich,egg sandwich
Toastie|toastie||cheese toastie,grilled cheese,toasted sandwich,jaffle
Sub roll|sub|#e2a85a|sub,submarine sandwich,baguette sandwich
Boiled egg|egg||egg,eggs,hard boiled egg,soft boiled egg,boiled eggs
Tomato soup|soup|#e23a2e,#ffffff|soup
Pumpkin soup|soup|#f08a1f,#ffffff|
Chicken soup|soup|#f0cf6a,#ff8a1f,#fff3d6|noodle and chicken soup,vegetable soup,minestrone
Corn soup|soup|#ffd75a,#3f8f3a|
Seaweed|cubes|#2f5a3a|seaweed snack,nori
Nuts|bowlballs|#b9742f|peanuts,cashews,almonds,trail mix
Yoghurt|dessertbowl|#fff6ec,#ff5c8a|yogurt,yoghurt pouch,yogurt pouch,greek yoghurt,squeezie
Muesli bar|bar|#b9742f|granola bar,snack bar,cereal bar
Pickles|sticks|#5f8f2c|pickle,gherkin,gherkins
Dips and sticks|dip|#ffb0a0|dip,vegie sticks,veggie sticks
Party pies|pie|#d9973f|
Rice crackers|crackers||rice cakes snack`,
  bread: `Toast|toast|#ffe08a|bread and butter,buttered toast,toast and butter,bread
Toast with jam|toast|#d8263c|jam on toast,jam toast,jam
Chocolate spread toast|toast|#5a301a|nutella,nutella toast,chocolate toast,hazelnut spread
Toast with brown spread|toast|#3a2418|vegemite,vegemite toast,marmite,promite
Peanut butter toast|toast|#c98a3c|peanut butter,peanut butter on toast
Honey toast|toast|#f0a81f|honey
Fairy bread|toast|sprinkles|sprinkle bread
Avocado toast|toast|#a9cf5a|avo toast,avocado on toast,smashed avo
Beans on toast|toast|beans|baked beans,beans
Eggs on toast|toast|egg|fried egg,poached eggs,eggs benedict,fried eggs
Scrambled eggs|rice|#ffd75a|scrambled egg,scramble eggs
Bacon and eggs|bigbreak||big breakfast,full english,english breakfast,breakfast,brekkie
Pancakes|pancakes|#e0a24a|pancake,hotcakes,flapjacks,pikelets,pikelet
Waffles|waffle|#dca24a|waffle,belgian waffle
Crepes|rolls|#f0d08a|crepe,crêpe,crepes and lemon
French toast|toast|#e0a24a|eggy bread
Cereal|cereal|#e0a24a|cornflakes,corn flakes,weetbix,weet bix,cheerios,coco pops,nutrigrain,froot loops,fruit loops,rice bubbles,rice krispies,muesli,granola,milo cereal
Porridge|dessertbowl|#ecd9b4,#b9742f|oats,oatmeal
Croissant|croissant|#dc9a3f|croissants,chocolate croissant,pain au chocolat
Muffin|cupcake|#b9742f,#5a78c8|muffins,blueberry muffin,choc chip muffin,chocolate muffin
Bagel|donuts|#c98a3f|bagels
Garlic bread|sub|#e8b04a|cheesy garlic bread,garlic toast
Bread roll|balls|#dca24a|dinner roll,bun,buns,bread rolls,damper
Scones|balls|#e8c07a,#d8263c|scone,scones and jam
Crumpet|flat|#e8b870|crumpets,english muffin
Cheese and bacon roll|balls|#ffc23a|cheese roll,cheesymite scroll,pizza scroll,scroll
Cinnamon roll|scroll|#dca24a,#8a4b2a|cinnamon scroll,cinnamon bun,cinnamon rolls`,
  fruit: `Apple|fruit|#e0322b|apples,red apple
Green apple|fruit|#8cc63f|granny smith
Banana|banana||bananas,nana
Orange|fruit|#ff8a1f|oranges,tangerine
Mandarin|fruit|#ff9a2f|mandarins,mandarine,clementine
Pear|pear|#b9cf4a|pears
Peach|fruit|#ffb07a|peaches,nectarine,apricot
Plum|fruit|#7a3a7a|plums
Mango|mango|#ffa52b|mangoes,mangos,aam
Strawberries|berries|#ef3e4a|strawberry
Blueberries|bowlballs|#4a4fae|blueberry
Raspberries|bowlballs|#d8264f|raspberry,blackberries
Cherries|bowlballs|#b3142b|cherry
Grapes|bowlballs|#7a4aa8|grape,purple grapes
Green grapes|bowlballs|#a9cf5a|
Watermelon|melon|#ef4a5a,#3f9a3a|water melon,melon
Rockmelon|melon|#ffa65a,#d9c08a|cantaloupe,honeydew
Pineapple|pineapple||pine apple
Kiwi fruit|melon|#8cc63f,#8a6a3a|kiwi,kiwifruit
Coconut|coconut||coconuts
Dragon fruit|melon|#ffffff,#e0457b|dragonfruit,pitaya
Lychees|bowlballs|#ffe3e3|lychee,litchi
Pomegranate|fruit|#c8263c|
Papaya|melon|#ff8a3c,#d9b03a|pawpaw
Passionfruit|melon|#f0b52e,#5a2a4a|passion fruit
Lemon|fruit|#ffe03a|lemons,lime
Fruit salad|bowlballs|rainbow|fruit,fruits,mixed fruit
Carrots|carrots||carrot,carrot sticks
Broccoli|broccoli||brocoli,cauliflower
Peas|bowlballs|#6dbb3c|pea,green peas
Corn on the cob|cob||corn,sweetcorn,corn cob,maize
Cucumber|slices|#6dbb3c,#d9f0b0|cucumbers,zucchini
Tomato|fruit|#e23a2e|tomatoes,cherry tomatoes
Capsicum|fruit|#ff7a1f|pepper,bell pepper
Avocado|mango|#a9cf5a|avo,avocados
Mushrooms|bowlballs|#e8d9c4|mushroom
Pumpkin|pumpkin||squash
Sweet potato|chips|orange|sweet potato fries,sweet potatoes,kumara
Edamame|bowlballs|#8cc63f|green beans,snow peas
Spinach|salad|#2f8a3a|kale,cabbage
Celery|sticks|#a9d86a|`,
  sweet: `Chocolate cake|slice|#6b3a1f,#8a4b2a|cake,choc cake,mud cake,birthday cake,brownie cake
Vanilla cake|slice|#ffe7ad,#ffffff|sponge cake,sponge,victoria sponge
Rainbow cake|slice|rainbow,#ffffff|unicorn cake
Strawberry cake|slice|#ffb3c7,#ff7fa0|
Carrot cake|slice|#d9914a,#fff6e4|
Red velvet cake|slice|#b3142b,#fff6e4|red velvet
Cheesecake|slice|#fff0c4,#d8263c|cheese cake
Ice cream cake|slice|#ffb3c7,#7fd0ff|
Black forest cake|slice|#4a2614,#ffffff|
Cupcake|cupcake|#f0cf94,#ff8fc0|cupcakes,cup cake,fairy cake
Donut|donuts|#dca24a,#ff8fc0|donuts,doughnut,doughnuts,krispy kreme,jam donut
Cookie|cookies|#c98a3f|cookies,choc chip cookie,chocolate chip cookie,biscuit,biscuits,anzac biscuit,subway cookie
Chocolate cream cookie|cookies|#3a2418|oreo,oreos,tim tam,tim tams,chocolate biscuit
Gingerbread|ginger|#b9742f|gingerbread man,ginger bread,gingerbread person
Macarons|macaron|rainbow|macaron,macaroon,macaroons
Brownie|cubes|#5a301a|brownies,chocolate brownie,blondie
Lamington|cubes|#5a301a,#ffffff|lamingtons
Chocolate|bar|#6b3a1f|choccy,chocolate bar,cadbury,kitkat,kit kat,mars bar,snickers,choc,freddo,chocolates,twix
Easter egg|eggs|rainbow|easter eggs,chocolate egg,kinder surprise,kinder egg,creme egg
Ice cream|icecream|#ffb3c7,#fff3d6,#8a4b2a|icecream,ice creams,gelato,sundae,mcflurry,sorbet,magnum,paddle pop,frozen yoghurt,soft serve,kulfi
Icy pole|pop|#ff5c8a|iceblock,ice block,popsicle,zooper dooper,ice lolly,icypole
Jelly|jelly|#e8263c|jello,red jelly,jelly cup
Green jelly|jelly|#4ac64a|
Custard|dessertbowl|#ffd75a,#d8263c|custard and jelly
Rice pudding|dessertbowl|#fff3d6,#8a4b2a|kheer,payasam,pudding,chocolate pudding,mousse
Trifle|dessertbowl|#ff7f96,#ffd75a|
Apple pie|pie|#e0a24a|fruit pie,cherry pie,apple crumble,pumpkin pie,custard tart,egg tart,tart
Churros|sticks|#c98a3f|churro
Marshmallows|cubes|#ffffff,#ffc2d6|marshmallow,smores,s'mores
Fairy floss|floss|#ff9ac8|cotton candy,candy floss,fairyfloss
Lollipop|lollipop||lolly pop,chupa chup,chupa chups,candy cane
Toffee apple|fruit|#b3142b|candy apple
Gulab jamun|balls|#8a3a1a,#c96a1f|gulab jaman,gulabjamun
Ladoo|balls|#ffa52b|laddu,laddoo,ladoos
Jalebi|pretzel|#ff9a1f|jilebi
Barfi|cubes|#fff3d6,#8cc63f|burfi,kaju katli,fudge
Mochi|balls|#ffc2d6,#c9f0c0|daifuku
Baklava|samosa|#c98a2f|
Turkish delight|cubes|#ff8fb0|
Tiramisu|slab|#8a5a3a,#fff3d6,#5a301a|
Cannoli|rolls|#d9a24a|eclair,eclairs,profiterole
Banana split|icecream|#ffe08a,#ff9ac8,#8a4b2a|
Fruit tart|pie|#ffb3c7|
Honey joys|cupcake|#e0a24a,#f0b52e|chocolate crackle,chocolate crackles`,
  drink: `Milkshake|drink|#ffb3c7,shake|strawberry milkshake,shake,thickshake,thick shake
Chocolate milkshake|drink|#a8703f,shake|chocolate milk,milo,choc milk,iced chocolate
Banana smoothie|drink|#ffe08a,shake|smoothie
Mango lassi|drink|#ffc14a,shake|lassi
Berry smoothie|drink|#a8508f,shake|
Orange juice|drink|#ff9a2f|juice,oj,mango juice
Apple juice|drink|#f0c86a|
Watermelon juice|drink|#f0505a|
Lemonade|drink|#fff3a8,fizz|sprite,soft drink,soda,fizzy drink,pop,solo,7up
Cola|drink|#5a2a1a,fizz|coke,coca cola,pepsi,cocacola
Orange fizz|drink|#ff8a1f,fizz|fanta,sunkist
Creaming soda|drink|#ff5c8a,fizz|cream soda,raspberry lemonade,pink lemonade
Water|drink|#cdefff|ice water,sparkling water
Milk|drink|#ffffff|glass of milk,cold milk
Slushie|drink|#3fa9f5,shake|slushy,slurpee,frozen coke,blue slushie
Bubble tea|drink|#d9b08a,pearls|boba,boba tea,milk tea,pearl tea
Hot chocolate|mug|#7a4527|cocoa,hot choc,hot cocoa
Babyccino|mug|#fff6ec|babycino,baby chino,babychino,fluffy
Tea|mug|#c9803f|cup of tea,chai,masala chai,green tea,iced tea
Coconut water|drink|#f3f8ff|`,
};
const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/['’.]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
/* the way it sounds, so "spagety", "choklit" and "piza" all land */
const sound = (s) => s.replace(/tion/g, "shun").replace(/ph/g, "f").replace(/ght/g, "t").replace(/tch/g, "ch").replace(/sch/g, "sh").replace(/ch(?=o[ck]|r)/g, "k").replace(/ck/g, "k").replace(/qu/g, "kw").replace(/x/g, "ks").replace(/wh/g, "w").replace(/gh/g, "g").replace(/kn/g, "n").replace(/wr/g, "r").replace(/c(?=[eiy])/g, "s").replace(/c(?!h)/g, "k").replace(/z/g, "s").replace(/(ee|ea|ie|ey|y)/g, "i").replace(/(oo|ou|ew|ue)/g, "u").replace(/(ai|ay|ei)/g, "a").replace(/(ow|oa|oe)/g, "o").replace(/(.)\1+/g, "$1").replace(/e(?= |$)/g, "").replace(/ /g, "");
function apart(a, b, max) { const n = a.length, m = b.length; if (Math.abs(n - m) > max) return 99; let p2 = null, p = Array.from({length: m + 1}, (_, j) => j); for (let i = 1; i <= n; i++) { const c = [i]; let low = i; for (let j = 1; j <= m; j++) { const k = a[i - 1] === b[j - 1] ? 0 : /[aeiou]/.test(a[i - 1]) && /[aeiou]/.test(b[j - 1]) ? .6 : 1; let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + k); if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + .8); c.push(v); low = Math.min(low, v); } if (low > max) return 99; p2 = p; p = c; } return p[m]; }
export const FOODS = []; const KEYS = [];
for (const [grp] of GROUPS) for (const line of LIST[grp].split("\n")) { const [name, kind, cols, alt] = line.split("|"), f = {id: norm(name).replace(/ /g, "-"), name, kind, cols: cols ? cols.split(",") : [], grp}; FOODS.push(f); for (const a of [name, ...(alt || "").split(",")]) { const k = norm(a); if (k) KEYS.push({f, k, s: sound(k), own: a === name}); } }
export const foodById = (id) => FOODS.find((f) => f.id === id) || null;

/* words that change how a food looks */
const TINTS = {red: "#e8392f", pink: "#ff8fc0", blue: "#38a6f0", green: "#5cbf4a", purple: "#8a63ff", yellow: "#ffd23f", orange: "#ff8a1f", black: "#3a3340", white: "#fffaf0", gold: "#ffc531", golden: "#ffc531", brown: "#8a4b2a", rainbow: "rainbow", unicorn: "rainbow", chocolate: "#6b3a1f", choc: "#6b3a1f", strawberry: "#ff7f9f", vanilla: "#fff0c4", mint: "#a9e6c8", caramel: "#d9973f", blueberry: "#6a6fd0", banana: "#ffe08a", mango: "#ffb02b", lemon: "#ffec6a", raspberry: "#d8264f", bubblegum: "#8fd0ff", matcha: "#9cbf5a"};
const SIZES = {giant: 1.45, big: 1.25, huge: 1.45, ginormous: 1.6, massive: 1.5, enormous: 1.5, large: 1.25, tiny: .55, small: .75, little: .75, mini: .6, baby: .65};
const FILL = new Set("i want would like to eat can could we may have get me my some a an the please pls plz give of with and for lunch dinner tea snack yummy hot cold fresh nice warm really very lots cooked".split(" "));
/* kinds of words that never come to the table. Grown-up drinks and things that would hurt you are plain; rude words are kept as numbers so nobody has to read them. */
const GROWNUP = new Set("wine beer vodka whisky whiskey rum gin champagne prosecco cocktail cocktails margarita cider tequila brandy bourbon scotch sake soju lager ale stout sangria mojito liqueur alcohol booze shots cigarette cigarettes smoke smokes vape vapes vaping cigar tobacco drugs weed redbull monster energy".split(" "));
const GROWNUP2 = ["red bull", "energy drink", "v drink", "wine glass", "martini"];
const NOTFOOD = new Set("poison soap bleach glue battery batteries medicine medicines tablet tablets pill pills panadol nurofen shampoo detergent paint petrol rubbish dirt mud sand rock rocks stone stones poo poop wee pee snot booger boogers toilet dog dogs puppy cat cats kitten horse unicorns person people brother sister mum dad mummy daddy baby teacher friend human kid kids car toy toys lego plastic paper pencil crayon crayons slime playdough money coin coins knife gun phone ipad computer house shoe shoes sock socks spider spiders worm worms bug bugs fly flies mouse rat".split(" "));
const RUDE = new Set([193502739, 2090623203, 2090623206, 193502399, 2090248690, 258730149, 193487689, 2090269966, 193492043, 3348846476, 2090723197, 464898602, 254275567, 2090162527, 2090185024, 2090155621, 271309161, 193486540, 1127076532, 2090087536, 1538513496, 1714523622, 2090859478, 613308109, 2090727949, 279139018, 270728388, 573919259, 2090120071, 254485722, 2090760585, 275622723, 193505685, 2090720430, 2090623300, 2090679853, 270321025, 268492587, 193491379, 4242718141, 422579975, 2090775205, 1362439070, 2090616804, 193488778, 2090401420, 2090083260, 843644332, 2090158827, 2090176645, 2090324714, 4099517550, 279171510, 622724811, 193487689, 2090126788, 2090248690, 461897986, 256638737, 261604917, 2090557489, 268209384, 2090436881, 245808724, 2964888587, 2661242196, 521461420, 2090607818, 255413938, 2090299765, 515598977, 2090202706, 2090731892]);
const hash = (s) => { let h = 5381; for (const c of s) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h; };
const isRude = (k) => { k = k.replace(/\b(butter[a-z]*|spic(y|ier|iest))\b/g, "").replace(/ +/g, " ").trim(); const w = k.split(" "), all = k.replace(/ /g, ""), un = (x) => x.replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s").replace(/\$/g, "s"); for (const x of [...w, all]) for (const y of [x, un(x), un(x).replace(/(.)\1+/g, "$1"), x.replace(/(s|es|er|ing|ed|y|head|face)$/, "")]) if (y.length > 2 && RUDE.has(hash(y))) return true; return false; };

/* made: foods the child has invented, [{name, ...}] */
export function findFood(text, made = []) {
  const raw = norm(text).slice(0, 60); if (!raw) return {empty: 1}; if (isRude(raw)) return {no: "rude"};
  const words = raw.split(" "), mine = made.find((m) => norm(m.name) === raw); if (mine) return {ok: 1, mine};
  const exact = KEYS.find((q) => q.k === raw); if (exact) return {ok: 1, food: exact.f, look: {}, sure: 1};
  if (words.some((w) => GROWNUP.has(w)) || GROWNUP2.some((g) => (" " + raw + " ").includes(" " + g + " "))) return {no: "grownup"};
  if (/\b(coffee|latte|cappuccino|capuccino|flat white|espresso|mocha|cofee|coffe|cappucino|long black|macchiato|starbucks)\b/.test(raw)) return {coffee: 1};
  const look = {}, core = words.filter((w) => !FILL.has(w)), rest = core.filter((w, i) => { if (SIZES[w]) { look.size = SIZES[w]; return false; } if (TINTS[w] && core.length > 1) { look.tint = TINTS[w]; look.word = w; return false; } return true; });
  let best = null; const tries = []; const span = (a, bonus) => { for (let i = 0; i < a.length; i++) for (let j = a.length; j > i; j--) tries.push([a.slice(i, j).join(" "), (a.length - (j - i)) * .9 - bonus, a.length === j - i]); }; if (core.length) span(core, .01); if (rest.length && rest.length !== core.length) span(rest, 0);
  for (const [t, miss, whole] of tries) { const s = sound(t), L = t.length; if (L < 2) continue; for (const q of KEYS) { let d; if (q.k === t) d = 0; else if (L < 3) continue; else if (q.s === s && s.length > 2) d = .3; else { const max = L <= 3 ? .7 : L <= 5 ? 1.4 : L <= 8 ? 2 : 3; d = Math.min(apart(t, q.k, max), apart(s, q.s, Math.max(.6, max - .4)) + .35); if (d > max) continue; if (!whole) d *= 1.6; } const v = d + miss + (q.own ? 0 : .02); if (!best || v < best.v) best = {v, d, q, used: t, L}; } }
  if (core.some((w) => NOTFOOD.has(w)) && !(best && best.d === 0 && best.used.split(" ").length > 1)) return {no: "notfood"};
  if (best && best.v <= Math.max(.9, Math.min(2.6, best.L * .34))) { const f = best.q.f; if (look.word && best.used.split(" ").includes(look.word)) { delete look.tint; delete look.word; } return {ok: 1, food: f, look, sure: best.d < .4}; }
  const name = core.join(" ").slice(0, 18).trim() || raw.slice(0, 18); return {unknown: 1, name: name.charAt(0).toUpperCase() + name.slice(1), look};
}
/* what to offer while the child is still typing */
export function suggest(text, made = [], n = 6) {
  const t = norm(text), out = []; if (!t || isRude(t)) return out; const add = (x) => { if (out.length < n && !out.some((o) => (o.mine || o.food) === (x.mine || x.food))) out.push(x); };
  for (const m of made) if (norm(m.name).startsWith(t)) add({mine: m}); if (t.length < 2) { for (const q of KEYS) if (q.own && q.k.startsWith(t)) add({food: q.f, look: {}}); return out; }
  for (const q of KEYS) if (q.k.startsWith(t)) add({food: q.f, look: {}}); const r = findFood(text, made); if (r.ok) { if (r.mine) add({mine: r.mine}); else { const e = out.find((o) => o.food === r.food); if (e) e.look = r.look || {}; else out.unshift({food: r.food, look: r.look || {}}); out.length = Math.min(out.length, n); } } for (const q of KEYS) if (t.length > 2 && q.k.includes(" " + t)) add({food: q.f, look: {}}); if (t.length > 2) { const s = sound(t); for (const q of KEYS) if (s.length > 2 && q.s.startsWith(s)) add({food: q.f, look: {}}); } return out;
}

/* ---------- drawing them. Every model is joined into a few pieces and sits on y = 0. */
const TAU = Math.PI * 2, plate = (g, c = "#ffffff") => { put(g, turned([[0, 0], [.75, 0], [1.12, .09], [1.18, .12], [1.1, .13], [.74, .05], [0, .05]], 44), mat(c, {r: .3})); put(g, ring(1.04, .018, 44), "#ff8f7a", 0, .112, 0).rotation.x = Math.PI / 2; };
const bowl = (g, c = "#ffffff") => put(g, turned([[0, 0], [.42, 0], [.48, .05], [.88, .42], [1.0, .66], [.94, .68], [.8, .44], [.4, .12], [0, .1]], 44), mat(c, {r: .3, two: 1}));
const cols = (c, d) => c && c.length ? c : d, C = (list, i) => { const c = list[i % list.length]; return c === "rainbow" ? RAINBOW[i % 7] : c; };
const garnish = (P, y, r = .5) => { for (let i = 0; i < 4; i++) { const a = i * 1.7 + .4; P(ball(1, 8), "#3f9a3a", Math.cos(a) * r * .5, y, Math.sin(a) * r * .5, [.09, .018, .05]).rotation.y = a; } };
const strand = (P, c, r, y, n, R) => { const m = mat(c, {r: .45}); for (let i = 0; i < n; i++) { const o = P(new T.TorusGeometry(r * (.35 + R() * .55), .05, 6, 26, 3 + R() * 3.2), m, (R() - .5) * r * .5, y + R() * .22, (R() - .5) * r * .5); o.rotation.set(Math.PI / 2 + (R() - .5) * .6, (R() - .5) * .5, R() * 6); } };
const cone = (P, c, n, r, y, s, R) => { for (let i = 0; i < n; i++) { const a = i * 2.4, k = Math.sqrt(i / n), h = (1 - k) * .55; P(s(i), C(c, i), Math.cos(a) * k * r, y + h, Math.sin(a) * k * r); } };
const K = {
  burger(g, P, c) { let y = .06; for (const id of ["bottom", c[0] === "veg" ? "veg" : c[0] === "crispy" ? "crispy" : "patty", "cheese", "lettuce", "tomato", "top"]) { const l = layer(id); l.scale.setScalar(.72); l.position.y = y; y += l.h * .72; g.add(l); } },
  pizza(g, P) { P(turned([[0, 0], [.95, 0], [1.06, .06], [1.04, .17], [.9, .16], [.84, .09], [0, .09]], 40), "#dca04a", 0, .06, 0); P(rod(.86, .86, .03, 40), "#ffd05a", 0, .155, 0); ["pep", "olive", "caps", "pep", "basil", "pep", "tom", "mush", "pep"].forEach((id, i) => { const o = topping(id), a = i * 2.4, r = i ? .28 + (i % 3) * .2 : 0; o.position.set(Math.cos(a) * r, .17, Math.sin(a) * r); o.scale.setScalar(.8); g.add(o); }); },
  drum(g, P, c, look, id = "gold") { [[0, -.4, -.1, .3], [0, .42, .1, 2.6], [2, 0, .5, 1.2]].forEach(([k, x, z, r]) => { const q = chicken(k); coatCrumbs(q, id); fryColour(q, 1); q.scale.setScalar(.78); q.position.set(x, .06, z); q.rotation.y = r; g.add(q); g.live = 1; }); },
  drumred(g, P) { K.drum(g, P, 0, 0, "spicy"); },
  nuggets(g, P, c) { const R = seeded(9); for (let i = 0; i < 9; i++) { const a = i * 2.4, k = i < 6 ? .55 : .2, o = P(lumpy(ball(.24, 14), .05, 9, i), C(cols(c, ["#dc9434"]), i), Math.cos(a) * k, i < 6 ? .22 : .5, Math.sin(a) * k, [1.15, .75, .9]); o.rotation.y = R() * 6; } P(turned([[0, 0], [.2, 0], [.27, .17], [.23, .17], [.17, .04], [0, .04]], 22), "#ffffff", .75, .1, .45); P(rod(.22, .2, .03, 22), "#d8261c", .75, .22, .45); },
  fishchips(g, P) { const f = P(lumpy(ball(1, 28), .06, 6, 2), "#c9802a", -.05, .42, .38, [.85, .24, .34]); f.rotation.y = .2; K.chips(g, P, [], {}, -.3); const l = P(rod(.2, .2, .08, 20), "#ffe03a", .72, .16, -.35); l.rotation.x = .3; },
  sticks(g, P, c) { for (let i = 0; i < 7; i++) { const o = P(pill(.13, .85, 10), mat(C(cols(c, ["#dc9434"]), i), {r: .7}), (i < 4 ? i - 1.5 : i - 5) * .3, i < 4 ? .2 : .44, 0); o.rotation.set(Math.PI / 2, 0, (i % 3 - 1) * .12); } },
  hotdog(g, P) { for (const s of [-1, 1]) P(pill(.26, .95, 18), mat("#e0a050", {r: .5}), 0, .3, s * .2, [1, 1, .9]).rotation.z = Math.PI / 2; P(pill(.17, 1.25, 18), mat("#b8482a", {r: .3}), 0, .47, 0).rotation.z = Math.PI / 2; const pts = []; for (let i = 0; i <= 14; i++) pts.push(new T.Vector3(-.62 + i * .09, .66, i % 2 ? .07 : -.07)); P(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 50, .035, 6), mat("#f2b90c", {r: .2})); },
  sausages(g, P, c) { for (let i = 0; i < 4; i++) { const o = P(pill(.17, .75, 16), mat(C(cols(c, ["#a8552f"]), i), {r: .35}), (i - 1.5) * .36, .22, 0); o.rotation.set(Math.PI / 2, 0, (i - 1.5) * .06); } P(ball(1, 16), mat("#d8261c", {r: .2}), .7, .12, .62, [.2, .07, .16]); },
  mash(g, P, c) { P(lumpy(ball(1, 26), .06, 4, 3), "#f6e6bd", -.25, .2, -.1, [.6, .42, .55]); P(ball(1, 18), mat("#8a4b2a", {r: .2}), -.25, .58, -.1, [.3, .08, .28]); if (c.length) for (let i = 0; i < 2; i++) { const o = P(pill(.15, .6, 14), mat(c[0], {r: .35}), .5, .22, -.25 + i * .4); o.rotation.set(0, .4, Math.PI / 2); } const R = seeded(4); for (let i = 0; i < 16; i++) P(ball(.06, 8), "#6dbb3c", -.2 + R() * .8, .12, .55 + R() * .25); },
  noodle(g, P, c) { bowl(g, "#ff8f7a"); const k = cols(c, ["#f3d27a", "#d5301f"]); P(rod(.86, .8, .05, 36), mat(k[1], {r: .25}), 0, .46, 0); strand(P, k[0], .8, .52, 26, seeded(7)); for (let i = 0; i < 4; i++) { const a = i * 1.6; P(ball(.14, 12), C(k.slice(1), i + 1), Math.cos(a) * .32, .78, Math.sin(a) * .32); } garnish(P, .84); },
  pasta(g, P, c) { bowl(g, "#7fd0ff"); const R = seeded(3), m = mat(C(cols(c, ["#ffc23a"]), 0), {r: .35}); for (let i = 0; i < 46; i++) { const a = i * 2.4, k = Math.sqrt(i / 46), o = P(new T.TorusGeometry(.12, .045, 7, 12, 4), m, Math.cos(a) * k * .74, .5 + (1 - k) * .3, Math.sin(a) * k * .74); o.rotation.set(R() * 6, R() * 6, R() * 6); } },
  slab(g, P, c) { const k = cols(c, ["#d5301f", "#f3d27a"]); for (let i = 0; i < 6; i++) P(soft(1.25, .13, .95, .05), C(k, i), 0, .14 + i * .115, 0); P(ball(1, 12), mat(k[k.length - 1], {r: .3}), .2, .8, .1, [.3, .05, .22]); garnish(P, .86); },
  dumpling(g, P, c) { const k = cols(c, ["#fff3e2", "#8a4b2a"]); for (let i = 0; i < 6; i++) { const a = i / 5 * TAU, r = i < 5 ? .6 : 0, x = Math.cos(a) * r, z = Math.sin(a) * r, m = mat(k[0], {r: .45}); P(ball(1, 18), m, x, .22, z, [.27, .2, .25]); for (let j = 0; j < 6; j++) { const b = j / 6 * TAU; P(ball(1, 8), m, x + Math.cos(b) * .07, .4, z + Math.sin(b) * .07, [.045, .09, .045]).rotation.z = Math.cos(b) * .5; } } P(turned([[0, 0], [.16, 0], [.24, .14], [.2, .14], [.14, .04], [0, .04]], 20), "#ffffff", .92, .12, .3); P(rod(.19, .17, .03, 20), mat(k[1], {r: .1}), .92, .22, .3); },
  balls(g, P, c) { const k = cols(c, ["#dca24a"]); if (k[1]) P(rod(.85, .8, .05, 36), mat(k[1], {r: .15}), 0, .09, 0); for (let i = 0; i < 7; i++) { const a = i * TAU / 6, r = i < 6 ? .56 : 0; P(ball(.29, 20), mat(C([k[0]], i), {r: .4}), Math.cos(a) * r, i < 6 ? .3 : .42, Math.sin(a) * r, [1, .82, 1]); } },
  roast(g, P) { P(lumpy(ball(1, 28), .05, 4, 2), mat("#c9802f", {r: .4}), -.2, .4, -.15, [.58, .4, .5]); for (const s of [-1, 1]) { P(ball(1, 16), mat("#c9802f", {r: .4}), -.2 + s * .48, .34, .12, [.2, .18, .32]); P(rod(.05, .05, .24, 8), "#fff6e6", -.2 + s * .5, .34, .48).rotation.x = Math.PI / 2; } for (let i = 0; i < 4; i++) P(lumpy(ball(.17, 12), .03, 9, i), "#e8b04a", .62 + (i % 2) * .2, .2, -.45 + i * .26); for (let i = 0; i < 3; i++) P(new T.ConeGeometry(.09, .5, 12), "#ff8a1f", -.5 + i * .28, .16, .74).rotation.z = 1.4; for (let i = 0; i < 10; i++) P(ball(.06, 8), "#6dbb3c", .35 + (i % 4) * .11, .13, .62 + (i >> 2) * .1); },
  steak(g, P, c) { const s = new T.Shape(); s.moveTo(-.7, 0); s.bezierCurveTo(-.7, .55, .1, .65, .5, .4); s.bezierCurveTo(.9, .1, .6, -.45, .15, -.4); s.bezierCurveTo(-.2, -.35, -.7, -.5, -.7, 0); const o = P(flat(s, .14, .06), mat(C(cols(c, ["#7a4030"]), 0), {r: .5}), 0, .19, 0); o.rotation.x = -Math.PI / 2; for (let i = -2; i < 3; i++) P(soft(.5, .03, .05, .01), "#4a2418", i * .2, .315, .05).rotation.y = .7; K.broccoli(g, P, [], {}, .5, .72, .55); },
  pie(g, P, c) { const k = C(cols(c, ["#d9973f"]), 0); P(turned([[0, 0], [.62, 0], [.8, .4], [.86, .42], [.84, .5], [.76, .5], [0, .5]], 40), k, 0, .06, 0); P(turned([[0, .16], [.35, .14], [.66, .06], [.8, 0]].reverse(), 40), mat(tint(k, "#fff0c0", .25), {r: .5}), 0, .54, 0); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; P(ball(.075, 8), k, Math.cos(a) * .8, .56, Math.sin(a) * .8); } for (let i = 0; i < 3; i++) P(soft(.07, .02, .3, .01), "#8a4b1f", (i - 1) * .2, .71, 0); },
  roll(g, P, c) { const k = cols(c, ["#f0d29a", "#8a4b2a"]); for (const s of [-1, 1]) { const o = P(rod(.3, .3, .9, 26), mat(k[0], {r: .6}), s * .26, .36, s * .28); o.rotation.set(0, s * .25, Math.PI / 2 - .05); const e = P(rod(.23, .23, .92, 20), k[1] || "#8a4b2a", s * .26, .36, s * .28); e.rotation.copy(o.rotation); for (let i = 0; i < 5; i++) P(ball(.06, 8), ["#6dbb3c", "#ffd12b", "#e23a2e"][i % 3], s * .26 + .47, .36 + Math.cos(i * 1.3) * .13, s * .28 + Math.sin(i * 1.3) * .13 - s * .1); } },
  rolls(g, P, c) { for (let i = 0; i < 5; i++) { const o = P(pill(.16, .75, 14), mat(C(cols(c, ["#dc9434"]), i), {r: .5}), (i < 3 ? i - 1 : i - 3.5) * .42, i < 3 ? .22 : .5, 0); o.rotation.set(Math.PI / 2, 0, (i % 2 - .5) * .12); } garnish(P, .7); },
  flat(g, P, c) { const k = C(cols(c, ["#e2bd84"]), 0), R = seeded(8); for (let j = 0; j < 3; j++) { P(disc((a) => .92 + .04 * Math.sin(a * 5 + j * 2) - j * .03, (a, r) => .09 + j * .075 + .02 * Math.sin(a * 3 + j) * r, 44, 4), mat(tint(k, "#fff3d6", j * .1), {r: .75, two: 1}), (j - 1) * .07, 0, (j - 1) * -.05); } for (let i = 0; i < 16; i++) { const a = i * 2.4, r = Math.sqrt(i / 16) * .75; P(ball(1, 8), tint(k, "#6a3a14", .5), Math.cos(a) * r + .07, .25, Math.sin(a) * r - .05, [.05 + R() * .07, .012, .05 + R() * .05]); } },
  soup(g, P, c) { bowl(g, "#ffd23f"); const k = cols(c, ["#e23a2e", "#ffffff"]), R = seeded(5); P(rod(.86, .8, .06, 36), mat(k[0], {r: .2}), 0, .48, 0); for (let i = 1; i < Math.max(2, k.length); i++) for (let j = 0; j < 6; j++) { const a = R() * TAU, r = .15 + R() * .5; P(lumpy(ball(.1 + R() * .05, 10), .02, 9, j), k[i] || "#ffffff", Math.cos(a) * r, .53, Math.sin(a) * r, [1, .7, 1]); } garnish(P, .55, .6); },
  rice(g, P, c) { bowl(g, "#7fe0d6"); const k = cols(c, ["#ffffff"]), geo = ball(1, 6), R = seeded(6); P(ball(1, 26), k[0], 0, .42, 0, [.86, .42, .86]); for (let i = 0; i < 110; i++) { const a = i * 2.4, q = Math.sqrt(i / 110) * .84, y = .42 + .42 * Math.sqrt(Math.max(0, 1 - (q / .86) ** 2)), o = P(geo, i % 5 || k.length < 2 ? k[0] : C(k.slice(1), Math.floor(i / 5)), Math.cos(a) * q, y, Math.sin(a) * q, i % 5 || k.length < 2 ? [.045, .035, .085] : [.075, .06, .075]); o.rotation.set(R(), R() * 6, R()); } },
  dosa(g, P, c) { const o = P(new T.CylinderGeometry(.24, .3, 2.1, 30, 1, true, 0, 5.6), mat(C(cols(c, ["#e0a24a"]), 0), {r: .55, two: 1}), 0, .4, -.15); o.rotation.z = Math.PI / 2; for (let i = 0; i < 12; i++) P(ball(1, 8), "#c07a28", -.9 + i * .16, .4 + Math.cos(i) * .27, -.15 + Math.abs(Math.sin(i)) * .27, [.06, .02, .05]); [["#ffffff", -.45], ["#e0702b", .1], ["#6a9a3a", .62]].forEach(([q, x]) => { P(turned([[0, 0], [.17, 0], [.24, .15], [.2, .15], [.15, .04], [0, .04]], 20), "#dbe3ee", x, .1, .6); P(rod(.19, .17, .03, 20), mat(q, {r: .3}), x, .21, .6); }); },
  donuts(g, P, c) { const k = cols(c, ["#dca24a"]); [[-.42, .16, .1], [.42, .16, .12], [0, .46, -.05]].forEach(([x, y, z], i) => { P(ring(.3, .15, 30), mat(k[0], {r: .5}), x, y + .1, z).rotation.x = Math.PI / 2; if (k[1]) { P(ring(.3, .153, 30), mat(["#ff8fc0", "#7a4527", "#8fd8ff"][i], {r: .25}), x, y + .135, z, [1, 1, .85]).rotation.x = Math.PI / 2; for (let j = 0; j < 14; j++) { const a = j / 14 * TAU; const o = P(pill(.014, .05, 5), RAINBOW[j % 7], x + Math.cos(a) * (.26 + (j % 3) * .04), y + .265, z + Math.sin(a) * (.26 + (j % 3) * .04)); o.rotation.set(Math.PI / 2, 0, j); } } }); },
  samosa(g, P, c) { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5, o = P(new T.CylinderGeometry(.04, .42, .62, 3), mat(C(cols(c, ["#dc9434"]), i), {r: .6}), Math.cos(a) * .42, .36, Math.sin(a) * .42); o.rotation.y = a; } P(turned([[0, 0], [.16, 0], [.22, .14], [.18, .14], [.14, .04], [0, .04]], 20), "#ffffff", 0, .1, .85); P(rod(.17, .16, .03, 18), "#5f9a3a", 0, .2, .85); },
  cubes(g, P, c) { const k = cols(c, ["#fff3d6"]); for (let i = 0; i < 9; i++) { const o = P(soft(.36, .3, .36, .06), mat(C(k, i), {r: .5}), (i % 3 - 1) * .44 + (i > 5 ? .1 : 0), .22 + (i > 5 ? .31 : 0), (i > 5 ? 0 : (Math.floor(i / 3) - .5) * .46)); o.rotation.y = (i * 37 % 10) * .06; } },
  sushi(g, P) { P(soft(2.0, .12, 1.0, .04), "#8a4b2a", 0, .1, 0); for (let i = 0; i < 4; i++) { const x = -.66 + i * .44; P(rod(.19, .19, .28, 24), "#22352a", x, .3, .24); P(rod(.165, .165, .29, 24), "#ffffff", x, .3, .24); P(rod(.07, .07, .3, 14), ["#ff8a5c", "#8cc63f", "#ffd23f", "#ff8a5c"][i], x, .3, .24); P(pill(.12, .2, 12), "#ffffff", x, .28, -.24, [1, 1, .9]).rotation.x = Math.PI / 2; P(ball(1, 16), mat(["#ff7a4a", "#ffb09a", "#ff7a4a", "#ffd23f"][i], {r: .3}), x, .41, -.24, [.15, .06, .28]); } },
  onigiri(g, P) { for (const s of [-1, 1]) { const q = new T.Shape(); q.moveTo(-.38, -.3); q.lineTo(.38, -.3); q.lineTo(0, .36); q.lineTo(-.38, -.3); const o = P(flat(q, .2, .13), "#ffffff", s * .5, .52, 0); o.rotation.y = s * -.3; P(soft(.34, .34, .5, .03), "#22352a", s * .5, .26, 0).rotation.y = s * -.3; } },
  skewer(g, P, c) { const k = cols(c, ["#a8552f", "#2bb673", "#e8392f"]); for (let i = 0; i < 3; i++) { const z = (i - 1) * .42; P(rod(.022, .022, 2.2, 6), "#d9b070", .1, .24, z).rotation.z = Math.PI / 2; for (let j = 0; j < 6; j++) P(lumpy(soft(.24, .24, .24, .06), .02, 12, j), mat(C(k, j), {r: .5}), -.62 + j * .27, .24, z).rotation.x = j; } },
  salad(g, P, c) { bowl(g, "#ffffff"); const k = cols(c, ["#6dbb3c", "#a5dc6a"]); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = Math.sqrt(i / 12) * .6, o = P(disc((q) => .34 + .05 * Math.sin(q * 5), (q, t) => t ** 3 * (.08 * Math.sin(q * 9) + .08), 30, 4), mat(i % 2 ? k[0] : tint(k[0], "#e8ffc0", .35), {r: .6, two: 1}), Math.cos(a) * r, .56 + (1 - r) * .22, Math.sin(a) * r); o.rotation.set(Math.sin(a) * .7, a, -Math.cos(a) * .7); } if (!c.length) for (let i = 0; i < 7; i++) { const a = i * 2.2; P(ball(.1, 12), i % 2 ? "#e23a2e" : "#ffd12b", Math.cos(a) * .45, .84 - (i % 3) * .05, Math.sin(a) * .45); } },
  sub(g, P, c) { P(pill(.27, 1.2, 18), mat(C(cols(c, ["#e2a85a"]), 0), {r: .5}), 0, .24, 0, [1, 1, .95]).rotation.z = Math.PI / 2; for (let i = 0; i < 7; i++) { P(ball(1, 12), "#7cc142", -.6 + i * .2, .43, .14, [.16, .05, .2]); P(ball(1, 12), i % 2 ? "#e23a2e" : "#ffd05a", -.6 + i * .2, .48, .08, [.12, .05, .18]); } P(pill(.25, 1.2, 18), mat(tint(C(cols(c, ["#e2a85a"]), 0), "#c07a28", .25), {r: .45}), 0, .6, -.05, [1, 1, .9]).rotation.z = Math.PI / 2; },
  bowlfun(g, P) { bowl(g, "#3a3340"); P(ball(1, 24), "#ffffff", 0, .42, 0, [.84, .2, .84]); ["#ff8a1f", "#3f9a3a", "#7a4527", "#c9a3ff", "#fff3d6", "#e8502f"].forEach((c, i) => { const a = i / 6 * TAU; for (let j = 0; j < 7; j++) P(pill(.035, .2, 6), c, Math.cos(a) * .52 + (j % 3 - 1) * .07, .62 + (j % 2) * .04, Math.sin(a) * .52 + (j - 3) * .03).rotation.set(1.4, j, a); }); P(disc((a) => .3 + .03 * Math.sin(a * 3), (a, r) => .72 - r ** 4 * .05, 26, 4), mat("#ffffff", {r: .4, two: 1})); P(ball(1, 14), mat("#ffb400", {r: .2}), 0, .72, 0, [.13, .07, .13]); },
  taco(g, P) { const h = new T.Shape(); h.moveTo(-.62, 0); h.absarc(0, 0, .62, Math.PI, 0, true); h.lineTo(-.62, 0); for (let i = 0; i < 3; i++) { const z = (i - 1) * .52; for (const s of [-1, 1]) P(flat(h, .04, .02), mat("#f0b84a", {r: .6}), 0, .12, z + s * .1).rotation.x = s * .16; for (let j = 0; j < 11; j++) { const a = .25 + j * .264; P(ball(.1, 8), ["#7a4527", "#7cc142", "#e23a2e", "#ffd05a", "#7cc142"][j % 5], -Math.cos(a) * .5, .2 + Math.sin(a) * .5, z); } } },
  nachos(g, P, c) { const R = seeded(12), plain = c[0] === "plain"; for (let i = 0; i < 26; i++) { const a = i * 2.4, k = Math.sqrt(i / 26), o = P(new T.CylinderGeometry(.24, .24, .03, 3), mat("#f0b02e", {r: .7}), Math.cos(a) * k * .72, .15 + (1 - k) * .4, Math.sin(a) * k * .72); o.rotation.set(R() - .5, R() * 6, R() - .5); } if (!plain) { P(ball(1, 16), mat("#ffc23a", {r: .3}), 0, .62, 0, [.42, .1, .38]); P(ball(1, 16), "#8fbf4a", .3, .62, .25, [.2, .12, .2]); P(ball(1, 16), "#ffffff", -.28, .64, .2, [.17, .1, .17]); for (let i = 0; i < 6; i++) P(ball(.07, 8), "#e23a2e", Math.cos(i) * .4, .6, Math.sin(i) * .35); } },
  dip(g, P, c) { P(turned([[0, 0], [.4, 0], [.56, .34], [.5, .34], [.36, .08], [0, .08]], 34), "#17b3a6", 0, .06, 0); P(rod(.5, .46, .05, 32), mat(C(cols(c, ["#ecd3a0"]), 0), {r: .4}), 0, .36, 0); ["#ff8a1f", "#8cc63f", "#ff8a1f", "#e23a2e", "#8cc63f", "#ffd23f", "#ff8a1f", "#8cc63f"].forEach((k, i) => { const a = i / 8 * TAU; const o = P(pill(.055, .42, 8), k, Math.cos(a) * .82, .16, Math.sin(a) * .82); o.rotation.set(Math.PI / 2, 0, -a); }); },
  pretzel(g, P, c) { const pts = [[-.5, -.5], [0, -.05], [.62, .3], [.42, .72], [0, .42], [-.42, .72], [-.62, .3], [0, -.05], [.5, -.5]].map(([x, z], i) => new T.Vector3(x, .2 + (i === 1 ? .1 : i === 7 ? .22 : 0), z)); P(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 90, .12, 10), mat(C(cols(c, ["#a8602b"]), 0), {r: .35})); for (let i = 0; i < 16; i++) P(ball(.025, 6), "#ffffff", Math.cos(i * 2.4) * .5, .33, .15 + Math.sin(i * 2.4) * .45); },
  chips(g, P, c, look, z0 = 0) { const R = seeded(6), col = c[0] === "orange" ? "#f08a2f" : "#f3c04a", m = mat(col, {r: .6}); for (let i = 0; i < 26; i++) { const q = chip("straight", m); q.position.set((R() - .5) * 1.1, .14 + (i / 26) * .4, z0 + (R() - .5) * .7); q.rotation.set(Math.PI / 2 + (R() - .5) * .5, 0, R() * 3.14); g.add(q); } if (c[0] === "cheese") { P(ball(1, 18), mat("#ffc23a", {r: .25}), 0, .56, 0, [.5, .09, .4]); P(ball(1, 14), mat("#8a4b2a", {r: .2}), .1, .6, .05, [.3, .07, .22]); } },
  popcorn(g, P) { P(turned([[0, 0], [.5, 0], [.72, .85], [.68, .85], [.46, .06], [0, .06]], 34), "#17b3a6", 0, .06, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, o = P(soft(.16, .8, .03, .02), "#ffffff", Math.cos(a) * .625, .48, Math.sin(a) * .625); o.rotation.set(0, Math.PI / 2 - a, 0); } const R = seeded(2); for (let i = 0; i < 34; i++) { const a = i * 2.4, k = Math.sqrt(i / 34); P(lumpy(ball(.13, 9), .05, 22, i), R() > .3 ? "#fffbe8" : "#ffe9a8", Math.cos(a) * k * .58, .94 + (1 - k) * .3, Math.sin(a) * k * .58); } },
  bowlballs(g, P, c) { bowl(g, "#ffffff"); const k = cols(c, ["rainbow"]); P(rod(.78, .6, .2, 30), C(k, 3), 0, .42, 0); for (let i = 0; i < 40; i++) { const a = i * 2.4, q = Math.sqrt(i / 40); P(ball(.14, 12), mat(C(k, i), {r: .25}), Math.cos(a) * q * .74, .56 + (1 - q) * .24, Math.sin(a) * q * .74); } },
  cheese(g, P) { const s = new T.Shape(); s.moveTo(-.8, 0); s.lineTo(.6, -.5); s.lineTo(.6, .5); s.lineTo(-.8, 0); const o = P(flat(s, .5, .05), "#ffc23a", 0, .36, 0); o.rotation.x = -Math.PI / 2; for (const [x, z, r] of [[.3, .1, .13], [-.15, -.05, .09], [.05, .12, .07]]) P(ball(1, 14), "#eda51f", x, .65, z, [r, r * .4, r]); for (let i = 0; i < 3; i++) P(soft(.24, .24, .24, .04), "#ffd05a", -.4 + i * .36, .18, .72).rotation.y = i; },
  crackers(g, P) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.cos(a) * .62, z = Math.sin(a) * .62; P(soft(.44, .06, .44, .03), "#e8b860", x, .13, z).rotation.y = a; P(soft(.32, .07, .32, .03), "#ffc23a", x, .2, z).rotation.y = a + .5; } P(ball(.16, 14), "#e23a2e", 0, .22, 0); },
  sandwich(g, P) { const s = () => { const q = new T.Shape(); q.moveTo(-.55, -.4); q.lineTo(.55, -.4); q.lineTo(-.55, .7); q.lineTo(-.55, -.4); return q; }; for (const e of [0, 1]) { const G = new T.Group(); G.position.set(e ? .3 : -.12, 0, e ? .2 : -.2); G.rotation.y = e ? Math.PI : 0; g.add(G); [["#f8e6c0", .14, 1], ["#7cc142", .24, 1.06], ["#ff9aa8", .3, 1.0], ["#ffc23a", .36, 1.05], ["#e23a2e", .42, .95], ["#f8e6c0", .54, 1]].forEach(([c, y, k]) => { const o = put(G, flat(s(), c === "#f8e6c0" ? .12 : .03, .025), c, 0, y, 0, [k, k, 1]); o.rotation.x = -Math.PI / 2; }); } },
  toastie(g, P) { for (const s of [-1, 1]) { const q = new T.Group(); q.position.set(s * .32, 0, 0); q.rotation.set(0, s * .2, s * -.16); g.add(q); put(q, soft(.62, .13, 1.0, .05), "#c98436", 0, .2, 0); put(q, soft(.6, .1, .98, .05), mat("#ffc23a", {r: .3}), 0, .3, 0); put(q, soft(.62, .13, 1.0, .05), "#c98436", 0, .4, 0); for (let i = 0; i < 3; i++) put(q, soft(.6, .02, .05, .01), "#7a4a1a", 0, .475, (i - 1) * .28); } },
  egg(g, P) { for (const s of [-1, 1]) { P(turned([[0, 0], [.14, 0], [.2, .04], [.12, .1], [.12, .2], [.26, .32], [.3, .42], [.26, .42], [0, .3]], 28), ["#ff8f7a", "#7fd0ff"][(s + 1) / 2], s * .45, .06, 0); P(ball(1, 24), mat("#fff3e2", {r: .4}), s * .45, .62, 0, [.25, .32, .25]); } },
  dessertbowl(g, P, c) { P(turned([[0, 0], [.4, 0], [.4, .04], [.1, .1], [.1, .3], [.6, .55], [.78, .95], [.73, .95], [.54, .6], [0, .4]], 36), mat("#dff4ff", {r: .1, a: .5}), 0, .06, 0); const k = cols(c, ["#ffd75a"]); P(turned([[0, .42], [.52, .6], [.7, .9], [0, .92]], 34), mat(k[0] === "rainbow" ? "#ff9ac8" : k[0], {r: .35}), 0, .06, 0); P(ball(1, 20), mat(tint(k[0] === "rainbow" ? "#ff9ac8" : k[0], "#ffffff", .3), {r: .4}), 0, .98, 0, [.5, .16, .5]); for (let i = 0; i < 5; i++) P(ball(.11, 12), k[1] || "#d8263c", Math.cos(i * 1.25) * .3, 1.12, Math.sin(i * 1.25) * .3); },
  bar(g, P, c) { const k = C(cols(c, ["#6b3a1f"]), 0); for (let i = 0; i < 12; i++) P(soft(.36, .14, .3, .04), mat(k, {r: .35}), (i % 4 - 1.5) * .39, .2, (Math.floor(i / 4) - 1) * .33); P(soft(1.6, .1, 1.05, .03), mat(tint(k, "#000000", .12), {r: .4}), 0, .13, 0); },
  toast(g, P, c) { const k = c[0] || "#ffe08a"; for (const s of [-1, 1]) { const q = new T.Group(); q.position.set(s * .42, 0, s * .12); q.rotation.y = s * -.2; g.add(q); put(q, soft(.78, .16, .82, .06), "#c98436", 0, .17, 0); const top = /^#/.test(k) ? k : k === "sprinkles" ? "#fff6e4" : k === "beans" ? "#e8702b" : "#fff3d6"; put(q, soft(.66, .06, .7, .05), mat(top, {r: .35}), 0, .27, 0); if (k === "sprinkles") for (let i = 0; i < 34; i++) put(q, ball(.028, 6), RAINBOW[i % 7], Math.cos(i * 2.4) * .3 * Math.sqrt(i / 34), .305, Math.sin(i * 2.4) * .32 * Math.sqrt(i / 34)); if (k === "beans") for (let i = 0; i < 18; i++) put(q, ball(1, 8), mat("#d9602b", {r: .25}), Math.cos(i * 2.4) * .3 * Math.sqrt(i / 18), .32, Math.sin(i * 2.4) * .3 * Math.sqrt(i / 18), [.08, .05, .055]); if (k === "egg") { put(q, disc((a) => .33 + .03 * Math.sin(a * 3), (a, r) => .33 - r ** 5 * .05, 26, 4), mat("#ffffff", {r: .4, two: 1})); put(q, ball(1, 14), mat("#ffb400", {r: .2}), 0, .33, 0, [.13, .08, .13]); } } },
  bigbreak(g, P) { P(disc((a) => .42 + .04 * Math.sin(a * 3), (a, r) => .12 - r ** 5 * .05, 30, 5), mat("#ffffff", {r: .4, two: 1}), -.35, .04, -.3); P(ball(1, 14), mat("#ffb400", {r: .2}), -.35, .17, -.3, [.17, .1, .17]); for (let i = 0; i < 2; i++) { const pts = []; for (let j = 0; j < 8; j++) pts.push(new T.Vector3(.12 + j * .1, .16 + (j % 2) * .06, -.55 + i * .24)); P(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 30, .07, 6), "#c84a3a"); } for (let i = 0; i < 16; i++) P(ball(1, 8), mat("#d9602b", {r: .25}), .1 + (i % 5) * .13, .13, .25 + Math.floor(i / 5) * .13, [.08, .06, .06]); P(soft(.55, .12, .55, .05), "#c98436", -.45, .14, .42); },
  pancakes(g, P, c) { const k = C(cols(c, ["#e0a24a"]), 0); for (let i = 0; i < 5; i++) P(turned([[0, 0], [.62, 0], [.7, .05], [.7, .1], [.62, .15], [0, .15]], 36), c[0] === "rainbow" ? RAINBOW[i + 1] : i % 2 ? tint(k, "#fff0c0", .25) : k, Math.sin(i * 2) * .05, .06 + i * .145, Math.cos(i * 2) * .05); P(disc((a) => .52 + .1 * Math.sin(a * 4), (a, r) => .82 - r ** 5 * .05, 50, 6), mat("#b8651f", {r: .1, two: 1})); for (const a of [.6, 2.4, 4.6]) P(ball(1, 12), mat("#b8651f", {r: .1}), Math.cos(a) * .68, .68, Math.sin(a) * .68, [.08, .2, .06]); P(soft(.24, .1, .24, .03), "#ffe98a", 0, .88, 0); for (let i = 0; i < 3; i++) P(ball(.11, 12), i ? "#4a4fae" : "#ef3e4a", .3 * Math.cos(i * 2), .92, .3 * Math.sin(i * 2)); },
  waffle(g, P, c) { const k = C(cols(c, ["#dca24a"]), 0); for (const s of [0, 1]) { const y = .16 + s * .2, x = s * .1; P(soft(1.35, .1, 1.35, .05), k, x, y, 0).rotation.y = s * .3; for (let i = -2; i <= 2; i++) { const a = P(soft(1.35, .09, .08, .02), k, x, y + .08, i * .3), b = P(soft(.08, .09, 1.35, .02), k, x, y + .08, 0); a.rotation.y = 0; b.position.x += i * .3; } } P(ball(.24, 18), "#fff6e4", .1, .62, 0); for (let i = 0; i < 4; i++) P(ball(.1, 12), "#ef3e4a", .1 + Math.cos(i * 1.6) * .38, .52, Math.sin(i * 1.6) * .38); },
  cereal(g, P, c) { bowl(g, "#ff9ac8"); P(rod(.86, .8, .05, 36), mat("#ffffff", {r: .3}), 0, .5, 0); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = Math.sqrt(i / 40) * .74, o = P(ring(.075, .035, 12), i % 4 ? C(cols(c, ["#e0a24a"]), i) : RAINBOW[i % 7], Math.cos(a) * r, .55, Math.sin(a) * r); o.rotation.x = Math.PI / 2 + Math.sin(i) * .4; } },
  croissant(g, P, c) { const k = C(cols(c, ["#dc9a3f"]), 0); for (let i = 0; i < 7; i++) { const a = (i - 3) * .42, r = .17 + .15 * Math.cos((i - 3) * .5); const o = P(ball(1, 18), mat(i % 2 ? k : tint(k, "#a8601f", .3), {r: .45}), Math.sin(a) * .75, .1 + r * .85, -Math.cos(a) * .75 + .55, [.17, r, r]); o.rotation.y = -a; } },
  scroll(g, P, c) { const k = cols(c, ["#dca24a", "#8a4b2a"]); P(rod(.68, .72, .42, 40), k[0], 0, .28, 0); const pts = []; for (let i = 0; i <= 60; i++) { const a = i * .3, r = .06 + i * .0098; pts.push(new T.Vector3(Math.cos(a) * r, .5, Math.sin(a) * r)); } P(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 160, .035, 6), k[1]); for (let i = 0; i < 5; i++) { const pts2 = [-.6, -.2, .2, .6].map((x, j) => new T.Vector3(x, .55, (i - 2) * .24 + (j % 2 ? .08 : -.05))); P(new T.TubeGeometry(new T.CatmullRomCurve3(pts2), 20, .035, 6), "#ffffff"); } },
  fruit(g, P, c) { const k = C(cols(c, ["#e0322b"]), 0); for (const [x, z, s] of [[-.4, 0, 1], [.42, .15, .92]]) { P(turned([[0, .1], [.12, .02], [.3, .06], [.44, .34], [.4, .64], [.22, .78], [.06, .72], [0, .68]], 32), mat(k, {r: .3}), x, .05, z, s); P(rod(.02, .025, .2, 6), "#6a4a2a", x, .05 + .8 * s, z).rotation.z = .2; P(ball(1, 10), "#4a9a3a", x + .12, .05 + .84 * s, z, [.13, .02, .07]).rotation.z = .3; } },
  banana(g, P) { for (let i = 0; i < 3; i++) { const pts = []; for (let j = 0; j <= 6; j++) { const a = -.95 + j * .32; pts.push(new T.Vector3(Math.sin(a) * .85, .2 + i * .06, -Math.cos(a) * .75 + .55 + i * .27)); } P(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 30, .145, 10), mat("#ffdc3a", {r: .4})); for (const e of [0, 6]) P(ball(.12, 10), e ? "#8a6a2a" : "#b9a02a", pts[e].x, pts[e].y, pts[e].z); } },
  pear(g, P, c) { P(turned([[0, 0], [.3, .04], [.46, .3], [.4, .58], [.22, .85], [.16, 1.05], [0, 1.12]], 32), mat(C(cols(c, ["#b9cf4a"]), 0), {r: .4}), 0, .05, 0); P(rod(.02, .025, .22, 6), "#6a4a2a", 0, 1.24, 0); },
  mango(g, P, c) { const k = C(cols(c, ["#ffa52b"]), 0); for (const s of [-1, 1]) { P(ball(1, 26), tint(k, s < 0 ? "#e8502f" : "#3f7a2a", .35), s * .42, .22, 0, [.36, .22, .55]); P(ball(1, 26), mat(k, {r: .35}), s * .42, .3, 0, [.32, .17, .5]); for (let i = 0; i < 9; i++) P(soft(.14, .1, .2, .03), tint(k, "#fff0a0", .2), s * .42 + (i % 3 - 1) * .18, .43, (Math.floor(i / 3) - 1) * .25); } },
  berries(g, P, c) { const k = C(cols(c, ["#ef3e4a"]), 0); for (let i = 0; i < 7; i++) { const a = i * TAU / 6, r = i < 6 ? .55 : 0; const x = Math.cos(a) * r, z = Math.sin(a) * r, y = i < 6 ? .08 : .3; P(turned([[0, 0], [.14, .08], [.24, .3], [.2, .42], [0, .46]], 20), mat(k, {r: .3}), x, y, z); for (let j = 0; j < 5; j++) P(ball(1, 7), "#3f9a3a", x + Math.cos(j * 1.26) * .1, y + .46, z + Math.sin(j * 1.26) * .1, [.09, .02, .05]).rotation.y = -j * 1.26; for (let j = 0; j < 8; j++) P(ball(.017, 5), "#ffe08a", x + Math.cos(j * 2.4) * .215, y + .16 + (j % 3) * .08, z + Math.sin(j * 2.4) * .215); } },
  melon(g, P, c) { const k = cols(c, ["#ef4a5a", "#3f9a3a"]); for (const s of [-1, 1]) { const q = new T.Shape(); q.moveTo(-.62, 0); q.absarc(0, 0, .62, Math.PI, TAU, false); q.lineTo(-.62, 0); const w = new T.Shape(); w.moveTo(-.74, 0); w.absarc(0, 0, .74, Math.PI, TAU, false); w.lineTo(-.74, 0); const G = new T.Group(); G.position.set(s * .28, .8, s * .24); G.rotation.y = s * .25; g.add(G); put(G, flat(w, .2, .02), k[1], 0, -.02, 0); put(G, flat(q, .24, .02), mat(k[0], {r: .4}), 0, 0, 0); for (let i = 0; i < 6; i++) for (const e of [-1, 1]) put(G, ball(1, 7), "#2b2230", Math.cos(Math.PI + .4 + i * .46) * .38, Math.sin(Math.PI + .4 + i * .46) * .36, e * .145, [.025, .045, .012]); } },
  pineapple(g, P) { P(turned([[0, 0], [.34, .02], [.46, .35], [.44, .75], [.3, 1.05], [0, 1.1]], 30), "#e8a62b", 0, .05, 0); for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) { const a = (i + (j % 2) * .5) / 9 * TAU, y = .18 + j * .16, r = [.41, .46, .47, .46, .42, .35][j]; P(ball(.045, 6), "#a8701a", Math.cos(a) * r, y, Math.sin(a) * r); } for (let i = 0; i < 12; i++) { const a = i * 2.4, o = P(new T.ConeGeometry(.07, .55, 6), i % 2 ? "#3f9a3a" : "#5cb84a", Math.cos(a) * .1, 1.38, Math.sin(a) * .1); o.rotation.set(Math.sin(a) * .45, 0, -Math.cos(a) * .45); } },
  coconut(g, P) { P(turned([[0, 0], [.4, .08], [.6, .4], [.62, .55], [.54, .55], [.5, .4], [.3, .18], [0, .14]], 34), mat("#7a4f2a", {r: .95, two: 1}), 0, .05, 0); P(turned([[.56, .6], [.5, .6], [.46, .42], [.28, .22], [0, .18]], 34), mat("#ffffff", {r: .5, two: 1}), 0, .05, 0); P(rod(.46, .36, .04, 30), mat("#eef8ff", {r: .1}), 0, .46, 0); P(rod(.035, .035, .9, 10), "#ff6b57", .15, .8, 0).rotation.z = -.25; },
  carrots(g, P) { for (let i = 0; i < 4; i++) { const o = P(new T.ConeGeometry(.15, 1.05, 16), mat("#ff8a1f", {r: .5}), (i - 1.5) * .34, .2, .05); o.rotation.x = Math.PI / 2; for (let j = 0; j < 3; j++) P(pill(.03, .28, 6), "#4a9a3a", (i - 1.5) * .34 + (j - 1) * .06, .22, -.6).rotation.set(Math.PI / 2, 0, (j - 1) * .3); } },
  broccoli(g, P, c, look, s = 1, x = 0, z = 0) { for (const [a, b, k] of [[-.3, 0, 1], [.35, .1, .85], [0, -.3, .7]]) { P(rod(.12 * s * k, .15 * s * k, .5 * s * k, 12), "#a9d86a", x + a * s, .06 + .25 * s * k, z + b * s); for (let i = 0; i < 9; i++) { const q = i * 2.4, r = Math.sqrt(i / 9) * .28 * s * k; P(lumpy(ball(.17 * s * k, 9), .03, 24, i), i % 2 ? "#3f9a3a" : "#4fae48", x + a * s + Math.cos(q) * r, .06 + (.58 + (1 - Math.sqrt(i / 9)) * .16) * s * k, z + b * s + Math.sin(q) * r); } } },
  cob(g, P) { for (const s of [-1, 1]) { const y = .28, z = s * .3; P(pill(.2, .95, 16), "#ffc61a", 0, y, z).rotation.z = Math.PI / 2; for (let j = 0; j < 13; j++) for (let i = 0; i < 10; i++) { const a = (i + (j % 2) * .5) / 10 * TAU; P(ball(1, 6), (i * j) % 3 ? "#ffd12b" : "#ffbe0b", -.6 + j * .1, y + Math.cos(a) * .21, z + Math.sin(a) * .21, [.055, .05, .055]); } } },
  slices(g, P, c) { const k = cols(c, ["#6dbb3c", "#d9f0b0"]); for (let i = 0; i < 9; i++) { const a = i / 8 * TAU, r = i < 8 ? .62 : 0; P(rod(.28, .28, .1, 24), k[0], Math.cos(a) * r, .13 + (i % 2) * .05, Math.sin(a) * r); P(rod(.24, .24, .11, 24), k[1], Math.cos(a) * r, .13 + (i % 2) * .05, Math.sin(a) * r); } },
  potato(g, P) { P(lumpy(ball(1, 28), .05, 4, 2), "#b98448", 0, .34, 0, [.72, .34, .5]); P(ball(1, 20), "#f8e8b8", 0, .5, 0, [.5, .24, .2]); P(soft(.26, .12, .2, .03), "#ffe04a", 0, .76, 0); garnish(P, .74, .6); },
  pumpkin(g, P) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; P(ball(1, 18), mat(i % 2 ? "#f08a1f" : "#e87a14", {r: .5}), Math.cos(a) * .3, .42, Math.sin(a) * .3, [.34, .4, .34]); } P(rod(.06, .1, .26, 10), "#5f8a3a", 0, .88, 0).rotation.z = .2; },
  slice(g, P, c) { const k = cols(c, ["#6b3a1f", "#8a4b2a"]), s = new T.Shape(); s.moveTo(-.75, 0); s.lineTo(.6, -.48); s.lineTo(.6, .48); s.lineTo(-.75, 0); const rb = k[0] === "rainbow", n = rb ? 6 : 3; for (let i = 0; i < n; i++) { const h = .75 / n; const o = P(flat(s, h * .7, h * .1), rb ? RAINBOW[i] : k[0], 0, .1 + h * (i + .5), 0); o.rotation.x = -Math.PI / 2; const f = P(flat(s, h * .12, h * .06), mat(k[1], {r: .35}), 0, .1 + h * (i + 1), 0); f.rotation.x = -Math.PI / 2; } P(soft(.12, .84, 1.0, .05), mat(k[1], {r: .35}), .64, .47, 0); P(turned([[0, 0], [.14, .02], [.18, .1], [.1, .24], [0, .28]], 18), "#ef3e4a", .3, .9, 0); },
  cupcake(g, P, c) { const k = cols(c, ["#f0cf94", "#ff8fc0"]); for (const [x, z] of [[-.42, .05], [.45, -.05]]) { P(turned([[0, 0], [.27, 0], [.38, .36], [0, .36]], 24), "#7fd0ff", x, .06, z); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, o = P(rod(.02, .02, .36, 5), "#ffffff", x + Math.cos(a) * .325, .24, z + Math.sin(a) * .325); o.rotation.set(Math.sin(a) * .28, 0, -Math.cos(a) * .28); } P(ball(1, 20), k[0], x, .43, z, [.41, .16, .41]); for (let i = 0; i < 4; i++) P(ring(.27 - i * .075, .1, 22), mat(k[1], {r: .4}), x, .54 + i * .12, z).rotation.x = Math.PI / 2; P(ball(.09, 12), "#e8263c", x, 1.03, z); } },
  cookies(g, P, c) { const k = C(cols(c, ["#c98a3f"]), 0); [[-.42, .12, .1], [.42, .12, .15], [0, .24, -.35], [.1, .34, .15]].forEach(([x, y, z], i) => { P(lumpy(turned([[0, 0], [.36, 0], [.42, .06], [.36, .13], [0, .15]], 26), .03, 9, i), k, x, y, z); for (let j = 0; j < 7; j++) P(ball(.05, 8), k === "#3a2418" ? "#ffffff" : "#4a2614", x + Math.cos(j * 2.4) * .1 * Math.sqrt(j), y + .14, z + Math.sin(j * 2.4) * .1 * Math.sqrt(j)); }); },
  ginger(g, P, c) { const m = mat(C(cols(c, ["#b9742f"]), 0), {r: .7}), q = new T.Group(); q.position.y = .16; g.add(q); put(q, ball(1, 20), m, 0, 0, -.52, [.3, .08, .3]); put(q, ball(1, 20), m, 0, 0, .05, [.33, .08, .42]); for (const s of [-1, 1]) { put(q, pill(.13, .4), m, s * .42, 0, -.12, [1, 1, .6]).rotation.set(Math.PI / 2, 0, s * 1.1); put(q, pill(.14, .38), m, s * .22, 0, .56, [1, 1, .6]).rotation.set(Math.PI / 2, 0, s * .25); put(q, ball(.035, 8), "#ffffff", s * .1, .08, -.56); } for (let i = 0; i < 3; i++) put(q, ball(.045, 8), RAINBOW[i * 2], 0, .09, -.1 + i * .16); const t = put(q, new T.TorusGeometry(.12, .018, 6, 14, Math.PI), "#ffffff", 0, .08, -.46); t.rotation.x = Math.PI / 2; },
  macaron(g, P, c) { for (let i = 0; i < 6; i++) { const a = i / 5 * TAU, x = i < 5 ? Math.cos(a) * .55 : 0, z = i < 5 ? Math.sin(a) * .55 : 0, y = i < 5 ? .06 : .2, k = RAINBOW[i]; P(turned([[0, 0], [.2, 0], [.26, .06], [.24, .13], [0, .15]], 22), k, x, y + .22, z); P(rod(.22, .22, .07, 22), "#fff6e4", x, y + .19, z); P(turned([[0, .15], [.24, .13], [.26, .06], [.2, 0]].reverse(), 22), k, x, y + .02, z); } },
  eggs(g, P, c) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, r = .48; const x = Math.cos(a) * r, z = Math.sin(a) * r; P(ball(1, 22), mat(C(cols(c, ["rainbow"]), i), {r: .2, m: .15}), x, .34, z, [.24, .32, .24]); P(ring(.24, .022, 22), "#ffffff", x, .34, z).rotation.x = Math.PI / 2; } },
  icecream(g, P, c, look) { P(turned([[0, 0], [.36, 0], [.36, .05], [.1, .12], [.1, .32], [.55, .62], [.78, .9], [.72, .9], [.5, .66], [0, .46]], 34), mat("#dff4ff", {r: .08, a: .5}), 0, .05, 0); const k = cols(c, ["#ffb3c7"]); [[-.28, .98, .12], [.3, .98, .12], [0, 1.3, -.02]].forEach(([x, y, z], i) => P(lumpy(ball(.36, 22), .04, 9, i), mat(C(k, i), {r: .6}), x, y, z)); P(disc((a) => .26 + .08 * Math.sin(a * 5), (a, r) => 1.68 - r ** 3 * .16, 36, 5), mat("#6b3a1f", {r: .15, two: 1})); P(ball(.09, 12), mat("#e8263c", {r: .2}), 0, 1.76, 0); P(rod(.05, .05, .7, 10), "#dca24a", .42, 1.4, -.12).rotation.z = -.45; },
  pop(g, P, c) { for (const s of [-1, 1]) { const q = new T.Group(); q.position.set(s * .4, .16, 0); q.rotation.y = s * .15; g.add(q); [C(cols(c, ["#ff5c8a"]), 0), "#ffd23f", "#5cd06a"].forEach((k, i) => put(q, soft(.5, .24, .36, .06), mat(k, {r: .2}), 0, .03, -.5 + i * .35)); put(q, soft(.1, .06, .5, .02), "#e8c890", 0, .03, .62); } },
  jelly(g, P, c) { const k = C(cols(c, ["#e8263c"]), 0), m = mat(k, {r: .06, a: .82}); P(turned([[0, 0], [.72, 0], [.66, .3], [.56, .34], [.5, .62], [.4, .66], [.34, .88], [0, .9]], 40), m, 0, .06, 0); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; P(ball(1, 12), m, Math.cos(a) * .62, .2, Math.sin(a) * .62, [.13, .2, .13]); } P(ball(.16, 14), "#fffaf0", 0, 1.0, 0); P(ball(.07, 10), "#e8263c", 0, 1.17, 0); },
  floss(g, P, c) { P(new T.ConeGeometry(.16, .9, 16), "#ffffff", 0, .45, 0).rotation.x = Math.PI; const k = C(cols(c, ["#ff9ac8"]), 0); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .34 * Math.sin((i + 1) / 17 * Math.PI); P(lumpy(ball(.32, 12), .06, 8, i), mat(i % 3 ? k : tint(k, "#ffffff", .35), {r: 1}), Math.cos(a) * r, .85 + i * .045, Math.sin(a) * r); } },
  lollipop(g, P) { for (const s of [-1, 1]) { const x = s * .42, y = .95 + (s > 0 ? .1 : 0); P(rod(.03, .03, 1.0, 8), "#ffffff", x, y - .45, 0); const o = P(rod(.36, .36, .14, 34), mat(s > 0 ? "#ff5c8a" : "#7b5cff", {r: .15}), x, y + .25, 0); o.rotation.x = Math.PI / 2; const pts = []; for (let i = 0; i <= 40; i++) { const a = i * .36, r = .02 + i * .0078; pts.push(new T.Vector3(x + Math.cos(a) * r, y + .25 + Math.sin(a) * r, .08)); } P(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 110, .024, 6), "#ffffff"); } },
  pav(g, P) { P(lumpy(turned([[0, 0], [.82, 0], [.92, .16], [.86, .34], [0, .36]], 40), .04, 5, 2), "#fffaf0", 0, .06, 0); P(lumpy(ball(1, 26), .05, 5, 3), mat("#ffffff", {r: .4}), 0, .44, 0, [.72, .14, .72]); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = Math.sqrt(i / 12) * .6; P(ball(i % 3 ? .1 : .13, 12), ["#ef3e4a", "#4a4fae", "#8cc63f"][i % 3], Math.cos(a) * r, .6, Math.sin(a) * r); } },
  drink(g, P, c, look) { drinkModel(g, {c: C(cols(c, ["#ff9a2f"]), 0), kind: c[1] || "juice", straw: "#ff6b57"}); },
  mug(g, P, c) { drinkModel(g, {c: C(cols(c, ["#7a4527"]), 0), kind: "mug", tops: ["cream"]}); },
};
/* a glass or a mug. d: {c, c2 (swirl), kind: juice | shake | fizz | pearls | mug, straw, tops: []}. Used by the drinks bar too. */
export function drinkModel(g, d) {
  const P = (...a) => put(g, ...a), mug = d.kind === "mug", shake = d.kind === "shake", c = d.c === "rainbow" ? "#ff8fc0" : d.c; let y = mug ? .92 : 1.5;
  if (mug) { P(turned([[0, 0], [.42, 0], [.5, .06], [.54, .95], [.48, .95], [.44, .1], [0, .08]], 38), mat(d.cup || "#ff8f7a", {r: .3, two: 1}), 0, 0, 0); P(new T.TorusGeometry(.24, .065, 10, 26, Math.PI * 1.2), mat(d.cup || "#ff8f7a", {r: .3}), .5, .5, 0).rotation.z = -Math.PI * .6; P(rod(.475, .47, .05, 34), mat(c, {r: .3}), 0, .84, 0); P(turned([[0, 0], [.6, 0], [.82, .08], [.8, .11], [.5, .04], [0, .04]], 36), "#ffffff", 0, -.02, 0); }
  else { const R = shake ? [[.3, .34], [.36, .3], [.12, .22], [.42, .55], [.56, 1.62]] : null; if (shake) P(turned([[0, 0], [.4, 0], [.4, .05], [.12, .12], [.12, .26], [.38, .42], [.56, 1.62], [.52, 1.62], [.35, .48], [0, .36]], 38), mat("#e8f8ff", {r: .05, a: .38}), 0, 0, 0).renderOrder = 2; else P(turned([[0, 0], [.4, 0], [.44, .06], [.52, 1.62], [.48, 1.62], [.4, .1], [0, .08]], 38), mat("#e8f8ff", {r: .05, a: .38}), 0, 0, 0).renderOrder = 2; const b = shake ? .4 : .1, r0 = shake ? .33 : .39, r1 = shake ? .505 : .47, n = d.c === "rainbow" ? 6 : d.c2 ? 2 : 1; for (let i = 0; i < n; i++) { const a = b + (y - b) * i / n, e = b + (y - b) * (i + 1) / n, ra = r0 + (r1 - r0) * i / n, re = r0 + (r1 - r0) * (i + 1) / n; P(rod(re, ra, e - a, 34), mat(d.c === "rainbow" ? RAINBOW[i] : i ? d.c2 : c, {r: .25}), 0, (a + e) / 2, 0); }
    if (d.kind === "fizz") for (let i = 0; i < 16; i++) P(ball(.03, 6), mat("#ffffff", {r: .2, glow: "#ffffff", gi: .2}), Math.cos(i * 2.4) * .465, .2 + i * .08, Math.sin(i * 2.4) * .465); if (d.kind === "pearls") for (let i = 0; i < 22; i++) P(ball(.075, 10), mat("#3a2418", {r: .2}), Math.cos(i * 2.4) * (i % 3 ? .33 : .16), .2 + Math.floor(i / 9) * .12, Math.sin(i * 2.4) * (i % 3 ? .33 : .16)); }
  const T_ = d.tops || []; let top = y + (mug ? -.02 : .03); const has = (k) => T_.includes(k);
  if (has("ice")) for (let i = 0; i < 4; i++) { const o = P(soft(.2, .2, .2, .04), mat("#eafaff", {r: .05, a: .7}), Math.cos(i * 1.6) * .22, top, Math.sin(i * 1.6) * .22); o.rotation.set(i, i * 2, 0); } if (has("cream")) { for (let i = 0; i < 4; i++) P(ring(.3 - i * .08, .11, 24), mat("#fffaf2", {r: .5}), 0, top + .06 + i * .13, 0).rotation.x = Math.PI / 2; top += .56; } if (has("mallow")) for (let i = 0; i < 6; i++) P(rod(.07, .07, .11, 12), i % 2 ? "#ffc2d6" : "#ffffff", Math.cos(i * 1.05) * .26, (has("cream") ? top - .38 : top + .05), Math.sin(i * 1.05) * .26).rotation.set(i, 0, i * .7); if (has("scoop")) { P(lumpy(ball(.36, 22), .03, 9, 2), mat(d.scoop || "#ffe7ad", {r: .6}), 0, top + .2, 0); top += .5; } if (has("sauce")) { P(disc((a) => .27 + .07 * Math.sin(a * 5), (a, r) => top + .02 - r ** 2 * .2, 34, 5), mat("#6b3a1f", {r: .15, two: 1})); } if (has("sprinkles")) for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * .32; P(pill(.014, .05, 5), RAINBOW[i % 7], Math.cos(a) * r, top + .03 - r * .7 * (has("cream") || has("scoop") ? 1 : 0), Math.sin(a) * r).rotation.set(1.3, i, i); } if (has("dust")) for (let i = 0; i < 22; i++) P(ball(1, 6), "#6b3a1f", Math.cos(i * 2.4) * Math.sqrt(i / 22) * .3, top + .02 - Math.sqrt(i / 22) * (has("cream") ? .25 : 0), Math.sin(i * 2.4) * Math.sqrt(i / 22) * .3, [.03, .012, .03]); if (has("heart")) { const o = P(flat(SHAPES.heart(), .05, .03), mat("#fff6e4", {r: .4}), 0, y - .05, 0, .24); o.rotation.x = -Math.PI / 2; }
  if (has("cherry")) { P(ball(.1, 16), mat("#d8142b", {r: .15}), 0, top + .07, 0); P(rod(.012, .012, .2, 5), "#3f8f3a", .03, top + .24, 0).rotation.z = -.3; } if (has("fruit")) { const o = P(rod(.24, .24, .06, 26), "#ff9a2f", -.48, y + .12, 0); o.rotation.set(Math.PI / 2, 0, .3); const q = P(rod(.2, .2, .07, 26), "#ffd08a", -.48, y + .12, 0); q.rotation.copy(o.rotation); } if (has("star")) { P(rod(.018, .018, .7, 6), "#ffffff", .25, y + .3, -.2).rotation.z = -.15; P(flat(SHAPES.star(), .15, .08), mat("#ffd23f", {r: .3}), .31, y + .72, -.2, .2); }
  if (d.straw) { const s = P(rod(.045, .045, 1.5, 12), mat(d.straw === "rainbow" ? "#ff5c8a" : d.straw, {r: .4}), .2, y + .1, .12); s.rotation.set(-.12, 0, -.18); for (let i = 0; i < 6; i++) { const o = P(rod(.047, .047, .07, 12), d.straw === "rainbow" ? RAINBOW[i] : "#ffffff", .2 + (i - 1) * .034 + .02, y + .1 + (i - 1) * .19, .12 - (i - 1) * .02); o.rotation.copy(s.rotation); } } return g;
}
/* foods the child makes up: {name, shape, c, c2, tops: []} */
export const SHAPES_UP = [["stack", "Stack"], ["balls", "Balls"], ["star", "Star"], ["heart", "Heart"], ["cone", "Mountain"], ["noodles", "Noodles"], ["soup", "Soup"], ["swirl", "Swirl"], ["cloud", "Cloud"], ["blocks", "Blocks"]];
export const TOPS_UP = [["sprinkles", "Sprinkles"], ["cherry", "Cherry"], ["sauce", "Sauce"], ["cream", "Cream"], ["berries", "Berries"], ["leaf", "Green leaves"], ["cheese", "Cheese"], ["candle", "Candle"], ["eyes", "Googly eyes"]];
function madeUp(g, m) {
  const P = (...a) => put(g, ...a), a = (i) => m.c === "rainbow" ? RAINBOW[i % 7] : i % 2 && m.c2 ? (m.c2 === "rainbow" ? RAINBOW[i % 7] : m.c2) : m.c, M = (i) => mat(a(i), {r: .45}); let top = .9, R = seeded(4);
  if (m.shape === "balls") { for (let i = 0; i < 8; i++) { const q = i / 7 * TAU, r = i < 7 ? .55 : 0; P(ball(.3, 20), M(i), Math.cos(q) * r, i < 7 ? .35 : .62, Math.sin(q) * r); } top = .92; } else if (m.shape === "star" || m.shape === "heart") { for (let i = 0; i < 3; i++) { const o = P(flat(m.shape === "star" ? SHAPES.star() : SHAPES.heart(), .2, .08), M(i), 0, .2 + i * .24, 0, .82 - i * .16); o.rotation.x = -Math.PI / 2; } top = .84; } else if (m.shape === "cone") { for (let i = 0; i < 6; i++) P(turned([[0, 0], [.8 - i * .13, 0], [.78 - i * .13, .1], [.68 - i * .12, .19], [0, .19]], 34), M(i), 0, .08 + i * .18, 0); top = 1.17; } else if (m.shape === "noodles") { strand(P, a(0), .85, .16, 24, R); strand(P, a(1), .7, .34, 12, R); top = .66; } else if (m.shape === "soup") { bowl(g, "#ffffff"); P(rod(.86, .8, .06, 36), mat(a(0), {r: .2}), 0, .48, 0); for (let i = 0; i < 9; i++) P(ball(.13, 12), M(1), Math.cos(i * 2.4) * .22 * Math.sqrt(i), .53, Math.sin(i * 2.4) * .22 * Math.sqrt(i), [1, .7, 1]); top = .6; } else if (m.shape === "swirl") { for (let i = 0; i < 6; i++) P(ring(.6 - i * .1, .19 - i * .012, 32), M(i), 0, .22 + i * .19, 0).rotation.x = Math.PI / 2; top = 1.38; } else if (m.shape === "cloud") { [[0, .45, 0, .48], [-.5, .34, .05, .34], [.5, .34, .05, .34], [-.2, .34, .4, .3], [.25, .34, .38, .3], [.05, .75, -.05, .3]].forEach(([x, y, z, r], i) => P(ball(r, 24), M(i), x, y, z)); top = 1.05; } else if (m.shape === "blocks") { for (let i = 0; i < 10; i++) P(soft(.4, .34, .4, .06), M(i), i < 6 ? (i % 3 - 1) * .44 : i < 9 ? (i - 7) * .44 : 0, i < 6 ? .24 : i < 9 ? .59 : .94, i < 6 ? (i < 3 ? -.23 : .23) : 0); top = 1.12; } else { for (let i = 0; i < 5; i++) P(turned([[0, 0], [.66, 0], [.74, .05], [.74, .11], [.66, .16], [0, .16]], 36), M(i), 0, .07 + i * .16, 0); top = .88; }
  for (const t of m.tops || []) { if (t === "sprinkles") for (let i = 0; i < 26; i++) { const q = i * 2.4, r = Math.sqrt(i / 26) * .45; P(pill(.018, .07, 5), RAINBOW[i % 7], Math.cos(q) * r, top + .02 - r * .12, Math.sin(q) * r).rotation.set(1.4, i, i); } if (t === "sauce") P(disc((q) => .46 + .1 * Math.sin(q * 5), (q, r) => top + .02 - r ** 4 * .16, 44, 6), mat("#d8261c", {r: .15, two: 1})); if (t === "cream") { for (let i = 0; i < 4; i++) P(ring(.24 - i * .065, .09, 22), mat("#fffaf2", {r: .5}), 0, top + .06 + i * .11, 0).rotation.x = Math.PI / 2; top += .44; } if (t === "berries") for (let i = 0; i < 5; i++) P(ball(.11, 12), i % 2 ? "#4a4fae" : "#ef3e4a", Math.cos(i * 1.26) * .32, top + .06, Math.sin(i * 1.26) * .32); if (t === "leaf") for (let i = 0; i < 3; i++) P(ball(1, 10), "#3f9a3a", Math.cos(i * 2.1) * .14, top + .06, Math.sin(i * 2.1) * .14, [.17, .025, .09]).rotation.set(.2, -i * 2.1, .3); if (t === "cheese") { const o = P(soft(.8, .05, .8, .02), mat("#ffc23a", {r: .3}), 0, top + .02, 0); o.rotation.y = .6; } if (t === "candle") { P(rod(.045, .045, .42, 10), "#7fd0ff", 0, top + .2, 0); P(ball(1, 10), mat("#ffb01f", {glow: "#ffb01f"}), 0, top + .5, 0, [.05, .1, .05]); } if (t === "cherry") { P(ball(.13, 16), mat("#d8142b", {r: .15}), 0, top + .1, 0); P(rod(.014, .014, .24, 5), "#3f8f3a", .03, top + .3, 0).rotation.z = -.3; } if (t === "eyes") for (const s of [-1, 1]) { P(ball(.15, 18), "#ffffff", s * .2, Math.max(.5, top - .12), .62); P(ball(.075, 14), "#2b2340", s * .2 + .03, Math.max(.5, top - .14), .745); } }
}
export function foodModel(food, look = {}) {
  const w = new T.Group(), inner = new T.Group(); w.add(inner); const P = (...a) => put(inner, ...a), m = food.shape ? food : null, kind = food.kind; let c = [...(food.cols || [])];
  if (look.tint && !m) { const i = ["donuts", "cupcake", "slice"].includes(kind) && look.word && c[1] ? 1 : 0; if (kind === "slice") c[0] = look.tint; else c[i] = look.tint; if (["bowlballs", "macaron", "eggs"].includes(kind)) c = [look.tint]; }
  if (m) madeUp(inner, m); else (K[kind] || K.balls)(inner, P, c, look); const bare = m ? m.shape === "soup" : ["noodle", "pasta", "soup", "rice", "salad", "bowlfun", "bowlballs", "cereal", "drink", "mug", "coconut"].includes(kind);
  if (look.tint && !m && ["burger", "pizza", "drum", "sushi", "taco", "sandwich", "toastie", "roast", "hotdog", "egg", "broccoli", "cob", "banana", "chips", "nachos", "popcorn", "cheese"].includes(kind)) { const t = new T.Color(look.tint === "rainbow" ? "#ff8fd0" : look.tint); inner.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) { o.material = o.material.clone(); o.material.color.lerp(t, .55); } }); }
  if (look.size) inner.scale.setScalar(look.size); if (!bare) plate(w); inner.updateMatrixWorld(true); let live = null; inner.traverse((o) => { if (o.isInstancedMesh) live = 1; }); if (live) return w; const b = bake(w); b.children.forEach((q) => { q.castShadow = true; q.receiveShadow = true; }); const r = new T.Group(); r.add(b); return r;
}
