# audit

Audit a set of pull requests or branches against their tickets, and stop at a report. The audit is read-only and adversarial: it runs nine stages, from orient to act, and every finding must cite evidence. A finding counts only after a fresh adversary other than its author challenged it and a second opinion saw it. The audit changes nothing until you ask it to act on items you approve.

## Install

```
/plugin marketplace add vibecodedapps-official/reimagine-engine
/plugin install audit@reimagine-engine
```

## Requirements

- On Windows, Git for Windows. The script that runs a bundle's tests also calls Windows PowerShell, which Windows includes.
- `gh`, signed in, for a GitHub pull request or ticket. The other inputs need no forge tool.
- `jq` for four parts: reading a GitHub pull request, the live checks, the validation of `work-items.jsonl`, and the check for collisions with open pull requests. On Windows, `winget install jqlang.jq`; on macOS, `brew install jq`, or the `/usr/bin/jq` that macOS 15 and later ship.

Without `jq`, a GitHub pull request cannot be read, so give a `file:` export of it in the manifest instead (see `pr` below). The live checks, the validation of `work-items.jsonl` and the collision check are skipped, and everything else runs. Stage 1 says what it will skip.

## Use

Say it in plain words:

- `reimagine audit PR 123 and 124 in app, tickets AB#4567 and AB#4580`
- `reimagine audit ./audit-manifest.json`
- `/audit:run` followed by the same words

Inputs in the request:

- `PR <n>`, `#<n>`, or a pull request URL. A pull request merged by a merge commit is read against its base as it was just before the merge.
- `in <path>`: the repository. The default is the session's repository.
- `branch <b> against <base>`: audit a branch instead of a pull request.
- `tickets <id>, <id>`: the tickets the work answers to.
- `file:<path>`: an exported ticket (see below). An exported pull request goes in the manifest.
- A path ending in `.json`: the manifest. The loop's handoff writes this file.

Phrases the audit recognizes:

- `effort low`, `effort medium`, `effort high`, or the tier word alone as its own phrase: sets the tier.
- `budget <n> minutes`: a soft time budget for this invocation.
- `<role> on <model>`: run a role on another model, for example `auditor on sonnet`. Roles are digester, mapper, auditor, adversary, merger and second opinion. Models are opus, sonnet, haiku and fable.

Everything else goes in the manifest.

Before it does anything else, the audit prints what it read: bundles, references, sources of truth, claims files, effort, budget, model overrides, and how each ticket was found. Then it asks you to pause background fetch, for example VS Code `git.autofetch`, since a fetch during the run can stop it.

Under the default permission mode it asks before each script it runs, before each git read except the few pre-approved forms in the session's folder, and before each `mkdir`, `mv -f`, `stat`, `od`, `sha256sum`, `jq`, `awk` and `wc -c` call; the skill pre-approves neither, since a pattern wide enough to cover those reads would also cover a git option that writes a file or runs a program. What it does pre-approve holds until your first reply.

So a run with no one to answer needs a permission mode that lets its commands run, and no question to stop at. One is asked whatever the mode: a GitHub pull request bundle, a `base` that is a remote-tracking ref, or a ref missing locally asks before its fetch. Allow rules of your own may not be enough: a rule matches a command issued alone, and a session often joins several in one call. The commands are its scripts run by `sh`, `git -C <repo>` reads, `mkdir`, `mv`, `stat`, `od`, `sha256sum` or `shasum`, `jq`, `awk` and `wc`.

Commands:

- `/audit:run <manifest or inputs>`: start a run. It takes no flags.
- `/audit:resume <run-id> [--from <stage>] [--live <file>]`: continue a run, or rerun from a stage. `--live` cannot go with a `--from` of 1 to 5.
- `/audit:act <run-id> <item-id...> [--per-item]`: commit the approved items.
- `/audit:handoff [--out <path>] [--verdicts <claims-verdicts.md> [--memory <dir>]]`: write a typed handoff from a build session.

## The manifest

A JSON file. Relative paths in it are relative to the manifest's directory. Every key below but `_test` is shown; only `bundles` is needed.

```json
{
  "bundles": [
    { "repo": "./app", "pr": "#123", "tickets": ["#40", "file:./exports/AB-4567.md"],
      "ticket_token": "AB#{n}", "run_once": ["migrations/**"],
      "test_command": "npm test --", "test_run": ["test/**/*.test.js"],
      "test_paths": ["test/**"], "test_setup": "npm ci", "test_timeout": 300 },
    { "repo": "./api", "branch": "feature", "base": "main", "head": "working-tree",
      "tickets": ["file:./exports/AB-4580.md"] }
  ],
  "references": [ { "name": "shared-lib", "path": "./shared-lib", "ref": "main" } ],
  "sources_of_truth": [ { "rank": 1, "name": "guidelines", "path": "./guidelines", "ref": "main" } ],
  "claims": ["./session-summary.md"],
  "scratch": "./app/.scratch",
  "forge_exports": { "command": "export-tickets --project AB", "exported_at": "2026-10-01T09:00:00Z" },
  "groups": [ { "name": "accounts", "repo": "./app", "files": ["src/users.js", "migrations/**"] } ],
  "questions": "./questions.md",
  "models": { "adversary": "fable", "second-opinion": "sonnet" },
  "budget": 90,
  "max_agents": 8
}
```

- `bundles`: the work to audit, one entry per pull request or branch; one repository may have several.
  - `repo`: the local checkout.
  - `pr`, or `branch` with `base`: what to audit. An exported pull request is `"pr": "file:<path>"`, with `branch` and `base` beside it.
  - `tickets`: the ticket ids or `file:` exports.
  - `ticket_token`: how commit messages name an exported ticket; `{n}` stands for its id, or for the number of an `ado:` or `sf:` id.
  - `run_once`: glob patterns for run-once files, such as database migrations.
  - `head`: only `working-tree`, which audits the uncommitted state of the checkout.
  - `test_command`: runs the changed tests with the change reverted. Setting it is your consent to run the repository's own commands.
  - `test_run`, `test_paths`, `test_setup`, `test_timeout`: the test files to run, the paths that hold test code, a setup command, and seconds per command (default 300).
- `references`: other repositories to read, each pinned to a ref.
- `sources_of_truth`: ranked sources that decide what is right. This replaces the default order.
- `claims`: files that state what the work claims to do, such as a session summary or a handoff.
- `scratch`: where the run directory goes (see below).
- `forge_exports`: the command and time that produced the export files. It is recorded and never run.
- `groups`: review groups by file pattern. This replaces the groups the audit derives from tickets.
- `questions`: `default`, or a file of `id: question` lines. A line `extends: default` keeps the four default questions.
- `models`: the model for a role: `digester`, `mapper`, `auditor`, `adversary`, `second-opinion` or `merger`.
- `budget`: a soft budget in minutes.
- `max_agents`: how many agents run at once. The default is 8.
- `_test`: fault injection for the plugin's own tests. Leave it out.

An error names the key that is wrong.

### Exported tickets and pull requests

A ticket or pull request on a host without a tool goes in as a `file:` export, in markdown with frontmatter or in JSON. A ticket requires `id`, `url`, `title`, `state` and `description`. A pull request requires `id`, `url`, `title` and `body`. Every export also requires `source`, `exported_by` and `exported_at`. A missing key stops the run at the start of stage 1. An Azure DevOps or Salesforce MCP tool, when present, can read a ticket instead. A ticket export in markdown, its description the text below the frontmatter:

```markdown
---
id: APP-1
url: https://tickets.example.invalid/browse/APP-1
title: Deactivate users without deleting them
state: In Progress
source: file export
exported_by: export-tickets
exported_at: 2026-10-01T09:00:00Z
---
Deactivation keeps the user's row and sets its status to inactive.
```

## Effort tiers

The size of the work sets the default tier:

- `low`: one bundle, one ticket, and under 500 changed lines.
- `medium`: up to three bundles, five tickets, and under 5,000 changed lines.
- `high`: anything larger.

A phrase such as `effort high` overrides the default. The tier sets the scopes of the first pass, how much the second pass attacks, and whether the late adversary runs.

## Roles and models

| Role | Stage | Default model |
|---|---|---|
| digester | 2 | haiku |
| mapper | 3 | sonnet |
| auditor | 4 | opus |
| adversary | 5 and 7 | opus, fresh context |
| second opinion | 6 | opus, a fresh adversary; then sonnet, or opus when it already ran on sonnet |
| merger | 7 | sonnet |

The session model runs the stages. The `models` key, or a prose override, sets any role to opus, sonnet, haiku or fable. Every agent runs in the background with its own scratch folder. A failed agent is relaunched by a fixed ladder, and any model swap is named in the report, as is a model the host says it switched an agent to.

## Where the run lives

Each run gets `<scratch>/audit/<run-id>/`, with an id like `2026-10-15-0930-app-123`. Scratch is the first of:

1. the manifest's `scratch` key, which must lie inside the primary repository and be ignored, or inside the main checkout of a linked worktree;
2. `scratch/`, `tmp/` or `.scratch/`, when present and ignored;
3. `.reimagine/`, when it is already ignored;
4. the plugin data directory, under `runs/`.

The registry `runs.json` in the plugin data directory lists every run with its path, primary repository, creation time and state. Apart from the approved fetch and the working-tree objects named under the read-only boundary below, the audit never writes `.git/info/exclude` or any other file of the git directory.

## The read-only boundary

During `/audit:run` and `/audit:resume`, the audit changes nothing in an audited repository: not tracked files, untracked files that are not ignored, the index, branches, tags, stashes, config or remotes. Every bundle, reference and source of truth counts as audited. It writes its run directory and its data directory. The report discloses the other writes: a fetch you approve updates remote-tracking refs, a `head: working-tree` bundle adds unreferenced objects to the object store, and a `test_command` you set may write outside the audited repositories.

- Agents have no Edit or NotebookEdit tool, and run only read-only commands.
- A snapshot taken in stage 1, after the fetch and before any other work on the repositories, is checked after every stage. Any change to tracked or untracked files, the index, refs, stashes or config stops it as `blocked`. A moved remote ref or another worktree's branch asks first.
- Live data, such as a database query or a production log, enters only from a file you supply with `--live`. The audit never fetches it.

## How a run ends

- `reported`: every applicable stage completed and the report is written.
- `partial`: a report is written, but a stage failed or the budget ran out. The verdict is `audit incomplete`. Continue with `/audit:resume <run-id>`.
- `blocked`: no report could be written, or the read-only check failed. Finished stage files stay.

The report gives a verdict of `not ready`, `merge after fixes` or `ready to merge`, the findings by ticket, and the exact `/audit:act` line for the recommended items. Proposed ticket changes go in `work-items.jsonl`, which is never applied.

## Live checks

When a finding needs live data, the report holds a `live <id>` block with the exact query and where to run it. Run it yourself, put the results in a file, and pass it with `/audit:resume <run-id> --live <file>`. The file must match the report's revision and the exact query; a finding result reruns stages 6 to 8.

## Act

`/audit:act <run-id> <item-id...>` commits the items you approve, by id. It first checks that the report is unchanged, that HEAD is the bundle branch, and that the tracked tree is clean, which it checks again before each commit; it never stashes, resets, cleans or checks out. It shows commits made since the audit and asks before it goes on. An item whose fix is a rebase or merge of the branch runs first, after its own question; a rebase rewrites the branch's history.

Act runs the checks before the first change, and for an item found by reading first runs, or writes and runs, a test that shows the defect. It makes one commit per ticket and repository (or per item with `--per-item`), shows each staged diff and asks before each commit. It never skips hooks. Act never pushes, and never edits a ticket unless you say so for that item. Act ends with what was and was not committed, whether a force push is owed, and the log path.

A post you ask for, and every drafted ticket or pull request text, is written for its reader: on a ticket, what changed, what happens next and who decides; on a pull request, what its reviewer needs about the code. It holds no audit id, stage, verdict or other term the audit coined, and no model, agent or tool; the evidence and the ids stay in the run directory.

## Handoff

`/audit:handoff` writes a typed handoff from a build session, for the audit to read as a claims file. `--out <path>` sets the file, which must be outside every repository or ignored, and is never overwritten. `--verdicts <claims-verdicts.md>` applies the verdicts of a finished audit, but only lines whose file hash and claim text still match; the rest become work to reconcile. `--memory <dir>` lists the memory files that mention a claim the audit found false, and edits nothing.

## Uninstall

Run `/plugin uninstall audit@reimagine-engine`. Uninstalling from the last scope that holds the plugin deletes the plugin data directory, and with it the run registry and any runs kept there; `claude plugin uninstall --keep-data audit@reimagine-engine`, from a shell, keeps them. Run directories in your repositories stay; delete them if you want them gone.

## License

Apache-2.0. See `LICENSE`.
