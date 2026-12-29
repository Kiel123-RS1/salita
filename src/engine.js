// Salita engine: turns words + time into a picture.
// A style only has to answer one question: "what does this caption look like at second t?"
// Everything here also runs in Node (see tools/), so the checks draw exactly what the page draws.

export const UNIT = 1080; // styles draw in a space 1080 wide, with (0,0) in the middle of the caption
export const SAFE = 900;  // keep text inside 900 of those 1080

/* ---------- words and timing ---------- */

const PAUSE = { ',': 0.16, ';': 0.2, ':': 0.2, '.': 0.42, '!': 0.42, '?': 0.42, '…': 0.45, '—': 0.2 };
const tail = (w) => w.replace(/["'”’)\]]+$/, '').slice(-1);
const weigh = (w) => 1 + Math.min(12, w.replace(/[^\p{L}\p{N}]/gu, '').length) * 0.28;

// Typed text has no timing, so guess it: long words take longer, punctuation makes a pause.
export function wordsFromText(text, perSecond = 2.6) {
  const out = [];
  let t = 0.2;
  for (const line of text.split(/\n+/)) {
    const list = line.trim().split(/\s+/).filter(Boolean);
    for (const w of list) {
      const d = weigh(w) / 2.3 / perSecond;
      out.push({ text: w, start: t, end: t + d });
      t += d + (PAUSE[tail(w)] || 0);
    }
    if (list.length) { out[out.length - 1].stop = true; t += 0.15; }
  }
  return out;
}

const clock = (s) => {
  const p = s.trim().replace(',', '.').split(':').map(Number);
  return p.reduce((a, b) => a * 60 + b, 0);
};

// .srt and .vtt give a time per line. Inside a line, share the time out by word length.
export function wordsFromSubtitles(text) {
  const out = [];
  const re = /((?:\d+:)?\d+:\d+[.,]\d+)\s*-->\s*((?:\d+:)?\d+:\d+[.,]\d+)[^\n]*\n([\s\S]*?)(?=\n\s*\n|$)/g;
  for (const m of text.replace(/\r/g, '').matchAll(re)) {
    const a = clock(m[1]), b = clock(m[2]);
    const list = m[3].replace(/<[^>]+>|\{[^}]*\}/g, '').trim().split(/\s+/).filter(Boolean);
    const sum = list.reduce((s, w) => s + weigh(w), 0);
    let t = a;
    list.forEach((w, i) => {
      const d = ((b - a) * weigh(w)) / sum;
      out.push({ text: w, start: t, end: t + d, stop: i === list.length - 1 });
      t += d;
    });
  }
  return out;
}

// Whisper-style JSON: anything holding a list of {word|text, start, end}.
export function wordsFromJson(text) {
  const out = [];
  (function walk(o) {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== 'object') return;
    const w = o.word ?? (o.words || o.segments ? null : o.text);
    if (typeof w === 'string' && Number.isFinite(o.start) && Number.isFinite(o.end) && !/\s/.test(w.trim()) && w.trim())
      return void out.push({ text: w.trim(), start: o.start, end: o.end });
    Object.values(o).forEach(walk);
  })(JSON.parse(text));
  return out.sort((a, b) => a.start - b.start);
}

// Cut the words into cards: what is on screen together. Breaks at full stops and long pauses,
// then splits evenly, so a card never ends with one lonely word when it could be avoided.
export function makeCards(words, max) {
  const runs = [];
  let run = [];
  words.forEach((w, i) => {
    run.push(w);
    const n = words[i + 1];
    if (!n || w.stop || /[.!?…]/.test(tail(w.text)) || n.start - w.end > 0.5) { runs.push(run); run = []; }
  });
  const cards = [];
  for (const r of runs) {
    const parts = Math.ceil(r.length / max);
    for (let p = 0; p < parts; p++) {
      const list = r.slice(Math.round((p * r.length) / parts), Math.round(((p + 1) * r.length) / parts));
      cards.push({ words: list.map((w, i) => ({ ...w, i })), start: list[0].start });
    }
  }
  let k = 0;
  cards.forEach((c, i) => {
    c.index = i;
    c.prev = cards[i - 1] || null;
    c.words.forEach((w) => { w.n = k++; });
    const last = c.words[c.words.length - 1].end;
    const next = cards[i + 1]?.start ?? Infinity;
    c.end = next - last < 0.7 ? next : last + 0.5;
  });
  return cards;
}

export const lengthOf = (cards) => (cards.length ? cards[cards.length - 1].end + 0.2 : 0);

/* ---------- the kit handed to every style ---------- */

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export function makeKit(ctx, newCanvas, scale) {
  const store = new Map();
  const kit = {
    SAFE,
    clamp,
    // 0 before a, 1 after a+d, straight line between
    ramp: (t, a, d) => clamp((t - a) / d),
    mix: (a, b, k) => a + (b - a) * k,
    // hold time still between steps: step(t, 12) moves like animation drawn on twos
    step: (t, perSecond) => Math.floor(t * perSecond + 1e-6) / perSecond,
    // whole frames (at 30 a second) since a moment. Below 0 means it hasn't happened yet.
    frames: (t, since) => Math.floor((t - since) * 30 + 1e-4),
    // steady "random" number from 0 to 1. Same inputs, same answer, so every render matches.
    rand: (...k) => {
      let h = 2166136261;
      for (const c of k.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
      h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15;
      return (h >>> 0) / 4294967296;
    },
    // which word is being said now (0 until the first one starts)
    now: (card, t) => { let k = 0; card.words.forEach((w, i) => { if (t >= w.start - 1e-4) k = i; }); return k; },
    said: (w, t) => t >= w.start - 1e-4,
    font: (family, size, weight = '') => { ctx.font = `${weight} ${size}px "${family}"`.trim(); },
    width: (text) => ctx.measureText(text).width,
    // biggest size, up to max, at which the text is no wider than w
    fit: (text, family, w, max, weight = '') => {
      kit.font(family, 100, weight);
      return Math.min(max, (w / Math.max(1, ctx.measureText(text).width)) * 100);
    },
    // Break words into centred lines. Gives each word x (left), y (baseline), w and line.
    lines: (words, { family, size, weight = '', max = SAFE, gap = 0.26, leading = 1.12, text = (w) => w.text, align = 'center' }) => {
      const widest = words.reduce((a, w) => (kit.font(family, size, weight), Math.max(a, kit.width(text(w)))), 0);
      if (widest > max) size *= max / widest;
      kit.font(family, size, weight);
      const g = size * gap;
      const all = words.map((w) => ({ word: w, text: text(w), w: kit.width(text(w)) }));
      const breakAt = (limit) => {
        const rows = [[]];
        let x = 0;
        for (const b of all) {
          if (x && x + b.w > limit) { rows.push([]); x = 0; }
          rows[rows.length - 1].push(b);
          x += b.w + g;
        }
        return rows;
      };
      // same number of lines, but as even as they can be
      let rows = breakAt(max + 0.01), limit = max;
      while (limit > 80) {
        const tighter = breakAt((limit -= 12));
        if (tighter.length > rows.length || tighter.flat().some((b) => b.w > limit)) break;
        rows = tighter;
      }
      const h = size * leading;
      rows.forEach((row, r) => {
        const rw = row.reduce((a, b) => a + b.w + g, -g);
        let at = align === 'left' ? -max / 2 : -rw / 2;
        row.forEach((b) => { b.x = at; b.line = r; b.y = (r - (rows.length - 1) / 2) * h + size * 0.35; at += b.w + g; });
        row.width = rw;
      });
      return { boxes: rows.flat(), rows, size, leading: h };
    },
    // Paint something once and keep it, for textures and cut-outs. Paint with (0,0) at the top left.
    layer: (key, w, h, paint) => {
      if (store.has(key)) { const l = store.get(key); store.delete(key); store.set(key, l); return l; }
      const c = newCanvas(Math.max(1, Math.ceil(w * scale)), Math.max(1, Math.ceil(h * scale)));
      const g = c.getContext('2d');
      g.scale(scale, scale);
      paint(g);
      const l = { image: c, w: c.width / scale, h: c.height / scale };
      store.set(key, l);
      if (store.size > 160) store.delete(store.keys().next().value);
      return l;
    },
    put: (l, x, y) => ctx.drawImage(l.image, x, y, l.w, l.h),
    // small dot grid with no scaling, for reading letter shapes pixel by pixel
    pixels: (key, w, h, paint) => {
      const k = 'px' + key;
      if (!store.has(k)) {
        const c = newCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
        paint(g);
        store.set(k, g.getImageData(0, 0, w, h));
      }
      return store.get(k);
    },
  };
  return kit;
}

/* ---------- drawing one frame ---------- */

export function makePlayer(ctx, style, newCanvas) {
  let kit = null, was = 0;
  // o: {width, height, y (0 top to 1 bottom), size (1 = as designed), colors, unit (pixels for 1080 units)}
  return function frame(cards, t, o) {
    const s = ((o.unit || Math.min(o.width, o.height)) / UNIT) * (o.size || 1);
    if (!kit || s !== was) { kit = makeKit(ctx, newCanvas, s); was = s; }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!o.keep) ctx.clearRect(0, 0, o.width, o.height);
    const card = cards.find((c) => t >= c.start - 1e-4 && t < c.end - 1e-4);
    if (!card) return false;
    ctx.save();
    ctx.setTransform(s, 0, 0, s, o.width / 2, o.height * (o.y ?? 0.62));
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    style.draw({ ctx, card, cards, t, colors: { ...style.colors, ...o.colors }, kit });
    ctx.restore();
    return true;
  };
}
