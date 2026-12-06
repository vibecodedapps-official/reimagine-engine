// What the host and the state script's caller read of the plugin: the manifest, the skill's frontmatter and what it
// pre-approves, and that the script holds no call that writes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL('../../plugins/reimagine/' + path, import.meta.url), 'utf8').replace(/\r/g, '');
const SKILL = read('skills/reimagine/SKILL.md');
const frontmatter = SKILL.match(/^---\n([\s\S]*?)\n---\n/)[1].split('\n');

test('R421: the manifest names the plugin reimagine and declares no dependency, hook or agent', () => {
  const manifest = JSON.parse(read('.claude-plugin/plugin.json'));
  assert.equal(manifest.name, 'reimagine');
  assert.deepEqual(Object.keys(manifest), ['name', 'version', 'description', 'author', 'repository', 'license']);
});

test('R421, R422: the skill is named reimagine, starts only when typed, and its description names no trigger phrase', () => {
  assert.ok(frontmatter.includes('name: reimagine'));
  assert.ok(frontmatter.includes('disable-model-invocation: true'));
  const description = frontmatter.find((line) => line.startsWith('description:'));
  assert.ok(!description.includes('"'), 'the description quotes a phrase');
  assert.ok(!/use when/i.test(description), 'the description names when to use it');
});

test('R433: the skill pre-approves only reads of git and gh and the state script', () => {
  const tools = frontmatter.filter((line) => line.startsWith('  - ')).map((line) => line.slice(4));
  assert.deepEqual(tools, [
    'Bash(git rev-parse *)',
    'Bash(gh pr view *)',
    'Bash(gh pr list *)',
    'Bash(gh issue view *)',
    'Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/state.mjs" *)',
  ]);
});

test('R431, R433: state.mjs imports no call that writes and starts no process but git', () => {
  const source = read('scripts/state.mjs');
  const imports = [...source.matchAll(/^import \{([^}]+)\} from '([^']+)';$/gm)].map((m) => [m[2], m[1].split(',').map((name) => name.trim())]);
  assert.deepEqual(imports, [
    ['node:child_process', ['spawnSync']],
    ['node:fs', ['existsSync', 'readFileSync', 'readdirSync']],
    ['node:os', ['homedir']],
    ['node:path', ['basename', 'dirname', 'join as joinPath']],
  ]);
  assert.deepEqual([...new Set([...source.matchAll(/spawnSync\('([^']+)'/g)].map((m) => m[1]))], ['git']);
  const verbs = [...source.matchAll(/\bgit\('([a-z-]+)'/g)].map((m) => m[1]).concat([...source.matchAll(/'-C', rootArg, '([a-z-]+)'/g)].map((m) => m[1]));
  assert.deepEqual([...new Set(verbs)].sort(), ['config', 'diff', 'merge-base', 'rev-list', 'rev-parse', 'symbolic-ref']);
});
