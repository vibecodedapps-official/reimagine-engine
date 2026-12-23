#!/usr/bin/env node
// Primer's ledger of feedback items: <store>/ledger.jsonl, one JSON line per item. The review decides; this script records.
// Usage: node ledger.mjs                 lists the items
//   --unread                             lists the feedback entries that name this repository and came after its last review
//   --reviewed --for <root> [<log>=<count> ...]
//                                        marks the entries read for this repository, in <config>/feedback/.reviewed: every entry of every log, or with
//                                        the through: values of an --unread listing each named log up to its count, the others staying as they were;
//                                        <root> is the for: line of that listing, and a working directory in another repository is refused
//   --notes <memory directory>           gives the lines and bytes of MEMORY.md there, then lists the notes it names but those
//                                        review.json has this repository skip
//   --add <log> <gap>                    a new open item, seen once in <log>: a file of <config>/feedback/ by its name, or a
//                                        file under a directory review.json names by its path
//   --seen <id> <log>                    another log states the item's gap: a held item opens again, a folded one counts a failure where the
//                                        log's name holds a day after the day of the fold, or no day
//   --worked <id> <log>                  a log says the folded rule worked
//   --set <id> <status> [--place <file> [--commit <sha>]] [--by <id>]
//                                        open, held or rejected; folded at a place, with its commit when git tracks a place
//                                        outside the repository that holds the store or the machine's directory;
//                                        superseded by another item. A place is also taken as the listing prints it, and one
//                                        that names a file both from the working directory and in the store is refused. A fold
//                                        moves the failures counted so far to the item's earlier ones
// --add, --seen, --worked and --set hold <store>/ledger.jsonl.lock from the read of the ledger to its write, and --reviewed
// holds <config>/feedback/.reviewed.lock from the read of the stamp to its write.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, realpathSync, rmdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, isAbsolute, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Refusal, feedbackOf, held, homed, isDir, keyOf, logsIn, notesOf, ownOf, places, refuse, repoOf, reviewOf, tilde, writeAtomic } from './primer.mjs';

const STATUSES = ['open', 'folded', 'rejected', 'held', 'superseded'];
const WRITES = ['--add', '--seen', '--worked', '--set'];
// A write waits this long for the lock, and takes over a lock older than STALE, whose writer is taken to have died.
const WAIT = 10000, STALE = 30000;
// How long a read or a delete of the lock is tried again, as where another process has the file open on Windows.
const RETRY = 2000;
// A file's size as the host counts a memory index: its lines, a last one with no newline counted, and its bytes.
const sized = (path) => { try { const bytes = readFileSync(path), text = bytes.toString('utf8'); return `${text === '' ? 0 : text.split('\n').length - (text.endsWith('\n') ? 1 : 0)} lines, ${bytes.length} bytes`; } catch { return 'not found'; } };
const FORMS = 'ledger takes nothing, --unread, --reviewed --for <root> [<log>=<count> ...], --notes <memory directory>, --add <log> <gap>, --seen <id> <log>, --worked <id> <log>, or --set <id> <status> '
  + 'with --place <file> [--commit <sha>] for folded and --by <id> for superseded';

function load(path) {
  if (!existsSync(path)) return [];
  const items = readFileSync(path, 'utf8').split('\n').filter((l) => l.trim()).map((l) => { try { return JSON.parse(l); } catch { return null; } });
  const ok = items.every((x) => x && /^L\d+$/.test(x.id) && typeof x.gap === 'string' && STATUSES.includes(x.status) && Number.isInteger(x.seen)
    && ['logs', 'failed', 'worked', ...(x.past === undefined ? [] : ['past'])].every((k) => Array.isArray(x[k]) && x[k].every((v) => typeof v === 'string')));
  return ok ? items : refuse(`${path} is not a primer ledger`);
}

// Makes the lock file with an exclusive create. Returns two calls: held, whether the file is still this run's, and release.
function lock(path, { wait, retry, files, platform }) {
  const file = `${path}.lock`, mine = `${process.pid} ${Math.random()}\n`, end = Date.now() + wait;
  const age = (f) => { try { return Date.now() - statSync(f).mtimeMs; } catch { return 0; } };
  // Removes a file left by a writer that died. A call that fails, as on a file another run is removing, is tried again in the loop.
  const drop = (f) => { try { rmSync(f, { force: true }); } catch {} };
  const pause = () => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10 + Math.random() * 30);
  // The directories this call makes, the deepest first. release removes them, and rmdir takes only an empty one.
  const made = []; for (let d = dirname(file); !existsSync(d) && d !== dirname(d); d = dirname(d)) made.push(d);
  let code;
  for (;;) {
    mkdirSync(dirname(file), { recursive: true });
    try { files.writeFileSync(file, mine, { flag: 'wx' }); break; } catch (e) {
      code = e.code;
      // Windows answers EPERM or EACCES for a file another run has just removed. ENOENT: a refused run removed the directory.
      if (!['EEXIST', 'ENOENT'].includes(code) && !(platform === 'win32' && ['EPERM', 'EACCES'].includes(code))) refuse(`could not make ${file} (${code}), so nothing was written`);
    }
    if (age(file) > STALE) {
      // One run at a time takes a lock over, and looks at its age again, so none removes a lock another has just made.
      const take = `${file}.take`;
      try {
        writeFileSync(take, mine, { flag: 'wx' });
        try { if (age(file) > STALE) drop(file); } finally { drop(take); }
      } catch { if (age(take) > STALE) drop(take); }
    }
    // With no lock file at the deadline, the last error is the reason: the folder cannot be written.
    if (Date.now() >= end) {
      refuse(code !== 'EEXIST' && !existsSync(file) ? `could not make ${file} (${code}), so nothing was written`
        : `${file} is still held by another ledger write, so nothing was written; delete it if no ledger script is running`);
    }
    pause();
  }
  const owned = () => files.readFileSync(file, 'utf8') === mine;
  const held = () => {
    for (const until = Date.now() + retry; ; pause()) {
      try { return owned(); } catch (e) {
        if (e.code === 'ENOENT') return false;
        if (Date.now() >= until) refuse(`could not read ${file} (${e.code}), so nothing was written`);
      }
    }
  };
  // Never throws, since it runs after a good write too. Each try looks again at whose the file is.
  const release = () => {
    for (const until = Date.now() + retry; ; pause()) {
      try { if (owned()) files.rmSync(file, { force: true }); break; } catch (e) { if (e.code === 'ENOENT' || Date.now() >= until) break; }
    }
    try { made.forEach((d) => rmdirSync(d)); } catch {}
  };
  return { file, held, release };
}

const shown = (x, day) => `${x.id} ${x.status}${x.status === 'folded' ? `${day && x.at ? ` ${x.at}` : ''} in ${x.place}${x.commit ? ` at ${x.commit.slice(0, 12)}` : ''}` : ''}`
  + `${x.status === 'superseded' ? ` by ${x.by}` : ''}, seen ${x.seen}${x.failed.length ? `, failed ${x.failed.length}` : ''}${x.past?.length ? `, failed earlier ${x.past.length}` : ''}`
  + `${x.worked.length ? `, worked ${x.worked.length}` : ''}: ${x.gap} (${x.logs.join(', ')})`;

const git = (cwd, ...args) => spawnSync('git', ['-C', cwd, ...args], { encoding: 'utf8' });

// Returns the output lines; a refusal throws.
export function main(argv, { env = process.env, platform = process.platform, home = homedir(), cwd = process.cwd(), now = new Date(), wait = WAIT, retry = RETRY, files = { readFileSync, writeFileSync, rmSync } } = {}) {
  const c = { env, platform, home }, p = places(c, ownOf(c)), path = join(p.store, 'ledger.jsonl'), locks = [];
  const hold = (f) => { const l = lock(f, { wait, retry, files, platform }); locks.push(l); return l; };
  try { return act(argv, { c, p, path, cwd, now, hold, writing: WRITES.includes(argv[0]) ? hold(path) : null }); } finally { for (const l of locks) l.release(); }
}

// A write goes ahead only while its lock is still this run's.
const sure = (l) => { if (!l.held()) refuse(`${l.file} was taken over by another ledger write, so nothing was written`); };

function act(argv, { c, p, path, cwd, now, hold, writing }) {
  const { home, platform } = c, today = (sep) => [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join(sep);
  const items = load(path), [op, ...args] = argv, logs = join(dirname(ownOf(c)), 'feedback');
  // The listing gives a fold's day, which a later log is judged against.
  if (op === undefined) return [`ledger: ${path}`, ...(items.length ? items.map((x) => shown(x, true)) : ['no items'])];
  if ((op === '--unread' && !args.length) || op === '--reviewed') {
    const repo = repoOf(c, cwd) ?? refuse(`${cwd} is in no git work tree`), more = reviewOf(c, p, repo.root).logs, read = () => feedbackOf(dirname(ownOf(c)), repo, more);
    let fb = read();
    if (op === '--unread') {
      const own = fb.logs.flatMap((l) => l.unread.filter((e) => e.own).map((e) => `${l.name} entry ${e.n}: ${e.heading}`));
      // A through: line is the count a later --reviewed takes for its log, so an entry written after this listing stays unread.
      // The for: line is the root a later --reviewed is given, so a call made from another repository's folder is refused.
      return [`feedback: ${[...new Map([logs, ...more].map((d) => [keyOf(d, platform), d])).values()].join(', ')}`, `for: ${repo.root}`, ...own, ...fb.logs.filter((l) => l.unread.length).map((l) => `through: ${l.name}=${l.total}`), `unread: ${own.length} for this repository, ${fb.logs.reduce((n, l) => n + l.unread.filter((e) => !e.own).length, 0)} for another or none`];
    }
    // The stamp is keyed by the working directory's repository, which a session that changed folder may not mean.
    const [flag, root, ...counts] = args;
    if (flag !== '--for' || !root || !isAbsolute(tilde(root, home))) refuse('--reviewed takes --for <root>, the root on the for: line of the --unread listing, before any through: value');
    if (keyOf(resolve(cwd, tilde(root, home)), platform) !== keyOf(repo.root, platform)) refuse(`the working directory is in ${repo.root}, and the listing was for ${root}; run --reviewed from there`);
    if (!fb.logs.length) return [`primer: ${logs} holds no log; nothing was written`];
    if (isDir(fb.stamp)) refuse(`${fb.stamp} is a directory, so the stamp cannot be written`);
    // Another repository's review writes the same file, so the stamp is read again under its lock.
    const stamping = hold(fb.stamp);
    fb = read();
    const given = new Map(counts.map((a) => {
      const i = a.lastIndexOf('='), l = fb.logs.find((x) => x.name === a.slice(0, i)), n = a.slice(i + 1);
      return l && /^[0-9]+$/.test(n) && Number(n) <= l.total ? [l.name, Number(n)] : refuse(`${a} is no through: value of the present --unread listing`);
    }));
    // No value lowers a count, and a log the call does not name keeps its count, or its present one where it has fewer entries; with no value every log is read through its last entry.
    const upTo = (l) => (counts.length ? Math.max(given.get(l.name) ?? 0, l.total - l.unread.length) : l.total), marked = fb.logs.flatMap((l) => l.unread.filter((e) => e.n <= upTo(l)));
    const mine = marked.filter((e) => e.own).length, later = fb.logs.reduce((n, l) => n + l.total - upTo(l), 0);
    // The .day line holds the day of this review, which the notice's allowance for the reviewing session's own entry reads.
    sure(stamping);
    writeAtomic(fb.stamp, [...fb.others, ...fb.logs.map((l) => [fb.key, upTo(l), l.name]), [fb.key, today(''), '.day']].map((f) => `${f.join('\t')}\n`).join(''));
    return [`primer: wrote ${fb.stamp}`, `reviewed: ${fb.logs.length} logs through ${counts.length ? 'the entries listed' : 'their last entries'}, for ${repo.root}; marked read: ${mine} for this repository, ${marked.length - mine} for another or none`
      + `${later ? `; left unread: ${later}` : ''}`];
  }
  if (op === '--notes' && args.length === 1) {
    const repo = repoOf(c, cwd) ?? refuse(`${cwd} is in no git work tree`), rv = reviewOf(c, p, repo.root), dir = resolve(cwd, tilde(args[0], home));
    const all = isDir(dir) ? notesOf(dir, rv.skip) : refuse(`${dir} is no directory`), read = all.filter((x) => !rv.skip.includes(x.name.toLowerCase())), gone = rv.skip.filter((s) => !all.some((x) => x.name.toLowerCase() === s));
    return [`notes: ${dir}`, `index: MEMORY.md, ${sized(join(dir, 'MEMORY.md'))}`, ...read.map((x) => `${x.name} ${x.type ?? '?'} ${x.modified ?? '?'}`), `read: ${read.length} notes, ${all.length - read.length} left out${all.length > read.length ? ` by ${rv.path}` : ''}`,
      ...(gone.length ? [`left out and not listed in MEMORY.md: ${gone.length}`] : [])];
  }
  const item = (id) => items.find((x) => x.id === id) ?? refuse(`the ledger holds no item ${id}`);
  // A log of the config folder goes by its name; one under a directory review.json names goes by its path, as the store holds a path.
  const isLog = (f) => !!statSync(f, { throwIfNoEntry: false })?.isFile(), k = (f) => keyOf(f, c.platform);
  const log = (name) => {
    const far = isAbsolute(tilde(name, home)) ? resolve(tilde(name, home)) : null;
    if (!far) return /^[^/\\]+$/.test(name) && isLog(join(logs, name)) ? name : refuse(`${join(logs, name)} is not a feedback log`);
    // A log of the config folder goes by its name however it is given; any other is one the review reads.
    if (k(dirname(far)) === k(logs) && isLog(far)) return basename(far);
    const hit = reviewOf(c, p, '').logs.flatMap(logsIn).find((f) => k(f) === k(far));
    return hit ? homed(c, hit) : refuse(`${name} is not a feedback log`);
  };
  let x, sign = '~';
  if (op === '--add' && args.length === 2) {
    const gap = args[1].trim(), same = items.find((y) => y.gap.toLowerCase() === gap.toLowerCase());
    if (!gap || /[\r\n]/.test(gap)) refuse('a gap is one line of text');
    if (same) refuse(`${same.id} already states that gap; use --seen ${same.id} <log>`);
    x = { id: `L${items.reduce((n, y) => Math.max(n, Number(y.id.slice(1))), 0) + 1}`, gap, logs: [log(args[0])], status: 'open', place: null, commit: null, by: null, seen: 1, failed: [], worked: [] };
    items.push(x);
    sign = '+';
  } else if ((op === '--seen' || op === '--worked') && args.length === 2) {
    x = item(args[0]);
    const name = log(args[1]);
    if (x.status === 'superseded') refuse(`${x.id} is superseded by ${x.by}; record it there`);
    if (op === '--worked') {
      if (x.status !== 'folded') refuse(`${x.id} is ${x.status}; only a folded rule can have worked`);
      if (x.worked.includes(name)) refuse(`${x.id} already counts ${name} as worked`);
      x.worked.push(name);
    } else {
      if (x.logs.includes(name)) refuse(`${x.id} already counts ${name}`);
      x.logs.push(name);
      x.seen++;
      // A log named for a day up to the fold's was written without the rule, so it is no failure of it; a fold or a log with no day counts.
      if (x.status === 'folded' && !(x.at && /\d{4}-\d{2}-\d{2}/.exec(basename(name))?.[0] <= x.at)) x.failed.push(name);
      if (x.status === 'held') x.status = 'open';
    }
  } else if (op === '--set' && args.length >= 2 && args.length % 2 === 0) {
    x = item(args[0]);
    if (x.status === 'superseded') refuse(`${x.id} is superseded by ${x.by}, which counts its logs; it stays so`);
    const status = STATUSES.includes(args[1]) ? args[1] : refuse(`a status is one of ${STATUSES.join(', ')}, not ${args[1]}`), o = {};
    for (let i = 2; i < args.length; i += 2) {
      if (!['--place', '--commit', '--by'].includes(args[i]) || args[i] in o) refuse(FORMS);
      o[args[i]] = args[i + 1];
    }
    const allowed = status === 'folded' ? ['--place', '--commit'] : status === 'superseded' ? ['--by'] : [];
    if (Object.keys(o).some((k) => !allowed.includes(k)) || (status === 'folded' && !o['--place']) || (status === 'superseded' && !o['--by'])) refuse(FORMS);
    // A new fold is a new rule: the failures of the one before it stay, apart from its count, for a rule that failed again after a fix.
    if (status === 'folded' && x.failed.length) Object.assign(x, { past: [...(x.past ?? []), ...x.failed], failed: [] });
    Object.assign(x, { status, place: null, commit: null, by: null });
    delete x.at;
    if (status === 'superseded') {
      const to = item(o['--by']);
      if (to.id === x.id) refuse(`${x.id} cannot supersede itself`);
      if (to.status === 'superseded') refuse(`${to.id} is superseded by ${to.by}; name an item that is not superseded`);
      // The two state one gap, so the item that stays counts the logs of the one it replaces and takes what that one had replaced.
      for (const l of x.logs) if (!to.logs.includes(l)) { to.logs.push(l); to.seen++; }
      for (const y of items) if (y.by === x.id) y.by = to.id;
      x.by = to.id;
    }
    if (status === 'folded') {
      // The path from the working directory, or a path the listing prints: under <config>/, or relative to the store. Where the
      // two readings name two files, neither is taken.
      const given = o['--place'], file = (f) => !!statSync(f, { throwIfNoEntry: false })?.isFile();
      const near = given.startsWith('<config>/') ? join(dirname(p.own), given.slice(9)) : resolve(cwd, tilde(given, home));
      const stored = resolve(p.store, given), one = (f) => keyOf(realpathSync.native(f), c.platform);
      if (file(near) && file(stored) && one(near) !== one(stored)) refuse(`${given} names two files, ${near} and ${stored}; give the full path of the one you mean`);
      const place = !file(near) && file(stored) ? stored : near;
      if (!file(place)) refuse(`${place} is not a file`);
      const tracked = git(dirname(place), 'ls-files', '--error-unmatch', '--', place).status === 0, k = (f) => keyOf(f, c.platform);
      // A run makes no commit in a repository that holds the store or the machine's directory, so a fold into a file of one may have none.
      // Worktrees of one repository share its common directory, and a nested repository or a submodule has its own.
      const repo = (d) => { const r = isDir(d) ? git(d, 'rev-parse', '--path-format=absolute', '--git-common-dir') : null; return r && r.status === 0 ? k(r.stdout.trim()) : null; };
      const own = repo(dirname(place)), ours = k(place) === k(join(p.local, 'machine.md'))
        || [p.store, join(p.local, 'machine')].some((d) => k(place).startsWith(`${k(d)}/`) && repo(d) === own) || (!!own && [repo(p.store), repo(p.local)].includes(own));
      if (tracked && !o['--commit'] && !ours) refuse(`git tracks ${place}; --commit names the commit that folded it`);
      if (!tracked && o['--commit']) refuse(`git does not track ${place}, so the fold has no commit`);
      const sha = tracked && o['--commit'] && git(dirname(place), 'rev-parse', '-q', '--verify', `${o['--commit']}^{commit}`);
      if (sha && sha.status !== 0) refuse(`${o['--commit']} is not a commit of the repository that holds ${place}`);
      Object.assign(x, { place: held(c, p, place), commit: sha ? sha.stdout.trim() : null, at: today('-') });
    }
  } else refuse(FORMS);
  sure(writing);
  writeAtomic(path, items.map((y) => JSON.stringify(y)).join('\n') + '\n');
  return [`primer: wrote ${path}`, `${sign} ${shown(x)}`];
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    const lines = main(process.argv.slice(2));
    process.stdout.write(`${lines.join('\n')}\n`);
  } catch (e) {
    process.stdout.write(`${e instanceof Refusal ? `primer: ${e.message}` : `primer: unexpected error: ${e?.stack ?? e}`}\n`);
    process.exitCode = 1;
  }
}
