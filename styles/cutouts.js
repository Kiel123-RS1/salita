// Letters cut from different magazines and pushed into place by hand, shot twelve pictures a second.
// Each piece gets three poses, and is nudged a hair now and then because hands are not steady.
const FACES = [['Anton', 1], ['PT Serif', 0.92], ['Chango', 0.72], ['Alfa Slab One', 0.82], ['Courier Prime', 1.1], ['Shrikhand', 0.9], ['Londrina Solid', 1.02]];
const PAPER = [['#f4f1e8', '#191919'], ['#d8332a', '#fff6e6'], ['#191919', '#f4f1e8'], ['#f2c12e', '#191919'], ['#2f5fa8', '#ffffff'], ['#e9c7bd', '#7a1f1a'], ['#ffffff', '#2b6b4a']];

export default {
  name: 'Cutouts',
  author: 'Kiel',
  about: 'Mixed letters cut from magazines, pushed into place in stop motion.',
  fonts: FACES.map((f) => f[0]),
  words: 3,
  colors: {},
  draw({ ctx, card, t, kit }) {
    const size = 128, shot = Math.floor(t * 12 + 1e-4);
    const rows = card.words.map((w) => {
      let x = 0;
      const bits = [...w.text.replace(/[,.]+$/, '')].map((ch, k) => {
        const r = (s) => kit.rand(card.index, w.i, k, s);
        const [face, m] = FACES[Math.floor(r('f') * FACES.length)], [bg, fg] = PAPER[Math.floor(r('p') * PAPER.length)];
        const c = r('case') > 0.45 ? ch.toUpperCase() : ch.toLowerCase();
        kit.font(face, size * m);
        const lw = kit.width(c), bit = { c, face, m, bg, fg, w: Math.max(78, lw + 34), x, r };
        x += bit.w - 7;
        return bit;
      });
      return { w, bits, wide: x };
    });
    const k = Math.min(1, ...rows.map((r) => kit.SAFE / r.wide)), high = 176 * k;
    rows.forEach((row, i) => {
      const y = (i - (rows.length - 1) / 2) * high;
      const since = shot - Math.floor(row.w.start * 12 + 1e-4);
      row.bits.forEach((b, n) => {
        const pose = since - Math.floor((n / row.bits.length) * 2.5);
        if (pose < 0) return;
        const off = pose === 0 ? 1 : pose === 1 ? 0.28 : 0;
        const nudge = kit.rand(Math.floor((shot + n * 3) / 7), n, i);
        ctx.save();
        ctx.translate((b.x + b.w / 2 - row.wide / 2) * k + off * (b.r('ox') - 0.5) * 170 + (nudge - 0.5) * 4, y + off * (50 + b.r('oy') * 90) + (b.r('y') - 0.5) * 16);
        ctx.rotate((b.r('a') - 0.5) * 0.2 + off * (b.r('oa') - 0.5) * 0.9 + (nudge - 0.5) * 0.025);
        ctx.scale(k, k);
        const h = 150 + b.r('h') * 18, e = (s) => (b.r(s) - 0.5) * 15;
        const shape = (dx, dy) => {
          ctx.beginPath();
          ctx.moveTo(-b.w / 2 + e(1) + dx, -h / 2 + e(2) + dy); ctx.lineTo(b.w / 2 + e(3) + dx, -h / 2 + e(4) + dy);
          ctx.lineTo(b.w / 2 + e(5) + dx, h / 2 + e(6) + dy); ctx.lineTo(-b.w / 2 + e(7) + dx, h / 2 + e(8) + dy); ctx.closePath();
        };
        ctx.fillStyle = 'rgba(0,0,0,.34)'; shape(4 + off * 9, 7 + off * 16); ctx.fill();
        ctx.fillStyle = b.bg; shape(0, 0); ctx.fill();
        ctx.fillStyle = b.fg;
        kit.font(b.face, size * b.m);
        ctx.fillText(b.c, -kit.width(b.c) / 2, size * 0.32);
        ctx.restore();
      });
    });
  },
};

