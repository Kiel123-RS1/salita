// Every word opens its own little window on top of the last. Before it opens, dotted outlines step
// from the old window to the new one, the way early computers showed something opening.
const BAR = 46;

export default {
  name: 'Pop-up',
  author: 'Kiel',
  about: 'Each word opens its own small window on top of the last, old-computer style.',
  fonts: ['Jersey 15'],
  words: 4,
  colors: { paper: '#ffffff', ink: '#111111', accent: '#ff6ec7' },
  draw({ ctx, card, t, colors, kit }) {
    const n = card.words.length;
    const boxes = card.words.map((w, i) => {
      const size = kit.fit(w.text, 'Jersey 15', 640, 190);
      kit.font('Jersey 15', size);
      const wide = Math.max(300, kit.width(w.text) + 90), high = 176 + BAR;
      const side = (kit.rand(card.index, 'side') > 0.5 ? 1 : -1) * (i - (n - 1) / 2) * 62;
      return { w, size, wide, high, x: Math.round(side - wide / 2), y: Math.round((i - (n - 1) / 2) * 126 - high / 2), tw: kit.width(w.text) };
    });
    ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
    boxes.forEach((b, i) => {
      const f = kit.frames(t, b.w.start);
      if (f < 0) return;
      const a = boxes[i - 1] || { x: -30, y: b.y + b.high, wide: 60, high: 24 };
      if (f < 3) {
        ctx.setLineDash([8, 8]); ctx.lineWidth = 5;
        for (const q of [f, f + 1]) {
          const k = [0.15, 0.4, 0.7, 1][q], R = ['x', 'y', 'wide', 'high'].map((p) => Math.round(kit.mix(a[p], b[p], k)));
          ctx.strokeStyle = colors.paper; ctx.strokeRect(...R);
          ctx.lineDashOffset = 8; ctx.strokeStyle = colors.ink; ctx.strokeRect(...R); ctx.lineDashOffset = 0;
        }
        ctx.setLineDash([]);
        return;
      }
      const top = !boxes[i + 1] || kit.frames(t, boxes[i + 1].w.start) < 3;
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(b.x + 10, b.y + 10, b.wide, b.high);
      ctx.fillStyle = colors.paper; ctx.fillRect(b.x, b.y, b.wide, b.high);
      ctx.fillStyle = top ? colors.accent : colors.paper; ctx.fillRect(b.x, b.y, b.wide, BAR);
      ctx.strokeStyle = colors.ink; ctx.lineWidth = 5; ctx.strokeRect(b.x, b.y, b.wide, b.high);
      ctx.fillStyle = colors.ink; ctx.fillRect(b.x, b.y + BAR, b.wide, 5);
      if (top) for (let k = 0; k < 4; k++) ctx.fillRect(b.x + 60, b.y + 11 + k * 8, b.wide - 78, 3);
      ctx.fillStyle = colors.paper; ctx.fillRect(b.x + 16, b.y + 12, 24, 24);
      ctx.lineWidth = 4; ctx.strokeRect(b.x + 16, b.y + 12, 24, 24);
      ctx.fillStyle = colors.ink;
      kit.font('Jersey 15', b.size);
      ctx.fillText(b.w.text, b.x + (b.wide - b.tw) / 2, b.y + BAR + 88 + b.size * 0.29);
    });
  },
};
