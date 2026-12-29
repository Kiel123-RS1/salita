// The sign on the front of a bus. Text can only sit on the lamp grid, so it moves one whole lamp
// at a time, and the word being said is the one that burns bright.
const COLS = 66, ROWS = 13, PITCH = 14.4;

export default {
  name: 'Bus Sign',
  author: 'Kiel',
  about: 'Text runs along a grid of lamps, one lamp at a time. The word being said burns brighter.',
  fonts: ['Silkscreen'],
  words: 6,
  colors: { lamp: '#ff9a1f', panel: '#141210' },
  draw({ ctx, cards, t, colors, kit }) {
    const all = cards.flatMap((c) => c.words);
    const key = all.map((w) => w.text).join(' ');
    kit.font('Silkscreen', 8);
    let x = 0;
    const at = all.map((w) => { const p = { w, x, wide: Math.round(kit.width(w.text.toUpperCase())) }; x += p.wide + 5; return p; });
    const px = kit.pixels(key, Math.max(1, x), ROWS, (g) => {
      g.font = '8px "Silkscreen"'; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
      at.forEach((p) => g.fillText(p.w.text.toUpperCase(), p.x, 9));
    });
    // glide from the middle of one word to the middle of the next, then snap to a lamp
    const mid = (p) => p.x + p.wide / 2, when = (p) => (p.w.start + p.w.end) / 2;
    let i = at.findIndex((p) => when(p) > t);
    if (i < 0) i = at.length;
    const a = at[Math.max(0, i - 1)], b = at[Math.min(at.length - 1, i)];
    const k = a === b ? 0 : kit.clamp((t - when(a)) / (when(b) - when(a)));
    const left = Math.round(kit.mix(mid(a), mid(b), k) - COLS / 2);
    let now = at[0];
    at.forEach((p) => { if (kit.said(p.w, t)) now = p; });
    const W = COLS * PITCH, H = ROWS * PITCH;
    ctx.fillStyle = '#2a2724'; ctx.beginPath(); ctx.roundRect(-W / 2 - 22, -H / 2 - 22, W + 44, H + 44, 14); ctx.fill();
    ctx.fillStyle = colors.panel; ctx.fillRect(-W / 2 - 8, -H / 2 - 8, W + 16, H + 16);
    const lamps = { off: [], dim: [], on: [] };
    for (let c = 0; c < COLS; c++) {
      const sx = c + left, hot = sx >= now.x - 1 && sx <= now.x + now.wide;
      for (let r = 0; r < ROWS; r++) {
        const lit = sx >= 0 && sx < px.width && px.data[(r * px.width + sx) * 4 + 3] > 110;
        lamps[lit ? (hot ? 'on' : 'dim') : 'off'].push([-W / 2 + (c + 0.5) * PITCH, -H / 2 + (r + 0.5) * PITCH]);
      }
    }
    const glow = (list, size, alpha, color) => {
      ctx.globalAlpha = alpha; ctx.fillStyle = color;
      ctx.beginPath();
      list.forEach(([x, y]) => { ctx.moveTo(x + size, y); ctx.arc(x, y, size, 0, 7); });
      ctx.fill();
    };
    glow(lamps.off, 5.4, 0.1, colors.lamp);
    glow(lamps.dim, 5.6, 0.55, colors.lamp);
    glow(lamps.on, 6.2, 1, colors.lamp);
    glow(lamps.on, 2.6, 0.75, '#fff3d6');
    ctx.globalAlpha = 1;
  },
};
