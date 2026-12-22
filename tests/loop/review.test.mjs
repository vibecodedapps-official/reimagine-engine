// The final review: the roles table, the Step 5 level, the risk floor and the items and buckets of Step 5.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const DIR = new URL('../../plugins/loop/skills/run/', import.meta.url);
const read = (path) => readFileSync(new URL(path, DIR), 'utf8').replace(/\r/g, '');
const SKILL = read('SKILL.md');
const RISK = read('risk.md');
const BUILD = read('steps/4-build.md');

// The text of a "## <heading>" section, up to the next "## " heading.
const section = (text, heading) => {
  const start = text.indexOf(`\n## ${heading}\n`);
  assert.notEqual(start, -1, `no ## ${heading}`);
  const end = text.indexOf('\n## ', start + 1);
  return end === -1 ? text.slice(start) : text.slice(start, end);
};

// The body rows of the table in a text, each as its trimmed cells.
const rows = (text) => text.split('\n').filter((line) => line.startsWith('| ')).slice(1)
  .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()));

test('R285: risk.md maps the effort in force to the Agent effort and the code-review level', () => {
  assert.deepEqual(rows(section(RISK, 'Step 5 level')), [
    ['no effort word', '`medium`', '`high`'],
    ['`low`', '`low`', '`low`'],
    ['`medium`', '`medium`', '`medium`'],
    ['`high`', '`high`', '`high`'],
    ['`xhigh`', '`xhigh`', '`xhigh`'],
    ['`max`', '`max`', '`xhigh`'],
  ]);
});

test('R285: risk.md says ultra is never typed', () => {
  assert.ok(section(RISK, 'Step 5 level').includes('`ultra` is never typed'));
});

test('R63: the final reviewer row names --comment and --fix after "never"', () => {
  const final = rows(section(SKILL, 'Roles and models')).find(([role]) => role === 'final reviewer');
  assert.notEqual(final, undefined, 'the roles table has no final reviewer row');
  const at = final[1].indexOf('never');
  assert.notEqual(at, -1, 'the final reviewer row says no "never"');
  for (const flag of ['`--comment`', '`--fix`']) assert.ok(final[1].indexOf(flag) > at, `${flag} is not named after "never"`);
});

test('R67: Budgets and rounds names the host fields a timed call is judged by', () => {
  const text = section(SKILL, 'Budgets and rounds');
  for (const name of ['`duration_ms`', '`run_in_background`']) assert.ok(text.includes(name), `Budgets and rounds does not name ${name}`);
});

test('R69: the risk floor lists its six triggers in order', () => {
  const items = [...section(RISK, 'Risk floor').matchAll(/^\d+\. (.+)$/gm)].map((m) => m[1]);
  assert.deepEqual(items, [
    'an authentication or authorization check',
    'a permission rule',
    'a schema or a migration',
    'a row-level security policy',
    'a data access path',
    'the signature or behavior of a public API',
  ]);
});

test('R95: a restore in the checkout reads its path literally, so a path holding a glob character restores that file alone, quoted so the shell passes the path unchanged', () => {
  const restores = BUILD.split('\n').flatMap((line) => [...line.matchAll(/`([^`]*checkout -- [^`]*)`/g)].map((m) => m[1]));
  assert.ok(restores.length >= 2, `only ${restores.length} restores found`);
  for (const command of restores) assert.equal(command, "git --literal-pathspecs checkout -- '<path>'");
});

test('R95: the undo of a wrong fix applies the snapshot patch by an escaped glob in quotes and confirms with a literal pathspec', () => {
  const spans = BUILD.split('\n').flatMap((line) => [...line.matchAll(/`([^`]*)`/g)].map((m) => m[1]));
  assert.deepEqual(spans.filter((span) => span.startsWith('git apply --include')), ["git apply --include='<pattern>' '<record>/pre-<n>.patch'"]);
  assert.deepEqual(spans.filter((span) => /^git (--literal-pathspecs )?diff -- /.test(span)), ["git --literal-pathspecs diff -- '<path>'"]);
});
