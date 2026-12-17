# pixel-font-builder

Builds a pixel typeface from text. Every letter is drawn as a small grid of `#` and `.` in a
text file, and a script turns the grids into an OpenType font.

The typeface in this repo is Lore Pixel, which I drew for an earlier, pixel-art version of my
site. Swap the grids and the same script builds yours.

![Lore Pixel](specimen.svg)

## Use the font

The built font is `fonts/lore-pixel.otf`. One pixel is a tenth of the em, so set the size to
ten times the pixel you want on screen:

```css
@font-face { font-family: 'Lore Pixel'; src: url('lore-pixel.otf') format('opentype'); }
h1 { font-family: 'Lore Pixel', monospace; font-size: 30px; }  /* 3px pixels */
```

Sizes that are not a multiple of 10px will blur. Open `specimen.html` to see the whole thing.

## Change a letter

The letters are in `glyphs.js`. Rows are separated by `/`, and a row starts at the cap line
unless the glyph begins with `N|`, which starts it N rows lower. Row 6 sits on the baseline and
rows 7 and 8 are for descenders. This is the lowercase g:

```
g: '2|.###/#..#/#..#/#..#/.###/...#/.##.'

.###
#..#
#..#
#..#
.###   <- baseline
...#
.##.
```

Then:

```
npm install
npm run build     # writes fonts/lore-pixel.otf
npm test
```

To look at some text without building anything:

```
node say.js "Hello there"
node say.js --svg "Hello there" > hello.svg
```

## How it works

`outline.js` walks the edge of each pixel shape and writes one closed contour per shape,
counter-clockwise on the outside and clockwise around holes. That is more work than drawing one
square per pixel, but squares that share an edge overlap, and Windows renders overlapping
contours hollow at small sizes. Traced outlines never overlap.

`build.js` hands the contours to [opentype.js](https://github.com/opentypejs/opentype.js),
which writes the font file. It is the only dependency and is only needed to build.

The tests check the tracing rather than the look: every glyph's outline has to enclose exactly
as many pixels as the grid has inked.

## What is in it

132 glyphs: A to Z in both cases, digits, punctuation, a few arrows and symbols, and the Greek
capitals. Greek letters that look like a Latin one reuse its shape.

There are no accented letters, no bold or italic, and no kerning. Letters are different widths,
so it is not a monospace font.

## Licence

MIT. Use the font wherever you like.
