# Shapes

This file gives the shape of each instruction file primer writes or checks, with its cap.

## Counting and caps

- Hub: 60 lines. Nested `CLAUDE.md`: 60 lines. Rule: 200 lines. `SKILL.md`: 150 lines. `docs/` pages: no cap.
- Nested `CLAUDE.md` and rule: also 40,000 characters. The host gives only the start of a nested `CLAUDE.md` or a rule with `paths` that is over that. The cap covers every rule, so a rule that gains `paths` is already within it.
- Count every line of the file, frontmatter and blank lines included. A last line without a newline counts.
- Split a file over its cap by topic into another file of the right shape. Never delete a real constraint to fit.

## Hub

The hub is the root `CLAUDE.md`, or the root `AGENTS.md` under the AGENTS.md section. It has these parts and nothing else:

```
<!-- primer -->
# <repository name>

<Two or three sentences on what the repository is.> Read `docs/<page>.md` before <kind of work>.

## Commands

- `<command>`: <what it checks>.

## Constraints

- <A hard constraint every task follows.>
```

- Line 1 is exactly the marker. The host strips it before the text reaches the session. It opts the repository in to the drift hook.
- The reading sentence appears only for a long document that no rule or skill covers. Write one sentence per document, naming the file and the condition.
- List a command only when a manifest, build file, script or workflow holds it. List a constraint only when the repository states or enforces it.
- Nothing for people goes in the hub. No `@path` import appears in it, since an import there loads at launch, except the one-line `@AGENTS.md` file of the AGENTS.md section.

The drift hook checks the opening paragraph, which runs from the `# ` heading to the first `## ` line. It checks each backticked token there that holds a `/` or ends in `.md`, unless it holds a space, `<`, `>`, `*`, `{` or `?`. Each checked token must name an existing path, spelled exactly as written, case included. It skips a token that starts with `~`, `/` or a drive letter, or that is a URL. It skips one that does not end in `.md` and whose first segment is no top-level entry of the repository, as with the branch `origin/main`. So:

- Put a placeholder in angle brackets, as in `plugins/<name>/`. The hook skips a token with `<`.
- Write a glob with its `*`.

## Nested CLAUDE.md

A subdirectory gets its own `CLAUDE.md` when its subtree has its own build and checks.

```
# <subtree>

<One or two sentences on what the subtree is.>

## Commands

- `<command>`: <what it checks>.

## Constraints

- <A hard constraint for work in this subtree.>
```

- The cap is 60 lines and 40,000 characters. There is no marker.
- The host loads the file when a file under its directory is read or edited. The drift hook names it for a recheck when a commit touches files under it.
- A `.claude/CLAUDE.md` is not a nested file. Adopt merges it into the hub.

## Rules

A rule is `.claude/rules/<topic>.md`, at most 200 lines and 40,000 characters, in declarative prose.

- A rule without frontmatter loads in every session, so keep these few. Write one only for a convention every task needs that is too long for one constraint bullet.
- A rule with `paths` loads when a matching file is touched. Use the template:

```
---
paths:
  - "src/api/**/*.ts"
  - "*.sql"
---
# <Topic>

<The convention for these files, in declarative prose.>
```

- Write `paths` as a YAML block list of quoted globs. The host also reads a comma-separated string, such as `paths: "src/**/*.ts, *.sql"`. Keep that form where a file has it. The host cannot read any other value.
- A glob without a `/` matches at every depth. Brace groups such as `src/**/*.{ts,tsx}` are allowed.
- A `[` starts a bracket expression, so `app/[slug]/**` does not name a directory called `[slug]`. Write a literal bracket with a backslash, in single quotes: `'app/\[slug\]/**'`.
- Every glob must match a tracked file when the rule is committed. Scope follows the tasks the rule governs, not the paths it mentions.

## Skills

A skill is `.claude/skills/<name>/SKILL.md`, at most 150 lines.

```
---
name: <name>
description: <Trigger phrases first.> <What it does, in one sentence.>
---
# <name>

Done when <one sentence>.

1. <One action>: `<command>`. The output shows <what>.
2. <One action>: `<command>`. The output shows <what>.

## Checks

- `<command>`: <what passing shows>.

## Report

<What to tell the user when it ends.>
```

- Every `SKILL.md` needs a `description`. The drift hook denies a commit without one.
- A written `description` holds no `<` or `>`: the skill list shows them as `&lt;` and `&gt;`, so write a placeholder as `[name]`.
- Add `disable-model-invocation: true` when the procedure publishes, deploys, pushes or touches a live system. No session sees that skill's description, so a line of the hub or the layer names its file and says when it applies.
- Add `paths`, in the form a rule uses, when the skill belongs to one area. The skill stays hidden until a matching file is touched.
- Add `allowed-tools` only for read-only commands the skill runs in the turn that invokes it. The grant clears at the user's next message, so it does not cover a command run after a reply. A grant that lasts the session is a permission allow rule in the user's settings, which primer never writes. An entry's `*` admits any option, so the list names no command with an option that writes a file or runs a program, such as `git diff`, `git log`, `git show` or `git grep`, and no entry has a `*` before its end.
- Name a fact that the hub or a rule holds by its file. Do not repeat it.
- Move a reference longer than a screen into a supporting file beside `SKILL.md`. Name it from the body and say when to read it.

## README.md

`README.md` is for people only. Move agent content out of it, and split a long one into `docs/` pages it links.

## AGENTS.md

- A repository that keeps a root `AGENTS.md` uses it as the hub, with the three parts of the Hub section. Write no `CLAUDE.md`.
- Say once in the reply that the host reads a root `AGENTS.md` directly from Claude Code 2.1.277, and that an older session needs a `CLAUDE.md` holding exactly `@AGENTS.md`.
- Keep and follow a root `CLAUDE.md` that is exactly `@AGENTS.md` plus at most one newline.
- When a root `CLAUDE.local.md` exists, the host does not read `AGENTS.md`. The plan proposes the one-line `CLAUDE.md` and writes it on the yes.
- A nested `AGENTS.md` stays where it is and is listed. Never move it. Where a root `CLAUDE.md` exists or the plan writes one, the hub or the one-line file, the host does not read a nested `AGENTS.md`. The plan says so and proposes, beside each one whose directory has no `CLAUDE.md`, a `CLAUDE.md` holding exactly `@AGENTS.md`. That file takes none of the Nested CLAUDE.md shape.
- A one-line file reaches only a session started in its directory or above it. Below it, the host follows the import only once the user approves a dialog, and a session without a terminal never does. A nested `CLAUDE.md` under an `AGENTS.md` hub takes the hub from a session started in its subtree. Where the plan writes or keeps either, it says so and names the host's Project instructions setting, `claude-md-and-agents-md` in `/config`, which reads both files and which each user sets for themselves. Never write it.
- Rules and skills are Claude-only files. A repository shared with other tools keeps its shared facts in `AGENTS.md`.

## Imports, prose and history

- A rule or skill never imports, because the host does not expand `@path` inside `.claude/rules/`. To send the reader to a `docs/` file, name it in words and say when to read it.
- Report an import of a file git does not track, or of a file outside the repository, and leave it alone.
- Every instruction file is declarative prose. Never reword a dated or historical entry. Append a correction.
- Delete no real constraint to shorten a file. Repair inbound links in the same change as a move.
