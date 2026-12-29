// Packs the HYG star catalogue into public/stars.bin and src/lines.json.
//   node tools/build-stars.mjs <hygdata_v41.csv> <constellations.lines.json>
// Sources and licences are listed in README.md.
import { readFileSync, writeFileSync } from 'node:fs';

const [csv, linesFile] = process.argv.slice(2);
if (!csv || !linesFile) { console.error('usage: build-stars.mjs <hyg.csv> <constellations.lines.json>'); process.exit(1); }
const FAINTEST = 7.5;

function cells(line) {
  const out = [];
  let cell = '', quoted = false;
  for (const ch of line) {
    if (ch === '"') quoted = !quoted;
    else if (ch === ',' && !quoted) { out.push(cell); cell = ''; } else cell += ch;
  }
  out.push(cell);
  return out;
}
const rows = readFileSync(csv, 'utf8').split(/\r?\n/).filter(Boolean);
const head = cells(rows[0]);
const at = Object.fromEntries(head.map((n, i) => [n, i]));

// Ballesteros (2012): colour index to temperature
const kelvin = (ci) => 4600 * (1 / (0.92 * ci + 1.7) + 1 / (0.92 * ci + 0.62));

const stars = [];
let unknown = 0;
for (const row of rows.slice(1)) {
  const c = cells(row), id = +c[at.id], mag = +c[at.mag];
  if (id === 0 || !(mag <= FAINTEST)) continue;
  let d = +c[at.dist];
  if (!(d < 99999)) { d = 1000; unknown++; }           // no usable parallax: put it far away
  const ra = +c[at.ra] * Math.PI / 12, dec = +c[at.dec] * Math.PI / 180;
  const ci = c[at.ci] === '' ? 0.6 : Math.max(-0.38, Math.min(2.4, +c[at.ci]));
  stars.push({ id, name: c[at.proper], mag, d, ra, dec, T: kelvin(ci), M: mag - 5 * Math.log10(d / 10),
    x: d * Math.cos(dec) * Math.cos(ra), y: d * Math.cos(dec) * Math.sin(ra), z: d * Math.sin(dec) });
}
stars.sort((a, b) => a.mag - b.mag);

// 16 bytes a star: x y z (float32, parsecs), absolute magnitude x100 (int16), temperature (uint16)
const buf = Buffer.alloc(stars.length * 16);
stars.forEach((s, i) => {
  buf.writeFloatLE(s.x, i * 16); buf.writeFloatLE(s.y, i * 16 + 4); buf.writeFloatLE(s.z, i * 16 + 8);
  buf.writeInt16LE(Math.round(s.M * 100), i * 16 + 12); buf.writeUInt16LE(Math.round(s.T), i * 16 + 14);
});
writeFileSync(new URL('../public/stars.bin', import.meta.url), buf);

// each corner of a constellation figure becomes the star that sits there
const bright = stars.filter((s) => s.mag < 6.6);
let lost = 0;
const find = ([lon, lat]) => {
  const ra = lon * Math.PI / 180, dec = lat * Math.PI / 180;
  let best = -1, score = 9;
  for (let i = 0; i < bright.length; i++) {
    const s = bright[i], cos = Math.sin(dec) * Math.sin(s.dec) + Math.cos(dec) * Math.cos(s.dec) * Math.cos(ra - s.ra);
    const sep = Math.acos(Math.min(1, cos)) * 180 / Math.PI;
    if (sep < 0.35 && sep + s.mag * 0.02 < score) { score = sep + s.mag * 0.02; best = i; }
  }
  if (best < 0) lost++;
  return best;
};
const pairs = [];
for (const f of JSON.parse(readFileSync(linesFile, 'utf8')).features) {
  for (const line of f.geometry.coordinates) {
    const ids = line.map(find);
    for (let i = 1; i < ids.length; i++) if (ids[i] >= 0 && ids[i - 1] >= 0 && ids[i] !== ids[i - 1]) pairs.push(ids[i - 1], ids[i]);
  }
}
const names = {};
stars.forEach((s, i) => { if (s.name && s.mag < 2.6) names[s.name] = i; });
writeFileSync(new URL('../src/lines.json', import.meta.url), JSON.stringify({ count: stars.length, names, pairs }));
console.log(`${stars.length} stars (${unknown} without a parallax), ${pairs.length / 2} lines, ${lost} corners without a star, ${Object.keys(names).length} names`);
