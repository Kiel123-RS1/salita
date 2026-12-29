// A clipping with the whole sentence already printed. The marker drags through it as it is read,
// slow at the start of a word and quick through the middle, the way a hand does it.
export default {
  name: 'Highlighter',
  author: 'Kiel',
  about: 'The sentence is already printed. A marker drags through it as each word is said.',
  fonts: ['PT Serif'],
  words: 7,
  colors: { paper: '#fbfaf5', ink: '#191817', marker: '#ffe14a' },
  draw({ ctx, card, t, colors, kit }) {
    const L = kit.lines(card.words, { family: 'PT Serif', size: 92, max: 850, leading: 1.42 });
    const pad = 26, h = L.size * 1.36;
    L.rows.forEach((row, r) => {
      const y = (r - (L.rows.length - 1) / 2) * L.leading;
      const lean = (kit.rand(card.index, r, 'lean') - 0.5) * 0.012;
      ctx.save();
      ctx.translate((kit.rand(card.index, r, 'slip') - 0.5) * 26, y);
      ctx.rotate(lean);
      const x0 = -row.width / 2 - pad, x1 = row.width / 2 + pad;
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      ctx.fillRect(x0 + 5, -h / 2 + 8, x1 - x0, h);
      ctx.fillStyle = colors.paper;
      ctx.fillRect(x0, -h / 2, x1 - x0, h);
      // how far the marker has got on this line
      let to = null;
      row.forEach((b) => {
        if (!kit.said(b.word, t)) return;
        const k = kit.clamp((t - b.word.start) / Math.min(0.32, (b.word.end - b.word.start) * 0.9));
        const hand = k * k * (3 - 2 * k);
        to = b.x + b.w * hand + 10;
      });
      if (to !== null) {
        const a = row[0].x - 14, top = -L.size * 0.44, bot = L.size * 0.46;
        const edge = (k, s) => (kit.rand(card.index, r, k, s) - 0.5) * 9;
        const stroke = (dy, alpha) => {
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.moveTo(a - 6, bot + dy); ctx.lineTo(a + 5, top + dy + 5);
          for (let x = a + 60, k = 0; x < to - 20; x += 60, k++) ctx.lineTo(x, top + dy + edge(k, 't') * 0.5);
          ctx.lineTo(to + 8, top + dy); ctx.lineTo(to - 5, bot + dy + 2);
          for (let x = Math.floor((to - a) / 60) * 60 + a, k = 0; x > a + 30; x -= 60, k++) ctx.lineTo(x, bot + dy + edge(Math.round(x), 'b') * 0.5);
          ctx.closePath(); ctx.fill();
        };
        ctx.fillStyle = colors.marker;
        stroke(0, 1);
        ctx.fillStyle = 'rgba(190,140,0,1)';
        ctx.globalAlpha = 0.12;                      // ink pools where the pen stops
        ctx.fillRect(to - 13, top + 4, 11, bot - top - 6);
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = colors.ink;
      kit.font('PT Serif', L.size);
      row.forEach((b) => ctx.fillText(b.text, b.x, L.size * 0.33));
      ctx.restore();
    });
  },
};
