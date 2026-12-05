// Step 0 and the reading block: the forms Step 0 parses, the configuration it knows and the credential names it scans for.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8').replace(/\r/g, '');
const PREFLIGHT = read('../../plugins/loop/skills/run/steps/0-preflight.md');
const SKILL = read('../../plugins/loop/skills/run/SKILL.md');
const WORKTREE = read('../../plugins/loop/skills/run/worktree.md');

// The text of a "## <heading>" section, up to the next "## " heading.
const section = (text, heading) => {
  const start = text.indexOf(`\n## ${heading}\n`);
  assert.notEqual(start, -1, `no ## ${heading}`);
  const end = text.indexOf('\n## ', start + 1);
  return end === -1 ? text.slice(start) : text.slice(start, end);
};

// The backticked names in a text, in order.
const ticks = (text) => [...text.matchAll(/`([^`]+)`/g)].map((m) => m[1]);

test('R52, R53: SKILL.md names the nine credential keys the scan matches, on one line', () => {
  const keys = ['password', 'passwd', 'secret', 'token', 'api_key', 'apikey', 'client_secret', 'private_key', 'connection_string'];
  const line = SKILL.split('\n').find((text) => keys.every((key) => text.includes(`\`${key}\``)));
  assert.notEqual(line, undefined, 'no line of SKILL.md names all nine keys');
});

test('R74: SKILL.md names the four host forms of an Azure DevOps remote and the path segments it reads', () => {
  const line = SKILL.split('\n').find((text) => text.startsWith('2. `AB#12345`'));
  assert.notEqual(line, undefined, 'SKILL.md has no Azure DevOps ticket form');
  const hosts = [...new Set([...line.matchAll(/`(\.?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.com)`/g)].map((m) => m[1]))];
  assert.deepEqual(hosts, ['dev.azure.com', 'ssh.dev.azure.com', 'vs-ssh.visualstudio.com', '.visualstudio.com']);
  for (const name of ['`v3/`', '`DefaultCollection`', '`_git`']) assert.ok(line.includes(name), `the Azure DevOps form does not name ${name}`);
});

test('R81: Step 0.1.2 knows the keys and subkeys of the configuration block', () => {
  const block = JSON.parse(SKILL.split('\n## Configuration\n')[1].split('```json\n')[1].split('\n```')[0]);
  const item = section(PREFLIGHT, '0.1 Instruction files, configuration, credential scan, permission statement').split('\n').find((line) => line.startsWith('2. '));
  const keys = [...item.matchAll(/`([a-z-]+)` \(([^)]*)\)/g)].map((m) => [m[1], ticks(m[2])]);
  assert.deepEqual(keys.map(([key]) => key), Object.keys(block));
  for (const [key, subkeys] of keys) {
    if (typeof block[key] === 'object' && !Array.isArray(block[key])) assert.deepEqual(subkeys.slice(0, Object.keys(block[key]).length), Object.keys(block[key]), key);
  }
  assert.deepEqual(keys.find(([key]) => key === 'models')[1].slice(4), ['sonnet', 'opus', 'haiku', 'fable']);
});

test('R82: Step 0.5 asks git about .reimagine/ with its trailing slash, so an excluded directory that does not exist yet reads as ignored', () => {
  const text = section(PREFLIGHT, '0.5 The record');
  assert.ok(text.includes('`git check-ignore -q .reimagine/`'));
  assert.ok(!text.includes('`git check-ignore -q .reimagine`'));
});

test('R80: Step 0.3 lists the flagged paths one per line, as the snapshots read git status, so the session can split the list', () => {
  const text = section(PREFLIGHT, '0.3 Clean tree, flagged files, worktree');
  const lists = ticks(text).filter((span) => span.startsWith('git ls-files -v'));
  assert.deepEqual(lists, ['git ls-files -v']);
});

test('R82: every switch and fast-forward of a checkout refuses to overwrite an ignored file the branch tracks', () => {
  const BUILD = read('../../plugins/loop/skills/run/steps/4-build.md');
  const moves = [PREFLIGHT, BUILD, WORKTREE].flatMap((text) => text.split('\n').flatMap(ticks)).filter((span) => /^git( -C \S+)? (switch|merge --ff-only)\b/.test(span) && span !== 'git switch --detach');
  assert.ok(moves.length >= 7, `only ${moves.length} switch or merge commands found`);
  for (const span of moves) assert.ok(span.includes('--no-overwrite-ignore'), `${span} can overwrite an excluded file`);
});

test('R80: Step 0 and worktree.md create the worktree with the same command, at the start commit', () => {
  for (const text of [WORKTREE, PREFLIGHT]) assert.ok(text.includes('`git worktree add --detach <path> <start commit>`'));
});

test('the reading block prints Tickets, Mode, Scope and Effort, in the order the opening actions name', () => {
  const block = SKILL.split('```\n').find((text) => text.startsWith('Tickets: '));
  assert.notEqual(block, undefined, 'SKILL.md has no reading block');
  const labels = block.trim().split('\n').map((line) => line.split(':')[0]);
  assert.deepEqual(labels, ['Tickets', 'Mode', 'Scope', 'Effort']);
  const opening = SKILL.split('\n').find((line) => /^\d+\. /.test(line) && line.includes(`(${labels.join(', ')})`));
  assert.notEqual(opening, undefined, 'no opening action names the four lines in the block\'s order');
});

test('R82: preflight excludes an untracked .reimagine.json before its first read of the whole tree', () => {
  const text = PREFLIGHT;
  const probe = text.indexOf('`git status --porcelain -- .reimagine.json`');
  assert.notEqual(probe, -1);
  assert.ok(probe < text.indexOf('`git status --porcelain`'), 'the config file is excluded after the clean-tree check');
});
