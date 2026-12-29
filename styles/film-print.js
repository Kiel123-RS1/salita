// Quiet subtitles from an old print. The words simply arrive; the only movement is the film itself,
// which never sits quite still in the projector gate.
export default {
  name: 'Film Print',
  author: 'Kiel',
  about: 'Quiet italic subtitles with the slight weave of film in a projector.',
  fonts: ['Crimson Text'],
  words: 8,
  colors: { text: '#f7e9a8', edge: '#1b1710' },
  draw({ ctx, card, t, colors, kit }) {
    const L = kit.lines(card.words, { family: 'Crimson Text', size: 112, max: 890, leading: 1.14 });
    const f = Math.floor(t * 24);
    // weave: a slow sideways drift plus a little shake, and once in a while a bad splice jumps
    const drift = Math.sin(f * 0.11) * 1.6 + Math.sin(f * 0.043 + 2) * 1.3;
    const jump = kit.rand(Math.floor(f / 3), 'splice') > 0.965 ? 7 : 0;
    ctx.translate(drift + (kit.rand(f, 'x') - 0.5) * 1.5, (kit.rand(f, 'y') - 0.5) * 2.4 + jump);
    kit.font('Crimson Text', L.size);
    const glow = 0.95 + 0.05 * kit.rand(f, 'lamp');
    const out = card.end - t < 0.09 ? 0.5 : 1;
    L.boxes.forEach((b) => {
      const n = Math.floor((t - b.word.start) * 24 + 1e-4);
      if (n < 0) return;
      ctx.globalAlpha = [0.3, 0.72][n] ?? 1;
      ctx.globalAlpha *= glow * out;
      ctx.lineWidth = 9; ctx.strokeStyle = colors.edge;
      ctx.strokeText(b.text, b.x, b.y);
      ctx.fillStyle = colors.text;
      ctx.fillText(b.text, b.x, b.y);
    });
    ctx.globalAlpha = 1;
  },
};
