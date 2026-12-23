// Runs plugins/primer/scripts/ledger.mjs as a child process against a configuration directory of its own, with feedback logs
// and a store, and holds each form's output and the ledger file to literals. A store under git shows a fold's commit.
import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { main } from '../../plugins/primer/scripts/ledger.mjs';

const SCRIPT = fileURLToPath(new URL('../../plugins/primer/scripts/ledger.mjs', import.meta.url));
const slash = (p) => p.replaceAll('\\', '/');

let base, env, seq = 0;

const write = (dir, path, text) => {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), text);
};
const git = (cwd, ...args) => {
  const r = spawnSync('git', ['-c', 'user.name=fixture', '-c', 'user.email=fixture@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'init.defaultBranch=main', ...args], { cwd, env, encoding: 'utf8' });
  assert.equal(r.status, 0, `git ${args.join(' ')}\n${r.stderr}`);
  return r.stdout;
};
// A configuration directory with three feedback logs and an empty store.
const config = () => {
  const dir = join(base, `config-${++seq}`);
  for (const day of ['2026-11-01', '2026-11-02', '2026-11-03']) write(dir, `feedback/${day}.md`, '# Log\n');
  mkdirSync(join(dir, 'reimagine-primer', 'store'), { recursive: true });
  return { dir, ledger: join(dir, 'reimagine-primer', 'store', 'ledger.jsonl') };
};
const run = (cfg, ...args) => spawnSync(process.execPath, [SCRIPT, ...args], { cwd: base, env: { ...env, CLAUDE_CONFIG_DIR: cfg.dir }, encoding: 'utf8' });
const runs = (cfg, ...args) => new Promise((done) => {
  const child = spawn(process.execPath, [SCRIPT, ...args], { cwd: base, env: { ...env, CLAUDE_CONFIG_DIR: cfg.dir } });
  let text = '';
  child.stdout.on('data', (d) => { text += d; });
  child.on('close', (status) => done([status, text]));
});
const out = (cfg, ...args) => { const r = run(cfg, ...args); return [r.status, r.stdout]; };
// A stamp's count lines: the line that holds the day of the review follows the clock, and one test holds it.
const counts = (stamp) => readFileSync(stamp, 'utf8').split('\n').filter((l) => !l.endsWith('\t.day')).join('\n');
const lines = (cfg) => readFileSync(cfg.ledger, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));

before(() => {
  base = realpathSync.native(mkdtempSync(join(tmpdir(), 'primer-ledger-')));
  const empty = join(base, 'empty.gitconfig');
  writeFileSync(empty, '');
  const home = join(base, 'home');
  mkdirSync(home);
  env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: empty, GIT_CEILING_DIRECTORIES: base, CLAUDE_CONFIG_DIR: join(base, 'no-config'), HOME: home, USERPROFILE: home, XDG_CONFIG_HOME: join(base, 'xdg') };
  for (const k of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE']) delete env[k];
});
after(() => rmSync(base, { recursive: true, force: true }));

describe('ledger', () => {
  test('an item is added once, seen again across logs, held, brought back by a later log, and folded', () => {
    const cfg = config();
    assert.deepEqual(out(cfg), [0, `ledger: ${cfg.ledger}\nno items\n`]);
    assert.deepEqual(out(cfg, '--add', '2026-11-01.md', 'The release date was copied, not pointed to.'),
      [0, `primer: wrote ${cfg.ledger}\n+ L1 open, seen 1: The release date was copied, not pointed to. (2026-11-01.md)\n`]);
    assert.deepEqual(out(cfg, '--add', '2026-11-02.md', 'the release date was copied, not pointed to.'),
      [1, 'primer: L1 already states that gap; use --seen L1 <log>\n']);
    assert.deepEqual(out(cfg, '--seen', 'L1', '2026-11-02.md'),
      [0, `primer: wrote ${cfg.ledger}\n~ L1 open, seen 2: The release date was copied, not pointed to. (2026-11-01.md, 2026-11-02.md)\n`]);
    assert.deepEqual(out(cfg, '--seen', 'L1', '2026-11-02.md'), [1, 'primer: L1 already counts 2026-11-02.md\n']);
    assert.equal(out(cfg, '--set', 'L1', 'held')[1].split('\n')[1], '~ L1 held, seen 2: The release date was copied, not pointed to. (2026-11-01.md, 2026-11-02.md)');
    assert.equal(out(cfg, '--seen', 'L1', '2026-11-03.md')[1].split('\n')[1],
      '~ L1 open, seen 3: The release date was copied, not pointed to. (2026-11-01.md, 2026-11-02.md, 2026-11-03.md)');
    write(base, `layers-${seq}/shared.md`, 'A release date is read from the changelog.\n');
    const place = join(base, `layers-${seq}`, 'shared.md');
    assert.equal(out(cfg, '--set', 'L1', 'folded', '--place', place)[1].split('\n')[1],
      `~ L1 folded in ${slash(place)}, seen 3: The release date was copied, not pointed to. (2026-11-01.md, 2026-11-02.md, 2026-11-03.md)`);
    // A fold keeps its day, which is the clock's and so is held to its form alone.
    const [{ at, ...rest }] = lines(cfg);
    assert.match(at, /^\d{4}-\d{2}-\d{2}$/);
    assert.deepEqual(rest, { id: 'L1', gap: 'The release date was copied, not pointed to.', logs: ['2026-11-01.md', '2026-11-02.md', '2026-11-03.md'],
      status: 'folded', place: slash(place), commit: null, by: null, seen: 3, failed: [], worked: [] });
  });

  test('a later log that trips on a folded rule counts as its failure, and one that says it worked counts for it', () => {
    const cfg = config();
    write(base, `layers-${seq}/shared.md`, 'Commits name no tool.\n');
    const place = join(base, `layers-${seq}`, 'shared.md');
    out(cfg, '--add', '2026-11-01.md', 'A commit named a tool.');
    out(cfg, '--set', 'L1', 'folded', '--place', place);
    // A log dated the day of the fold or before it was written without the rule: it is seen, and is no failure of the rule.
    assert.equal(out(cfg, '--seen', 'L1', '2026-11-02.md')[1].split('\n')[1],
      `~ L1 folded in ${slash(place)}, seen 2: A commit named a tool. (2026-11-01.md, 2026-11-02.md)`);
    write(cfg.dir, 'feedback/2099-01-01.md', '# Log\n');
    assert.equal(out(cfg, '--seen', 'L1', '2099-01-01.md')[1].split('\n')[1],
      `~ L1 folded in ${slash(place)}, seen 3, failed 1: A commit named a tool. (2026-11-01.md, 2026-11-02.md, 2099-01-01.md)`);
    assert.equal(out(cfg, '--worked', 'L1', '2026-11-03.md')[1].split('\n')[1],
      `~ L1 folded in ${slash(place)}, seen 3, failed 1, worked 1: A commit named a tool. (2026-11-01.md, 2026-11-02.md, 2099-01-01.md)`);
    assert.deepEqual(out(cfg, '--worked', 'L1', '2026-11-03.md'), [1, 'primer: L1 already counts 2026-11-03.md as worked\n']);
    out(cfg, '--add', '2026-11-03.md', 'A second gap.');
    assert.deepEqual(out(cfg, '--worked', 'L2', '2026-11-03.md'), [1, 'primer: L2 is open; only a folded rule can have worked\n']);
    assert.equal(out(cfg, '--set', 'L2', 'superseded', '--by', 'L1')[1].split('\n')[1], '~ L2 superseded by L1, seen 1: A second gap. (2026-11-03.md)');
    assert.deepEqual(out(cfg, '--seen', 'L2', '2026-11-01.md'), [1, 'primer: L2 is superseded by L1; record it there\n']);
    assert.deepEqual(out(cfg, '--set', 'L1', 'superseded', '--by', 'L2'), [1, 'primer: L2 is superseded by L1; name an item that is not superseded\n']);
    // The listing gives the fold's day. The day of this fold is the clock's, so one is written into the ledger for the line.
    writeFileSync(cfg.ledger, readFileSync(cfg.ledger, 'utf8').replace(/"at":"\d{4}-\d{2}-\d{2}"/, '"at":"2026-11-05"'));
    assert.deepEqual(out(cfg), [0, [`ledger: ${cfg.ledger}`, `L1 folded 2026-11-05 in ${slash(place)}, seen 4, failed 1, worked 1: A commit named a tool. (2026-11-01.md, 2026-11-02.md, 2099-01-01.md, 2026-11-03.md)`,
      'L2 superseded by L1, seen 1: A second gap. (2026-11-03.md)', ''].join('\n')]);
    // A fold recorded with no day, as a ledger written before the day was kept holds it, counts every log after it as a failure.
    const old = config();
    writeFileSync(old.ledger, `${JSON.stringify({ id: 'L1', gap: 'One.', logs: ['2026-11-01.md'], status: 'folded', place: 'shared.md', commit: null, by: null, seen: 1, failed: [], worked: [] })}\n`);
    assert.equal(out(old, '--seen', 'L1', '2026-11-02.md')[1].split('\n')[1], '~ L1 folded in shared.md, seen 2, failed 1: One. (2026-11-01.md, 2026-11-02.md)');
    // The fold's own day is no failure, and the day after it is the first that is.
    const dated = config();
    for (const day of ['2026-11-05', '2026-11-06']) write(dated.dir, `feedback/${day}.md`, '# Log\n');
    writeFileSync(dated.ledger, `${JSON.stringify({ id: 'L1', gap: 'One.', logs: ['2026-11-01.md'], status: 'folded', place: 'shared.md', commit: null, by: null, seen: 1, failed: [], worked: [], at: '2026-11-05' })}\n`);
    assert.equal(out(dated, '--seen', 'L1', '2026-11-05.md')[1].split('\n')[1], '~ L1 folded in shared.md, seen 2: One. (2026-11-01.md, 2026-11-05.md)');
    assert.equal(out(dated, '--seen', 'L1', '2026-11-06.md')[1].split('\n')[1], '~ L1 folded in shared.md, seen 3, failed 1: One. (2026-11-01.md, 2026-11-05.md, 2026-11-06.md)');
    assert.deepEqual(out(dated), [0, `ledger: ${dated.ledger}\nL1 folded 2026-11-05 in shared.md, seen 3, failed 1: One. (2026-11-01.md, 2026-11-05.md, 2026-11-06.md)\n`]);
  });

  test('an item that replaces one that had replaced another takes both, and a superseded item stays so', () => {
    const cfg = config();
    out(cfg, '--add', '2026-11-01.md', 'One.');
    out(cfg, '--add', '2026-11-02.md', 'Two.');
    out(cfg, '--add', '2026-11-03.md', 'Three.');
    out(cfg, '--set', 'L2', 'superseded', '--by', 'L1');
    out(cfg, '--set', 'L1', 'superseded', '--by', 'L3');
    assert.deepEqual(out(cfg, '--set', 'L2', 'open'), [1, 'primer: L2 is superseded by L3, which counts its logs; it stays so\n']);
    assert.deepEqual(out(cfg), [0, [`ledger: ${cfg.ledger}`, 'L1 superseded by L3, seen 2: One. (2026-11-01.md, 2026-11-02.md)', 'L2 superseded by L3, seen 1: Two. (2026-11-02.md)',
      'L3 open, seen 3: Three. (2026-11-03.md, 2026-11-01.md, 2026-11-02.md)', ''].join('\n')]);
  });

  test('a fold into a place git tracks records its commit, and is refused without one', () => {
    const cfg = config();
    const store = join(base, `versioned-${seq}`);
    write(store, 'shared.md', 'Every mapped repository uses LF line ends.\n');
    git(store, 'init', '-q');
    git(store, 'add', '-A');
    git(store, 'commit', '-q', '-m', 'fold');
    const sha = git(store, 'rev-parse', 'HEAD').trim();
    const place = join(store, 'shared.md');
    out(cfg, '--add', '2026-11-01.md', 'Line ends were mixed.');
    assert.deepEqual(out(cfg, '--set', 'L1', 'folded', '--place', place), [1, `primer: git tracks ${place}; --commit names the commit that folded it\n`]);
    assert.deepEqual(out(cfg, '--set', 'L1', 'folded', '--place', place, '--commit', 'nope'), [1, `primer: nope is not a commit of the repository that holds ${place}\n`]);
    assert.equal(out(cfg, '--set', 'L1', 'folded', '--place', place, '--commit', 'HEAD')[1].split('\n')[1],
      `~ L1 folded in ${slash(place)} at ${sha.slice(0, 12)}, seen 1: Line ends were mixed. (2026-11-01.md)`);
    assert.equal(lines(cfg)[0].commit, sha);
    write(base, `loose-${seq}.md`, 'x\n');
    assert.deepEqual(out(cfg, '--set', 'L1', 'folded', '--place', join(base, `loose-${seq}.md`), '--commit', 'HEAD'),
      [1, `primer: git does not track ${join(base, `loose-${seq}.md`)}, so the fold has no commit\n`]);
  });

  test('a fold into a file of a store git tracks needs no commit, since a run makes none there', () => {
    const cfg = config();
    const store = join(cfg.dir, 'reimagine-primer', 'store');
    write(store, 'shared.md', 'Every mapped repository uses LF line ends.\n');
    git(store, 'init', '-q');
    git(store, 'add', '-A');
    git(store, 'commit', '-q', '-m', 'store');
    out(cfg, '--add', '2026-11-01.md', 'Line ends were mixed.');
    assert.deepEqual(out(cfg, '--set', 'L1', 'folded', '--place', join(store, 'shared.md')),
      [0, `primer: wrote ${cfg.ledger}\n~ L1 folded in shared.md, seen 1: Line ends were mixed. (2026-11-01.md)\n`]);
    assert.equal(lines(cfg)[0].commit, null);
    const sha = git(store, 'rev-parse', 'HEAD').trim();
    assert.equal(out(cfg, '--set', 'L1', 'folded', '--place', join(store, 'shared.md'), '--commit', 'HEAD')[1].split('\n')[1],
      `~ L1 folded in shared.md at ${sha.slice(0, 12)}, seen 1: Line ends were mixed. (2026-11-01.md)`);
  });

  test('a fold into a tracked file of the repository that holds the machine\'s directory needs no commit, a layer or not', () => {
    const cfg = config();
    const here = join(base, `machine-${seq}`);
    write(cfg.dir, 'reimagine-primer/config.json', JSON.stringify({ local: here }));
    write(here, 'machine/app.md', 'The app group keeps its database on port 5433 here.\n');
    write(here, 'notes/CLAUDE.md', '# Notes\n');
    git(here, 'init', '-q');
    git(here, 'add', '-A');
    git(here, 'commit', '-q', '-m', 'machine');
    out(cfg, '--add', '2026-11-01.md', 'One.');
    assert.equal(out(cfg, '--set', 'L1', 'folded', '--place', join(here, 'notes', 'CLAUDE.md'))[1].split('\n')[1],
      `~ L1 folded in ${slash(join(here, 'notes', 'CLAUDE.md'))}, seen 1: One. (2026-11-01.md)`);
    assert.equal(lines(cfg)[0].commit, null);
    assert.equal(out(cfg, '--set', 'L1', 'folded', '--place', join(here, 'machine', 'app.md'))[1].split('\n')[1],
      `~ L1 folded in ${slash(join(here, 'machine', 'app.md'))}, seen 1: One. (2026-11-01.md)`);
  });

  test('a fold into a tracked file beside the store, in the repository that holds it, needs no commit, and one in another repository does', () => {
    const cfg = config();
    const hub = join(base, `hub-${seq}`), other = join(base, `other-${seq}`);
    write(cfg.dir, 'reimagine-primer/config.json', JSON.stringify({ store: join(hub, 'context') }));
    write(hub, 'context/shared.md', 'Every mapped repository uses LF line ends.\n');
    write(hub, 'rules/CLAUDE.md', '# Rules\n');
    write(other, 'CLAUDE.md', '# Other\n');
    for (const dir of [hub, other]) {
      git(dir, 'init', '-q');
      git(dir, 'add', '-A');
      git(dir, 'commit', '-q', '-m', 'files');
    }
    const ledger = join(hub, 'context', 'ledger.jsonl');
    out(cfg, '--add', '2026-11-01.md', 'One.');
    assert.deepEqual(out(cfg, '--set', 'L1', 'folded', '--place', join(hub, 'rules', 'CLAUDE.md')),
      [0, `primer: wrote ${ledger}\n~ L1 folded in ${slash(join(hub, 'rules', 'CLAUDE.md'))}, seen 1: One. (2026-11-01.md)\n`]);
    assert.equal(JSON.parse(readFileSync(ledger, 'utf8').trim()).commit, null);
    assert.deepEqual(out(cfg, '--set', 'L1', 'folded', '--place', join(other, 'CLAUDE.md')),
      [1, `primer: git tracks ${join(other, 'CLAUDE.md')}; --commit names the commit that folded it\n`]);
    // A repository inside the one that holds the store tracks its own files, and a run may commit there.
    const nested = join(hub, 'vendor', 'kit');
    write(nested, 'CLAUDE.md', '# Kit\n');
    git(nested, 'init', '-q');
    git(nested, 'add', '-A');
    git(nested, 'commit', '-q', '-m', 'kit');
    assert.deepEqual(out(cfg, '--set', 'L1', 'folded', '--place', join(nested, 'CLAUDE.md')),
      [1, `primer: git tracks ${join(nested, 'CLAUDE.md')}; --commit names the commit that folded it\n`]);
    // A linked worktree of the repository that holds the store is that repository.
    const tree = join(base, `tree-${seq}`);
    git(hub, 'worktree', 'add', '-q', '-b', 'side', tree);
    assert.deepEqual(out(cfg, '--set', 'L1', 'folded', '--place', join(tree, 'rules', 'CLAUDE.md')),
      [0, `primer: wrote ${ledger}\n~ L1 folded in ${slash(join(tree, 'rules', 'CLAUDE.md'))}, seen 1: One. (2026-11-01.md)\n`]);
    const inner = join(hub, 'context', 'kit');
    write(inner, 'CLAUDE.md', '# Kit\n');
    git(inner, 'init', '-q');
    git(inner, 'add', '-A');
    git(inner, 'commit', '-q', '-m', 'kit');
    assert.deepEqual(out(cfg, '--set', 'L1', 'folded', '--place', join(inner, 'CLAUDE.md')),
      [1, `primer: git tracks ${join(inner, 'CLAUDE.md')}; --commit names the commit that folded it\n`]);
    // A commit named for such a file is still recorded.
    const sha = git(hub, 'rev-parse', 'HEAD').trim();
    assert.equal(out(cfg, '--set', 'L1', 'folded', '--place', join(hub, 'rules', 'CLAUDE.md'), '--commit', 'HEAD')[1].split('\n')[1],
      `~ L1 folded in ${slash(join(hub, 'rules', 'CLAUDE.md'))} at ${sha.slice(0, 12)}, seen 1: One. (2026-11-01.md)`);
  });

  test('R397: --reviewed writes the day of the review as the stamp\'s .day line', async () => {
    const cfg = config(), dir = join(base, 'dated'), stamp = join(cfg.dir, 'feedback', '.reviewed'), key = dir.replace(/[^A-Za-z0-9]/g, '-');
    write(dir, 'README.md', '# x\n');
    git(dir, 'init', '-q');
    const { main } = await import(pathToFileURL(SCRIPT).href);
    const at = (now) => main(['--reviewed', '--for', dir], { env: { ...env, CLAUDE_CONFIG_DIR: cfg.dir }, home: join(base, 'home'), cwd: dir, now });
    // Another repository's lines stay, its day among them, and a second review replaces this repository's day.
    writeFileSync(stamp, 'another-key\t5\t2026-11-01.md\nanother-key\t20261101\t.day\n');
    at(new Date(2026, 10, 5, 12));
    assert.equal(readFileSync(stamp, 'utf8'), `another-key\t5\t2026-11-01.md\nanother-key\t20261101\t.day\n${key}\t0\t2026-11-01.md\n${key}\t0\t2026-11-02.md\n${key}\t0\t2026-11-03.md\n${key}\t20261105\t.day\n`);
    at(new Date(2026, 10, 6, 12));
    assert.equal(readFileSync(stamp, 'utf8'), `another-key\t5\t2026-11-01.md\nanother-key\t20261101\t.day\n${key}\t0\t2026-11-01.md\n${key}\t0\t2026-11-02.md\n${key}\t0\t2026-11-03.md\n${key}\t20261106\t.day\n`);
  });

  test('a fold is recorded by its path inside the store, as <config>/ under the config folder, as ~/ under the home directory, and else in full', () => {
    const cfg = config();
    write(cfg.dir, 'reimagine-primer/store/groups/app.md', 'The app group builds with npm run build.\n');
    write(base, 'home/notes/machine.md', 'This machine keeps its checkouts on one disk.\n');
    out(cfg, '--add', '2026-11-01.md', 'One.');
    assert.equal(out(cfg, '--set', 'L1', 'folded', '--place', join(cfg.dir, 'reimagine-primer', 'store', 'groups', 'app.md'))[1].split('\n')[1],
      '~ L1 folded in groups/app.md, seen 1: One. (2026-11-01.md)');
    assert.equal(lines(cfg)[0].place, 'groups/app.md');
    write(cfg.dir, 'reimagine-primer/machine/app.md', 'The app group keeps its database on port 5433 here.\n');
    assert.equal(out(cfg, '--set', 'L1', 'folded', '--place', join(cfg.dir, 'reimagine-primer', 'machine', 'app.md'))[1].split('\n')[1],
      '~ L1 folded in <config>/reimagine-primer/machine/app.md, seen 1: One. (2026-11-01.md)');
    assert.equal(lines(cfg)[0].place, '<config>/reimagine-primer/machine/app.md');
    assert.equal(out(cfg, '--set', 'L1', 'folded', '--place', join(base, 'home', 'notes', 'machine.md'))[1].split('\n')[1],
      '~ L1 folded in ~/notes/machine.md, seen 1: One. (2026-11-01.md)');
  });

  test('each form the ledger does not take is refused with one line and writes nothing', () => {
    const cfg = config();
    const forms = 'primer: ledger takes nothing, --unread, --reviewed --for <root> [<log>=<count> ...], --notes <memory directory>, --add <log> <gap>, --seen <id> <log>, --worked <id> <log>, or --set <id> <status> '
      + 'with --place <file> [--commit <sha>] for folded and --by <id> for superseded\n';
    assert.deepEqual(out(cfg, '--add', '2026-11-01.md'), [1, forms]);
    assert.deepEqual(out(cfg, '--drop', 'L1'), [1, forms]);
    assert.deepEqual(out(cfg, '--unread', 'all'), [1, forms]);
    assert.deepEqual(out(cfg, '--unread'), [1, `primer: ${base} is in no git work tree\n`]);
    assert.deepEqual(out(cfg, '--add', 'missing.md', 'A gap.'), [1, `primer: ${join(cfg.dir, 'feedback', 'missing.md')} is not a feedback log\n`]);
    assert.deepEqual(out(cfg, '--add', '../feedback', 'A gap.'), [1, `primer: ${join(cfg.dir, 'feedback', '../feedback')} is not a feedback log\n`]);
    assert.deepEqual(out(cfg, '--add', '2026-11-01.md', 'two\nlines'), [1, 'primer: a gap is one line of text\n']);
    assert.deepEqual(out(cfg, '--seen', 'L9', '2026-11-01.md'), [1, 'primer: the ledger holds no item L9\n']);
    out(cfg, '--add', '2026-11-01.md', 'A gap.');
    const before = readFileSync(cfg.ledger, 'utf8');
    assert.deepEqual(out(cfg, '--set', 'L1', 'done'), [1, 'primer: a status is one of open, folded, rejected, held, superseded, not done\n']);
    assert.deepEqual(out(cfg, '--set', 'L1', 'folded'), [1, forms]);
    assert.deepEqual(out(cfg, '--set', 'L1', 'held', '--by', 'L1'), [1, forms]);
    assert.deepEqual(out(cfg, '--set', 'L1', 'superseded', '--by', 'L1'), [1, 'primer: L1 cannot supersede itself\n']);
    assert.equal(readFileSync(cfg.ledger, 'utf8'), before);
    writeFileSync(cfg.ledger, '{"id":"x"}\n');
    assert.deepEqual(out(cfg), [1, `primer: ${cfg.ledger} is not a primer ledger\n`]);
  });

  test('review.json names more log directories, whose logs go by their paths, and --notes lists the notes a review reads', () => {
    const cfg = config(), dir = join(base, 'kit'), logs = join(cfg.dir, 'feedback'), stamp = join(logs, '.reviewed'), key = dir.replace(/[^A-Za-z0-9]/g, '-');
    const more = join(base, 'more-logs'), home = join(base, 'home', 'logs'), deep = slash(join(more, '2026-11', '2026-11-20.md')), review = join(cfg.dir, 'reimagine-primer', 'review.json');
    const at = (...args) => { const r = spawnSync(process.execPath, [SCRIPT, ...args], { cwd: dir, env: { ...env, CLAUDE_CONFIG_DIR: cfg.dir }, encoding: 'utf8' }); return [r.status, r.stdout]; };
    write(dir, 'README.md', '# x\n');
    git(dir, 'init', '-q');
    write(more, '2026-11/2026-11-20.md', '## kit: from another directory\n');
    write(home, '2026-11-21.md', '## kit: under the home directory\n');
    write(cfg.dir, 'reimagine-primer/review.json', JSON.stringify({ logs: [slash(more), '~/logs'], repositories: { [slash(dir)]: { skip: ['B.md', 'gone.md'] } } }));
    assert.deepEqual(at('--unread'), [0, `feedback: ${logs}, ${more}, ${home}\nfor: ${slash(dir)}\n${slash(join(home, '2026-11-21.md'))} entry 1: kit: under the home directory\n${deep} entry 1: kit: from another directory\nthrough: ${slash(join(home, '2026-11-21.md'))}=1\nthrough: ${deep}=1\nunread: 2 for this repository, 0 for another or none\n`]);
    // The ledger holds such a log as the store holds a path, and takes no file outside the directories.
    assert.deepEqual(at('--add', deep, 'A gap.'), [0, `primer: wrote ${cfg.ledger}\n+ L1 open, seen 1: A gap. (${deep})\n`]);
    assert.deepEqual(at('--seen', 'L1', join(home, '2026-11-21.md')), [0, `primer: wrote ${cfg.ledger}\n~ L1 open, seen 2: A gap. (${deep}, ~/logs/2026-11-21.md)\n`]);
    assert.deepEqual(at('--seen', 'L1', '~/logs/2026-11-21.md'), [1, 'primer: L1 already counts ~/logs/2026-11-21.md\n']);
    write(base, 'elsewhere.md', '## kit: no log\n');
    assert.deepEqual(at('--seen', 'L1', join(base, 'elsewhere.md')), [1, `primer: ${join(base, 'elsewhere.md')} is not a feedback log\n`]);
    assert.deepEqual(at('--reviewed', '--for', dir), [0, `primer: wrote ${stamp}\nreviewed: 5 logs through their last entries, for ${slash(dir)}; marked read: 2 for this repository, 0 for another or none\n`]);
    assert.equal(counts(stamp), `${key}\t0\t2026-11-01.md\n${key}\t0\t2026-11-02.md\n${key}\t0\t2026-11-03.md\n${key}\t1\t${slash(join(home, '2026-11-21.md'))}\n${key}\t1\t${deep}\n`);
    assert.deepEqual(at('--unread'), [0, `feedback: ${logs}, ${more}, ${home}\nfor: ${slash(dir)}\nunread: 0 for this repository, 0 for another or none\n`]);
    const memory = join(base, 'memory-kit'), note = (type) => `---\nname: x\nmetadata:\n  type: ${type}\n  modified: 2026-11-0${type.length}T00:00:00.000Z\n---\n\nText.\n`;
    const index = '- [A](a.md) - one\n- [B](b.md) - two\n  * [C](c.md) - three\n- [Out](../out.md) - four\n1. **[None](none.md)** - five\n';
    write(memory, 'MEMORY.md', index);
    for (const [name, type] of [['a', 'feedback'], ['b', 'project'], ['c', 'user']]) write(memory, `${name}.md`, note(type));
    assert.deepEqual(at('--notes', memory), [0, `notes: ${memory}\nindex: MEMORY.md, 5 lines, ${Buffer.byteLength(index)} bytes\na.md feedback 2026-11-08T00:00:00.000Z\nc.md user 2026-11-04T00:00:00.000Z\nnone.md ? ?\nread: 3 notes, 1 left out by ${review}\nleft out and not listed in MEMORY.md: 1\n`]);
    rmSync(review);
    assert.deepEqual(at('--notes', memory).slice(0, 1).concat(at('--notes', memory)[1].split('\n').slice(-2)), [0, 'read: 4 notes, 0 left out', '']);
    assert.deepEqual(at('--notes', join(base, 'no-memory')), [1, `primer: ${join(base, 'no-memory')} is no directory\n`]);
    assert.deepEqual(at('--notes', '~/no-memory'), [1, `primer: ${join(base, 'home', 'no-memory')} is no directory\n`]);
    write(cfg.dir, 'reimagine-primer/review.json', '[]');
    for (const args of [['--unread'], ['--notes', memory], ['--add', deep, 'Another gap.']]) assert.deepEqual(at(...args), [1, `primer: ${review} is not a primer review file\n`], args[0]);
  });

  test('a log reached twice is one log, and a log of another directory named as one of the config folder stays apart', () => {
    const cfg = config(), dir = join(base, 'twice'), logs = join(cfg.dir, 'feedback'), stamp = join(logs, '.reviewed'), more = join(base, 'twice-logs'), far = slash(join(more, '2026-11-01.md'));
    const at = (...args) => { const r = spawnSync(process.execPath, [SCRIPT, ...args], { cwd: dir, env: { ...env, CLAUDE_CONFIG_DIR: cfg.dir }, encoding: 'utf8' }); return [r.status, r.stdout]; };
    write(dir, 'README.md', '# x\n');
    git(dir, 'init', '-q');
    write(more, '2026-11-01.md', '## twice: in the other directory\n');
    write(cfg.dir, 'reimagine-primer/review.json', JSON.stringify({ logs: [slash(logs), slash(more), slash(more)] }));
    assert.deepEqual(at('--unread'), [0, `feedback: ${logs}, ${more}\nfor: ${slash(dir)}\n${far} entry 1: twice: in the other directory\nthrough: ${far}=1\nunread: 1 for this repository, 0 for another or none\n`]);
    assert.deepEqual(at('--reviewed', '--for', dir).slice(0, 1), [0]);
    assert.deepEqual(counts(stamp).split('\n').map((l) => l.split('\t').slice(1).join(' ')), ['0 2026-11-01.md', '0 2026-11-02.md', '0 2026-11-03.md', `1 ${far}`, '']);
    // The ledger takes by path only a log the review reads, and a log of the config folder by its name however it is given.
    write(more, 'a/b/c/too-deep.md', '## twice: too deep\n');
    write(more, 'notes.txt', '## twice: no log\n');
    for (const f of [join(more, 'a', 'b', 'c', 'too-deep.md'), join(more, 'notes.txt')]) assert.deepEqual(at('--add', f, 'A gap from a file no review reads.'), [1, `primer: ${f} is not a feedback log\n`], f);
    assert.deepEqual(at('--add', join(logs, '2026-11-01.md'), 'A gap from a log given by its path.').slice(0, 1), [0]);
    assert.deepEqual(lines(cfg).map((x) => x.logs), [['2026-11-01.md']]);
    // A log found under another letter case is held by the name the review reads it by.
    assert.deepEqual(at('--seen', 'L1', far).slice(0, 1), [0]);
    if (process.platform === 'win32') assert.deepEqual(at('--seen', 'L1', far.toUpperCase()).slice(0, 1), [1]);
    assert.deepEqual(lines(cfg).map((x) => x.logs.length), [2]);
  });

  test('R397: the entries that name this repository and came after its last review are listed, and --reviewed marks every log read for it', () => {
    const cfg = config(), dir = join(base, 'app'), logs = join(cfg.dir, 'feedback'), stamp = join(logs, '.reviewed'), key = dir.replace(/[^A-Za-z0-9]/g, '-');
    const at = (...args) => { const r = spawnSync(process.execPath, [SCRIPT, ...args], { cwd: dir, env: { ...env, CLAUDE_CONFIG_DIR: cfg.dir }, encoding: 'utf8' }); return [r.status, r.stdout]; };
    write(dir, 'README.md', '# x\n');
    git(dir, 'init', '-q');
    git(dir, 'remote', 'add', 'origin', 'https://example.invalid/team/kit.git');
    write(logs, '2026-11-01.md', '## app: a first entry\n\n- One.\n\n### Recommended\n\n- One.\n\n## app-two: another repository\n\n## Recommended\n\n## Kit, by its remote: a second\n');
    assert.deepEqual(at('--unread'), [0, `feedback: ${logs}\nfor: ${slash(dir)}\n2026-11-01.md entry 1: app: a first entry\n2026-11-01.md entry 3: Kit, by its remote: a second\nthrough: 2026-11-01.md=3\nunread: 2 for this repository, 1 for another or none\n`]);
    // Another repository's line stays, and a stamp in the earlier form, one line that holds a time, does not.
    write(logs, '.reviewed', '2026-11-01T00:00:00.000Z\nanother-key\t5\t2026-11-01.md\n');
    assert.deepEqual(at('--reviewed', '--for', dir), [0, `primer: wrote ${stamp}\nreviewed: 3 logs through their last entries, for ${slash(dir)}; marked read: 2 for this repository, 1 for another or none\n`]);
    assert.equal(counts(stamp), `another-key\t5\t2026-11-01.md\n${key}\t3\t2026-11-01.md\n${key}\t0\t2026-11-02.md\n${key}\t0\t2026-11-03.md\n`);
    assert.deepEqual(at('--unread'), [0, `feedback: ${logs}\nfor: ${slash(dir)}\nunread: 0 for this repository, 0 for another or none\n`]);
    write(logs, '2026-11-03.md', '# Log\n\n## app: a later entry\n');
    assert.deepEqual(at('--unread'), [0, `feedback: ${logs}\nfor: ${slash(dir)}\n2026-11-03.md entry 1: app: a later entry\nthrough: 2026-11-03.md=1\nunread: 1 for this repository, 0 for another or none\n`]);
    rmSync(stamp);
    mkdirSync(stamp);
    assert.deepEqual(at('--reviewed', '--for', dir), [1, `primer: ${stamp} is a directory, so the stamp cannot be written\n`]);
    rmSync(logs, { recursive: true });
    assert.deepEqual(at('--reviewed', '--for', dir), [0, `primer: ${logs} holds no log; nothing was written\n`]);
  });

  test('R397: --reviewed with the through: values of a listing leaves an entry written after that listing unread', () => {
    const cfg = config(), dir = join(base, 'late'), logs = join(cfg.dir, 'feedback'), stamp = join(logs, '.reviewed'), key = dir.replace(/[^A-Za-z0-9]/g, '-');
    const at = (...args) => { const r = spawnSync(process.execPath, [SCRIPT, ...args], { cwd: dir, env: { ...env, CLAUDE_CONFIG_DIR: cfg.dir }, encoding: 'utf8' }); return [r.status, r.stdout]; };
    write(dir, 'README.md', '# x\n');
    git(dir, 'init', '-q');
    write(logs, '2026-11-01.md', '## late: one\n\n## an entry that names no repository\n');
    write(logs, '2026-11-02.md', '## late: two\n');
    assert.deepEqual(at('--unread'), [0, `feedback: ${logs}\nfor: ${slash(dir)}\n2026-11-01.md entry 1: late: one\n2026-11-02.md entry 1: late: two\nthrough: 2026-11-01.md=2\nthrough: 2026-11-02.md=1\nunread: 2 for this repository, 1 for another or none\n`]);
    // An entry written while the review ran is past the listing's count.
    write(logs, '2026-11-02.md', '## late: two\n\n## late: written during the review\n');
    assert.deepEqual(at('--reviewed', '--for', dir, '2026-11-01.md=2', '2026-11-02.md=1'),
      [0, `primer: wrote ${stamp}\nreviewed: 3 logs through the entries listed, for ${slash(dir)}; marked read: 2 for this repository, 1 for another or none; left unread: 1\n`]);
    assert.equal(counts(stamp), `${key}\t2\t2026-11-01.md\n${key}\t1\t2026-11-02.md\n${key}\t0\t2026-11-03.md\n`);
    assert.deepEqual(at('--unread'), [0, `feedback: ${logs}\nfor: ${slash(dir)}\n2026-11-02.md entry 2: late: written during the review\nthrough: 2026-11-02.md=2\nunread: 1 for this repository, 0 for another or none\n`]);
    // A value that is no count of a listed log refuses and writes nothing, and a log the call does not name keeps its count.
    for (const bad of ['2026-11-02.md=3', '2026-11-09.md=1', '2026-11-02.md', '2026-11-02.md=x', '=1']) assert.deepEqual(at('--reviewed', '--for', dir, bad), [1, `primer: ${bad} is no through: value of the present --unread listing\n`], bad);
    assert.deepEqual(at('--reviewed', '--for', dir, '2026-11-02.md=2'), [0, `primer: wrote ${stamp}\nreviewed: 3 logs through the entries listed, for ${slash(dir)}; marked read: 1 for this repository, 0 for another or none\n`]);
    assert.equal(counts(stamp), `${key}\t2\t2026-11-01.md\n${key}\t2\t2026-11-02.md\n${key}\t0\t2026-11-03.md\n`);
    // The value of an older listing lowers no count, and the entries left unread are counted over every log.
    write(logs, '2026-11-03.md', '# Log\n\n## late: three\n');
    assert.deepEqual(at('--reviewed', '--for', dir, '2026-11-01.md=1'), [0, `primer: wrote ${stamp}\nreviewed: 3 logs through the entries listed, for ${slash(dir)}; marked read: 0 for this repository, 0 for another or none; left unread: 1\n`]);
    assert.equal(counts(stamp), `${key}\t2\t2026-11-01.md\n${key}\t2\t2026-11-02.md\n${key}\t0\t2026-11-03.md\n`);
  });
  test('R397: --reviewed refuses without the root of the listing, and from a repository other than the one the listing was for', () => {
    const cfg = config(), dir = join(base, 'here'), far = join(base, 'there'), logs = join(cfg.dir, 'feedback'), stamp = join(logs, '.reviewed'), key = dir.replace(/[^A-Za-z0-9]/g, '-');
    const from = (cwd, ...args) => { const r = spawnSync(process.execPath, [SCRIPT, ...args], { cwd, env: { ...env, CLAUDE_CONFIG_DIR: cfg.dir }, encoding: 'utf8' }); return [r.status, r.stdout]; };
    for (const d of [dir, far]) { write(d, 'README.md', '# x\n'); git(d, 'init', '-q'); }
    write(logs, '2026-11-01.md', '## here: one\n\n## there: two\n');
    assert.deepEqual(from(dir, '--unread'), [0, `feedback: ${logs}\nfor: ${slash(dir)}\n2026-11-01.md entry 1: here: one\nthrough: 2026-11-01.md=2\nunread: 1 for this repository, 1 for another or none\n`]);
    // A call made from another repository's folder would mark that repository's entries read.
    assert.deepEqual(from(far, '--reviewed', '--for', slash(dir), '2026-11-01.md=2'), [1, `primer: the working directory is in ${slash(far)}, and the listing was for ${slash(dir)}; run --reviewed from there\n`]);
    for (const args of [[], ['2026-11-01.md=2'], ['--for'], ['--for', '.'], ['--for', 'there']]) assert.deepEqual(from(far, '--reviewed', ...args), [1, 'primer: --reviewed takes --for <root>, the root on the for: line of the --unread listing, before any through: value\n'], args.join(' '));
    assert.equal(existsSync(stamp), false);
    // A subdirectory of the listing's repository is that repository, and the root is taken in either slash.
    write(dir, 'sub/x.md', 'x\n');
    assert.deepEqual(from(join(dir, 'sub'), '--reviewed', '--for', dir, '2026-11-01.md=2'), [0, `primer: wrote ${stamp}\nreviewed: 3 logs through the entries listed, for ${slash(dir)}; marked read: 1 for this repository, 1 for another or none\n`]);
    assert.equal(counts(stamp), `${key}\t2\t2026-11-01.md\n${key}\t0\t2026-11-02.md\n${key}\t0\t2026-11-03.md\n`);
  });

  test('--place takes a place as the listing prints it: relative to the store, under <config>/ and under ~/', () => {
    const cfg = config();
    write(cfg.dir, 'reimagine-primer/store/groups/g.md', 'One.\n');
    write(cfg.dir, 'CLAUDE.md', 'Two.\n');
    write(env.HOME, `x-${seq}.md`, 'Three.\n');
    write(base, `near-${seq}.md`, 'Four.\n');
    out(cfg, '--add', '2026-11-01.md', 'One.');
    for (const [given, printed] of [['groups/g.md', 'groups/g.md'], ['<config>/CLAUDE.md', '<config>/CLAUDE.md'], [`~/x-${seq}.md`, `~/x-${seq}.md`],
      [`near-${seq}.md`, slash(join(base, `near-${seq}.md`))]]) {
      assert.deepEqual(out(cfg, '--set', 'L1', 'folded', '--place', given), [0, `primer: wrote ${cfg.ledger}\n~ L1 folded in ${printed}, seen 1: One. (2026-11-01.md)\n`], given);
    }
  });

  test('a new fold keeps the failures of the rule before it apart, and counts from none', () => {
    const cfg = config();
    write(cfg.dir, 'reimagine-primer/store/shared.md', 'One.\n');
    for (const day of ['2098-01-01', '2099-01-01']) write(cfg.dir, `feedback/${day}.md`, '# Log\n');
    out(cfg, '--add', '2026-11-01.md', 'One.');
    out(cfg, '--set', 'L1', 'folded', '--place', join(cfg.dir, 'reimagine-primer', 'store', 'shared.md'));
    out(cfg, '--seen', 'L1', '2098-01-01.md');
    assert.equal(out(cfg, '--set', 'L1', 'folded', '--place', join(cfg.dir, 'reimagine-primer', 'store', 'shared.md'))[1].split('\n')[1],
      '~ L1 folded in shared.md, seen 2, failed earlier 1: One. (2026-11-01.md, 2098-01-01.md)');
    assert.equal(out(cfg, '--seen', 'L1', '2099-01-01.md')[1].split('\n')[1],
      '~ L1 folded in shared.md, seen 3, failed 1, failed earlier 1: One. (2026-11-01.md, 2098-01-01.md, 2099-01-01.md)');
    assert.deepEqual([lines(cfg)[0].failed, lines(cfg)[0].past], [['2099-01-01.md'], ['2098-01-01.md']]);
  });

  test('writes made at the same time each leave their line', async () => {
    for (let round = 0; round < 8; round++) {
      const cfg = config();
      const results = await Promise.all(Array.from({ length: 12 }, (_, i) => runs(cfg, '--add', '2026-11-01.md', `Gap ${i}.`)));
      assert.deepEqual(results.filter(([status]) => status !== 0), [], `round ${round}`);
      assert.deepEqual([lines(cfg).length, new Set(lines(cfg).map((x) => x.id)).size], [12, 12], `round ${round}`);
      assert.equal(existsSync(`${cfg.ledger}.lock`), false);
    }
  });

  test('a lock another write holds refuses the write by its name, and an old one is taken over', () => {
    const cfg = config(), lock = `${cfg.ledger}.lock`;
    const add = (wait = 200) => main(['--add', '2026-11-01.md', 'One.'], { env: { ...env, CLAUDE_CONFIG_DIR: cfg.dir }, home: env.HOME, cwd: base, wait });
    writeFileSync(lock, 'another\n');
    assert.throws(add, { message: `${lock} is still held by another ledger write, so nothing was written; delete it if no ledger script is running` });
    assert.deepEqual([existsSync(cfg.ledger), readFileSync(lock, 'utf8')], [false, 'another\n']);
    const old = new Date(Date.now() - 3600_000);
    utimesSync(lock, old, old);
    // The takeover gets the script's own wait: on a loaded machine the delete of the old lock can outlast 200 ms.
    assert.equal(add(10000)[0], `primer: wrote ${cfg.ledger}`);
    assert.deepEqual([lines(cfg).length, existsSync(lock)], [1, false]);
  });

  // A call of main in this process, for what a child process cannot be handed: the wait, the clock and the lock's file calls.
  const call = (cfg, argv, opts = {}) => main(argv, { env: { ...env, CLAUDE_CONFIG_DIR: cfg.dir }, home: env.HOME, cwd: base, wait: 200, ...opts });
  const failing = (code) => () => { throw Object.assign(new Error(code), { code }); };
  const files = (over) => ({ readFileSync, writeFileSync, rmSync, ...over });
  const repoIn = (name) => { const dir = join(base, name); write(dir, 'README.md', '# x\n'); git(dir, 'init', '-q'); return dir; };

  test('--reviewed waits for the stamp\'s lock, and writes nothing while another run holds it', () => {
    const cfg = config(), dir = repoIn('locked'), stamp = join(cfg.dir, 'feedback', '.reviewed'), lock = `${stamp}.lock`;
    writeFileSync(stamp, 'another-key\t5\t2026-11-01.md\n');
    writeFileSync(lock, 'another\n');
    assert.throws(() => call(cfg, ['--reviewed', '--for', dir], { cwd: dir }), /\.reviewed\.lock/);
    assert.deepEqual([readFileSync(stamp, 'utf8'), readFileSync(lock, 'utf8')], ['another-key\t5\t2026-11-01.md\n', 'another\n']);
    rmSync(lock);
    call(cfg, ['--reviewed', '--for', dir], { cwd: dir });
    assert.equal(existsSync(lock), false);
  });

  test('--reviewed calls made at the same time from several repositories each leave their stamp', async () => {
    const dirs = Array.from({ length: 6 }, (_, i) => repoIn(`review-${i}`));
    for (let round = 0; round < 4; round++) {
      const cfg = config();
      const results = await Promise.all(dirs.map((dir) => new Promise((done) => {
        const child = spawn(process.execPath, [SCRIPT, '--reviewed', '--for', dir], { cwd: dir, env: { ...env, CLAUDE_CONFIG_DIR: cfg.dir } });
        child.on('close', done);
      })));
      assert.deepEqual(results, dirs.map(() => 0), `round ${round}`);
      const stamped = readFileSync(join(cfg.dir, 'feedback', '.reviewed'), 'utf8').split('\n').filter((l) => l.endsWith('\t.day'));
      assert.equal(stamped.length, dirs.length, `round ${round}`);
    }
  });

  test('the delete of the lock after a write is tried again, and its failure does not undo the write', () => {
    const cfg = config(), lock = `${cfg.ledger}.lock`;
    let left = 3;
    const rm = (...args) => (left-- > 0 ? failing('EPERM')() : rmSync(...args));
    call(cfg, ['--add', '2026-11-01.md', 'One.'], { files: files({ rmSync: rm }) });
    assert.equal(existsSync(lock), false);
    assert.equal(call(cfg, ['--add', '2026-11-01.md', 'Two.'], { retry: 50, files: files({ rmSync: failing('EPERM') }) })[0], `primer: wrote ${cfg.ledger}`);
    assert.deepEqual([lines(cfg).length, existsSync(lock)], [2, true]);
  });

  test('a lock that cannot be read is read again, and then refused as unreadable with nothing written', () => {
    const cfg = config(), lock = `${cfg.ledger}.lock`;
    let left = 3;
    const read = (...args) => (left-- > 0 ? failing('EBUSY')() : readFileSync(...args));
    call(cfg, ['--add', '2026-11-01.md', 'One.'], { files: files({ readFileSync: read }) });
    const before = readFileSync(cfg.ledger, 'utf8');
    assert.throws(() => call(cfg, ['--add', '2026-11-01.md', 'Two.'], { retry: 50, files: files({ readFileSync: failing('EBUSY') }) }),
      (e) => e.message.includes(lock) && e.message.includes('EBUSY') && !e.message.includes('taken over'));
    assert.equal(readFileSync(cfg.ledger, 'utf8'), before);
  });

  test('a lock that cannot be made and does not exist is refused by its error code, not as held', () => {
    const cfg = config(), lock = `${cfg.ledger}.lock`;
    assert.throws(() => call(cfg, ['--add', '2026-11-01.md', 'One.'], { platform: 'win32', files: files({ writeFileSync: failing('EPERM') }) }),
      (e) => e.message.includes(lock) && e.message.includes('EPERM') && !e.message.includes('still held'));
    assert.equal(existsSync(cfg.ledger), false);
  });

  test('a writer whose lock was replaced during its run writes nothing and leaves the other lock', () => {
    const cfg = config(), lock = `${cfg.ledger}.lock`;
    write(cfg.dir, 'reimagine-primer/store/shared.md', 'One.\n');
    call(cfg, ['--add', '2026-11-01.md', 'One.']);
    const before = readFileSync(cfg.ledger, 'utf8');
    // The clock is read for a fold's day, after the ledger was read and before it is written.
    const now = { getFullYear: () => { writeFileSync(lock, 'another\n'); return 2026; }, getMonth: () => 10, getDate: () => 5 };
    assert.throws(() => call(cfg, ['--set', 'L1', 'folded', '--place', 'shared.md'], { now }), /ledger\.jsonl\.lock/);
    assert.deepEqual([readFileSync(cfg.ledger, 'utf8'), readFileSync(lock, 'utf8')], [before, 'another\n']);
  });

  test('--place that names one file from the working directory and another in the store is refused with both paths', () => {
    const cfg = config(), store = join(cfg.dir, 'reimagine-primer', 'store'), here = join(base, `work-${++seq}`);
    write(store, 'groups/two.md', 'One.\n');
    write(here, 'groups/two.md', 'Two.\n');
    call(cfg, ['--add', '2026-11-01.md', 'One.']);
    const before = readFileSync(cfg.ledger, 'utf8'), fold = (place, cwd) => call(cfg, ['--set', 'L1', 'folded', '--place', place], { cwd })[1];
    assert.throws(() => fold('groups/two.md', here), (e) => e.message.includes(join(here, 'groups', 'two.md')) && e.message.includes(join(store, 'groups', 'two.md')));
    assert.equal(readFileSync(cfg.ledger, 'utf8'), before);
    // A full path says which is meant, and from the store the two readings are one file.
    assert.match(fold(join(here, 'groups', 'two.md'), here), /folded in .*work-\d+\/groups\/two\.md,/);
    assert.match(fold(join(store, 'groups', 'two.md'), here), /folded in groups\/two\.md,/);
    assert.match(fold('groups/two.md', store), /folded in groups\/two\.md,/);
  });

  test('a refused write leaves no directory it made', () => {
    const cfg = config(), own = join(cfg.dir, 'reimagine-primer');
    rmSync(own, { recursive: true });
    assert.throws(() => call(cfg, ['--seen', 'L1', '2026-11-01.md']), /L1/);
    assert.equal(existsSync(own), false);
    call(cfg, ['--add', '2026-11-01.md', 'One.']);
    assert.equal(lines(cfg).length, 1);
  });
});
