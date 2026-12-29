// Embossed plastic tape. Every letter is one squeeze of the handle: the tape jerks along by one
// letter, so the whole label shuffles sideways as it grows.
export default {
  name: 'Label Maker',
  author: 'Kiel',
  about: 'Embossed plastic tape that clicks out one letter per squeeze.',
  fonts: ['B612 Mono'],
  words: 2,
  colors: { tape: '#14487d', text: '#ffffff' },
  draw({ ctx, card, t, colors, kit }) {
    const keys = [];
    card.words.forEach((w, i) => {
      const chars = [...w.text.toUpperCase().replace(/[,.]+$/, '')], d = Math.min(0.075, (w.end - w.start) / chars.length);
      if (i) keys.push({ c: ' ', at: w.start });
      chars.forEach((c, k) => keys.push({ c, at: w.start + k * d }));
    });
    const cell = Math.min(82, 880 / (keys.length + 1.4)), high = cell * 1.95;
    const hit = keys.filter((k) => t >= k.at - 1e-4), n = hit.length;
    if (!n) return;
    const f = kit.frames(t, hit[n - 1].at);
    const len = (n - (f === 0 ? 0.5 : 0) + 1) * cell;
    ctx.rotate((kit.rand(card.index, 'tilt') - 0.5) * 0.07);
    const x = -len / 2;
    const shape = () => {
      ctx.beginPath(); ctx.moveTo(x, -high / 2); ctx.lineTo(x + len, -high / 2);
      ctx.lineTo(x + len - 5, high / 2); ctx.lineTo(x + 4, high / 2); ctx.closePath();
    };
    ctx.save(); ctx.translate(6, 11); ctx.fillStyle = 'rgba(0,0,0,.38)'; shape(); ctx.fill(); ctx.restore();
    ctx.fillStyle = colors.tape; shape(); ctx.fill();
    ctx.save(); shape(); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,.17)'; ctx.fillRect(x, -high / 2 + high * 0.1, len, high * 0.09);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x, high / 2 - high * 0.08, len, high * 0.08);
    kit.font('B612 Mono', cell * 1.22);
    hit.forEach((k, i) => {
      const cx = x + (i + 1) * cell, w = kit.width(k.c), y = cell * 0.44;
      if (k.c === ' ') return;
      ctx.save();
      ctx.translate(cx - w / 2, y + (kit.rand(i, card.index, 'y') - 0.5) * cell * 0.07);
      // stress marks round the letter, then the raised white face, pressed less evenly at the edges
      ctx.lineWidth = cell * 0.2; ctx.strokeStyle = 'rgba(255,255,255,.13)'; ctx.strokeText(k.c, 0, 0);
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillText(k.c, cell * 0.045, cell * 0.06);
      ctx.fillStyle = colors.text; ctx.globalAlpha = 0.86 + 0.14 * kit.rand(i, card.index); ctx.fillText(k.c, 0, 0);
      ctx.restore();
    });
    ctx.restore();
  },
};
