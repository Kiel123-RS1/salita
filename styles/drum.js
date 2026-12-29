// Words printed round a drum. It turns one notch per word, knocks slightly past, and drops back
// into the notch. The words before and after stay in view as they curve away.
const TURN = 0.52, R = 250;

export default {
  name: 'Drum',
  author: 'Kiel',
  about: 'Words printed round a turning drum that clicks into place, one notch per word.',
  fonts: ['Krona One'],
  words: 6,
  colors: { text: '#ffffff', now: '#f7f052', drum: '#22262b' },
  draw({ ctx, cards, t, colors, kit }) {
    const all = cards.flatMap((c) => c.words);
    let i = 0;
    all.forEach((w, k) => { if (kit.said(w, t)) i = k; });
    const f = kit.frames(t, all[i].start);
    const at = i - 1 + (i || f > 5 ? [0.3, 0.78, 1.09, 1.045, 0.985][f] ?? 1 : 1);
    const face = ctx.createLinearGradient(0, -R, 0, R);
    face.addColorStop(0, '#000000'); face.addColorStop(0.5, colors.drum); face.addColorStop(1, '#000000');
    ctx.fillStyle = face; ctx.fillRect(-470, -R, 940, R * 2);
    ctx.fillStyle = 'rgba(255,255,255,.14)';
    for (const x of [-470, 456]) ctx.fillRect(x, -R, 14, R * 2);
    // notches down both edges, so the turn can be seen even between words
    for (let k = -14; k <= 14; k++) {
      const a = (k / 4 - (at % 1)) * TURN;
      if (Math.abs(a) > 1.5) continue;
      ctx.fillStyle = `rgba(255,255,255,${0.5 * Math.cos(a)})`;
      for (const x of [-470, 456]) ctx.fillRect(x, Math.sin(a) * R - 2, 14, 5 * Math.cos(a));
    }
    for (let k = Math.max(0, i - 4); k <= Math.min(all.length - 1, i + 4); k++) {
      const a = (k - at) * TURN;
      if (Math.abs(a) > 1.45) continue;
      const text = all[k].text.toUpperCase().replace(/[,.]+$/, ''), size = kit.fit(text, 'Krona One', 820, 104);
      const face = Math.cos(a), on = k === i && f >= 2;
      ctx.save();
      ctx.translate(0, Math.sin(a) * R); ctx.scale(1, face);
      ctx.globalAlpha = on ? 1 : Math.max(0, 0.62 * face ** 2.2);
      ctx.fillStyle = on ? colors.now : colors.text;
      kit.font('Krona One', size);
      ctx.fillText(text, -kit.width(text) / 2, size * 0.36);
      ctx.restore();
    }
  },
};
