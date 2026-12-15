// Runs tools/lint.mjs against copies of this repository, one clean copy and one mutation per message.
// The cases run concurrently, each on its own copy.
import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { copyFileSync, cpSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));

let base;
let env;
let clean;
let seq = 0;

const git = (cwd, ...args) => {
  const r = spawnSync(
    'git',
    ['-c', 'user.name=fixture', '-c', 'user.email=fixture@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', '-c', 'init.defaultBranch=main', ...args],
    { cwd, env, encoding: 'utf8' },
  );
  assert.equal(r.status, 0, `git ${args.join(' ')} in ${cwd}\n${r.stderr}`);
  return r.stdout;
};

const read = (dir, path) => readFileSync(join(dir, path), 'utf8');

const put = (dir, path, text) => {
  const file = join(dir, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
};

// Replaces the first occurrence of from; a newline in from or to follows the file's own line ending.
const edit = (dir, path, from, to) => {
  const text = read(dir, path);
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const a = from.replaceAll('\n', eol);
  assert.ok(text.includes(a), `${path} lacks ${JSON.stringify(from)}`);
  put(dir, path, text.replace(a, () => to.replaceAll('\n', eol)));
};

const append = (dir, path, text) => put(dir, path, read(dir, path) + text);

const editJson = (dir, path, change) => {
  const value = JSON.parse(read(dir, path));
  change(value);
  put(dir, path, JSON.stringify(value, null, 2) + '\n');
};

const catalog = '.claude-plugin/marketplace.json';
const manifest = (name) => `plugins/${name}/.claude-plugin/plugin.json`;
const entry = (c, name) => c.plugins.find((p) => p.name === name);

const setVersion = (dir, name, version) => {
  editJson(dir, manifest(name), (m) => { m.version = version; });
  editJson(dir, catalog, (c) => { entry(c, name).version = version; });
};
const bump = (dir, name) => setVersion(dir, name, '0.1.0-alpha.2');

// A bump of the audit plugin would also differ from the plugin_version literals in its text, so its tag goes instead.
const settle = (dir, name) => (name === 'audit' ? git(dir, 'tag', '-d', 'audit--v0.1.0-alpha.1') : bump(dir, name));

const files = (dir, sub = '') =>
  readdirSync(join(dir, sub), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(dir, `${sub}${e.name}/`) : [`${sub}${e.name}`]));

const caseDir = () => {
  const dir = join(base, `case-${++seq}`);
  cpSync(clean, dir, { recursive: true });
  return dir;
};

const lint = (dir, extraEnv = {}) =>
  new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['tools/lint.mjs'], { cwd: dir, env: { ...env, ...extraEnv }, stdio: ['ignore', 'pipe', 'pipe'], timeout: 120000 });
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8').on('data', (d) => (stdout += d));
    child.stderr.setEncoding('utf8').on('data', (d) => (stderr += d));
    child.on('error', reject);
    child.on('close', (status) => resolve({ status, stdout, stderr }));
  });

const shown = (r) => `status ${r.status}\nstdout:\n${r.stdout}\nstderr:\n${r.stderr}`;

const passes = (r) => {
  assert.equal(r.status, 0, shown(r));
  assert.match(r.stdout, /^lint: ok \(\d+ files, 8 plugins\)\n$/, shown(r));
};

const fails = (r, n, messages) => {
  assert.equal(r.status, 1, shown(r));
  const lines = r.stdout.split('\n');
  assert.equal(lines.pop(), '', shown(r));
  assert.equal(lines[0], `lint: ${n} failure(s)`, shown(r));
  assert.deepEqual(lines.slice(1), messages.map((m) => `- ${m}`), shown(r));
};

const negative = (title, mutate, n, messages, extraEnv) =>
  test(title, async () => {
    const dir = caseDir();
    mutate(dir);
    fails(await lint(dir, extraEnv), n, messages);
  });

const positive = (title, mutate) =>
  test(title, async () => {
    const dir = caseDir();
    mutate(dir);
    passes(await lint(dir));
  });

const extra = 'plugins/rules/rules/extra.md';
const repoUrl = 'https://github.com/vibecodedapps-official/reimagine-engine';

const headings = [
  '## Unreleased',
  '## primer 0.1.0-alpha.1 - 2026-10-15',
  '## repo-docs 0.1.0-alpha.1 - 2026-10-15',
  '## audit 0.1.0-alpha.1 - 2026-10-15',
  '## loop 0.1.0-alpha.1 - 2026-10-15',
  '## rules 0.1.0-alpha.1 - 2026-10-15',
];
const changelog = (list) => '# Changelog\n\n' + list.map((h) => `${h}\n\n`).join('');

// The suite checks the rules, not the release state: the copy holds every plugin at 0.1.0-alpha.1, one heading each.
const pin = (dir) => {
  for (const name of ['rules', 'loop', 'audit', 'primer', 'gate', 'guard', 'review', 'reimagine']) setVersion(dir, name, '0.1.0-alpha.1');
  for (const path of ['plugins/audit/skills/audit/SKILL.md', 'plugins/audit/skills/audit/resume.md', 'plugins/audit/skills/audit/stages/1-orient.md']) {
    put(dir, path, read(dir, path).split('\n').map((l) => (l.includes('plugin_version') ? l.replace(/\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]*[0-9A-Za-z])?/g, '0.1.0-alpha.1') : l)).join('\n'));
  }
  put(dir, 'CHANGELOG.md', changelog(headings));
};

describe('lint', { concurrency: Math.max(1, availableParallelism() - 1) }, () => {
  before(() => {
    base = mkdtempSync(join(tmpdir(), 'lint-'));
    const emptyConfig = join(base, 'empty.gitconfig');
    writeFileSync(emptyConfig, '');
    const template = join(base, 'template');
    mkdirSync(template);
    env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: emptyConfig, GIT_CEILING_DIRECTORIES: base };
    delete env.GIT_DIR;
    delete env.GIT_WORK_TREE;
    delete env.GIT_INDEX_FILE;
    delete env.LINT_DENY_TOKENS;

    clean = join(base, 'clean');
    mkdirSync(clean);
    const listed = git(root, 'ls-files', '-z', '--cached', '--others', '--exclude-standard').split('\0').filter(Boolean);
    for (const path of listed) {
      if (!lstatSync(join(root, path)).isFile()) continue;
      mkdirSync(dirname(join(clean, path)), { recursive: true });
      copyFileSync(join(root, path), join(clean, path));
    }
    pin(clean);
    git(clean, 'init', '-q', `--template=${template}`);
    git(clean, 'add', '-A');
    git(clean, 'commit', '-q', '-m', 'init');
    // One tag per changelog heading, as a release leaves them, so a bump still waiting for its heading stays untagged.
    for (const m of read(clean, 'CHANGELOG.md').matchAll(/^## (\S+) (\S+) - \d{4}-\d{2}-\d{2}\r?$/gm)) {
      git(clean, 'tag', `${m[1]}--v${m[2]}`);
    }
    git(clean, 'repack', '-q', '-a', '-d');
  });

  after(() => rmSync(base, { recursive: true, force: true }));

  test('R218: a clean copy prints lint: ok (<f> files, 8 plugins) and exits 0', async () => {
    passes(await lint(caseDir()));
  });

  test('R219: <file>: node --check failed: <stderr line>', async () => {
    const dir = caseDir();
    put(dir, 'tools/broken.mjs', 'export const = 1;\n');
    const r = await lint(dir);
    assert.equal(r.status, 1, shown(r));
    const lines = r.stdout.split('\n');
    assert.equal(lines.length, 3, shown(r));
    assert.equal(lines[0], 'lint: 1 failure(s)', shown(r));
    assert.ok(lines[1].startsWith('- tools/broken.mjs: node --check failed: '), shown(r));
    assert.equal(lines[2], '', shown(r));
  });

  negative('R38: <file>: imports <s>, not a node: built-in', (dir) => put(dir, 'tools/extra.mjs', "import x from 'lodash';\nexport default x;\n"), 1, [
    'tools/extra.mjs: imports lodash, not a node: built-in',
  ]);
  negative('R38: <file>: imports <s>, not a node: built-in (bare import)', (dir) => put(dir, 'tools/extra.mjs', "import 'lodash';\n"), 1, [
    'tools/extra.mjs: imports lodash, not a node: built-in',
  ]);
  negative('R38: <file>: imports <s>, not a node: built-in (dynamic import)', (dir) => put(dir, 'tools/extra.mjs', "const x = await import('lodash');\nexport default x;\n"), 1, [
    'tools/extra.mjs: imports lodash, not a node: built-in',
  ]);
  negative('R38: <file>: imports <s>, not a node: built-in (require)', (dir) => put(dir, 'tools/extra.mjs', "const x = require('lodash');\nexport default x;\n"), 1, [
    'tools/extra.mjs: imports lodash, not a node: built-in',
  ]);
  positive('R38: node: and relative specifiers pass', (dir) =>
    put(dir, 'tools/extra.mjs', "import { x } from 'node:fs';\nimport y from './y.mjs';\nimport z from '../z.mjs';\nconst w = await import('node:os');\nexport default [x, y, z, w];\n"));

  negative('R38: rules.mjs over the 700-line budget', (dir) => {
    put(dir, 'plugins/rules/scripts/rules.mjs', '// x\n'.repeat(701));
    bump(dir, 'rules');
  }, 1, ['plugins/rules/scripts/rules.mjs: 701 lines, over the 700-line budget']);
  negative('R38: rules.mjs over the 700-line budget (last line without a newline)', (dir) => {
    put(dir, 'plugins/rules/scripts/rules.mjs', '// x\n'.repeat(700) + '// x');
    bump(dir, 'rules');
  }, 1, ['plugins/rules/scripts/rules.mjs: 701 lines, over the 700-line budget']);
  positive('R38: rules.mjs at 700 lines passes', (dir) => {
    put(dir, 'plugins/rules/scripts/rules.mjs', '// x\n'.repeat(700));
    bump(dir, 'rules');
  });

  negative('R405: outbound.mjs over the 300-line budget', (dir) => {
    put(dir, 'plugins/rules/scripts/outbound.mjs', '// x\n'.repeat(301));
    bump(dir, 'rules');
  }, 1, ['plugins/rules/scripts/outbound.mjs: 301 lines, over the 300-line budget']);
  positive('R405: outbound.mjs at 300 lines passes', (dir) => {
    put(dir, 'plugins/rules/scripts/outbound.mjs', '// x\n'.repeat(300));
    bump(dir, 'rules');
  });
  negative('R405: chain.mjs over the 300-line budget', (dir) => {
    put(dir, 'plugins/rules/scripts/chain.mjs', '// x\n'.repeat(301));
    bump(dir, 'rules');
  }, 1, ['plugins/rules/scripts/chain.mjs: 301 lines, over the 300-line budget']);

  negative('R334: guard.mjs over the 700-line budget', (dir) => {
    put(dir, 'plugins/guard/scripts/guard.mjs', '// x\n'.repeat(701));
    bump(dir, 'guard');
  }, 1, ['plugins/guard/scripts/guard.mjs: 701 lines, over the 700-line budget']);
  positive('R334: guard.mjs at 700 lines passes', (dir) => {
    put(dir, 'plugins/guard/scripts/guard.mjs', '// x\n'.repeat(700));
    bump(dir, 'guard');
  });

  negative('R406: ask.mjs over the 520-line budget', (dir) => {
    put(dir, 'plugins/guard/scripts/ask.mjs', '// x\n'.repeat(521));
    bump(dir, 'guard');
  }, 1, ['plugins/guard/scripts/ask.mjs: 521 lines, over the 520-line budget']);
  positive('R406: ask.mjs at 520 lines passes', (dir) => {
    put(dir, 'plugins/guard/scripts/ask.mjs', '// x\n'.repeat(520));
    bump(dir, 'guard');
  });

  negative('R387: primer.mjs over the 700-line budget', (dir) => {
    put(dir, 'plugins/primer/scripts/primer.mjs', '// x\n'.repeat(701));
    bump(dir, 'primer');
  }, 1, ['plugins/primer/scripts/primer.mjs: 701 lines, over the 700-line budget']);
  positive('R387: primer.mjs at 700 lines passes', (dir) => {
    put(dir, 'plugins/primer/scripts/primer.mjs', '// x\n'.repeat(700));
    bump(dir, 'primer');
  });
  negative('R387: ledger.mjs over the 700-line budget', (dir) => {
    put(dir, 'plugins/primer/scripts/ledger.mjs', '// x\n'.repeat(701));
    bump(dir, 'primer');
  }, 1, ['plugins/primer/scripts/ledger.mjs: 701 lines, over the 700-line budget']);
  negative('R387: staged.mjs over the 700-line budget', (dir) => {
    put(dir, 'plugins/primer/scripts/staged.mjs', '// x\n'.repeat(701));
    bump(dir, 'primer');
  }, 1, ['plugins/primer/scripts/staged.mjs: 701 lines, over the 700-line budget']);
  negative('R387: transcripts.mjs over the 700-line budget', (dir) => {
    put(dir, 'plugins/primer/scripts/transcripts.mjs', '// x\n'.repeat(701));
    bump(dir, 'primer');
  }, 1, ['plugins/primer/scripts/transcripts.mjs: 701 lines, over the 700-line budget']);
  negative('R387: park.mjs over the 700-line budget', (dir) => {
    put(dir, 'plugins/primer/scripts/park.mjs', '// x\n'.repeat(701));
    bump(dir, 'primer');
  }, 1, ['plugins/primer/scripts/park.mjs: 701 lines, over the 700-line budget']);
  negative('R265: drift.mjs over the 700-line budget', (dir) => {
    put(dir, 'plugins/primer/hooks/drift.mjs', '// x\n'.repeat(701));
    bump(dir, 'primer');
  }, 1, ['plugins/primer/hooks/drift.mjs: 701 lines, over the 700-line budget']);
  negative('R265: notice.mjs over the 700-line budget', (dir) => {
    put(dir, 'plugins/primer/hooks/notice.mjs', '// x\n'.repeat(701));
    bump(dir, 'primer');
  }, 1, ['plugins/primer/hooks/notice.mjs: 701 lines, over the 700-line budget']);
  negative('R379: posts.mjs over the 300-line budget', (dir) => {
    put(dir, 'plugins/review/scripts/posts.mjs', '// x\n'.repeat(301));
    bump(dir, 'review');
  }, 1, ['plugins/review/scripts/posts.mjs: 301 lines, over the 300-line budget']);
  positive('R379: posts.mjs at 300 lines passes', (dir) => {
    put(dir, 'plugins/review/scripts/posts.mjs', '// x\n'.repeat(300));
    bump(dir, 'review');
  });

  // Pads the shipped skill to n words, so the two cases hold when its length changes.
  const padLoop = (dir, n) => {
    const skill = 'plugins/loop/skills/run/SKILL.md';
    const have = read(dir, skill).split(/\s+/).filter(Boolean).length;
    assert.ok(have <= n, `the loop skill holds ${have} words, over ${n}`);
    append(dir, skill, '\n' + 'W. '.repeat(n - have) + '\n'); // one-word sentences, so the padding adds no long sentence to the prose count
  };
  // Each case gives one plugin a record and a text of its own, so no case rests on the counts of the shipped text.
  const proseSkill = 'plugins/reimagine/skills/reimagine/SKILL.md';
  const longSentence = `${'word '.repeat(25)}word.\n`;
  const proseCase = (dir, record, body, more = {}) => {
    const script = read(dir, 'tools/prose.mjs');
    assert.match(script, /\n  reimagine: \[\d+, \d+\],/);
    put(dir, 'tools/prose.mjs', script.replace(/\n  reimagine: \[\d+, \d+\],/, record));
    put(dir, proseSkill, read(dir, proseSkill).split('\n').slice(0, 14).join('\n') + '\n' + body);
    for (const [path, text] of Object.entries(more)) put(dir, path, text);
    bump(dir, 'reimagine');
  };
  negative('R443: plugins/<name>: <n> sentences over 25 words in its agent prose, above the <m> tools/prose.mjs records', (dir) => {
    proseCase(dir, '\n  reimagine: [1, 0],', `\n${longSentence}\n${longSentence}`);
  }, 1, ['plugins/reimagine: 2 sentences over 25 words in its agent prose, above the 1 tools/prose.mjs records']);
  negative('R443: plugins/<name>: <n> semicolons in its agent prose, above the <m> tools/prose.mjs records', (dir) => {
    proseCase(dir, '\n  reimagine: [0, 1],', '\nOne; two; three.\n');
  }, 1, ['plugins/reimagine: 2 semicolons in its agent prose, above the 1 tools/prose.mjs records']);
  negative('R443: a plugin with no record holds none, and a file outside skills/ counts', (dir) => {
    proseCase(dir, '', '\nShort.\n', { 'plugins/reimagine/rules/extra.md': `${longSentence}\nOne; two.\n` });
  }, 2, [
    'plugins/reimagine: 1 sentences over 25 words in its agent prose, above the 0 tools/prose.mjs records',
    'plugins/reimagine: 1 semicolons in its agent prose, above the 0 tools/prose.mjs records',
  ]);
  positive('R443: counts at or below the record pass, and a README, a fence and a code span are not counted', (dir) => {
    proseCase(dir, '\n  reimagine: [1, 1],', `\n${longSentence}\n${'word '.repeat(24)}word.\n\nOne; two.\n\n\`\`\`\n${'word; '.repeat(30)}\n\`\`\`\n\nA span \`a; b\` here.\n`);
    append(dir, 'plugins/reimagine/README.md', `\n${'word '.repeat(30)}word; word.\n`);
  });

  negative('R219: loop SKILL.md over the 5800-word cap', (dir) => {
    padLoop(dir, 5801);
    bump(dir, 'loop');
  }, 1, ['plugins/loop/skills/run/SKILL.md: 5801 words, over the 5800-word cap']);
  positive('R219: loop SKILL.md at 5800 words passes', (dir) => {
    padLoop(dir, 5800);
    bump(dir, 'loop');
  });

  negative('R219: .claude-plugin/marketplace.json: missing or not JSON (missing)', (dir) => rmSync(join(dir, catalog)), 1, [
    '.claude-plugin/marketplace.json: missing or not JSON',
  ]);
  negative('R219: .claude-plugin/marketplace.json: missing or not JSON (not JSON)', (dir) => put(dir, catalog, '{ not json\n'), 1, [
    '.claude-plugin/marketplace.json: missing or not JSON',
  ]);
  negative('R219: <manifest>: missing or not JSON', (dir) => {
    put(dir, manifest('loop'), '{ not json\n');
  }, 1, ['plugins/loop/.claude-plugin/plugin.json: missing or not JSON']);

  negative('R1: .claude-plugin/marketplace.json: name is <name>, not reimagine-engine', (dir) => editJson(dir, catalog, (c) => { c.name = 'other'; }), 1, [
    '.claude-plugin/marketplace.json: name is other, not reimagine-engine',
  ]);
  negative('R1: .claude-plugin/marketplace.json: name is missing, not reimagine-engine', (dir) => editJson(dir, catalog, (c) => { delete c.name; }), 1, [
    '.claude-plugin/marketplace.json: name is missing, not reimagine-engine',
  ]);
  negative('R219: .claude-plugin/marketplace.json: metadata.description is missing', (dir) => editJson(dir, catalog, (c) => { delete c.metadata.description; }), 1, [
    '.claude-plugin/marketplace.json: metadata.description is missing',
  ]);
  negative('R219: .claude-plugin/marketplace.json: metadata.description is missing (empty)', (dir) => editJson(dir, catalog, (c) => { c.metadata.description = ''; }), 1, [
    '.claude-plugin/marketplace.json: metadata.description is missing',
  ]);
  negative('Decision 32: .claude-plugin/marketplace.json: metadata.version is missing or not semver', (dir) => editJson(dir, catalog, (c) => { c.metadata.version = '1.0'; }), 1, [
    '.claude-plugin/marketplace.json: metadata.version is missing or not semver',
  ]);
  negative('Decision 32: .claude-plugin/marketplace.json: metadata.version is missing or not semver (missing)', (dir) => editJson(dir, catalog, (c) => { delete c.metadata.version; }), 1, [
    '.claude-plugin/marketplace.json: metadata.version is missing or not semver',
  ]);
  negative('R14: <manifest>: version <v> is not semver (a numeric prerelease identifier with a leading zero)', (dir) => setVersion(dir, 'rules', '0.1.1-01'), 2, [
    '.claude-plugin/marketplace.json entry rules: version 0.1.1-01 is not semver',
    'plugins/rules/.claude-plugin/plugin.json: version 0.1.1-01 is not semver',
  ]);

  negative('R1: .claude-plugin/marketplace.json: entry <name> is not one of rules, loop, audit, primer, gate, guard, review, reimagine', (dir) => {
    editJson(dir, catalog, (c) => { c.plugins.push({ name: 'extra', source: './plugins/loop', description: 'x', version: '0.1.0-alpha.1' }); });
    append(dir, 'README.md', '/plugin install extra@reimagine-engine\n/plugin uninstall extra@reimagine-engine\n');
  }, 2, [
    '.claude-plugin/marketplace.json: entry extra is not one of rules, loop, audit, primer, gate, guard, review, reimagine',
    '.claude-plugin/marketplace.json: entry extra source ./plugins/loop is not a plugin directory ./plugins/extra',
  ]);
  negative('R268: .claude-plugin/marketplace.json: a repo-docs entry is not one of rules, loop, audit, primer, gate, guard, review, reimagine', (dir) => {
    editJson(dir, catalog, (c) => { c.plugins.push({ name: 'repo-docs', source: './plugins/loop', description: 'x', version: '0.1.0-alpha.1' }); });
    append(dir, 'README.md', '/plugin install repo-docs@reimagine-engine\n/plugin uninstall repo-docs@reimagine-engine\n');
  }, 2, [
    '.claude-plugin/marketplace.json: entry repo-docs is not one of rules, loop, audit, primer, gate, guard, review, reimagine',
    '.claude-plugin/marketplace.json: entry repo-docs source ./plugins/loop is not a plugin directory ./plugins/repo-docs',
  ]);
  negative('R219: .claude-plugin/marketplace.json: entry <name> source <source> is not a plugin directory ./plugins/<name>', (dir) => {
    editJson(dir, catalog, (c) => { entry(c, 'loop').source = './plugins/nope'; });
  }, 1, ['.claude-plugin/marketplace.json: entry loop source ./plugins/nope is not a plugin directory ./plugins/loop']);
  negative('R219: .claude-plugin/marketplace.json: entry <name> has <field> <entry value>, the manifest has <manifest value>', (dir) => {
    editJson(dir, catalog, (c) => { entry(c, 'loop').version = '0.1.0-alpha.2'; });
  }, 1, ['.claude-plugin/marketplace.json: entry loop has version 0.1.0-alpha.2, the manifest has 0.1.0-alpha.1']);
  negative('R219: .claude-plugin/marketplace.json: entry <name> has <field> missing, the manifest has <manifest value>', (dir) => {
    editJson(dir, catalog, (c) => { delete entry(c, 'loop').version; });
  }, 2, [
    '.claude-plugin/marketplace.json: entry loop has version missing, the manifest has 0.1.0-alpha.1',
    '.claude-plugin/marketplace.json entry loop: version missing is not semver',
  ]);
  negative('R219: plugins/<dir>: no catalog entry', (dir) => {
    editJson(dir, catalog, (c) => { c.plugins = c.plugins.filter((p) => p.name !== 'loop'); });
  }, 1, ['plugins/loop: no catalog entry']);
  negative('R1: .claude-plugin/marketplace.json: lists <names>; a release catalog lists rules, loop, audit, primer, gate, guard, review, reimagine', (dir) => {
    for (const name of ['rules', 'loop', 'primer', 'gate', 'guard', 'review', 'reimagine']) setVersion(dir, name, '0.1.0');
    editJson(dir, catalog, (c) => { c.plugins = c.plugins.filter((p) => p.name !== 'audit'); });
  }, 2, [
    'plugins/audit: no catalog entry',
    '.claude-plugin/marketplace.json: lists rules, loop, primer, gate, guard, review, reimagine; a release catalog lists rules, loop, audit, primer, gate, guard, review, reimagine',
  ]);

  negative('R14: <manifest>: version <v> is not semver', (dir) => {
    editJson(dir, manifest('loop'), (m) => { m.version = '1.0'; });
  }, 2, [
    '.claude-plugin/marketplace.json: entry loop has version 0.1.0-alpha.1, the manifest has 1.0',
    'plugins/loop/.claude-plugin/plugin.json: version 1.0 is not semver',
  ]);
  negative('R14: .claude-plugin/marketplace.json entry <name>: version <v> is not semver', (dir) => {
    editJson(dir, catalog, (c) => { entry(c, 'loop').version = '1.0'; });
  }, 2, [
    '.claude-plugin/marketplace.json: entry loop has version 1.0, the manifest has 0.1.0-alpha.1',
    '.claude-plugin/marketplace.json entry loop: version 1.0 is not semver',
  ]);

  negative('R219: <manifest>: repository is <value>; the other manifests name <r>', (dir) => {
    editJson(dir, manifest('loop'), (m) => { m.repository = 'https://example.invalid/x'; });
    bump(dir, 'loop');
  }, 1, [`plugins/loop/.claude-plugin/plugin.json: repository is https://example.invalid/x; the other manifests name ${repoUrl}`]);
  negative('R219: <manifest>: repository is missing; the other manifests name <r>', (dir) => {
    editJson(dir, manifest('loop'), (m) => { delete m.repository; });
    bump(dir, 'loop');
  }, 1, [`plugins/loop/.claude-plugin/plugin.json: repository is missing; the other manifests name ${repoUrl}`]);

  negative('R9: <manifest>: declares dependencies', (dir) => {
    editJson(dir, manifest('loop'), (m) => { m.dependencies = {}; });
    bump(dir, 'loop');
  }, 1, ['plugins/loop/.claude-plugin/plugin.json: declares dependencies']);
  negative('R9: .claude-plugin/marketplace.json: declares dependencies', (dir) => editJson(dir, catalog, (c) => { c.dependencies = {}; }), 1, [
    '.claude-plugin/marketplace.json: declares dependencies',
  ]);
  negative('R9: .claude-plugin/marketplace.json entry <name>: declares dependencies', (dir) => editJson(dir, catalog, (c) => { entry(c, 'loop').dependencies = {}; }), 1, [
    '.claude-plugin/marketplace.json entry loop: declares dependencies',
  ]);
  negative('R7: <manifest>: declares userConfig', (dir) => {
    editJson(dir, manifest('loop'), (m) => { m.userConfig = {}; });
    bump(dir, 'loop');
  }, 1, ['plugins/loop/.claude-plugin/plugin.json: declares userConfig']);
  negative('R7: .claude-plugin/marketplace.json: declares userConfig', (dir) => editJson(dir, catalog, (c) => { c.userConfig = {}; }), 1, [
    '.claude-plugin/marketplace.json: declares userConfig',
  ]);
  negative('R7: .claude-plugin/marketplace.json entry <name>: declares userConfig', (dir) => editJson(dir, catalog, (c) => { entry(c, 'loop').userConfig = {}; }), 1, [
    '.claude-plugin/marketplace.json entry loop: declares userConfig',
  ]);
  negative('R7: <file>:<line>: references ${user_config.*}', (dir) => {
    put(dir, extra, 'a\nSet ${user_config.token} here.\n');
    bump(dir, 'rules');
  }, 1, [`${extra}:2: references \${user_config.*}`]);

  negative('R219: README.md: no line /plugin install <n>@reimagine-engine', (dir) => {
    const text = read(dir, 'README.md').split('\n').filter((l) => l.trim() !== '/plugin install loop@reimagine-engine').join('\n');
    put(dir, 'README.md', text);
  }, 1, ['README.md: no line /plugin install loop@reimagine-engine']);
  negative('R219: README.md: no line /plugin uninstall <n>@reimagine-engine', (dir) => {
    const text = read(dir, 'README.md').split('\n').filter((l) => l.trim() !== '/plugin uninstall loop@reimagine-engine').join('\n');
    put(dir, 'README.md', text);
  }, 1, ['README.md: no line /plugin uninstall loop@reimagine-engine']);
  negative('R219: <readme>:<line>: a paragraph or list item over the 120-word cap', (dir) => {
    put(dir, 'README.md', 'w '.repeat(121) + '\n\n' + read(dir, 'README.md'));
    put(dir, 'plugins/loop/README.md', '- short\n- ' + 'w '.repeat(120) + '\n- short\n\n' + read(dir, 'plugins/loop/README.md'));
    bump(dir, 'loop');
  }, 2, ['README.md:1: a paragraph or list item of 121 words, over the 120-word cap', 'plugins/loop/README.md:2: a paragraph or list item of 121 words, over the 120-word cap']);
  positive('R219: a README paragraph at 120 words passes', (dir) => {
    put(dir, 'README.md', 'w '.repeat(120) + '\n\n' + read(dir, 'README.md'));
  });

  negative('R440: <document>: its first five lines do not state its cap', (dir) => {
    edit(dir, 'docs/architecture.md', 'at most 18,000 words', 'at most 19,000 words');
  }, 1, ['docs/architecture.md: its first five lines do not say "at most 18,000 words"']);
  negative('R440: <document>: its first five lines do not state the cap of an entry', (dir) => {
    edit(dir, 'docs/decisions.md', 'numbered above 480 runs to at most 600 words', 'numbered above 490 runs to at most 600 words');
  }, 1, ['docs/decisions.md: its first five lines do not say "numbered above 480 runs to at most 600 words"']);
  negative('R440: <document>: <n> words, over its cap', (dir) => {
    put(dir, 'docs/architecture.md', '# Architecture\n\nThe document runs to at most 18,000 words.\n\n' + 'w '.repeat(17991) + '\n');
  }, 1, ['docs/architecture.md: 18001 words, over its cap of 18000']);
  positive('R440: a document at its cap passes', (dir) => {
    put(dir, 'docs/architecture.md', '# Architecture\n\nThe document runs to at most 18,000 words.\n\n' + 'w '.repeat(17990) + '\n');
  });
  negative('R440: <document>:<line>: entry <n> over its cap', (dir) => {
    put(dir, 'docs/decisions/401-500.md', '# Decisions 401 to 500\n\nThis file runs to at most 62,000 words.\n\n' + '480. ' + 'w '.repeat(700) + '\n481. ' + 'w '.repeat(600) + '\n482. ' + 'w '.repeat(599) + '\n483. ' + 'w '.repeat(300) + '\n\n    ' + 'w '.repeat(300) + '\n## Next\n\n' + 'w '.repeat(700) + '\n');
  }, 2, ['docs/decisions/401-500.md:6: entry 481 of 601 words, over its cap of 600', 'docs/decisions/401-500.md:8: entry 483 of 601 words, over its cap of 600']);
  negative('R440: docs/decisions.md:<line>: an entry in the index', (dir) => {
    append(dir, 'docs/decisions.md', '\n484. **A choice.** Its reason.\n');
  }, 1, ['docs/decisions.md:16: an entry, which belongs in a file under docs/decisions/']);
  negative('R440: a file of decisions whose name is no range of a hundred', (dir) => {
    put(dir, 'docs/decisions/501-550.md', '# Decisions 501 to 550\n\nThis file runs to at most 62,000 words.\n\n501. **A choice.** Its reason.\n');
    put(dir, 'docs/decisions/402-501.md', 'Notes.\n');
    put(dir, 'docs/decisions/401-0500.md', 'Notes.\n');
    put(dir, 'docs/decisions/0401-500.md', 'Notes.\n');
    put(dir, 'docs/decisions/notes.md', 'Notes.\n');
  }, 5, ['docs/decisions/notes.md: its name is not a range of a hundred numbers, as 401-500.md', 'docs/decisions/0401-500.md: its name is not a range of a hundred numbers, as 401-500.md', 'docs/decisions/401-0500.md: its name is not a range of a hundred numbers, as 401-500.md', 'docs/decisions/402-501.md: its name is not a range of a hundred numbers, as 401-500.md', 'docs/decisions/501-550.md: its name is not a range of a hundred numbers, as 401-500.md']);
  negative('R440: a file of decisions that is gone, with its line in the index and without', (dir) => {
    rmSync(join(dir, 'docs/decisions/201-300.md'));
  }, 2, ['docs/decisions.md: names docs/decisions/201-300.md, which does not exist', 'docs/decisions/: no file for decisions 201 to 300']);
  negative('R440: an index line with the wrong numbers for its file', (dir) => {
    edit(dir, 'docs/decisions.md', 'decisions 101 to 200', 'decisions 101 to 150');
  }, 1, ['docs/decisions.md: no line reads "- `docs/decisions/101-200.md`: decisions 101 to 200"']);
  negative('R440: a file of decisions the index does not name, and one that does not state its cap', (dir) => {
    put(dir, 'docs/decisions/601-700.md', '# Decisions 601 to 700\n\n601. **A choice.** Its reason.\n');
  }, 2, ['docs/decisions.md: no line reads "- `docs/decisions/601-700.md`: decisions 601 to 700"', 'docs/decisions/601-700.md: its first five lines do not say "at most 62,000 words"']);
  negative('R440: <file>:<line>: an entry outside its range, out of order, repeated or indented', (dir) => {
    put(dir, 'docs/decisions/401-500.md', '# Decisions 401 to 500\n\nThis file runs to at most 62,000 words.\n\n' + '401. One.\n501. Two.\n400. Three.\n403. Four.\n402. Five.\n403. Six.\n  404. Seven.\n');
  }, 5, ['docs/decisions/401-500.md:6: entry 501 is outside the file\'s range', 'docs/decisions/401-500.md:7: entry 400 is outside the file\'s range', 'docs/decisions/401-500.md:9: entry 402 is not above the one before it, 403', 'docs/decisions/401-500.md:10: entry 403 is not above the one before it, 403', 'docs/decisions/401-500.md:11: a numbered line that does not start at the margin, where an entry starts and holds no numbered list']);
  negative('R440: a file of decisions over its cap', (dir) => {
    put(dir, 'docs/decisions/101-200.md', '# Decisions 101 to 200\n\nThis file runs to at most 62,000 words.\n\n101. ' + 'w '.repeat(61987) + '\n');
  }, 1, ['docs/decisions/101-200.md: 62001 words, over its cap of 62000']);
  negative('R440: no file of decisions', (dir) => {
    for (const f of files(dir, 'docs/decisions/')) rmSync(join(dir, f));
  }, 7, ['docs/decisions/: no file holds the decisions', 'docs/decisions.md: names docs/decisions/001-100.md, which does not exist', 'docs/decisions.md: names docs/decisions/101-200.md, which does not exist', 'docs/decisions.md: names docs/decisions/201-300.md, which does not exist', 'docs/decisions.md: names docs/decisions/301-400.md, which does not exist', 'docs/decisions.md: names docs/decisions/401-500.md, which does not exist', 'docs/decisions.md: names docs/decisions/501-600.md, which does not exist']);
  positive('R440: files of decisions past number 1000 pass', (dir) => {
    for (const from of [601, 701, 801, 901, 1001]) {
      put(dir, `docs/decisions/${from}-${from + 99}.md`, `# Decisions\n\nThis file runs to at most 62,000 words.\n\n${from}. **A choice.** Its reason.\n`);
      append(dir, 'docs/decisions.md', `- \`docs/decisions/${from}-${from + 99}.md\`: decisions ${from} to ${from + 99}\n`);
    }
  });
  positive('R440: a new file of decisions that the index names passes', (dir) => {
    put(dir, 'docs/decisions/601-700.md', '# Decisions 601 to 700\n\nThis file runs to at most 62,000 words.\n\n601. ' + 'w '.repeat(599) + '\n');
    append(dir, 'docs/decisions.md', '- `docs/decisions/601-700.md`: decisions 601 to 700\n');
  });
  negative('R441: CHANGELOG.md:<line>: a bullet under no kind', (dir) => {
    put(dir, 'CHANGELOG.md', changelog([headings[0], '## rules 0.1.0-alpha.2 - 2026-12-11\n\n- A change.', ...headings.slice(1)]));
    append(dir, 'plugins/rules/README.md', '\nMore.\n');
    bump(dir, 'rules');
  }, 1, ['CHANGELOG.md:7: a bullet under no heading ### Added, ### Changed, ### Fixed, ### Removed or ### Moved']);
  negative('R441: CHANGELOG.md:<line>: a heading that is no kind', (dir) => {
    put(dir, 'CHANGELOG.md', changelog([headings[0], '## rules 0.1.0-alpha.2 - 2026-12-11\n\n### Notes\n\n- A change.', ...headings.slice(1)]));
    append(dir, 'plugins/rules/README.md', '\nMore.\n');
    bump(dir, 'rules');
  }, 1, ['CHANGELOG.md:7: heading Notes is not ### Added, ### Changed, ### Fixed, ### Removed or ### Moved']);
  negative('R441: CHANGELOG.md:<line>: a bullet over the 120-word cap', (dir) => {
    put(dir, 'CHANGELOG.md', changelog([headings[0], '## rules 0.1.0-alpha.2 - 2026-12-11\n\n### Fixed\n\n- ' + 'w '.repeat(60) + '\n  ' + 'w '.repeat(60), ...headings.slice(1)]));
    append(dir, 'plugins/rules/README.md', '\nMore.\n');
    bump(dir, 'rules');
  }, 1, ['CHANGELOG.md:9: a bullet of 121 words, over the 120-word cap']);
  negative('R441: CHANGELOG.md:<line>: a line that is no bullet under a kind', (dir) => {
    put(dir, 'CHANGELOG.md', changelog(['## Unreleased\n\n### Fixed\n\nA paragraph.', '## rules 0.1.0-alpha.2 - 2026-12-11\n\n### Fixed\n\n- A change.\n\n  More on it.', ...headings.slice(1)]));
    append(dir, 'plugins/rules/README.md', '\nMore.\n');
    bump(dir, 'rules');
  }, 2, ['CHANGELOG.md:7: a line that is no bullet under a kind', 'CHANGELOG.md:15: a line that is no bullet under a kind']);
  positive('R441: a bullet at the cap passes, wrapped or not, and a release before 2026-12-11 keeps its form', (dir) => {
    put(dir, 'CHANGELOG.md', changelog([headings[0], '## rules 0.1.0-alpha.2 - 2026-12-11\n\n### Fixed\n\n- ' + 'w '.repeat(119) + '\n- ' + 'w '.repeat(60) + '\n  ' + 'w '.repeat(59), ...headings.slice(1, 5), headings[5] + '\n\n- ' + 'w '.repeat(200)]));
    append(dir, 'plugins/rules/README.md', '\nMore.\n');
    bump(dir, 'rules');
  });

  negative('R39: <file>: frontmatter lacks disable-model-invocation: true', (dir) => {
    edit(dir, 'plugins/rules/skills/rules/SKILL.md', 'disable-model-invocation: true\n', '');
    bump(dir, 'rules');
  }, 1, ['plugins/rules/skills/rules/SKILL.md: frontmatter lacks disable-model-invocation: true']);

  const guardSkill = 'plugins/guard/skills/guard/SKILL.md';
  negative('R334: <file>: frontmatter lacks disable-model-invocation: true (guard)', (dir) => {
    edit(dir, guardSkill, 'disable-model-invocation: true\n', '');
    bump(dir, 'guard');
  }, 1, [`${guardSkill}: frontmatter lacks disable-model-invocation: true`]);
  negative('R334: <file>: frontmatter name is <name>, not guard', (dir) => {
    edit(dir, guardSkill, '\nname: guard\n', '\nname: trust\n');
    bump(dir, 'guard');
  }, 1, [`${guardSkill}: frontmatter name is trust, not guard`]);
  negative('R343: <file>: allowed-tools entry <entry> is not a status, list, plan or denials run of guard.mjs', (dir) => {
    edit(dir, guardSkill, '  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/guard.mjs" plan *)\n',
      '  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/guard.mjs" plan *)\n  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/guard.mjs" apply *)\n');
    bump(dir, 'guard');
  }, 1, [`${guardSkill}: allowed-tools entry Bash(node "\${CLAUDE_PLUGIN_ROOT}/scripts/guard.mjs" apply *) is not a status, list, plan or denials run of guard.mjs`]);

  const reimagineSkill = 'plugins/reimagine/skills/reimagine/SKILL.md';
  negative('R422: <file>: frontmatter lacks disable-model-invocation: true (reimagine)', (dir) => {
    edit(dir, reimagineSkill, 'disable-model-invocation: true\n', '');
    bump(dir, 'reimagine');
  }, 1, [`${reimagineSkill}: frontmatter lacks disable-model-invocation: true`]);
  negative('R421: <file>: frontmatter name is <name>, not reimagine', (dir) => {
    edit(dir, reimagineSkill, '\nname: reimagine\n', '\nname: next\n');
    bump(dir, 'reimagine');
  }, 1, [`${reimagineSkill}: frontmatter name is next, not reimagine`]);

  negative('R45: <file>: frontmatter name is <name>, not run', (dir) => {
    edit(dir, 'plugins/loop/skills/run/SKILL.md', '\nname: run\n', '\nname: go\n');
    bump(dir, 'loop');
  }, 1, ['plugins/loop/skills/run/SKILL.md: frontmatter name is go, not run']);
  negative('R45: <file>: frontmatter name is missing, not run', (dir) => {
    edit(dir, 'plugins/loop/skills/run/SKILL.md', '\nname: run\n', '\n');
    bump(dir, 'loop');
  }, 1, ['plugins/loop/skills/run/SKILL.md: frontmatter name is missing, not run']);
  negative('R45: <file>: description does not name "reimagine loop"', (dir) => {
    edit(dir, 'plugins/loop/skills/run/SKILL.md', '"reimagine loop"', '"reimagine-loop"');
    bump(dir, 'loop');
  }, 1, ['plugins/loop/skills/run/SKILL.md: description does not name "reimagine loop"']);
  negative('R45: <file>: description does not name "run the loop"', (dir) => {
    edit(dir, 'plugins/loop/skills/run/SKILL.md', '"run the loop"', '"run-the-loop"');
    bump(dir, 'loop');
  }, 1, ['plugins/loop/skills/run/SKILL.md: description does not name "run the loop"']);
  negative('R45: plugins/loop/commands: the loop has no commands; its skill is the entry point', (dir) => {
    put(dir, 'plugins/loop/commands/run.md', '# run\n');
    bump(dir, 'loop');
  }, 1, ['plugins/loop/commands: the loop has no commands; its skill is the entry point']);
  negative('R59: <file>: allowed-tools entry <entry> is not a pre-approved read', (dir) => {
    edit(dir, 'plugins/loop/skills/run/SKILL.md', '  - Bash(date)\n', '  - Bash(date)\n  - Bash(git push *)\n');
    bump(dir, 'loop');
  }, 1, ['plugins/loop/skills/run/SKILL.md: allowed-tools entry Bash(git push *) is not a pre-approved read']);

  const reviewSkill = 'plugins/review/skills/run/SKILL.md';
  negative('R368: <file>: frontmatter name is <name>, not run (review)', (dir) => {
    edit(dir, reviewSkill, '\nname: run\n', '\nname: review\n');
    bump(dir, 'review');
  }, 1, [`${reviewSkill}: frontmatter name is review, not run`]);
  negative('R368: <file>: frontmatter name is missing, not run (review)', (dir) => {
    edit(dir, reviewSkill, '\nname: run\n', '\n');
    bump(dir, 'review');
  }, 1, [`${reviewSkill}: frontmatter name is missing, not run`]);
  negative('R368: <file>: description does not name "reimagine review"', (dir) => {
    edit(dir, reviewSkill, '"reimagine review"', '"reimagine-review"');
    bump(dir, 'review');
  }, 1, [`${reviewSkill}: description does not name "reimagine review"`]);
  negative('R349: <file>: no ## What leaves the run section (review)', (dir) => {
    edit(dir, reviewSkill, '## What leaves the run\n', '## What leaves a run\n');
    bump(dir, 'review');
  }, 1, [`${reviewSkill}: no ## What leaves the run section`]);

  const gateSkill = 'plugins/gate/skills/gate/SKILL.md';
  negative('R288: <file>: frontmatter name is <name>, not gate', (dir) => {
    edit(dir, gateSkill, '\nname: gate\n', '\nname: go\n');
    bump(dir, 'gate');
  }, 1, [`${gateSkill}: frontmatter name is go, not gate`]);
  negative('R288: <file>: frontmatter name is missing, not gate', (dir) => {
    edit(dir, gateSkill, '\nname: gate\n', '\n');
    bump(dir, 'gate');
  }, 1, [`${gateSkill}: frontmatter name is missing, not gate`]);
  negative('R288: <file>: description does not name "reimagine gate"', (dir) => {
    edit(dir, gateSkill, '"reimagine gate"', '"reimagine-gate"');
    bump(dir, 'gate');
  }, 1, [`${gateSkill}: description does not name "reimagine gate"`]);
  negative('R219: <file>: allowed-tools entry <entry> is not a pre-approved read or a run of one of the four scripts', (dir) => {
    edit(dir, gateSkill, '  - Bash(date)\n', '  - Bash(date)\n  - Bash(git push *)\n  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/other.mjs" *)\n');
    bump(dir, 'gate');
  }, 2, [
    `${gateSkill}: allowed-tools entry Bash(git push *) is not a pre-approved read or a run of one of the four scripts`,
    `${gateSkill}: allowed-tools entry Bash(node "\${CLAUDE_PLUGIN_ROOT}/scripts/other.mjs" *) is not a pre-approved read or a run of one of the four scripts`,
  ]);
  negative('R356: <file>: pre-approves <entry>, which is not a known read or a run of the plugin\'s own script', (dir) => {
    edit(dir, 'plugins/primer/skills/primer/SKILL.md', '  - Bash(git status *)\n',
      '  - Bash(git status *)\n  - Bash(git diff *)\n  - Bash(git diff:*)\n  - Bash(git --no-pager diff *)\n  - Bash(git *)\n  - Bash\n');
    bump(dir, 'primer');
  }, 5, [
    'plugins/primer/skills/primer/SKILL.md: pre-approves Bash(git diff *), which is not a known read or a run of the plugin\'s own script',
    'plugins/primer/skills/primer/SKILL.md: pre-approves Bash(git diff:*), which is not a known read or a run of the plugin\'s own script',
    'plugins/primer/skills/primer/SKILL.md: pre-approves Bash(git --no-pager diff *), which is not a known read or a run of the plugin\'s own script',
    'plugins/primer/skills/primer/SKILL.md: pre-approves Bash(git *), which is not a known read or a run of the plugin\'s own script',
    'plugins/primer/skills/primer/SKILL.md: pre-approves Bash, which is not a known read or a run of the plugin\'s own script',
  ]);
  negative('R356: <file>: pre-approves <entry> (the list of a child session)', (dir) => {
    edit(dir, 'plugins/gate/skills/gate/steps/1-pass.md', 'TaskStop,Bash(git status *)', 'TaskStop,Bash(git show *),Bash(git status *)');
    bump(dir, 'gate');
  }, 1, ['plugins/gate/skills/gate/steps/1-pass.md: pre-approves Bash(git show *), which is not a known read or a run of the plugin\'s own script']);
  negative('R356: <file>: pre-approves <entry> (a PowerShell entry of a child session)', (dir) => {
    edit(dir, 'plugins/gate/skills/gate/steps/1-pass.md', 'PowerShell(git ls-files *)[', 'PowerShell(git ls-files *),PowerShell(git rev-parse *),PowerShell(npm test; *),PowerShell[');
    bump(dir, 'gate');
  }, 3, [
    'plugins/gate/skills/gate/steps/1-pass.md: pre-approves PowerShell(git rev-parse *), which is not a known read or a run of the plugin\'s own script',
    'plugins/gate/skills/gate/steps/1-pass.md: pre-approves PowerShell(npm test; *), which is not a known read or a run of the plugin\'s own script',
    'plugins/gate/skills/gate/steps/1-pass.md: pre-approves PowerShell, which is not a known read or a run of the plugin\'s own script',
  ]);
  negative('R356: <file>: pre-approves <entry> (a * before the entry\'s end, in a command)', (dir) => {
    edit(dir, 'plugins/audit/commands/run.md', 'allowed-tools: Read, Skill', 'allowed-tools: Bash(git -C * rev-parse *), Read, Skill');
    settle(dir, 'audit');
  }, 1, ['plugins/audit/commands/run.md: pre-approves Bash(git -C * rev-parse *), which is not a known read or a run of the plugin\'s own script']);

  negative('R142: <file>: description does not name "reimagine audit"', (dir) => {
    edit(dir, 'plugins/audit/skills/audit/SKILL.md', '"reimagine audit"', '"reimagine-audit"');
    settle(dir, 'audit');
  }, 1, ['plugins/audit/skills/audit/SKILL.md: description does not name "reimagine audit"']);
  for (const name of ['run', 'resume', 'act', 'handoff']) {
    negative(`R142: <file>: missing (commands/${name}.md)`, (dir) => {
      rmSync(join(dir, `plugins/audit/commands/${name}.md`));
      settle(dir, 'audit');
    }, 1, [`plugins/audit/commands/${name}.md: missing`]);
  }

  const primerSkill = 'plugins/primer/skills/primer/SKILL.md';
  negative('R245: <file>: frontmatter lacks disable-model-invocation: true (primer)', (dir) => {
    edit(dir, primerSkill, 'disable-model-invocation: true\n', '');
    bump(dir, 'primer');
  }, 1, [`${primerSkill}: frontmatter lacks disable-model-invocation: true`]);

  negative('R219: <file>: description holds < or >; write a placeholder as [name] (plugin skill)', (dir) => {
    edit(dir, gateSkill, '"gate PR [n]"', '"gate PR <n>"');
    bump(dir, 'gate');
  }, 1, [`${gateSkill}: description holds < or >; write a placeholder as [name]`]);
  negative('R219: <file>: description holds < or >; write a placeholder as [name] (project skill)', (dir) => {
    put(dir, '.claude/skills/sample/SKILL.md', '---\nname: sample\ndescription: Sorts <n> notes by date.\n---\n# sample\n');
  }, 1, ['.claude/skills/sample/SKILL.md: description holds < or >; write a placeholder as [name]']);

  negative('R43: <file>: name is not Concise Plain', (dir) => {
    edit(dir, 'plugins/rules/output-styles/concise-plain.md', '\nname: Concise Plain\n', '\nname: Plain\n');
    bump(dir, 'rules');
  }, 1, ['plugins/rules/output-styles/concise-plain.md: name is not Concise Plain']);
  negative('R43: <file>: description does not end in v4.30.', (dir) => {
    edit(dir, 'plugins/rules/output-styles/concise-plain.md', 'procedures. v4.30.', 'procedures.');
    bump(dir, 'rules');
  }, 1, ['plugins/rules/output-styles/concise-plain.md: description does not end in v4.30.']);
  negative('R43: <file>: keep-coding-instructions is not true', (dir) => {
    edit(dir, 'plugins/rules/output-styles/concise-plain.md', 'keep-coding-instructions: true', 'keep-coding-instructions: false');
    bump(dir, 'rules');
  }, 1, ['plugins/rules/output-styles/concise-plain.md: keep-coding-instructions is not true']);

  negative('R8: plugins/rules/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.* and SessionStart startup shape', (dir) => {
    edit(dir, 'plugins/rules/hooks/hooks.json', '"startup"', '"resume"');
    bump(dir, 'rules');
  }, 1, ['plugins/rules/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.* and SessionStart startup shape']);
  negative('R405: plugins/rules/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.* and SessionStart startup shape (matcher)', (dir) => {
    edit(dir, 'plugins/rules/hooks/hooks.json', '"Bash|PowerShell|mcp__.*"', '"Bash|PowerShell"');
    bump(dir, 'rules');
  }, 1, ['plugins/rules/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.* and SessionStart startup shape']);
  negative('R405: plugins/rules/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.* and SessionStart startup shape (PreToolUse without onFailure)', (dir) => {
    edit(dir, 'plugins/rules/hooks/hooks.json', ',\n            "onFailure": "continue"', '');
    bump(dir, 'rules');
  }, 1, ['plugins/rules/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.* and SessionStart startup shape']);
  negative('R8: plugins/rules/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.* and SessionStart startup shape (missing)', (dir) => {
    rmSync(join(dir, 'plugins/rules/hooks/hooks.json'));
    bump(dir, 'rules');
  }, 1, ['plugins/rules/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.* and SessionStart startup shape']);
  negative('R259: plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape', (dir) => {
    edit(dir, 'plugins/primer/hooks/hooks.json', '"Bash|PowerShell"', '"Bash"');
    bump(dir, 'primer');
  }, 1, ['plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape']);
  negative('R259: plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape (PreToolUse without onFailure)', (dir) => {
    edit(dir, 'plugins/primer/hooks/hooks.json', ',\n            "onFailure": "continue"', '');
    bump(dir, 'primer');
  }, 1, ['plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape']);
  negative('R259: plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape (onFailure block)', (dir) => {
    edit(dir, 'plugins/primer/hooks/hooks.json', '"onFailure": "continue"', '"onFailure": "block"');
    bump(dir, 'primer');
  }, 1, ['plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape']);
  negative('R259: plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape (SessionStart command)', (dir) => {
    edit(dir, 'plugins/primer/hooks/hooks.json', '/hooks/notice.mjs', '/hooks/drift.mjs');
    bump(dir, 'primer');
  }, 1, ['plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape']);
  negative('R388: plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape (loader layer)', (dir) => {
    edit(dir, 'plugins/primer/hooks/hooks.json', '"session-start", "all"', '"session-start", "group"');
    bump(dir, 'primer');
  }, 1, ['plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape']);
  negative('R388: plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape (loader timeout)', (dir) => {
    editJson(dir, 'plugins/primer/hooks/hooks.json', (h) => { h.hooks.SessionStart[1].hooks[0].timeout = 30; });
    bump(dir, 'primer');
  }, 1, ['plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape']);
  const reachEntry = (change) => (dir) => {
    editJson(dir, 'plugins/primer/hooks/hooks.json', (h) => change(h.hooks.PreToolUse));
    bump(dir, 'primer');
  };
  for (const [label, change] of [
    ['matcher', (p) => { p[1].matcher = 'Edit|Write'; }],
    ['verb', (p) => { p[1].hooks[0].args[1] = 'staged'; }],
    ['timeout', (p) => { p[1].hooks[0].timeout = 30; }],
    ['without onFailure', (p) => { delete p[1].hooks[0].onFailure; }],
    ['no reach entry', (p) => { p.pop(); }],
  ]) {
    negative(`R395: plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape (reach ${label})`,
      reachEntry(change), 1, ['plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape']);
  }
  negative('R388: plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape (loader matcher)', (dir) => {
    edit(dir, 'plugins/primer/hooks/hooks.json', '      {\n        "hooks": [\n          {\n            "type": "command",\n            "command": "node"',
      '      {\n        "matcher": "startup",\n        "hooks": [\n          {\n            "type": "command",\n            "command": "node"');
    bump(dir, 'primer');
  }, 1, ['plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape']);
  negative('R388: plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape (no loader)', (dir) => {
    editJson(dir, 'plugins/primer/hooks/hooks.json', (h) => { h.hooks.SessionStart.pop(); });
    bump(dir, 'primer');
  }, 1, ['plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape']);
  negative('R388: plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape (no subagent entry)', (dir) => {
    editJson(dir, 'plugins/primer/hooks/hooks.json', (h) => { delete h.hooks.SubagentStart; });
    bump(dir, 'primer');
  }, 1, ['plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape']);
  negative('R259: plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape (no PostToolUse entry)', (dir) => {
    editJson(dir, 'plugins/primer/hooks/hooks.json', (h) => { delete h.hooks.PostToolUse; });
    bump(dir, 'primer');
  }, 1, ['plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape']);
  negative('R259: plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape (missing)', (dir) => {
    rmSync(join(dir, 'plugins/primer/hooks/hooks.json'));
    bump(dir, 'primer');
  }, 1, ['plugins/primer/hooks/hooks.json: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape']);
  negative('R344: plugins/guard/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape', (dir) => {
    edit(dir, 'plugins/guard/hooks/hooks.json', '"denied"', '"status"');
    bump(dir, 'guard');
  }, 1, ['plugins/guard/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape']);
  negative('R344: plugins/guard/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape (timeout)', (dir) => {
    edit(dir, 'plugins/guard/hooks/hooks.json', '"timeout": 10', '"timeout": 20');
    bump(dir, 'guard');
  }, 1, ['plugins/guard/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape']);
  negative('R341: plugins/guard/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape (SessionStart matcher)', (dir) => {
    edit(dir, 'plugins/guard/hooks/hooks.json', '"startup"', '"resume"');
    bump(dir, 'guard');
  }, 1, ['plugins/guard/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape']);
  negative('R341: plugins/guard/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape (SessionStart timeout)', (dir) => {
    edit(dir, 'plugins/guard/hooks/hooks.json', '"timeout": 30', '"timeout": 60');
    bump(dir, 'guard');
  }, 1, ['plugins/guard/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape']);
  negative('R341: plugins/guard/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape (SessionStart verb)', (dir) => {
    edit(dir, 'plugins/guard/hooks/hooks.json', '"session-start"', '"status"');
    bump(dir, 'guard');
  }, 1, ['plugins/guard/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape']);
  negative('R344: plugins/guard/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape (missing)', (dir) => {
    rmSync(join(dir, 'plugins/guard/hooks/hooks.json'));
    bump(dir, 'guard');
  }, 1, ['plugins/guard/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape']);
  negative('R344: plugins/guard/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape (PreToolUse script)', (dir) => {
    edit(dir, 'plugins/guard/hooks/hooks.json', '/scripts/ask.mjs', '/scripts/guard.mjs');
    bump(dir, 'guard');
  }, 1, ['plugins/guard/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape']);
  negative('R344: plugins/guard/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape (PreToolUse onFailure)', (dir) => {
    edit(dir, 'plugins/guard/hooks/hooks.json', '"onFailure": "continue"', '"onFailure": "block"');
    bump(dir, 'guard');
  }, 1, ['plugins/guard/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape']);
  negative('R344: plugins/guard/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape (PreToolUse matcher)', (dir) => {
    edit(dir, 'plugins/guard/hooks/hooks.json', '"Bash|PowerShell|mcp__.*"', '"Bash|PowerShell"');
    bump(dir, 'guard');
  }, 1, ['plugins/guard/hooks/hooks.json: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape']);
  negative('R8: <file>: hooks outside plugins/rules/hooks/hooks.json, plugins/primer/hooks/hooks.json and plugins/guard/hooks/hooks.json (hooks.json)', (dir) => {
    put(dir, 'plugins/loop/hooks/hooks.json', '{}\n');
    bump(dir, 'loop');
  }, 1, ['plugins/loop/hooks/hooks.json: hooks outside plugins/rules/hooks/hooks.json, plugins/primer/hooks/hooks.json and plugins/guard/hooks/hooks.json']);
  negative('R8: <file>: hooks outside plugins/rules/hooks/hooks.json, plugins/primer/hooks/hooks.json and plugins/guard/hooks/hooks.json (manifest)', (dir) => {
    editJson(dir, manifest('loop'), (m) => { m.hooks = {}; });
    bump(dir, 'loop');
  }, 1, ['plugins/loop/.claude-plugin/plugin.json: hooks outside plugins/rules/hooks/hooks.json, plugins/primer/hooks/hooks.json and plugins/guard/hooks/hooks.json']);

  negative('R3: <file>:<line>: not ASCII', (dir) => {
    put(dir, extra, 'ok\ncaf\u00e9\nna\u00efve\n');
    bump(dir, 'rules');
  }, 1, [`${extra}:2: not ASCII`]);

  negative('R4: <file>: not the Apache License 2.0 text with Copyright 2026 vibecodedapps.net (root)', (dir) => {
    for (const path of ['LICENSE', 'plugins/rules/LICENSE', 'plugins/loop/LICENSE', 'plugins/audit/LICENSE', 'plugins/primer/LICENSE', 'plugins/gate/LICENSE', 'plugins/guard/LICENSE', 'plugins/review/LICENSE', 'plugins/reimagine/LICENSE']) {
      edit(dir, path, 'Copyright 2026 vibecodedapps.net', 'Copyright 2026 someone');
    }
    for (const name of ['rules', 'loop', 'audit', 'primer', 'gate', 'guard', 'review', 'reimagine']) settle(dir, name);
  }, 1, ['LICENSE: not the Apache License 2.0 text with Copyright 2026 vibecodedapps.net']);
  negative('R4: <file>: not the Apache License 2.0 text with Copyright 2026 vibecodedapps.net (plugin differs)', (dir) => {
    append(dir, 'plugins/loop/LICENSE', 'x\n');
    bump(dir, 'loop');
  }, 1, ['plugins/loop/LICENSE: not the Apache License 2.0 text with Copyright 2026 vibecodedapps.net']);
  negative('R4: <file>: not the Apache License 2.0 text with Copyright 2026 vibecodedapps.net (plugin missing)', (dir) => {
    rmSync(join(dir, 'plugins/loop/LICENSE'));
    bump(dir, 'loop');
  }, 1, ['plugins/loop/LICENSE: not the Apache License 2.0 text with Copyright 2026 vibecodedapps.net']);

  negative('R2: plugins/<dir>/README.md: missing', (dir) => {
    rmSync(join(dir, 'plugins/loop/README.md'));
    bump(dir, 'loop');
  }, 1, ['plugins/loop/README.md: missing']);

  negative('R2: <file>: not something a plugin installs (first segment)', (dir) => {
    put(dir, 'plugins/loop/notes.txt', 'n\n');
    bump(dir, 'loop');
  }, 1, ['plugins/loop/notes.txt: not something a plugin installs']);
  negative('R2: <file>: not something a plugin installs (fixtures segment)', (dir) => {
    put(dir, 'plugins/rules/rules/fixtures/a.txt', 'a\n');
    bump(dir, 'rules');
  }, 1, ['plugins/rules/rules/fixtures/a.txt: not something a plugin installs']);
  negative('R2: <file>: not something a plugin installs (.test. in the name)', (dir) => {
    put(dir, 'plugins/rules/rules/a.test.txt', 'a\n');
    bump(dir, 'rules');
  }, 1, ['plugins/rules/rules/a.test.txt: not something a plugin installs']);

  negative('R6: <file>: an executable file R6 does not list (extension)', (dir) => {
    put(dir, 'plugins/loop/scripts/extra.sh', 'echo x\n');
    bump(dir, 'loop');
  }, 1, ['plugins/loop/scripts/extra.sh: an executable file R6 does not list']);
  negative('R6: <file>: an executable file R6 does not list (git mode 100755)', (dir) => {
    git(dir, 'update-index', '--chmod=+x', 'plugins/rules/README.md');
    bump(dir, 'rules');
  }, 1, ['plugins/rules/README.md: an executable file R6 does not list']);

  negative('R219: <file>: names <match>, which plugins/<dir>/<match> does not hold', (dir) => {
    put(dir, 'plugins/rules/skills/rules/extra.md', 'Run scripts/nope.sh now.\n');
    bump(dir, 'rules');
  }, 1, ['plugins/rules/skills/rules/extra.md: names scripts/nope.sh, which plugins/rules/scripts/nope.sh does not hold']);
  negative('R6: <path>: no test under tests/ names it', (dir) => {
    for (const path of files(dir, 'tests/')) {
      if (basename(path) === 'drift.mjs' || read(dir, path).includes('drift.mjs')) rmSync(join(dir, path));
    }
  }, 1, ['plugins/primer/hooks/drift.mjs: no test under tests/ names it']);
  negative('R6: <path>: no test under tests/ names it (primer.mjs)', (dir) => {
    for (const path of files(dir, 'tests/')) {
      if (basename(path) === 'primer.mjs' || read(dir, path).includes('primer.mjs')) rmSync(join(dir, path));
    }
  }, 1, ['plugins/primer/scripts/primer.mjs: no test under tests/ names it']);
  negative('R6: <path>: no test under tests/ names it (ledger.mjs)', (dir) => {
    for (const path of files(dir, 'tests/')) {
      if (basename(path) === 'ledger.mjs' || read(dir, path).includes('ledger.mjs')) rmSync(join(dir, path));
    }
  }, 1, ['plugins/primer/scripts/ledger.mjs: no test under tests/ names it']);
  negative('R6: <path>: no test under tests/ names it (staged.mjs)', (dir) => {
    for (const path of files(dir, 'tests/')) {
      if (basename(path) === 'staged.mjs' || read(dir, path).includes('staged.mjs')) rmSync(join(dir, path));
    }
  }, 1, ['plugins/primer/scripts/staged.mjs: no test under tests/ names it']);
  negative('R6: <path>: no test under tests/ names it (transcripts.mjs)', (dir) => {
    for (const path of files(dir, 'tests/')) {
      if (basename(path) === 'transcripts.mjs' || read(dir, path).includes('transcripts.mjs')) rmSync(join(dir, path));
    }
  }, 1, ['plugins/primer/scripts/transcripts.mjs: no test under tests/ names it']);
  negative('R6: <path>: no test under tests/ names it (ask.mjs)', (dir) => {
    for (const path of files(dir, 'tests/')) {
      if (basename(path) === 'ask.mjs' || read(dir, path).includes('ask.mjs')) rmSync(join(dir, path));
    }
  }, 1, ['plugins/guard/scripts/ask.mjs: no test under tests/ names it']);

  negative('R223: .gitattributes: lacks the line <line>', (dir) => {
    put(dir, '.gitattributes', '* text=auto eol=lf\n*.mjs text eol=lf\n*.md text eol=lf\n');
  }, 1, ['.gitattributes: lacks the line *.sh text eol=lf']);

  const chat = 'plugins/rules/chat/instructions.md';
  negative('R44: <file>: holds <n> fenced blocks, not one (none)', (dir) => {
    put(dir, chat, '# Chat\n\nNo block here.\n');
    bump(dir, 'rules');
  }, 2, [`${chat}: holds 0 fenced blocks, not one`, `${chat}: names no Concise Plain version`]);
  negative('R44: <file>: holds <n> fenced blocks, not one (two)', (dir) => {
    put(dir, chat, '```\na\n```\n\n```\nb\n```\n');
    bump(dir, 'rules');
  }, 2, [`${chat}: holds 2 fenced blocks, not one`, `${chat}: names no Concise Plain version`]);
  negative('R44: <file>: names Concise Plain v<x>, not v<y> as the style does', (dir) => {
    edit(dir, chat, '(Concise Plain v4.30)', '(Concise Plain v4.16)');
    bump(dir, 'rules');
  }, 1, [`${chat}: names Concise Plain v4.16, not v4.30 as the style does`]);
  negative('R44: <file>: names Concise Plain v<x>, not v<y> as the style does (style bumped)', (dir) => {
    edit(dir, 'plugins/rules/output-styles/concise-plain.md', 'procedures. v4.30.', 'procedures. v4.31.');
    bump(dir, 'rules');
  }, 2, [
    'plugins/rules/output-styles/concise-plain.md: description does not end in v4.30.',
    `${chat}: names Concise Plain v4.30, not v4.31 as the style does`,
  ]);
  negative('R44: <file>: names no Concise Plain version', (dir) => {
    edit(dir, chat, ' (Concise Plain v4.30).', '.');
    bump(dir, 'rules');
  }, 1, [`${chat}: names no Concise Plain version`]);

  const carried = '- Write what leaves the session for its reader.';
  negative('R349: <file>: the item under ## What leaves the run is not an item of core.md (a copy drifts)', (dir) => {
    edit(dir, 'plugins/loop/skills/run/SKILL.md', carried, '- Write what leaves the run for its reader.');
    bump(dir, 'loop');
  }, 1, ['plugins/loop/skills/run/SKILL.md: the item under ## What leaves the run is not an item of plugins/rules/rules/core.md']);
  negative('R349: <file>: the item under ## What leaves the run is not an item of core.md (core.md changes alone)', (dir) => {
    edit(dir, 'plugins/rules/rules/core.md', carried, '- Write what leaves the session for the reader.');
    bump(dir, 'rules');
  }, 4, [
    'plugins/loop/skills/run/SKILL.md: the item under ## What leaves the run is not an item of plugins/rules/rules/core.md',
    'plugins/gate/skills/gate/SKILL.md: the item under ## What leaves the run is not an item of plugins/rules/rules/core.md',
    'plugins/audit/skills/audit/SKILL.md: the item under ## What leaves the run is not an item of plugins/rules/rules/core.md',
    'plugins/review/skills/run/SKILL.md: the item under ## What leaves the run is not an item of plugins/rules/rules/core.md',
  ]);
  negative('R349: <file>: the item under ## What leaves the run is not an item of core.md (a copy stops a sentence short)', (dir) => {
    const skill = 'plugins/audit/skills/audit/SKILL.md';
    const line = read(dir, skill).split(/\r?\n/).find((l) => l.startsWith(carried));
    edit(dir, skill, line, line.slice(0, line.lastIndexOf('. ') + 1));
    settle(dir, 'audit');
  }, 1, ['plugins/audit/skills/audit/SKILL.md: the item under ## What leaves the run is not an item of plugins/rules/rules/core.md']);
  negative('R349: <file>: the item under ## What leaves the run is not an item of core.md (a line under the copy)', (dir) => {
    edit(dir, 'plugins/loop/skills/run/SKILL.md', 'would say themselves.\n', 'would say themselves.\nExcept in a hurry.\n');
    bump(dir, 'loop');
  }, 1, ['plugins/loop/skills/run/SKILL.md: the item under ## What leaves the run is not an item of plugins/rules/rules/core.md']);
  negative('R349: <file>: the item under ## What leaves the run is not an item of core.md (an indented paragraph under the copy)', (dir) => {
    edit(dir, 'plugins/gate/skills/gate/SKILL.md', 'would say themselves.\n', 'would say themselves.\n\n  Except in a hurry.\n');
    bump(dir, 'gate');
  }, 1, ['plugins/gate/skills/gate/SKILL.md: the item under ## What leaves the run is not an item of plugins/rules/rules/core.md']);
  negative('R349: <file>: ## What leaves the run holds <n> items, not one', (dir) => {
    edit(dir, 'plugins/gate/skills/gate/SKILL.md', carried, `* One more.\n${carried}`);
    bump(dir, 'gate');
  }, 1, ['plugins/gate/skills/gate/SKILL.md: ## What leaves the run holds 2 items, not one']);
  negative('R349: <file>: no ## What leaves the run section', (dir) => {
    edit(dir, 'plugins/audit/skills/audit/SKILL.md', '## What leaves the run\n', '## What leaves a run\n');
    settle(dir, 'audit');
  }, 1, ['plugins/audit/skills/audit/SKILL.md: no ## What leaves the run section']);
  negative('R44: <file>: names no Concise Plain version (Kept line lacks it, another mention holds it)', (dir) => {
    edit(dir, chat, ' (Concise Plain v4.30).', '.');
    append(dir, chat, '\nSee (Concise Plain v4.30).\n');
    bump(dir, 'rules');
  }, 1, [`${chat}: names no Concise Plain version`]);

  const loopSkill = 'plugins/loop/skills/run/SKILL.md';
  negative('R219: <file>: no ## Supporting files section', (dir) => {
    edit(dir, loopSkill, '\n## Supporting files\n', '\n## Supporting file\n');
    bump(dir, 'loop');
  }, 1, [`${loopSkill}: no ## Supporting files section`]);
  negative('R219: <file>: ## Supporting files does not name <relative path>', (dir) => {
    put(dir, 'plugins/loop/skills/run/extra.md', '# Extra\n\nReturn to the step that sent you here.\n');
    bump(dir, 'loop');
  }, 1, [`${loopSkill}: ## Supporting files does not name extra.md`]);
  negative('R219: <file>: ## Supporting files names <span>, which does not exist', (dir) => {
    append(dir, loopSkill, '- `gone.md`: never read.\n');
    bump(dir, 'loop');
  }, 1, [`${loopSkill}: ## Supporting files names gone.md, which does not exist`]);
  negative('R219: <file>: the last paragraph names no hand-off', (dir) => {
    append(dir, 'plugins/loop/skills/run/risk.md', '\nThe end.\n');
    bump(dir, 'loop');
  }, 1, ['plugins/loop/skills/run/risk.md: the last paragraph names no hand-off']);

  negative('R121: <file>:<line>: gh api span not closed on the line', (dir) => {
    put(dir, extra, 'a\nRun `gh api --hostname h repos/x/y\n');
    bump(dir, 'rules');
  }, 1, [`${extra}:2: gh api span not closed on the line`]);
  negative('R121: <file>:<line>: gh api span without --hostname', (dir) => {
    put(dir, extra, 'a\nRun `gh api repos/x/y` now.\n');
    bump(dir, 'rules');
  }, 1, [`${extra}:2: gh api span without --hostname`]);
  negative('R121: <file>:<line>: gh api span without --hostname (second command in the span)', (dir) => {
    put(dir, extra, 'Run `gh api --hostname h a; gh api b` now.\n');
    bump(dir, 'rules');
  }, 1, [`${extra}:1: gh api span without --hostname`]);
  positive('R121: spans with --hostname, a bare gh api, an allowed-tools pattern and a fenced block pass', (dir) => {
    put(dir, extra, [
      'Run `gh api --hostname h repos/x/y` now.',
      'Run `gh api repos/x/y --hostname=h` now.',
      'Name `gh api` alone.',
      'Allow `Bash(gh api *)` in the list.',
      '```',
      'gh api repos/x/y',
      '```',
      '',
    ].join('\n'));
    bump(dir, 'rules');
  });

  negative('R162: <file>: frontmatter lacks tools', (dir) => {
    put(dir, 'plugins/loop/agents/x.md', '---\nname: x\n---\nBody.\n');
    bump(dir, 'loop');
  }, 1, ['plugins/loop/agents/x.md: frontmatter lacks tools']);
  negative('R162: <file>: tools entry <entry> is not one of Read, Grep, Glob, Bash, Write (block list)', (dir) => {
    put(dir, 'plugins/loop/agents/x.md', '---\nname: x\ntools:\n  - Read\n  - Edit\n---\nBody.\n');
    bump(dir, 'loop');
  }, 1, ['plugins/loop/agents/x.md: tools entry Edit is not one of Read, Grep, Glob, Bash, Write']);
  negative('R162: <file>: tools entry <entry> is not one of Read, Grep, Glob, Bash, Write (comma-separated)', (dir) => {
    put(dir, 'plugins/loop/agents/x.md', '---\nname: x\ntools: Read, Edit\n---\nBody.\n');
    bump(dir, 'loop');
  }, 1, ['plugins/loop/agents/x.md: tools entry Edit is not one of Read, Grep, Glob, Bash, Write']);
  negative('R162: <file>: tools entry <entry> is not one of Read, Grep, Glob, Bash, Write (flow list)', (dir) => {
    put(dir, 'plugins/loop/agents/x.md', '---\nname: x\ntools: [Read, NotebookEdit]\n---\nBody.\n');
    bump(dir, 'loop');
  }, 1, ['plugins/loop/agents/x.md: tools entry NotebookEdit is not one of Read, Grep, Glob, Bash, Write']);

  negative('R219: <file>: tools entry <entry> is not one of WebFetch (a primer agent)', (dir) => {
    put(dir, 'plugins/primer/agents/x.md', '---\nname: x\ntools:\n  - Read\n---\nBody.\n');
    bump(dir, 'primer');
  }, 1, ['plugins/primer/agents/x.md: tools entry Read is not one of WebFetch']);

  const merger = 'plugins/audit/agents/merger.md';
  const converge = 'plugins/audit/skills/audit/stages/7-converge.md';
  negative('R219: <file>: no fenced ## C<n> item shape (merger)', (dir) => {
    edit(dir, merger, '## C<n>: <title>\n- absorbs', '## D<n>: <title>\n- absorbs');
    settle(dir, 'audit');
  }, 1, [`${merger}: no fenced ## C<n> item shape`]);
  negative('R219: <file>: no fenced ## C<n> item shape (stage 7)', (dir) => {
    edit(dir, converge, '## C<n>: <title>\n   - absorbs', '## D<n>: <title>\n   - absorbs');
    settle(dir, 'audit');
  }, 1, [`${converge}: no fenced ## C<n> item shape`]);
  negative('R219: plugins/audit/agents/merger.md: the ## C<n> item shape differs from plugins/audit/skills/audit/stages/7-converge.md', (dir) => {
    edit(dir, merger, '- tickets: <work-item impact>\n', '- tickets: <work-item impact>\n- extra: <x>\n');
    settle(dir, 'audit');
  }, 1, [`${merger}: the ## C<n> item shape differs from ${converge}`]);

  negative('R219: <file>:<line>: plugin_version literal <literal> differs from the audit manifest <version>', (dir) => {
    put(dir, 'plugins/audit/skills/audit/extra.md', 'The "plugin_version" is "0.1.0-alpha.9".\n');
    settle(dir, 'audit');
  }, 1, ['plugins/audit/skills/audit/extra.md:1: plugin_version literal 0.1.0-alpha.9 differs from the audit manifest 0.1.0-alpha.1']);
  negative('R219: plugins/audit: no plugin_version literal', (dir) => {
    for (const path of files(dir, 'plugins/audit/')) {
      if (read(dir, path).includes('plugin_version')) put(dir, path, read(dir, path).replaceAll('plugin_version', 'plugin_ver'));
    }
    settle(dir, 'audit');
  }, 1, ['plugins/audit: no plugin_version literal']);

  negative('R14: tag rule: not a git work tree', (dir) => rmSync(join(dir, '.git'), { recursive: true, force: true }), 1, ['tag rule: not a git work tree']);
  test('R14: tag rule: the clone is shallow; fetch the full history and tags (git fetch --unshallow --tags)', async () => {
    const source = clean.replaceAll('\\', '/');
    const dir = join(base, `case-${++seq}`);
    git(base, 'clone', '-q', '--depth', '1', `file://${source.startsWith('/') ? '' : '/'}${source}`, dir);
    fails(await lint(dir), 1, ['tag rule: the clone is shallow; fetch the full history and tags (git fetch --unshallow --tags)']);
  });
  negative('R14: <p>: version <v> is below the tag <t>', (dir) => git(dir, 'tag', 'rules--v0.1.0-alpha.3'), 2, [
    'rules: version 0.1.0-alpha.1 is below the tag rules--v0.1.0-alpha.3',
    'CHANGELOG.md: no heading ## rules 0.1.0-alpha.3 for the tag rules--v0.1.0-alpha.3',
  ]);
  negative('R14: <p>: plugins/<p>/ changed since <t>; set a version above <tv> (tracked file)', (dir) => append(dir, 'plugins/rules/README.md', '\nMore.\n'), 1, [
    'rules: plugins/rules/ changed since rules--v0.1.0-alpha.1; set a version above 0.1.0-alpha.1',
  ]);
  negative('R14: <p>: plugins/<p>/ changed since <t>; set a version above <tv> (new file)', (dir) => put(dir, extra, 'x\n'), 1, [
    'rules: plugins/rules/ changed since rules--v0.1.0-alpha.1; set a version above 0.1.0-alpha.1',
  ]);
  negative('R14: <p>: git diff --quiet <t> -- plugins/<p>/ exited <n>', (dir) => {
    const blob = git(dir, 'rev-parse', 'HEAD:README.md').trim();
    git(dir, 'tag', '-d', 'rules--v0.1.0-alpha.1');
    git(dir, 'tag', 'rules--v0.1.0-alpha.1', blob);
    append(dir, 'plugins/rules/README.md', '\nMore.\n');
  }, 1, ['rules: git diff --quiet rules--v0.1.0-alpha.1 -- plugins/rules/ exited 128']);
  positive('R14: a changed plugin with a version above its tag passes without a changelog heading', (dir) => {
    append(dir, 'plugins/rules/README.md', '\nMore.\n');
    bump(dir, 'rules');
  });

  negative('R15: CHANGELOG.md:<line>: heading <heading> is not ## <plugin> <version> - <YYYY-MM-DD>', (dir) => {
    put(dir, 'CHANGELOG.md', changelog([...headings, '## Release notes']));
  }, 1, ['CHANGELOG.md:15: heading Release notes is not ## <plugin> <version> - <YYYY-MM-DD>']);
  negative('R15: CHANGELOG.md:<line>: <plugin> <version> is dated after the heading above it', (dir) => {
    put(dir, 'CHANGELOG.md', changelog([...headings.slice(0, 5), '## rules 0.1.0-alpha.1 - 2026-10-16']));
  }, 1, ['CHANGELOG.md:13: rules 0.1.0-alpha.1 is dated after the heading above it']);
  negative('R15: CHANGELOG.md: no heading ## <p> <tv> for the tag <p>--v<tv>', (dir) => {
    put(dir, 'CHANGELOG.md', changelog(headings.slice(0, 5)));
  }, 1, ['CHANGELOG.md: no heading ## rules 0.1.0-alpha.1 for the tag rules--v0.1.0-alpha.1']);
  negative('R15: CHANGELOG.md:<line>: <p> <hv> has no tag <p>--v<hv>; fetch the tags (git fetch --tags)', (dir) => {
    put(dir, 'CHANGELOG.md', changelog([...headings, '## rules 0.1.0-alpha.0 - 2026-10-01']));
  }, 1, ['CHANGELOG.md:15: rules 0.1.0-alpha.0 has no tag rules--v0.1.0-alpha.0; fetch the tags (git fetch --tags)']);
  negative('R268: CHANGELOG.md:<line>: a retired plugin\'s heading has no tag', (dir) => {
    git(dir, 'tag', '-d', 'repo-docs--v0.1.0-alpha.1');
  }, 1, ['CHANGELOG.md:7: repo-docs 0.1.0-alpha.1 has no tag repo-docs--v0.1.0-alpha.1; fetch the tags (git fetch --tags)']);
  positive('R15: a heading for the current version waits for its tag', (dir) => {
    put(dir, 'CHANGELOG.md', changelog([headings[0], '## rules 0.1.0-alpha.2 - 2026-10-16', ...headings.slice(1)]));
    append(dir, 'plugins/rules/README.md', '\nMore.\n');
    bump(dir, 'rules');
  });

  negative('R10: <file>:<line>: names an email address', (dir) => {
    put(dir, extra, 'Mail someone@example.com now.\n');
    bump(dir, 'rules');
  }, 1, [`${extra}:1: names an email address`]);
  negative('R10: <file>:<line>: names a path under a user\'s home', (dir) => {
    put(dir, extra, 'Open C:/Users/alice/x now.\n');
    bump(dir, 'rules');
  }, 1, [`${extra}:1: names a path under a user's home`]);
  negative('R10: <file>:<line>: names a path under a user\'s home (/home)', (dir) => {
    put(dir, extra, 'Open /home/alice/x now.\n');
    bump(dir, 'rules');
  }, 1, [`${extra}:1: names a path under a user's home`]);
  negative('R10: <file>:<line>: names a path under a user\'s home (lower case)', (dir) => {
    put(dir, extra, 'Open c:/users/alice/x now.\n');
    bump(dir, 'rules');
  }, 1, [`${extra}:1: names a path under a user's home`]);
  negative('R10: <file>:<line>: names a repository other than this one', (dir) => {
    put(dir, extra, 'See https://github.com/someone/other for it.\n');
    bump(dir, 'rules');
  }, 1, [`${extra}:1: names a repository other than this one`]);
  positive('R10: an address at a .invalid domain passes', (dir) => {
    put(dir, extra, 'Mail audit@example.invalid now.\n');
    bump(dir, 'rules');
  });
  positive('R10: a placeholder home path passes', (dir) => {
    put(dir, extra, 'Open /home/<user>/x now.\n');
    bump(dir, 'rules');
  });
  positive('R10: a placeholder repository passes', (dir) => {
    put(dir, extra, 'See https://github.com/owner/repo for it.\n');
    bump(dir, 'rules');
  });
  positive('R10: other placeholders and this repository pass', (dir) => {
    put(dir, extra, [
      'Clone git@github.com:vibecodedapps-official/reimagine-engine.git now.',
      `Or ${repoUrl} here, or ${repoUrl}.`,
      'Open /Users/you/x and C:/Users/<name>/y and /home/$USER/z.',
      'See https://github.com/example-org/y and https://github.com/:owner/repo.',
      '',
    ].join('\n'));
    bump(dir, 'rules');
  });

  const token = ['zebra', 'quux'].join('-');
  const absent = ['none', 'here'].join('-');
  const denied = (list) => ({ LINT_DENY_TOKENS: list });

  test('R220: <file>:<line>: holds a token from LINT_DENY_TOKENS', async () => {
    const dir = caseDir();
    put(dir, 'docs/notes.md', 'one\n' + 'Zebra' + '-QUUX' + ' two\n');
    const r = await lint(dir, denied(' ' + token + ' ,,'));
    fails(r, 1, ['docs/notes.md:2: holds a token from LINT_DENY_TOKENS']);
    assert.ok(!r.stdout.toLowerCase().includes('zebra'), shown(r));
  });
  test('R220: the first line of each file with a token is reported once, whichever token matches', async () => {
    const dir = caseDir();
    put(dir, 'docs/a.md', token + '\nnext\n');
    put(dir, 'docs/b.md', 'one\ntwo\n' + token + '\n' + token + '\n');
    fails(await lint(dir, denied(absent + ',' + token)), 2, [
      'docs/a.md:1: holds a token from LINT_DENY_TOKENS',
      'docs/b.md:3: holds a token from LINT_DENY_TOKENS',
    ]);
  });
  test('R220: a UTF-16 file with a byte order mark is scanned as text', async () => {
    const dir = caseDir();
    writeFileSync(join(dir, 'docs/a.md'), Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from('one\n' + token + '\n', 'utf16le')]));
    writeFileSync(join(dir, 'docs/b.md'), Buffer.concat([Buffer.from([0xfe, 0xff]), Buffer.from('one\ntwo\n' + token + '\n', 'utf16le').swap16()]));
    fails(await lint(dir, denied(token)), 2, [
      'docs/a.md:2: holds a token from LINT_DENY_TOKENS',
      'docs/b.md:3: holds a token from LINT_DENY_TOKENS',
    ]);
  });
  test('R220: a token that no file holds passes', async () => {
    passes(await lint(caseDir(), denied(' ' + token + ' ,,')));
  });
  test('R220: a list of empty pieces passes', async () => {
    const dir = caseDir();
    put(dir, 'docs/notes.md', 'one\n');
    passes(await lint(dir, denied(' , ,,')));
  });
});
