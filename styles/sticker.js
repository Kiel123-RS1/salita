// Die-cut stickers laid down from one edge. The part still in the air is folded over, so you see
// the back of the sticker until the last bit is pressed flat.
export default {
  name: 'Sticker',
  author: 'Kiel',
  about: 'Die-cut stickers pressed down from one side, with the back showing until they lie flat.',
  fonts: ['Chango'],
  words: 2,
  colors: { text: '#ff5a36', second: '#1f8a70', border: '#ffffff' },
  draw({ ctx, card, t, colors, kit }) {
    const list = card.words.map((w) => {
      const text = w.text.replace(/[,.]+$/, ''), size = kit.fit(text, 'Chango', 740, 158);
      kit.font('Chango', size);
      return { w, text, size, wide: kit.width(text) };
    });
    list.forEach((s, i) => {
      const f = kit.frames(t, s.w.start);
      if (f < 0) return;
      const W = s.wide + 110, H = s.size * 1.35 + 60, fill = (card.index + i) % 2 ? colors.second : colors.text;
      const paint = (g, face) => {
        g.lineJoin = 'round'; g.font = `${s.size}px "Chango"`;
        const x = 55, y = H / 2 + s.size * 0.34;
        g.strokeStyle = face ? colors.border : '#cfcac0'; g.fillStyle = g.strokeStyle; g.lineWidth = 54;
        g.strokeText(s.text, x, y); g.fillText(s.text, x, y);
        if (face) { g.fillStyle = fill; g.fillText(s.text, x, y); }
      };
      const key = `${card.index}.${i}${fill}${colors.border}`;
      const front = kit.layer('f' + key, W, H, (g) => paint(g, true)), back = kit.layer('b' + key, W, H, (g) => paint(g, false));
      const dark = kit.layer('d' + key, W, H, (g) => { paint(g, false); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); });
      ctx.save();
      ctx.translate((kit.rand(card.index, i, 'x') - 0.5) * 90, (i - (list.length - 1) / 2) * 205);
      ctx.rotate((kit.rand(card.index, i, 'a') - 0.5) * 0.17);
      // the pressed-down edge, frame by frame: a thumb pushing, with one hesitation
      const flat = [0.16, 0.4, 0.55, 0.62, 0.84, 1][f] ?? 1, x = W * flat, L = -W / 2, T = -H / 2;
      const part = (a, b, run) => { ctx.save(); ctx.beginPath(); ctx.rect(a, T - 40, b - a, H + 80); ctx.clip(); run(); ctx.restore(); };
      part(L - 20, L + x, () => { ctx.globalAlpha = 0.33; kit.put(dark, L + 5, T + 9); });
      part(L - 20, L + x, () => kit.put(front, L, T));
      if (flat < 1) {
        const curl = Math.min(W - x, 170);
        part(L + x - curl - 14, L + x, () => {
          ctx.globalAlpha = 0.25;
          ctx.translate(2 * (L + x) - 16, 0); ctx.scale(-1, 1); kit.put(dark, L, T + 10);
        });
        part(L + x - curl, L + x, () => {
          ctx.save(); ctx.translate(2 * (L + x), 0); ctx.scale(-1, 1); kit.put(back, L, T); ctx.restore();
        });
        ctx.restore(); return;
      }
      ctx.restore();
    });
  },
};
