// Remakes docs/gallery.gif, the moving picture in the README. Needs ffmpeg.
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { at, styleIds, loadStyle, canvasKit } from './lib.mjs';
import { wordsFromText, makeCards, lengthOf, makePlayer } from '../src/engine.js';

const TEXT = 'Nobody tells you the first take is always the worst one. So shoot it anyway!';
const BACK = ['#9c4a33', '#2f5d73', '#85734f', '#6a4560', '#46525a'], COLS = 5, S = 176, FPS = 15;
const canvas = await canvasKit(), ids = styleIds();
const sheet = canvas(COLS * S, Math.ceil(ids.length / COLS) * S), g = sheet.getContext('2d');
const tiles = [];
for (const id of ids) {
  const style = await loadStyle(id), c = canvas(S, S);
  tiles.push({ c, cards: makeCards(wordsFromText(TEXT), style.words), frame: makePlayer(c.getContext('2d'), style, canvas) });
}
const n = Math.ceil(lengthOf(tiles[0].cards) * FPS);
fs.mkdirSync(at('docs'), { recursive: true });
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${sheet.width}x${sheet.height}`, '-r', FPS, '-i', '-',
  '-filter_complex', 'split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', at('docs', 'gallery.gif')], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let f = 0; f < n; f++) {
  tiles.forEach((t, i) => {
    const x = (i % COLS) * S, y = Math.floor(i / COLS) * S;
    t.frame(t.cards, f / FPS + 0.2, { width: S, height: S, y: 0.5, unit: S });
    g.fillStyle = BACK[(i + Math.floor(i / 5) * 2) % 5];
    g.fillRect(x, y, S, S);
    g.drawImage(t.c, x, y);
  });
  const d = g.getImageData(0, 0, sheet.width, sheet.height).data;
  if (!ff.stdin.write(Buffer.from(d))) await new Promise((r) => ff.stdin.once('drain', r));
}
ff.stdin.end();
await new Promise((r) => ff.on('close', r));
console.log('docs/gallery.gif');
