// A slip of paper gets stamped. The stamp is a big blurred shape for one frame, then ink.
// The slip jumps from the hit and stays where it landed.
export default {
  name: 'Rubber Stamp',
  author: 'Kiel',
  about: 'Words are stamped on a slip of paper with uneven ink. The paper jumps when it is hit.',
  fonts: ['Saira Stencil One'],
  words: 2,
  colors: { paper: '#efe9da', ink: '#b8231d' },
  draw({ ctx, card, t, colors, kit }) {
    const rows = card.words.map((w) => {
      const text = w.text.toUpperCase().replace(/[,.]+$/, '');
      const size = kit.fit(text, 'Saira Stencil One', 700, 170);
      kit.font('Saira Stencil One', size);
      return { w, text, size, tw: kit.width(text), h: size * 1.18 + 34 };
    });
    const W = Math.max(...rows.map((r) => r.tw)) + 190, H = rows.reduce((a, r) => a + r.h + 34, 40);
    // each hit nudges the slip to a new resting angle
    let turn = (kit.rand(card.index, 'rest') - 0.5) * 0.05, dx = 0, dy = 0;
    rows.forEach(({ w }, i) => {
      const f = kit.frames(t, w.start) - 2;
      if (f < 0) return;
      turn += (kit.rand(card.index, i, 'turn') - 0.5) * 0.06;
      dx += (kit.rand(card.index, i, 'dx') - 0.5) * 22;
      if (f === 0) dy += 13; else if (f === 1) dy -= 5;
    });
    ctx.translate(dx, dy);
    ctx.rotate(turn);
    ctx.fillStyle = 'rgba(0,0,0,.32)';
    ctx.fillRect(-W / 2 + 8, -H / 2 + 14, W, H);
    ctx.fillStyle = colors.paper;
    ctx.fillRect(-W / 2, -H / 2, W, H);
    ctx.fillStyle = 'rgba(0,0,0,.06)';
    ctx.fillRect(-W / 2, H / 2 - 5, W, 5);
    let y = -H / 2 + 37;
    rows.forEach((r, i) => {
      const f = kit.frames(t, r.w.start), bw = r.tw + 76, cy = y + r.h / 2;
      y += r.h + 34;
      if (f < 0) return;
      ctx.save();
      ctx.translate((kit.rand(card.index, i, 'x') - 0.5) * 40, cy);
      ctx.rotate((kit.rand(card.index, i, 'r') - 0.5) * 0.09);
      if (f < 2) {
        // the stamp itself, coming down
        const k = f === 0 ? 1.42 : 1.1;
        ctx.scale(k, k);
        ctx.fillStyle = f === 0 ? 'rgba(20,14,10,.4)' : 'rgba(20,14,10,.8)';
        ctx.beginPath(); ctx.roundRect(-bw / 2, -r.h / 2 - (f ? 0 : 36), bw, r.h, 16); ctx.fill();
        ctx.restore();
        return;
      }
      const print = kit.layer(`stamp${card.index}.${i}${colors.ink}`, bw + 20, r.h + 20, (g) => {
        g.translate(10, 10);
        g.fillStyle = g.strokeStyle = colors.ink;
        g.lineWidth = 11;
        g.beginPath(); g.roundRect(6, 6, bw - 12, r.h - 12, 14); g.stroke();
        g.font = `${r.size}px "Saira Stencil One"`;
        g.textBaseline = 'alphabetic';
        g.fillText(r.text, 38, r.h / 2 + r.size * 0.36);
        g.globalCompositeOperation = 'destination-out';
        const dry = kit.rand(card.index, i, 'dry') > 0.5;
        for (let k = 0; k < bw * r.h / 95; k++) {
          const a = kit.rand(k, 'a', i), b = kit.rand(k, 'b', card.index), side = dry ? a : 1 - a;
          g.globalAlpha = 0.25 + 0.75 * kit.rand(k, 'c');
          const s = 0.8 + 4.6 * kit.rand(k, 'd') ** 3 * (0.4 + side * 1.5);
          g.fillRect(a * bw, b * r.h, s, s * (0.6 + kit.rand(k, 'e')));
        }
        const fade = g.createLinearGradient(0, 0, bw, r.h * 0.6);
        fade.addColorStop(dry ? 1 : 0, 'rgba(0,0,0,.42)'); fade.addColorStop(0.5, 'rgba(0,0,0,0)');
        g.globalAlpha = 1; g.fillStyle = fade; g.fillRect(0, 0, bw, r.h);
      });
      kit.put(print, -bw / 2 - 10, -r.h / 2 - 10);
      ctx.restore();
    });
  },
};
