#!/usr/bin/env node
// Repository lint: checks the repository this file sits in and depends on nothing but node: built-ins.
//   syntax and import rules for every .mjs, script budgets
//   catalog and manifest consistency, README install lines and paragraph size, the cap each document states,
//   skill, style, hook and agent shapes
//   ASCII, licenses, what a plugin may ship, executables and their tests, .gitattributes
//   the chat block, the loop skill's supporting files, gh api spans, the audit plugin_version literals
//   the tag rule, CHANGELOG headings and the form of its entries, owner-specific strings
//   the long sentences and semicolons of each plugin's agent prose against the recorded counts
// Usage: node tools/lint.mjs
//   LINT_DENY_TOKENS=a,b node tools/lint.mjs   also fails on any file holding one of the tokens (case-insensitive)
// Prints "lint: ok (<files> files, <plugins> plugins)" and exits 0, or "lint: N failure(s)", one "- <message>" per failure, and exits 1.
import { execFile, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { listFiles } from './files.mjs';
import { RECORDED, SENTENCE_WORDS, pluginCounts } from './prose.mjs';
import { SEMVER, SEMVER_CORE, compareSemver, literalsIn } from './semver.mjs';

const run = promisify(execFile);
const root = fileURLToPath(new URL('..', import.meta.url));

const CATALOG = '.claude-plugin/marketplace.json';
const NAMES = ['rules', 'loop', 'audit', 'primer', 'gate', 'guard', 'review', 'reimagine'];
const RETIRED = ['repo-docs'];
const LOOP_SKILL = 'plugins/loop/skills/run/SKILL.md';
const LOOP_DIR = 'plugins/loop/skills/run/';
const RULES_SKILL = 'plugins/rules/skills/rules/SKILL.md';
const AUDIT_SKILL = 'plugins/audit/skills/audit/SKILL.md';
const PRIMER_SKILL = 'plugins/primer/skills/primer/SKILL.md';
const GATE_SKILL = 'plugins/gate/skills/gate/SKILL.md';
const GUARD_SKILL = 'plugins/guard/skills/guard/SKILL.md';
const REVIEW_SKILL = 'plugins/review/skills/run/SKILL.md';
const REIMAGINE_SKILL = 'plugins/reimagine/skills/reimagine/SKILL.md';
const STYLE = 'plugins/rules/output-styles/concise-plain.md';
const CHAT = 'plugins/rules/chat/instructions.md';
const CORE = 'plugins/rules/rules/core.md';
const CARRIED = '## What leaves the run';
const RULES_HOOKS = 'plugins/rules/hooks/hooks.json';
const PRIMER_HOOKS = 'plugins/primer/hooks/hooks.json';
const GUARD_HOOKS = 'plugins/guard/hooks/hooks.json';
const MERGER = 'plugins/audit/agents/merger.md';
const CONVERGE = 'plugins/audit/skills/audit/stages/7-converge.md';
const AUDIT_MANIFEST = 'plugins/audit/.claude-plugin/plugin.json';
const EXECUTABLES = [
  'plugins/rules/scripts/rules.mjs',
  'plugins/rules/scripts/outbound.mjs',
  'plugins/rules/scripts/chain.mjs',
  ...['readonly', 'handoff', 'ledger', 'working-tree', 'revert-tests', 'live', 'memory', 'work-items', 'collisions', 'run-copies', 'report', 'registry']
    .map((n) => `plugins/audit/scripts/${n}.sh`),
  'plugins/primer/hooks/drift.mjs',
  'plugins/primer/hooks/notice.mjs',
  'plugins/primer/scripts/primer.mjs',
  'plugins/primer/scripts/ledger.mjs',
  'plugins/primer/scripts/staged.mjs',
  'plugins/primer/scripts/transcripts.mjs',
  'plugins/primer/scripts/park.mjs',
  'plugins/gate/scripts/findings.mjs',
  'plugins/gate/scripts/next.mjs',
  'plugins/gate/scripts/resume.mjs',
  'plugins/gate/scripts/split.mjs',
  'plugins/guard/scripts/guard.mjs',
  'plugins/guard/scripts/ask.mjs',
  'plugins/review/scripts/posts.mjs',
  'plugins/reimagine/scripts/state.mjs',
];
const GUARD_RUNS = ['status', 'list', 'plan', 'denials'].map((verb) => `Bash(node "\${CLAUDE_PLUGIN_ROOT}/scripts/guard.mjs" ${verb} *)`);
const GATE_RUNS = ['split', 'findings', 'next', 'resume'].map((name) => `Bash(node "\${CLAUDE_PLUGIN_ROOT}/scripts/${name}.mjs" *)`);
const EXECUTABLE_EXTENSIONS = ['.sh', '.mjs', '.js', '.cjs', '.py', '.ps1', '.bat', '.cmd', '.exe'];
const PLUGIN_TOP = ['.claude-plugin', 'skills', 'commands', 'agents', 'hooks', 'scripts', 'output-styles', 'rules', 'chat', 'README.md', 'LICENSE'];
const GITATTRIBUTES = ['* text=auto eol=lf', '*.sh text eol=lf', '*.mjs text eol=lf', '*.md text eol=lf'];
const GIT_READS = ['status', 'rev-parse', 'merge-base', 'branch --list', 'check-ignore',
  'check-ref-format', 'remote -v', 'ls-files', 'cat-file', 'hash-object', 'worktree list', 'config --get', 'for-each-ref', 'ls-tree'];
const GH_READS = ['repo view', 'issue view', 'issue list', 'pr view', 'pr list', 'pr checks', 'run list', 'run view'];
const PRE_APPROVED = new RegExp(`^Bash\\((date|date \\*|sleep \\*|git (${GIT_READS.join('|')})( \\*)?|gh (${GH_READS.join('|')})( \\*)?)\\)$`);
// What any plugin may pre-approve in the shell: a read with no option that writes to a path or runs a command the call
// names, or a run of its own script. Fixed words may follow, and the only * is the entry's last character, since an
// earlier one admits git's -c. The last form is the placeholder for a check in the gate's child list.
const ALLOWED_SHELL = new RegExp(`^Bash\\(((date|sleep|git (--no-optional-locks )?(${[...GIT_READS, 'config --list'].join('|')})|gh (${GH_READS.join('|')})`
  + `|(node|sh) "\\$\\{CLAUDE_PLUGIN_ROOT\\}/scripts/[\\w.-]+")( [\\w-]+)*( \\*)?|<check>\\*)\\)$`);
// For the PowerShell tool, only the forms of the gate's child list: a session refused each command that began like one
// of them and also wrote a file.
const ALLOWED_POWERSHELL = /^PowerShell\((git (status|ls-files) \*|<check>\*)\)$/;
const OWN_ALLOW_RULE = [GUARD_SKILL, LOOP_SKILL, GATE_SKILL];

const HEADING = new RegExp(`^## (${[...NAMES, ...RETIRED].join('|')}) (${SEMVER_CORE}) - (\\d{4}-\\d{2}-\\d{2})$`);
const FENCE = /^\s*```/;
const README_BLOCK_WORDS = 120;
// The cap each document states in its first five lines: of the whole file, or of each entry numbered above the last
// one written before the cap.
const DOC_CAPS = [
  { file: 'README.md', words: 2600 },
  { file: 'docs/architecture.md', words: 18000 },
  { file: 'docs/acceptance.md', words: 27000 },
  { file: 'docs/requirements.md', words: 300, above: 437 },
  { file: 'docs/decisions.md', words: 500 },
];
// The decisions are in one file for each hundred numbers; the index states the cap of an entry.
const DECISIONS_INDEX = 'docs/decisions.md';
const DECISIONS_DIR = 'docs/decisions/';
const DECISIONS_FILE_WORDS = 62000;
const DECISION_CAP = { words: 600, above: 480 };
// A release dated from this day on, and what is unreleased, holds nothing but bullets under one of the kinds, each
// within the README's block cap.
const CHANGELOG_FORM_FROM = '2026-12-11';
const CHANGELOG_KINDS = ['Added', 'Changed', 'Fixed', 'Removed', 'Moved'];

const ROOT_HOOKS = {
  hooks: {
    PreToolUse: [{ matcher: 'Bash|PowerShell|mcp__.*', hooks: [{ type: 'command', command: 'node', args: ['${CLAUDE_PLUGIN_ROOT}/scripts/outbound.mjs'], timeout: 60, onFailure: 'continue' }] }],
    SessionStart: [{ matcher: 'startup', hooks: [{ type: 'command', command: 'node', args: ['${CLAUDE_PLUGIN_ROOT}/scripts/rules.mjs', 'session-start', '${CLAUDE_PLUGIN_DATA}'] }] }],
  },
};
const GUARD_HOOK = {
  hooks: {
    PreToolUse: [{ matcher: 'Bash|PowerShell|mcp__.*', hooks: [{ type: 'command', command: 'node', args: ['${CLAUDE_PLUGIN_ROOT}/scripts/ask.mjs'], timeout: 10, onFailure: 'continue' }] }],
    PermissionDenied: [{ hooks: [{ type: 'command', command: 'node', args: ['${CLAUDE_PLUGIN_ROOT}/scripts/guard.mjs', 'denied', '${CLAUDE_PLUGIN_DATA}'], timeout: 10 }] }],
    SessionStart: [{ matcher: 'startup', hooks: [{ type: 'command', command: 'node', args: ['${CLAUDE_PLUGIN_ROOT}/scripts/guard.mjs', 'session-start', '${CLAUDE_PLUGIN_DATA}'], timeout: 30 }] }],
  },
};
const PRIMER_HOOK = {
  hooks: {
    PreToolUse: [
      { matcher: 'Bash|PowerShell', hooks: [{ type: 'command', command: 'node', args: ['${CLAUDE_PLUGIN_ROOT}/hooks/drift.mjs'], timeout: 30, onFailure: 'continue' }] },
      { matcher: 'Edit|Write|NotebookEdit', hooks: [{ type: 'command', command: 'node', args: ['${CLAUDE_PLUGIN_ROOT}/scripts/primer.mjs', 'reach', '${CLAUDE_PLUGIN_DATA}'], timeout: 10, onFailure: 'continue' }] },
    ],
    PostToolUse: [{ matcher: 'Bash|PowerShell', hooks: [{ type: 'command', command: 'node', args: ['${CLAUDE_PLUGIN_ROOT}/hooks/drift.mjs'], timeout: 30, onFailure: 'continue' }] }],
    SessionStart: [
      { matcher: 'startup', hooks: [{ type: 'command', command: 'node', args: ['${CLAUDE_PLUGIN_ROOT}/hooks/notice.mjs'], timeout: 30 }] },
      { hooks: [{ type: 'command', command: 'node', args: ['${CLAUDE_PLUGIN_ROOT}/scripts/primer.mjs', 'session-start', 'all', '${CLAUDE_PLUGIN_DATA}'], timeout: 60 }] },
    ],
    SubagentStart: [{ hooks: [{ type: 'command', command: 'node', args: ['${CLAUDE_PLUGIN_ROOT}/scripts/primer.mjs', 'session-start', 'all', '${CLAUDE_PLUGIN_DATA}'], timeout: 60 }] }],
  },
};

// ---- helpers

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const shown = (v) => (v === undefined || v === null ? 'missing' : typeof v === 'string' ? v : JSON.stringify(v));
const isSemver = (v) => typeof v === 'string' && SEMVER.test(v);

function same(a, b) {
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => same(x, b[i]));
  }
  if (isObject(a) && isObject(b)) {
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every((k) => Object.hasOwn(b, k) && same(a[k], b[k]));
  }
  return a === b;
}

const unquote = (s) => (/^(['"]).*\1$/.test(s) && s.length >= 2 ? s.slice(1, -1) : s);

// Scalars map to strings, block lists to arrays of strings.
function frontmatter(text) {
  const fm = new Map();
  const lines = (text ?? '').split('\n');
  const end = lines[0] === '---' ? lines.indexOf('---', 1) : -1;
  for (let i = 1; i < end; i++) {
    const m = /^([A-Za-z0-9_-]+):[ \t]*(.*)$/.exec(lines[i]);
    if (!m) continue;
    if (m[2].trim() !== '') { fm.set(m[1], unquote(m[2].trim())); continue; }
    const items = [];
    while (i + 1 < end && /^\s*-\s+/.test(lines[i + 1])) items.push(unquote(lines[++i].replace(/^\s*-\s+/, '').trim()));
    fm.set(m[1], items.length ? items : '');
  }
  return fm;
}

// A list value as entries: a block list, a [a, b] flow list or a comma-separated scalar (commas inside parentheses stay).
function listEntries(value) {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string' || value === '') return [];
  const body = /^\[.*\]$/.test(value) ? value.slice(1, -1) : value;
  const parts = [];
  let depth = 0, start = 0;
  for (let i = 0; i < body.length; i++) {
    if (body[i] === '(') depth++;
    else if (body[i] === ')') depth = Math.max(0, depth - 1);
    else if (body[i] === ',' && depth === 0) { parts.push(body.slice(start, i)); start = i + 1; }
  }
  parts.push(body.slice(start));
  return parts.map((p) => unquote(p.trim())).filter(Boolean);
}

const wordCount = (text) => text.split(/\s+/).filter(Boolean).length;

function outsideFences(text) {
  const out = [];
  let inside = false;
  text.split('\n').forEach((line, i) => {
    if (FENCE.test(line)) inside = !inside;
    else if (!inside) out.push({ n: i + 1, line });
  });
  return out;
}

function fencedBlocks(text) {
  const blocks = [];
  let open = null;
  for (const line of text.split('\n')) {
    if (!FENCE.test(line)) { if (open) open.push(line); continue; }
    if (open) { blocks.push(open); open = null; } else open = [];
  }
  return blocks;
}

// ---- inputs

function git(args) {
  const r = spawnSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });
  return r.error ? { status: -1, stdout: '' } : { status: r.status, stdout: r.stdout };
}

function loadContext() {
  const inside = git(['rev-parse', '--is-inside-work-tree']);
  const isWork = inside.status === 0 && inside.stdout.trim() === 'true';
  const files = listFiles(root);
  const fileSet = new Set(files);
  const shallow = isWork && git(['rev-parse', '--is-shallow-repository']).stdout.trim() === 'true';
  const cache = new Map();
  const bytes = (rel) => {
    if (!fileSet.has(rel)) return null;
    if (!cache.has(rel)) cache.set(rel, readFileSync(join(root, rel)));
    return cache.get(rel);
  };
  // A UTF-16 file is read by its byte order mark, so the rules see its text and not its bytes.
  const decode = (buf) => {
    const utf16 = buf[0] === 0xff && buf[1] === 0xfe ? 'le' : buf[0] === 0xfe && buf[1] === 0xff ? 'be' : null;
    if (!utf16) return buf.toString('utf8');
    const body = Buffer.from(buf.subarray(2, 2 + ((buf.length - 2) & ~1)));
    return (utf16 === 'be' ? body.swap16() : body).toString('utf16le');
  };
  const text = (rel) => { const buf = bytes(rel); return buf === null ? null : decode(buf).replace(/\r/g, ''); };
  const json = (rel) => {
    try {
      const value = JSON.parse(text(rel));
      return isObject(value) ? value : null;
    } catch {
      return null;
    }
  };
  const plugins = files
    .map((f) => /^plugins\/([^/]+)\/\.claude-plugin\/plugin\.json$/.exec(f))
    .filter(Boolean)
    .map((m) => ({ dir: m[1], path: m[0], manifest: json(m[0]) }))
    .sort((a, b) => (a.dir < b.dir ? -1 : a.dir > b.dir ? 1 : 0));
  const tagCache = new Map();
  const tagsOf = (p) => {
    if (!tagCache.has(p)) {
      const prefix = `${p}--v`;
      const all = git(['tag', '--list', `${prefix}*`]).stdout.split('\n').map((t) => t.trim()).filter(Boolean);
      const semver = all
        .map((tag) => ({ tag, version: tag.slice(prefix.length) }))
        .filter((t) => isSemver(t.version))
        .sort((a, b) => compareSemver(a.version, b.version));
      tagCache.set(p, { all: new Set(all), semver });
    }
    return tagCache.get(p);
  };
  return {
    files, fileSet, bytes, text, json, plugins, isWork, shallow, tagsOf,
    shipped: files.filter((f) => f.startsWith('plugins/')),
    catalog: json(CATALOG),
  };
}

async function syntaxFailures(ctx) {
  const results = await Promise.all(ctx.files.filter((f) => f.endsWith('.mjs')).map(async (file) => {
    try {
      await run(process.execPath, ['--check', file], { cwd: root });
      return null;
    } catch (err) {
      // The first stderr line is the file's absolute path; the error line names the defect.
      const lines = String(err.stderr ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
      const line = lines.find((l) => /^\w*Error\b/.test(l)) ?? lines[0] ?? `exit code ${err.code}`;
      return `${file}: node --check failed: ${line}`;
    }
  }));
  return results.filter(Boolean);
}

const IMPORT_FORMS = [
  /\bimport\b[^'";()]*?\bfrom\s*['"]([^'"\n]+)['"]/g,
  /\bimport\s*['"]([^'"\n]+)['"]/g,
  /\bimport\s*\(\s*['"]([^'"\n]+)['"]\s*\)/g,
  /\brequire\s*\(\s*['"]([^'"\n]+)['"]\s*\)/g,
];

function importFailures(ctx) {
  const out = [];
  for (const file of ctx.files.filter((f) => f.endsWith('.mjs') && (f.startsWith('plugins/') || f.startsWith('tools/')))) {
    const text = ctx.text(file);
    const found = IMPORT_FORMS.flatMap((re) => [...text.matchAll(re)].map((m) => ({ at: m.index, spec: m[1] })));
    for (const { spec } of found.sort((a, b) => a.at - b.at)) {
      if (!/^(node:|\.\/|\.\.\/)/.test(spec)) out.push(`${file}: imports ${spec}, not a node: built-in`);
    }
  }
  return out;
}

function budgetFailures(ctx) {
  const out = [];
  for (const [script, cap] of [['plugins/rules/scripts/rules.mjs', 700], ['plugins/rules/scripts/outbound.mjs', 300], ['plugins/rules/scripts/chain.mjs', 300], ['plugins/guard/scripts/guard.mjs', 700], ['plugins/guard/scripts/ask.mjs', 520], ['plugins/primer/hooks/drift.mjs', 700], ['plugins/primer/hooks/notice.mjs', 700], ['plugins/primer/scripts/primer.mjs', 700], ['plugins/primer/scripts/ledger.mjs', 700], ['plugins/primer/scripts/staged.mjs', 700], ['plugins/primer/scripts/transcripts.mjs', 700], ['plugins/primer/scripts/park.mjs', 700], ['plugins/review/scripts/posts.mjs', 300]]) {
    const source = ctx.text(script);
    if (source === null) continue;
    const lines = source.split('\n').length - 1 + (source !== '' && !source.endsWith('\n') ? 1 : 0);
    if (lines > cap) out.push(`${script}: ${lines} lines, over the ${cap}-line budget`);
  }
  const skill = ctx.text(LOOP_SKILL);
  if (skill !== null) {
    const words = skill.split(/\s+/).filter(Boolean).length;
    if (words > 5800) out.push(`${LOOP_SKILL}: ${words} words, over the 5800-word cap`);
  }
  return out;
}

function catalogFailures(ctx) {
  const out = [];
  const { catalog, plugins } = ctx;
  const readable = plugins.filter((p) => p.manifest);
  const entries = Array.isArray(catalog?.plugins) ? catalog.plugins.filter(isObject) : [];
  const meta = isObject(catalog?.metadata) ? catalog.metadata : {};

  if (!catalog) out.push(`${CATALOG}: missing or not JSON`);
  for (const p of plugins) if (!p.manifest) out.push(`${p.path}: missing or not JSON`);

  if (catalog) {
    if (catalog.name !== 'reimagine-engine') out.push(`${CATALOG}: name is ${shown(catalog.name)}, not reimagine-engine`);
    if (typeof meta.description !== 'string' || meta.description.trim() === '') out.push(`${CATALOG}: metadata.description is missing`);
    if (!isSemver(meta.version)) out.push(`${CATALOG}: metadata.version is missing or not semver`);
    for (const e of entries) {
      if (!NAMES.includes(e.name)) out.push(`${CATALOG}: entry ${shown(e.name)} is not one of ${NAMES.join(', ')}`);
    }
    for (const e of entries) {
      const ok = e.source === `./plugins/${e.name}` && ctx.fileSet.has(`plugins/${e.name}/.claude-plugin/plugin.json`);
      if (!ok) out.push(`${CATALOG}: entry ${shown(e.name)} source ${shown(e.source)} is not a plugin directory ./plugins/${shown(e.name)}`);
    }
    for (const e of entries) {
      const manifest = readable.find((p) => p.dir === e.name)?.manifest;
      if (!manifest) continue;
      for (const field of ['name', 'version']) {
        if (e[field] !== manifest[field]) out.push(`${CATALOG}: entry ${shown(e.name)} has ${field} ${shown(e[field])}, the manifest has ${shown(manifest[field])}`);
      }
    }
    for (const p of plugins) {
      if (!entries.some((e) => e.name === p.dir)) out.push(`plugins/${p.dir}: no catalog entry`);
    }
    const release = entries.every((e) => isSemver(e.version) && !e.version.includes('-'));
    const names = entries.map((e) => shown(e.name));
    if (release && [...names].sort().join(', ') !== [...NAMES].sort().join(', ')) {
      out.push(`${CATALOG}: lists ${names.join(', ')}; a release catalog lists ${NAMES.join(', ')}`);
    }
  }

  const versioned = [
    ...entries.map((e) => ({ where: `${CATALOG} entry ${shown(e.name)}`, value: e.version })),
    ...readable.map((p) => ({ where: p.path, value: p.manifest.version })),
  ];
  for (const v of versioned) if (!isSemver(v.value)) out.push(`${v.where}: version ${shown(v.value)} is not semver`);

  const repositories = new Map();
  for (const p of readable) {
    const r = p.manifest.repository;
    if (r !== undefined) repositories.set(shown(r), (repositories.get(shown(r)) ?? 0) + 1);
  }
  let common = null, best = 0;
  for (const [value, count] of repositories) if (count > best) { common = value; best = count; }
  if (common !== null) {
    for (const p of readable) {
      if (shown(p.manifest.repository) !== common) out.push(`${p.path}: repository is ${shown(p.manifest.repository)}; the other manifests name ${common}`);
    }
  }

  const holders = [
    ...(catalog ? [{ where: CATALOG, obj: catalog }] : []),
    ...entries.map((e) => ({ where: `${CATALOG} entry ${shown(e.name)}`, obj: e })),
    ...readable.map((p) => ({ where: p.path, obj: p.manifest })),
  ];
  for (const key of ['dependencies', 'userConfig']) {
    for (const h of holders) if (Object.hasOwn(h.obj, key)) out.push(`${h.where}: declares ${key}`);
  }

  for (const file of ctx.shipped) {
    ctx.text(file).split('\n').forEach((line, i) => {
      if (line.includes('${user_config.')) out.push(`${file}:${i + 1}: references \${user_config.*}`);
    });
  }
  return out;
}

function readmeFailures(ctx) {
  const out = [];
  const lines = (ctx.text('README.md') ?? '').split('\n').map((l) => l.trim());
  const names = Array.isArray(ctx.catalog?.plugins) ? ctx.catalog.plugins.filter(isObject).map((e) => shown(e.name)) : [];
  for (const verb of ['install', 'uninstall']) {
    for (const n of names) {
      const line = `/plugin ${verb} ${n}@reimagine-engine`;
      if (!lines.includes(line)) out.push(`README.md: no line ${line}`);
    }
  }
  // A block is a paragraph, a list item or a table row.
  for (const path of ['README.md', ...NAMES.map((n) => `plugins/${n}/README.md`)]) {
    let start = 0;
    let last = 0;
    let words = 0;
    const end = () => {
      if (words > README_BLOCK_WORDS) out.push(`${path}:${start}: a paragraph or list item of ${words} words, over the ${README_BLOCK_WORDS}-word cap`);
      words = 0;
    };
    for (const { n, line } of outsideFences(ctx.text(path) ?? '')) {
      if (n !== last + 1 || /^\s*([-*|]|\d+\.)(\s|$)/.test(line)) end();
      if (words === 0) start = n;
      words += line.split(/\s+/).filter(Boolean).length;
      if (!line.trim()) end();
      last = n;
    }
    end();
  }
  return out;
}

const statedCap = (cap, above) => `${above === undefined ? '' : `numbered above ${above} runs to `}at most ${cap.toLocaleString('en-US')} words`;
const top = (text) => text.split('\n').slice(0, 5).join('\n');

// An entry runs to the next line that starts at the margin, so an indented table under it counts.
function entryCapFailures(file, text, cap, above) {
  const out = [];
  let entry = null;
  const close = () => {
    if (entry && entry.words > cap) out.push(`${file}:${entry.n}: entry ${entry.id} of ${entry.words} words, over its cap of ${cap}`);
    entry = null;
  };
  text.split('\n').forEach((line, i) => {
    const n = /^(\d+)\. /.exec(line);
    if (n) {
      close();
      if (Number(n[1]) > above) entry = { n: i + 1, id: n[1], words: 0 };
    } else if (/^\S/.test(line)) close();
    if (entry) entry.words += wordCount(line);
  });
  close();
  return out;
}

function documentFailures(ctx) {
  const out = [];
  for (const { file, words: cap, above } of DOC_CAPS) {
    const text = ctx.text(file) ?? '';
    if (!top(text).includes(statedCap(cap, above))) out.push(`${file}: its first five lines do not say "${statedCap(cap, above)}"`);
    if (above === undefined) {
      const words = wordCount(text);
      if (words > cap) out.push(`${file}: ${words} words, over its cap of ${cap}`);
    } else out.push(...entryCapFailures(file, text, cap, above));
  }
  return [...out, ...decisionFailures(ctx)];
}

function decisionFailures(ctx) {
  const out = [];
  const index = ctx.text(DECISIONS_INDEX) ?? '';
  const entryCap = statedCap(DECISION_CAP.words, DECISION_CAP.above);
  if (!top(index).includes(entryCap)) out.push(`${DECISIONS_INDEX}: its first five lines do not say "${entryCap}"`);
  index.split('\n').forEach((line, i) => {
    if (/^\s*\d+\. /.test(line)) out.push(`${DECISIONS_INDEX}:${i + 1}: an entry, which belongs in a file under ${DECISIONS_DIR}`);
  });
  // By number, since 1001-1100.md sorts before 101-200.md as text.
  const first = (f) => Number.parseInt(f.slice(DECISIONS_DIR.length), 10) || 0;
  const files = ctx.files.filter((f) => f.startsWith(DECISIONS_DIR)).sort((a, b) => first(a) - first(b) || (a < b ? -1 : 1));
  if (files.length === 0) out.push(`${DECISIONS_DIR}: no file holds the decisions`);
  const indexLines = index.split('\n');
  for (const line of indexLines) {
    const named = /^- `(docs\/decisions\/[^`]*)`/.exec(line);
    if (named && !files.includes(named[1])) out.push(`${DECISIONS_INDEX}: names ${named[1]}, which does not exist`);
  }
  const fileCap = statedCap(DECISIONS_FILE_WORDS);
  let next = 1;
  for (const file of files) {
    const name = /^(\d+)-(\d+)\.md$/.exec(file.slice(DECISIONS_DIR.length));
    const from = name ? Number(name[1]) : 0;
    if (!name || from % 100 !== 1 || `${name[1]}-${name[2]}` !== `${String(from).padStart(3, '0')}-${from + 99}`) {
      out.push(`${file}: its name is not a range of a hundred numbers, as 401-500.md`);
      continue;
    }
    for (; next < from; next += 100) out.push(`${DECISIONS_DIR}: no file for decisions ${next} to ${next + 99}`);
    next = from + 100;
    const text = ctx.text(file);
    const item = `- \`${file}\`: decisions ${from} to ${from + 99}`;
    if (!indexLines.includes(item)) out.push(`${DECISIONS_INDEX}: no line reads "${item}"`);
    if (!top(text).includes(fileCap)) out.push(`${file}: its first five lines do not say "${fileCap}"`);
    const words = wordCount(text);
    if (words > DECISIONS_FILE_WORDS) out.push(`${file}: ${words} words, over its cap of ${DECISIONS_FILE_WORDS}`);
    let last = 0;
    text.split('\n').forEach((line, i) => {
      const n = /^\s*(\d+)\. /.exec(line);
      if (!n) return;
      const id = Number(n[1]);
      if (/^\s/.test(line)) out.push(`${file}:${i + 1}: a numbered line that does not start at the margin, where an entry starts and holds no numbered list`);
      else if (id < from || id > from + 99) out.push(`${file}:${i + 1}: entry ${id} is outside the file's range`);
      else if (id <= last) out.push(`${file}:${i + 1}: entry ${id} is not above the one before it, ${last}`);
      else last = id;
    });
    out.push(...entryCapFailures(file, text, DECISION_CAP.words, DECISION_CAP.above));
  }
  return out;
}

function skillFailures(ctx) {
  const out = [];
  const rulesSkill = ctx.text(RULES_SKILL);
  if (frontmatter(rulesSkill).get('disable-model-invocation') !== 'true') out.push(`${RULES_SKILL}: frontmatter lacks disable-model-invocation: true`);

  const guardFm = frontmatter(ctx.text(GUARD_SKILL));
  if (guardFm.get('name') !== 'guard') out.push(`${GUARD_SKILL}: frontmatter name is ${guardFm.get('name') || 'missing'}, not guard`);
  if (guardFm.get('disable-model-invocation') !== 'true') out.push(`${GUARD_SKILL}: frontmatter lacks disable-model-invocation: true`);
  for (const entry of listEntries(guardFm.get('allowed-tools'))) {
    if (!GUARD_RUNS.includes(entry)) out.push(`${GUARD_SKILL}: allowed-tools entry ${entry} is not a status, list, plan or denials run of guard.mjs`);
  }

  const loop = ctx.text(LOOP_SKILL);
  const loopFm = frontmatter(loop);
  if (loop === null || loopFm.get('name') !== 'run') out.push(`${LOOP_SKILL}: frontmatter name is ${loopFm.get('name') || 'missing'}, not run`);
  if (loop !== null) {
    const description = String(loopFm.get('description') ?? '');
    for (const phrase of ['reimagine loop', 'run the loop']) {
      if (!description.includes(phrase)) out.push(`${LOOP_SKILL}: description does not name "${phrase}"`);
    }
  }
  if (ctx.files.some((f) => f.startsWith('plugins/loop/commands/'))) out.push('plugins/loop/commands: the loop has no commands; its skill is the entry point');
  for (const entry of listEntries(loopFm.get('allowed-tools'))) {
    if (!PRE_APPROVED.test(entry)) out.push(`${LOOP_SKILL}: allowed-tools entry ${entry} is not a pre-approved read`);
  }

  const gate = ctx.text(GATE_SKILL);
  const gateFm = frontmatter(gate);
  if (gate === null || gateFm.get('name') !== 'gate') out.push(`${GATE_SKILL}: frontmatter name is ${gateFm.get('name') || 'missing'}, not gate`);
  if (gate !== null && !String(gateFm.get('description') ?? '').includes('reimagine gate')) {
    out.push(`${GATE_SKILL}: description does not name "reimagine gate"`);
  }
  for (const entry of listEntries(gateFm.get('allowed-tools'))) {
    if (!PRE_APPROVED.test(entry) && !GATE_RUNS.includes(entry)) out.push(`${GATE_SKILL}: allowed-tools entry ${entry} is not a pre-approved read or a run of one of the four scripts`);
  }

  const review = ctx.text(REVIEW_SKILL);
  const reviewFm = frontmatter(review);
  if (review === null || reviewFm.get('name') !== 'run') out.push(`${REVIEW_SKILL}: frontmatter name is ${reviewFm.get('name') || 'missing'}, not run`);
  if (review !== null && !String(reviewFm.get('description') ?? '').includes('reimagine review')) {
    out.push(`${REVIEW_SKILL}: description does not name "reimagine review"`);
  }

  const reimagineFm = frontmatter(ctx.text(REIMAGINE_SKILL));
  if (reimagineFm.get('name') !== 'reimagine') out.push(`${REIMAGINE_SKILL}: frontmatter name is ${reimagineFm.get('name') || 'missing'}, not reimagine`);
  if (reimagineFm.get('disable-model-invocation') !== 'true') out.push(`${REIMAGINE_SKILL}: frontmatter lacks disable-model-invocation: true`);

  if (!String(frontmatter(ctx.text(AUDIT_SKILL)).get('description') ?? '').includes('reimagine audit')) {
    out.push(`${AUDIT_SKILL}: description does not name "reimagine audit"`);
  }
  for (const c of ['run', 'resume', 'act', 'handoff']) {
    const file = `plugins/audit/commands/${c}.md`;
    if (!ctx.fileSet.has(file)) out.push(`${file}: missing`);
  }

  for (const file of ctx.files.filter((f) => /^plugins\/[^/]+\/(skills|commands)\/.*\.md$/.test(f))) {
    const text = ctx.text(file) ?? '';
    const entries = OWN_ALLOW_RULE.includes(file) ? [] : [...listEntries(frontmatter(text).get('allowed-tools'))];
    // A child session's list as the text shows it, where [ ] and ... mark its optional part.
    for (const m of text.matchAll(/--allowed-?[Tt]ools[ =](?:"([^"]+)"|'([^']+)')/g)) entries.push(...listEntries((m[1] ?? m[2]).replace(/[[\]]|\.\.\./g, '')));
    for (const entry of entries) {
      const allowed = /\bBash\b/.test(entry) ? ALLOWED_SHELL : /\bPowerShell\b/.test(entry) ? ALLOWED_POWERSHELL : null;
      if (allowed && !allowed.test(entry)) out.push(`${file}: pre-approves ${entry}, which is not a known read or a run of the plugin's own script`);
    }
  }

  if (frontmatter(ctx.text(PRIMER_SKILL)).get('disable-model-invocation') !== 'true') out.push(`${PRIMER_SKILL}: frontmatter lacks disable-model-invocation: true`);

  for (const file of ctx.files.filter((f) => /^(?:plugins\/[^/]+|\.claude)\/skills\/[^/]+\/SKILL\.md$/.test(f))) {
    if (/[<>]/.test(String(frontmatter(ctx.text(file)).get('description') ?? ''))) {
      out.push(`${file}: description holds < or >; write a placeholder as [name]`);
    }
  }

  const style = ctx.text(STYLE);
  const styleFm = frontmatter(style);
  if (style === null || styleFm.get('name') !== 'Concise Plain') out.push(`${STYLE}: name is not Concise Plain`);
  if (style !== null) {
    if (!String(styleFm.get('description') ?? '').trim().endsWith('v4.29.')) out.push(`${STYLE}: description does not end in v4.29.`);
    if (styleFm.get('keep-coding-instructions') !== 'true') out.push(`${STYLE}: keep-coding-instructions is not true`);
  }
  return out;
}

function hookFailures(ctx) {
  const out = [];
  if (!same(ctx.json(RULES_HOOKS), ROOT_HOOKS)) out.push(`${RULES_HOOKS}: not the PreToolUse Bash|PowerShell|mcp__.* and SessionStart startup shape`);
  if (!same(ctx.json(PRIMER_HOOKS), PRIMER_HOOK)) out.push(`${PRIMER_HOOKS}: not the PreToolUse and PostToolUse Bash|PowerShell, PreToolUse Edit|Write|NotebookEdit, SessionStart startup, and SessionStart and SubagentStart loader shape`);
  if (!same(ctx.json(GUARD_HOOKS), GUARD_HOOK)) out.push(`${GUARD_HOOKS}: not the PreToolUse Bash|PowerShell|mcp__.*, PermissionDenied and SessionStart startup shape`);
  const manifests = new Map(ctx.plugins.map((p) => [p.path, p.manifest]));
  const message = (file) => `${file}: hooks outside ${RULES_HOOKS}, ${PRIMER_HOOKS} and ${GUARD_HOOKS}`;
  for (const file of ctx.shipped) {
    if (posix.basename(file) === 'hooks.json' && ![RULES_HOOKS, PRIMER_HOOKS, GUARD_HOOKS].includes(file)) out.push(message(file));
    else if (manifests.get(file) && Object.hasOwn(manifests.get(file), 'hooks')) out.push(message(file));
  }
  return out;
}

function fileFailures(ctx) {
  const out = [];
  for (const file of ctx.shipped) {
    const buf = ctx.bytes(file);
    const at = buf.findIndex((b) => b > 0x7f);
    if (at < 0) continue;
    const line = buf.subarray(0, at).filter((b) => b === 0x0a).length + 1;
    out.push(`${file}:${line}: not ASCII`);
  }

  const notLicense = (file) => `${file}: not the Apache License 2.0 text with Copyright 2026 vibecodedapps.net`;
  const license = ctx.text('LICENSE');
  if (license === null || !license.includes('Apache License') || !license.includes('Version 2.0, January 2004')
    || !license.split('\n').includes('Copyright 2026 vibecodedapps.net')) out.push(notLicense('LICENSE'));
  for (const p of ctx.plugins) {
    const file = `plugins/${p.dir}/LICENSE`;
    const mine = ctx.text(file);
    if (mine === null || (license !== null && mine !== license)) out.push(notLicense(file));
  }
  for (const p of ctx.plugins) {
    if (!ctx.fileSet.has(`plugins/${p.dir}/README.md`)) out.push(`plugins/${p.dir}/README.md: missing`);
  }

  const forbidden = ['test', 'tests', 'fixture', 'fixtures', 'docs'];
  for (const file of ctx.shipped) {
    const rest = file.split('/').slice(2);
    if (!PLUGIN_TOP.includes(rest[0]) || rest.some((s) => forbidden.includes(s)) || posix.basename(file).includes('.test.')) {
      out.push(`${file}: not something a plugin installs`);
    }
  }

  const modes = new Map();
  if (ctx.isWork) {
    for (const rec of git(['ls-files', '-s', '-z']).stdout.split('\0').filter(Boolean)) {
      const tab = rec.indexOf('\t');
      modes.set(rec.slice(tab + 1), rec.slice(0, rec.indexOf(' ')));
    }
  }
  for (const file of ctx.shipped) {
    const script = EXECUTABLE_EXTENSIONS.includes(posix.extname(file).toLowerCase()) || modes.get(file) === '100755';
    if (script && !EXECUTABLES.includes(file)) out.push(`${file}: an executable file R6 does not list`);
  }

  const named = [];
  const unheld = [];
  for (const file of ctx.shipped) {
    const m = /^plugins\/([^/]+)\/(skills|commands|agents|hooks)\//.exec(file);
    if (!m) continue;
    for (const hit of ctx.text(file).matchAll(/(?<![\w./-])(scripts|hooks)\/[A-Za-z0-9_.-]+\.(sh|mjs|js)\b/g)) {
      const target = `plugins/${m[1]}/${hit[0]}`;
      if (!ctx.fileSet.has(target)) unheld.push(`${file}: names ${hit[0]}, which ${target} does not hold`);
      else named.push(target);
    }
  }
  out.push(...unheld);

  const tests = ctx.files.filter((f) => f.startsWith('tests/'));
  const covered = (path) => {
    const base = posix.basename(path);
    return tests.some((t) => posix.basename(t) === base || ctx.text(t).includes(base));
  };
  for (const path of new Set([...EXECUTABLES, ...named])) {
    if (!covered(path)) out.push(`${path}: no test under tests/ names it`);
  }

  const attributes = (ctx.text('.gitattributes') ?? '').split('\n').map((l) => l.trim());
  for (const line of GITATTRIBUTES) if (!attributes.includes(line)) out.push(`.gitattributes: lacks the line ${line}`);
  return out;
}

function chatFailures(ctx) {
  const out = [];
  const text = ctx.text(CHAT) ?? '';
  const fences = text.split('\n').filter((l) => FENCE.test(l)).length;
  if (fences !== 2) out.push(`${CHAT}: holds ${Math.floor(fences / 2)} fenced blocks, not one`);
  const style = /v(\d+(?:\.\d+)+)\.$/.exec(String(frontmatter(ctx.text(STYLE)).get('description') ?? '').trim());
  if (style) {
    const kept = /\(Concise Plain v(\d+(?:\.\d+)+)\)/.exec(text.split('\n').find((l) => l.startsWith('Kept in step with')) ?? '');
    if (!kept) out.push(`${CHAT}: names no Concise Plain version`);
    else if (kept[1] !== style[1]) out.push(`${CHAT}: names Concise Plain v${kept[1]}, not v${style[1]} as the style does`);
  }
  return out;
}

const MARKER = /^\s*(?:[-*+]|\d+[.)])\s/;

// The `- ` items among lines, each joined to one line: a line right under an item that starts no item or heading continues it.
function listItems(lines) {
  const out = [];
  let open = false;
  for (const line of lines) {
    const item = line.startsWith('- ');
    open = item || (open && line.trim() !== '' && !line.startsWith('#') && !MARKER.test(line));
    if (item) out.push(line.slice(2));
    else if (open) out[out.length - 1] += ` ${line}`;
  }
  return out.map((item) => item.trim().replace(/\s+/g, ' '));
}

// The loop, the gate, the audit and the review each work without the rules plugin, so each carries the house-rules item on what leaves a session:
// one `- ` line, with nothing under it that a Markdown reader would add to it.
function carriedFailures(ctx) {
  const out = [];
  const unfenced = (file) => outsideFences(ctx.text(file) ?? '').map((l) => l.line);
  const core = listItems(unfenced(CORE));
  for (const file of [LOOP_SKILL, GATE_SKILL, AUDIT_SKILL, REVIEW_SKILL]) {
    const lines = unfenced(file);
    const start = lines.indexOf(CARRIED);
    if (start < 0) {
      out.push(`${file}: no ${CARRIED} section`);
      continue;
    }
    let end = lines.findIndex((l, i) => i > start && /^##? /.test(l));
    if (end < 0) end = lines.length;
    const section = lines.slice(start + 1, end);
    const items = section.filter((l) => MARKER.test(l));
    if (items.length !== 1) {
      out.push(`${file}: ${CARRIED} holds ${items.length} items, not one`);
      continue;
    }
    const under = section.slice(section.indexOf(items[0]) + 1);
    const alone = (under[0] ?? '').trim() === '' && !under.some((l) => /^\s+\S/.test(l));
    if (!items[0].startsWith('- ') || !core.includes(items[0].slice(2)) || !alone) {
      out.push(`${file}: the item under ${CARRIED} is not an item of ${CORE}`);
    }
  }
  return out;
}

function supportingFailures(ctx) {
  const out = [];
  const skill = ctx.text(LOOP_SKILL);
  if (skill === null) return out;
  const supporting = ctx.files
    .filter((f) => f.startsWith(LOOP_DIR) && f.endsWith('.md') && f !== LOOP_SKILL)
    .map((f) => f.slice(LOOP_DIR.length));
  const lines = skill.split('\n');
  const start = lines.indexOf('## Supporting files');
  if (start < 0) {
    out.push(`${LOOP_SKILL}: no ## Supporting files section`);
    return out;
  }
  let end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  if (end < 0) end = lines.length;
  const spans = [...lines.slice(start + 1, end).join('\n').matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  for (const rel of supporting) if (!spans.includes(rel)) out.push(`${LOOP_SKILL}: ## Supporting files does not name ${rel}`);
  for (const span of spans) {
    if (span.endsWith('.md') && !ctx.fileSet.has(LOOP_DIR + span)) out.push(`${LOOP_SKILL}: ## Supporting files names ${span}, which does not exist`);
  }
  for (const rel of supporting) {
    const paragraph = lastParagraph(ctx.text(LOOP_DIR + rel));
    if (!/\b(Return to|Next is|[Gg]oes to|[Gg]o to|reads? `[^`]+\.md`)/.test(paragraph)) {
      out.push(`${LOOP_DIR}${rel}: the last paragraph names no hand-off`);
    }
  }
  return out;
}

function lastParagraph(text) {
  const lines = text.split('\n');
  let end = lines.length;
  while (end > 0 && lines[end - 1].trim() === '') end--;
  let start = end;
  while (start > 0 && lines[start - 1].trim() !== '') start--;
  return lines.slice(start, end).join(' ');
}

function ghApiFailures(ctx) {
  const unclosed = [], noHost = [];
  for (const file of ctx.shipped.filter((f) => f.endsWith('.md'))) {
    for (const { n, line } of outsideFences(ctx.text(file))) {
      const ticks = line.split('`').length - 1;
      if (ticks % 2 === 1 && line.slice(line.lastIndexOf('`') + 1).includes('gh api')) unclosed.push(`${file}:${n}: gh api span not closed on the line`);
      for (const m of line.matchAll(/`([^`]*)`/g)) {
        if (lacksHostname(m[1])) noHost.push(`${file}:${n}: gh api span without --hostname`);
      }
    }
  }
  return [...unclosed, ...noHost];
}

function lacksHostname(span) {
  for (const m of span.matchAll(/(?:^|[\s;|&(])gh\s+api(?=[\s;|&)]|$)/g)) {
    const words = span.slice(m.index + m[0].length).split(/[;|&)]/)[0].split(/\s+/).filter(Boolean);
    if (!words.length || words[0].startsWith('*')) continue;
    if (!words.some((w) => w === '--hostname' || w.startsWith('--hostname='))) return true;
  }
  return false;
}

function agentFailures(ctx) {
  const out = [];
  for (const file of ctx.shipped.filter((f) => /^plugins\/[^/]+\/agents\/[^/]+\.md$/.test(f))) {
    const allowed = file.startsWith('plugins/primer/') ? ['WebFetch'] : ['Read', 'Grep', 'Glob', 'Bash', 'Write'];
    const tools = listEntries(frontmatter(ctx.text(file)).get('tools'));
    if (!tools.length) out.push(`${file}: frontmatter lacks tools`);
    for (const t of tools) if (!allowed.includes(t)) out.push(`${file}: tools entry ${t} is not one of ${allowed.join(', ')}`);
  }
  return out;
}

function mergerShape(text) {
  const block = fencedBlocks(text ?? '').find((b) => b.length && b[0].trimStart().startsWith('## C<n>: '));
  return block ? block.map((l) => l.trimStart()) : null;
}

function mergerFailures(ctx) {
  const out = [];
  const shapes = [MERGER, CONVERGE].map((f) => mergerShape(ctx.text(f)));
  [MERGER, CONVERGE].forEach((f, i) => { if (!shapes[i]) out.push(`${f}: no fenced ## C<n> item shape`); });
  if (shapes[0] && shapes[1] && shapes[0].join('\n') !== shapes[1].join('\n')) {
    out.push(`${MERGER}: the ## C<n> item shape differs from ${CONVERGE}`);
  }
  return out;
}

function pluginVersionFailures(ctx) {
  const out = [];
  const version = ctx.json(AUDIT_MANIFEST)?.version;
  let found = 0;
  for (const file of ctx.shipped.filter((f) => f.startsWith('plugins/audit/'))) {
    for (const l of literalsIn(ctx.text(file))) {
      found++;
      if (typeof version === 'string' && l.value !== version) out.push(`${file}:${l.line}: plugin_version literal ${l.value} differs from the audit manifest ${version}`);
    }
  }
  if (!found) out.push('plugins/audit: no plugin_version literal');
  return out;
}

function tagFailures(ctx) {
  if (!ctx.isWork) return ['tag rule: not a git work tree'];
  if (ctx.shallow) return ['tag rule: the clone is shallow; fetch the full history and tags (git fetch --unshallow --tags)'];
  const below = [], changed = [];
  for (const p of ctx.plugins) {
    const v = p.manifest?.version;
    const last = isSemver(v) ? ctx.tagsOf(p.dir).semver.at(-1) : null;
    if (!last) continue;
    if (compareSemver(v, last.version) < 0) below.push(`${p.dir}: version ${v} is below the tag ${last.tag}`);
    const dir = `plugins/${p.dir}/`;
    const diff = git(['diff', '--quiet', last.tag, '--', dir]);
    if (diff.status !== 0 && diff.status !== 1) { changed.push(`${p.dir}: git diff --quiet ${last.tag} -- ${dir} exited ${diff.status}`); continue; }
    const differs = diff.status === 1
      || git(['ls-files', '--others', '--exclude-standard', '--', dir]).stdout.trim() !== '';
    if (differs && compareSemver(v, last.version) <= 0) changed.push(`${p.dir}: ${dir} changed since ${last.tag}; set a version above ${last.version}`);
  }
  return [...below, ...changed];
}

function changelogFailures(ctx) {
  const out = [];
  const lines = (ctx.text('CHANGELOG.md') ?? '').split('\n');
  const headings = [];
  let above = null;
  lines.forEach((line, i) => {
    if (!line.startsWith('## ') || line === '## Unreleased') return;
    const m = HEADING.exec(line);
    if (!m) {
      out.push(`CHANGELOG.md:${i + 1}: heading ${line.slice(3)} is not ## <plugin> <version> - <YYYY-MM-DD>`);
      return;
    }
    const h = { n: i + 1, plugin: m[1], version: m[2], date: m[3] };
    if (above && h.date > above.date) out.push(`CHANGELOG.md:${h.n}: ${h.plugin} ${h.version} is dated after the heading above it`);
    above = h;
    headings.push(h);
  });
  const kinds = CHANGELOG_KINDS.map((k) => `### ${k}`);
  const kindList = `${kinds.slice(0, -1).join(', ')} or ${kinds.at(-1)}`;
  let formed = false;
  let kind = false;
  let bullet = null;
  const close = () => {
    if (bullet && bullet.words > README_BLOCK_WORDS) out.push(`CHANGELOG.md:${bullet.n}: a bullet of ${bullet.words} words, over the ${README_BLOCK_WORDS}-word cap`);
    bullet = null;
  };
  lines.forEach((line, i) => {
    if (line.startsWith('## ')) {
      close();
      const m = HEADING.exec(line);
      formed = line === '## Unreleased' || (m !== null && m[3] >= CHANGELOG_FORM_FROM);
      kind = false;
      return;
    }
    if (!formed) return;
    if (line.startsWith('### ')) {
      close();
      if (!kinds.includes(line.trim())) out.push(`CHANGELOG.md:${i + 1}: heading ${line.slice(4).trim()} is not ${kindList}`);
      kind = true;
      return;
    }
    if (line.startsWith('- ')) {
      close();
      if (!kind) out.push(`CHANGELOG.md:${i + 1}: a bullet under no heading ${kindList}`);
      bullet = { n: i + 1, words: 0 };
    } else if (!line.trim()) {
      close();
      return;
    } else if (!bullet || !/^\s/.test(line)) {
      close();
      out.push(`CHANGELOG.md:${i + 1}: a line that is no bullet under a kind`);
      return;
    }
    bullet.words += wordCount(line);
  });
  close();
  if (!ctx.isWork || ctx.shallow) return out;

  for (const p of ctx.plugins) {
    if (!isSemver(p.manifest?.version)) continue;
    for (const t of ctx.tagsOf(p.dir).semver) {
      if (!headings.some((h) => h.plugin === p.dir && h.version === t.version)) out.push(`CHANGELOG.md: no heading ## ${p.dir} ${t.version} for the tag ${t.tag}`);
    }
  }
  for (const h of headings) {
    const current = ctx.plugins.find((p) => p.dir === h.plugin)?.manifest?.version;
    if (!ctx.tagsOf(h.plugin).all.has(`${h.plugin}--v${h.version}`) && h.version !== current) {
      out.push(`CHANGELOG.md:${h.n}: ${h.plugin} ${h.version} has no tag ${h.plugin}--v${h.version}; fetch the tags (git fetch --tags)`);
    }
  }
  return out;
}

const HOME_WORDS = ['user', 'username', 'you', 'me', 'dev', 'name', 'example', 'runner'];
const OWNER_WORDS = ['owner', 'org', 'example', 'acme', 'octo-org', 'octocat'];
const bracketed = (s) => /^<.*>$/.test(s) || /^\{.*\}$/.test(s);

const isEmail = (m) => m[1] !== 'git' && !m[2].toLowerCase().endsWith('.invalid');
const isHome = (m) => {
  const u = m[1];
  return !(bracketed(u) || /^\$[A-Za-z_]\w*$/.test(u) || /^\$\{.*\}$/.test(u) || /^%[^%]+%$/.test(u) || u === '~' || u === '*' || HOME_WORDS.includes(u.toLowerCase()));
};
const isForeignRepo = (m) => {
  const owner = m[1].toLowerCase();
  if (bracketed(m[1]) || owner === ':owner' || OWNER_WORDS.includes(owner) || owner.startsWith('example-')) return false;
  // A full stop after a URL ends the sentence, not the name.
  const repo = m[2].replace(/\.+$/, '').replace(/\.git$/i, '').toLowerCase();
  return !(owner === 'vibecodedapps-official' && repo === 'reimagine-engine');
};

const OWNER_RULES = [
  { re: /(?<![\w.+-])([A-Za-z0-9._%+-]+)@([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+)/g, test: isEmail, message: 'names an email address' },
  { re: /(?:[A-Za-z]:)?[\\/](?:Users|home)[\\/]([^\\/\s`'")\]]+)/gi, test: isHome, message: "names a path under a user's home" },
  {
    re: /(?<![\w.-])(?:github\.com|gitlab\.com|bitbucket\.org|dev\.azure\.com)[/:]([^/\s`'")\]]+)\/([^/\s`'")\]#?]+)/g,
    test: isForeignRepo,
    message: 'names a repository other than this one',
  },
];

function ownerFailures(ctx) {
  const out = [];
  for (const rule of OWNER_RULES) {
    for (const file of ctx.shipped) {
      ctx.text(file).split('\n').forEach((line, i) => {
        if ([...line.matchAll(rule.re)].some(rule.test)) out.push(`${file}:${i + 1}: ${rule.message}`);
      });
    }
  }
  return out;
}

function denyFailures(ctx) {
  const tokens = (process.env.LINT_DENY_TOKENS ?? '').split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
  if (!tokens.length) return [];
  const out = [];
  for (const file of ctx.files) {
    const lines = ctx.text(file).toLowerCase().split('\n');
    const at = lines.findIndex((l) => tokens.some((t) => l.includes(t)));
    if (at >= 0) out.push(`${file}:${at + 1}: holds a token from LINT_DENY_TOKENS`);
  }
  return out;
}

// The form the house rules ask of prose written for an agent is not met everywhere, so each plugin's counts are held
// to the recorded ones: a count above its record fails. One below it fails nothing, and tools/prose.mjs prints both.
function proseFailures(ctx) {
  const out = [];
  const counts = pluginCounts(ctx.shipped, ctx.text);
  const kinds = [['long', `sentences over ${SENTENCE_WORDS} words`], ['semicolons', 'semicolons']];
  for (const { dir } of ctx.plugins) {
    kinds.forEach(([key, label], i) => {
      const have = counts[dir]?.[key] ?? 0;
      const recorded = RECORDED[dir]?.[i] ?? 0;
      if (have > recorded) out.push(`plugins/${dir}: ${have} ${label} in its agent prose, above the ${recorded} tools/prose.mjs records`);
    });
  }
  return out;
}

// ---- main

async function main() {
  const ctx = loadContext();
  const failures = [
    ...await syntaxFailures(ctx),
    ...importFailures(ctx),
    ...budgetFailures(ctx),
    ...catalogFailures(ctx),
    ...readmeFailures(ctx),
    ...documentFailures(ctx),
    ...skillFailures(ctx),
    ...hookFailures(ctx),
    ...fileFailures(ctx),
    ...chatFailures(ctx),
    ...carriedFailures(ctx),
    ...supportingFailures(ctx),
    ...ghApiFailures(ctx),
    ...agentFailures(ctx),
    ...mergerFailures(ctx),
    ...pluginVersionFailures(ctx),
    ...tagFailures(ctx),
    ...changelogFailures(ctx),
    ...proseFailures(ctx),
    ...ownerFailures(ctx),
    ...denyFailures(ctx),
  ];
  if (!failures.length) {
    console.log(`lint: ok (${ctx.files.length} files, ${ctx.plugins.length} plugins)`);
    return;
  }
  console.log([`lint: ${failures.length} failure(s)`, ...failures.map((f) => `- ${f}`)].join('\n'));
  process.exitCode = 1;
}

await main();
