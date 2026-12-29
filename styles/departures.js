// A split-flap board. Letters do not fade or slide: a flap falls, and falls again, until the right
// letter comes up. Letters far along the alphabet take longer, so words land raggedly.
const ABC = ' ABCDEFGHIJKLMNÑOPQRSTUVWXYZ0123456789!?&\'-';
const plain = (s) => s.toUpperCase().normalize('NFD').replace(/(?!\u0303)[\u0300-\u036f]/g, '').normalize('NFC').replace(/[^A-ZÑ0-9!?&'-]/g, '');

export default {
  name: 'Departures',
  author: 'Kiel',
  about: 'A split-flap board. Flaps drop through the alphabet until each letter lands.',
  fonts: ['Barlow Condensed'],
  words: 3,
  colors: { flap: '#1c1d1f', text: '#f6f3ea', now: '#ffc928' },
  draw({ ctx, card, cards, t, colors, kit }) {
    const cols = Math.min(24, Math.max(8, ...cards.flatMap((c) => c.words.map((w) => plain(w.text).length))));
    const cw = Math.min(96, 940 / cols), ch = cw * 1.5, gap = cw * 0.07, rows = 3;
    const row = (c, r) => { const w = c?.words[r]; return w ? plain(w.text).slice(0, cols).padEnd(cols) : ' '.repeat(cols); };
    ctx.fillStyle = '#0b0c0d';
    const W = cols * cw + 26, H = rows * (ch + 12) + 14;
    ctx.beginPath(); ctx.roundRect(-W / 2, -H / 2, W, H, 10); ctx.fill();
    kit.font('Barlow Condensed', ch * 0.86);
    const now = kit.now(card, t);
    for (let r = 0; r < rows; r++) {
      const w = card.words[r], from = row(card.prev, r), to = row(card, r);
      const since = w ? w.start : card.start;
      for (let c = 0; c < cols; c++) {
        const a = Math.max(0, ABC.indexOf(from[c])), b = Math.max(0, ABC.indexOf(to[c]));
        const far = (b - a + ABC.length) % ABC.length;
        const n = far ? 1 + Math.round((far / ABC.length) * 3) : 0;       // flaps shown on the way
        const f = kit.frames(t, since) - Math.round(kit.rand(c, r, card.index) * 2) + (r ? 2 : 0);
        const k = kit.clamp(Math.floor(f / 2), 0, n);
        const at = (q) => (q <= 0 ? from[c] : q >= n ? to[c] : ABC[(a + Math.round((far * q) / n)) % ABC.length]);
        const falling = f >= 0 && k < n;
        const cur = f < 0 ? from[c] : at(k), next = at(k + 1);
        const x = -W / 2 + 13 + c * cw, y = -H / 2 + 13 + r * (ch + 12);
        const lit = w && r === now && to[c] !== ' ' && k >= n;
        const half = (letter, top, squash) => {
          ctx.save();
          ctx.translate(x + cw / 2, y + ch / 2);
          ctx.scale(1, squash);
          ctx.beginPath();
          ctx.rect(-cw / 2 + gap / 2, top ? -ch / 2 : 1.5, cw - gap, ch / 2 - 1.5);
          ctx.clip();
          ctx.fillStyle = colors.flap;
          ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
          ctx.fillStyle = top ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.18)';
          ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
          ctx.fillStyle = lit ? colors.now : colors.text;
          ctx.fillText(letter, -kit.width(letter) / 2, ch * 0.3);
          ctx.restore();
        };
        if (!falling) { half(cur, true, 1); half(cur, false, 1); continue; }
        half(next, true, 1);
        half(cur, false, 1);
        if (f % 2 === 0) half(cur, true, 0.55); else half(next, false, 0.5);
      }
    }
  },
};
