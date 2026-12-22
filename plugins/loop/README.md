# loop

Plan, build, review and publish a bundle of tickets as one reviewed pull request per repository. The loop reads your tickets, writes a plan and has it reviewed (a small run skips that review: one slice of at most three files and no risk, on a first run), has subagents build each slice, reviews the work, runs the checks, and opens the pull request. It keeps a record keyed by branch, so running it again on the same tickets or the same branch continues where it stopped instead of starting over.

## Install

```
/plugin marketplace add vibecodedapps-official/reimagine-engine
/plugin install loop@reimagine-engine
```

## Use

Say it in plain words:

- `reimagine loop #12 and #15`
- `run the loop on AB#4567, plan only`
- `/loop:run` followed by the same words

The bare `/loop` is Claude Code's own interval skill, so it does not start this one. That is expected. There are no flags; a word starting with `--` is read as prose.

Phrases the loop recognizes:

- `plan only`: write and review the plan, change nothing in your checkout, stop.
- `do not publish`: build and check, then print the commands that push and open the pull request.
- `not a draft`: open the pull request ready for review. Without it the pull request opens as a draft, and the report gives `gh pr ready <n>`, the command that marks it ready; the loop never runs it.
- `confirm the plan`: pause after the plan review, or once the plan of a small run is written, and wait for a clear yes. A change you describe gets another review round and the question again while a round is left, three in all. After that the run ends `stopped` with your change as the question. Any other reply ends the run `plan-only`.

  The question also asks, each as a numbered question of its own, about every point your request states as settled that a ticket's own text leaves open, and about the budget where the work left does not fit it. A yes to the plan answers none of them. A blank budget field keeps the budget in force. A field you leave blank is asked again once, and a point still blank ends the run `plan-only`. A question about a point may show the run's pick, marked `Recommendation:`, and `<k>: as recommended` takes it. An answer that is itself a question counts as blank.
- `continue <branch>`: resume that branch and its record. Without a ticket, a file or a description, the run takes up the record's own.
- `on branch <name>`: use that branch name.
- `base <branch>`: review against and open the pull request against that branch instead of the repository's default branch.
- `primary <path>`: work in that checkout instead of the one the session opened. It must be the root of a git checkout or a linked worktree.
- `also edit <path>` and `also edit <path> on <branch>`: add a checkout the run may change, with its own pull request.
- `budget <n> minutes`: set the run budget. Time spent waiting for your answer to the loop's own questions does not count; time a permission prompt waits does. A run never raises its own budget: where the reviewed plan does not fit what is left, a run with `confirm the plan` asks, and any other run ends `stopped` with the request to run again, which reuses the plan.
- `check timeout <n> minutes`: set how long each check may run, in place of 15 minutes or `timeouts.check`. The first run of the checks and a dependency install have the same limit. A run that ends `blocked` on it gives the request to run again with twice as long. Write `check timeout`, since `budget <n> minutes` anywhere in the request sets the run budget.
- Effort words: `quick` or `low`, `medium`, `thorough` or `high`, `very thorough` or `xhigh`, `max`. They set the effort of every subagent the run starts. With no word, each subagent starts at `medium`, and the plan reviewer of a large run and any consult at `high`. A word counts when it stands as its own phrase, for example after a comma (`reimagine loop #12, thorough`). Work that touches auth, permissions, schemas, row-level security, data access or a public API is always reviewed at `high` or above. The final review runs Claude Code's `code-review` at the word's level, `high` without a word, and never above `xhigh`, so `max` reviews at `xhigh`.

Ticket forms:

- `#123`, or a GitHub issue or pull request URL.
- `AB#12345`, or a bare number when the repository's remote is Azure DevOps.
- A Salesforce case number or record id, when a Salesforce MCP tool is available.
- A path to a file.
- Pasted text, which is taken as a description of the work.

A reference to an open pull request in the repository, not from a fork, continues that pull request's branch. Its tickets come from the loop's record of that branch, else from the issues the pull request closes; with neither, the run ends `blocked` and asks for a ticket, a file or a description.

The run can consult a second model, `fable`, on one decision: a risky plan before it is built, a fault that earlier fixes left, or a review objection you would otherwise see unresolved. It takes at most two a run, or three where an objection would otherwise stop it. The answer is a view: it approves nothing, and your questions still come to you. To run with none, say so in the request or your instruction files.

## What invoking approves

Invoking the loop by name approves, for that run only: creating a branch, committing, pushing that branch, opening one pull request per repository, editing the body of a pull request the loop opened, one comment per run on it, and comments on the source tickets. A comment on a pull request the loop did not open is asked first. For the open items it cannot settle, it also opens a ticket or comments on an existing one and attaches a ticket record to each ticket it comments on or opens. Your instruction files win: an ask-first rule there still prompts, and one question covers all the tickets of a run's open items.

These always ask: a force push, `--no-verify`, a merge, anything that deploys, a change to repository settings, and any other new issue. A permission you deny is final; the loop does not retry it or work around it. One refused call does not end the run: a shell command that would only have written text into a file of the run's own record that the file tools write, such as `run.md` or a scratch file. The run makes that write with the file tools, after asking you where your instruction files have a refused call asked about, and names the refused call in its log. A refused consult ends nothing either.

## Open items

What the run leaves open is sorted before anything is published: settled by the run, put to you in the report as a decision, or filed to a ticket on the tracker of the source tickets with a record attached for the next session. The pull request carries one line per ticket of the filed items and the ticket says what changed for its readers. On a run that ends `prepared` nothing is filed: the report holds each ticket as a draft.

An item from a file, a text or a Salesforce case is filed on the primary repository's GitHub issues where its remote is on GitHub; with no tracker it stays a draft. On Azure DevOps the record is attached only through the attachment tools of an Azure DevOps MCP server; without them it stays local, and the report says so.

## The record

Each run keeps its files in `.reimagine/loop/<branch-slug>/` in your checkout, or in its main checkout when `primary <path>` names a linked worktree: the inputs as fetched, the plan, a log, a completion record, and the report. The directory is excluded through `.git/info/exclude`, never `.gitignore`, and is never committed. Run the loop again on that branch and it reads the record and continues. A run that is stopped during the build leaves its edits in your tree, and the next run stops at the start on them: its report gives the commands that commit the slices the stopped run had finished, and the run after that builds only the rest.

When a file marked skip-worktree or assume-unchanged differs from its committed copy in a clean main checkout, the run works in a detached worktree beside the checkout, `<checkout-name>-reimagine-<branch-slug>`, a plan-only run too, and keeps it. A later run on that branch reuses it while it is detached and clean; any other folder at that path ends the run `blocked`. The report names it with the command that removes it. Outside such a worktree, a plan that would edit a file marked that way ends the run `blocked`, since git does not show the edit. In a linked worktree, a marked file that differs ends the run `blocked` at the start.

## The handoff and the manifest

When a run makes a commit of its own, it also writes `handoff.md` and `audit-manifest.json` in the record. The manifest is what `/audit:run` reads. Its `tickets` name a GitHub issue by its id and an Azure DevOps or Salesforce ticket as an export the loop writes beside it, and leave out a file or text input. A bundle's `checks` holds the commands of the run's local checks in that repository, which the gate takes as its own checks when it is given the manifest. Its `reviews` key holds the level of the final review and its findings by bucket.

```
{"bundles":[{"repo":"<absolute path>","pr":"github:<owner>/<repo>#<n>","tickets":["<ticket id>"],"checks":["<command>"]},{"repo":"<absolute path>","branch":"<branch>","base":"<remote>/<base branch>","tickets":["<ticket id>"],"checks":["<command>"]}],"claims":["<absolute path of handoff.md>"],"reviews":{"level":"<level>","fixed":[{"file":"<repository-relative path>","summary":"<one line>"}],"deferred":[{"file":"<repository-relative path>","summary":"<one line>"}],"rejected":[{"file":"<repository-relative path>","summary":"<one line>"}]}}
```

When the run wrote the handoff and the change has 500 or more changed lines, the report suggests `/gate the manifest` on the run's `audit-manifest.json` first, and `/audit:run` after it; the command needs the gate plugin.

When a skill or an instruction file of yours starts the loop as one step and has steps of its own after it, the report names that caller, and the session goes on to those steps after the report.

## Configuration

An optional `.reimagine.json` at the repository root. Every key is optional; the values shown are the defaults, except `checks`, `base` and `branch-prefix`, which are examples. An untracked one is added to `.git/info/exclude`, so it does not make the tree dirty; to commit it after that, use `git add -f .reimagine.json`. When a branch the run switches to tracks an ignored file, one the exclude file hides such as `.reimagine.json` included, the run ends `blocked` and names it, instead of letting git overwrite your copy. A run in a linked worktree that has no `.reimagine.json` of its own reads the main checkout's.

```json
{
  "commit": false,
  "checks": ["npm test", "npm run lint"],
  "timeouts": { "subagent": 20, "review": 30, "check": 15, "ci": 45, "run": 240 },
  "models": { "implementer": "sonnet", "reviewer": "opus", "fallback-reviewer": "sonnet", "reader": "haiku" },
  "base": "main",
  "draft": true,
  "branch-prefix": "feature/",
  "instructions": []
}
```

- `commit`: with `true`, the run commits a snapshot of the plan and report to the branch.
- `checks`: the commands to run as checks. Without it the loop finds the repository's test, lint, typecheck and build commands; `dotnet build` and `dotnet test` are found only where the root holds one solution or one project, so a repository that keeps its solution in a subfolder names its commands here. When it finds no local check, the loop says so before it starts work and goes on with none. With a `checks` key those commands are the ones run, and the loop still reads the manifests and the CI jobs and names each CI job no configured check covers as deferred to CI, in its log and the report.
- `timeouts`: minutes for each implementer call (`subagent`), each review pass (`review`), each check (`check`) and the CI wait (`ci`), and the whole run (`run`).
- `models`: the model for each role. Values are `sonnet`, `opus`, `haiku` or `fable`. This never changes the risk floor or the final review.
- `base`: the branch the review and the pull request are based on; without it, the repository's default branch. `base <branch>` in the request wins over the key.
- `draft`: with `false`, the pull request opens ready for review instead of as a draft, as `not a draft` in the request does.
- `branch-prefix`: the start of the name the loop gives a new branch, in place of `fix/`, `feat/` or `work/`: `feature/` gives `feature/<ids>-<slug>`. The value is used as written, so end it with `/`; one that makes no valid branch name ends the run `blocked` at preflight when the loop would name the branch. A run that had only pasted text or a description finds its earlier record by that name, so changing the key starts such work over on a new branch. A file you do not commit can hold your own segment, as in `feature/<you>/`. `on branch <name>` in the request still names the whole branch.
- `instructions`: sentences on how the work in this repository is to be done, such as what every change holds or how a gap is recorded. Every run follows them as it follows your instruction files. An entry adds no approval and has the loop skip nothing; one that holds back something the loop would do unasked, such as a ticket comment or a check, makes the loop ask first. A value that is no list of strings ends the run `blocked`. In a run over several repositories each one's entries are read with its instruction files. Text in a request is read as work to build, so what every run should follow goes here or in an instruction file.

The `gate` key belongs to the gate plugin and is skipped without a report. Any other unknown key, and every bad value, is reported and ignored, except a bad `branch-prefix` as said above and a bad `instructions`, which ends the run `blocked` at preflight. A file that does not parse ends the run `blocked` at preflight.

The loop reads this file and never changes it for its own use. A run's checks run on edits it has not yet committed, so a `checks` command that reads commits and not your working tree, such as a diff over a range that ends at `HEAD`, cannot fail on them: the loop says so before it starts work and in its report, and leaves the command as you wrote it.

## How a run ends

- `done`: the pull request is open, CI is green or not applicable, and the report is written.
- `plan-only`: the plan was reviewed and nothing in your checkout changed, or the plan confirmation got neither a clear yes nor a change.
- `prepared`: everything through the checks is done and nothing was pushed; the report has the exact commands.
- `blocked`: a blocking defect, a denied permission, a refused call the work did not need included (one denied while publishing, before anything is pushed, ends `prepared`, and a refused consult or shell write to the record ends nothing), a budget exceeded or a preflight failure. Nothing more is published; pushed work stays.
- `stopped`: a question the run could not settle, before it created a new branch or built on a continued one, a reviewed plan that does not fit the budget included.

A request the loop has taken is built by the run or not at all: where a step cannot go on, as where a branch to continue is checked out in a worktree you want left alone, the run ends with that as its question, and the session does not build the work another way.

## Prerequisites

- `git`, and on Windows, Git for Windows.
- `gh`, signed in, for GitHub repositories.
- `az`, or an Azure DevOps MCP tool, to read Azure DevOps work items. Behind a proxy that intercepts TLS, `az` needs the proxy's certificate in the file `REQUESTS_CA_BUNDLE` names. A work item the loop cannot read can be pasted into the request as text.
- Node is not needed by the loop itself.

On a host other than GitHub the loop runs every step through the checks and ends `prepared`, with the push commands in the report.

## Uninstall

Run `/plugin uninstall loop@reimagine-engine`. The `.reimagine/` directories in your repositories stay, and so does each worktree a run made beside a checkout; delete them if you want them gone, a worktree with `git worktree remove <path>`.

## License

Apache-2.0. See `LICENSE`.
