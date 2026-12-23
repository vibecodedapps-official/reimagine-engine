# rules

House rules for Claude Code sessions, which say when a session asks first, how it tests and when work is done: one block in your `CLAUDE.md`, kept current by a script, plus the Concise Plain output style, a handoff prompt skill, a check on drafts written for other people and a skill for documents other people read.

## What it installs

- The house rules block, in `$CLAUDE_CONFIG_DIR/CLAUDE.md` when that variable is set, else `~/.claude/CLAUDE.md`. Nothing is written until you answer yes to a diff.
- The output style `rules:Concise Plain`.
- A chat block, in `chat/instructions.md` inside the plugin. It is for pasting into a chat product's custom instructions. Nothing installs it.
- The skill `/rules:handoff-prompt`, which also answers a plain request for a handoff prompt. It writes a prompt that carries this session's work to a later one, from a summary of a discussion or a single idea, for you to paste. It writes no file.
- The skill `/rules:draft`, which a session reaches on its own when it writes a message for someone else. It settles who reads the message before the first draft. Where neither you nor the thread names a reader, a ticket or a bug report is written for a reader who does not open the code. It checks each version of the finished draft before it is shown or published: it strikes detail that reader will not use, puts a reported result first, verifies what the draft states, and keeps its notes for you outside the draft.
- The skill `/rules:document`, which a session reaches on its own when it writes, shortens or revises a document other people will read, such as a reference, a guide, a README, a changelog, a slide deck or a script to be read aloud. It settles the reader, what they come to do and a length budget before the first draft, and asks you once for what it cannot find. Before it shows a new document, a cut or a rewrite, it launches an agent as a separate reader, which reads the new text with nothing else of the session and compares a cut with the text as it stood. It gives you the measured length against the budget.
- The outbound check, a hook that denies a commit, a push or a forge post holding a string you listed. A forge is a site that hosts repositories with their pull requests and tickets. It does nothing until the list exists (see Outbound check).

The plugin never edits `settings.json`.

## Requirements

Node 22 or later.

## Install

```
/plugin marketplace add vibecodedapps-official/reimagine-engine
/plugin install rules@reimagine-engine
```

After an update of the plugin, run `/reload-plugins` in every session that was open during it, or start those sessions again. Such a session still names the folder of the version it started with, and once that folder is gone none of the plugin's hooks run in it, the outbound check among them.

## Use

Run `/rules` (also reachable as `/rules:rules`). It shows the change as a diff and asks before it writes. Once per change. Only the change you were shown is written: where another session planned a change after it, your yes is refused and you run `/rules` again.

- `/rules`: add the block, or update it when the plugin's rules are newer.
- `/rules --remove`: take the block out.
- `/rules --decline`: keep the file as it is, and stop the startup notice for the current text.
- `/rules --adopt`: move rules you already have in the file into the block, so they are not duplicated.
- `/rules --options core,windows`: pick which parts go in the block. `core` is always included. `windows` is offered only on Windows.
- `/rules --adopt --options core`: both at once, in either order.

Any other argument is refused, and nothing runs.

Ask for a handoff prompt, or run `/rules:handoff-prompt`, for a prompt that carries this session's work to a later session, from a summary or a single idea, in one block for you to paste; it states what was settled and what is open as you left it, suggests nothing, and writes no file.

A draft for someone else, such as a reply, a ticket comment or an email, is checked by `/rules:draft`, each version before it is shown or published, with a diagram or table sent with it.

The notes beside a draft name the reader it was written for, and say where a rule of your project and a line of the check or of the style's Drafts section differ, and which one the draft followed. Messages that go out together are also read as a set: where each reader can open the others, a fact they share is stated once. A bug report ends with the place of a traced fault in the code, in a line of its own for whoever fixes it.

An email draft, or a draft with a table for a chat, is one HTML file in the scratch directory the house rules name, ready to open in a browser and paste, and the reply shows its text.

## Feedback log

The house rules have every session log what it learned about its rules and context: a rule or fact that was missing, a rule that was loaded and missed, and a rule that visibly worked. Each entry names the repository the session worked in, goes in a file named for the date in `feedback/` in the host's user config folder, which for Claude Code is `$CLAUDE_CONFIG_DIR`, else `~/.claude`, and ends with a `Recommended` section. Where loaded context names a log for these entries, the entry goes there instead. The session changes no rule to fix what it logged unless you ask.

A subagent writes no entry: it gives it in its reply, and the session that launched it appends it, since a subagent does not hold the context that names the log.

That directory is outside every repository, so a session in the default permission mode asks before its first write there. Under `~/.claude` it is a path the host protects: an allow rule in a settings file does not pre-approve the write, the prompt can offer to allow edits in that folder for the session, and the `dontAsk` mode denies the write. Under a config folder of another name, an `Edit` rule for the directory is yours to add. The plugin ships no reader of the logs: they are yours to read.

## Outbound check

A hook runs before each Bash, PowerShell and MCP tool call and denies a commit, a push or a forge post whose text holds a string you listed. It is off until the list exists: `rules-outbound.txt` under `$CLAUDE_CONFIG_DIR`, else under `~/.claude`. `/rules` offers to write it with starter lines; you can also write it yourself. The list belongs to one config folder: a session started under another `CLAUDE_CONFIG_DIR` reads the list of that folder, and is not checked until that folder has one.

- One string per line, matched as a whole word with case ignored. Blank lines and lines that start with `#` are ignored.
- `allow: <phrase>` takes the phrase out of the text before the search, so a team that tracks `CLAUDE.md` can list `claude` and allow `CLAUDE.md`.
- `allow in <folder>: <phrase>` does the same for one plain `git commit` or `git push` made in one folder, so one checkout can hold a string that every other repository is still checked for. The folder is an absolute path, `~` or a path that starts with `~/`. The call is `git` alone, with `-C <folder>` or one `cd <folder> &&` before it, in plain characters: printable ASCII and line breaks, with no second command, pipe, `$`, backtick, `%`, brace or here-document, and no double quote inside a word. A message that holds any of those goes in a file, with `-F`.
- The call's folder is the last one it names, else the folder it runs in, and the phrase is allowed where that is the line's folder or under it, links followed. A folder the call names exists and is written whole, from the drive or the root, with no `..`, `*`, `?` or `[`. The folder is matched by its path, so a worktree or a repository nested there is inside it, whatever repository its commits go to, and a push from the folder is allowed whatever remote it goes to.
- An `allow in` line frees nothing in any other command, a `gh`, `az` or `glab` call, a command that holds a `post:` phrase, an MCP call and a push with `--exec` or `--receive-pack` among them, so a pull request's title and body are checked as before, and nothing while `GIT_DIR` or another variable that moves git's folders or settings is set for the hook. A denial of such a command sent from the folder says to send the commit or the push alone, with its message in a file. Like the rest of the check, the line reads the commands a session sends in ordinary work; it is no guard against a command built to pass it.
- `post: <phrase>` has any command that holds the phrase read as a forge post, so a script or a `curl` call that posts for you is checked: `post: tools/send.mjs`. Case and the direction of a slash do not count. The whole command is searched, so a script under a folder whose name holds a listed string needs an `allow:` line for that folder.
- `check: diff` also reads the added lines of the commits a push sends, and the names of the files they add, a renamed file's new name among them. A merge is read as git's combined diff, so a line counts as added where every parent lacks it, and a file only the merge adds is named. It is off by default.
- The starter lines deny a commit or a pull request body that carries the host's default attribution, since its trailer names the model and its pull request line names the host. The `attribution` setting, with `commit` and `pr` empty, is documented to hide both. Three starter lines allow the host's scratch folder by its path, `Temp/claude/`, `Temp\claude\` and `tmp/claude/`: a `gh` or `az` call that names a file there was denied for the folder's name. A list that exists takes them by hand.

A denial names the string, where it was found and the list file, and for a command the words that made it a post; a text that trips it and posts nothing can be written with a file tool, which the hook does not read.

Not read at all are two kinds of call that only read. One is a plain `git` call through the Bash tool, such as `git log`, `git grep` or `git show`. The other is a plain search with `rg`, `grep`, `egrep`, `fgrep` or `findstr`, or under PowerShell with `Select-String` or `findstr`.

Such a call is read as before where it holds a second command, a pipe, a backtick, `%`, a brace or a line break. The same holds for a `$` outside single quotes, a word that starts with `*`, `?` or `[`, two slashes in a row, and a `post:` phrase. It is also read where `rg` or `grep` gets an option outside a list of common ones, or `git` gets one that names a program or an output file.

### What is read

- At a `git commit`, `git merge` or `git tag`, and at any `gh`, `az` or `glab` call or command that holds a `post:` phrase: the whole command, with each file it names as a message or a body, `$(cat <file>)` and a `<` redirect included.
- At a command that holds the words `git` and `push`: the messages of the commits on any local branch that no remote-tracking branch holds yet, so a commit on a branch you are not pushing is denied too. `git` does not count as part of a path, as in `.git` or `~/git/app`, and `git stash push` is no push, nor is a plain `git stash` call. Under Bash a backslash and a line break join a line before the words are looked for.
- At a plain `git push` also: its own words, the commits of a tag it names and the name of the branch you are on, so a listed string in a refspec or a branch name is denied as well.
- At a plain `git push` also: the commit that the source of a refspec names by a ref, an id or a pattern such as `refs/tmp/*`, as one more tip. With `--mirror`, or in a push of more than 64 words or 4,000 characters, every ref is read. The word after `-o` or `--push-option` is read as a source too, so a push can be denied for a listed string in a commit it does not send.
- A file named with `=`: after `--file`, `--body-file`, `--notes-file` and `--input` always, and after `-F` where a file of that name is there, since it may be a field. A value with `=` stays in the searched command. `-F` also counts behind one to three lower-case letters of a cluster, as `-qF msg.txt`, `-qFmsg.txt` or `-qF=msg.txt`, where git takes the `=` as part of the file's name; the word after a cluster stays in the searched command too, since it may be text joined to `-m`, as in `-mF./notes.txt`, which bash hands on in one word.
- A file named in the .NET calls `[IO.File]::ReadAllText(`, `ReadAllLines(` and `ReadLines(`, with `System.` before `IO` or not, as the first argument. The path stays in the searched command, since after `--%` PowerShell hands the rest of the line on as typed, so a call there, as in `git commit --% -m [IO.File]::ReadAllText('notes.txt')`, is the message.
- Under PowerShell, a path in single quotes with a doubled quote inside, as `'O''Brien.txt'`, is read as PowerShell reads it and also as Bash would.
- A named file saved as UTF-16 with a byte order mark, as a redirect in Windows PowerShell saves one, is read as such and searched as UTF-8 too.
- A file that a quoted message only names, after `cat`, `gc`, `type`, `Get-Content`, `@`, a cluster's `-F` or a .NET call, is read too, so the commit is denied for a listed string in that file.
- At an MCP tool call: every string value the tool is given.

A command is taken for a commit, a merge or a tag where one of its lines holds `git` and that word, or where it holds both anywhere and a `$` or the word `xargs`, and for a forge call where it holds `gh`, `az` or `glab` as a word, so a command that only writes a local file is read too when its text does.

### Files a post names

- In a command that holds a `post:` phrase a file is also read after any other option whose name holds `file`, with one dash or two and a space, `=` or `:` before the value, as in `--file-path <file>` or `-DescriptionFile:<file>`.
- Not read are `-File` with a `.ps1` value, which names a script to run, an option whose name starts with `out`, `output` or `log` directly followed by `file`, which writes a file, as `--output-file` or `-OutFile`, and one whose name ends in `name` or `names`, which takes text that is searched.
- A message file named after `-F`, `--file`, `--body-file`, `--notes-file` or `--input` that cannot be read, or a diff that cannot be read, gives a warning and the call goes ahead.
- A diff git gives as binary cannot be read: the warning then names a binary file, unless the file is only removed. The push goes ahead, since such a file is not text the check can search.
- A file after `-F` behind other letters of a cluster, as `-qF`, and one named with `=` after `-F` give no warning when they are missing.

### Folders and paths

- A push is read in the call's folder and in each folder the command names after `cd`, `-C`, `Set-Location`, `pushd` or `Push-Location`.
- A folder or a file may be written through a variable of the environment the session started with: `$NAME` or `${NAME}` in Bash, `$env:NAME` or `${env:NAME}` in PowerShell. The path may be typed as a quoted part with more after it, as in `"$NAME"/repo`.
- A push in a command that names a folder the hook cannot find is denied, so name the folder by a path that exists when the command is typed: not through a variable the command sets or a command in `$( )`, and not a folder the same command makes.
- A path the hook resolved to a file or a folder is not searched where it stands outside a quoted string and on the command's first line, with no `$`, backtick or typographic quote before it, since it stays on your machine. The path of an `@<file>`, a value with `=`, the word after a cluster's `-F` and the path in a .NET call stay in the searched command.
- The same holds for the script that `node` runs and for a path given to a git `-c` key, where they exist, so a run of a plugin's own script from a folder whose name holds a listed string is not denied for its path.
- Inside a string or on a later line a path is searched like any other text, and there an `allow:` line for the folder's name helps.

### Time limits

- The hook has 60 seconds, and its `git` calls and the search of what they return share 45 of them; a push whose commits cannot be read in that time is denied and can be run again.
- A command the hook cannot read to its end, in 50 seconds or because of an error of its own, is denied whatever it holds, and so is an MCP call it cannot read: send it as shorter commands, or in smaller calls.

### A push and another call in one command, with `check: diff`

With `check: diff`, a command that holds the words `git` and `push` is denied unless it is one plain git call, after the commits already there are read. A commit that the same command makes, by a commit, a merge, a pull or a script, is not there to read before the command runs. Send the push as a command of its own.

- A plain call is `git` or `git.exe` by that name, with no other program, assignment or second command around it. Before the subcommand only `-C <folder>`, `--no-pager`, `-P` and `--no-optional-locks` may stand, so `git -c` is no plain call.
- One `cd <folder> &&` may come first and `2>&1` may end it: `cd repo && git push`, `git -C repo push` and `git push 2>&1` are read and pass.
- A pipe, a redirect, `;`, `&&`, a `$`, a backtick, a comment, a continued line or a here-document makes the command no plain call, so `git pull --ff-only && git push`, `git push | tail -3` and PowerShell's `git push; $LASTEXITCODE` are denied.
- Quoted text counts as the shell reads it: `git commit -m "fix push retry"` and `git log --grep push` are plain calls and pass, while `git add . && git commit -m "fix push retry"` is denied.
- The words count in any command, so a search or a forge call whose text holds both, as `rg "git push" docs`, is denied too. Keep the two words out of other commands; a text that holds them and is only written to a file goes through a file tool.
- Without `check: diff` none of these is denied for its form. A command that holds both words has its commits read; one that is no plain call also has the whole command read as the words of a push, less the folders and files the hook resolved, with every tag and the name of its branch read, while a plain `git push` has its own words, the tags it names and the name of its branch read.

### When the hook cannot read

- A list file that is there and cannot be read, as when another program holds it, denies a shell command that commits, pushes or posts until it can be read; an MCP call is not denied. A missing list still turns the check off.
- A push from a repository whose commits git cannot read, for a reason other than time, is denied, and the reason says `git log` failed there; run it in that folder to see why. A folder that is no repository is passed over.
- While the hook's process cannot start git, every command that holds the words `git` and `push` is denied, a push or not, and the reason says so; run it again once git can be started.

### Not covered

- A commit, push or post made by a script the session runs, though a commit made that way is still read at a typed push, and a `post:` line has the script's command and the files it names read, not a text the script builds or reads by itself.
- A push or a `git` whose word the shell builds, as `g"it" pu\sh` or a program held in a variable, and a push through an alias set in an earlier call, whose command holds no `push`.
- Without `check: diff`, a commit and a push typed in one call, where only the command and the files it names are read.
- A message read from a file by a command other than `cat`, `Get-Content`, `gc`, `type`, a redirect or one of the .NET calls `[IO.File]::ReadAllText(`, `ReadAllLines(` and `ReadLines(`, as `head`, `sed` or `Select-String`, and a .NET read whose first argument is an expression.
- A push source in a command that is no plain call, or one git takes from its configuration, as `remote.<name>.push` or `remote.<name>.mirror`, or one whose name holds a letter outside ASCII or is 256 characters or longer.
- An option of a push written in quotes, as `'--mirror'`, which is not seen as that option.
- `-F` or a joined message behind four or more letters of a cluster.
- A file saved as UTF-16 with no byte order mark.
- A redirect whose `<` is escaped, as in `-m \<notes.txt`: the shell hands on `<notes.txt` as text, and the check reads it as a file where one is there and leaves its path out of the search.
- A file option the shell makes from a quoted or escaped word, as `"-Fmsg.txt"` or `\-Fmsg.txt`.
- In Windows PowerShell 5.1, an option that follows a quote inside a quoted text the shell splits, as `-m 'x y" "-Fmsg.txt'`, which git gets as `-m "x y"` and `-Fmsg.txt`.
- A joined `-F<file>` directly after a quoted text that ends in `-F`, as `-m "x -F" -Fmsg.txt`.
- A long option cut short, as `--fil`.
- A `git` that is a batch file: cmd.exe parses the arguments again, and what it makes of them is not read.
- A PowerShell array given as a message, as `-m 'x', -F, msg.txt`, which reaches git as `-m x -F msg.txt`.
- A push from a folder the hook cannot find whose name stands inside a quoted string or after a line break in the command.
- A commit whose `git` and `commit` sit on two lines of one call with no `$` and no `xargs` in it, as with an alias defined there.
- Calls the host makes itself.
- A tag's message at a push.
- A commit another remote already holds.

A read through `gh` or an MCP tool whose text holds a listed string is denied too.

## What the block looks like

The block sits between two marker lines:

```
<!-- reimagine:house-rules begin version=<v> options=<list> join=<none|blank|newline> digest=<16 hex> -->
...the rules...
<!-- reimagine:house-rules end -->
```

Put your own lines outside the block, above the begin marker or below the end marker. If you edit inside the block, `/rules` sees it, shows you the difference, and leaves the block alone until you move your lines out.

## Backups

Before it changes an existing file, the script copies it to `<path>.reimagine-backup-<YYYYMMDDHHMMSS>`, with `-2`, `-3` and so on added where that name is taken.

## Startup notice

When the block in your file is older than the plugin's, a session start prints one line:

```
rules: the house rules in <path> are older than this plugin's; run /rules to update them
```

Run `/rules` to update, or `/rules --decline` to silence it for that text. A block that a newer version of the plugin wrote gives no notice, and `/rules` leaves it as it is.

## Output style

`/rules` ends by printing how to select the style and where the chat block is. Run:

```
/output-style rules:Concise Plain
```

Or run `/config` and choose Output style.

Either saves the choice in `.claude/settings.local.json` of the current project, so the style holds for that project only. To make it the default in every project, set `"outputStyle": "rules:Concise Plain"` in `settings.json` under `$CLAUDE_CONFIG_DIR`, else `~/.claude`. A project's own settings files take precedence over that value.

## Uninstall

1. Run `/rules --remove` to take the block out. It gives back the original bytes of the file, unless the block came from `/rules --adopt`: the rules adopt moved from your text go out with the block, and the backup made by that apply holds the file as it was. A file the plugin created is deleted, unless you added text to it.
2. Run `/plugin uninstall rules@reimagine-engine`.

## License

Apache-2.0. See `LICENSE`.
