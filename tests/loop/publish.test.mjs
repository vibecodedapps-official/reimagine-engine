// Step 7 and the commands a run publishes with: the body files, the deploy judgment, the work item forms and the CI poll.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const DIR = new URL('../../plugins/loop/skills/run/', import.meta.url);
const read = (path) => readFileSync(new URL(path, DIR), 'utf8').replace(/\r/g, '');
const FILES = [
  ...readdirSync(DIR).filter((name) => name.endsWith('.md')),
  ...readdirSync(new URL('steps/', DIR)).filter((name) => name.endsWith('.md')).map((name) => `steps/${name}`),
];
const PUBLISH = read('steps/7-publish.md');
const PR_BODY = read('pr-body.md');
const SKILL = read('SKILL.md');

// The text from a "## <heading>" line up to the next "## " heading.
const section = (text, heading) => {
  const start = text.indexOf(`\n## ${heading}\n`);
  assert.notEqual(start, -1, `no ## ${heading}`);
  const end = text.indexOf('\n## ', start + 1);
  return end === -1 ? text.slice(start) : text.slice(start, end);
};

test('R92: every step file after Step 0 applies the reuse rule of the record', () => {
  for (const file of ['steps/1-plan.md', 'steps/4-build.md', 'steps/7-publish.md']) {
    assert.match(read(file), /`record\.md`, Reuse and resume/, `${file} does not apply record.md, Reuse and resume`);
  }
});

test('R116, R118: every gh command that posts a body passes it with --body-file and an absolute path, and the pull request is opened against <base> as a draft', () => {
  let shown = 0;
  for (const file of FILES) {
    for (const [, command] of read(file).matchAll(/`(?:cd [^`]+? && )?(gh (?:pr (?:create|edit|comment)|issue (?:create|comment)) [^`]+)`/g)) {
      shown++;
      assert.ok(command.includes('--body-file <absolute path'), `${file} shows ${command} without --body-file <absolute path>`);
    }
  }
  assert.ok(shown >= 10, `only ${shown} gh commands found`);
  // Step 7.2 opens the pull request, and the skill and the report give the command to a user who opens it by hand.
  for (const file of ['steps/7-publish.md', 'SKILL.md', 'report.md']) {
    const creates = [...read(file).matchAll(/`(gh pr create --title [^`]+)`/g)].map((m) => m[1]);
    assert.ok(creates.length > 0, `${file} shows no gh pr create`);
    for (const create of creates) assert.ok(create.endsWith('--base <base> --draft'), `${file} shows ${create} without --base <base> --draft`);
    assert.ok(read(file).includes('`--head <branch>`'), `${file} names no --head <branch> for a continued branch`);
  }
});

test('R101: the remote head that Step 3.6 reads again names the remote and the branch ref, as Step 7.2 reads it', () => {
  const text = section(read('steps/4-build.md'), 'Step 3.6 Plan confirmation');
  const reads = [...text.matchAll(/`([^`]*ls-remote[^`]*)`/g)].map((m) => m[1]);
  assert.ok(reads.length > 0, 'Step 3.6 reads no remote head');
  for (const command of reads) assert.equal(command, 'git ls-remote --heads <remote> refs/heads/<branch>');
});

test('R56: the workflow files Step 7.2 lists for the deploy judgment come from ls-tree with --full-tree, one folder deep, a listing the skill pre-approves', () => {
  const text = section(PUBLISH, '7.2 Push and pull request');
  const lists = [...text.matchAll(/`(git -C <checkout> ls-tree [^`]+)`/g)].map((m) => m[1]);
  assert.equal(lists.length, 2, 'Step 7.2 lists the workflow files of the base branch and of HEAD');
  for (const command of lists) {
    assert.ok(command.includes('--full-tree --name-only '), `${command} lacks --full-tree --name-only`);
    assert.ok(command.endsWith(' .github/workflows/'), `${command} does not end at .github/workflows/`);
    assert.ok(!/ -r\b/.test(command), `${command} lists recursively`);
  }
  const allowed = SKILL.match(/^---\n([\s\S]*?)\n---\n/)[1];
  assert.ok(allowed.includes('  - Bash(git ls-tree *)'), 'allowed-tools lacks git ls-tree');
});

// The closing rules of pr-body.md, which sit after the body template's fence.
const closingRules = () => {
  const start = PR_BODY.indexOf('Closing rules:');
  const end = PR_BODY.indexOf('\n## Continued pull request comment');
  assert.ok(start !== -1 && end > start, 'pr-body.md has no closing rules before the continued comment');
  return PR_BODY.slice(start, end);
};

test('R117: an Azure DevOps ticket is written as a Refs line, and as a work item link built from its type, project and organization', () => {
  const text = closingRules();
  for (const form of [
    '`Refs AB#<n>`',
    '`Refs [<type> <n>](https://dev.azure.com/<org>/<project>/_workitems/edit/<n>)`',
    '`System.TeamProject`',
    '`%20`',
  ]) assert.ok(text.includes(form), `the closing rules lack ${form}`);
  const name = section(SKILL, 'Reading the request');
  for (const form of ['`<type> <n>`', '`System.WorkItemType`', '`Work item`']) assert.ok(name.includes(form), `Reading the request lacks ${form} for a work item's name`);
});

test('R126: the CI poll waits with sleep 30 in a background Bash call, since the host blocks a foreground sleep', () => {
  const text = read('ci-watch.md');
  assert.ok(text.includes('`sleep 30`'));
  assert.ok(text.includes('`run_in_background: true`'));
});
