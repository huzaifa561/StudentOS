// Deterministic vector engraving for the dashboard header.
import { writeFileSync } from "node:fs";
let seed = 1222;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const p = (n) => Math.round(n * 10) / 10;
let s = `<svg width="1200" height="212" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 212" preserveAspectRatio="none"><defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#101e4c"/><stop offset=".44" stop-color="#3855a6"/><stop offset=".67" stop-color="#797dd0"/><stop offset=".93" stop-color="#eca3a8"/></linearGradient>
<radialGradient id="sun"><stop stop-color="#bcd9ff" stop-opacity=".73"/><stop offset="1" stop-color="#8da9ff" stop-opacity="0"/></radialGradient>
<linearGradient id="shoot"><stop stop-color="#c8ddff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
<linearGradient id="fade"><stop stop-color="#141e39"/><stop offset=".21" stop-color="#152044" stop-opacity=".96"/><stop offset=".62" stop-color="#17284d" stop-opacity="0"/></linearGradient>
<path id="pine" d="M0 0 -2 7 -1 6 -4 11 -2 10 -5 15 -3 14 -6 19 -3 17 -7 23 -1 22 -1 26 1 26 1 22 7 23 3 17 6 19 3 14 5 15 2 10 4 11 1 6 2 7Z"/>
</defs><rect width="1200" height="212" fill="url(#sky)"/>`;
for (let i = 0; i < 285; i++)
  s +=
    '<circle fill="white" cx="' +
    p(rand() * 1200) +
    '" cy="' +
    p(rand() * 138) +
    '" opacity="' +
    p(rand() * 0.75 + 0.12) +
    '" r="' +
    p(rand() ** 3 * 1.1 + 0.27) +
    '"/>';
s +=
  '<circle cx="903" cy="69" r="122" fill="url(#sun)"/><circle cx="903" cy="69" r="23" fill="#e4edff"/><path d="M700 6l-101 49 1 1Z" fill="#bed8ff" opacity=".65"/><path d="M1119 17l-54 28 1 1Z" fill="#a2c0ff" opacity=".7"/>';
for (let i = 0; i < 28; i++) {
  const x = p(420 + rand() * 780),
    y = p(92 + rand() * 45);
  s +=
    '<path d="M' +
    x +
    " " +
    y +
    "q42 -4 " +
    p(rand() * 180) +
    ' -2Z" fill="#ffd9e4" opacity=".19"/>';
}
function layer(pts, fill, rough, trees = 0) {
  const path = [];
  function fractal(x, y, a, b, n) {
    if (a - x < 3) {
      path.push([x, y]);
      return;
    }
    const h = (x + a) / 2,
      k = (y + b) / 2 + (rand() - 0.5) * n;
    fractal(x, y, h, k, n * 0.68);
    fractal(h, k, a, b, n * 0.68);
  }
  pts.slice(1).forEach(([x, y], i) => fractal(...pts[i], x, y, rough));
  s +=
    '<g fill="' +
    fill +
    '"><path d="M0 212L' +
    path.map(([x, y]) => p(x) + " " + p(y)).join(" ") +
    "L1200 " +
    pts.at(-1)[1] +
    'V212Z"/>';
  if (trees)
    for (const [x, y] of path)
      if (x > 335) {
        const h = rand() ** 2 * trees + trees * 0.22;
        s +=
          '<use href="#pine" transform="translate(' +
          p(x) +
          " " +
          p(y - h) +
          ")scale(" +
          (h / 21).toFixed(2) +
          ')"/>';
      }
  s += "</g>";
}
layer(
  [
    [0, 150],
    [520, 125],
    [590, 135],
    [673, 90],
    [705, 115],
    [761, 84],
    [795, 107],
    [825, 97],
    [873, 129],
    [907, 116],
    [970, 130],
    [1090, 83],
    [1200, 138],
  ],
  "#5365ae",
  14,
);
layer(
  [
    [0, 140],
    [495, 99],
    [572, 122],
    [611, 110],
    [675, 146],
    [739, 130],
    [811, 152],
    [905, 131],
    [977, 95],
    [987, 99],
    [1049, 64],
    [1097, 94],
    [1200, 47],
  ],
  "#344e97",
  13,
);
layer(
  [
    [0, 140],
    [480, 139],
    [534, 121],
    [634, 151],
    [665, 146],
    [763, 170],
    [812, 164],
    [934, 132],
    [977, 127],
    [1026, 100],
    [1060, 115],
    [1200, 72],
  ],
  "#253e80",
  9,
  5,
);
layer(
  [
    [0, 144],
    [480, 112],
    [612, 146],
    [739, 166],
    [809, 183],
    [889, 173],
    [976, 145],
    [1040, 136],
    [1200, 93],
  ],
  "#192f66",
  8,
  11,
);
layer(
  [
    [0, 180],
    [485, 147],
    [598, 176],
    [792, 199],
    [927, 179],
    [1068, 150],
    [1200, 113],
  ],
  "#102451",
  8,
  19,
);
layer(
  [
    [0, 180],
    [419, 158],
    [603, 191],
    [831, 211],
    [939, 195],
    [1119, 168],
    [1200, 144],
  ],
  "#0c1936",
  6,
  37,
);
s += '<rect width="1200" height="212" fill="url(#fade)"/></svg>';
writeFileSync("public/ridge.svg", s);
