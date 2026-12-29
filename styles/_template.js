// Copy this file, give the copy a name like my-style.js, and change whatever you want.
// This one works as it is: words drop in from a random height and stay where they land.
export default {
  name: 'My Style',                 // shown in the gallery
  author: 'your-github-name',
  about: 'One sentence on what it looks like and how it moves.',
  fonts: ['Anton'],                 // names from fonts/fonts.json
  words: 3,                         // the most words on screen together
  colors: { text: '#ffffff', edge: '#111111' },   // people can change these in the gallery

  // Draw the caption as it looks at t seconds. (0, 0) is its middle. The frame is 1080 wide,
  // so keep words between -450 and 450.
  draw({ ctx, card, t, colors, kit }) {
    const layout = kit.lines(card.words, { family: 'Anton', size: 150 });
    kit.font('Anton', layout.size);
    layout.boxes.forEach((box) => {
      const frame = kit.frames(t, box.word.start);      // frames since this word started
      if (frame < 0) return;                            // not said yet
      const from = 60 + 90 * kit.rand(card.index, box.word.i);
      const y = box.y - from * ([1, 0.45, 0.1][frame] ?? 0);
      ctx.lineWidth = 16;
      ctx.strokeStyle = colors.edge;
      ctx.strokeText(box.text, box.x, y);
      ctx.fillStyle = colors.text;
      ctx.fillText(box.text, box.x, y);
    });
  },
};
