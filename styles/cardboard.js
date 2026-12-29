// Painted cardboard signs on string. Each new sign hooks onto the one above and sets the whole
// chain swinging. The swing is a real pendulum curve: it slows down by itself, nothing eases in.
const HIGH = 168, STRING = 46;

function swing(t, since, kit) {
  const d = t - since;
  return d < 0 ? 0 : Math.exp(-d * 2.3) * Math.cos(d * 8.4);
}

export default {
  name: 'Cardboard',
  author: 'Kiel',
  about: 'Hand-painted signs that hang from each other and swing when a new one is hooked on.',
  fonts: ['Londrina Solid'],
  words: 3,
  colors: { card: '#c99a5b', paint: '#1d1a17', loud: '#c2241b' },
  draw({ ctx, card, t, colors, kit }) {
    const n = card.words.length;
    ctx.translate(0, -(n * (HIGH + STRING)) / 2);
    card.words.forEach((w, i) => {
      if (!kit.said(w, t)) return;
      const text = w.text.toUpperCase().replace(/[,.]+$/, '');
      const size = kit.fit(text, 'Londrina Solid', 720, 150);
      kit.font('Londrina Solid', size);
      const tw = kit.width(text), bw = Math.max(250, tw + 110);
      // this sign's own swing, plus the kick from every sign hooked on below it
      let a = 0;
      card.words.forEach((v, j) => {
        if (j < i) return;
        const side = kit.rand(card.index, j, 'side') > 0.5 ? 1 : -1;
        a += side * swing(t, v.start, kit) * (j === i ? 0.2 : 0.055);
      });
      a += (kit.rand(card.index, i, 'hang') - 0.5) * 0.05;
      ctx.rotate(a);
      const l = bw * 0.27;
      ctx.strokeStyle = '#efe6d2';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-l, i ? -12 : -26); ctx.lineTo(-l, STRING + 20);
      ctx.moveTo(l, i ? -12 : -26); ctx.lineTo(l, STRING + 20);
      ctx.stroke();
      const sign = kit.layer(`card${card.index}.${i}${colors.card}${colors.paint}${colors.loud}`, bw + 40, HIGH + 40, (g) => {
        g.translate(20, 14);
        const edge = (x, y, k) => [x + (kit.rand(card.index, i, k, 'x') - 0.5) * 11, y + (kit.rand(card.index, i, k, 'y') - 0.5) * 11];
        const p = [edge(0, 0, 1), edge(bw * 0.5, 0, 2), edge(bw, 0, 3), edge(bw, HIGH, 4), edge(bw * 0.4, HIGH, 5), edge(0, HIGH, 6)];
        const shape = (dx, dy) => { g.beginPath(); p.forEach(([x, y]) => g.lineTo(x + dx, y + dy)); g.closePath(); };
        g.fillStyle = 'rgba(0,0,0,.35)'; shape(7, 11); g.fill();
        g.fillStyle = '#8a6334'; shape(0, 6); g.fill();
        g.fillStyle = colors.card; shape(0, 0); g.fill();
        g.save(); g.clip();
        for (let k = 0; k < bw / 9; k++) { g.fillStyle = k % 2 ? 'rgba(80,45,10,.07)' : 'rgba(255,240,210,.06)'; g.fillRect(k * 9, -9, 5, HIGH + 20); }
        g.font = `${size}px "Londrina Solid"`;
        g.fillStyle = kit.rand(card.index, 'loud') * n >= i && kit.rand(card.index, 'loud') * n < i + 1 ? colors.loud : colors.paint;
        let x = (bw - tw) / 2;
        // painted letters never sit on a perfect line
        [...text].forEach((c, k) => { g.fillText(c, x, HIGH / 2 + size * 0.35 + (kit.rand(card.index, i, k, 'l') - 0.5) * 9); x += g.measureText(c).width * (tw ? tw / [...text].reduce((s, q) => s + g.measureText(q).width, 0) : 1); });
        g.restore();
        g.fillStyle = '#4b3216';
        for (const s of [-1, 1]) { g.beginPath(); g.arc(bw / 2 + s * l, 17, 8, 0, 7); g.fill(); }
      });
      kit.put(sign, -bw / 2 - 20, STRING - 14);
      ctx.translate(0, STRING + HIGH - 2);
    });
  },
};
