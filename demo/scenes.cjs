// ClauseFinder demo — live capture of the deployed product (https://devwoc.vercel.app).
// One continuous session so the cuts read as one flow. Run:
//   node /home/yap/tools/demo-recorder/record-demo.js demo/scenes.cjs --check
//   node /home/yap/tools/demo-recorder/record-demo.js demo/scenes.cjs --dry --out=demo/capture
// NOTE: this CLI parses --out=DIR (equals form); the space form overwrites the scenes path.
// NOTE: per-scene dwell times are sized to the narration beats — retime-clips stretches a
// clip at most ~1.54x; anything shorter would pad frozen tail frames.
const fs = require("fs");
const path = require("path");
const steam = fs.readFileSync(
  path.join(__dirname, "..", "evidence", "ruleset-validation", "corpus", "steam.txt"),
  "utf8",
);

module.exports = [
  {
    name: "landing",
    session: "demo",
    url: "https://devwoc.vercel.app",
    actions: [
      { type: "waitFor", sel: "text=Try a real example" },
      { type: "wait", ms: 1200 },
      { type: "click", sel: "text=Try a real example" },
      { type: "waitFor", sel: "article.card" },
      { type: "wait", ms: 9000 }, // dwell on the ranked report
    ],
  },
  {
    name: "cards",
    session: "demo",
    actions: [
      // Cards are wrapped in <li>; nth-child must sit on the list item.
      { type: "scrollIntoView", sel: "ul.card-list li:nth-child(3)" },
      { type: "wait", ms: 4500 },
      { type: "scrollIntoView", sel: "ul.card-list li:nth-child(5)" },
      { type: "wait", ms: 4500 },
      { type: "scrollIntoView", sel: "ul.card-list li:nth-child(7)" },
      { type: "wait", ms: 3000 },
    ],
  },
  {
    name: "jump",
    session: "demo",
    actions: [
      { type: "click", sel: "text=Binding arbitration" },
      { type: "wait", ms: 10000 }, // the highlighted sentence lands and dwells
    ],
  },
  {
    name: "copy",
    session: "demo",
    actions: [
      { type: "scrollIntoView", sel: "text=Copy report" },
      { type: "wait", ms: 800 },
      { type: "click", sel: "text=Copy report" },
      { type: "wait", ms: 7000 }, // "Report copied" confirmation dwells
    ],
  },
  {
    name: "own-text",
    session: "demo",
    actions: [
      { type: "click", sel: "text=Scan different text" },
      { type: "waitFor", sel: "#tos-input" },
      { type: "fill", sel: "#tos-input", text: steam },
      { type: "wait", ms: 700 },
      { type: "click", sel: "text=Find the red flags" },
      { type: "waitFor", sel: "article.card" },
      { type: "wait", ms: 4000 },
      { type: "scrollIntoView", sel: "ul.card-list li:nth-child(3)" },
      { type: "wait", ms: 3000 },
      { type: "scrollIntoView", sel: "ul.card-list li:nth-child(6)" },
      { type: "wait", ms: 3000 },
    ],
  },
];
