// Draws every style (or the ones you name) and fails if something is wrong.
//   node tools/check.mjs              all styles
//   node tools/check.mjs my-style     one style, and leaves preview/my-style.png to look at
import fs from 'node:fs';
import { at, styleIds, loadStyle, fontList, canvasKit } from './lib.mjs';
import { wordsFromText, makeCards, lengthOf, makePlayer } from '../src/engine.js';

const TEXTS = [
  'Nobody tells you the first take is always the worst one. So shoot it anyway, then do it again!',
  'Oo. Nakakapagpabagabag talaga, di ba? ¿Señor? Extraordinarily uncharacteristic 1,000 km/h…',
  'A I. O',
];
const only = process.argv.slice(2);
const ids = only.length ? only : styleIds();
const fonts = new Set(fontList().map((f) => f.name));
const canvas = await canvasKit();
const W = 270, H = 480, SIDE = 4; // a quarter-size phone frame
let bad = 0;

for (const id of ids) {
  const say = [], src = fs.readFileSync(at('styles', id + '.js'), 'utf8');
  const code = src.replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, '');
  const bare = code.replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g, "''");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) say.push('the file name should be lower-case words joined by hyphens');
  if ((code.match(/export default/g) || []).length !== 1) say.push('there should be exactly one "export default"');
  for (const [re, why] of [
    [/\bimport\b/, 'a style can\'t import anything; everything it needs is in the kit'],
    [/Math\.random|Date\b|performance\b/, 'use kit.rand and t, so every render comes out the same'],
    [/\bfetch\b|XMLHttp|WebSocket|\beval\b|\bFunction\b|\bdocument\b|\bwindow\b|globalThis|localStorage/, 'a style may only draw'],
  ]) if (re.test(bare)) say.push(why);
  let style;
  try { style = await loadStyle(id); } catch (e) { say.push('it does not load: ' + e.message); }
  if (style) {
    for (const k of ['name', 'author', 'about']) if (!style[k] || typeof style[k] !== 'string') say.push(`"${k}" is missing`);
    if (!(style.words >= 1 && style.words <= 12)) say.push('"words" should be a number from 1 to 12');
    if (!Array.isArray(style.fonts) || !style.fonts.length) say.push('"fonts" is missing');
    else for (const f of style.fonts) if (!fonts.has(f)) say.push(`the font "${f}" is not in fonts/fonts.json`);
    for (const [k, v] of Object.entries(style.colors || {})) if (!/^#[0-9a-f]{6}$/i.test(v)) say.push(`the colour "${k}" should look like #ffcc00`);
    if (typeof style.draw !== 'function') say.push('"draw" is missing');
  }
  if (style && !say.length) {
    const c = canvas(W, H), ctx = c.getContext('2d', { willReadFrequently: true });
    try {
      for (const text of TEXTS) {
        const cards = makeCards(wordsFromText(text), style.words), len = lengthOf(cards);
        const frame = makePlayer(ctx, style, canvas), again = makePlayer(ctx, style, canvas);
        const o = { width: W, height: H, y: 0.5 };
        let edge = 0, wide = false;
        for (const card of cards) {
          for (const w of card.words) {
            frame(cards, (w.start + w.end) / 2 + 0.05, o);
            const d = ctx.getImageData(0, 0, W, H).data;
            let any = false;
            for (let i = 3; i < d.length; i += 4) if (d[i] > 40) {
              any = true;
              const x = (i >> 2) % W, y = Math.floor((i >> 2) / W);
              if (y < H * 0.06 || y > H * 0.94) edge++;
              if (x < SIDE || x >= W - SIDE) wide = true;
            }
            if (!any) say.push(`nothing is drawn while "${w.text}" is said`);
          }
        }
        if (edge) say.push(`it runs off the top or bottom of the frame with: ${text}`);
        if (wide && !style.fullWidth) say.push(`it touches the side of the frame with: ${text}  (set fullWidth: true if that is on purpose)`);
        // same moment, drawn fresh and out of order, must give the same picture
        const t = len * 0.6;
        frame(cards, t, o); const a = c.toBuffer('image/png');
        again(cards, t * 0.3, o); again(cards, t, o);
        if (!a.equals(c.toBuffer('image/png'))) say.push('the same moment gives two different pictures; use only t and kit.rand');
      }
    } catch (e) { say.push('it crashed while drawing: ' + (e.stack || e).toString().split('\n').slice(0, 3).join(' ')); }
    // a strip to look at: the frames around one word, then the whole line
    if (only.length) {
      const S = 300, N = 24, cols = 6, sheet = canvas(S * cols, S * (N / cols)), g = sheet.getContext('2d');
      const p = canvas(S, S), pc = p.getContext('2d'), frame = makePlayer(pc, style, canvas);
      const cards = makeCards(wordsFromText(TEXTS[0]), style.words), len = lengthOf(cards), w = cards.flatMap((k) => k.words)[1];
      for (let i = 0; i < N; i++) {
        frame(cards, i < 12 ? w.start + (i - 2) / 30 : (len * (i - 11.4)) / 12, { width: S, height: S, y: 0.5 });
        const x = (i % cols) * S, y = Math.floor(i / cols) * S;
        g.fillStyle = ['#7d8a86', '#a5968a', '#5e6b7d'][i % 3]; g.fillRect(x, y, S, S); g.drawImage(p, x, y);
      }
      fs.mkdirSync(at('preview'), { recursive: true });
      fs.writeFileSync(at('preview', id + '.png'), sheet.toBuffer('image/png'));
    }
  }
  const list = [...new Set(say)];
  console.log(`${list.length ? 'FIX ' : 'ok  '} ${id}`);
  list.forEach((s) => console.log('       - ' + s));
  if (list.length) bad++;
}
console.log(bad ? `\n${bad} of ${ids.length} need fixing` : `\nAll ${ids.length} fine`);
process.exit(bad ? 1 : 0);
