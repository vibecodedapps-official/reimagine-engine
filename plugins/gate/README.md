# gate

Run code-review passes over a pull request, several, or a loop manifest, fix what each pass finds, and stop at a verdict when a pass finds nothing left to fix. The gate runs after the loop and before the audit: the loop ships a reviewed pull request, the gate converges the reviewer on it, the audit challenges the result. It keeps a record keyed by branch, so running it again on the same branch continues where it stopped.

## Install

```
/plugin marketplace add vibecodedapps-official/reimagine-engine
/plugin install gate@reimagine-engine
```

## Use

Say it in plain words:

- `reimagine gate PR 73`
- `gate PR <n>`, or `gate PR 73 and 74`, or a pull request URL
- `gate this branch`
- `gate the manifest <path>`
- `/gate` followed by the same words

With no target, the current branch is gated against its base. There are no flags; a word starting with `--` is read as prose. The skill prints how it read your request before it does anything.

Phrases the gate recognizes:

- `repo <path>`: gate the branch checked out at that path in place of the session's, since a `cd` in one call does not carry to the next. The path must be a git toplevel or a linked worktree, else the target is unresolved. The check may ask for permission once before the run starts, unless an allow rule covers `git -C`.
- A session started in a subfolder of the repository gates the whole repository: the run works from the repository's root, where its record and `.reimagine.json` are. Its git commands then take the `git -C` form, which asks for permission unless an allow rule covers it. Such a rule should name the path: a `*` after `-C` also covers `-c`, which runs a program.
- `no fixes`: make the first pass only. Nothing is edited, committed or pushed; the report says what a fix run would do.
- `budget <n> minutes`: set the run budget.
- `base <branch>`: name the base branch of a branch target. A pull request keeps its own base, so a different one stops the run.
- `checks <command>[; <command>]`: the commands the fix round runs before and after its fixes, in place of a manifest bundle's `checks` and of the repository's `checks` in `.reimagine.json`. It runs to the next comma that another recognized phrase follows, such as `, no fixes`, else to the end of the request, since a command may hold a comma. Separate commands with `;`.

A pull request must be open, in the repository of the session and not from a fork. Several run one after another, each with its own record. A manifest runs one record per bundle that has a pull request or a branch.

## What a run does

- Each pass reviews the whole change from the merge-base at one level. The first pass runs at `xhigh`; later passes run at `xhigh`, `high` or `medium` and never lower or higher. A change over `split` changed lines is reviewed in groups of paths, in parallel, at most `parallel` at once.
- Each finding is sorted into fix, defer or reject, with a reason. Only the fix bucket leads to code changes; deferred and rejected findings go to the report, never to code.
- Implementers fix the findings in the fix bucket and, where the repository has tests, add a test of each fix. No run shows that such a test fails without its fix, and the report says so. The run's checks (from the request, the manifest bundle or `.reimagine.json`, in that order) run once before the fixes and again after them; a check that fails after the fixes is fixed at most three times, unless it already failed before them and shows no new failure, when it is only reported. A pass that changed anything ends with one commit and a push on the target's branch.
- The gate never edits a pull request. After it pushes fixes, the description still describes the head before them, and the report says what to bring up to date.
- The record decides the next level, or the stop, by fixed rules. A run stops when a pass finds nothing to fix, or finds at most 3 things to fix that all sit in files the last fix round changed, fixes them and sees the checks pass. A change that returns after being fixed is a regression and goes back to the fix bucket; a rejection that returns counts as nothing.
- At the end it writes the report, where the run has a record, and prints it as its last message, or gives its path when the gate is one step of a larger request. The gate posts nothing to a pull request, a ticket or an issue.

The gate never types a review level of `low`, `max` or `ultra`, and a run leaves the level you last chose in your own sessions as it was.

## What invoking approves

Invoking the gate by name approves, for that run only: fix commits on each target's branch and pushing that branch. Nothing else: no new branch, no pull request, no comment, no edit of a pull request body, no ticket comment and no issue. Your instruction files win: an ask-first rule there still prompts.

These always ask: a force push, `--no-verify`, a merge, a rebase, an amend, a reset, anything that deploys, such as a push that triggers a deploy, a change to repository settings and a new issue. A target's branch that is behind its remote is fast-forwarded with `git merge --ff-only`, which is not a merge of that list. A pull request's head branch, or a manifest bundle's branch, is checked out in your checkout, and the run does not switch back. A permission you deny is final; the gate does not retry it or work around it, and a denied commit or push ends the run `blocked`.

The commit of a refused push stays local, and the next run on the branch pushes it first, also to a branch the remote does not have yet, asking again where a push must ask, then reviews the branch afresh; when the remote has moved on, the run ends `blocked`, naming the branch; a "no fixes" run ends `blocked` on the commit instead. A dirty working tree ends the run `blocked` before it starts; the gate never stashes, resets or cleans.

## Configuration

An optional `.reimagine.json` at the repository root, with a `gate` key beside the loop's. Every value is optional; the values shown are the defaults.

```json
{
  "gate": {
    "split": 1500,
    "parallel": 3,
    "max-passes": 4,
    "budget": 120,
    "ask-push": true,
    "timeouts": { "subagent": 20, "review": 30, "check": 15 },
    "models": { "implementer": "sonnet", "reader": "sonnet", "reviewer": "opus", "fallback-reviewer": "opus" }
  }
}
```

`split` is the number of changed lines above which a pass reviews in groups of paths, in parallel: folders at the first depth that gives more than one group, a folder still over `split` grouped again one level deeper, and groups under one fifth of `split` merged. A group's paths stay within 8,000 characters, which a command line holds, so many small files can give many groups.

`parallel` is the number of reviews of one pass that run at once; each is a model session of its own, so lower it on a machine short of memory. `max-passes` is the most passes one run makes, and `budget` is the run budget in minutes; the four are whole numbers of 1 or more.

`timeouts` is the minutes of each implementer call (`subagent`), each review (`review`) and each check (`check`), positive numbers as the loop's `timeouts` takes them; a key absent from `gate.timeouts` takes the root `.reimagine.json` `timeouts` value of the same name, then the default.

Set `check` to hold your slowest check with room: a check stopped at its budget ends the run `blocked` with that pass's fixes uncommitted, and the report gives the commands that keep or drop them before the next run. That run needs a clean tree and a branch that is not ahead of its remote, so a changed `.reimagine.json` is committed and pushed first, and the run after it reviews from the start. A review may run the checks itself, so `review` holds a reading and one run of each check.

`models` names the model of the reviewer, of the implementer, of the reader and of the stand-in reviewer, each one of `sonnet`, `opus`, `haiku` or `fable`. Each child review runs at `models.reviewer`, `opus` unless the key says otherwise, in place of the model your settings choose, and the reading block names it before the first review starts.

Unknown keys and bad values are reported and ignored. A file that does not parse stops the run. The gate reads the file once, as your work tree holds it when the run starts: a branch it checks out later changes none of its values, so start the run on the branch whose values you want. Of its values, the request can name only the checks, the run budget and the base of a branch target.

Forges. On GitHub the gate takes a pull request or a branch, and judges before each push whether it triggers a deploy, from the workflow files under `.github/workflows`. On any other host, such as Azure DevOps or a local remote, it takes a branch only and has no file to read a deploy from, so it asks once before each target's first push. With nobody to answer, as in a `claude -p` run, the run stops at that question with its fix committed and not pushed, and the record names the commit. `"ask-push": false` drops the question, which a run that must finish alone on such a host needs.

An untracked `.reimagine.json` is added to the repository's git exclude file, which all its worktrees share, so it does not make the tree dirty; a tracked one is read as it is. To commit the file after that, use `git add -f .reimagine.json`. Where the run's checkout or fast-forward would overwrite an ignored or excluded file, as on a branch that commits one, the run ends `blocked`, naming it.

## How a run ends

- `pass`: a pass found nothing left to fix, or only a few corrections to the last fixes, which were made and passed the checks; nothing was deferred.
- `pass-with-deferred`: the same, with deferred findings listed in the report.
- `unconverged`: the pass cap or the budget was reached, a review failed, or a `no fixes` run found something to fix. Every open finding is listed.
- `blocked`: a failed preflight, a denied permission, a remote branch that moved, a failed implementer call, a push that failed, a "no fixes" run that meets a kept commit, a check past its budget, a fix round that changed a file, in a run with checks, whose every check was refused or could not start when last run, or a check still failing after three fixes. Nothing more is pushed for that target, and the next target still runs; pushed commits stay.
- `stopped`: no target resolved, or a question the run could not settle, before any commit.

## The record

Each run keeps its files in `.reimagine/gate/<branch-slug>/` in your checkout: `passes.json` (the completion record), `findings.json` (the findings across passes), `report.md` (rewritten at every terminal state), each review's saved output, and snapshots taken before the implementers edit. The directory is excluded through the git exclude file, never `.gitignore`, and is never committed. Run the gate again on that branch and it reads the record and continues; on a new commit it starts a new sequence of passes and keeps the findings it already rejected.

## The manifest

When the run came from a manifest, that file gains a top-level `gate` key with the verdict, the number of passes and the record path of each bundle; every other key is kept. Otherwise the run writes a minimal manifest, `audit-manifest.json`, in the record. After `pass` or `pass-with-deferred`, the report suggests `/audit:run`, which needs the audit plugin, on the manifest the run updated or wrote. A manifest the gate wrote names no ticket, and the report's line says how to give the audit the tickets.

## License

Apache-2.0. See `LICENSE`.
