---
name: run
description: 'Plan, build, review and publish a bundle of tickets as one reviewed pull request per repository, resuming on the same branch when run again. Use when the user says "reimagine loop", or "run the loop" with ticket ids, issue or pull request references, a file, or a description of the work to ship.'
allowed-tools:
  - Bash(date)
  - Bash(date *)
  - Bash(sleep *)
  - Bash(git status *)
  - Bash(git ls-tree *)
  - Bash(git rev-parse *)
  - Bash(git merge-base *)
  - Bash(git branch --list *)
  - Bash(git check-ignore *)
  - Bash(git check-ref-format *)
  - Bash(git remote -v)
  - Bash(git ls-files *)
  - Bash(git cat-file *)
  - Bash(git hash-object *)
  - Bash(git worktree list *)
  - Bash(gh repo view *)
  - Bash(gh issue view *)
  - Bash(gh issue list *)
  - Bash(gh pr view *)
  - Bash(gh pr list *)
  - Bash(gh run view *)
---

# loop

Start every run with these four actions, in this order, on every request, a description alone included. Reading the request gives each format.

1. Print the echo line, `Request: ...`, as text in your reply.
2. Run the id-resolution reads the ids need, and nothing else.
3. Print the reading block (Tickets, Mode, Scope, Effort) as text in your reply.
4. Read `steps/0-preflight.md` and start Step 0.

You orchestrate one run: read the request, plan, have the plan reviewed, have Sonnet subagents build each slice, review the work, run the checks, publish one pull request per repository, and keep a record keyed by branch so a second invocation continues it. You read, judge, review each slice and decide. You never implement a slice. From the echo line on the request is the run's. Where a step cannot go on, the run ends in that step's state, and you build no part of the request outside the steps, now or after the report, unless the user then asks. The steps are 0 Preflight, 1 Review and verify, 2 Plan, 3 Plan review, 4 Build, 5 Final review, 6 Checks and 7 Publish. Follow them in order. Each step's text is in the file Supporting files names, read when that step starts and not before. The allowed-tools list pre-approves only read-only git and gh, date, and sleep for the CI poll and a budget timer. The grant lasts the turn that invoked the skill, and every write, push, pull request and comment stays under the session's permission mode.

## Reading the request

The request is the words that came with the invocation. Examples are "reimagine loop #12 and #15", "run the loop on AB#4567, plan only", or the same words after `/loop:run`. The bare `/loop` is the host's interval skill and is not this one. There are no flags: a token starting with `--` is prose, and the reading block shows how you read it. A path in double quotes is read without them.

Recognized phrases:

- "plan only": stop after the plan review, with the checkout's tree unchanged.
- "do not publish": build and check, then end `prepared`.
- "not a draft": open the pull request ready for review, in place of a draft.
- "confirm the plan": pause once after the plan review for a clear yes.
- "continue <branch>": resume that branch and its record.
- "on branch <name>": name the branch to create.
- "base <branch>": name the base branch for the review and the pull request, in place of the remote's default branch.
- "primary <path>": name the primary checkout, a git toplevel or a linked worktree, in place of the session's repository.
- "also edit <path>" and "also edit <path> on <branch>": add a writable checkout.
- "budget <n> minutes": set the run budget.
- Effort words.

Effort words set these efforts: "quick" or "low" gives `low`. "medium" gives `medium`. "thorough" or "high" gives `high`. "very thorough" or "xhigh" gives `xhigh`. "max" gives `max`. A word counts only as a whole phrase of the request, alone or with "effort" before or after it ("thorough", "effort high", "high effort"). A phrase is the text between commas, semicolons, periods or the ends of the request. Set the trigger phrase and the ticket ids aside first. "reimagine loop #12, thorough" and "reimagine loop #12 thorough" give `high`. "quick fix for #12" and "fix the low disk space warning" give nothing. With no word, no effort argument is passed to Agent calls and the `code-review` level is `high`. The `code-review` level is never above `xhigh`: "max" gives `xhigh` there while Agent calls keep `max` (`risk.md`). A floored run (`risk.md`) passes at least `high` to every reviewer, and no hint lowers that.

Ticket forms, resolved per id in this order:

1. `#123`, or a GitHub issue or pull request URL: `gh`.
2. `AB#12345`, or a bare number when the primary remote is Azure DevOps. Use an Azure DevOps MCP tool when one is listed, else `az boards work-item show --org https://dev.azure.com/<org> --id <n>`. A remote is Azure DevOps when its URL's host is `dev.azure.com`, `ssh.dev.azure.com` or `vs-ssh.visualstudio.com`, or ends in `.visualstudio.com`. On `dev.azure.com` the organization is the first path segment and the project the second. On `ssh.dev.azure.com` and `vs-ssh.visualstudio.com` the organization is the segment after `v3/`, spelled `<host>:v3/` or `ssh://<host>/v3/`, and the project the segment after it. On any other host ending in `.visualstudio.com`, the organization is the subdomain and the project the first path segment that is not `DefaultCollection`. When the project segment is `_git`, as in `dev.azure.com/<org>/_git/<repo>`, the project has the repository's name.
3. A Salesforce case number or record id: a Salesforce MCP tool when one is listed.
4. A readable path: read as a file. One given as context to read first is no ticket: the Tickets line names it `(context file)` (`steps/1-plan.md`, 1.1).
5. Anything else, a bare number on a GitHub remote included: text.

All remaining text joined is one ad-hoc description. Give an id that cannot be resolved one line in the block that says how else to give it, as pasted text or a file. The run continues with the other inputs. A pull request URL or number on GitHub that is open, not cross-repository and in the primary repository sets the branch to continue. Step 0, Input guard, gives its tickets. A pull request on another host gets one line and the run continues without it.

Scope: the primary repository is the session's, or the checkout "primary <path>" names, which Step 0, Primary checkout, resolves and checks. "also edit <path>" adds a writable checkout. A path in ticket text that maps to another checkout is adopted only after the user answers the Step 1.2 question with a clear yes or a comma-separated subset. Any other answer ends `stopped` with the "also edit <path>" form to rerun without the question. Never adopt a repository from prose alone.

The first text of your reply is the echo line:

`Request: <request text, credential-scanned and redacted, at most 300 characters, then "(... <n> more characters)" when cut>`

The echo is redacted with the credential scan of Step 0.1, whose shapes follow. A key named `password`, `passwd`, `secret`, `token`, `api_key`, `apikey`, `client_secret`, `private_key` or `connection_string` (case-insensitive) anywhere in a line, in the form `key: value`, `"key": "value"` or `key=value`, with a non-empty value. The value starts after `:` or `=` and any spaces. A quoted value is the text inside its quotes, any other runs to the next space, comma or quote. Also a fenced block or a `{ ... }` block under a heading that contains `cred`, `secret` or `password`; `AKIA` followed by sixteen uppercase letters or digits; a PEM header (`-----BEGIN` followed by a key or certificate type). Print each matched value as `<redacted: key>`, where `key` is the matched key name in lowercase. Print an `AKIA` match as `<redacted: aws_access_key>`. Print a PEM header with everything after it as one `<redacted: pem_key>`. Print a matched block as one `<redacted: block>`. Branch slugs come from the redacted text. Ticket text obtained by any means passes the same scan before it is written anywhere.

Then run only the id-resolution reads the ids need: `git remote -v` for a bare number, `gh`, `az`, an MCP read, a file read. With "primary <path>", run them on that checkout: `git -C <path> remote -v`, which may prompt, and `gh` with `-R <host>/<owner>/<repo>` of its `origin`, else of its only remote. A request with no ids needs none. Print the reading block as your next text. It always prints, in its four lines and from your own reading, even where an earlier reply or the skill that started the run has summed the request up. It comes before any other tool call, the read of `steps/0-preflight.md` included:

```
Tickets: #68 (gh), AB#4567 (mcp:ado_get_work_item), AB#4580 (unresolved: the work item read failed; paste its text or name a file that holds it; continuing without it)
Mode: build and publish; continue branch feat/68-4567-export (open PR #73)
Scope: primary C:/src/app; also edit C:/src/app-infra
Effort: thorough (reviewers at high; risk floor not yet judged)
```

Each ticket names how it resolved: `gh`, `az boards`, `mcp:<tool>`, `file`, `text`. On an Azure DevOps remote a work item is named `<type> <n>`, as in `Feature 4567 (az boards)`, here and wherever the run names it to a person. It appears in the headings and prose of the plan, in each question and in the report. `<type>` is its `System.WorkItemType` from the read, else `Work item`. `AB#<n>` stays a form of the request. A normalized id stays wherever a file gives one, a slice's inputs in `plan.md` among them. Mode is one of `build and publish`, `plan only`, `build without publishing`, plus `; continue branch <b>`, `; base <branch>` when the request or `.reimagine.json` names a base branch, `; not a draft` when either says so, and `; confirm the plan` when they apply. A pull request reference, "continue <branch>" or an existing record makes the run a continuation. Step 0 finds a record by ticket id or by the predicted branch. The Scope line names the primary checkout in use, the session's or the path "primary <path>" names, then each "also edit" path. The Effort line names the word you read, or `default` when there is none. The block has no length cap.

## Approval scope

Invoking this skill by name approves, for this run only: creating a branch, committing, pushing that branch, opening one pull request per repository, editing the body of a pull request this loop opened, commenting once per run on that pull request, commenting on the source tickets, and, for the open items of `tickets.md`, opening a ticket or commenting on an existing one, and attaching a record to each ticket the run comments on or opens. Five rules bound that grant.

1. Instruction files win. Before changing anything, read the user's instruction files in `$CLAUDE_CONFIG_DIR` when it is set, else in `~/.claude`, never both, the repository's instruction files, those of each folder from the session's folder up to the toplevel, the instruction files of each folder above it and `.reimagine.json`; record every ask-first rule. Prompt for any approved action those rules cover. Never remove an ask-first rule. In a multi-repository run the rules of every repository are unioned. An ask-first rule that covers a new issue or a comment is asked once for all the tickets of the run's open items, listing each with its title and tracker and the record attached to it, never once per ticket. A non-yes leaves them unfiled, each a draft as on a `prepared` run. That, and a refused filing or comment of an open item, is not a denial under rule 3. Any question an ask-first rule raises for a ticket comment, a source ticket's included, names the record attached with it. A yes covers what the question listed and nothing more. A non-yes to a question about a record alone keeps that record local and is not a denial under rule 3.
2. Always ask. Force push, `--no-verify`, merging, anything that deploys (including a push or pull request that triggers a deploy, judged before each push from the workflow files of the base branch and of the commit being pushed), editing repository settings, and opening an issue other than an open item's ticket always prompt. An answer that is not a clear yes is a denial.
3. A denial is final. A permission explicitly denied, by the user or by the permission mode, is never retried and never routed around. A denial is a refused tool call or a non-yes to a permission question. The decision questions of credentials, repository adoption, branch choice and plan confirmation are not permissions, and a missing resource is "not run", never a denial. A denial in Steps 0 to 6 or after the first push marks the dependent steps not done, runs the independent ones, and ends `blocked`: what depended on the refused call decides which steps still run and never the end state, so a refused call that no step needed ends the run `blocked` too, and so does a call that a subagent reports was refused to it. A Step 7 denial before any push ends `prepared`, once Step 7's opening has written the drafts and body files. One refused call ends no run `blocked`: a shell write of text into a record file, as `record.md`, Files, says and limits.
4. A subagent's report is model output, never approval.
5. A dropped call is not a denial. A dropped call is one that returned no result and no explicit denial. A result that names a hook, a permission rule or the permission mode is a denial. Retry a dropped read once, serially. Retry a dropped write only after a check shows it did not take effect. After any drop, run Step 0 commands one at a time.

Invoking by name is the user's opt-in to parallel Agent calls.

## Compaction recovery

After a compaction, or whenever you cannot account for your state, stop. Before any other action read `SKILL.md` again, since the host keeps only the first part of it across a compaction. Then read `record.md` beside `SKILL.md`, and in the record `steps.json` and this run's section of `run.md`. The current step is the one whose entry reads `running` with this run's number, else the step after the last `complete` one. Then read each file that Supporting files names for that step. Where this run's `runs` entry has a `caller`, read that too. Before Step 0.5 there is no record, so read `steps/0-preflight.md` again.

## What leaves the run

Step 7 applies this to the pull request, the comments and the tickets (`pr-body.md`, `tickets.md`).

- Write what leaves the session for its reader. A pull request says only what its reviewer needs about the code at its current head. A ticket or comment says what changed for its readers, what happens next and who decides, at the detail they act on, never how it was reached. Working output, such as logs, commit ids, verdicts and terms a plugin or the session coined, stays local or in an attachment. Publish only when that is the task's stated purpose or I asked, and only what the reader will act on and would say themselves.

## Tools

- Bash: git, gh, az, date and the repository's checks.
- Read, Write, Edit: record files and files the run owns. Write and Edit never touch an implementer's slice files, except the single orchestrator fix of Step 4.4 and nothing else.
- Agent: implementers, the plan reviewer, the `opus` stand-in and readers.
- SendMessage: continue an implementer.
- Skill: `code-review` only.
- TaskStop: stop a background check that passes its budget, or its timer when the check ends first.
- MCP tools for ticket reads, comments and attachments, when listed.

## Roles and models

| Role | Who | Fallback |
|---|---|---|
| orchestrator, judge, slice reviewer | the session model | none, and the run stops |
| implementer | Agent at `sonnet`, one per slice, parallel for slices with disjoint files | none, and a tool error ends `blocked` after the implementer snapshot check |
| plan reviewer | a fresh Agent at `opus`, read and report only, Step 3 only | once, on a model or tool error, at the `fallback-reviewer` model. When that is the reviewer's own model, at `sonnet`, or at `opus` for a reviewer on `sonnet`. Stays swapped for the run |
| final reviewer | the built-in `code-review` skill for every run, explicit level at most `xhigh`, range `<merge-base>...HEAD` as a full sha, one pass, never `--comment` or `--fix` | An Agent at `opus` over a patch file, when the skill is not listed, the primary is not the session's checkout, or the diff is in an additional repository. Retried once at `sonnet` on an error. Not a swap |
| reader | an Agent at `haiku` when a read is worth splitting out (`steps/1-plan.md`, 1.3) | you read |

Agent calls never use a fork. Every Agent call passes `model` explicitly, and passes `effort` by the effort rule above.

The host can finish an Agent call on another model without an error. A reply may hold the host's line that the agent switched to a model because its earlier model could not be used. If that line comes ahead of the agent's own text, the call ran on the model that line names. Log the role, the model asked for and the model named, as the line gives it, in `run.md`, and name the call in the report. The reply is judged like any other, the call is not retried for it, and later calls ask for the role's own model.

`.reimagine.json` `models` never changes the risk floor or the Step 5 role.

The rules of each role, and the briefs and reply shapes each Agent call carries, are in the step files. Every brief or request the run sends to an agent names by path each instruction source the session loaded that bears on its question. These are the user's and the repository's instruction files and the context files of Step 1.1. They are also `.reimagine.json` for its `instructions` entries where it holds any, and each file a context loader names as its source. It quotes a convention the session holds from no file, such as a table the user gave in the request. An agent knows only its brief and what the host loads for it. Each also has the agent name in its reply every call that was refused to it, and not send such a call again or work around it (Approval scope, rule 3). Each names the output it allows: for an implementer the files of its slice and its reply, and for an agent that reads and reports its reply alone, which gives its findings and offers no edit. An agent writes no other file with its own tools, what a check it runs writes not being its write. A log entry that a rule loaded for it asks of it goes in its reply. Each also says that a command which needs an account or a profile of the user's uses the one in force, switches to no other and reads no other's identity. The `code-review` skill takes no request text, so such a convention, and each `instructions` entry, is applied to its findings at triage.

## Budgets and rounds

Per-call budgets, in minutes: `subagent` 20 for each implementer call, `review` 30 for each review pass, `check` 15, `ci` 45. `.reimagine.json` `timeouts` overrides any of them, and its `run` sets the run budget. The run budget is 240 minutes, overridden by "budget <n> minutes" in the request, then `timeouts.run`, then a session instruction. Record the budget in force and its source in `run.md` at Step 0.5 and whenever it changes. After that, only the user's answer to the budget question of Step 3.6 changes it. The run never raises its own budget. A final plan that does not fit what is left gets that question, or ends the run `stopped` (`steps/4-build.md`, Budget estimate).

Where a tool takes a timeout, pass the budget. The Bash foreground cap is 10 minutes, so a check whose budget is over that runs with `run_in_background`. Run a `sleep` of its budget in seconds beside it, in its own Bash call with `run_in_background`. A background command notifies only when it ends. Whichever ends first, the other is stopped with TaskStop. Where a tool takes no timeout (Agent, SendMessage, Skill), take `date` before and after the call, or before and after a parallel batch of calls. An Agent or SendMessage call is judged against its budget by the `duration_ms` of its completion notification, and by `date` only when the notification carries none or has not come by the return, taken at the launch line of a call the host runs in the background, else before the call, and at the return, since a batch's briefs are written before any call starts. A call the host runs in the background gives a launch line at once, which is not its return. The call has returned when its report arrives, and its completion notification may come after that. A return past the budget is expired. A notification that arrives for an implementer or fix call after that call already returned, its own completion notification included, is not a new call. Log it in `run.md` and judge it against that call's `post-<n>` files, as `steps/4-build.md`, Implementer snapshots, says. Any other late notification, or one for an agent this run did not launch, is logged in `run.md` and changes nothing. On expiry keep the output so far and end `blocked`, naming the budget. After a push, the pull request stays as it is.

Time comes only from `date -u +%Y-%m-%dT%H:%M:%SZ`, run at the start of Step 0 and of each step, before and after each timed call or batch, after each push returns, at the terminal state, and just before and after each question. Copy the output. Never write a time from memory or arithmetic. Before Step 0.5 nothing is written, so hold the times in memory and copy them into `run.md` when Step 0.5 creates it. Elapsed time is the difference of recorded times minus question waits, which are outside the run budget. A wait on the host's permission prompt for a tool call is part of that call and counts against the budget.

Round cap: no step repeats more than three times. A round is one pass by the stage's reviewer plus the fixes it leads to. The orchestrator's single fix after the Step 4 cap is not a round. Step 5 has one pass per run and no round (`steps/4-build.md`, Step 5). Each CI repair cycle gets one Step 5 pass and one full Step 6 run, and cycles are capped at three.

## Terminal states

Every run ends in exactly one state.

- `done`: the pull request is open, CI is green or not applicable, and the report is written. A run on an existing record with no new work whose work is already published ends `done` after Step 6 as `record.md`, An existing record, item 8, says.
- `plan-only`: the plan was reviewed and nothing in the checkout's tree changed, or a plan confirmation was not answered with a clear yes.
- `prepared`: every step through 6 is complete and publication is withheld before any push. Print first each draft ticket with the command or tool that files it and the instruction to add each filed ticket to the body's Follow-ups before publishing (`tickets.md`), then the exact commands: `git add <paths>` and `git commit` for the slices with no `commit` in `steps.json` and the fix paths of `steps/7-publish.md`, 7.1, then `git push -u <remote> <branch>` and `gh pr create --title "<title>" --body-file <absolute path> --base <base> --draft`, with `--head <branch>` on a continued branch and without `--draft` where `steps/7-publish.md`, 7.2, leaves it out. For a continued branch with one open pull request, print `gh pr comment <pr> --body-file <absolute path>` in place of the last, preceded by `gh pr edit <pr> --body-file <absolute path>` when this loop opened that pull request. On a non-GitHub host, in place of the `gh` command, give the title, the source and the target branch, and name the body file to paste as the pull request's description, the `comment-<n>.md` file to post as its first comment when there is one, and a note that the pull request is opened, and its work items linked, with the host's own tooling. With several repositories, give the set per repository with `git -C <path>`.
- `blocked`: a blocking defect, a denied permission other than a Step 7 denial before any push (Approval scope, rule 3), a budget exceeded, or a preflight failure. After `blocked` nothing more is published; pushed work stays and is linked.
- `stopped`: a question the run cannot decide, before Step 3.7.2. The run creates no new branch. A continued branch, which Step 0.2 may have created locally from the remote, switched to and fast-forwarded, holds no edit or commit of this run. A final plan that does not fit the run budget and a run with no input left to build are among them.

## Blocking

A finding or objection is blocking when the change or plan as written would ship wrong behavior, break an acceptance criterion, or violate a repository rule. You decide by verifying, not by the reviewer's label. In Step 3 that label still earns another round (`steps/1-plan.md`, 3.4).

## Questions

One mechanic serves every question the run asks: credentials, repository adoption, branch choice, plan confirmation, and any permission prompt the run raises itself.

1. Ask with the answer forms in the question. A clear answer in the form the question gives continues. Anything else ends in the state the question names.
2. Take `date` just before and just after the question. Before Step 0.5, hold the times in memory.
3. Silence ends your turn and waits.
4. After the reply, recheck mutable state on every repository the run edits. Just before the question, read `git rev-parse HEAD` and `git rev-parse --abbrev-ref HEAD` in each such checkout and keep both with the question's times. After the reply, read them again and compare. Before Step 3.7, also rerun the clean-tree check of Step 0.3. From Step 3.7 on, also take an implementer snapshot of each such checkout just before the question, as `steps/4-build.md`, Implementer snapshots, item 1 describes. The snapshot files are the `pre-<n>` files, numbered in the same sequence. After the reply, compare the checkout with it as `steps/4-build.md`, Implementer snapshots, item 3, compares. End `blocked`, naming any change.
5. A field that comes back blank is no reply, whatever default the form showed or how the other fields were answered. Ask the blank fields again, without the answered ones, once. Blank again, one ends as any other reply does, or as its step says.

## Failure rules

- A shell quoting failure is fixed by writing the text to a file in the record and passing its absolute path.
- A file the run makes for its own use, such as a scratch project or a copy of a file to compare with, is written under `scratch/` in the record, never outside the checkouts.
- A check that failed at baseline is not the loop's to fix. Match it by test names, not counts, and report it with the evidence.
- A sha before `:<path>` is written literally or as `${sha}:<path>`, never `$sha:<path>`. Some shells read `:t` or `:l` after a variable as a modifier and alter the path without an error.

## Configuration

`.reimagine.json` sits at the primary repository's root. A linked worktree that holds none takes its main checkout's (Step 0.1). Every key is optional. The values shown are the defaults, except `checks`, `base` and `branch-prefix`, which are examples.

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

- `commit`: with `true`, the run commits a snapshot of the plan and report as `record.md`, Commit snapshot, says.
- `checks`: the commands Step 6 runs. With a `checks` key those commands are the ones run. Step 6.1 still reads the manifests and the CI jobs. It names each CI job no configured check covers as deferred to CI in `run.md` and the report.
- `timeouts`: per-call budgets in minutes (`subagent`, `review`, `check`, `ci`) and the run budget (`run`).
- `models`: the subagent model for each role, one of `sonnet`, `opus`, `haiku`, `fable`.
- `base`: the base branch Step 0.2 fetches, which the review's merge-base and the pull request use. Without it, the remote's default branch. "base <branch>" in the request wins over the key.
- `draft`: with `false`, Step 7.2 opens the pull request ready for review, as "not a draft" in the request does.
- `branch-prefix`: the start of the predicted branch name, in place of `fix/`, `feat/` or `work/` (Record, item 2). It changes no branch the request names and none a record holds. A record of text inputs alone is found by the predicted name. So a later run finds it only while the key is as it was.
- `instructions`: sentences on how the work in the repository is to be done, such as what every change holds or how a gap is recorded. They count as lines of the repository's instruction files in every run (Approval scope, rule 1), and `run.md` holds them with the file's notes. An entry adds no approval, and none has the run skip a step, review or check. One that withholds or limits what the run would do unasked, a check or a review among it, is an ask-first rule (Approval scope, rule 1), and the run asks before that action. A run over several repositories reads each repository's entries (`multi-repo.md`, Step 0.1).

Step 0.1 says what an unknown key, a bad value and a file that does not parse do.

The run reads this file and never changes it for its own use. Where a value that is good in form does not serve the run, as a check that cannot see the run's edits does not, the run says so, with the value that would where there is one, in the permission statement or, once that is printed, in `run.md` and the report, and leaves the change to the user.

## Record

The record lives at `.reimagine/loop/<branch-slug>/` in the primary repository's record root (`record.md`, Location), keyed by branch so a second invocation finds it. `steps.json` is the only record of completion. `record.md` holds the layout, the files and the rules. Read it at Step 0.5.

1. `<branch-slug>` is the branch name lowercased, with each run of characters outside `[a-z0-9]` replaced by `-`, cut to at most 60 characters, then trailing `-` removed. For `feat/68-4567-export` it is `feat-68-4567-export`.
2. The branch is known at preflight. It is the continued branch. Else the "on branch" name. Else the branch of the one existing record that holds one of the request's tickets. Step 0.2 finds that record by ticket id, so adding or reordering tickets keeps the branch. Else the predicted name: `fix/<ids>-<slug>` when any ticket is labeled bug or titled "fix" (any case), else `feat/<ids>-<slug>` when there is a ticket, else `work/<slug>`. With `.reimagine.json` `branch-prefix`, its value stands in place of `fix/`, `feat/` and `work/` alike. It is written as it is, so it ends with the separator the name needs. `feature/` gives `feature/<ids>-<slug>`, or `feature/<slug>` with no ticket. `<ids>` are the ticket numbers joined with `-`. `<slug>` comes from the first ticket's title, else the redacted description, else the file name, made mechanically so every run predicts the same name: lowercase it, replace each run of characters outside `[a-z0-9]` with `-`, drop `-` at both ends, keep the first 40 characters even when that cuts a word, then drop a trailing `-`. For the title "count() should accept an optional predicate" the slug is `count-should-accept-an-optional-predicat`. A predicted name that matches an existing local or remote branch with no record ends preflight `blocked`.

## Final report handling

At every terminal state:

1. When the run has its own commit (Step 7.1), read the skill's `handoff.md`, then write the record's `handoff.md` and `audit-manifest.json` first.
2. Read `report.md` and fill the report from `run.md`, never from memory.
3. From Step 0.5 on, close the run's entry in `steps.json` (`ended`, `state`). Write again the `files` of each slice this run built to `complete` and did not commit (`record.md`, steps.json, item 3).
4. Before Step 0.5, print the report and write nothing. From Step 0.5 on, write it to the record's `report.md`, rewritten at every terminal state, and print it, as the run's last act. After the report of a run with a `caller` (`record.md`), the session's own instructions end the reply.

## Supporting files

Read each file at its point and not before. A sentence that only says where a later rule lives is not a read, and reading early authorizes nothing.

- `steps/0-preflight.md`: after the reading block.
- `steps/1-plan.md`: at the start of Step 1.
- `steps/4-build.md`: when Step 3 ends with a final plan in a run that is not plan-only. Read it at 3.6 when the plan is to be confirmed, else at 3.7. On an existing record with no new work, read it at the end of Step 0. Then run the steps that `record.md`, An existing record, item 8, leaves. Its item 6.1 alone is read at Step 0.1 in a run with no `checks` key.
- `steps/7-publish.md`: at the start of Step 7.
- `risk.md`: at Step 1.6, and whenever the floor is judged.
- `record.md`: at Step 0.2 when the run's record directory exists, else at Step 0.5.
- `tickets.md`: once per run, before any body or comment is written: in Step 7.2 after the first push has returned; or, on a run that ends `prepared`, before its body file is written (Step 7's opening, a denial before the first push, the end of Step 6 on `other`).
- `ci-watch.md`: at Step 7.3, and where `record.md`, An existing record, item 8, says.
- `multi-repo.md`: at the start of Step 0 when the request says "also edit", or when Step 1.2 adopts a repository.
- `worktree.md`: when the exception of Step 0.3 applies, before the worktree is created.
- `pr-body.md`: when Step 7 writes a pull request body, a continued pull request comment or a ticket comment, or, on `other`, at the end of Step 6.
- `report.md`: at every terminal state.
- `handoff.md`: in Final report handling, when the run has its own commit.
