// The line is always the same width. When a word is said it puts on weight and its neighbours have
// to give up room for it. Nothing changes size, only thickness.
const LIGHT = 260, HEAVY = 900;

export default {
  name: 'Heavyweight',
  author: 'Kiel',
  about: 'The word being said gets heavier and squeezes its neighbours. The line never gets wider.',
  fonts: ['Epilogue'],
  words: 4,
  colors: { text: '#ffffff', shade: '#101010' },
  draw({ ctx, card, t, colors, kit }) {
    const size0 = 132, half = card.words.length > 2 ? Math.ceil(card.words.length / 2) : card.words.length;
    const rows = [card.words.slice(0, half), card.words.slice(half)].filter((r) => r.length);
    const load = (w) => {
      const up = kit.clamp((t - w.start + 0.05) / 0.1), down = kit.clamp((t - w.end) / 0.2);
      return kit.said({ start: w.start - 0.05 }, t) ? up * (1 - down * 0.72) : 0;
    };
    rows.forEach((row, r) => {
      // the size is set once, by the line with every word at its heaviest
      kit.font('Epilogue', size0, HEAVY);
      const most = row.reduce((a, w) => a + kit.width(w.text), 0) + (row.length - 1) * size0 * 0.24;
      const size = Math.min(size0 * 1.12, (size0 * 900) / most), gap = size * 0.24;
      const full = Math.min(900, (most * size) / size0);
      const bits = row.map((w) => {
        const k = load(w), weight = Math.round(kit.mix(LIGHT, HEAVY, k));
        kit.font('Epilogue', size, weight);
        return { w, k, weight, wide: kit.width(w.text) };
      });
      const loose = full - gap * (bits.length - 1), light = bits.reduce((a, b) => a + b.wide * (1 - b.k * 0.999), 0), heavy = bits.reduce((a, b) => a + b.wide * b.k * 0.999, 0);
      const give = (loose - heavy) / Math.max(1, light);
      let x = -full / 2;
      const y = (r - (rows.length - 1) / 2) * 158 + size * 0.34;
      bits.forEach((b) => {
        const sx = kit.clamp(b.k * 0.999 + give * (1 - b.k * 0.999), 0.6, 1.6);
        ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1);
        kit.font('Epilogue', size, b.weight);
        ctx.lineWidth = 11; ctx.strokeStyle = colors.shade; ctx.strokeText(b.w.text, 0, 0);
        ctx.fillStyle = colors.text; ctx.fillText(b.w.text, 0, 0);
        ctx.restore();
        x += b.wide * sx + gap;
      });
    });
  },
};
