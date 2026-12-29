# Salita

Free animated caption styles for short videos. *Salita* is Filipino for "word".

![Twenty caption styles playing the same sentence](docs/gallery.gif)

Type a line, pick a style, and save it with a see-through background for your editor. There is nothing to sign up for, and nothing you type or load leaves your computer.

## Use it

1. Open the gallery, linked under About on this page. To get a copy that works offline, download this project, run `npm run build` and double-click `dist/index.html`.
2. Type your line, or load an `.srt` or `.vtt` file, or a `.json` with a start and end for each word.
3. To match your own video, put your clip behind the caption and tap Space on each word.
4. Save it, and put the file at the very start of your timeline, on a track above your video.

| File | What it is | Works in |
| --- | --- | --- |
| Pictures (`.zip`) | One see-through PNG per frame | Checked in Blender 5.3. Premiere Pro lists PNG sequences as supported, but nobody has checked these files in Premiere Pro or After Effects yet. |
| Video (`.mov`) | QuickTime Animation, 32-bit, nothing lost | Checked in Blender 5.3 and ffmpeg 6.1. Not checked in Premiere Pro or After Effects yet. |

CapCut and phone editors are not supported yet. If you try a file somewhere that is not on this list, please open an issue and say what happened.

## The styles

| Style | What it does |
| --- | --- |
| [Bus Sign](styles/bus-sign.js) | Text runs along a grid of lamps, one lamp at a time. The word being said burns brighter. |
| [Cardboard](styles/cardboard.js) | Hand-painted signs that hang from each other and swing when a new one is hooked on. |
| [Cutouts](styles/cutouts.js) | Mixed letters cut from magazines, pushed into place in stop motion. |
| [Departures](styles/departures.js) | A split-flap board. Flaps drop through the alphabet until each letter lands. |
| [Drum](styles/drum.js) | Words printed round a turning drum that clicks into place, one notch per word. |
| [Film Print](styles/film-print.js) | Quiet italic subtitles with the slight weave of film in a projector. |
| [Hard Cut](styles/hard-cut.js) | One word at a time, stretched to fill the same block. No easing at all. |
| [Heavyweight](styles/heavyweight.js) | The word being said gets heavier and squeezes its neighbours. The line never gets wider. |
| [Highlighter](styles/highlighter.js) | The sentence is already printed. A marker drags through it as each word is said. |
| [Label Maker](styles/label-maker.js) | Embossed plastic tape that clicks out one letter per squeeze. |
| [Misprint](styles/misprint.js) | Two inks that land separately and never line up, with a coarse dot fill. |
| [Newsroom](styles/newsroom.js) | A broadcast bar that makes room first and uncovers each word second. |
| [Pop-up](styles/pop-up.js) | Each word opens its own small window on top of the last, old-computer style. |
| [Receipt](styles/receipt.js) | Every word prints on a till roll that feeds upward, with its time where the price goes. |
| [Red Pen](styles/red-pen.js) | Words get underlined as they land, and the big one gets circled twice by hand. |
| [Rubber Stamp](styles/rubber-stamp.js) | Words are stamped on a slip of paper with uneven ink. The paper jumps when it is hit. |
| [Stack](styles/stack.js) | Every word fills the same width and shoves the pile up from underneath. |
| [Sticker](styles/sticker.js) | Die-cut stickers pressed down from one side, with the back showing until they lie flat. |
| [Typewriter](styles/typewriter.js) | The paper slides one letter at a time under a fixed striking point, then the carriage returns. |
| [Videoke](styles/videoke.js) | Colour runs through the line as it is sung, with a ball that lands on every word. |

## Add your own

A style is one file with one drawing function, usually 30 to 80 lines. Copy [`styles/_template.js`](styles/_template.js), change it, and send it in. The gallery finds new files by itself. The full steps are in [CONTRIBUTING.md](CONTRIBUTING.md).

Other things that would help a lot:

- Trying the files in more editors
- A green-screen `.mp4` for CapCut and phone editors
- Styles for scripts that need more than Latin letters, such as Arabic, Devanagari, Thai or Baybayin
- Translating the gallery page

## Without a browser

```sh
npm install
node tools/render.mjs hard-cut "Your line here" out.mov
node tools/render.mjs videoke captions.srt out-folder --size 1080x1920 --fps 25
```

## Licence

The code and the styles are under the [MIT licence](LICENSE), so you can use them in paid work. The fonts belong to their makers and are under the SIL Open Font License. Each font folder has its own licence text.
