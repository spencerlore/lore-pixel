#!/usr/bin/env node
// Sets a line of text in Lore Pixel.
//   node say.js "Hello"                 prints it in the terminal
//   node say.js --svg "Hello" > h.svg   writes it as an SVG
import { setText, toTerminal, toSVG } from './text.js';

const args = process.argv.slice(2);
const svg = args[0] === '--svg';
const text = args.slice(svg ? 1 : 0).join(' ');
if (!text) { console.error('usage: node say.js [--svg] "some text"'); process.exit(1); }
try {
  const rows = setText(text);
  process.stdout.write(svg ? toSVG(rows) : toTerminal(rows) + '\n');
} catch (err) { console.error(err.message); process.exit(1); }
