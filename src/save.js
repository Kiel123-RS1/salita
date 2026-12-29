// Writes the files people download. No libraries: a .zip of PNG pictures, and a .mov that keeps
// the see-through background (QuickTime Animation, 32-bit, every pixel kept exactly).

const te = new TextEncoder();
const join = (parts) => {
  const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
};

/* ---------- zip, stored without compression because PNG is already compressed ---------- */

const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
const crc = (b) => {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = TABLE[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const le = (...f) => {
  const a = [];
  for (const [v, n] of f) for (let i = 0; i < n; i++) a.push((v / 2 ** (8 * i)) & 255);
  return Uint8Array.from(a);
};

// files: [{name, bytes}]. Gives the pieces, ready for new Blob(pieces).
export function zip(files) {
  const body = [], index = [];
  let at = 0;
  for (const f of files) {
    const name = te.encode(f.name), sum = crc(f.bytes), n = f.bytes.length;
    const common = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x5c21, 2], [sum, 4], [n, 4], [n, 4], [name.length, 2], [0, 2]];
    const head = join([le([0x04034b50, 4], ...common), name]);
    index.push(join([le([0x02014b50, 4], [20, 2], ...common, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4]), name]));
    body.push(head, f.bytes);
    at += head.length + n;
  }
  const size = index.reduce((a, b) => a + b.length, 0);
  return [...body, ...index, le([0x06054b50, 4], [0, 4], [files.length, 2], [files.length, 2], [size, 4], [at, 4], [0, 2])];
}

/* ---------- mov ---------- */

const be = (n, v) => { const a = new Uint8Array(n); for (let i = n - 1; i >= 0; i--) { a[i] = v % 256; v = Math.floor(v / 256); } return a; };
const u32 = (v) => be(4, v), u16 = (v) => be(2, v), zero = (n) => new Uint8Array(n);
const box = (type, ...kids) => { const b = join(kids); return join([u32(b.length + 8), te.encode(type), b]); };
const MATRIX = join([0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000].map(u32));

// One frame. now/before are Uint32Array views of canvas pixels. before = null makes a full frame.
function packFrame(now, before, w, h) {
  let top = 0, bottom = h;
  if (before) {
    const same = (y) => { for (let i = y * w, e = i + w; i < e; i++) if (now[i] !== before[i]) return false; return true; };
    while (top < h && same(top)) top++;
    while (bottom > top && same(bottom - 1)) bottom--;
  }
  let out = new Uint8Array(65536), o = 0;
  const room = (n) => { if (o + n > out.length) { const b = new Uint8Array(out.length * 2 + n); b.set(out); out = b; } };
  const px = (p) => { out[o++] = p >>> 24; out[o++] = p & 255; out[o++] = (p >>> 8) & 255; out[o++] = (p >>> 16) & 255; };
  room(14); o = 4;
  if (before) { out[o++] = 0; out[o++] = 8; for (const v of [top, 0, bottom - top, 0]) { out[o++] = v >> 8; out[o++] = v & 255; } }
  else { out[o++] = 0; out[o++] = 0; }
  for (let y = top; y < bottom; y++) {
    room(w * 5 + 16);
    let x = 0;
    const r = y * w;
    const skip = () => {
      let n = 0;
      if (before) while (x + n < w && now[r + x + n] === before[r + x + n]) n++;
      return n;
    };
    let n = skip();
    if (n < w) {
      let k = Math.min(n, 254);
      out[o++] = k + 1; x += k; n -= k;
      while (x < w) {
        while (n > 0) { k = Math.min(n, 254); out[o++] = 0; out[o++] = k + 1; x += k; n -= k; }
        const p = now[r + x];
        let run = 1;
        while (run < 128 && x + run < w && now[r + x + run] === p) run++;
        if (run > 1) { out[o++] = 256 - run; px(p); x += run; }
        else {
          const mark = o++;
          let c = 0;
          while (c < 127 && x < w) {
            const q = now[r + x];
            if (x + 1 < w && now[r + x + 1] === q) break;
            if (before && q === before[r + x]) break;
            px(q); x++; c++;
          }
          if (!c) { px(p); x++; c = 1; }
          out[mark] = c;
        }
        if (x < w) { n = skip(); if (n === w - x) break; if (n < 3) n = 0; }
      }
      out[o++] = 255;
    } else { out[o++] = 1; out[o++] = 255; }
  }
  out.set(u32(o), 0);
  return out.slice(0, o);
}

// rate: [30, 1] or [30000, 1001]. Call add(pixels) for each frame, then finish().
export function movWriter(w, h, rate) {
  const frames = [], keys = [];
  let last = null;
  return {
    add(rgba) {
      const now = new Uint32Array(rgba.buffer.slice(rgba.byteOffset, rgba.byteOffset + rgba.byteLength));
      const key = frames.length % 60 === 0;
      if (key) keys.push(frames.length + 1);
      frames.push(packFrame(now, key ? null : last, w, h));
      last = now;
    },
    finish() {
      const [ts, step] = rate, n = frames.length, dur = n * step;
      const ftyp = box('ftyp', te.encode('qt  '), u32(0x20050300), te.encode('qt  '));
      const total = frames.reduce((a, f) => a + f.length, 0);
      const head = join([u32(total + 8), te.encode('mdat')]);
      let at = ftyp.length + head.length;
      const offsets = frames.map((f) => { const p = at; at += f.length; return u32(p); });
      const name = 'Animation';
      const entry = box('rle ', zero(6), u16(1), zero(4), te.encode('SLTA'), u32(0), u32(1023), u16(w), u16(h),
        u32(0x480000), u32(0x480000), u32(0), u16(1), Uint8Array.of(name.length), te.encode(name), zero(31 - name.length), u16(32), u16(65535),
        box('colr', te.encode('nclc'), u16(1), u16(1), u16(1)));
      const stbl = box('stbl',
        box('stsd', u32(0), u32(1), entry),
        box('stts', u32(0), u32(1), u32(n), u32(step)),
        box('stss', u32(0), u32(keys.length), ...keys.map(u32)),
        box('stsc', u32(0), u32(1), u32(1), u32(1), u32(1)),
        box('stsz', u32(0), u32(0), u32(n), ...frames.map((f) => u32(f.length))),
        box('stco', u32(0), u32(n), ...offsets));
      const hdlr = (a, b, c) => box('hdlr', u32(0), te.encode(a), te.encode(b), zero(12), Uint8Array.of(c.length), te.encode(c));
      const moov = box('moov',
        box('mvhd', u32(0), u32(0), u32(0), u32(ts), u32(dur), u32(0x10000), u16(0x100), zero(10), MATRIX, zero(24), u32(2)),
        box('trak',
          box('tkhd', u32(0xf), u32(0), u32(0), u32(1), u32(0), u32(dur), zero(8), u16(0), u16(0), u16(0), u16(0), MATRIX, u32(w * 65536), u32(h * 65536)),
          box('mdia',
            box('mdhd', u32(0), u32(0), u32(0), u32(ts), u32(dur), u16(0), u16(0)),
            hdlr('mhlr', 'vide', 'Salita'),
            box('minf',
              box('vmhd', u32(1), u16(0x40), u16(0x8000), u16(0x8000), u16(0x8000)),
              hdlr('dhlr', 'url ', 'Data'),
              box('dinf', box('dref', u32(0), u32(1), box('url ', u32(1)))),
              stbl))));
      return [ftyp, head, ...frames, moov];
    },
  };
}
