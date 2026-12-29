// Family party videoke. The colour runs through the words at the speed they are sung, and the ball
// falls and bounces between them on a true arc, landing exactly when each word starts.
export default {
  name: 'Videoke',
  author: 'Kiel',
  about: 'Colour runs through the line as it is sung, with a ball that lands on every word.',
  fonts: ['Paytone One'],
  words: 5,
  colors: { text: '#ffffff', sung: '#2f7bff', edge: '#0d1b4c', ball: '#ffd21f' },
  draw({ ctx, card, t, colors, kit }) {
    const L = kit.lines(card.words, { family: 'Paytone One', size: 108, max: 880, leading: 1.72 });
    kit.font('Paytone One', L.size);
    L.boxes.forEach((b) => {
      ctx.lineWidth = 26; ctx.strokeStyle = colors.edge; ctx.strokeText(b.text, b.x, b.y);
    });
    L.boxes.forEach((b) => {
      ctx.fillStyle = colors.text; ctx.fillText(b.text, b.x, b.y);
      const k = kit.ramp(t, b.word.start, b.word.end - b.word.start);
      if (k <= 0) return;
      ctx.save();
      ctx.beginPath(); ctx.rect(b.x - 20, b.y - L.size, (b.w + 24) * k + 16, L.size * 1.5); ctx.clip();
      ctx.lineWidth = 26; ctx.strokeStyle = '#ffffff'; ctx.strokeText(b.text, b.x, b.y);
      ctx.fillStyle = colors.sung; ctx.fillText(b.text, b.x, b.y);
      ctx.restore();
    });
    const i = kit.now(card, t), a = L.boxes[i], b = L.boxes[i + 1];
    const from = a.word.start, to = b ? b.word.start : a.word.end + 0.25;
    const k = kit.clamp((t - from) / (to - from)), ax = a.x + a.w / 2, bx = b ? b.x + b.w / 2 : ax;
    const top = (q) => q.y - L.size * 0.92 - 18;
    const T = to - from, rise = Math.min(150, 40 + T * 190);
    const y = kit.mix(top(a), b ? top(b) : top(a), k) - rise * 4 * k * (1 - k);
    const x = kit.mix(ax, bx, k), hit = k < 0.07 || k > 0.95 ? 0.78 : 1;
    if (t < card.words[0].start) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(2 - hit, hit);
    ctx.fillStyle = colors.edge; ctx.beginPath(); ctx.arc(0, 0, 27, 0, 7); ctx.fill();
    ctx.fillStyle = colors.ball; ctx.beginPath(); ctx.arc(0, 0, 21, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(-7, -8, 5.5, 0, 7); ctx.fill();
    ctx.restore();
  },
};
