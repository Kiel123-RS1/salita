// Two inks on a cheap press. They land a few frames apart and never line up. The word being said
// keeps slipping, then dries wherever it happened to be.
export default {
  name: 'Misprint',
  author: 'Kiel',
  about: 'Two inks that land separately and never line up, with a coarse dot fill.',
  fonts: ['Shrikhand'],
  words: 3,
  colors: { first: '#ff4f79', second: '#1c4fd6', paper: '#fffaf0' },
  draw({ ctx, card, t, colors, kit }) {
    const now = kit.now(card, t);
    card.words.forEach((w, i) => {
      if (!kit.said(w, t)) return;
      const f = kit.frames(t, w.start), size = kit.fit(w.text, 'Shrikhand', 790, 196);
      kit.font('Shrikhand', size);
      const lay = size / 196; // small words slip less, or they could not be read
      const wide = kit.width(w.text), W = wide + 80, H = size * 1.5;
      const next = card.words[i + 1], slip = Math.floor((Math.min(t, next ? next.start : t) - w.start) * 5);
      const off = (s, a) => (kit.rand(card.index, i, slip, s) - 0.5) * a * lay;
      const y = (i - (card.words.length - 1) / 2) * 186;
      const ink = (key, color, dots) => kit.layer(`${key}${card.index}.${i}${color}`, W, H, (g) => {
        g.font = `${size}px "Shrikhand"`; g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = color;
        if (key === 'paper') { g.lineWidth = 34; g.strokeText(w.text, 40, H * 0.68); }
        g.fillText(w.text, 40, H * 0.68);
        if (!dots) return;
        g.globalCompositeOperation = 'destination-out';
        for (let r = 0; r * 10 < H; r++) for (let c = 0; c * 10 < W; c++) {
          const k = kit.clamp((r * 10 - H * 0.3) / (H * 0.5));
          g.beginPath(); g.arc(c * 10 + (r % 2) * 5, r * 10, 0.6 + k * 5.2, 0, 7); g.fill();
        }
      });
      const x = -W / 2 + (kit.rand(card.index, i, 'x') - 0.5) * 60;
      ctx.save();
      ctx.translate(0, y); ctx.rotate(-0.045);
      kit.put(ink('paper', colors.paper), x, -H / 2);
      kit.put(ink('one', colors.first), x - 7 * lay + off('ax', 15), -H / 2 + 4 * lay + off('ay', 12));
      if (f >= 3) {
        ctx.globalCompositeOperation = 'multiply';
        kit.put(ink('two', colors.second, true), x + 8 * lay + off('bx', 17), -H / 2 - 5 * lay + off('by', 13));
      }
      ctx.restore();
    });
  },
};
