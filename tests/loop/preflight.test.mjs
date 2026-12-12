// Step 0: the credential names it scans for and the commands that must not overwrite or misread an excluded file.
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

test('R82: Step 0.5 asks git about .reimagine/ with its trailing slash, so an excluded directory that does not exist yet reads as ignored', () => {
  const text = section(PREFLIGHT, '0.5 The record');
  assert.ok(text.includes('`git check-ignore -q .reimagine/`'));
  assert.ok(!text.includes('`git check-ignore -q .reimagine`'));
});

test('R82: every switch and fast-forward of a checkout refuses to overwrite an ignored file the branch tracks', () => {
  const BUILD = read('../../plugins/loop/skills/run/steps/4-build.md');
  const moves = [PREFLIGHT, BUILD, WORKTREE].flatMap((text) => text.split('\n').flatMap(ticks)).filter((span) => /^git( -C \S+)? (switch|merge --ff-only)\b/.test(span) && span !== 'git switch --detach');
  assert.ok(moves.length >= 7, `only ${moves.length} switch or merge commands found`);
  for (const span of moves) assert.ok(span.includes('--no-overwrite-ignore'), `${span} can overwrite an excluded file`);
});

