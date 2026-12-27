// node growth/import-goodreads.mjs <goodreads_library_export.csv>
// Replaces public/books.txt, hand edits included. Private notes and reviews are dropped.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const source = process.argv[2];
if (!source) {
  console.error('Usage: node growth/import-goodreads.mjs <export.csv>');
  process.exit(1);
}

function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const [header, ...rows] = parseCsv(fs.readFileSync(source, 'utf8').replace(/^\uFEFF/, ''));
const column = name => {
  const i = header.indexOf(name);
  if (i < 0) throw new Error(`Column "${name}" not found; is this the Goodreads export?`);
  return i;
};
const [title, author, rating, shelf, dateRead] = ['Title', 'Author', 'My Rating', 'Exclusive Shelf', 'Date Read'].map(column);

const field = value => value.replaceAll('|', '/').trim();
const lines = id => rows.filter(r => r[title] && r[shelf] === id)
  .sort((a, b) => b[dateRead].localeCompare(a[dateRead]))
  .map(r => [field(r[title]), field(r[author]), Number(r[rating]) || '', r[dateRead].replaceAll('/', '-')]
    .join(' | ').replace(/[ |]+$/, ''));

const target = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/books.txt');
const reading = lines('currently-reading');
const read = lines('read');
fs.writeFileSync(target, [
  '# My books. One per line: Title | Author | stars (1-5) | date finished (YYYY-MM-DD)',
  '# Stars and date are optional. Add a new book at the TOP of its section.',
  '', '## Reading now', ...reading, '', '## Read', ...read, ''
].join('\n'));
console.log(`Wrote ${read.length} read and ${reading.length} open books.`);
