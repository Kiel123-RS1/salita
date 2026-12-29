// Lower-third timing: the bar always gets there first. A thin strip measures out the space, the
// block follows two frames later, and the word is only uncovered once there is room for it.
export default {
  name: 'Newsroom',
  author: 'Kiel',
  about: 'A broadcast bar that makes room first and uncovers each word second.',
  fonts: ['Fira Sans Condensed'],
  words: 5,
  colors: { bar: '#10233f', strip: '#e4002b', text: '#ffffff' },
  draw({ ctx, card, t, colors, kit }) {
    const L = kit.lines(card.words, { family: 'Fira Sans Condensed', size: 108, max: 800, leading: 1.52, align: 'left' });
    const left = -440, H = 138, out = kit.frames(t, card.end - 0.17);
    L.rows.forEach((row, r) => {
      const y = (r - (L.rows.length - 1) / 2) * (H + 24);
      const edge = (late) => {
        let x = null;
        row.forEach((b, i) => {
          const f = kit.frames(t, b.word.start) - late;
          if (f < 0) return;
          const to = b.x + b.w + 400 + 74, from = i ? row[i - 1].x + row[i - 1].w + 400 + 74 : 0;
          x = kit.mix(from, to, [0.4, 0.8, 1][f] ?? 1);
        });
        return x;
      };
      let lead = edge(0), body = edge(2);
      if (lead === null) return;
      if (out >= 0 && !(card.end - card.words[card.words.length - 1].end < 0.3)) { const k = [0.7, 0.3, 0.08, 0, 0][out] ?? 0; if (!k) return; lead *= k; body *= k; }
      if (body !== null) {
        ctx.fillStyle = colors.bar; ctx.fillRect(left, y - H / 2, body, H);
        ctx.save(); ctx.beginPath(); ctx.rect(left, y - H / 2, Math.max(0, body - 14), H); ctx.clip();
        kit.font('Fira Sans Condensed', L.size); ctx.fillStyle = colors.text;
        row.forEach((b) => { if (kit.frames(t, b.word.start) >= 2) ctx.fillText(b.text, b.x + 400 + left + 40, y + L.size * 0.35); });
        ctx.restore();
        ctx.fillStyle = colors.strip; ctx.fillRect(left, y - H / 2, 15, H);
      }
      ctx.fillStyle = colors.strip; ctx.fillRect(left, y + H / 2 - 10, lead, 10);
    });
  },
};
