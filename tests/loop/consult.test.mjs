// What the consult agent's frontmatter fixes: its name, model, effort and tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const AGENT = readFileSync(new URL('../../plugins/loop/agents/consult.md', import.meta.url), 'utf8').replace(/\r/g, '');

test('R446: the consult agent names its model and effort and reads only', () => {
  const front = AGENT.match(/^---\n([^]*?)\n---\n/)[1];
  const value = (key) => front.match(new RegExp(`^${key}: (.+)$`, 'm'))?.[1];
  assert.equal(value('name'), 'consult');
  assert.equal(value('model'), 'fable');
  assert.equal(value('effort'), 'high');
  assert.deepEqual([...front.matchAll(/^ {2}- (\S+)$/gm)].map((m) => m[1]), ['Read', 'Grep', 'Glob']);
});
