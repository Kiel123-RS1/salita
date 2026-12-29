// Plain words, marked up by hand: a quick underline for each, a double loop round the one that
// matters. The marks are redrawn slightly wrong eight times a second, like drawn animation.
const main = (card) => card.words.reduce((a, w) => (w.text.length > a.text.length ? w : a)).i;

export default {
  name: 'Red Pen',
  author: 'Kiel',
  about: 'Words get underlined as they land, and the big one gets circled twice by hand.',
  fonts: ['IBM Plex Sans Condensed'],
  words: 4,
  colors: { text: '#ffffff', shade: '#111111', pen: '#ff3b2f' },
  draw({ ctx, card, t, colors, kit }) {
    const L = kit.lines(card.words, { family: 'IBM Plex Sans Condensed', size: 138, max: 830, gap: 0.42, leading: 1.5 });
    const big = main(card), boil = Math.floor(t * 8);
    const wob = (k, a) => (kit.rand(k, boil, card.index) - 0.5) * a;
    kit.font('IBM Plex Sans Condensed', L.size);
    L.boxes.forEach((b) => {
      if (!kit.said(b.word, t)) return;
      ctx.strokeStyle = colors.shade; ctx.lineWidth = 14;
      ctx.strokeText(b.text, b.x, b.y);
      ctx.fillStyle = colors.text;
      ctx.fillText(b.text, b.x, b.y);
    });
    ctx.strokeStyle = colors.pen;
    L.boxes.forEach((b) => {
      const w = b.word;
      if (!kit.said(w, t)) return;
      const cx = b.x + b.w / 2, cy = b.y - L.size * 0.33, i = w.i;
      if (i === big) {
        const k = kit.clamp((t - w.start - 0.06) / 0.42), turns = 2.15 * Math.PI * 2 * k;
        const rx = b.w / 2 + 48, ry = L.size * 0.6;
        const N = 60;
        ctx.beginPath();
        for (let q = 0; q <= N * k; q++) {
          const a = -2.5 + (q / N) * 2.15 * Math.PI * 2, out = 1 + (q / N) * 0.09;
          const x = cx + Math.cos(a) * rx * out + wob('x' + (q >> 3), 9), y = cy + Math.sin(a) * ry * out + Math.cos(a) * 9 + wob('y' + (q >> 3), 9);
          q ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.lineWidth = 11;
        if (turns > 0) ctx.stroke();
      } else {
        const k = kit.clamp((t - w.start - 0.03) / 0.13);
        const y = b.y + L.size * 0.16, x0 = b.x - 6, x1 = b.x + b.w * (1.03 + kit.rand(i, card.index) * 0.04);
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(x0 + wob(i + 'a', 8), y + wob(i + 'b', 8));
        ctx.quadraticCurveTo(kit.mix(x0, x1, k * 0.5), y + 9 + wob(i + 'c', 10), kit.mix(x0, x1, k), y - 7 * k + wob(i + 'd', 8));
        ctx.stroke();
      }
    });
  },
};
