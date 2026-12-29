# Adding a style

You need [Node](https://nodejs.org) 20 or newer, and a little JavaScript.

1. Fork this project and copy `styles/_template.js` to `styles/your-style.js`. Use lower-case words joined by hyphens.
2. Run `npm install` once.
3. Change the file. To see it, run `npm run build` and open `dist/index.html`.
4. Run `node tools/check.mjs your-style`. It says what to fix, and leaves `preview/your-style.png` for you to look through frame by frame.
5. Send a pull request with that picture in it.

You only touch your own file, so two people adding styles never get in each other's way.

## What gets merged

- **It moves in its own way.** Not only a new font or colour on an existing style. Think of a real thing that moves: a sign, a machine, a hand.
- **It can be read** at phone size, over a busy video, one word at a time.
- **It is yours.** Don't copy the captions of a creator or an app, and leave out logos and brand names.
- **You would use it.** Small and finished beats big and half done.

## Making movement that doesn't look generated

- Fades, soft pops and the same smooth slow-down on everything are what people notice first. Try a hard cut, or two or three uneven frames.
- Give things weight. Let one thing push another, overshoot, or land a little crooked.
- Use `kit.rand` for small differences from word to word, so nothing repeats exactly.

## What your drawing function gets

| Name | What it is |
| --- | --- |
| `ctx` | A normal canvas 2D context. (0, 0) is the middle of the caption and the frame is 1080 wide |
| `card` | The words on screen together: `words`, `start`, `end`, `index`, and `prev`, the card before it |
| `card.words[i]` | `text`, `start` and `end` in seconds, `i` in the card, `n` in the whole caption |
| `cards` | Every card, if you need what came before or after |
| `t` | The time now, in seconds |
| `colors` | Your colours, with any changes the person made |
| `kit` | Helpers, below |

| Helper | What it does |
| --- | --- |
| `kit.lines(words, {family, size})` | Breaks words into even, centred lines and gives each an `x`, `y` and `w` |
| `kit.fit(text, family, width, max)` | The biggest size at which the text still fits |
| `kit.font(family, size)` / `kit.width(text)` | Sets the font / measures text in it |
| `kit.said(word, t)` / `kit.now(card, t)` | Has this word started? / Which word is being said? |
| `kit.frames(t, since)` | Whole frames since a moment, at 30 a second |
| `kit.step(t, 12)` | Holds time still between steps, for a stop-motion feel |
| `kit.ramp(t, from, seconds)` / `kit.mix(a, b, k)` | A straight 0 to 1 / a point between two numbers |
| `kit.rand(a, b, ...)` | A steady "random" number from 0 to 1. Same inputs, same answer |
| `kit.layer(key, w, h, paint)` / `kit.put(layer, x, y)` | Paints a texture once and keeps it / draws it |

The drawing has to depend only on `t`, never on the clock or on `Math.random`. That is what makes the preview and the saved file match.

## Adding a font

Use only fonts under the SIL Open Font License. Put the untouched font file and its `OFL.txt` in a new folder in `fonts`, and add one line to `fonts/fonts.json`.
