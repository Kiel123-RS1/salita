import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const at = (...p) => path.join(ROOT, ...p);
export const styleIds = () => fs.readdirSync(at('styles')).filter((f) => f.endsWith('.js') && !f.startsWith('_')).map((f) => f.slice(0, -3)).sort();
export const loadStyle = async (id) => (await import(pathToFileURL(at('styles', id + '.js')).href)).default;
export const fontList = () => Object.entries(JSON.parse(fs.readFileSync(at('fonts', 'fonts.json'), 'utf8')))
  .map(([name, v]) => ({ name, file: v.file || v, weight: v.weight || 'normal' }));

export async function canvasKit() {
  const { createCanvas, GlobalFonts } = await import('@napi-rs/canvas');
  for (const f of fontList()) GlobalFonts.registerFromPath(at('fonts', f.file), f.name);
  return createCanvas;
}
