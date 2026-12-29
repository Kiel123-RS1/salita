// Poster type that builds from below. Each word is as wide as the one above it, so short words are
// huge. A new one shoves the whole pile up, hard at first and then dragging to a stop.
const WIDE = 800, GAP = 36, TALL = 740;

export default {
  name: 'Stack',
  author: 'Kiel',
  about: 'Every word fills the same width and shoves the pile up from underneath.',
  fonts: ['Alfa Slab One'],
  words: 4,
  colors: { text: '#fff7e8', now: '#ffb000', shade: '#1a120c' },
  draw({ ctx, card, t, colors, kit }) {
    const cap = 0.72;
    const rows = card.words.map((w) => {
      const text = w.text.toUpperCase().replace(/[,.]+$/, '');
      kit.font('Alfa Slab One', 100);
      const wide = kit.width(text), size = Math.min(290, (WIDE / wide) * 100);
      return { w, text, size, sx: WIDE / ((wide * size) / 100), h: size * cap + GAP };
    });
    // a tall pile is made a little smaller, so nothing is ever cut off at the top
    const k = Math.min(1, TALL / rows.reduce((a, r) => a + r.h, 0));
    ctx.beginPath(); ctx.rect(-540, -TALL / 2 - 14, 1080, TALL + 28); ctx.clip();
    ctx.translate(0, (TALL / 2) * (1 - k)); ctx.scale(k, k);
    const said = rows.filter((r) => kit.said(r.w, t));
    if (!said.length) return;
    const f = kit.frames(t, said[said.length - 1].w.start);
    const shove = [0.42, 0.74, 0.92, 0.985][f] ?? 1;
    let y = TALL / 2 + (1 - shove) * said[said.length - 1].h;
    for (let i = said.length - 1; i >= 0; i--) {
      const r = said[i], sx = Math.min(r.sx, 1.9);
      ctx.save();
      ctx.translate(-(WIDE / r.sx) * sx / 2, y - GAP / 2); ctx.scale(sx, 1);
      kit.font('Alfa Slab One', r.size);
      ctx.fillStyle = ctx.strokeStyle = colors.shade; ctx.lineWidth = 10;
      ctx.strokeText(r.text, 0, 0); ctx.fillText(r.text, 5, 8);
      ctx.fillStyle = i === said.length - 1 ? colors.now : colors.text;
      ctx.fillText(r.text, 0, 0);
      ctx.restore();
      y -= r.h;
    }
  },
};
