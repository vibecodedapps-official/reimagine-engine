// The review skill's structure: what its files must hold for a run to work. No case here asserts how a sentence is
// worded; what only a model run can show is an eval or an acceptance item.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const REVIEW = new URL('../../plugins/review/', import.meta.url);
const SKILL_DIR = new URL('skills/run/', REVIEW);
const read = (rel) => readFileSync(new URL(rel, SKILL_DIR), 'utf8').replace(/\r/g, '');
const SKILL = read('SKILL.md');
const CORE = readFileSync(new URL('../../plugins/rules/rules/core.md', import.meta.url), 'utf8').replace(/\r/g, '');

const filesUnder = (dir, rel = '') => readdirSync(new URL(rel, dir), { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? filesUnder(dir, `${rel}${e.name}/`) : [`${rel}${e.name}`]));

const frontmatter = (text) => {
  const lines = text.split('\n');
  const end = lines.indexOf('---', 1);
  assert.equal(lines[0], '---');
  assert.ok(end > 0, 'no closing frontmatter line');
  return lines.slice(1, end);
};

const section = (text, heading) => {
  const lines = text.split('\n');
  const start = lines.indexOf(`## ${heading}`);
  assert.notEqual(start, -1, `no ## ${heading}`);
  const end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  return lines.slice(start + 1, end < 0 ? lines.length : end);
};

test('R368: the frontmatter names the skill run, says the pull request is someone else\'s, names "reimagine review", and is user-invocable with no paths', () => {
  const lines = frontmatter(SKILL);
  assert.ok(lines.includes('name: run'));
  const description = lines.find((l) => l.startsWith('description:'));
  assert.notEqual(description, undefined);
  assert.ok(description.includes('"reimagine review"'));
  assert.ok(description.includes('someone else wrote'));
  assert.ok(!description.includes('<') && !description.includes('>'), 'the host shows < and > in a description escaped');
  for (const key of ['paths:', 'user-invocable: false', 'disable-model-invocation:']) {
    assert.ok(!lines.some((l) => l.startsWith(key)), `the frontmatter holds ${key}`);
  }
});

// The entries of an allowed-tools key, written on its own line or as a list under it.
const allowedTools = (lines) => {
  const at = lines.findIndex((l) => l.startsWith('allowed-tools:'));
  if (at < 0) return [];
  const block = [];
  for (const l of lines.slice(at + 1)) {
    if (!/^\s+-\s/.test(l)) break;
    block.push(l.replace(/^\s+-\s+/, ''));
  }
  return [...lines[at].slice('allowed-tools:'.length).split(','), ...block].map((e) => e.trim()).filter(Boolean);
};
const FORGE_READ = /^Bash\(gh (pr (view|diff|list|checks)|repo view|auth status)\b/;
const writesToForge = (entry) => /\b(gh|az|curl)\b|\bgit push\b|mcp__/.test(entry) && !FORGE_READ.test(entry);

test('R368: no allowed-tools entry writes to a forge', () => {
  for (const entry of allowedTools(frontmatter(SKILL))) assert.ok(!writesToForge(entry), `${entry} can write to a forge`);
});

test('R368, R377: the export stop and the commit an approval names are in the text, since their loss would let a run do harm', () => {
  const skill = read('SKILL.md');
  assert.ok(skill.includes('a `head` or `base` that is anything but 40 or 64 hexadecimal digits'), 'SKILL.md lacks the stop on the form of an export commit');
  assert.ok(skill.includes('an `id` that is not one path segment'), 'SKILL.md lacks the stop on an export id that is no single path segment');
  assert.ok(skill.includes('a `url` that holds `$`, a backtick, a quote, a backslash, white space or a `..` segment'), 'SKILL.md lacks the stop on an export url');
  const post = read('post.md');
  assert.ok(post.includes('read the head once more, `gh api --hostname <host> repos/<owner>/<repo>/pulls/<n> --jq .head.sha`'), 'post.md lacks the last read of the head');
  assert.ok(post.includes('cast no approval, make no merge'), 'post.md lacks the stop on a head that moved');
  assert.ok(post.includes('pulls/<n>/reviews -f commit_id=<head sha> -f event=APPROVE'), 'post.md casts an approval that names no commit');
  assert.ok(!post.includes('--approve'), 'post.md casts an approval with a command that names no commit');
});

test('R368: the check reads an inline list and a block list, and takes a broad entry as one that can write', () => {
  assert.deepEqual(allowedTools(['name: run', 'allowed-tools: Bash(gh *), Read']), ['Bash(gh *)', 'Read']);
  assert.deepEqual(allowedTools(['allowed-tools:', '  - Bash(git push *)', '  - Grep', 'paths:', '  - src']), ['Bash(git push *)', 'Grep']);
  for (const entry of ['Bash(gh *)', 'Bash(gh api *)', 'Bash(gh pr review *)', 'Bash(git push *)', 'Bash(az repos *)', 'mcp__github__add_comment']) {
    assert.equal(writesToForge(entry), true, entry);
  }
  for (const entry of ['Read', 'Bash(git status *)', 'Bash(gh pr view *)', 'Bash(gh pr diff *)']) {
    assert.equal(writesToForge(entry), false, entry);
  }
});

test('R368: the plugin ships its manifest, LICENSE, README, the skill and its three mode files, and posts.mjs, with no hook, command or agent', () => {
  assert.deepEqual(filesUnder(REVIEW).sort(), [
    '.claude-plugin/plugin.json',
    'LICENSE',
    'README.md',
    'scripts/posts.mjs',
    'skills/run/SKILL.md',
    'skills/run/first.md',
    'skills/run/follow-up.md',
    'skills/run/post.md',
  ]);
});

test('R413: compaction recovery sits early in SKILL.md and has the run read SKILL.md again', () => {
  const body = SKILL.replace(/^---\n[^]*?\n---\n/, '');
  const start = body.indexOf('\n## Compaction recovery\n');
  const next = body.indexOf('\n## ', start + 1), end = next < 0 ? body.length : next;
  assert.ok(start > 0, 'SKILL.md has no "Compaction recovery" section');
  assert.ok(end < 15000, `"Compaction recovery" ends ${end} characters into SKILL.md, past what a compaction is sure to keep`);
  assert.ok(body.slice(start, end).includes('`SKILL.md`'), '"Compaction recovery" does not name SKILL.md among what is read again');
});

test('R377: the posting step reads the base branch\'s rules, its classic rule flag and the user\'s access, and never the protection endpoint', () => {
  const post = read('post.md');
  for (const part of ['repos/<owner>/<repo>/rules/branches/<base branch> --paginate', 'repos/<owner>/<repo>/branches/<base branch> --jq .protection.enabled', 'repos/<owner>/<repo> --jq .permissions.push']) {
    assert.ok(post.includes(part), `post.md lacks the read ${part}`);
  }
  assert.ok(!post.includes('/protection'), 'post.md reads the protection endpoint, which needs an admin');
});

test('R349: ## What leaves the run holds one item, the core.md item with its lines joined', () => {
  const core = CORE.split('\n- ').slice(1).map((s) => `- ${s.split('\n\n')[0].replace(/\s+/g, ' ').trim()}`);
  const items = section(SKILL, 'What leaves the run').filter((l) => /^\s*(?:[-*+]|\d+[.)])\s/.test(l));
  assert.equal(items.length, 1);
  assert.ok(core.includes(items[0]), `${items[0]} is not an item of core.md`);
});

test('R219: SKILL.md names each mode file and the script under ## Supporting files, and each exists', () => {
  const spans = [...section(SKILL, 'Supporting files').join('\n').matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  assert.deepEqual(spans.filter((s) => /\.(md|mjs)$/.test(s)), ['first.md', 'follow-up.md', 'post.md', 'scripts/posts.mjs']);
  const modes = readdirSync(fileURLToPath(SKILL_DIR)).filter((n) => n !== 'SKILL.md').sort();
  assert.deepEqual(modes, ['first.md', 'follow-up.md', 'post.md']);
});

test('R371: no file of the skill starts a child session or shows a child allow-list', () => {
  for (const rel of ['SKILL.md', 'first.md', 'follow-up.md', 'post.md']) {
    assert.doesNotMatch(read(rel), /claude -p|--allowed-?[Tt]ools/, `${rel} starts a child session`);
  }
});

test('R370: every git command a mode file shows carries the hooks path and long paths, through git <c>', () => {
  assert.ok(SKILL.includes('`-c core.hooksPath="<record>/hooks" -c core.longpaths=true -c filter.lfs.smudge= -c filter.lfs.process= -c filter.lfs.required=false`'), 'SKILL.md does not define git <c>');
  for (const rel of ['SKILL.md', 'first.md', 'follow-up.md', 'post.md']) {
    for (const span of [...read(rel).matchAll(/`(git [^`]*)`/g)].map((m) => m[1])) {
      if (/^git (<c>|status --porcelain --ignored|remote -v)$/.test(span)) continue;
      assert.ok(span.startsWith('git <c> '), `${rel}: ${span} lacks <c>`);
    }
  }
});

test('R370: a fetch into the run\'s refs moves no remote-tracking ref and makes no tag, and range-diff reads no attributes', () => {
  const spans = ['SKILL.md', 'first.md', 'follow-up.md', 'post.md'].flatMap((rel) => [...read(rel).matchAll(/`(git [^`]*)`/g)].map((m) => m[1]));
  const fetches = spans.filter((s) => s.includes(':refs/'));
  assert.ok(fetches.length >= 1, 'no span fetches into a ref of the run');
  for (const span of fetches) assert.ok(span.startsWith('git <c> fetch --no-tags --refmap= <remote> '), `${span} can make a tag or move a remote-tracking ref`);
  const allFetches = spans.filter((s) => s.startsWith('git <c> fetch '));
  assert.ok(allFetches.length >= 2, 'fewer than two fetch spans found');
  for (const span of allFetches) assert.ok(span.startsWith('git <c> fetch --no-tags '), `${span} can make a tag in the clone`);
  const ranges = spans.filter((s) => s.includes(' range-diff '));
  assert.equal(ranges.length, 1);
  assert.ok(ranges[0].startsWith('git <c> --attr-source=4b825dc642cb6eb9a060e54bf8d69288fbee4904 range-diff '), `${ranges[0]} reads the attributes of a checkout`);
});

test('R372: the GitHub read of a pull request asks for its title and body, and the export holds both', () => {
  const views = [...SKILL.matchAll(/`gh pr view <n> --json ([^` ]+)`/g)].map((m) => m[1].split(','));
  assert.equal(views.length, 1);
  for (const field of ['title', 'body']) assert.ok(views[0].includes(field), `gh pr view does not ask for ${field}`);
  const exportLine = section(SKILL, 'The request').find((l) => l.startsWith('An export is '));
  assert.match(exportLine, /`title`, `body`/);
});
