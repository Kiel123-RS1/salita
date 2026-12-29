// Makes caption files without a browser, for doing many at once.
//   node tools/render.mjs hard-cut "Your line here" out.mov
//   node tools/render.mjs hard-cut captions.srt out-folder        (PNG pictures)
//   options: --size 1080x1920  --fps 30  --y 0.62  --scale 1  --words 3
import fs from 'node:fs';
import path from 'node:path';
import { loadStyle, styleIds, canvasKit } from './lib.mjs';
import * as E from '../src/engine.js';
import { movWriter } from '../src/save.js';

const args = process.argv.slice(2), opt = {};
for (let i = 0; i < args.length;) if (args[i].startsWith('--')) { opt[args[i].slice(2)] = args[i + 1]; args.splice(i, 2); } else i++;
const [id, input, out] = args;
if (!out || !styleIds().includes(id)) {
  console.log('node tools/render.mjs <style> "<text>" | file.srt | file.json  <out.mov | folder>\nStyles: ' + styleIds().join(', '));
  process.exit(1);
}
const RATES = { 23.976: [24000, 1001], 29.97: [30000, 1001], 59.94: [60000, 1001] };
const rate = RATES[opt.fps] || [Math.round(+(opt.fps || 30)), 1];
const [w, h] = (opt.size || '1080x1920').split('x').map(Number);
const isFile = /\.(srt|vtt|json)$/i.test(input), text = isFile ? fs.readFileSync(input, 'utf8') : input;
const words = !isFile ? E.wordsFromText(text) : /json$/i.test(input) ? E.wordsFromJson(text) : E.wordsFromSubtitles(text);
const canvas = await canvasKit(), style = await loadStyle(id);
const cards = E.makeCards(words, +(opt.words || style.words));
const c = canvas(w, h), ctx = c.getContext('2d', { willReadFrequently: true }), draw = E.makePlayer(ctx, style, canvas);
const n = Math.ceil((E.lengthOf(cards) * rate[0]) / rate[1]), mov = /\.mov$/i.test(out) ? movWriter(w, h, rate) : null;
if (!mov) fs.mkdirSync(out, { recursive: true });
for (let i = 0; i < n; i++) {
  draw(cards, (i * rate[1]) / rate[0], { width: w, height: h, y: +(opt.y || 0.62), size: +(opt.scale || 1) });
  if (mov) mov.add(ctx.getImageData(0, 0, w, h).data);
  else fs.writeFileSync(path.join(out, `${id}_${String(i + 1).padStart(5, '0')}.png`), c.toBuffer('image/png'));
}
if (mov) fs.writeFileSync(out, Buffer.concat(mov.finish()));
console.log(`${out}: ${n} frames, ${w} x ${h}`);
