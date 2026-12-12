// tools/prose.mjs: the count of long sentences and semicolons in prose written for an agent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pluginCounts, pluginOf, proseCounts } from '../../tools/prose.mjs';

const script = fileURLToPath(new URL('../../tools/prose.mjs', import.meta.url));
const w = (n) => Array(n).fill('word').join(' ');

test('a sentence of 25 words is not long and one of 26 is', () => {
  assert.deepEqual(proseCounts(`${w(25)}.\n`), { long: 0, semicolons: 0 });
  assert.deepEqual(proseCounts(`${w(26)}.\n`), { long: 1, semicolons: 0 });
});

test('a sentence ends at a full stop, question mark or exclamation mark before a capital, a digit, a quote, a bracket, a slash, an emphasis mark or a code span', () => {
  assert.equal(proseCounts(`${w(13)}. Then ${w(12)}.\n`).long, 0);
  assert.equal(proseCounts(`${w(13)}? "Then" ${w(12)}.\n`).long, 0);
  assert.equal(proseCounts(`${w(13)}! (Then ${w(12)}.)\n`).long, 0);
  assert.equal(proseCounts(`${w(13)}. \`then\` ${w(12)}.\n`).long, 0);
  assert.equal(proseCounts(`${w(13)} (as said.) Then ${w(12)}.\n`).long, 0);
  assert.equal(proseCounts(`${w(13)}. 3 ${w(12)}.\n`).long, 0);
  assert.equal(proseCounts(`${w(13)}. /then ${w(12)}.\n`).long, 0);
  assert.equal(proseCounts(`**${w(13)}.** Then ${w(12)}.\n`).long, 0);
  assert.equal(proseCounts(`${w(13)}. *Then* ${w(12)}.\n`).long, 0);
  assert.equal(proseCounts(`${w(13)} (as said.) _Then_ ${w(12)}.\n`).long, 0);
  // A comma, a colon and a full stop before a small letter end nothing.
  assert.equal(proseCounts(`${w(13)}, then ${w(12)}.\n`).long, 1);
  assert.equal(proseCounts(`${w(13)}: Then ${w(12)}.\n`).long, 1);
  assert.equal(proseCounts(`${w(13)} v1. then ${w(11)}.\n`).long, 1);
});

test('a paragraph and a list item each end a sentence, and a wrapped line does not', () => {
  assert.equal(proseCounts(`${w(13)}\n\n${w(13)}\n`).long, 0);
  assert.equal(proseCounts(`- ${w(13)}\n- ${w(13)}\n1. ${w(13)}\n2) ${w(13)}\n`).long, 0);
  assert.equal(proseCounts(`- ${w(13)}\n  ${w(13)}\n`).long, 1);
  assert.equal(proseCounts(`> ${w(13)}\n> ${w(13)}\n`).long, 1);
});

test('a code span is one word, and a mark with no letter or digit is none', () => {
  assert.equal(proseCounts(`${w(24)} \`a b c d\`.\n`).long, 0);
  assert.equal(proseCounts(`${w(23)} \`\`a \` b\`\` word.\n`).long, 0);
  assert.equal(proseCounts(`${w(24)} \`\`a \` b\`\` word.\n`).long, 1);
  assert.equal(proseCounts(`${w(25)} - / |.\n`).long, 0);
});

test('a fence closes only at a line of its own character, at least as long, with nothing after it', () => {
  const inner = ['````', 'a; b', '```', 'c; d', '~~~', 'e; f', '```js', 'g; h', '`````', '', 'One; two.', ''].join('\n');
  assert.deepEqual(proseCounts(inner), { long: 0, semicolons: 1 });
  const tilde = ['~~~', 'a; b', '```', 'c; d', '~~~', '', 'One; two.', ''].join('\n');
  assert.deepEqual(proseCounts(tilde), { long: 0, semicolons: 1 });
  assert.deepEqual(proseCounts(['- item', '  ```', '  a; b', '  ```', '  One; two.', ''].join('\n')), { long: 0, semicolons: 1 });
  assert.deepEqual(proseCounts('```a; b``` starts; a line.\n\nOne; two.\n'), { long: 0, semicolons: 2 });
});

test('a comment is left out, on one line or wrapped, and a comment mark in a code span is code', () => {
  assert.equal(proseCounts('Before <!-- a; b --> after; end.\n').semicolons, 1);
  assert.equal(proseCounts('Before <!-- a;\nb; c --> after; end.\n').semicolons, 1);
  assert.equal(proseCounts('Use `<!-- a -->` first; then `<!-- b -->` last.\n').semicolons, 1);
  assert.equal(proseCounts('One; two. <!-- a; b\n').semicolons, 1);
  assert.equal(proseCounts('<!-- a; --> One; <!-- b; --> two; <!-- c; --> three.\n').semicolons, 2);
});

test('a quoted line loses its mark, and a heading needs a space after its marks', () => {
  assert.equal(proseCounts('> - One; two.\n> - Three.\n').semicolons, 1);
  assert.equal(proseCounts(`> - ${w(13)}\n> - ${w(13)}\n`).long, 0);
  assert.equal(proseCounts('#tag; word.\n').semicolons, 1);
});

test('semicolons count in prose and not in frontmatter, fences, table rows, headings, comments or code spans', () => {
  const text = [
    '---', 'description: a; b', '---', '# One; two', '', 'First; second; third.', '', '| a; b | c |', '', '```', 'x; y', '```', '',
    '~~~', 'x; y', '~~~', '', 'A span `a; b` here. <!-- hidden; text -->', '', '- An item; with one.', '',
  ].join('\n');
  assert.deepEqual(proseCounts(text), { long: 0, semicolons: 3 });
  assert.deepEqual(proseCounts(text.replace(/\n/g, '\r\n')), { long: 0, semicolons: 3 });
});

test('frontmatter, a fence, a table row and a heading hold no long sentence', () => {
  const text = ['---', `description: ${w(30)}`, '---', `# ${w(30)}`, '', `| ${w(30)} |`, '', '```', w(30), '```', ''].join('\n');
  assert.deepEqual(proseCounts(text), { long: 0, semicolons: 0 });
});

test('agent prose is each .md file of a plugin except its README', () => {
  assert.equal(pluginOf('plugins/loop/skills/run/SKILL.md'), 'loop');
  assert.equal(pluginOf('plugins/audit/agents/merger.md'), 'audit');
  assert.equal(pluginOf('plugins/rules/rules/core.md'), 'rules');
  assert.equal(pluginOf('plugins/loop/README.md'), null);
  assert.equal(pluginOf('plugins/loop/skills/run/README.md'), 'loop');
  assert.equal(pluginOf('plugins/loop/LICENSE'), null);
  assert.equal(pluginOf('plugins/loop/scripts/x.mjs'), null);
  assert.equal(pluginOf('docs/decisions.md'), null);
  assert.equal(pluginOf('README.md'), null);
});

test('the counts of a plugin are the sums over its files', () => {
  const texts = {
    'plugins/a/skills/s/SKILL.md': `${w(26)}. One; two.\n`,
    'plugins/a/agents/x.md': `${w(26)}.\n`,
    'plugins/a/README.md': `${w(26)}; ${w(26)}.\n`,
    'plugins/b/rules/r.md': 'Short; one.\n',
    'docs/x.md': `${w(26)};\n`,
  };
  assert.deepEqual(pluginCounts(Object.keys(texts), (f) => texts[f]), { a: { long: 2, semicolons: 1 }, b: { long: 0, semicolons: 1 } });
});

test('run on a directory, it prints a line for each plugin and a total', () => {
  const dir = mkdtempSync(join(tmpdir(), 'prose-'));
  try {
    const put = (path, text) => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), text); };
    put('plugins/b/skills/s/SKILL.md', `${w(26)}. One; two.\n`);
    put('plugins/a/agents/x.md', 'Short.\n');
    put('plugins/a/README.md', `${w(26)};\n`);
    const env = { ...process.env, GIT_CEILING_DIRECTORIES: dirname(dir) };
    const r = spawnSync(process.execPath, [script, dir], { encoding: 'utf8', env });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout, [
      'a: 0 sentences over 25 words, 0 semicolons',
      'b: 1 sentences over 25 words, 1 semicolons',
      'total: 1 sentences over 25 words, 1 semicolons',
      '',
    ].join('\n'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('run on its own repository, it names the record on a line whose counts differ from it', () => {
  const dir = mkdtempSync(join(tmpdir(), 'prose-'));
  try {
    const put = (path, text) => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), text); };
    const tools = dirname(script);
    put('tools/files.mjs', readFileSync(join(tools, 'files.mjs'), 'utf8'));
    put('tools/prose.mjs', readFileSync(script, 'utf8').replace(/export const RECORDED = \{[^}]*\};/, 'export const RECORDED = { held: [1, 2], met: [1, 1] };'));
    put('plugins/held/skills/s/SKILL.md', 'Short.\n');
    put('plugins/met/skills/s/SKILL.md', `${w(26)}. One; two.\n`);
    put('plugins/unlisted/skills/s/SKILL.md', 'Short.\n');
    const env = { ...process.env, GIT_CEILING_DIRECTORIES: dirname(dir) };
    const r = spawnSync(process.execPath, [join(dir, 'tools/prose.mjs')], { encoding: 'utf8', env });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout, [
      'held: 0 sentences over 25 words, 0 semicolons (recorded 1 and 2)',
      'met: 1 sentences over 25 words, 1 semicolons',
      'unlisted: 0 sentences over 25 words, 0 semicolons',
      'total: 1 sentences over 25 words, 1 semicolons',
      '',
    ].join('\n'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
