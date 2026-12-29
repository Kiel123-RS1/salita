// Everything said so far, printed on one roll. The paper feeds up in three small tugs per line,
// with the time each word was said where the price would be.
const LINE = 92, W = 590;

export default {
  name: 'Receipt',
  author: 'Kiel',
  about: 'Every word prints on a till roll that feeds upward, with its time where the price goes.',
  fonts: ['VT323'],
  words: 6,
  colors: { paper: '#f8f7f2', ink: '#2b2a33' },
  draw({ ctx, cards, card, t, colors, kit }) {
    const said = cards.flatMap((c) => c.words).filter((w) => kit.said(w, t));
    if (!said.length) return;
    const f = kit.frames(t, said[said.length - 1].start);
    const feed = said.length - ([0.66, 0.66, 0.33, 0.33][f] || 0);
    ctx.scale(1.22, 1.22);
    const slot = 262, show = 6;
    ctx.save();
    ctx.beginPath(); ctx.rect(-W / 2 - 30, slot - show * LINE, W + 60, show * LINE + 2); ctx.clip();
    const top = Math.max(slot - feed * LINE - 46, slot - show * LINE - 90);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-W / 2 + 9, top + 14, W, slot - top);
    // torn top edge
    ctx.fillStyle = colors.paper;
    ctx.beginPath(); ctx.moveTo(-W / 2, slot);
    for (let k = 0; k <= 28; k++) ctx.lineTo(-W / 2 + (k * W) / 28, top + (k % 2 ? 13 : 0));
    ctx.lineTo(W / 2, slot); ctx.fill();
    said.slice(-9).forEach((w, q, list) => {
      const i = said.length - list.length + q, y = slot - (feed - i) * LINE + 70, last = i === said.length - 1;
      const m = Math.floor(w.start / 60), stamp = `${m}:${(w.start % 60).toFixed(2).padStart(5, '0')}`;
      const text = w.text.toUpperCase();
      kit.font('VT323', 96);
      const wide = kit.width(text), sx = Math.min(1, 362 / wide);
      if (last) { ctx.fillStyle = colors.ink; ctx.fillRect(-W / 2 + 18, y - 68, wide * sx + 34, 84); }
      ctx.fillStyle = last ? colors.paper : colors.ink;
      ctx.save(); ctx.translate(-W / 2 + 34, y); ctx.scale(sx, 1); ctx.fillText(text, 0, 0); ctx.restore();
      kit.font('VT323', 54);
      ctx.fillStyle = colors.ink; ctx.globalAlpha = 0.75;
      ctx.fillText(stamp, W / 2 - 26 - kit.width(stamp), y - 4);
      ctx.globalAlpha = 1;
    });
    ctx.restore();
    ctx.fillStyle = '#26262b'; ctx.beginPath(); ctx.roundRect(-W / 2 - 44, slot - 7, W + 88, 44, 9); ctx.fill();
    ctx.fillStyle = '#0c0c0f'; ctx.fillRect(-W / 2 - 14, slot - 2, W + 28, 11);
  },
};
