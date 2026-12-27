/* The countries you can fly to. Each one's street lives in lands/<id>.js and is only loaded when you land there.
   To add a country: a line here, a file in lands/, and its flag in parts.js. */
export const LANDS = [
  {id: "in", n: "India", at: [20, 78], hi: "Namaste!", c: "#ff9933"},
  {id: "jp", n: "Japan", at: [36, 138], hi: "Konnichiwa!", c: "#ff8fb0"},
  {id: "nz", n: "New Zealand", at: [-41, 173], hi: "Kia ora!", c: "#2bb673"},
  {id: "fr", n: "France", at: [46.5, 2.5], hi: "Bonjour!", c: "#4f7be0"},
  {id: "eg", n: "Egypt", at: [27, 30], hi: "Ahlan!", c: "#e8b04a"},
  {id: "au", n: "Australia", at: [-25, 134], hi: "G'day!", c: "#ff8a1f"},
  {id: "cn", n: "China", at: [34, 104], hi: "Nihao!", c: "#d8323a"},
  {id: "it", n: "Italy", at: [42.5, 12.5], hi: "Ciao!", c: "#2f8f5a"},
  {id: "gb", n: "United Kingdom", at: [53.5, -1.8], hi: "Hello!", c: "#1f5fae"},
  {id: "ke", n: "Kenya", at: [0.5, 37.8], hi: "Jambo!", c: "#1f7a55"},
  {id: "us", n: "United States", at: [39, -98], hi: "Hi there!", c: "#d8502f"},
  {id: "br", n: "Brazil", at: [-10, -52], hi: "Ola!", c: "#1f9a4c"},
];
/* a country inside a sentence: "the United Kingdom", but "India" */
export const said = (n) => /^United/.test(n) ? "the " + n : n;
export const landOf = (id) => LANDS.find((l) => l.id === id) || LANDS[0];
