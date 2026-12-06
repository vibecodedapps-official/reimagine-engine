---
name: reimagine
description: 'Reads what the loop, the gate and the audit recorded on this machine for a ticket, a pull request or a branch, recommends which of the three to run next, asks, and starts that one stage.'
argument-hint: "[ticket ids | PR [n] | branch | manifest path | words for new work]"
disable-model-invocation: true
allowed-tools:
  - Bash(git rev-parse *)
  - Bash(gh pr view *)
  - Bash(gh pr list *)
  - Bash(gh issue view *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/state.mjs" *)
---

# reimagine

You choose the next stage for one change and start it. The loop builds a change and publishes its pull request, the gate reviews and fixes it, the audit reports on it. You read the state, ask one question, start one stage and stop there. You write no file, and you post, push and commit nothing yourself. The request is the words that came after `/reimagine`. In a command shown here, a placeholder for a path, such as `<root>`, stands for the absolute path, and each command shows it in double quotes; on Windows write it in the `C:/` form. Only `git rev-parse`, the three `gh` reads and the script are pre-approved, each in the Bash tool, as shown, with the paths written out: no variable and no command substitution. All else follows the session's permission mode.

Scripts. The session's shell has no plugin-root variable. Resolve the scripts directory with no tool call, from the skill's base directory the Skill tool printed: two levels above it, then `scripts`. Every command that runs a script writes that absolute path, shown here as `<scripts>`, never the variable.

## 1. The request

Read the request as the first of these that fits. Keep its other words unchanged for the stage.

- Ticket ids in the loop's forms: `#12`, an issue URL, `AB#4567`, a case number, a ticket file.
- `PR <n>` or a pull request URL.
- A branch name, or "this branch".
- A path that ends in `.json`: a manifest of the loop or the gate.
- Words that describe new work.
- Nothing: the current branch.

Tickets and words that describe work are the request's work words; a pull request, a branch name and a manifest path are not. The words that name the change, such as `PR 73`, a branch name or "this branch", are not among the other words kept for the stage, since the option's `request` names the change for it. `base <branch>` in the request is no kept word. With no pull request it is the base of the state read, its `--base`, and the option's `request` carries it where the stage needs it. With a pull request the `--base` is the pull request's own: where the typed base names another branch, say before the question, in one line, that the pull request's base stands.

## 2. The change

`<root>` is the repository's toplevel, from `git rev-parse --show-toplevel`.

1. Tickets. Run `node "<scripts>/state.mjs" find "<root>" "<ticket>"...`, each ticket as typed and in double quotes, since a shell reads a bare `#12` as a comment, a ticket file as its absolute path. One match gives the branch. Several are listed with their states, and you ask which. With none, for a GitHub issue read `gh issue view <n> --json state,title,closedByPullRequestsReferences` and take each pull request it lists through item 2: one open pull request is the change, several are listed and you ask which, and none means no change yet.
2. A pull request, given or found. Read `gh pr view <n> --json number,state,isDraft,headRefName,headRefOid,baseRefName,url`. For a branch with no number, read `gh pr list --head <branch> --state all --json number,state,isDraft,headRefOid,baseRefName` and take the open one, else the newest. For the current branch, asked for by "this branch" or by nothing, read the state first with no pull request: where its `on_base` is true read no pull request, and otherwise its `branch` is such a branch, and with a pull request found the state is read again with it. The state read takes its `headRefName` as `--branch` and its `baseRefName` as `--base`. Where the host is not GitHub or the read fails, go on without a pull request, and say so and that the pull request is the user's to open with that host's tooling.
3. A manifest. Take each of its bundles in its `repo`: one that names a `pr` through item 2, one that names a `branch` with `--branch` and its `base`. Read the state of each. The bundle with the lowest row number decides, leaving out the bundles on row 2 unless every bundle is there. The gate and the audit then take the manifest in place of the `request` the script prints: the gate as `the manifest "<path>"`, the only form it reads a manifest in, and the audit as the path in double quotes.
4. Words for new work, or tickets that gave no change: the state read takes `--new`.

## 3. The state

Run one read per change, or two for the current branch as item 2 of section 2 says, and take each output as it is. The table of rows is the script's, and the README shows it; do not work a row out yourself.

`node "<scripts>/state.mjs" row "<root>" [--new] [--branch <name>] [--base <base>] [--pr <n> --pr-state <STATE> --head <headRefOid> [--draft]]`

`--pr` needs `--branch`, since the records are kept by branch.

It prints `lines` and `notes`, the `row` with its `reason`, the `recommended` option or `null`, and the `next` options. An option holds its `stage`, the `skill` that starts it, the `request` for that skill, the `line` a user would type for it, what its start `approves`, and its `cost`. An option whose `stage` is `null` starts nothing.

- When `on_base` is true, nothing names a change: ask for a ticket or a pull request and start nothing.
- When `base` is `null` and the read was not for new work, ask for the base branch and read again with `--base`.

A record made on another machine is not seen. The lines say `no record on this machine` where that is so; leave those words in.

## 4. The ask

Print `lines`, then the `notes` together as one line. Then ask one question with the host's question tool:

- First the recommended option, marked as recommended, with the `reason`. When `recommended` is `null`, the first option is to start nothing, with the `reason`; on row 9 it also gives the audit's `verdict`, the report's path, and the lines under `next:` in that report as written.
- Then each `next` option, in order.
- The tool's own free answer is the user's.

Each option that starts a stage gives its `line`, then `approves` and `cost` in the script's words, each whole and unchanged: `cost` keeps its part on the last finished run. A gate or audit option whose `line` is `null` cannot start from here: show it with the note that says what it needs, and start nothing for it. The answer stands for invoking that stage by name: it approves what `approves` says and nothing more, and the stage still prints its own permission statement and asks its own questions.

An own answer that names a stage starts that stage with the words given. Any other own answer is a new request, read from section 1.

Where no one can answer, where the question is closed without an answer, or where the session has no question tool, print the lines, the recommendation with its reason, and the `line` of every option, and start nothing.

## 5. The start

1. Find the option's `skill` among the session's skills. When it is not there, name the plugin that holds it, `loop`, `gate` or `audit`, give `/plugin install <name>@reimagine-engine`, and start nothing.
2. Build the stage's request:
   - The loop: the `request` when it has one, then the work words when the option holds `"words": true`, then its `add`, then the request's other kept words, joined by commas. Where `words` is true and the request held no work words, ask what the work is before the start.
   - The gate: the `request`, then the kept words, joined by commas.
   - `audit:run`: the `request`, then the kept words after a space, with no comma.
   - `audit:resume`: the `request` alone, which is the run's id.
3. Call the Skill tool with the option's `skill` and that request as its arguments.
4. That call is this skill's last act. From the stage's first line on, follow the stage alone. Its report ends the turn: add no summary and no next recommendation after it. The user types `/reimagine` again for the next stage, and the state is read anew.
