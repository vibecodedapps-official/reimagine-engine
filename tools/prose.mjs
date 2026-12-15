#!/usr/bin/env node
// Counts, in each plugin's prose written for an agent, the sentences over 25 words and the semicolons.
// The house rules ask that prose for one idea a sentence, at most 25 words and no semicolon. Lint holds each plugin's
// counts to RECORDED below: a count above its record fails lint, and a change that lowers a count lowers its record.
// Agent prose is every tracked .md file under plugins/<name>/ except its README.md, which is written for a person.
// Not counted: frontmatter, fenced blocks, table rows, headings and HTML comments. A code span counts as one word.
// A sentence ends at a full stop, question mark or exclamation mark that white space and then a capital letter, a
// digit, a quote, an opening bracket, a slash, an emphasis mark or a code span follow, and at the end of a paragraph or
// list item. A closing quote, bracket or emphasis mark may stand between the mark and the white space.
// Usage: node tools/prose.mjs [<repository>]
//   prints "<plugin>: <n> sentences over 25 words, <m> semicolons" for each plugin, then a "total:" line. Run on this
//   repository, a line whose counts differ from the record ends with " (recorded <n> and <m>)".
import { readFileSync, realpathSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { listFiles } from './files.mjs';

export const SENTENCE_WORDS = 25;

// Per plugin: the sentences over 25 words, then the semicolons, as this script counts them. A plugin not listed holds none.
export const RECORDED = {
  audit: [257, 62],
  gate: [52, 17],
  guard: [4, 0],
  loop: [215, 77],
  primer: [50, 8],
  reimagine: [6, 0],
  review: [51, 13],
  rules: [42, 12],
};

const FENCE = /^\s*(`{3,}|~{3,})(.*)$/;
const ITEM = /^\s*(?:[-*+]|\d+[.)])\s+/;
const SPAN = 'Code';

// A block's text with each HTML comment taken out. One left open runs to the block's end.
function withoutComments(text) {
  let out = '';
  let at = 0;
  for (;;) {
    const open = text.indexOf('<!--', at);
    if (open < 0) return out + text.slice(at);
    out += text.slice(at, open);
    const end = text.indexOf('-->', open + 4);
    if (end < 0) return out;
    at = end + 3;
  }
}

// The paragraphs and list items of a markdown text, each as one line of prose.
function blocks(text) {
  const out = [];
  let open = null;
  let fence = null;
  const close = () => { if (open !== null) out.push(open); open = null; };
  const lines = text.replace(/\r/g, '').split('\n');
  let i = 0;
  if (lines[0] === '---') {
    const end = lines.indexOf('---', 1);
    if (end > 0) i = end + 1;
  }
  for (; i < lines.length; i += 1) {
    const line = lines[i];
    // A backtick fence holds no backtick after its marks, so a line that starts with a longer code span is prose.
    const found = FENCE.exec(line);
    const mark = found && !(found[1][0] === '`' && found[2].includes('`')) ? found : null;
    // A fence closes at a line of its own character, at least as long, with nothing after it.
    if (fence) { if (mark && mark[1][0] === fence[0] && mark[1].length >= fence.length && !mark[2].trim()) fence = null; continue; }
    if (mark) { fence = mark[1]; close(); continue; }
    if (!line.trim() || /^\s*\|/.test(line) || /^#{1,6}\s/.test(line)) { close(); continue; }
    const body = line.replace(/^\s*>\s?/, '');
    if (ITEM.test(body)) { close(); open = body.replace(ITEM, ''); } else open = open === null ? body : `${open} ${body}`;
  }
  close();
  // Spans go first, so a comment mark inside one is code and not a comment.
  return out.map((b) => withoutComments(b.replace(/``.+?``|`[^`]*`/g, SPAN)).replace(/\s+/g, ' ').trim()).filter(Boolean);
}

const words = (s) => s.split(' ').filter((w) => /[A-Za-z0-9]/.test(w)).length;

// { long, semicolons } for one text.
export function proseCounts(text) {
  let long = 0;
  let semicolons = 0;
  for (const block of blocks(text)) {
    semicolons += block.split(';').length - 1;
    for (const sentence of block.split(/(?<=[.?!]["')\]*_]*)\s+(?=[A-Z0-9"'(\[/*_])/)) if (words(sentence) > SENTENCE_WORDS) long += 1;
  }
  return { long, semicolons };
}

export const pluginOf = (file) => {
  const m = /^plugins\/([^/]+)\/.+\.md$/.exec(file);
  return m && file !== `plugins/${m[1]}/README.md` ? m[1] : null;
};

// The counts of each plugin, from the tracked files and a reader of one file's text.
export function pluginCounts(files, read) {
  const out = {};
  for (const file of files) {
    const plugin = pluginOf(file);
    if (!plugin) continue;
    const text = read(file);
    if (text === null) continue;
    const c = proseCounts(text);
    out[plugin] ??= { long: 0, semicolons: 0 };
    out[plugin].long += c.long;
    out[plugin].semicolons += c.semicolons;
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const own = fileURLToPath(new URL('..', import.meta.url));
  const root = resolve(process.argv[2] ?? own);
  const counts = pluginCounts(listFiles(root), (f) => readFileSync(join(root, f), 'utf8'));
  const total = { long: 0, semicolons: 0 };
  for (const plugin of Object.keys(counts).sort()) {
    const c = counts[plugin];
    total.long += c.long;
    total.semicolons += c.semicolons;
    const [long, semicolons] = RECORDED[plugin] ?? [0, 0];
    const differs = root === resolve(own) && (c.long !== long || c.semicolons !== semicolons);
    console.log(`${plugin}: ${c.long} sentences over ${SENTENCE_WORDS} words, ${c.semicolons} semicolons${differs ? ` (recorded ${long} and ${semicolons})` : ''}`);
  }
  console.log(`total: ${total.long} sentences over ${SENTENCE_WORDS} words, ${total.semicolons} semicolons`);
}
