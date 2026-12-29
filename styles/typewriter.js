// The letter being struck never moves. The paper does, one letter-width per strike,
// then the carriage runs back and the paper feeds up for the next line.
const CELL = 78, HIGH = 226, STRIKE = 150;

const strikes = (card) => {
  const out = [];
  card.words.forEach((w, i) => {
    const chars = [...w.text], d = Math.min(0.085, (w.end - w.start) / chars.length);
    chars.forEach((c, k) => out.push({ c, at: w.start + k * d }));
    if (i < card.words.length - 1) out.push({ c: ' ', at: w.start + chars.length * d });
  });
  return out;
};

export default {
  name: 'Typewriter',
  author: 'Kiel',
  about: 'The paper slides one letter at a time under a fixed striking point, then the carriage returns.',
  fonts: ['Courier Prime'],
  words: 5,
  fullWidth: true, // the paper runs off both sides on purpose
  colors: { paper: '#f4efe2', ink: '#24211e', ribbon: '#b3261e' },
  draw({ ctx, card, t, colors, kit }) {
    const keys = strikes(card);
    const hit = keys.filter((k) => t >= k.at - 1e-4);
    const f = hit.length ? kit.frames(t, hit[hit.length - 1].at) : 9;
    // each strike shoves the carriage: most of the way in one frame, the rest in the next
    let x = STRIKE - (hit.length - (f === 0 ? 0.55 : f === 1 ? 0.12 : 0)) * CELL;
    const back = kit.frames(t, card.start);
    let y = 0;
    if (card.prev && back < 4) {
      const from = STRIKE - strikes(card.prev).length * CELL;
      x = kit.mix(from, x, [0.2, 0.55, 0.86, 0.97][Math.max(0, back)]);
      y = [84, 84, 40, 0][Math.max(0, back)];
    }
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    ctx.fillRect(-540, -HIGH / 2 + 12, 1080, HIGH);
    ctx.fillStyle = colors.paper;
    ctx.fillRect(-540, -HIGH / 2, 1080, HIGH);
    ctx.save();
    ctx.beginPath(); ctx.rect(-540, -HIGH / 2, 1080, HIGH); ctx.clip();
    kit.font('Courier Prime', 130);
    if (card.prev && y) {
      ctx.globalAlpha = 0.9; ctx.fillStyle = colors.ink;
      strikes(card.prev).forEach((k, i) => ctx.fillText(k.c, x + i * CELL, 42 - HIGH + y));
    }
    hit.forEach((k, i) => {
      const r = kit.rand(card.index, i, k.c);
      ctx.globalAlpha = 0.72 + r * 0.28;
      ctx.fillStyle = /[!?]/.test(k.c) ? colors.ribbon : colors.ink;
      ctx.save();
      ctx.translate(x + i * CELL + (r - 0.5) * 5, 42 + y + (kit.rand(i, card.index) - 0.5) * 8);
      ctx.rotate((r - 0.5) * 0.045);
      ctx.fillText(k.c, 0, 0);
      if (r > 0.72) { ctx.globalAlpha = 0.35; ctx.fillText(k.c, 2.5, 0.5); }
      ctx.restore();
    });
    ctx.globalAlpha = 1;
    ctx.restore();
    // the type guide: two small metal ears either side of the striking point
    ctx.fillStyle = '#3a3a3c';
    for (const s of [0, 1]) { ctx.beginPath(); ctx.moveTo(STRIKE - CELL * (s ? 0.06 : 1.12), HIGH / 2 + 16); ctx.lineTo(STRIKE - CELL * (s ? -0.3 : 1.5), HIGH / 2 + 16); ctx.lineTo(STRIKE - CELL * (s ? -0.3 : 1.5), HIGH / 2 - 26); ctx.lineTo(STRIKE - CELL * (s ? 0.06 : 1.12), HIGH / 2 - 12); ctx.fill(); }
    ctx.fillStyle = colors.ribbon;
    ctx.fillRect(STRIKE - CELL * 1.5, HIGH / 2 + 14, CELL * 1.8, 9);
  },
};
