// The loop skill's configuration block, frontmatter and allowed-tools rules.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8').replace(/\r/g, '');
const SKILL = read('../../plugins/loop/skills/run/SKILL.md');

// The body of the first ```json fenced block that contains "timeouts".
const configBlock = (text) => {
  for (const match of text.matchAll(/```json\n([\s\S]*?)\n```/g)) {
    if (match[1].includes('timeouts')) return match[1];
  }
  return null;
};

test('R81: the configuration block has exactly the keys commit, checks, timeouts, models, base, draft, branch-prefix, instructions, with the default values', () => {
  const config = JSON.parse(configBlock(SKILL));
  assert.deepEqual(Object.keys(config), ['commit', 'checks', 'timeouts', 'models', 'base', 'draft', 'branch-prefix', 'instructions']);
  assert.equal(config.base, 'main');
  assert.equal(config.draft, true);
  assert.deepEqual(config.instructions, []);
  assert.deepEqual(Object.keys(config.timeouts), ['subagent', 'review', 'check', 'ci', 'run']);
  assert.deepEqual(config.timeouts, { subagent: 20, review: 30, check: 15, ci: 45, run: 240 });
  assert.deepEqual(config.models, { implementer: 'sonnet', reviewer: 'opus', 'fallback-reviewer': 'sonnet', reader: 'haiku' });
});

test('R45: the SKILL.md frontmatter names the skill run and its description carries both trigger phrases', () => {
  const match = SKILL.match(/^---\n([\s\S]*?)\n---\n/);
  assert.notEqual(match, null);
  const lines = match[1].split('\n');
  assert.ok(lines.includes('name: run'));
  const description = lines.find((line) => line.startsWith('description:'));
  assert.ok(description.includes('reimagine loop'));
  assert.ok(description.includes('run the loop'));
});

test('the SKILL.md core stays within 5800 words', () => {
  const words = SKILL.split(/\s+/).filter(Boolean).length;
  assert.ok(words <= 5800, `SKILL.md has ${words} words`);
});

test('R59: every Bash rule in allowed-tools has at most one *, and only at its end', () => {
  const frontmatter = SKILL.match(/^---\n([\s\S]*?)\n---\n/)[1];
  const rules = frontmatter.split('\n').map((line) => line.match(/^\s*-\s*Bash\((.*)\)\s*$/)).filter(Boolean).map((m) => m[1]);
  assert.ok(rules.length > 0, 'no Bash rule found in allowed-tools');
  for (const rule of rules) {
    assert.ok(!rule.slice(0, -1).includes('*'), `Bash(${rule}) has a * before its end`);
  }
});
