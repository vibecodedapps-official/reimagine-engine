// The primer skill files: the directory contents, the frontmatter the host reads, the caps, and what the hooks, the scripts and an eval grader read from the prose. No case asserts how a sentence is worded, but for the bans whose loss lets a run do harm (requirement 402).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, realpathSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = new URL('../../plugins/primer/skills/primer/', import.meta.url);
const read = (url) => readFileSync(url, 'utf8').replace(/\r\n/g, '\n');
const FILES = Object.fromEntries(['SKILL.md', 'adopt.md', 'init.md', 'local.md', 'move.md', 'placement.md', 'shapes.md'].map((name) => [name, read(new URL(name, DIR))]));
const SKILL = FILES['SKILL.md'];
const SHAPES = FILES['shapes.md'];
const PLACEMENT = FILES['placement.md'];
const LOCAL = FILES['local.md'];
const SCRIPTS = new URL('../../plugins/primer/scripts/', import.meta.url);
const SOURCE = Object.fromEntries(readdirSync(SCRIPTS).filter((name) => name.endsWith('.mjs')).map((name) => [name, read(new URL(name, SCRIPTS))]));
const { CAPS } = await import('../../plugins/primer/hooks/drift.mjs');
const { MARK } = await import('../../plugins/primer/scripts/primer.mjs');

function lineCount(text) {
  if (text === '') return 0;
  const newlines = text.split('\n').length - 1;
  return newlines + (text.endsWith('\n') ? 0 : 1);
}

test('R237: the skill directory holds SKILL.md, adopt.md, init.md, local.md, move.md, placement.md and shapes.md only', () => {
  assert.deepEqual(readdirSync(DIR).sort(), ['SKILL.md', 'adopt.md', 'init.md', 'local.md', 'move.md', 'placement.md', 'shapes.md']);
});

test('R245: the frontmatter names the skill, leaves its start to the command, and grants read-only tools', () => {
  const lines = SKILL.split('\n');
  assert.equal(lines[0], '---');
  const end = lines.indexOf('---', 1);
  assert.ok(end > 1, 'the frontmatter has a closing ---');
  const front = lines.slice(1, end);
  assert.ok(front.includes('name: primer'));
  const description = front.find((l) => l.startsWith('description:'));
  assert.ok(description, 'a description line exists');
  assert.ok(description.slice('description:'.length).trim() !== '', 'the description has a value');
  assert.ok(front.includes('disable-model-invocation: true'));
  const at = front.findIndex((l) => l.startsWith('allowed-tools:'));
  assert.ok(at >= 0, 'an allowed-tools line exists');
  const tools = [];
  for (const l of front.slice(at + 1)) {
    if (!l.startsWith('  ')) break;
    tools.push(l.replace(/^ {2}- /, ''));
  }
  assert.deepEqual(tools, [
    'Read',
    'Grep',
    'Glob',
    'Bash(git status *)',
    'Bash(git rev-parse *)',
    'Bash(git ls-files *)',
    'Bash(git check-ignore *)',
    'Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/primer.mjs" status *)',
    'Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/primer.mjs" measure *)',
    'Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/primer.mjs" copies --spans *)',
    'Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/ledger.mjs")',
    'Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/ledger.mjs" --unread *)',
    'Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/ledger.mjs" --notes *)',
    'Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/transcripts.mjs" *)',
  ]);
});

test('R245: the mode line the skill gives is the one the eval grader matches, for each of the four modes', () => {
  const form = /`primer: mode <([^>`]+)> \(<[^>`]+>\)`/.exec(SKILL);
  assert.ok(form, 'SKILL.md gives no mode line form');
  assert.deepEqual(form[1].split('|'), ['init', 'adopt', 'maintain', 'move']);
  const grader = read(new URL('../evals/primer/mode-line/graders/mode-line.md', import.meta.url));
  const pattern = /^pattern: '(.*)'$/m.exec(grader)?.[1];
  assert.ok(pattern, 'the grader holds no pattern');
  for (const mode of form[1].split('|')) assert.match(`"text": "primer: mode ${mode} (a reason)"`, new RegExp(pattern), mode);
});

test('R247: the skill names --no-verify only to bar it', () => {
  const lines = Object.values(FILES).flatMap((text) => text.split('\n')).filter((l) => l.includes('--no-verify'));
  assert.ok(lines.length > 0, 'no skill file names --no-verify');
  for (const l of lines) assert.match(l, /[Nn]ever [^.]*--no-verify/, l);
});

test('R246, R390: the bans whose loss lets a run write where it must not stand in the skill files', () => {
  const skillLines = SKILL.split('\n');
  assert.ok(skillLines.some((l) => l.includes('forced `init`') && /never writes over [^.]*`CLAUDE\.md`[^.]*`AGENTS\.md`/.test(l)), 'SKILL.md does not bar a forced init over an existing CLAUDE.md or AGENTS.md');
  const never = skillLines.find((l) => l.startsWith('- Never edit '));
  assert.ok(never, 'SKILL.md has no line starting "- Never edit "');
  const first = never.split('. ')[0];
  for (const entry of ['code', 'configuration', 'settings', 'CI files', 'package manifests', '`CLAUDE.local.md`', 'anything git ignores', 'the auto memory directory']) assert.ok(first.includes(entry), `the list of what is never edited lacks ${entry}`);
  assert.ok(LOCAL.split('\n').some((l) => /writes nothing [^.]*work tree[^.]*no commit/.test(l)), 'local.md does not bar a work tree write and a commit');
  assert.ok(LOCAL.split('\n').some((l) => l.includes('inside a repository') && l.includes('make and offer no commit, branch, push or pull request there')), 'local.md does not bar a commit in a repository that holds the store');
  assert.ok(FILES['move.md'].split('\n').some((l) => l.includes('`attribution`') && l.includes('make no removal commit until')), 'move.md does not bar the removal commit while a trailer would be added');
  assert.ok(FILES['move.md'].split('\n').some((l) => l.includes('removal commit') && l.includes('Never push it')), 'move.md does not bar a push of the removal commit');
  assert.ok(FILES['move.md'].split('\n').some((l) => l.includes('removal commit') && l.includes('or says where the text went, who keeps it or that it is still used') && l.includes("a pull request's title and body hold to the same")), 'move.md does not hold the removal\'s message and a later pull request to what left');
});

test('every script command the skill files show names a script that exists, a verb it takes and options it reads', () => {
  const verbs = [...SOURCE['primer.mjs'].matchAll(/verb === '([a-z-]+)'/g)].map((m) => m[1]);
  assert.ok(verbs.includes('status') && verbs.includes('map') && verbs.includes('copies') && verbs.includes('measure'), 'primer.mjs lists its verbs as verb === <name>');
  // An option counts only in the function that reads its verb's arguments: the script also quotes options it passes to git.
  const READERS = { status: 'status', measure: 'measure', map: 'mapVerb', copies: 'copiesVerb', skills: 'skillsVerb' };
  const reader = Object.fromEntries(Object.entries(READERS).map(([verb, name]) => [verb, SOURCE['primer.mjs'].match(new RegExp(`^function ${name}\\(.*?^}`, 'ms'))?.[0]]));
  for (const [verb, body] of Object.entries(reader)) assert.ok(body, `primer.mjs has no function that reads ${verb}`);
  const reads = (script, option, verb) => {
    if (script !== 'primer.mjs') return SOURCE[script].includes(`'${option}'`);
    return (verb ? [reader[verb] ?? ''] : Object.values(reader)).some((body) => body.includes(`'${option}'`));
  };
  const shown = [];
  let optionSpans = 0;
  for (const [name, text] of Object.entries(FILES)) {
    for (const line of text.split('\n')) {
      // An option shown alone belongs to a script its line names, by path or as "the <name> script".
      const named = [...line.matchAll(/scripts\/([a-z]+\.mjs)|the ([a-z]+) script/g)].map((m) => m[1] ?? `${m[2]}.mjs`).filter((script) => script in SOURCE);
      for (const [, span] of line.matchAll(/`([^`]+)`/g)) {
        if (span.startsWith('--')) {
          const option = span.split(/\s+/)[0];
          if (option === '--no-verify') continue;
          optionSpans++;
          assert.ok(named.length > 0, `${name}: ${span} stands on a line that names no script`);
          assert.ok(named.some((script) => reads(script, option)), `${name}: ${span} names an option ${named.join(' or ')} does not read`);
          continue;
        }
        const path = /scripts\/([a-z]+\.mjs)"(.*)$/.exec(span);
        const words = (path ? path[2] : span).trim().split(/\s+/).filter(Boolean);
        if (!path && !(verbs.includes(words[0]) && words.some((w) => w.startsWith('--')))) continue;
        const script = path ? path[1] : 'primer.mjs';
        assert.ok(script in SOURCE, `${name}: ${span} names a script that does not exist`);
        if (script === 'primer.mjs' && words.length) assert.ok(verbs.includes(words[0]), `${name}: ${span} names a verb primer.mjs does not take`);
        for (const option of words.filter((w) => w.startsWith('--'))) assert.ok(reads(script, option, words[0]), `${name}: ${span} names an option ${script} does not read for ${words[0]}`);
        shown.push(span);
      }
    }
  }
  assert.ok(shown.length >= 10, `only ${shown.length} commands were found`);
  assert.ok(optionSpans >= 2, `only ${optionSpans} options shown alone were found`);
});

test('R256, R257 and R397: the stamps the skill writes are the ones the notice reads', () => {
  for (const [written, held] of [
    ['`${CLAUDE_PLUGIN_DATA}/reviewed/<key>`', "join(data, 'reviewed', name)"],
    ['`<config>/feedback/.reviewed`', "'.reviewed'"],
  ]) {
    assert.ok(SKILL.includes(written), `SKILL.md does not name ${written}`);
    assert.ok(SOURCE['primer.mjs'].includes(held), `primer.mjs does not read ${held}`);
  }
});

test('R390 and R391: the info/exclude lines local.md offers are the agent files the staging check knows, as git reads them', () => {
  const set = (name) => new RegExp(`const ${name} = new Set\\(\\[([^\\]]+)\\]\\)`).exec(SOURCE['staged.mjs'])?.[1].split(',').map((s) => s.trim().replace(/^'|'$/g, '')) ?? [];
  const known = [...set('AGENT_NAMES'), ...set('AGENT_DIRS')].sort();
  assert.equal(known.length, 8);
  const fence = /\n  ```\n((?:  \S+\n)+)  ```\n/.exec(LOCAL)?.[1] ?? '';
  const written = fence.split('\n').filter(Boolean).map((l) => l.trim().replace(/\/$/, ''));
  assert.deepEqual(written.map((l) => l.toLowerCase()).sort(), known);
  assert.deepEqual([...written].sort(), ['.agents', '.claude', '.mcp.json', '.reimagine', '.reimagine.json', 'AGENTS.md', 'CLAUDE.local.md', 'CLAUDE.md']);
});

test('R240: SKILL.md is within its cap of 150 lines, counted as the file has them', () => {
  assert.equal(lineCount('a\nb\nc'), 3);
  assert.equal(lineCount('a\nb\nc\n'), 3);
  assert.equal(lineCount(''), 0);
  const n = lineCount(SKILL);
  assert.ok(n <= 150, `SKILL.md has ${n} lines`);
});

test('R237: every skill file SKILL.md names exists', () => {
  const host = new Set(['CLAUDE.md', 'AGENTS.md', 'README.md', 'CLAUDE.local.md', 'MEMORY.md', 'SKILL.md', 'CONTRIBUTING.md', 'CHANGELOG.md']);
  const named = new Set();
  for (const m of SKILL.matchAll(/`([^`\n]+)`/g)) {
    if (/^[A-Za-z0-9_.-]+\.md$/.test(m[1]) && !host.has(m[1])) named.add(m[1]);
  }
  assert.deepEqual([...named].sort(), ['adopt.md', 'init.md', 'local.md', 'move.md', 'placement.md', 'shapes.md']);
  for (const name of named) assert.ok(existsSync(new URL(name, DIR)), `${name} exists`);
});

test('R238: the hub template of shapes.md opens with the marker the hooks test for', () => {
  assert.equal(MARK, '<!-- primer -->');
  assert.ok(SHAPES.includes('```\n<!-- primer -->\n# '), 'no fence of shapes.md opens with the marker and a heading');
});

test('R240 and R262: shapes.md gives each kind of file the cap the drift hook holds for it', () => {
  assert.deepEqual(CAPS, { hub: { lines: 60 }, nested: { lines: 60, chars: 40000 }, rules: { lines: 200, chars: 40000 }, skills: { lines: 150 } });
  const section = /^## Counting and caps\n([^]*?)(?=^## )/m.exec(SHAPES)?.[1] ?? '';
  const kinds = { Hub: 'hub', 'Nested `CLAUDE.md`': 'nested', Rule: 'rules', '`SKILL.md`': 'skills' };
  const shown = [...section.matchAll(/((?:`[^`\n]+`|[^.:`\n])+): (\d+) lines/g)].map((m) => [m[1].replace(/^[\s-]+/, '').trim(), Number(m[2])]);
  assert.deepEqual(Object.fromEntries(shown.map(([label, cap]) => [kinds[label] ?? label, cap])), { hub: 60, nested: 60, rules: 200, skills: 150 }, 'the line caps of Counting and caps differ from the hook');
  assert.ok(section.includes('40,000 characters'), 'Counting and caps names no cap of 40,000 characters');
});

test('R241: placement holds the eleven items in order', () => {
  const lines = PLACEMENT.split('\n');
  const start = lines.indexOf('## Items');
  assert.ok(start >= 0, 'an Items heading exists');
  let stop = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  if (stop < 0) stop = lines.length;
  const numbers = [];
  for (const l of lines.slice(start + 1, stop)) {
    const m = /^(\d+)\. /.exec(l);
    if (m) numbers.push(Number(m[1]));
  }
  assert.deepEqual(numbers, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
});

const FOLD_DIR = new URL('../../plugins/primer/skills/fold/', import.meta.url);

function readFold() {
  return read(new URL('SKILL.md', FOLD_DIR));
}

test('R237: the plugin holds the fold, park, primer and research skills only', () => {
  const skills = new URL('../../plugins/primer/skills/', import.meta.url);
  assert.deepEqual(readdirSync(skills).sort(), ['fold', 'park', 'primer', 'research']);
});

test('R326: the fold skill directory holds SKILL.md only', () => {
  assert.deepEqual(readdirSync(FOLD_DIR), ['SKILL.md']);
});

test('R326: the fold frontmatter names the skill, sets the flag, takes no arguments and lists read-only tools', () => {
  const lines = readFold().split('\n');
  assert.equal(lines[0], '---');
  const end = lines.indexOf('---', 1);
  assert.ok(end > 1, 'the frontmatter has a closing ---');
  const front = lines.slice(1, end);
  assert.ok(front.includes('name: fold'));
  const description = front.find((l) => l.startsWith('description:'));
  assert.ok(description, 'a description line exists');
  assert.ok(description.slice('description:'.length).trim() !== '', 'the description has a value');
  assert.ok(front.includes('disable-model-invocation: true'));
  assert.ok(!front.some((l) => l.startsWith('argument-hint:')), 'no argument-hint line');
  const at = front.findIndex((l) => l.startsWith('allowed-tools:'));
  assert.ok(at >= 0, 'an allowed-tools line exists');
  const tools = [];
  for (const l of front.slice(at + 1)) {
    if (!l.startsWith('  ')) break;
    tools.push(l.replace(/^ {2}- /, ''));
  }
  assert.deepEqual(tools, [
    'Read',
    'Grep',
    'Glob',
    'Bash(git status *)',
    'Bash(git rev-parse *)',
    'Bash(git ls-files *)',
    'Bash(git check-ignore *)',
    'WebFetch(domain:code.claude.com)',
  ]);
});

test('R326 and R240: the fold SKILL.md is within its cap of 150 lines', () => {
  const n = lineCount(readFold());
  assert.ok(n <= 150, `fold SKILL.md has ${n} lines`);
});

const PARK_DIR = new URL('../../plugins/primer/skills/park/', import.meta.url);

test('R411: the park skill directory holds SKILL.md only, within its cap of 150 lines', () => {
  assert.deepEqual(readdirSync(PARK_DIR), ['SKILL.md']);
  const n = lineCount(read(new URL('SKILL.md', PARK_DIR)));
  assert.ok(n <= 150, `park SKILL.md has ${n} lines`);
});

test('R411: the park frontmatter names the skill, sets the flag and pre-approves the three runs of its script alone', () => {
  const lines = read(new URL('SKILL.md', PARK_DIR)).split('\n');
  assert.equal(lines[0], '---');
  const end = lines.indexOf('---', 1);
  assert.ok(end > 1, 'the frontmatter has a closing ---');
  const front = lines.slice(1, end);
  assert.ok(front.includes('name: park'));
  assert.ok(front.includes('disable-model-invocation: true'));
  const at = front.findIndex((l) => l.startsWith('allowed-tools:'));
  assert.ok(at >= 0, 'an allowed-tools line exists');
  const tools = [];
  for (const l of front.slice(at + 1)) {
    if (!l.startsWith('  ')) break;
    tools.push(l.replace(/^ {2}- /, ''));
  }
  assert.deepEqual(tools, [
    'Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/park.mjs" add *)',
    'Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/park.mjs" list *)',
    'Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/park.mjs" done *)',
  ]);
});

const RESEARCH_DIR = new URL('../../plugins/primer/skills/research/', import.meta.url);
const AGENTS_DIR = new URL('../../plugins/primer/agents/', import.meta.url);

function frontLines(text) {
  const lines = text.split('\n');
  assert.equal(lines[0], '---');
  const end = lines.indexOf('---', 1);
  assert.ok(end > 1, 'the frontmatter has a closing ---');
  return lines.slice(1, end);
}

function blockList(front, key) {
  const at = front.findIndex((l) => l.startsWith(`${key}:`));
  assert.ok(at >= 0, `a ${key} line exists`);
  const items = [];
  for (const l of front.slice(at + 1)) {
    if (!l.startsWith('  ')) break;
    items.push(l.replace(/^ {2}- /, ''));
  }
  return items;
}

test('R237: the research skill directory holds SKILL.md only', () => {
  assert.deepEqual(readdirSync(RESEARCH_DIR), ['SKILL.md']);
});

test('R414: the research frontmatter names the skill, sets the flag, takes an argument and lists read-only tools with no fetch or search', () => {
  const front = frontLines(read(new URL('SKILL.md', RESEARCH_DIR)));
  assert.ok(front.includes('name: research'));
  const description = front.find((l) => l.startsWith('description:'));
  assert.ok(description, 'a description line exists');
  assert.ok(description.slice('description:'.length).trim() !== '', 'the description has a value');
  assert.ok(front.includes('disable-model-invocation: true'));
  assert.ok(front.some((l) => l.startsWith('argument-hint:')), 'an argument-hint line exists');
  assert.deepEqual(blockList(front, 'allowed-tools'), [
    'Read',
    'Grep',
    'Glob',
    'Bash(git status *)',
    'Bash(git rev-parse *)',
    'Bash(git ls-files *)',
    'Bash(git check-ignore *)',
  ]);
});

test('R414 and R240: the research SKILL.md is within its cap of 150 lines', () => {
  const n = lineCount(read(new URL('SKILL.md', RESEARCH_DIR)));
  assert.ok(n <= 150, `research SKILL.md has ${n} lines`);
});

test('R237: the plugin holds the reader agent definition only', () => {
  assert.deepEqual(readdirSync(AGENTS_DIR), ['reader.md']);
});

test('R417: the reader is named reader, leaves out the instruction files and holds the WebFetch tool alone', () => {
  const front = frontLines(read(new URL('reader.md', AGENTS_DIR)));
  assert.ok(front.includes('name: reader'));
  assert.ok(front.includes('omitClaudeMd: true'));
  assert.deepEqual(blockList(front, 'tools'), ['WebFetch']);
});

test('R417: the agent type the loader skips is the plugin name and the reader name, and any other type still gets context', () => {
  const type = `${JSON.parse(read(new URL('../../plugins/primer/.claude-plugin/plugin.json', import.meta.url))).name}:${frontLines(read(new URL('reader.md', AGENTS_DIR))).find((l) => l.startsWith('name: ')).slice('name: '.length)}`;
  const base = realpathSync.native(mkdtempSync(join(tmpdir(), 'primer-skip-')));
  try {
    const config = join(base, 'config');
    mkdirSync(join(config, 'reimagine-primer', 'store'), { recursive: true });
    writeFileSync(join(config, 'reimagine-primer', 'store', 'map.json'), JSON.stringify({ version: 3, repos: [], roots: [] }));
    const as = (agent_type) => spawnSync(process.execPath, [fileURLToPath(new URL('primer.mjs', SCRIPTS)), 'session-start', 'all', join(base, 'data')], { cwd: base, env: { ...process.env, CLAUDE_CONFIG_DIR: config }, input: JSON.stringify({ cwd: base, hook_event_name: 'SubagentStart', agent_type }), encoding: 'utf8' });
    const other = as('general-purpose');
    assert.equal(other.status, 0, other.stderr);
    assert.equal(JSON.parse(other.stdout).hookSpecificOutput.hookEventName, 'SubagentStart');
    const reader = as(type);
    assert.equal(reader.status, 0, reader.stderr);
    assert.equal(reader.stdout, '', type);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});
