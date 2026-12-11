# reimagine-engine

<!-- Reader: a person deciding whether to install the suite, and a user of it. They come to see what each plugin does, how to install, update and remove it, and what its terms mean. Cap: at most 2,600 words, and no paragraph, list item or table row over 120. -->

A suite of eight Claude Code plugins, built on three ideas: achieve more with less; say how, not what; take work from development to production in bulk.

- `rules`: one block of working rules in your `CLAUDE.md` that every session loads, covering when to ask, how to test and what done means; plus the Concise Plain output style, a refactor review, a handoff prompt skill, a check on drafts and a skill for documents other people read.
- `loop`: plan, build, review and publish a bundle of tickets as one reviewed pull request per repository, resuming on the same branch when run again.
- `audit`: a read-only, adversarial audit of finished pull requests that stops at a report, with an act step for approved items.
- `gate`: code-review passes over a pull request, several, or a loop manifest, fixing what each pass finds until a pass finds nothing left to fix.
- `primer`: maintains a repository's instruction files, which give each session its commands and constraints, and checks them against the code.
- `guard`: lists the repositories auto mode trusts, which allows a push or a pull request there, or has the host ask first where you set `ask`; `/guard` shows each settings change before writing it.
- `review`: a review of a pull request someone else wrote, ending in drafted comments for its author and a summary for the person who gates the merge, posted only on a later request, each post approved by name.
- `reimagine`: one typed command, `/reimagine`, over the loop, the gate and the audit: it reads what the three recorded on this machine for a change, recommends the next stage, asks, and starts that one stage.

Status: all eight plugins are released from `main`, each with its own version and tag `<plugin>--v<version>`.

## Requirements

- Claude Code 2.1.296 or later (the version the design was checked on).
- Node 22 or later.
- For guard: `git` and the `claude` command on the PATH, since it runs both as child processes; its design was checked on Claude Code 2.1.318.
- For review and reimagine: `git`, and on GitHub `gh` with a login.
- On Windows, Git for Windows (the audit scripts run under its `sh`, and primer and guard run `git`).
- For the audit's live checks, work-item validation and collision check: `jq` (on Windows, `winget install jqlang.jq`; on macOS, `brew install jq`, or the `/usr/bin/jq` that macOS 15 and later ship). Without it the audit still runs and says what it skipped.

## Install

Without a GitHub SSH key on the machine, set `CLAUDE_CODE_PLUGIN_PREFER_HTTPS=1` in the environment before starting Claude Code, so the marketplace is cloned over HTTPS. Then, in Claude Code:

```
/plugin marketplace add vibecodedapps-official/reimagine-engine
/plugin install rules@reimagine-engine
/plugin install loop@reimagine-engine
/plugin install audit@reimagine-engine
/plugin install primer@reimagine-engine
/plugin install gate@reimagine-engine
/plugin install guard@reimagine-engine
/plugin install review@reimagine-engine
/plugin install reimagine@reimagine-engine
```

Each plugin works alone. After installing `rules`, run `/rules` (also reachable as `/rules:rules`) and answer the question it asks; then pick the output style with `/output-style rules:Concise Plain`, which holds for the current project. After installing `guard`, `/guard add <path>` adds a repository to its list and shows the change before writing it.

## Use

- Rules refactor: run `/rules:refactor` in a repository for a read-only review of the whole tree against the house rules, grouped into bundles; on your yes it writes one ticket file per bundle and prints the `reimagine loop` line for each.
- Handoff prompt: ask for a handoff prompt, or run `/rules:handoff-prompt`, to get a prompt that carries this session's work to a later one, from a summary or a single idea, for you to paste.
- Draft check: a session that writes a message for someone else runs `/rules:draft`. It settles the reader before the first draft. Before it shows or publishes a version, it strikes detail that reader will not use, puts a reported result first and verifies what the draft states.
- Document check: a session that writes or reworks a document other people will read runs `/rules:document`. It settles the reader and a length budget first, and checks each version before it shows it, with a separate reader for a new document or a cut.
- Reimagine: type `/reimagine` followed by ticket ids, `PR 73`, a branch name or words for new work, or nothing for the current branch. It shows what the loop, the gate and the audit recorded on this machine for that change and asks which stage to start, the recommended one first, each with what its start approves and what it may cost; then it starts that one stage. Type the same line again for the next stage. See `plugins/reimagine/README.md` for the table of states.
- Loop: say `reimagine loop #12 and #15` or `run the loop on AB#4567, plan only`, or type `/loop:run` followed by the same words. There are no flags; the skill prints how it read your request before it does anything. The bare `/loop` is Claude Code's own interval skill, not this one.
- Audit: say `reimagine audit PR 123 and 124 in app, tickets AB#4567 and AB#4580`, or pass the manifest a loop run wrote.
- Gate: say `reimagine gate PR 73`, `gate this branch` or `gate the manifest <path>`, or type `/gate` followed by the same words. There are no flags.
- primer: put `<!-- primer -->` on the first line of a repository's `CLAUDE.md`, and the drift hook checks every commit Claude Code makes there against the instruction files. Run `/primer` in a repository to set up, adopt or check its instruction files; it says which mode it runs in before it writes. When a session edits a file in another repository, primer's reach hook tells it once which instruction files it has not loaded there.
- primer fold: run `/primer:fold` in a repository for a read-only report of where the current Claude Code documentation describes a practice or mechanism it could fold in; it writes nothing.
- primer research: run `/primer:research` with an area or topic for a read-only review of the repository against documentation its tools' maintainers or standards bodies publish, each item with the page, the file and the change; alone it lists the areas with the publishers it would look to, as leads that are not checked and not yet sources, and fetches nothing. It writes nothing and leaves Claude Code's own documentation to fold.
- primer park: run `/primer:park` with what a session waits for when you park it; it adds one short entry to a list on your machine, with the command that resumes the session at its model and effort level. `/primer:park list` prints the list and `/primer:park done` removes an entry.
- Guard: `/guard add <path>` adds a repository to the list, `/guard add <path> merge` also allows merging a pull request you name there, and `/guard` alone refreshes the entries, for example after a Claude Code update (a new default line is added only if guard itself expanded the defaults); `drop`, `clear`, `list` and `status` do the rest. Nothing is written to your settings file until you reply with the exact sentence the skill asks for; any other reply, a plain yes included, writes nothing. The write then meets the session's permission mode. See `plugins/guard/README.md` for the rest.
- Review: say `reimagine review PR 12` for a pull request someone else wrote, or type `/review:run` followed by the same words; the bare `/review` is Claude Code's own review. The run ends in drafts and posts nothing; `reimagine review PR 12, post` posts them, each comment and the vote approved by name. See `plugins/review/README.md` for the rest.
- repo-docs is retired and left the catalog with the primer release: uninstall it with `/plugin uninstall repo-docs@reimagine-engine`, then run `/primer` in each repository it kept, and adopt converts the hub and its spokes in one run.

## Update

From a shell:

```
claude plugin marketplace update reimagine-engine
claude plugin update rules@reimagine-engine
claude plugin update loop@reimagine-engine
claude plugin update audit@reimagine-engine
claude plugin update primer@reimagine-engine
claude plugin update gate@reimagine-engine
claude plugin update guard@reimagine-engine
claude plugin update review@reimagine-engine
claude plugin update reimagine@reimagine-engine
```

In a session, `/plugin marketplace update reimagine-engine` refreshes the catalog and `/plugin` opens the plugin manager, whose Installed tab updates a plugin; `/plugin update` is not a session command. An alpha install moves to 0.1.0 the same way; the alpha version sorts below it. Restart the session afterwards. When the house rules changed, a one-line notice at startup says to run `/rules`.

## Uninstall

Run `/rules --remove` first if you want the block out of your `CLAUDE.md`; it gives back the file's original bytes. If you want guard's entries out of your user settings file, run `/guard clear` first and reply with the sentence the skill asks for, since a plain yes writes nothing; the entries stay there after the plugin is gone.

```
/plugin uninstall rules@reimagine-engine
/plugin uninstall loop@reimagine-engine
/plugin uninstall audit@reimagine-engine
/plugin uninstall primer@reimagine-engine
/plugin uninstall gate@reimagine-engine
/plugin uninstall guard@reimagine-engine
/plugin uninstall review@reimagine-engine
/plugin uninstall reimagine@reimagine-engine
```

Uninstalling a plugin from the last scope that holds it also deletes its data directory and what the plugin keeps there, such as the audit's run registry and runs, review's records and guard's denial record. `claude plugin uninstall --keep-data <plugin>@reimagine-engine`, from a shell, keeps the directory.

Guard leaves the copies that each change to an existing settings file made, named like that file with `.reimagine-backup-<YYYYMMDDHHMMSS>` added (the name of its target, when `settings.json` is a symbolic link), beside it, and the list file `reimagine-guard.json` while the list still holds a repository; delete them by hand if you want them gone. Review leaves, in each clone it reviewed, the refs under `refs/reimagine/review/` and the entry of its scratch worktree, unless the commands a run listed removed them; `git update-ref -d <ref>` for each ref that `git for-each-ref refs/reimagine/review` lists, and `git worktree prune`, remove them by hand.

## Glossary

Terms the READMEs use, in the order of the alphabet. Each plugin's README has the detail.

- Bundle: for the loop, the tickets one run ships as one reviewed pull request per repository; in a manifest, one pull request or branch of one repository with its tickets; for `/rules:refactor`, one group of findings sized for one loop run.
- Catalog: the file `.claude-plugin/marketplace.json`, which lists the suite's plugins and their versions.
- Final review: the step of a loop run that reviews the whole change once more with Claude Code's `code-review`, after every slice is built and reviewed.
- House rules: the block of working rules that `rules` writes into your `CLAUDE.md`.
- Hub: a repository's root `CLAUDE.md`, or its root `AGENTS.md` where it keeps one, kept short by primer: what the repository is, its commands and its constraints. A spoke was a document the retired `repo-docs` had the hub point to.
- Layer: one file of context that primer's `local` profile gives each session at its start, kept outside the repository.
- Manifest: `audit-manifest.json`, the file a loop run writes that lists its bundles, tickets, checks and review results. The gate and the audit take it as input. Under Development the word means a plugin's `plugin.json`.
- Reading block: the few lines a loop, gate, audit or review run prints before it does anything, saying how it read your request.
- Record: the folder under `.reimagine/` that a loop or gate run keeps for its branch, never committed. A later run on the same branch reads it and continues.
- Risk floor: the loop's rule that a change to auth, permissions, a schema or migration, row-level security, data access or a public API is reviewed at effort `high` or above, whatever the request says.
- Slice: one part of a loop run's plan with its own files, built by one subagent and given a review of its own.
- Store: the folder where primer's `local` profile keeps the layers and what goes with them, by default under your config folder.
- Verdict: the state a gate run ends in, such as `pass`. The audit's report gives a verdict of its own.

## Propose a change

To propose a change to a plugin, open an issue on this repository. For a house rule, take the `Recommended` section of the feedback log entry that led to it, read the observations it recommends for the house rules, and take out any repository name or path before you paste them. Nothing is sent for you, and the plugins ship no telemetry.

## Development

Node 22 or later, no dependencies. `npm test` runs the suites under `tests/`; `npm run lint` runs the repository rules in `tools/lint.mjs`. CI runs both on ubuntu, macOS and Windows, runs the audit's awk suites again under mawk, and validates every manifest with a pinned Claude Code version.

`npm run eval` runs the eval cases under `tests/evals/` with the host's `claude plugin eval`, two runs per case with and without the plugin, locally and never in CI; it needs Claude Code with that command, a login, and git 2.31 or later, and its results land in the ignored `tests/evals/results/`.

Design documents, in reading order: `docs/requirements.md`, `docs/architecture.md`, `docs/decisions.md`, `docs/acceptance.md`.

Releases are per plugin, in this order: `node tools/release.mjs <plugin> <version>`, then a heading `## <plugin> <version> - <date>` in `CHANGELOG.md`, then `claude plugin tag --push plugins/<plugin>`, which creates `<plugin>--v<version>`. Lint requires the heading only once the tag exists. `npm run eval` is no step of a release: item 38 of `docs/acceptance.md` says when it is due, and its scores are recorded there.

## License

Apache-2.0. See `LICENSE`.
