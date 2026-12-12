# review

Review a pull request that someone else wrote, or a pair of them, and end in drafted comments for its author and a short summary for the person who gates the merge. Findings listed is a successful end. The review never commits, pushes or edits on the author's branch and writes nothing in the work tree of the repository it reviews. Posting is a separate request, and each post is approved by name.

For your own pull request, use the gate: it fixes what it finds and pushes on your branch.

## Requirements

Node 22 or later, and `git`. On GitHub, `gh` with a login for the reads and the posts; on another forge, a tool the session lists, else an exported pull request file.

## Install

```
/plugin marketplace add vibecodedapps-official/reimagine-engine
/plugin install review@reimagine-engine
```

## Use

Say it in plain words, or type `/review:run` followed by the same words. The bare `/review` is Claude Code's own review, not this one.

- `reimagine review PR 12`, or a pull request URL, or `PR 12 and PR 14` for a pair
- `reimagine review PR 12 in <path>` for a pull request of another local clone
- `reimagine review export <path>` for a pull request exported from a forge with no tool in the session
- `reimagine review PR 12, post` to post drafts a run already showed

Phrases it reads beside the target: `follow-up`, `level <word>` (else `xhigh`), `gated by <name>`, `conventions <path>`, `precedent <path>`, `sample <path>` (a sample of the team's review comments), `ticket <id or path>`, `repo <path>` (another repository that consumes the change), and `gate record <path>` or `audit report <path>` to take as the first reading. The skill prints how it read your request, and what the request approves, before it reads anything.

## What a run does

- It fetches the pull request's head into a ref of its own, or for an exported pull request takes the head commit your clone already holds, with no fetch, and checks it out in a detached worktree under its record, with the repository's hooks switched off for every git command it makes. An export whose commit ids are not full ids, whose id is not one plain path segment, or whose URL holds a character a shell or a path would act on, stops the run.
- A reviewing agent of the session reads the change at the head, for correctness bugs, weak tests and breaks of the team's conventions; a gate record or audit report for the same head can stand in for that reading.
- Each lead is then checked: every site of a shared name, the consumers of what the change alters and the documents that state its rule, the tickets' acceptance criteria, and every cited location read again at the head. Each finding and each fix says whether it was read, run or not run.
- The change's own tests are read for whether they would fail with the change they guard undone, and the pull request's title and body are held against the change: a claim the change contradicts, or one a later push made stale, is a finding. Evidence a description must carry is asked for only where the team's conventions, the repository's own or a file you name, require it.
- Every point gets a disposition, `post`, `note` or `drop`, by the team's conventions, read at the base commit, `REVIEW.md` and the `CLAUDE.md` files on the changed paths among them.
- The drafts are files in the record, shown whole: comments for the author, and a summary for the person who gates the merge.
- A follow-up reports each earlier item as landed or open, follows the author's replies to the code, settles the conflict status by a trial merge, reads each merge commit, and reads the description again against the new head.

## What invoking approves

Reads of the repository and the forge, a fetch of the head and of the base branch, a scratch worktree under the record, and a reviewing agent. Running any code from the pull request's head, its checks included, is asked for by name first, since that code is the author's. Every comment, the vote, each thread resolution, each ticket edit and a merge is approved by name in the posting step. No command that reaches a package registry runs; packages you installed are reached only when the head changes no dependency manifest or lockfile.

## Posting

`reimagine review PR 12, post` checks each draft for your machine's paths, user name and host name and for the names of the model, the assistant and its maker, reads the head, the description and the threads again, and posts only the drafts the forge does not hold yet, one at a time, each recorded before the next, so a step that stopped part way can run again. Where a saved comment holds `<redacted: key>` in place of a value the credential scan hid, that marker stands for the draft's text only in the comment whose id the step recorded for the draft; any other comment counts as the draft's post only when its text is the same.

An approval is cast again when your standing approval is of an earlier head; otherwise the vote is cast only when it differs from your vote on the forge. An approval names the commit the review read, through `gh api` and not `gh pr review`, and none is cast, and no merge made, where the head moved while the comments were posted. Afterwards every post is read back and compared with its draft. Without a forge tool that gives comments, anchors, a vote and threads, the step writes a paste-ready export instead.

Beside each draft the step shows its effect on the merge gate, read on GitHub from the base branch's rules and your access to the repository. Where those do not settle it, it says `not determined`.

## The record

Each pull request has a record in the plugin's data directory, under `reviews/<repo>/<pull request id>/`, where `<repo>` is the host and path of the repository: the run's log, `reading.md`, the pull request's title and body, the notes, the drafts, what was posted, and the scratch worktree. Another clone of the same repository finds the earlier round there, and stops until the worktree the first clone made is removed in that clone.

The run ends by listing the worktree, the refs and the files it created, with the commands that remove them, and removes none without your yes. Until they are removed, a push from that repository with `--mirror` or a `refs/*` refspec sends the refs, whose names hold `reimagine`; a plain push, `--all` and `--tags` do not. The record goes with the plugin when it is uninstalled.

## Uninstall

```
/plugin uninstall review@reimagine-engine
```

Remove the worktrees and the refs first with the commands a run listed, since a worktree's entry and the run's refs, under `refs/reimagine/review/`, stay in the reviewed repository's git directory.

## License

Apache-2.0. See `LICENSE`.
