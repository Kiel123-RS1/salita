// The gallery page. tools/build.mjs puts ENGINE, SAVE, FONTS, STYLES and SOURCES in front of this.
const $ = (id) => document.getElementById(id);
const newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const IDS = Object.keys(STYLES);
const BACK = ['#9c4a33', '#2f5d73', '#85734f', '#6a4560', '#46525a'];
const START = 'Nobody tells you the first take is always the worst one. So shoot it anyway, then do it again!';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const inClaude = !!self.claude?.use;

const now = { text: START, speed: 2.6, timed: null, how: '', id: null, look: {}, playing: !calm, frame: '1080x1920', fps: '30/1' };
const remember = () => ({ text: now.text, speed: now.speed, timed: now.timed, how: now.how, look: now.look, frame: now.frame, fps: now.fps });
const restore = (d) => {
  if (!d || typeof d !== 'object') return;
  if (typeof d.text === 'string') now.text = d.text;
  if (d.speed > 0) now.speed = +d.speed;
  if (Array.isArray(d.timed)) { now.timed = d.timed; now.how = String(d.how || ''); }
  if (d.look && typeof d.look === 'object') now.look = d.look;
  if (/^\d+x\d+$/.test(d.frame)) now.frame = d.frame;
  if (/^\d+\/\d+$/.test(d.fps)) now.fps = d.fps;
};
const keep = () => { try { localStorage.setItem('salita', JSON.stringify(remember())); } catch {} };

/* ---------- words ---------- */

let words = [];
const cardsFor = new Map();
const lookOf = (id) => (now.look[id] ||= { colors: {}, size: 1, y: 0.62, max: STYLES[id].words });
function setWords() {
  words = now.timed || ENGINE.wordsFromText(now.text.trim() || START, now.speed);
  cardsFor.clear();
  $('timing').textContent = now.timed ? now.how : 'Timing is guessed from the length of each word. For a real video, load its subtitles or tap along.';
  $('auto').hidden = !now.timed;
  $('speed').disabled = !!now.timed;
  $('speedout').textContent = now.timed ? '' : `${now.speed.toFixed(1)} words a second`;
  keep();
}
const cards = (id) => {
  if (!cardsFor.has(id)) cardsFor.set(id, ENGINE.makeCards(words, lookOf(id).max));
  return cardsFor.get(id);
};
function setTimed(list, how) {
  now.timed = list; now.how = how;
  now.text = list.map((w) => w.text).join(' ');
  $('text').value = $('text2').value = now.text;
  setWords();
}
const typed = (e) => {
  now.text = e.target.value;
  (e.target.id === 'text' ? $('text2') : $('text')).value = now.text;
  // fixing a spelling keeps the timing you loaded; adding or removing words goes back to a guess
  const list = now.text.trim().split(/\s+/);
  if (now.timed && list.length === now.timed.length) now.timed = now.timed.map((w, i) => ({ ...w, text: list[i] }));
  else now.timed = null;
  setWords();
};

/* ---------- the wall ---------- */

const seen = new Set();
const tiles = IDS.map((id, i) => {
  const b = document.createElement('button'), c = newCanvas(10, 10), s = document.createElement('span');
  b.type = 'button'; b.id = 'tile-' + id; b.style.background = BACK[(i + Math.floor(i / 5) * 2) % 5];
  s.textContent = STYLES[id].name;
  b.append(c, s);
  b.onclick = () => { location.hash = id; };
  $('tiles').append(b);
  const t = { id, b, c, frame: ENGINE.makePlayer(c.getContext('2d'), STYLES[id], newCanvas) };
  return t;
});
const byTile = new Map(tiles.map((t) => [t.b, t]));
const watch = new IntersectionObserver((list) => list.forEach((e) => { const t = byTile.get(e.target); e.isIntersecting ? seen.add(t) : seen.delete(t); }), { rootMargin: '80px' });
tiles.forEach((t) => watch.observe(t.b));

function drawTile(t, clock) {
  const px = Math.round(t.b.clientWidth * Math.min(1.5, devicePixelRatio || 1));
  if (!px) return;
  if (t.c.width !== px) t.c.width = t.c.height = px;
  const list = cards(t.id), len = ENGINE.lengthOf(list);
  t.frame(list, len ? clock % len : 0, { width: px, height: px, y: 0.47, unit: px * 0.98 });
}

/* ---------- the workbench ---------- */

const big = $('big'), clip = $('clip');
let player = null, at = 0, hasClip = false;
const size = () => now.frame.split('x').map(Number);
const lengthNow = () => ENGINE.lengthOf(cards(now.id));

function open(id) {
  now.id = STYLES[id] ? id : null;
  $('wall').hidden = !!now.id;
  $('bench').hidden = !now.id;
  $('lede').hidden = !!now.id;
  if (!now.id) { clip.pause(); return; }
  const s = STYLES[id], l = lookOf(id);
  $('name').textContent = s.name;
  $('about').textContent = s.about;
  $('code').textContent = SOURCES[id];
  $('size').value = l.size; $('y').value = l.y; $('max').value = l.max;
  $('colors').replaceChildren(...Object.entries(s.colors).map(([k, v]) => {
    const lab = document.createElement('label'), inp = document.createElement('input');
    lab.htmlFor = inp.id = 'color-' + k; inp.type = 'color'; inp.value = l.colors[k] || v;
    inp.oninput = () => { l.colors[k] = inp.value; keep(); };
    lab.append(k, inp);
    return lab;
  }));
  player = ENGINE.makePlayer(big.getContext('2d'), s, newCanvas);
  at = 0;
  if (hasClip) clip.currentTime = 0;
  shape();
  scrollTo(0, 0);
}
function shape() {
  const [w, h] = size();
  $('stage').style.setProperty('--r', w / h);
  big.width = Math.round(w / 2); big.height = Math.round(h / 2);
}
const options = (w, h) => { const l = lookOf(now.id); return { width: w, height: h, y: l.y, size: l.size, colors: l.colors }; };
const setPlaying = (on) => {
  now.playing = on;
  $('go').textContent = $('still').textContent = on ? 'Pause' : 'Play';
  if (hasClip && now.id) on ? clip.play().catch(() => {}) : clip.pause();
};

let last = 0, wallClock = 0, shown = 0;
function tick(ms) {
  requestAnimationFrame(tick);
  if (ms - shown < 30) return;               // about 30 pictures a second is enough
  const dt = Math.min(0.1, (ms - last) / 1000);
  last = shown = ms;
  if (busy) return;
  if (!now.id) {
    if (now.playing) wallClock += dt;
    seen.forEach((t) => drawTile(t, wallClock + 0.9));
    return;
  }
  const len = hasClip && clip.duration ? clip.duration : lengthNow();
  if (hasClip) at = clip.currentTime;
  else if (now.playing) at = len ? (at + dt) % len : 0;
  player(cards(now.id), at, options(big.width, big.height));
  if (document.activeElement !== $('seek')) $('seek').value = len ? (at / len) * 1000 : 0;
}

/* ---------- tapping words to a clip ---------- */

let taps = null;
function tapStart() {
  taps = [];
  clip.currentTime = 0;
  setPlaying(true);
  $('tap').classList.add('on');
  tapShow();
}
const tapList = () => now.text.trim().split(/\s+/).filter(Boolean);
function tapShow() { $('tap').textContent = tapList()[taps.length] ?? ''; }
function tapWord() {
  taps.push(clip.currentTime);
  if (taps.length >= tapList().length) tapEnd(); else tapShow();
}
function tapEnd() {
  const list = tapList(), marks = taps;
  taps = null;
  $('tap').classList.remove('on');
  $('tap').textContent = 'Tap the words to my clip';
  if (marks.length < list.length) return void ($('taphelp').textContent = `The clip ended after ${marks.length} of ${list.length} words, so nothing changed. Try again from the start.`);
  setTimed(list.map((text, i) => ({ text, start: marks[i], end: Math.min(marks[i + 1] ?? marks[i] + 0.5, marks[i] + 0.8) })), 'Timed by your taps.');
  clip.currentTime = 0;
}

/* ---------- saving ---------- */

let busy = false, halt = false;
const say = (s) => { $('note').textContent = s; };
async function give(name, pieces, type) {
  const blob = new Blob(pieces, { type });
  if (inClaude) {
    const d = await claude.use('downloads');
    if (!d) return say('Saving is not available in this view. Open the downloaded copy of this page instead.');
    try { await d.save({ filename: name, data: blob }); say(`Saved ${name}.`); }
    catch (e) { say(e?.code === 'declined' ? 'Not saved.' : 'It could not be saved here. Open the downloaded copy of this page instead.'); }
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  say(`Saved ${name}.`);
}
async function make(kind) {
  if (busy) return;
  busy = true; halt = false;
  clip.pause();
  const [w, h] = size(), rate = now.fps.split('/').map(Number), id = now.id;
  const canvas = newCanvas(w, h), ctx = canvas.getContext('2d', { willReadFrequently: true });
  const draw = ENGINE.makePlayer(ctx, STYLES[id], newCanvas), list = cards(id), o = options(w, h);
  const total = Math.max(1, Math.ceil((ENGINE.lengthOf(list) * rate[0]) / rate[1]));
  $('stop').hidden = $('bar').hidden = false;
  $('zip').disabled = $('mov').disabled = true;
  try {
    const out = kind === 'mov' ? SAVE.movWriter(w, h, rate) : [];
    let before = null, png = null;
    for (let i = 0; i < total && !halt; i++) {
      draw(list, (i * rate[1]) / rate[0], o);
      const d = ctx.getImageData(0, 0, w, h);
      if (kind === 'mov') out.add(d.data);
      else {
        const px = new Uint32Array(d.data.buffer);
        // many frames are held still, so only make a new picture when something changed
        if (!before || !px.every((v, k) => v === before[k]))
          png = new Uint8Array(await (await new Promise((r) => canvas.toBlob(r, 'image/png'))).arrayBuffer());
        before = px;
        out.push({ name: `salita-${id}/${id}_${String(i + 1).padStart(5, '0')}.png`, bytes: png });
      }
      if (i % 4 === 0) {
        $('bar').value = i / total;
        say(`Making frame ${i + 1} of ${total}`);
        await new Promise((r) => setTimeout(r));
      }
    }
    if (halt) say('Stopped. Nothing was saved.');
    else if (kind === 'mov') await give(`salita-${id}.mov`, out.finish(), 'video/quicktime');
    else await give(`salita-${id}.zip`, SAVE.zip(out), 'application/zip');
  } catch (e) {
    say(`That didn't work: ${e.message}. A shorter line or a smaller frame may help.`);
  }
  $('stop').hidden = $('bar').hidden = true;
  $('zip').disabled = $('mov').disabled = false;
  busy = false;
}

/* ---------- wiring ---------- */

$('text').oninput = $('text2').oninput = typed;
$('speed').oninput = () => { now.speed = +$('speed').value; setWords(); };
$('auto').onclick = () => { now.timed = null; setWords(); };
$('still').onclick = $('go').onclick = () => setPlaying(!now.playing);
$('back').onclick = () => { location.hash = ''; };
$('seek').oninput = () => {
  setPlaying(false);
  const len = hasClip && clip.duration ? clip.duration : lengthNow();
  at = ($('seek').value / 1000) * len;
  if (hasClip) clip.currentTime = at;
};
$('size').oninput = () => { lookOf(now.id).size = +$('size').value; keep(); };
$('y').oninput = () => { lookOf(now.id).y = +$('y').value; keep(); };
$('max').onchange = () => { const l = lookOf(now.id); l.max = Math.min(12, Math.max(1, Math.round(+$('max').value) || 1)); $('max').value = l.max; cardsFor.delete(now.id); keep(); };
$('reset').onclick = () => { delete now.look[now.id]; cardsFor.delete(now.id); const keepAt = scrollY; open(now.id); scrollTo(0, keepAt); keep(); };
$('frame').onchange = () => { now.frame = $('frame').value; shape(); keep(); };
$('fps').onchange = () => { now.fps = $('fps').value; keep(); };
$('zip').onclick = () => make('zip');
$('mov').onclick = () => make('mov');
$('stop').onclick = () => { halt = true; };
$('copy').onclick = () => navigator.clipboard.writeText(SOURCES[now.id]).then(() => { $('copy').textContent = 'Copied'; setTimeout(() => { $('copy').textContent = 'Copy'; }, 1500); }, () => { $('copy').textContent = 'Select the text to copy it'; });
$('subs').onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const text = await f.text();
    const list = /\.json$/i.test(f.name) ? ENGINE.wordsFromJson(text) : ENGINE.wordsFromSubtitles(text);
    if (!list.length) throw 0;
    setTimed(list, `${list.length} words, timed from ${f.name}.`);
  } catch { $('timing').textContent = `No timed words found in ${f.name}. It should be an .srt or .vtt file, or a .json with a start and end for each word.`; }
};
$('video').onchange = (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  if (clip.src) URL.revokeObjectURL(clip.src);
  clip.src = URL.createObjectURL(f);
  clip.hidden = false; hasClip = true;
  $('tapbox').hidden = false;
  setPlaying(true);
};
clip.onerror = () => { if (!clip.src) return; hasClip = false; clip.hidden = true; $('tapbox').hidden = true; $('timing').textContent = 'This browser cannot play that clip. An .mp4 usually works.'; };
clip.onended = () => { if (taps) tapEnd(); else if (now.id && now.playing) { clip.currentTime = 0; clip.play().catch(() => {}); } };
$('tap').onclick = () => { if (taps) tapWord(); else tapStart(); };
addEventListener('keydown', (e) => { if (taps && e.code === 'Space') { e.preventDefault(); if (!e.repeat) tapWord(); } });
addEventListener('keyup', (e) => { if (taps && e.code === 'Space') e.preventDefault(); });
addEventListener('hashchange', () => open(location.hash.slice(1)));
if (inClaude) { $('mov').hidden = true; $('movnote').hidden = false; }

async function begin(saved) {
  try { restore(JSON.parse(localStorage.getItem('salita'))); } catch {}
  restore(saved);
  $('text').value = $('text2').value = now.text;
  $('speed').value = now.speed; $('frame').value = now.frame; $('fps').value = now.fps;
  setPlaying(now.playing);
  await Promise.all(FONTS.map(async (f) => {
    const bytes = Uint8Array.from(atob(f.data), (c) => c.charCodeAt(0));
    document.fonts.add(await new FontFace(f.name, bytes.buffer, { weight: f.weight }).load());
  }));
  setWords();
  open(location.hash.slice(1));
  requestAnimationFrame(tick);
}
self.claude?.hot?.snapshot(remember);
self.claude?.hot?.ready ? self.claude.hot.ready(begin) : begin(self.claude?.hot?.data);
