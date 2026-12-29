// Puts the whole gallery into one file, dist/index.html. It opens with a double click, works offline,
// and is what GitHub Pages serves. New styles are picked up from the styles folder by themselves.
import fs from 'node:fs';
import { at, styleIds, fontList } from './lib.mjs';

const read = (...p) => fs.readFileSync(at(...p), 'utf8');
const js = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' ');

const wrap = (src) => {
  const names = [...src.matchAll(/^export (?:const|function|async function) (\w+)/gm)].map((m) => m[1]);
  return `(() => {\n${src.replace(/^export /gm, '')}\nreturn { ${names.join(', ')} };\n})()`;
};
const ids = styleIds();
const styles = ids.map((id) => `${js(id)}: (() => {\n${read('styles', id + '.js').replace(/export default/, 'const style =')}\nreturn style;\n})()`);
const fonts = fontList().map((f) => ({ name: f.name, weight: f.weight, data: fs.readFileSync(at('fonts', f.file)).toString('base64') }));

const script = `{
const ENGINE = ${wrap(read('src', 'engine.js'))};
const SAVE = ${wrap(read('src', 'save.js'))};
const STYLES = {\n${styles.join(',\n')}\n};
const SOURCES = ${js(Object.fromEntries(ids.map((id) => [id, read('styles', id + '.js')])))};
const FONTS = ${js(fonts)};
${read('src', 'page.js')}
}`.replace(/<\/script/gi, '<\\/script');

const page = read('src', 'page.html')
  .replace('/*CSS*/', () => read('src', 'page.css'))
  .replace('/*TESTED*/', () => read('src', 'tested.txt').trim())
  .replace('/*JS*/', () => script);
fs.mkdirSync(at('dist'), { recursive: true });
fs.writeFileSync(at('dist', 'index.html'), page);
console.log(`dist/index.html, ${ids.length} styles, ${(page.length / 1e6).toFixed(1)} MB`);
