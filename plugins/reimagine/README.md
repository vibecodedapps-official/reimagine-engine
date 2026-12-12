# reimagine

One typed command over the loop, the gate and the audit. `/reimagine` reads what the three recorded on this machine for a change, recommends the next stage, asks, and starts that one stage.

## Use

Type `/reimagine` followed by ticket ids, `PR <n>`, a branch name, a manifest path or words for new work. With nothing after it, it takes the current branch. Only the typed command starts it; "reimagine loop", "reimagine gate" and "reimagine audit" still reach the three stages themselves.

It shows the state it found, then asks one question to choose the stage: the recommended stage first, then the other options, or your own answer. Each option that starts a stage says what that start approves with no further question and what the run may cost. Before that question it may ask which change or which base. For new work it asks what the work is after your answer, then starts that stage and adds nothing after the stage's report. Type the same line again for the next stage.

It writes no file and posts, pushes and commits nothing itself. Each stage keeps its own permission statement and its own questions.

## Which stage it recommends

The first row that matches wins.

| Row | State found on this machine | Recommended | Other options |
|---|---|---|---|
| 1 | No record, no commit and no pull request | loop | loop with "plan only"; stop |
| 2 | The pull request is merged or closed | nothing | audit; loop for new work |
| 3 | A loop, gate or audit run is recorded as still running | nothing, since another session may hold it | that stage |
| 4 | The loop ended `interrupted`, `blocked`, `stopped` or `plan-only` | loop, on the same branch | gate, when the branch is pushed; stop |
| 5 | Commits and no gate record | gate | audit; loop |
| 6 | The gate ended `interrupted`, `blocked`, `stopped` or `unconverged` | gate | loop; audit |
| 7 | The gate passed at a head other than the current one | gate | audit; loop |
| 8 | The gate passed at the current head and no finished audit names it | audit, resumed when a run for this head exists | gate; stop |
| 9 | A finished audit names the current head | nothing; it gives the verdict and the report | gate |

Under row 5 a change of fewer than 500 changed lines puts "stop" first, since the loop suggests no gate at that size. The current head is the pull request's head, else the remote-tracking ref as last fetched, else the local branch.

## The cost line

Each option gives the stage's cap: the loop's run budget, the gate's budget and pass cap, the audit's tier as the changed lines set it. Beside it stand the minutes of the last finished run of that stage recorded on this machine, with that run's changed lines where git still gives them, and for the gate its passes and the dollars of its reviews. It gives no forecast.

## Limits

- It reads this machine only. A stage run on another machine shows as `no record on this machine`.
- A gate or audit record counts only for the head it names.
- An audit run is matched to a change by its pull request, so a branch with no pull request never reaches row 9. An unfinished run is resumed only when the audit's registry lists it; otherwise a new run is offered.
- The base branch is the one in the request, else `base` in `.reimagine.json`, else the remote's default branch, else `main`. With none found it asks. A pull request keeps its own base: a base typed beside it is not used, and the command says so.
- On the base branch, the one in the request or the one a stage finds by itself, and on a detached HEAD, nothing names a change: it asks for a ticket or a pull request and starts nothing.
- On a host other than GitHub the loop opens no pull request; the gate then runs on the branch checked out in the session's repository.
- A stage's plugin that is not installed is named with its install line, and nothing starts.

## Requirements

`git`, Node 22 or later, and on GitHub `gh` with a login. The loop, the gate and the audit are separate plugins of this marketplace; install the ones you want it to start.
