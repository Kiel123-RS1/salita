// One word at a time, always filling the same box. Nothing eases: it is there, then the next one is.
export default {
  name: 'Hard Cut',
  author: 'Kiel',
  about: 'One word at a time, stretched to fill the same block. No easing at all.',
  fonts: ['Anton'],
  words: 1,
  colors: { text: '#ffffff', stop: '#ffd400', shade: '#000000' },
  draw({ ctx, card, colors, kit }) {
    const w = card.words[0];
    const text = w.text.replace(/[,.;:]+$/, '').toUpperCase();
    kit.font('Anton', 300);
    const wide = kit.width(text);
    // short words get fatter, long words get squeezed, but never past the point of looking broken
    const fat = kit.clamp(880 / wide, 0.42, 1.75), small = Math.min(1, 880 / (wide * fat));
    const sx = fat * small, sy = small;
    const last = /[.!?]/.test(w.text.slice(-1)) || w.stop;
    ctx.scale(sx, sy);
    ctx.fillStyle = colors.shade;
    ctx.fillText(text, -wide / 2 + 7 / sx, 130 + 9 / sy);
    ctx.fillStyle = last ? colors.stop : colors.text;
    ctx.fillText(text, -wide / 2, 130);
  },
};
