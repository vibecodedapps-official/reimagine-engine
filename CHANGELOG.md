# Changelog

<!-- Reader: a user of a plugin, deciding whether to update. They come to see what a release changes for them. For whoever writes an entry: a release gets a heading "## <plugin> <version> - <date>", newest first; from 2026-12-11 on a release holds only bullets, each one idea in sentences of at most 25 words and at most 120 words in all, under "### Added", "### Changed", "### Fixed", "### Removed" or "### Moved", and the failure behind a change goes to its decision in docs/decisions.md. -->

One changelog for the suite. Each plugin releases on its own line, newest first. An entry says what the release changes for you. A release before 2026-12-11 also says why, at more length.

## primer 0.4.1 - 2026-12-22

### Added

- `measure` takes `--with <file> <layer>` once for each layer that changes, and prints each size with all of them in place (decision 522).

### Changed

- A new fold of a rule counts its failures from none. The listing gives the older ones as `failed earlier` (decision 522).

### Fixed

- Two ledger writes at the same time no longer lose a line, and two review stamps no longer lose one. A write waits for the other, and where it cannot it writes nothing and says so (decision 522).
- The ledger's `--place` takes a place as its own listing prints it. It refuses a path that names two different files (decision 522).
- `/primer refactor` sends each of its script calls as a command of its own (decision 522).

## loop 0.3.2 - 2026-12-22

### Changed

- The plan now gives, for each name it cites as existing in the code or in a library, the search that found its definition (decision 523).

## rules 0.3.2 - 2026-12-22

### Changed

- The outbound check no longer reads a call that only reads. One kind is a plain `git` call of `status`, `log`, `show`, `diff`, `grep`, `blame`, `ls-files`, `rev-parse`, `rev-list` or `cat-file`, through the Bash tool. The other is a plain search with `rg`, `grep`, `egrep`, `fgrep`, `findstr` or `Select-String`. Before, such a call was denied where it held a listed string beside a word the check reads for (decision 525).
- With `check: diff`, a plain search that quotes the push words is no longer denied (decision 525).

## audit 0.2.2 - 2026-12-22

### Changed

- A change that only adds text to a ticket's formatted description or criteria is now drafted as a comment with the added sentence. The field is left as it is (decision 524).

## loop 0.3.1 - 2026-12-22

### Added

- `check timeout <n> minutes` in the request sets how long each check may run. A run that ends `blocked` on that time gives the request to run again (decision 520).
- The plan reviewer now names who writes each column or key that a change reads, and in what form (decision 520).
- The search for tests of a behavior the change removes now covers a test repository your instruction files name, where it is on disk. A stale test there is listed before merging (decision 520).
- Each plan review request is kept in the record, so a later run keeps its focus (decision 520).

### Changed

- A numbered question at the plan confirmation may now show the run's pick, marked as a recommendation. `<k>: as recommended` takes it, and an answer that is a question is asked again once (decision 519).
- When the third plan review round finds a gap and the run applies it, one confirming round now runs. Before, the run ended `blocked` there (decision 519).
- A defect already in code that a slice rewrites is now fixed by the run, with a test, and named in the pull request. Where the right behavior is your call, the code keeps it and the report puts it to you (decision 519).

### Fixed

- The budget estimate now counts the calls that show a parallel slice's tests failing (decision 520).
- Briefs now name each file that a hook or a loaded skill gives as the source of its rules (decision 520).
- A document that a slice commits no longer holds the run's own slice names or numbering (decision 520).
- A floored run now takes its consult before its branch is made, and where a change you describe raises the risk floor (decision 521).

## primer 0.4.0 - 2026-12-22

### Added

- `/primer refactor` reads everything a session in a repository receives and says whether it is off. It runs only when you name it, and it writes nothing before your yes (decision 518).
- Its report gives each finding with its file, line and confidence, then one verdict: `no action`, `fix`, `refactor` or `elsewhere`. Most runs end in `no action`.
- The notes listing of a review now gives the lines and bytes of `MEMORY.md`.

## loop 0.3.0 - 2026-12-22

### Changed

- With no effort word, each subagent the run starts now gets `medium` effort. A floored run still raises its reviewers to `high`, and the stand-in review keeps the review's level (decision 515).
- A small run now has no plan review, and the report says so. It is a first run with one slice of at most three files, among other limits (decision 516).
- With no effort word, the plan reviewer of a large run now gets `high` effort (decision 516).
- A run can now consult `fable` on a risky plan, a fault earlier fixes left, or an upheld objection. It takes at most two a run, or three on an upheld objection, and approves nothing (decision 517).

## gate 0.2.1 - 2026-12-22

### Changed

- The readers and implementers a gate run starts now get `medium` effort, whatever level your session runs at (decision 515).

## audit 0.2.1 - 2026-12-22

### Changed

- Each audit agent now runs at `medium` effort, whatever level your session runs at. Your effort hint still sets the tier (decision 515).

## rules 0.3.1 - 2026-12-21

### Changed

- A subagent stops before an ask-first action and returns it to the session that launched it. An approval for such an action does not hold when that session passes it on (decision 512).
- A session that builds an artifact it will revise now saves what generates it as files, with the input, before the first showing (decision 513).
- A closed ticket now backs a claim of fixed, delivered or possible only after a read of what is still open on that topic. The session names any part still undone (decision 513).
- The `document` skill now also loads for a slide deck or a script to be read aloud. For a presented document it settles the setting, whether the presenter can point at the screen, and the register of the script (decision 514).
- The `document` skill keeps what the document was asked to hold as a list and checks each cut against it. A date says whether it is a commitment or a target. Its separate reader also lists figures, dates or statements that disagree (decision 514).
- The `draft` skill no longer says it narrows the style's rule on whole drafts, since the style states that rule itself (decision 514).

## rules 0.3.0 - 2026-12-21

### Changed

- On a repository only you can push to, your word to ship a piece of work now stands for the asks that follow it. It covers marking the pull request ready, the merge, the tag, the install update and removing what the session made. The session still asks where a merge or tag deploys, uploads to a registry or messages people, and at any failed condition (decision 510).
- Once the work is delivered, or when you say to wrap up, the session decides each open item itself and notes the pick. It asks only what a rule has it ask, in one batch (decision 511).
- Concise Plain 4.31: an open item that needs no answer is listed once with its pick and noted in a file. Later replies give the count and the file. An unanswered ask is still listed again (decision 511).

### Removed

- The `refactor` skill is retired, so `/rules:refactor` is gone (decision 509).

## primer 0.3.0 - 2026-12-21

### Removed

- The `fold` and `research` skills and the `reader` agent are retired, so `/primer:fold` and `/primer:research` are gone (decision 509).

## loop 0.2.4 - 2026-12-16

### Changed

- The plan reviewer confirms from the code each statement a plan makes of how a test behaves without the change it guards (decision 507).
- Before it creates or switches to its branch, the run notes the branch or commit your checkout held. The report names it under Where the work is, or in the Log on `done` or `plan-only` (decision 507).
- After the report of a run with a caller, the caller's later steps build or publish what the run left only once you ask (decision 508).

### Fixed

- The `steps.json` example shows a slice built and not committed, with `files` as a map from path to hash, and a later step's `head`.

## loop 0.2.3 - 2026-12-15

### Changed

- A run that is one step of a skill or an instruction file, with steps after it, records that caller. The report names it, and the caller's later steps follow the report (decision 501).
- After a compaction the run reads its caller's file again. A run that has ended starts no step again.
- The roles table names the reads that can go to a reader, such as a search for places of use (decision 502).
- The pull request body's Related pull requests reads "none opened with this change" in a single-repository run (decision 503).
- The plan reviewer confirms that each name, file and line an open slice cites is there as cited.
- A test a slice adds takes input that is valid but for what its change checks.
- The implementer names the assertion a test failed on with the change undone, and the slice checks read it.
- The record says that `running` shows no live run to a reader outside a run.

## primer 0.2.2 - 2026-12-15

### Changed

- After a review, one new feedback entry stays silent only when its log is named for that review's day, or for no day (decision 504).
- An entry in a log of another day makes the notice. This starts with the first review after the update.
- A fold into a file tracked by the repository that holds the store, or the machine's directory, needs no `--commit`. A linked worktree counts as its repository (decision 505).

### Fixed

- The search before a proposal covers a store that an exclude file hides from a content search (decision 506).

## loop 0.2.2 - 2026-12-14

### Changed

- The credentials question takes `none` when no listed line holds a credential. The run goes on as after `keep`, and the record names each line (decision 494).
- A context file is scanned for credentials as a file input is. `drop` does not change the file itself, and the question says so.
- The run writes text into a file under the record's `scratch/` with the file tools.
- A refused shell write of text into a record file the file tools write no longer ends the run `blocked`. The run writes the text with those tools (decision 500).
- A new Azure DevOps item's text goes in the field its type holds text in, such as a Bug's repro steps. An instruction file's line or an `instructions` entry names that field. Without one, the run takes the field the source ticket uses (decision 496).
- Each slice of a plan lists the places that use a function, type or name it changes, and what happens to each (decision 497).

### Fixed

- The rule on the run budget names the one thing that changes it after preflight: your answer at the plan confirmation (decision 495).
- `stopped` says what it means on a continued branch: the branch holds no edit or commit of the run.

## rules 0.2.3 - 2026-12-14

### Changed

- The document skill's reader step ends at a read that lists nothing but what the fixes meant to change (decision 498).
- The step also ends at the third read before one showing. The notes beside the document then name the fixes no read saw.
- The text sent to a reader stays as it is until the report is in.
- When a turn holds more drafts than one message shows whole, the output style shows whole those it asks approval for. It names the files holding the rest (decision 499).
- The output style is at version 4.30.

## rules 0.2.2 - 2026-12-13

### Changed

- A brief says whether scratch files are allowed, and a pipeline's temporary files count as writes (decision 490).
- A brief for work in another repository names that repository's instruction files and the files its loaded context comes from.
- A brief that bars a folder says whether a plugin's own folder is exempt, and what to do with output the host saves there. Where the brief is silent, the subagent leaves that output unread and says so.
- A fix widened to a neighbor of what it fixed gets the same proof as the fix.
- A credential stays out of files and tool output whether it is encoded or not.
- In prose for an agent, a condition too long to share a sentence with its rule gets its own sentence.
- A list given as complete says whether its search covered hidden and ignored files.
- The draft check reads side by side each pair of sentences that tell the reader about the same thing.
- The draft check verifies a claim taken from the session's own brief or prompt.
- For a batch of drafts of a kind you have not accepted, the session shows one first. It writes the rest once you accept the form.
- A turn with more drafts than one message can show whole shows those it asks you to approve. It names the files that hold the rest.
- The document skill sends each place a fix changed to a reader once more.
- A hook's denial of a call that only reads local files no longer stops the work, where nothing later in the task rests on the result. The session drops the call and names it in its next reply, with what it left unchecked (decision 493).

## primer 0.2.1 - 2026-12-13

### Changed

- `ledger.mjs --unread` prints a `for:` line with the repository's root, and `--reviewed` takes that root after `--for` (decision 492).
- The README says that a subagent gets the layers of the folder it starts in.

### Fixed

- `ledger.mjs --reviewed` refuses a call from another repository's folder. It used to mark that repository's feedback entries read.
- `ledger.mjs --reviewed` with no `--for` is refused.

## loop 0.2.1 - 2026-12-13

### Changed

- A file the request names as context to read first is a context file and no ticket. Every brief and review request names it (decision 491).
- The slice review and the final review read each changed line against the context files. A breach is fixed as a breach of an instruction file is.
- The plan reviewer's reply names the instruction sources it read, and the run reads any source it left out.
- A slice fix that changes behavior a document states has the document updated in the same round, or read at the final review.
- A data file added for a test that no run showed is read by a separate agent against the validation the file enters.
- The record logs each agent call when it is made, with its role, model and effort.
- The implementer brief says to print no credential, encoded or not.

## rules 0.2.1 - 2026-12-12

### Changed

- A summary of the session counts as an earlier read, not as a check of the thing itself (decision 488).
- Before a session reports done on work that had an approved plan, it reads the approved plan and the change again.
- A report on such work says what the change contradicts, did another way or leaves undone, and what the plan set aside.
- A session says it wrote or changed a thing only where a diff or a call of the session shows it.
- A report that cites a review says what the review was asked to look for.
- A complete list in a plan or a report says what was searched.
- What a change reaches is such a list, and so is a claim that a change leaves something unaffected.

## rules 0.2.0 - 2026-12-12

### Changed

- The house rules item on prose written for an agent becomes three items (decision 487).
- Prose written for an agent now has two readers: the agent that follows it and the person who reviews it. Each rule is one plain sentence with its reason.
- A rule written for a failure first widens or replaces the rule that covers the case, rather than adding a narrow one.
- Work that must be exact goes in a script with a test. The prose says when to run the script and what to do with its result.
- Concise Plain 4.29 holds for every reply: one idea per sentence of at most 25 words, no semicolon, and a term defined where it first appears.
- A reply leaves out a restatement of a source it names, anything about the reply itself, and more than one sentence on what was not checked.
- `/rules:refactor` says what a finding under each new item looks like, and points to the host's prompt audit for whether text still fits current models.
- The text of the rules plugin is rewritten in plain sentences, with the condition first.

## review 0.2.0 - 2026-12-12

### Changed

- The skill text is rewritten in plain sentences, one idea each, with the condition first. What the plugin does is unchanged (decision 486).

### Removed

- The rule on where range-diff reads attributes ends the sentence that sets the option.

## gate 0.2.0 - 2026-12-12

### Changed

- The skill text is rewritten in plain sentences, one idea each, with the condition first. What the plugin does is unchanged (decision 486).

## loop 0.2.0 - 2026-12-12

### Changed

- The skill text is rewritten in plain sentences, one idea each, with the condition first. What the plugin does is unchanged (decision 486).

### Removed

- The record file states the slug collision once, not twice.
- The plan rule on an earlier change's debts and later fixes is one sentence.

## audit 0.2.0 - 2026-12-12

### Changed

- The skill text is rewritten in plain sentences, one idea each, with the condition first. What the plugin does is unchanged (decision 486).

### Removed

- The second-opinion stage no longer says it has no inline form, a form no version offers.
- The report plan no longer caps its steps at two to five.
- The act log no longer lists a `push` action, since act never pushes.

## guard 0.2.0 - 2026-12-12

### Changed

- The skill text is rewritten in plain sentences, one idea each, with the condition first. What the plugin does is unchanged (decision 486).

## primer 0.2.0 - 2026-12-12

### Changed

- The skill text is rewritten in plain sentences, one idea each, with the condition first. What the plugin does is unchanged (decision 486).

### Removed

- The hub says once that the mode is chosen from the files on disk.
- Research has one rule for printing a domain before its first fetch, for every way a page is found.
- Park and move drop a sentence that repeated what another rule already says.

## reimagine 0.2.0 - 2026-12-12

### Changed

- The skill text is rewritten in plain sentences, one idea each, with the condition first. What the plugin does is unchanged (decision 486).

## rules 0.1.74 - 2026-12-11

### Changed

- The draft check settles who reads a message before the first draft. Where neither you nor the thread names a reader, a ticket or a bug report is written for a reader who does not open the code. A pull request description or a review comment on code is written for one who does (decision 484).
- A message whose purpose is to report a result opens with it. Where, when and on which build the check ran goes in one last line, when the reader needs it.
- For a reader who does not open the code, a name from the code, the database or the pipeline becomes what the reader sees.
- What was not checked takes one sentence.
- A bug report ends with the place of a traced fault in the code, in a line of its own for whoever fixes it.
- Messages that go out together are read as a set. Where each reader can open the others, a fact they share is stated once.
- The notes beside a draft name the reader it was written for.
- The notes say where a project rule differs from the check or the style's Drafts section, and which one the draft followed.

## rules 0.1.73 - 2026-12-11

### Added

- The skill `/rules:document`, for a document other people will read. The session settles the reader and a length budget before the first draft. Before it shows a version, it checks the text itself and gives the measured length. For a new document or a cut it launches an agent as a separate reader. For a cut, that reader compares the new text with the text as it stood (decision 481).

## rules 0.1.72 - 2026-12-10

- Where a hook denies a shell call whose only effect would have been to put text the call carried into a local file, the same text is written with a file tool and the report names the call and the file, unless the hook's reason says the file or the text is not to be written; any other denial is still reported and waited on. A check of outgoing commands denied calls that only wrote local text, and the item had each of them stop the work for a question. The README's line on the check's reach no longer says to send a denied command through a file tool.

## rules 0.1.71 - 2026-12-10

- A subagent gives its feedback entry in its reply, whatever it may write, and the session that launched it appends it. A launched agent that could write its own files made the default log folder and wrote an entry there, where the session's context named another log.

## loop 0.1.49 - 2026-12-10

- From the echo line on a request is built by the run or not at all, and a branch checked out in another worktree has no fourth way around: the run ends `blocked`. A session left the skill at the continue check and built the second item of its request by hand, with no plan, review or record.
- Where the request states as settled a point that an input's own text holds open, the record holds both texts and logs the decision as the run's; a plan confirmation asks it as a numbered question that a yes to the plan does not answer, and any other run carries it as a decision for the user. One point waiting on a decision was built as the request stated it and recorded as decided by the user.
- The run never raises its own budget. A final plan whose estimate does not fit it is a numbered question at the plan confirmation, with no value filled in, or ends the run `stopped` with the budget phrase in its rerun text; a field that comes back blank is asked again once and changes nothing. One run read a blank field as the default its form showed and ran for twice its budget.
- A refused shell call that would only have written text into a prose file of the record or into `steps.json` no longer ends the run `blocked`: the run makes the write with the file tools, and `record.md` rules out scripts and one-line programs for those files. Three builds wrote record files through the shell, and one that was refused asked and went on where the rule said `blocked`.
- A reply of the plan reviewer that held a blocking objection always gets another round, and Step 3 is not written `complete` after such a last reply. Two builds completed the step after applying the objections with no further review.
- A bug whose cause could not be traced leaves its input `blocked` or `partial`, and the plan reviewer is asked for the path from cause to failure; a run with no input left to build ends `stopped`. One build planned a fix on a cause its plan said was not found in the code.
- Step 5.3 searches every repository of the run for callers and tests of a behavior the change reverses or removes, sets a finding against the recorded instruction lines before it defers it, and routes a fix in a file no slice owns to the slice it follows from; a fix to a document goes through its implementer. A scenario outside the changed paths still used the retired method, and a finding on missing tests was deferred against a recorded line that asks for them.
- Every brief says that an agent writes no file but its output, gives a log entry in its reply, and uses no account or profile but the one in force. One launched agent read the identity of four other cloud profiles, and one wrote a log entry into the user's configuration.
- The run's entry in `steps.json` is closed before the report is printed. One record still said `running` beside a report that gave the end state.

## rules 0.1.70 - 2026-12-09

- Concise Plain 4.28: the closing line on what a bare "yes" accepts names a pull request as a step that can need its own ask, and that step is a numbered item by itself. One reply put a pull request in one item with a commit, a push and a new ticket, and offered a bare "yes" for every item.

## loop 0.1.48 - 2026-12-09

- `run.md` names the configuration as the source of the base branch only where the file read holds a `base` key. One record named the key as the source of a value that was the remote's default.
- The run reads `.reimagine.json` and never changes it for its own use, and the permission statement and the report name a `checks` command that reads commits and not the working tree, which cannot fail on edits the run has not committed. One run's check read an empty range, and the run rewrote the entry in the file by a decision of its own.
- `.reimagine.json` takes `instructions`, a list of sentences on how the work in the repository is to be done, which every run follows as lines of the repository's instruction files; an entry adds no approval and removes no question, step, review or check, and a value that is no list of strings ends the run `blocked`. Two runs followed such sentences from their requests, where text is read as work to build, and a run whose request left them out followed none.
- Step 5 starts its triage with a read of each statement the diff adds or changes in a document about what the change does or leaves alone, against the code it describes. A design document said that a step changes one kind of entry only, nothing in the code enforced it, and no review raised it.

## rules 0.1.69 - 2026-12-09

- The house rules say what "settle" asks for when the user says it and names an item: do everything within reach to close it now, say what is left and who it waits on, and stop only where a rule has the session ask or stop, in any section or file. Twelve requests used the word, and no rule said what it asks for.
- A cost quoted for a paid run starts from the highest earlier cost of such a run, or from its cap. The rule was logged as missing three times.
- A list or count given as complete comes from a search of everything that could hold one, or says how far the search went. The rule was logged as missing five times, and the rules said it for a code change alone.
- A brief says what the subagent may write, and a subagent that may write no file gives its feedback entry in its reply, which the session that launched it appends. An agent told to write no file wrote no feedback entry.
- A test of prose written for an agent may hold a literal whose loss would let a run do harm. The exception was accepted for the house rules and was written only in this repository's own rule.
- Concise Plain 4.27: a gap the reply names comes with the step that closes it, a numbered ask when the step needs the user or is a paid or long run, and done first when it waits on no one; a reply with closing lines lists again each item carried from an earlier one or says in one line how it ended; with more than one thing open the next-step line names the one to settle next; and an item given to someone else says what was done to settle it and what is left for them. Five requests to close something pointed at what a reply had left open, and carried items went from the closings with no line.
- Concise Plain 4.27: a cut keeps sentences whole and a soft register soft. Twice a draft came back because a cut had gone too far.
- The draft check's notes start with the measure taken: which earlier messages gave the voice, the density and the form, or that none was taken, and why. No reply showed whether a draft had been measured against anything.

## loop 0.1.47 - 2026-12-09

- A bundle of `audit-manifest.json` carries `checks`, the commands of the local checks the loop ran in that repository, which the gate takes as its own when it is given the manifest, and the report of a `prepared` run that wrote no manifest gives the gate the same commands as the `checks` phrase of its request. On a branch the loop had built and checked, a gate run had no check until the commands were added by hand.
- The report of a `prepared` run that wrote no handoff says that `/audit:handoff`, run once the commit is made, writes it. The report gave the commit commands and no word of the handoff, so an audit after them starts with no claims.

## gate 0.1.30 - 2026-12-09

- For a manifest the gate wrote itself, the report's Audit line ends with how to name the tickets after the path, and Step 4 says the audit reads no verdict where it could be read as the audit not reading the manifest. Such a manifest names no ticket, and the audit's reading of one showed none.

## audit 0.1.40 - 2026-12-09

- Where a forge keeps acceptance criteria in a field of their own, a change to them is drafted as `set_acceptance_criteria` with the criteria alone, also where the read gave them inside the description, and `set_description` only for a change to the description itself. One drafted operation would have replaced a whole description with an export's flattened text.

## review 0.1.10 - 2026-12-09

- Where a forge numbers comments inside each thread, the posting step writes `posted` as `<thread id>/<comment id>`, and `posts.mjs compare` reads it so, prints it so, and refuses a `posted` id that names two or more comments, or one of that form that names none while a thread has no id. By the code, a bare id there matches another thread's comment; no session met it.

## rules 0.1.68 - 2026-12-08

- Concise Plain 4.26: the closing line on what a bare "yes" accepts never covers a step that needs its own ask. One reply offered a single "yes" for a commit, a push, a pull request, new tickets and ticket comments together.

## loop 0.1.46 - 2026-12-08

- A plan that copies an earlier change lists the commits that touched that change's files since, and says for each file they touched whether this change needs the same. A fix made to the earlier change after it shipped was missed.
- The reading block prints in its four lines even where an earlier reply has summed the request up, and Step 0.5 prints it again when it writes it. A second run printed none, after an earlier reply had summed up the request.
- The record files that hold prose, `run.md` among them, are written with the file tools, never by a shell command. An entry appended by a shell command was refused as a post.
- Step 1 reads the comments of every ticket in the inputs, a child or a linked item included, and records what they add. A comment on a child item asked for work the plan never named.
- Each slice of a parallel batch that added a test gets one more implementer call, after its checks pass and its review ends, to show the test failing with its change undone. A parallel slice runs no checks, and a later check found a rule no test covered.
- A linked worktree with no `.reimagine.json` of its own takes its main checkout's. An untracked file is in one checkout alone, so a run in a worktree would read no configuration.
- With no `checks` key and no local check found, the permission statement says the run will build with none and names the key, and the report says the same. A repository that keeps its build files below its root gets no check, and no line said so.

## loop 0.1.45 - 2026-12-07

- On an Azure DevOps remote the reading block, the plan, each question and the report name a work item by its type and number, as the pull request body does. They showed `AB#<n>`, which is no name the tracker gives an item.
- `branch-prefix` in `.reimagine.json` sets the start of the predicted branch name in place of `fix/`, `feat/` or `work/`, and a bad value ends preflight `blocked` in a run that predicts the name. A repository whose branches start another way got a predicted name it does not use, and the request had to name the branch.
- `steps.json` starts with a `recover` key that names what to read again after a compaction. A run passed over those reads after several compactions, once after it had written a triage.
- Every brief and request names the output it allows, and an implementer's brief names the change each planned test guards. A brief that named none had its evidence made twice, an implementer added what no brief asked for, and a reviewer told to read and report offered edits.
- A question that the run's plan or a document it writes leaves open until the merge is an open item with a line under Before merging, and is put to the user, never filed. A draft said none there while the change's design document held two such questions.
- Step 0.5 prints a reading block that no reply held. One run wrote it to the record and printed it nowhere.

## loop 0.1.44 - 2026-12-07

- A refused call ends the run `blocked` whether or not a step needed it, and a call refused to a subagent counts. Two runs whose refused calls nothing depended on ended in different states, one `blocked` and one `prepared`.
- A file the run makes for its own use, such as a scratch project, goes under `scratch/` in its record. Such a file written outside the checkout was refused, which ends the run `blocked`.
- A test that no run showed failing with its change undone is reported as not shown, with the reason. A report argued that the test would fail after the check was refused.
- Each slice is recorded when its review ends, and a run started after a stopped one gives the commands that commit the slices it had finished. A run stopped during the build recorded no slice, so its work was recovered by hand or built again.
- A run with no new work runs the final review when no review read every slice. Slices committed by hand after a stopped build would have been published without one.

## rules 0.1.67 - 2026-12-07

- `allow in <folder>: <phrase>` in the outbound list allows a phrase for one plain `git commit` or `git push` made in that folder. An `allow:` line frees a phrase in every repository, so one repository that may hold a listed string could not be told from the rest. Every other command keeps the whole list, a forge call and an MCP call among them, so a pull request's title and body are checked as before.
- With `check: diff`, the warning for a push whose commits add a binary file names a binary file. It gave the words of a diff that failed to read, and the push goes ahead as before.
- The starter lines of the outbound list allow the host's scratch folder by its path. A `gh` or `az` call that named a file there was denied for the folder's name.

## primer 0.1.40 - 2026-12-07

- The reach check prints nothing for a file under another repository's `.git` directory and does not record that repository. A line added to its `info/exclude` brought the repository's instruction files and layers, and the first edit of its work tree then got none.
- `ledger.mjs --unread` prints a `through:` line for each log with an unread entry, and `--reviewed` takes those values, so an entry written after the listing stays unread. The stamp marked such an entry read though no review had read it.
- `ledger.mjs --reviewed` prints how many of the entries it marked name this repository and how many another or none, and how many entries it left unread. The stamp passed the second kind without a word.
- `ledger.mjs --seen` on a folded item counts a failure only for a log dated after the day of the fold, and the listing gives that day. A log written before the fold counted against the rule.

## loop 0.1.43 - 2026-12-07

- The README says that `dotnet build` and `dotnet test` are found only where the root holds one solution or one project. A repository with its solution in a subfolder got no check until `checks` named the commands.

## reimagine 0.1.1 - 2026-12-06

- The loop's `continue <branch>` and the gate's `this branch` end in `base <branch>` where the request or the pull request gave a base the stage would not find by itself. A loop start that continues nothing carries `base <branch>` alone. With another base in the request, the default branch is still no change. The base did not reach the stage, and the loop's preflight ends blocked on an open pull request with another base.
- The gate and the audit take a manifest only when one of its bundles names the pull request, or with none known the branch. A manifest left by earlier work on the branch sent the stage to another change.
- The audit's `branch <b> against <base>` names the remote's ref for the base where the row was judged on it. A local branch of the base's name that is behind the remote stood for the base.
- A loop record whose branch exists nowhere, as after a plan-only run, is continued by `continue <branch>`; it had no request and no line. A branch with no loop record and no copy on the remote is no longer offered to continue, since the loop's preflight refuses it.
- The lines on what a start approves follow each stage's own statement: the loop's body edits and its tickets for open items, the audit's registry and its question before a fetch, every bundle's branch for a gate run on a manifest, and what a plan-only run still does.
- `scripts/state.mjs` reads a record of any JSON shape, and one that starts with a byte order mark, where it ended with a stack trace or read no record.
- The skill writes a ticket in double quotes for the script, since a shell reads a bare `#12` as a comment, and hands the gate a manifest as `the manifest "<path>"`, the form the gate reads.
- The skill reads the current branch's pull request when the request is "this branch" or nothing, keeps the words that name the change out of the stage's kept words, gives each option's approval and cost whole, starts nothing when the question is closed without an answer, and says that a pull request's base stands where a typed base names another branch. Its text left each of these open.

## reimagine 0.1.0 - 2026-12-06

- A new plugin with one typed command, `/reimagine`, over the loop, the gate and the audit. A change went through three commands, each with its own request grammar, and what to run next was worked out by hand from three records. The command takes ticket ids, a pull request, a branch, a manifest or words for new work, reads what the three stages recorded on this machine for that change, and asks one question: the recommended stage first, then the other options, each with what its start approves and what the run may cost. It then starts that one stage with a request in the stage's own grammar, and the same line typed again picks up the next stage. It starts only when typed, writes no file, and posts, pushes and commits nothing itself.
- `scripts/state.mjs` holds the table from state to recommendation and prints the state, the row and each option as JSON. A record counts only for the head it names, and a stage with no record shows as `no record on this machine`.

## loop 0.1.42 - 2026-12-06

- The loop opens its pull request as a draft: `gh pr create` ends in `--draft`, the report calls the pull request a draft and gives `gh pr ready <n>`, and the loop never marks it ready. A pull request the loop opened was ready for review at once, so reviewers were notified before the gate and the audit had run on it. "not a draft" in the request, or `"draft": false` in `.reimagine.json`, opens it ready as before.
- On a draft the run opened, the CI watch names a required check that only a workflow started by `ready_for_review` gives as owed once the pull request is marked ready, and does not wait for it. Without that, a run that opened a draft would wait out the CI budget for a check that cannot start.

## audit 0.1.39 - 2026-12-06

- Stage 1 stops on a group named `<scope>-<digits>` for another group's slug or a reserved name, with `groups: <name> collides with the relaunch folders of <scope>`. A launch after the first of a stage and scope takes the scratch folder `<stage>-<scope>-<n>`, so with the groups `g1` and `g1-2` the second later launch of `g1` in pass one took `pass1-g1-2`, the folder of the first launch of `g1-2`, and two agents shared one scratch folder.
- A stage 6 that fails before its mandatory set is built records `missing_positions` as `null`, and the report says the set was never built and which ids lack a position is unknown. It recorded an empty list, which the report read as no mandatory id without a position though no id was checked. Stage 6 also removes `ledger/mandatory.txt` at its start, so the set of an earlier attempt that never wrote its entry is not taken for the new one.

## audit 0.1.38 - 2026-12-05

- A pull request merged by a merge commit is audited against its base as it was just before the merge: stage 1 reads `mergeCommit` with the other pull request fields and pins the base at the merge commit's first parent, and resume resolves the base the same way. The base ref's tip already held the head, so every three-dot diff and list of changed files was empty and the run audited nothing. Any other bundle whose base already holds its head ends the run `blocked` with `bundle <name>: the base already holds the head`. A pull request merged by a squash or a rebase keeps the base ref's tip, as before.
- `readonly.sh` exits 4 for a call with the wrong arguments, and the session runs such a call again once as the skill writes it before it ends the run `blocked`, at the check, at the stage 1 baseline and in resume. A usage error exited 2, the code for a repository that could not be checked, so a slip in the session's own call ended the run.
- The audit refuses a repository as a partial clone only when `extensions.partialclone` is set, a `remote.<name>.partialclonefilter` key is set whatever the promisor value, or a `remote.<name>.promisor` key is true or holds a value git cannot read as true or false. Any promisor key, `false` included, stopped stage 1 and made `readonly.sh` and `revert-tests.sh` exit with "partial clones are not supported".
- Bundles, references and sources of truth take their names from one name space, and a bundle's tickets from another, a name already used taking `-2`, `-3`. A bundle and a reference both named `app` shared `baseline/app` and `trees/app/`, so the second snapshot replaced the first and the second export removed the first tree; two tickets whose ids slug alike shared one file.
- Stage 1 stops on a group named `converged`, `late`, `ungrouped`, `second-opinion` or any name that starts `second-opinion-`. Such a group shared a scratch folder, a scope and any `_test.fail` entry with a stage 6 or 7 agent, and a group named `ungrouped` shared its slice with the ids that have no group.
- Stage 1 lists the files changed on both sides and writes each `.stat` with `--no-renames`. A file renamed on one side and edited on the other dropped out of the both-sides list, and `--numstat` printed a rename as `dir/{a.js => b.js}`, which step 8 mapped to a group as a path.
- The direct-read test counts the paths tagged `S`, `h` or `s` and passes only on `0`. It read the whole `ls-files -v` output, one line per tracked file, so in a large repository a flagged path past the cut of the output went unseen and agents read a local file that differs from the pinned sha.
- Stage 1 does not write, and lists, an exported path with a component that is empty, `.`, `..`, `.git` or `git~1` in any letter case, as it already did a path with a newline. A tree made to hold a `.git` component put a git directory with its config inside the export.
- Stage 1 and resume hash an `mcp:<tool>` ticket by the tool's result alone, without the provenance block. The block holds the time read, and resume had no output to pipe from a tool call, so the hash never matched and every resume reran stage 1 and every later stage.
- `/audit:run`, `/audit:resume` and `/audit:handoff` drop the quote marks from a quoted token. They said quoted text stays one token and never said the marks go, so a manifest path printed in quotes by the loop and the gate could reach the skill with them.
- A phrase reads as a model override only when the text before `on` is a listed role or the text after it is a listed model. Any `<x> on <y>` phrase, such as "focus on the retry path", could stop the run as an unknown role or model.
- Agents run `git show` and `git log` with `--no-textconv`. In a repository with a textconv filter, `git show` of a commit and `git log -p` ran the filter's program and, with `cachetextconv`, wrote a notes ref during a read-only audit.
- `/audit:handoff --out` tests a path from its nearest existing folder, and stops on a path inside a repository that is not ignored there. A path in a folder not yet made inside a repository read as outside every repository, so an unignored path there was accepted.
- The barrier and resume read a report's hash for each file from the last `consumed:` list that names it. A barrier top-up appends a second list, and the text did not say which list counts, so a topped-up digest or map could stay a miss, queue top-ups until the budget ended, and resume never kept a scope with a top-up.
- The `<n>` of a scratch folder counts every launch after the first of a stage and scope, relaunches and top-ups together. A relaunched pass-two adversary in `pass2-g1-1` and the first map-correction top-up of `g1` took the same folder.
- A failed `build5` removes `tmp/ledger5.md` and skips the append and the move. The redirect made the file even when `build5` exited 1, and the next sub-steps appended to it and moved it to `ledger/5.md`, so a failed build could leave a `ledger/5.md` with no findings, which stage 8 prefers.
- A second-opinion answer puts its recalibrations under `## Recalibration` and its merge verdicts under `## Merge verdicts`, and stage 6 copies each `X<n>` addition only to the line that ends a block under the ledger parse rules, or the refused line. The last addition in `ledger/6.md` took in the recalibration lines, the merge verdicts, `runs: none`, `consumed: none` and `none refused`, and the merger read them as part of that finding.
- Stage 6 fills each batch's ids through a temporary file of its own, `tmp/request-<k>.new`. Every fill wrote through `tmp/request.new`, so two fills run at once wrote over each other and a batch could be sent the other's request.
- The second opinion gives a position for every id its slots name even when that takes its answer past 3,000 words, and shortens the rest. A full first batch of 60 positions with evidence and the additions could reach the cap with ids unanswered, which then counted as missing positions.
- Stage 6 removes `tmp/missing.txt` at its start, and a stage 6 that fails before step 4 records every mandatory id as missing a position, or none when there is no `ledger/mandatory.txt`. A first run that failed there had no file for `missing_positions`, and a rerun could fill it with an earlier attempt's ids.
- When `ledger.sh gate` fails, stage 7 launches no merger and goes to its status, with no `converged_check`. The merger was still launched to take each gate from the missing `gate.md`, and the check of step 8 cannot pass without it, so the merger and the orchestrator's own merge were spent on a merge that could not pass.
- The late adversary reads only the sections of its ids in `ledger/5.md` and `ledger/6.md`, in pages, a line inside a code fence never starting or ending a section, and ends a read it cannot finish with `status: failed at <file>:<line>`. It was told to read both ledgers with no paging rule and no ending for a cut read, while stage 7 splits the merger above 450,000 bytes for that reason.
- A digester slice holds at most 18,000 bytes and 1,000 lines, measured with one byte and one line more. A slice of 24,000 bytes of short lines passed 30,000 characters once numbered, so the read was cut, and a line whose LF was the window's last byte was taken as a split line.
- The merger reads a file to its real end when it ends before the line count its prompt gave, or a page shows lines past it, and gives the file with both counts on a line above its first item. It stopped at the given count, so a count that was too low cut the last sections with nothing said.
- The orchestrator's own merge, used when the merger fails, follows the merger's rules in full: every ledger id and carried id is absorbed by exactly one item, and no severity or label changes without the verdict that changed it; the merger numbers its items in ledger order, as the fallback did. The copy of the rules in stage 7 lacked the first two, so a fallback merge could drop a carried finding or move a severity, and only the copy said ids run in ledger order.
- `/audit:act` checks for a clean tracked tree again before each group and stops and asks on a change no committed group made. A group's staged change stayed in the index after you declined its commit, since act never resets, and the next group's commit took it in.
- For an item found by reading, `/audit:act` writes the test the item describes when it does not exist yet, runs it before the change and commits it with the group's change; an item skipped at that point, or a group declined, leaves the test in the checkout and act names its path. The step did not say whether act could write that test, and a finding made by reading usually describes one nobody has written.
- The text is corrected in eight places: the README names `gh`, signed in, for a GitHub pull request or ticket, where it said no tool beyond Git for Windows and `jq` was required; the resume command takes a relative path from the session's directory; both act lines of the report separate their ids by single spaces; a group merger takes each gate from its slice's `gate.md` line; a resume appends its invocation block once, where it was asked to append it a second time; a malformed `live/retired.md` line is repaired by hand, since a resume from stage 5 or lower stops on it; the output contract gives the digester's failed line; and `live.md` names the copy of the Live checks block in `report.md`.

## gate 0.1.29 - 2026-12-05

- The checks run once on the reviewed head before the fixes, and a check that fails there is recorded with the names or messages of the tests that failed. After the fixes, a check that failed there and fails again is compared with them: a failure not among them is fixed as any failing check, counting toward the three check fixes, and with none new it is only reported and blocks nothing. One `denied` or `not run` there keeps that result and is not run again. A check that failed before any fix took the three check fixes and ended the run `blocked` with the fixes uncommitted.
- After a check fix, a check recorded `denied` or `not run` keeps that result and is not run again. The rerun ran the whole list, so a refused check was asked again.
- Preflight checks out and fast-forwards with `--no-overwrite-ignore`, and a checkout or fast-forward that fails ends the run `blocked`, naming the branch and any file git would overwrite. An ignored file, an excluded one such as your untracked `.reimagine.json` included, was overwritten by a branch that tracks one, and the README only warned of it.
- A manifest bundle's branch is fetched and checked out as a pull request's head is. A bundle was gated on whatever branch its repository had checked out.
- A path in double quotes in the request is read without the quotes. The request said nothing of quotes, though a path with a space can be given only in them and the loop's report prints the manifest path in them.
- The target's remote is the one whose URL, https or SSH, with or without `.git`, names the host and repository that `gh repo view` gives. An SSH remote or one ending in `.git` never matched, so a GitHub host was taken as unknown and the run asked before its first push, or stopped there with no one to answer.
- The reading block reads each root's `.reimagine.json` and the remote's default branch before it prints, and each target uses the copy at its own root. The block gave configuration values and a base before either was read, and preflight read one copy at one root for the whole run.
- Each run writes its own base, targets and engine to `passes.json`. Only the first run wrote them, so a later run on another base, on the pull request or after a stand-in run reported the first run's.
- A review whose findings array holds a malformed element keeps its other findings, and each dropped element is named in the report's Log with its position and its text cut to 200 characters; the last fenced array that is empty or holds a finding is the one read, and an empty one read after an array that held a finding, or two arrays that hold findings and do not hold the same ones, is a failed review, the script exiting 1 with no file written. One malformed element failed the whole review and ended the run `unconverged`, and an empty or sample array before the real one recorded no findings, or the sample's, and the last of two arrays that held different findings replaced the earlier one unseen. An element with a file and a summary and no failure scenario is kept, with a null one; it was dropped with only its position.
- A finding's identity is read in NFC and keeps letters, combining marks and digits of every script and each run of `<`, `>` and `=`, with a `!` directly before an `=`, as a token, so `a<=b` and `a <= b` match and `!=` differs from `==`, and the findings summary lists in `also` each other line and failure scenario a pass gave under one identity, which the fix brief and the report carry. A summary in a non-Latin script normalized to nothing, `a < b` and `a <= b` normalized alike, and all but the first finding of an identity in a pass were dropped. An existing `findings.json` whose summaries hold such characters gives those findings new ids.
- The pass entry records each finding's own file, and the `fix-of-fix` stop reads it. A finding matched to an earlier entry on another file was counted by that entry's file, so a run could stop as `fix-of-fix` on a fix in a file the round before never changed.
- The stand-in's patch is written with `--no-prefix`, and its request holds a reader's limits: edit nothing, run no git command that writes and start no background command. The `a/` and `b/` prefixes could reach a finding's file, which then matched no earlier entry and no file of the fix round, and the request held no such limits.
- A review group's paths stay within 8,000 characters: a folder's own files are cut into groups that fit, a merged group closes before a group that would take it past the bound, and a single longer path is a group of its own. A change of 2,100 binary files gave one group of about 100,000 characters of paths, and its review failed with ENAMETOOLONG on Windows. Such a change now runs many more reviews than its lines suggest.
- `findings.mjs` tries the rename of `findings.json` up to five times, 100 ms apart, on EPERM, EACCES or EBUSY. A short hold on the file by another process on Windows failed the pass with exit 2.
- An implementer may edit an existing test file named for one of its group's files, and such a test outside the reviewed diff makes the round `outside-diff`, so the next pass runs at `xhigh` unless a pass of the run after its first already did. A fix that broke an existing test of the old behavior could not update it, and the run ended `blocked` after the third check fix.
- The fix round and the report's commands give each path to git as `":(literal)<path>"`, and a new file's line ending is read with `git ls-files --eol -c -o`. A name holding `[`, `*` or `?` could restore or stage another file as well, and a new file's ending was never read.
- A pass resumed at its decision takes the new run's number, and a run that ends again on an earlier stop reports and counts the passes of the last pass's run. The pass kept the earlier run's number, so a run resumed after the last allowed pass ended `unconverged` without a pass, and the report and the manifest gave the resumed run no passes.
- A repeated pass reads only the review files of the groups the current split gives. After a change of `split`, the earlier groups' files were read beside the new ones.
- The report suggests `/audit:run` only after `pass` or `pass-with-deferred`, and otherwise reads `not suggested (<state>)`. A `blocked` or `unconverged` run also suggested the audit, though after `blocked` the fix round's edits can stay uncommitted and the audit reads the committed head.
- The minimal manifest writes a branch target's base as `<remote>/<branch>`, as the loop's manifest does. A bare `main` let the audit use a local `main` that could be behind the remote, so it audited upstream commits as part of the change.
- The skill no longer pre-approves `git config --get`, `gh pr checks` and `gh run list`, which no step runs, and the skill and the README say that `blocked` ends its own target and the next target still runs, and that the audit does not read the verdict a manifest keeps. They said that nothing more is pushed after `blocked` without saying for what, and that the audit reads the verdict.

## guard 0.1.9 - 2026-12-05

- `guard.mjs` no longer exports `MARK`, `labelOf` and `check`, nor `ask.mjs` its `main`, which nothing imports, and the comment above `remotesFrom` says it reads the output of `git remote -v`. What guard does is as before. Its tests leave the line caps and ASCII of the two scripts to lint, and the test of more than 16 candidate directories holds the clock still, since its 32 git calls ran past the budget of one decision in a whole run of the suite and the test failed there while it passed alone.

## loop 0.1.41 - 2026-12-05

- The loop redacts credentials from every text that leaves a run, whatever the answer to the credentials question: the pull request title, every commit message, the bodies, comments, ticket records, the committed plan snapshot, the handoff and the manifest. `keep` now covers the local record and the subagent briefs alone, and the question says that the texts the run writes for others are redacted either way and that the code it commits is not scanned. After `keep` nothing was redacted, so a credential in ticket text could reach the pull request, a commit message, a ticket comment, an attached record and the committed copy of the plan.
- A quoted credential value is redacted up to its closing quote. The value ran to the next space, comma or quote, so the part of a quoted value after a space or a comma stayed in the echo and, after `drop`, in every record file.
- The tree is compared with the snapshot after every implementer and fix call, so an edit outside the slice is restored or ends the run `blocked`; after `drop`, the live diff is redacted before the comparison. It was compared only after a failed call, so a fix's edit outside its slice went unseen and stayed uncommitted, and after `drop` a diff holding a matched line never equalled the snapshot, so a question or a failed call ended the run `blocked` with nothing changed.
- Restoring a file outside a slice, and undoing a wrong review fix, read the path literally. A path holding a glob character, such as `l[i]b/x.js`, also restored `lib/x.js` and lost your edit there.
- A review fix that is still wrong after its one return is undone to the state before the fix, from the snapshot's patch applied with `git apply --include='<pattern>'`, the path with a backslash before each `\`, `*`, `?` and `[` since `--include` reads a pattern, and confirmed with `git --literal-pathspecs diff -- '<path>'`, and a path the patch cannot restore exactly ends the run `blocked`. It was undone with `git checkout` or a delete, which also discarded the slice's own uncommitted work on those paths.
- A dependency the plan adds is committed: its manifest and lockfile belong to the first slice in the order of work that needs it. No slice owned those files and Step 7.1 commits only each slice's paths, so the install stayed uncommitted.
- A fix that the final review or the checks make in the files of a slice committed before is committed on its own, limited to the paths `run.md` logs as edited by that fix, and a run with no new work on published work publishes it. Such a fix had no commit, and on published work the run skipped Step 7 and ended `done` with the fix uncommitted.
- A plan that gives a slice a skip-worktree or assume-unchanged path flagged in the checkout the slice edits, in any repository, one adopted at Step 1.2 included, ends the run `blocked`, naming the path. Only a flagged path that differed from HEAD was acted on, and only an additional repository had the rule, so an edit to such a path was invisible to git and never reviewed or committed.
- In a linked worktree, named or the one the session started in, a flagged file that differs from HEAD ends the run `blocked`, naming the main checkout to run from. A session started inside a linked worktree went on in place, where git shows no edit to that file.
- Flagged paths are read one per line, and a path git prints in double quotes is unquoted. Git printed a path with a non-ASCII character or a quote quoted and escaped, the hash compare named a file that does not exist, and a differing flagged file could go unseen.
- A plan-only run makes the detached worktree and plans in it, and the next run on the branch reuses a worktree at that path that is detached and clean; any other folder there ends the run `blocked`, naming it. After a build the worktree is on the branch, so the next run names it with "primary <path>", since a run started inside it takes it as the record root and finds no record. A plan-only run left it unsaid whether it made the worktree, and a second run on the branch failed at `git worktree add`.
- A worktree run switches the worktree to the run's branch at Step 3.7.2, and opens its pull request with the run's own body file. The worktree file said the worktree detaches in place and fast-forwards, so a run that followed it committed on a detached HEAD that was never pushed, and it named `pr-body.md` alone, so a later worktree run that opened the pull request posted the body of run 1.
- The switch, the new-branch switch and the fast-forward of Step 0.2, the two switches of Step 3.7.2 and the switch a plan-only run names for you carry `--no-overwrite-ignore`, so git refuses to overwrite an ignored file the branch tracks, an excluded one such as an untracked `.reimagine.json` included, and the run ends `blocked` naming it. Git replaced your copy, and the README only warned of it.
- The loop asks before posting its comment on an open pull request it did not open, before its first push or, when it pushes nothing, before the comment; any answer but a clear yes ends the run `prepared` with nothing pushed. It posted that comment unasked, though invoking the loop approves a comment only on a pull request it opened.
- The record lists every pull request a run opened, one per repository, so a later run edits the body of each and checks each against its own repository; an entry with the single `pr` is read as a list of that one. It held one, so in a run over several repositories the others were taken for pull requests the loop did not open.
- A run with no new work on published work watches CI on a branch tip no run made and ends `blocked` unless it is green or not applicable. It rewrote the pull request body for such a tip and ended `done` without reading its CI.
- The CI watch reads a test merge commit sha of `null` as not ready and reads the head commit's results at that poll. It read results for the literal value, a failed read that could end the run `blocked` right after the pull request opened.
- A red check with no Actions run, such as a commit status, ends the run `blocked`, naming the check and its link. The CI repair could read a failure only from an Actions run log.
- A `prepared` report gives `git add` and `git commit` only for slices not yet committed and for the paths a Step 5 or Step 6 fix edited in the files of a slice committed before. After a denial at the push it gave them anyway, and `git commit` failed with nothing to commit.
- The report suggests `/gate the manifest` on the run's own manifest, which covers every repository, and, whenever it suggests the gate, the audit after a gate run whose verdict is `pass` or `pass-with-deferred`, each command alone in a code span. It suggested `/gate PR <n>` or `/gate this branch`, so the gate wrote a manifest without the handoff, read the wrong repository after `primary <path>` or only one of several, the order was missing for a large run over several tickets, and a paste carried the note into the command.
- A handoff ticket whose input has no commit names the first bundle, so the audit's check accepts the handoff. It wrote `none` or nothing, and the audit stopped at its first stage.
- The baseline runs at the start commit, where the checkout already is; on a continued branch a failure its earlier commits brought in counts as a baseline failure, and the report says so; the pull request body writes it as failing at the branch's start commit, since nothing measures which commit brought it, not as failing without this change. The step ran the checks on the base, where the checkout was not, and a run took the checks into a copy of the base outside the checkout.
- Step 3 writes the `plan.md` hash again when it completes, so a rerun reuses the plan review. It kept the hash taken at its start, before the review log was appended, so every rerun ran the plan review and every later step again.
- `continue <branch>` with no ticket, file or description takes up the tickets and descriptions of the branch's record, and ends `blocked` asking for one when the branch has no record. It had no input, so slices an earlier run left open were not built and the run ended `done`.
- With `primary <path>`, ticket ids are resolved against that checkout, with `git -C <path> remote -v`, which may ask for permission, and `gh` with `-R`. They were read in the session's folder, so a bare number or `#<n>` could resolve in the wrong repository and fail the run.
- `primary <path>` is checked with `git rev-parse --is-inside-work-tree --show-prefix --show-toplevel`, with no comparison of path strings, and the checkout is the toplevel git prints. A valid path typed as `c:/...` or `/c/...` failed the comparison and ended the run `blocked`.
- A path in double quotes, as a ticket file's path or the path after `primary`, is read without the quotes. The request said nothing of quotes, though a path with a space can be given only in them.
- A run that builds fast-forwards a continued branch that is behind the remote even when the checkout is already on it. Planning at the local tip without a fast-forward was meant for a plan-only run but read as applying to every run, which could then build on a stale tip whose push the remote would reject.
- Before the first push, an absent remote head is accepted for any branch preflight found absent on the remote, such as one left locally by a `prepared` run. The rule covered only a fetched head or a new branch.
- After confirming the plan, the loop reads the remote head again with `git ls-remote --heads <remote> refs/heads/<branch>`, as before a push. It ran a bare `git ls-remote`, which reads the default remote and every ref.
- After you answer a question, the loop checks that HEAD and the branch of each checkout it edits are the ones it left. A commit made while the question waited, or a switch to another branch at the same tree, went unseen, and the run went on from a head it did not make.
- When you adopt a subset of the checkouts the work needs, the inputs that need a checkout left out are marked `partial` with the rerun text, and the rest of the work goes ahead. Any checkout left out ended the run `blocked`, so a subset could never be used.
- A `<path>@new` reply to the branch question gives that repository a new branch with the run's branch name. The reply was checked against the remote, where the branch could not exist, and ended the run `stopped`.
- With `also edit`, an issue URL of a listed repository passes host detection. Host detection required every issue URL to be the primary's, so the input guard's exception for a listed repository was never reached.
- After a compaction, the loop finds its current step by the entry that reads `running` with this run's number. An interrupted earlier run's entry could be taken instead.
- The Azure DevOps search for an existing ticket passes a WIQL query on the project and the title terms, each `'` of a term doubled and a term that holds `"`, `$`, a backtick or a backslash left out, and the `AB#` ticket read passes `--org`. The search had `--wiql` with no query and could not run, and the read had no `--org`, unlike every other `az boards` command.
- A floored run raises the effort of its reviewers and the `code-review` level only. The Step 5 level and effort hint sections read as raising every subagent call, implementers and readers included.
- The skill and the README say that a wait on a permission prompt counts against the run budget. Nothing said so, and a prompt left unanswered for hours ended a run `blocked` on its budget.
- The skill, its record file and the README are corrected in five places: the record lives in the record root, not always the main checkout; the README puts the record in the main checkout when `primary <path>` names a linked worktree; `inputs.md` and `run.md` are among the files a later run appends to; the permission statement prints before any fetch and any write but the exclude line of an untracked `.reimagine.json`; and the README says that a plan editing a flagged file outside a worktree ends `blocked`.

## primer 0.1.39 - 2026-12-05

- `ledger.mjs`, `park.mjs` and `transcripts.mjs` take `refuse`, `slash` and `keyOf` from `primer.mjs` in place of copies of their own, and the comment on the commands of a shell text in `staged.mjs` stands above the function it describes. What primer does is as before.

## review 0.1.9 - 2026-12-05

- `posts.mjs compare` prints `differs` when the comment a draft's posted id names now holds another text, whatever other comment equals the draft. It printed `posted` with the other comment's id, so the posting step skipped a draft whose own post had been edited.
- `posts.mjs leak` and `compare` refuse a draft or a threads file that holds a NUL, naming the file and that it is not UTF-8. A draft written as UTF-16, as a redirect in Windows PowerShell 5.1 writes it, printed `clean` with exit 0 while it held the home path and the user name.
- A review writes its status files and `change.patch` with the shell's `>` redirect or the Write tool, so a command that prints nothing still makes the file, and the end of a run saves its status as `status-after.txt` and stops the compare, and says so, where either status file is missing. In PowerShell 7 a command with no output piped to `Set-Content` or `Tee-Object` made no file, and the compare read two missing files as an unchanged status.
- The skill says a path placeholder stands for the absolute path and each command shows it in double quotes, and the four commands of the posting step that left one bare now quote it. It said the placeholder stands for the path in double quotes, which read literally doubles the quotes most commands put around one. The posting step names the `<worktree>` and `<scripts>` placeholders it takes, and the skill says `<worktree>` is the record's `worktree/`.
- `posts.mjs` exports nothing, since its tests run it as a process, and `leak` no longer takes a read function its one caller never passed. What the script does is as before.

## rules 0.1.66 - 2026-12-05

- `/rules` writes only the change it showed you. `plan` and `remove` print the plan's id on a `plan:` line, and `apply` and `decline` take that id and refuse a saved plan with another, as when another session planned since, so you run `/rules` again; a plan saved by an earlier version has no id and is refused the same way. Each data folder holds one saved plan, so where another session planned a change after yours was shown, your yes applied that other change.
- `/rules` leaves a block that a newer version of the plugin wrote as it is: its state is `newer`, nothing is written, the note says to update the plugin, and the session start gives no notice. Such a block was called older than the plugin, the session start said to run `/rules`, and `/rules` offered to write this version's text over it.
- A second apply in the same second, such as a remove applied right after an update, makes its backup under the next free name, with `-2`, `-3` and so on added. It was refused with EEXIST and nothing was written.
- The outbound check reads the file in `git commit -qF=msg.txt`, which git reads as the file `=msg.txt`. A cluster's `-F` followed by `=` named no file to the check, so a listed string in that message went out.
- Under PowerShell the outbound check also reads a single-quoted path with a doubled quote as PowerShell does, `'O''Brien.txt'` as the file `O'Brien.txt`, wherever it reads a named file, and still reads it as Bash would; the note that a file could not be read appears only when neither reading names a file that was read, and then names the PowerShell reading of the path. It read only `OBrien.txt`, or in a .NET read call the file `O`, so a listed string in the file the command reads went out.
- `/rules:refactor` prints `reimagine loop "<ticket path>", primary "<repository root>", thorough`. The path was bare and no repository was named, so a path with a space could be split and a loop run from another folder built in that folder's repository.
- A ticket from `/rules:refactor` carries a check named only in an instruction file as a change that adds it to the `checks` of `.reimagine.json`, and a new `checks` list names the other checks too. Such a check was listed in the ticket and never run, since the loop runs only the checks it finds itself.
- `/rules:refactor` asks each reviewer and refuter to read with the Read, Grep and Glob tools and each `git` read as a call of its own, and to name what a refused call left unchecked. The subagents sent compound shell reads and `git grep`, which the permission mode refused, and the report rested on weaker checks in those areas without saying which.
- `rules.mjs` and `outbound.mjs` export only what a test or another script imports, and `outbound.mjs` takes the word edge of its patterns from `chain.mjs`, which defined the same set. What the scripts do is as before.

## rules 0.1.65 - 2026-12-04

- House rules: a check passes only when it also measures what the request is for. A fix made a job stop early and answer success, the step that runs it passed with the job unfinished, and the work was reported done. An installed block reads stale once; run `/rules`.
- Concise Plain 4.25. An approval you are asked for names the values it sets. A change of state was approved without its field values, and a second ask followed the yes.
- Concise Plain 4.25. A draft takes its voice from the sender's own earlier messages to others. A draft took the register of what its sender had said to the session about the matter.
- `/rules:draft` strikes an id, a count or a name that no named reader will use, the test the style gives. It tested for what a reader acts on, and a draft to a reader who tracks work by id lost its ids.
- The chat block follows at 4.25; paste it again.

## rules 0.1.64 - 2026-12-04

- `/rules --decline` after a saved removal says that the block was kept and the file not changed, and clears the plan. It printed that the session notice stays quiet for this text and recorded nothing, so the notice showed again at the next session.
- A remove no longer deletes an instruction file you made. Where `/rules` had created the file and you deleted it and made one of your own, a later apply wrote the block into it and a remove then deleted your file as one `/rules` had created. An apply over an existing file that holds no block now clears that mark.
- Where the record of an apply cannot be saved after the instruction file was written, the refusal says what was written, with the backup, and which record failed. It said that nothing was written.
- The plan and state files are written with mode 0600, and the temporary copy of the instruction file has the file's mode from the start; a temporary file whose write fails is removed. The plan file holds the whole proposed instruction file and was readable by others under a umask of 022.
- A state or plan file that is not JSON is refused by its path, with what to do. `status`, `plan`, `apply` and `decline` ended in "unexpected error" with a stack trace.
- The outbound check names its list without a read of the file system. A read that failed there, as when a linked instruction file is removed at that moment, let the command through unchecked.
- A push from a folder that no process can be started in is denied with a reason that names the folder. The reason said that git could not be started and to fix it.
- The README's uninstall step says what a remove gives back after `--adopt`: the file without the block and without your own copies of the rules that adopt moved into it; the backup holds the file as it was.

## audit 0.1.37 - 2026-12-04

- `live.sh check` and `import` refuse a `result_file` that is a symbolic link or a junction, or that sits under a linked folder. They refused an absolute path and `..`, then followed links, so a link under the directory of the `--live` file made `import` copy a file from elsewhere into the results the reviewers read.
- Stage 6 repairs once a part of `ledger/6.md` that the orchestrator wrote, and checks again. The file was never written again, so one slip in it failed the stage, and then the merge and its fallback, which read the same file.
- The second opinion may recalibrate a finding at low or note that no slot names. Its request asked for any finding whose severity it would change, and its answer format allowed a position for no id but the slots'.
- A relaunched agent gets a scratch folder of its own in stages 4 and 6, as the launch rules have it. The stages said that the relaunch takes the same prompt, and a relaunch wrote into the folder of the failed attempt.
- A run whose complete stage lists an output that does not exist ends `partial`, with the missing output as the reason. Stage 8 called it `reported`, where a resume reads such a stage as unfinished.
- A resume no longer reads `audit-evidence.md`, which is the auditor's and the adversary's, and it moves the `baseline/<stage>/` folders with the baseline files. Stages 2 to 5 say that the session writes the stage's check file, where they read as the script writing it.
- The README is corrected in seven places: an exported pull request goes in the manifest as `"pr": "file:<path>"` with `branch` and `base`, where it was listed as an input of the request; a run with no one to answer still stops at the question before a fetch; `--memory` needs `--verdicts`, also in the command's argument hint, and `--live` cannot go with a `--from` of 1 to 5; the manifest example leaves out `_test`; a bundle is one pull request or branch, where it said one entry per repository; act may rebase or merge the branch after its own question; and what act ends with sits with what act does.

## loop 0.1.40 - 2026-12-04

- The pull request body lists the commits a continued branch carries only when the run opens the pull request. The template gave that line to every body the loop writes, so a second run on the loop's own pull request listed the loop's earlier commits as carried from before the change.
- After a compaction the session reads `record.md` beside `SKILL.md`. The sentence let the file be read as one of the run's record, where a session looked for it, found none and wrote one of its own.
- The report's CI state names a `prepared` run under `not reached` and ties `not applicable` to the condition the CI watch gives it. Two runs of one request that withheld publication wrote one each.
- The list of what ends `blocked`, in the skill and the README, leaves out a permission denied at Step 7 before any push. That denial ends `prepared`, and the list named every denied permission.
- The README is corrected in ten places. It said that an effort word sets how hard the reviewers work, where it sets the effort of every subagent; that a configuration file that does not parse stops the run before it starts, where the run ends `blocked` at preflight; that the gate is suggested at 500 changed lines, where the run must also have written the handoff and the suggestion names the branch when there is no pull request; that `also edit` adds a second checkout, where each phrase adds one; and that a reference to an open pull request continues its branch, with no word that one from a fork does not, or where its tickets come from.
- The README now names what it left out: the worktree a run may make beside your checkout, with the command that removes it; where an item from a file, a text or a case is filed, which is the primary repository's GitHub issues where its remote is on GitHub; and what each reply to the plan confirmation does. The `base` phrase is in a code span, and the `checks` entry names no step number and no file of the record, as the other entries.

## gate 0.1.28 - 2026-12-04

- A pass that is ingested a second time keeps a finding an earlier pass had seen. Before it reads the pass again, `findings.mjs` undoes what the pass recorded, and it deleted, with its history, any finding whose record of that pass held no earlier state. It now deletes only a finding no other pass saw.
- `split.mjs` groups the files of a large change in time that grows with their number. It copied a group for every file it added, so 40,000 changed files in one folder took about four seconds. The groups and the output are as before.
- The README says that an untracked `.reimagine.json` is added to the repository's git exclude file, which all its worktrees share. It named `.git/info/exclude`, which a linked worktree does not have.
- The README says that a branch behind its remote is fast-forwarded with `git merge --ff-only`, which is not the merge that always asks, and that a pull request's head is checked out in your checkout and the run does not switch back. It listed a merge among what always asks and said neither.
- The README says that the report suggests `/audit:run` on the manifest the run updated or wrote. "On it" read as the minimal manifest only.

## rules 0.1.63 - 2026-12-03

- House rules: an open decision put to you says what each option does and what blocks it, so a rule against it, an approval it lacks or a fact not yet known is found before it is offered. An option was offered and approved, then withdrawn for a rule and two approvals the offer had not named. An installed block reads stale once; run `/rules`.
- Concise Plain 4.24. A draft that will be posted is shown whole in the message that ends the turn that gives, changes or asks approval for it. A reply asked for approval of a draft you would post yourself and did not show it.
- The chat block follows at 4.24; paste it again.

## review 0.1.8 - 2026-12-02

- An export whose `head` or `base` is anything but 40 or 64 hexadecimal digits, whose `id` is not one plain path segment, or whose `url` holds a character a shell or a path would act on, stops the run before a path or a command holds the value. The values went into `git` commands and the record's path with only a check that they were there, and an export can come from someone else.
- An approval names the commit the review read, and the head is read once more just before it; where the head moved while the comments were posted, no approval is cast and no merge is made. The approval named no commit, so a push that landed during posting was approved unread. It is now a `gh api` call and no longer `gh pr review`, so a permission rule of yours on `gh pr review` no longer sees it. A request for changes is cast as before.

## loop 0.1.39 - 2026-12-02

- A step the plan promises for something the change does not create, such as the removal of an interface it only deprecates, stays an open item. A step is now kept where the diff still makes what it follows from, the thing to remove or the deprecation; the test asked whether the diff still creates the thing and so dropped every other promised removal.
- Only an open ticket, or an open or merged pull request, settles a later step the change owes or a removal an earlier change promised. A closed ticket that still stated the condition settled the step and left nothing open to track it; a closed match is now linked from a new ticket.

## rules 0.1.62 - 2026-12-02

- House rules: before a session calls a check not run or hands it to a person, it sets up what the check lacks, a build, a setting or made-up data, where it may work, and asks first where the setup writes to something shared. Where a fault was first seen does not decide where its fix is shown. Sessions recorded such gaps, proposed the check in a place they may not work in and reworded acceptance criteria to match, when the case could be set up where they worked. An installed block reads stale once; run `/rules`.
- Concise Plain 4.23. The third closing line of a reply holds an open item the session cannot settle. A read the session could make itself was listed there with a pick to do it.
- Concise Plain 4.23. A draft is checked with `/rules:draft` at each version before it is shown or published, not only the first, and a diagram or table sent with a message is part of the draft. Revisions and a later message went out unchecked, and a diagram sent with a comment got none of the draft rules.
- Concise Plain 4.23. A draft that will be posted is shown whole in the message that ends the turn that gives, changes or asks to post it. A draft sat in an earlier message of the turn and the last message pointed to it.
- `/rules:draft` strikes a heading or phrase about the draft itself, such as its length or that it summarizes, and its notes say how far the session looked for what it could not verify.
- The chat block follows at 4.23; paste it again.

## review 0.1.7 - 2026-12-01

- A review's fetch no longer makes tags in your clone. The fetch into the run's own refs also made each tag that points into the fetched history, and the closing list named only the run's two refs, so those tags stayed behind. The fetch now carries `--no-tags`, and so does a follow-up's fetch of an earlier head, which made every tag of a remote set to fetch all tags.
- The comparison of a post with its draft reads a redaction marker as any text only in the comment the draft's recorded id names. Before, a marker in any comment counted, so a comment anyone wrote that held only `<redacted: pem_key>` made every summary draft read as posted and the step skipped the summary, and several markers on one line could hold the step for minutes; the comparison now builds no regular expression from a comment's text. The cost: a draft that holds a value the scan replaces and is on the forge without its id in the draft's header, because the session ended between the post and the write, because you pasted it by hand from the export, or because the forge's tool numbers a comment otherwise than the step wrote, now reads as missing and is posted a second time, and nothing reports the duplicate. A comment of yours that holds a second replaced value below a `<redacted: pem_key>` marker, as when the scan kept the closing fence of a PEM block and a credential follows it, no longer counts as its draft's post: with no exact copy of the draft beside it, the step reports it as differing.
- An approval is cast again when your standing approval is of an earlier head. Before, the vote was skipped whenever your latest review was an approval, so where a rule requires approval of the latest push the merge stayed blocked and you were told nothing. The step now reads the head each review was made on and asks for the approval by name like any vote, which makes a new approving review, and notifies the author, on every pull request whose head moved since your approval; a second approval on the same head is not cast, and a request for changes is as before.
- A review from an export file sets up from the export's two commits, each checked in your clone, with no fetch and no ref made; a commit the clone lacks stops that target and says what to fetch. The text named branches that an export does not hold and gave no rule for its two commits, so a session improvised. A follow-up of an export fetches no earlier head either, since that fetch went to a host you gave an export in place of: where your clone lacks the head of the earlier round, the round reads the whole change, as its `reading.md` then says; to get the patch from that head, fetch the earlier round's head, which that round's `reading.md` gives, into the clone before the run.

## rules 0.1.61 - 2026-11-30

- A file named with `=` is read. After `--file`, `--body-file`, `--notes-file` and `--input` a value that holds `=` is a file, and the warning is given where it cannot be read; after `-F` it may be a field of `gh api`, so it is read where a file of that name is there, with no warning. The value stays in the searched command after each option. A name with `=` was taken for a field and never read, so a message kept in such a file went out unread.
- `-F` behind one to three lower-case letters of a short-option cluster names a file, spaced or joined, as `-qF msg.txt` and `-qFmsg.txt`, with no warning where it is missing. A short option split from text joined to it is also searched after its second, third and fourth letter where all the letters up to it are lower-case, as `-amtext`; only the first was tried. A file named behind a cluster, or a message joined to one, was not read. The word after the cluster's `-F` stays in the searched command, since it may be text joined to `-m` and no file, as in `-mF./notes.txt`, which bash hands on in one word and git takes as the message `F./notes.txt`; with a file of that name there, its path would leave the search.
- With `check: diff`, a merge is read as git's combined diff: a line counts as added where every parent lacks it, and a file only the merge adds is named. `git log -p` prints no diff for a merge, so a line added in the resolution of a conflict passed unread. `-m` was not taken: it prints the merge against each parent, so merging a branch the remote already holds would deny every listed line of that branch again.
- A push in a command that is one plain call reads the commit that the source of a refspec names by a ref, an id or a pattern such as `refs/tmp/*`, by giving each source to the one `git log` call as a tip; with `--mirror`, or past 64 words or 4,000 characters, every ref is read. A commit that only such a source reaches was sent unread. The word after `-o` or `--push-option` is read as a source too, a needless denial where it names a ref, since the commits that ref reaches are read though the push does not send them. A source in a command that is no plain call, one the shell builds and one git takes from its configuration are still not read.
- With `check: diff`, a diff git gives as binary gives the warning that the diff could not be read, unless the file is only removed. Such a file has no added line to search, so it passed with no word. Reading it as text was not taken, since compressed bytes can match a short listed string and deny a push the user cannot reword.
- A named file saved as UTF-16 with a byte order mark is read as such, as the list file is, where a redirect in Windows PowerShell saves one so, and is searched as UTF-8 too, so UTF-8 text after the mark is read as well. It was read as UTF-8, and its text never matched.
- A push is denied where the hook's process cannot start git, with a reason that says so. Such a push was passed over as a folder that is no repository, so on that machine no push was checked and nothing was said.
- The readers gain three .NET calls, `[IO.File]::ReadAllText(`, `ReadAllLines(` and `ReadLines(`, with `System.` before `IO` or not, the file being the first argument. A message read through one was not searched. The path stays in the searched command, since after `--%` PowerShell hands the rest of the line on as typed, so a call there, as in `git commit --% -m [IO.File]::ReadAllText('notes.txt')`, is the message.
- The cluster, the `=` value, the .NET calls and the UTF-16 read reach inside a quoted message too, so a message that only names such a file, as `git commit -m "use [IO.File]::ReadAllText('secret.txt')"`, is denied for a listed string in the file, as one that names a file after `cat` already is.

## loop 0.1.38 - 2026-11-30

- A choice an input leaves to the user no longer stops the run. Where each option meets the input's acceptance criteria and the run can recommend one, Step 1 keeps the input buildable, the plan takes the recommended option, and the choice goes to the report's Decisions for you. A ticket that left such a choice to the repository owner was marked blocked and ended the run `stopped` before planning, with nothing built or published.

## loop 0.1.37 - 2026-11-30

- A later step the change owes is an open item: the removal of something it creates in order to remove it later, such as a rollback table, and any other step its plan promises, read from the plan, the floor's log and each repository's diff, a CI repair's included, a removal kept only where the diff still creates the thing; a comment that marks unfinished work is not one. The run files it to a ticket, or settles it only as resolved elsewhere, by a ticket that holds the condition and the release or a pull request that makes the step, never by the text that promises it; it is not a decision for the user, and a condition the user sets is named as theirs in the ticket. The ticket says what allows the step and which release it must come after, at the earliest the one that ships what the step removes, never a guessed version number; a removal an earlier change owes, which the plan listed, is filed too. A data repair kept a rollback table and its design promised a later drop; no ticket held it, and later changes copied the shape. The rule lives in `tickets.md`; the plan step and the risk floor name what to look for.
- The skill no longer pre-approves `git config --get`, `gh pr checks` and `gh run list`, which no step runs, and Roles and models no longer repeats the keys and values of `models` that Configuration holds.

## gate 0.1.27 - 2026-11-29

- Hard rule 4 of the skill, that the gate never stashes, resets, cleans or forces and never stages anything under `.reimagine/`, starts on its own line. It began on the last line of rule 3, so the numbered list showed three rules and rule 4 read as part of the rule on denials. Rule 3 now says a denied action is "never retried or done another way", one word shorter, which keeps the skill within its word budget.
- A review entry in the summary of `findings.mjs` no longer holds `is_error`. The field was `false` for every JSON output and `null` for a stand-in reply, since an output whose `is_error` is true fails the review, and nothing read it.
- The header of `resume.mjs` calls a record whose pending pass names no reviewed head an older record, as `next.mjs` does. It named an earlier version of the plugin.

## rules 0.1.60 - 2026-11-29

- Concise Plain 4.22. The Closing sentence on what waits on no one now names a call that is the session's own to make, and says that such work is reported as done. Under 4.21 a reply could make a call, act on it, give its reason, and still number it as a decision for the user with a pick. The chat block has the same text; paste it again.

## rules 0.1.59 - 2026-11-29

- Concise Plain 4.21. What waits on no one is done first and is not listed in the closing lines, and the next-step line says what happens next and who it waits on, or that nothing is left. The next-step line asked who the step waits on "even when that is no one", so a reply could end by naming a step the session could have taken or a pick it could have made. The chat block has the same text; paste it again.
- The Done item on scope and the Working item on the report read the request by what it is for, not just its wording, and the scope item counts what the change leaves stale as inside the request. Read by its wording, a request could be delivered word for word and reported while what it plainly needed was left to be asked for. An installed block reads `stale` once; run `/rules` to take the new text.

## primer 0.1.38 - 2026-11-29

- `/primer:research` reviews a repository against documentation that the maintainers of its tools, or the standards bodies that define them, publish, for an area or topic named after the command, and reports in the reply; alone it lists the areas with the publishers it would look to, as leads that are not checked and not yet sources, and fetches nothing. Fold reads only the host's own documentation, so nothing reviewed a repository against the pages of its test runner, language or formats. It pre-approves no fetch and no search, so each follows your permission mode, and each page is read by a reader whose one tool is WebFetch and which starts without the instruction files and primer's layers.
- `/primer:fold` names `general-purpose` as the type of the subagent that reads each page. It named none, so with the research reader in the plugin a fold run gave nearly every page to that reader, which is written for research and reads at most five parts of a page.
- The drift hook and the notice hook stop after 30 seconds. They set no limit, so a git call that did not end could hold a shell call, or a session's start, for the host's default of ten minutes.

## primer 0.1.37 - 2026-11-28

- A skill that sets `disable-model-invocation: true` gets a line in its hub or layer that names its file and says when it applies. No session sees such a skill's description, so one asked in words to do the procedure improvised its steps.

## rules 0.1.58 - 2026-11-28

- The Done item on checks has a session send what one request holds through CI together, as far as review, a revert and anyone's need for a part sooner allow. A list of small changes accepted together went out one pull request at a time, and the waits on CI set the pace. An installed block reads `stale` once; run `/rules` to take the new text.

## guard 0.1.8 - 2026-11-28

- The README says the default lines guard copies are the ones `claude auto-mode defaults` prints on your machine, and that the host's documentation lets a server's built-in rules differ from them. It said only that the list holds the host's own default lines.

## audit 0.1.36 - 2026-11-28

- A resume that finds no `stages.json` moves `questions.md` to `superseded/` with the other outputs. The list left it out, so the earlier file was written over.

## rules 0.1.57 - 2026-11-28

- `/rules` and the README say that `/output-style` and the `/config` menu save the style for the current project only, and name the setting that makes it the default in every project. They gave the command with no word on where the choice lands, while the house rules block applies in every project.

## rules 0.1.56 - 2026-11-28

- The README says the feedback folder under `~/.claude` is a path the host protects: an allow rule in a settings file does not pre-approve the write, the prompt can offer to allow edits in that folder for the session, and the `dontAsk` mode denies the write. It said the permission rule that allows the write is yours to add, which it now says only for a config folder of another name.

## gate 0.1.26 - 2026-11-28

- The fix brief asks, where the repository has tests, for a test of each fix that fails without it, and the report names the tests added and says no run showed them fail. The brief said to add nothing the findings do not ask for, so a fix round never added a test.
- A new test file a fix round adds is one of its group's files and does not make the round wide. Counted as a file outside the diff, it would send each such run to another `xhigh` pass and rule out the stop on a small round of fixes.
- The skill drops three sentences that restated a rule held elsewhere, one keeping its words in the request list, which keeps it within its word budget.
- A new test file is named for one of its group's files, so two groups of one batch do not write one path.
- The README's two longest blocks are split at sentence ends, and lint now holds it to the 120-word cap like the others.

## loop 0.1.36 - 2026-11-28

- The run logs an Agent call the host finished on another model, with its role, the model asked for and the model named, and the report names it. With a fallback model chain configured, a subagent whose model cannot be used finishes on another with no error, and the record and the report gave the model the run asked for. Nothing is retried, and later calls ask for the role's own model.
## audit 0.1.35 - 2026-11-28

- A model the host says it switched an agent to is a swap with the reason `host fallback`, named in the report, and no relaunch follows it. The skill said the effective model is never learned, while the host's line in an agent's report names it when the host fell back to another model.
## review 0.1.6 - 2026-11-28

- The skill has a compaction recovery section: stop, read `SKILL.md` again, then the round's `reading.md` and `posted.md`, and the file of the run's mode. The host keeps only the first part of a skill's text across a compaction and attaches no mode file again, so a posting step could go on without the end of the skill and without `post.md`.
- The conventions name `REVIEW.md` and the `CLAUDE.md` files at the root and in the parent directories of each changed file, read at the base commit. The skill named no file, so a run could post a point that a team's `REVIEW.md` rules out.
- The posting step reads the base branch's `pull_request` rules, whether a classic rule is on and whether the user can push, and states a draft's effect on the merge gate only where those reads settle it, else `not determined`. It stated the effect and read nothing that tells it.
- The Scripts paragraph names no variable. The host fills in the plugin root variable in a skill's text, so the paragraph told a session that a path was empty in its shell.

## gate 0.1.25 - 2026-11-28

- The skill pre-approves a run of each of its four scripts. Every script call met the session's permission mode, and an allow rule that names a script's path stops matching at each release, since the path holds the plugin's version. The `git diff` piped into `split.mjs` and the commands of a target outside the session's folder still follow the permission mode, and the permission statement counts them.
- The Scripts paragraph names no variable. The host fills in the plugin root variable in a skill's text, so the paragraph told a session that a path was empty in its shell.

## primer 0.1.36 - 2026-11-28

- The plan proposes a `CLAUDE.md` holding exactly `@AGENTS.md` beside each nested `AGENTS.md` that a root `CLAUDE.md` hides, and says that the host does not read the file without it. A hub written into a repository that keeps nested `AGENTS.md` files stopped the host reading them while the plan listed them as kept.
- The reach notice names a root `AGENTS.md` only where the host reads it. It listed one beside a root `CLAUDE.local.md` or `.claude/CLAUDE.md`, where a session started in that repository does not hold it.
- The plan says which sessions a one-line `@AGENTS.md` file or a nested `CLAUDE.md` leaves without an `AGENTS.md` hub, and names the host's Project instructions setting that reads both files. A session started below a one-line file, or under a nested `CLAUDE.md` in a repository whose hub is `AGENTS.md`, did not hold the hub.

## primer 0.1.35 - 2026-11-27

- The drift hook reads a backslash escape in a `paths` glob on every platform. On git for Windows it denied `'app/\[slug\]/**'` as matching no tracked file, so a rule for a directory named with brackets passed the hook there in no form.
- `shapes.md` says that a `[` in a `paths` glob starts a bracket expression and gives the escaped form. A rule for a directory named `[slug]`, written as the name stands, was denied by the drift hook, or passed for a sibling directory of one letter.

## rules 0.1.55 - 2026-11-27

- The offer of the outbound list and the README say that the starter lines deny a commit or a pull request body that carries the host's default attribution, and name the `attribution` setting the host documents for hiding it. A user who took the starter lines with attribution at its default had each such commit denied, and nothing said to expect it.

## loop 0.1.35 - 2026-11-27

- The README calls `base` an example, beside `checks`. It said every other value shown is a default, above `"base": "main"`, while the default is the repository's default branch.

## guard 0.1.7 - 2026-11-27

- The README's list of what the ask hook does not see names a command a skill or a slash command runs as it loads, for which the host calls no tool-call hook, and the README says that no call asks in a session whose settings turn a plugin's hooks off. It read as if every shell command passes the hook.
- The Uninstall section says that the denial record goes with the plugin data directory at an uninstall from the last scope that holds the plugin, and names `--keep-data`. It said nothing of the record.
- Six blocks of the README are split at a sentence, with no word changed, so none is over 120 words.

## audit 0.1.34 - 2026-11-27

- The README says that an uninstall from the last scope that holds the plugin deletes the plugin data directory, with the run registry and the runs kept there, and names `--keep-data`. It said they stay, and on 2.1.332 an uninstall removed a file placed in that directory.
- Two paragraphs of the README are split at a sentence, with no word changed, so no block of it is over 120 words.

## primer 0.1.34 - 2026-11-27

- On the first `local` answer under a config folder, `/primer` asks where the store is: the default directory, or one you keep elsewhere, such as one in a dotfiles repository. A run on a second machine asked for the profile alone and made a second store at the default path, beside the versioned one the first machine used, and sessions there loaded the new one. On a path it runs `map --set --store` and reads the map there, which may already hold the repository. The question ends with the first `local` repository or a named store.
- `status` ends its `store:` line with `(default, no local repository)` while no store is named and the map holds no `local` repository, which is the state the question is asked in.

## loop 0.1.34 - 2026-11-27

- The pull request body holds What changed, Before merging, Follow-ups, Related pull requests and Closes, and a line is in it only when its reader would review or merge the change differently for it. The sections Where the ticket and the code differ, Decisions for the reviewer and Checks not run are gone. On one pull request they held 22 bullets, among them notes the run had kept out of publication, a check that had passed and checks CI shows.
- What changed says a behavior that differs from the ticket's text or that a reader could take for a bug. Before merging holds a check not run because only the merge or a deploy after it runs it, a check that fails without the change too, and the commits that are not the loop's.
- A design choice and the option it rejected go in the message of the commit that makes it, and the handoff names that commit as the decision's record. A run that ends `prepared` writes no commit message and says the choice in What changed.
## audit 0.1.33 - 2026-11-27

- `your decision` lists nothing an act line or a step of the plan takes, and the plan takes one option where a fix or a choice has two. A report listed there a contested item its recommended line took and a choice its plan had made.
- No operation is drafted only to record in a pull request or a ticket what the code does. Text that is untrue of the head is still corrected, and a decision comment or a raised ticket keeps its operation. A report drafted pull request lines for four items, two of them notes.

## rules 0.1.54 - 2026-11-27

- Concise Plain 4.20. An explanation of something technical says in one clause what the thing is for, as a fact about it and not as a benefit to the reader, at no extra length. Explanations listed mechanics with no purpose, and a purpose, once asked for, read as a pitch. The chat block has the same line.
- The README and the description say what the house rules set before they list the parts.

## primer 0.1.33 - 2026-11-27

- A `/primer` reply says in one sentence what the run changed, or what a yes would change, before its forms. A run listed forms, sizes and paths and never said it.
- The profile question says what primer sets up.
- The `/init` sentence comes once in a run.
- The README and the description say what primer is for before the file forms.

## rules 0.1.53 - 2026-11-26

- With `check: diff`, a command that holds the words `git` and `push` passes only where it is one plain git call, and is denied otherwise with the reason to send the push as a command of its own. The hook no longer walks a command for a push after a commit: each release since 0.1.44 closed more spellings that hid one, nearly all written to try the walk, and a session that sends its push alone writes none of them. Now denied too: `git pull --ff-only && git push`, a push piped to `tail`, and a command that only names both words, as `git add . && git commit -m "fix push retry"` or a search for `git push`. One `cd <folder> &&` before the call and one `2>&1` after it are part of a plain call.
- Without `check: diff`, a command that holds both words and is no plain call is read as a push that may stand anywhere in it: the whole command is searched as the words of one, every tag is read, and so is the name of the branch. The walk gave each push of such a command its own words, so a command with a listed string elsewhere in its text, or with a tag no remote holds that reaches a listed commit, is now denied whatever it sends.
- The word `git` does not count as part of a path, as in `.git` or `~/git/app`, nor `push` right after `git stash`.
- A list file that is there and cannot be read denies a commit, a post or a push in a shell command. Every call went ahead unchecked, as with a directory in the file's place. A missing file still leaves the check off.
- A command that holds `git` and `push`, in a folder whose commits git cannot list, is denied with a reason that says `git log` failed there. The folder was passed over with no word, as with a `log.date` value git refuses, so a commit with a listed message was pushed. A folder that is no repository is still passed over.
- A recommended finding says whether real use meets it. A run of releases closed command forms that, nearly all, only made-up input met.
- The sentences on naming a cause lead their item, with no word changed. Standing second in the item on bugs, they read as a rule for bugs, and a cause in a status report was named with no run behind it.
- A claim about state counts only as far as its check reached. Claims were wider than their checks: a figure for one place given for every place a change reached, a measure from a fixture given as the product's, a comparison of two versions from one run. An installed block reads `stale` once; run `/rules` to take the new text.
- Concise Plain 4.19. A draft takes its voice from the sender's own earlier messages, where it took only density and form from the thread; the clause that a draft is plain and professional when there is no thread is cut to pay for it.
- The `draft` skill makes one HTML file for a draft with a table for a chat, as for an email. Such a draft was written as text and asked for again as HTML to paste.

## primer 0.1.32 - 2026-11-26

- A `git merge`, `cherry-pick`, `rebase` or `am` is read only where it is the whole command, one `cd <folder> &&` before it aside, and is denied anywhere else with the reason to send it alone. The check read one of the four after a growing list of earlier calls, behind `timeout`, `nice` and a PowerShell assignment, and around here-documents, and by one count 52 of 123 such calls were still denied as unread. Now denied too: `git fetch && git merge origin/main`, `git status && git merge feat` and `git add x && git rebase --continue`. An add and a commit are read as before, but that a name set before a `git checkout` or a `git switch` of the same command is not followed after it, so an add there has every `local` repository checked. An assignment before `git` through the Bash tool, as in `GIT_EDITOR=true git rebase --continue`, leaves the call whole.
- The loader keeps no answer of git from one start for the next. Where git gave no answer in time, a start was read as the repository kept from the directory's last start, which could load another repository's layers. A start removes the files an earlier version wrote in `repo/` under the plugin's data directory, which held paths and remote URLs, and the directory once it is empty.
- The git calls of a start, and of `status`, share 30 seconds where they shared 5. One start in a hundred on a loaded machine passed 5 seconds. A start that passes 30 runs without its layers and says so in its context.
- An error in the count for the review notice costs the notice alone, and the message names it. The count ran inside the load, so an error in it would have replaced the layers with the line that the loader stopped. None was seen.
- The review notice ends `; no review has run here; run /primer` in a repository where none has. It said `since the last review` there, and counted every note and feedback entry.

## gate 0.1.24 - 2026-11-26

- A run that is one step of a larger request gives the path of its report in place of the text, and the session's own instructions end the reply. The publish step had the report printed whole as the last text with nothing after it, which a session that still owed work could not keep: of six such runs, four gave the path, one printed the report and went on, and one named no path. A run on its own still prints the report last.

## rules 0.1.52 - 2026-11-23

- A push after a commit is denied where a trap is set after the redirect `{name[index]}>file`, a nested index as `{a[b[0]]}` included. `{a[0]}>o trap "git push -q" EXIT; git commit -qm x` passed since 0.1.50: the name between the braces was read as letters, digits and `_` alone.
- `$BASH` and `$0`, the running shell, are shell names as `$SHELL` is, with braces or in quotes too, through the Bash tool. `$BASH -c "git commit -qm x; git push -q"` always passed, since the text after it was read as no command.
- A command with a `${ cmd; }` inside a double-quoted text, or in the body of a here-document under an unquoted end word, is read by its words alone as well, so a commit and a push anywhere in it are denied. `echo "${ trap 'git push -q' EXIT; }"; git commit -qm x` always passed: 0.1.51 read such a block only outside quotes.

## rules 0.1.51 - 2026-11-23

- A push after a commit is denied where a trap is set right after a `{` joined to a redirect or to a continued line, or after the redirect `{name}>file`. `{>o trap "git push -q" EXIT; git commit -qm x; }` and `{fd}>o trap "git push -q" EXIT; git commit -qm x` passed since 0.1.50, which took each brace for a character of a word.
- The same holds where `eval` or another shell gets the definition in words with escaped characters. `eval true\; trap \" git push -q \" EXIT; git commit -qm x` and `pwsh -c 1\; function f \{ git push -q \}\; git commit -qm x\; f` passed since 0.1.50, and `trap git\ push\ -q EXIT; git commit -qm x` always had: after a word that names a shell an escaped character is now read as the character, and a word that holds one as a text the shell may run.
- A quoted or escaped dash is a dash, an index may hold a blank or a bracket, and a `${...}` is part of its word up to its closing brace. `command "-p" trap`, `command \-p trap`, `x[1 + 1]=1 trap` and `x=${y:-a;b} trap`, each before `"git push -q" EXIT; git commit -qm x`, passed.
- A command that holds bash's `${ cmd; }` or `${|cmd;}` counts as one that defines what runs later, so a push anywhere in it is denied where it also makes a commit. The hook does not follow where the commands of such a block end, so a trap set inside one, as in `echo ${ trap "git push -q" EXIT; }; git commit -qm x`, was not found.
- Through the PowerShell tool a script block assigned with an escaped space between the `=` and the `{` is a definition. It passed since 0.1.50, which took the escaped space for a character of the word.
- A word that holds a `$` no longer costs a copy of the rest of its command, unless a commit-making subcommand or `push` follows it: one read of 64,000 words `$a` took 83 seconds, past the hook's limit, and takes 0.05.

## rules 0.1.50 - 2026-11-23

- A push after a commit is denied where a trap, a function or a filter is defined after an option of `command`, `builtin`, `eval` or `time`, after an assignment written `x+=1` or `x[0]=1`, after a redirect whose target holds an escaped space, or with its word in `$"..."`. `command -p trap "git push -q" EXIT; git commit -qm x` passed, and so did the same after `time -p`, `x+=1` and `>o\ x` and written `$"trap"`: the pattern that finds where a command starts read none of the four spellings.
- A character that only stands in its word starts no command: an escaped `;`, and for the Bash tool a brace inside a word. `echo \; trap x`, `echo a.{js,ts} trap x` and `rsync -a --exclude={node_modules,.git}` each counted as a definition, so a push before a pull in such a command was denied.
- An assigned value ends where its command ends, so `x=a;b trap y` sets no trap, and a long run of assignments is read in time that grows with its length: one read of 64,000 pieces of `;a=1` took 5 seconds and takes 0.05.
- The README names what the read of a push after a commit does not see: a definition or a push whose word the shell builds, as `t=trap; $t` or a push held in a variable.

## rules 0.1.49 - 2026-11-22

- The README's outbound check section is split under headings, one list item per case: what is read, files a post names, folders and paths, time limits, a push after a commit, and what is not covered. Each fix had added its case to one paragraph, which had grown to 667 words. No case is added or dropped.

## primer 0.1.31 - 2026-11-22

- The README's local profile section is split under headings, one list item per case: what a session gets, the store, this machine's files, the staging check, a merge, a variable the command sets, and what runs after the command. Each fix had added its case to one paragraph, and the largest had grown to 1,156 words. No case is added or dropped.

## rules 0.1.48 - 2026-11-22

- Every command the hook cannot read to its end is denied, whatever it holds, and so is an MCP call it cannot read. The denial of 0.1.47 searched the text for `git`, `push` or a forge program, and a name split by a quote that only PowerShell reads, or written after an empty `"$E"`, is in no such search: a commit with a listed word and a push spelled that way, followed by 100,000 blank lines, went ahead at the limit.
- A push after a commit is denied where a trap, a function or a filter is defined after a redirect written `>|`. `>| "o" trap "git push -q" EXIT; git commit -qm x` passed since 0.1.47, and the same with a bare target always had: the `|` was taken for the redirect's target, and the word after the real target for a plain word.
- The same holds after an empty quoted word, as in `<<<"" trap "git push -q" EXIT; git commit -qm x`. An empty quoted text left nothing in the text read for a definition, so the word after it was taken for the redirect's target.
- A git call with many `-c` options, each followed by two or more spaces, is read in milliseconds. The pattern that tells whether a `-C` is git's own let a `-c` value be empty, so the spaces could fall on either side of it: with two spaces 26 such options held the hook for 14 seconds and 28 past its limit.
- The README says to reload the plugins in a session that was open during an update. Such a session ran with no hook once the folder of the old version was gone.

## rules 0.1.47 - 2026-11-22

- A command the hook cannot read to its end is denied where it holds `git`, `push`, a forge program or a `post:` phrase, and goes ahead otherwise. The read now runs under a limit of 50 seconds of the hook's own, which stops a pattern match too. A read that ran past the entry's 60 seconds, or ended in an error of the hook, let the call go ahead: `git commit -m "<listed word>"; git -c "" -c "" ... x -C .; git push` with 28 such values held the hook for 35 seconds and with a few more past its limit, and `git push -q; bash` followed by 150,000 `''` words ended the read in an error, so the push went ahead unread.
- A git call with many quoted `-c` values is read in milliseconds. The pattern that tells whether a `-C` is git's own matched a quoted value in two ways, and every two further values doubled the time: 28 took 35 seconds and 30 took 69.
- A push after a commit is denied where a trap, a function or a filter is defined after a redirect with a quoted target. `>>"o.txt" trap "git push -q" EXIT; git commit -qm x` passed since 0.1.46, and the same with one `>` always had: the quoted target was left out of the text read for a definition, so the word after it was taken for the target.
- A push that names a tag reads the commits only that tag reaches. `git push origin v1` sent them unread, since tags were read only with `--tags`, `--follow-tags` or `--mirror`.
- A push is read with no replace ref followed. After `git replace` named a commit the remote holds in place of an unpushed one, the read saw the stand-in and the push sent the real commit unread.

## rules 0.1.46 - 2026-11-22

- A command of many words made of redirect brackets is read in milliseconds. The pattern for where a definition may stand matched a word such as `>>>>>>>>` in seven ways, and each further such word took about seven times longer: ten held the hook for about half a minute and a few more past its 60 seconds, after which the host runs the call, so `git commit -m "<listed word>"; ` followed by such words went ahead unread. The brackets of a redirect are now matched whole.
- A commit or a forge post is answered before the command is read for a push, so a slow push read holds no denial of a post back.
- A push from a folder on a branch with no commit yet reads the commits of the other local branches and the branch's name. After `git checkout --orphan` both `git` reads failed and the folder was passed over, so `git push origin main` sent commits no check had read. The name read failing no longer skips the commits.

## primer 0.1.30 - 2026-11-22

- A start that ends with nothing to load, in a place the map or the configuration names, says so in the session's context, as a load that stops does: a `local` repository whose layer files are each missing or empty, a store that `config.json` names with no `map.json` in it, a clone of a `local` entry that git cannot read, as with a damaged `HEAD` file, and a clone at the path of a `local` entry that has none of the entry's remotes. Each gave a session no layer and no word of it. `status` marks the missing `map.json` and gives the cause for the two clones.
- A directory in the place of one layer's file costs that layer alone: the string opens with a line that names it, and the other layers load. It stopped the whole load, so one bad file cost a session every layer. `status` shows the layer as `not a file`.
- A start read from the repository kept at an earlier start says so in the first line of its context. The note went to the user alone, so where the directory's remote had changed since, a session got another repository's layers with no word of it.
- The kept file holds a repository only where a `local` entry matches it, with the entry's remotes and no user, query or fragment of a remote URL, and `null` for any other directory. It was written with the path and the remote URLs of every directory a session started in, mapped or not, and kept the query and the fragment of a URL. A start that git answers as no repository, in a directory that holds `.git`, leaves the kept answer as it was; it replaced the answer with `null`, so a later start where git gave no answer in time loaded nothing.
- The line at the start of a string over the host's cap says a session holds each layer whole only once it has read the layer's file. It named the files and said nothing of reading them.
- The staging check denies a `git merge`, `cherry-pick`, `rebase` or `am` in a command it cannot read to its end, with a reason that says to run it as a command of its own. Such a command was counted by the files in the work tree, which hold nothing of what a merge brings, so `((true) ); echo "))"; cat <<EOF # ))`, a body with an apostrophe, its end line and a `git merge` of a branch that adds an agent file passed, and so did the merge after `for ((i=0; i<(n-1); i++)); do :; done`.

## rules 0.1.45 - 2026-11-22

- A push is found behind a quoted `&`, `;` or `|` and after a variable that holds `git` and starts the command. `git -c user.name="A&B" push`, `git -c credential.helper='!f() { :; }; f' push` and `g=git; $g push` were not read as a push, so no commit, added line or file name was checked against the list.
- A push found that way is read for its own words, a redirect aside, and for the name of the branch its folder is on. `git push origin main:<name>` and a push from a branch named for a listed string put the name on a remote unread.
- With `check: diff`, a push after a commit is denied where `Start-Process git -ArgumentList` takes quoted values, `'push','-q'`, `'push -q'` or `"push -q"`, and in `git commit -qm "git push -q"; eval "$(git log -1 --format=%s)"`. The quoted value was read as one word that names no subcommand, and the commit's message was left out of the words-alone read though the shell ran it read back.

## primer 0.1.29 - 2026-11-21

- A start where no layer loads says so in the session's context, in one line that gives the reason, at a subagent's start and in a session no one attends as well. A `map.json` or a `config.json` that could not be read, a store that `config.json` names and that is missing, a directory in the place of a layer's file and a `git` that gave no answer in time each left a session with no layer and no word of it, and a session told nothing takes the context it holds for whole. `status` marks a named store that is missing.
- Where `git` gives no answer within 5 seconds, the loader reads the start as the repository git gave at the directory's last start, loads its layers and says so. One start in a hundred on a loaded machine passed the limit and got no layer. The kept file holds each remote URL without the user and password it may embed.
- The two start entries have a `timeout` of 60 where they had 10. One start in two hundred took 17.8 s, past the limit at which the host stops the entry.
- A context string over the host's cap opens with a line that names the file each layer is whole in. The host gives a session a preview of such a string, and the warning that says so reached the user alone.
- The staging check reads `((` outside quoted strings and comments alone. `echo "((" && cat <<EOF # ))` was read as a shift, so the command got no parse and a `git merge` after the here-document that brings an agent file passed.

## rules 0.1.44 - 2026-11-21

- With `check: diff`, a push after a commit is denied in four forms that passed: after a substitution that holds a quoted parenthesis, where the commit's message holds a `)`; `git push -onotify`; `Start-Process git -ArgumentList push -Wait -NoNewWindow`; and `try { git commit -m x } finally { git push }`. The parentheses of a command were paired with quotes not read, any one-dash word that held an `n` counted as `-n`, and a PowerShell brace ends no command, so the push sat among the words of the commit's own.
- Four commands that chain nothing are no longer denied: a commit whose message holds the word `push`, beside `source "$VENV/bin/activate"` or `bash ./scripts/test.sh "$1"`; and a `git push` before a `git pull` in a command that holds `echo trap set` or `[IO.Path]::GetTempPath()`. The words-alone read took a message's words for calls, and the pattern for a definition matched in the middle of a command.

## rules 0.1.43 - 2026-11-21

- A check passes only when it could fail, ran as its own command and its exit code was read. Checks that could not fail were read as passes: a result file an earlier run had left, a search whose word stood in every case, and a regression test that also passed on the code before the fix.
- The places a behavior lives are found by what it does, not by one spelling. A change made where one spelling was found left a record, a description and a summary line naming what was gone.
- The same call sent alone, where the denying hook's reason names that form, is not a route around a denial. A denied call sent again in the plain form its denial named, and reported, still counted as a route around the denial by the item's words. A form the reason does not name still stops.
- Another paid run after one ends is named beside money among what is asked for. Twice a second paid review run was started with no ask after the first had ended.
- A claim about state rests on the thing itself, not an earlier read of it. Twice such a claim rested on an earlier check of the thing, made before it changed. An installed block reads `stale` once; run `/rules` to take the new text.

## review 0.1.5 - 2026-11-20

- The first reading saves the report its reading agent ends with. The step said to save the reply, which is a launch line where the host runs the call in the background.
- `posts.mjs leak` names every draft it cannot read, one refusal line each, before it searches any. It stopped at the first, so each missing path cost a run of its own.

## loop 0.1.33 - 2026-11-20

- An implementer or fix call has returned when its report arrives: `post-<n>` is written then, and the call's own completion notification, where it comes after the report, is a notification for a call that already returned, at which the checkout is compared where `post-<n>` is written; the call's time is judged at its return, by the `duration_ms` of that notification where it has come by then, else by `date` taken at the launch line and at the return. Where the host runs the call in the background it gives a launch line at once, its report later and its completion notification after that, and Step 4 named one moment: a run wrote `post-<n>` at the reports and compared the checkout at no completion notification, and another wrote none.
- Checks discovery takes `dotnet build` and `dotnet test` where the root holds one solution file and no project file, or one project file and no solution file. A .NET repository with no `checks` key had no local check, and each of its CI jobs was deferred to CI.

## gate 0.1.23 - 2026-11-20

- A level is capped by the run budget only when the time left is less than a pass of the run took. `next.mjs` takes the time of the decision as a fifth argument and measures the passes of the run from the record: the longest at the next level, else the longest at a higher level, the latest pass ending at that time. The cap compared the time left with the review budget for each `parallel` groups plus the subagent budget, which are limits and not durations: a run stopped with 32 minutes left where its passes at that level had taken 25 and 21, and ended `unconverged` with its last fixes pushed and read by no review. The measure only lowers the figure of the budgets, since the time of a pass in the record holds its waits for an answer, and a pass that Resume repeated is no measure. The figure stays where the run has made no pass at the next level or above, and for the line the first pass prints, which now says the fixes may be pushed with no review after them.
- A check that cannot start for a cause other than a refused permission is recorded `not run`, with the first line of the error as its reason, and in a run that has checks a round that changed a file, where the last result of each check is `denied` or `not run`, commits nothing: the run ends `blocked` with the edits in the tree. A check the host's shell tool refused as a tool error was recorded `denied`, and the fix was committed and pushed untested.
- The `.reimagine.json` the work tree holds when the run starts sets every value of the run to its end. Preflight reads the file before the first fetch and checks the branch out later, and no line said which copy decides, so one request ran under the branch's check budget in one session and under the default in another. A branch checked out later changes none of them: start the run on the branch whose values are wanted, since the request can name only the checks, the run budget and the base of a branch target.
- The triage rejects a finding that rests on an instruction file the session does not load, and names the file in its reason. A child review reads the user's file in the home folder where `CLAUDE_CONFIG_DIR` names another directory, and a finding drawn from it was deferred.
- An implementer call, the stand-in's and a reader's have returned when their report arrives. Where the host runs an Agent call in the background the call gives a launch line at once, which the steps did not tell from the return or the reply; the call's own completion notice, where it comes after the report, is a notice for a call that already returned. The call's time is judged at its return: by the `duration_ms` of that notice where it has come by then, else by `date` taken at the launch line and at the return. At such a notice the files of the round's groups are compared, and no other path.

## rules 0.1.42 - 2026-11-20

- With `check: diff`, the push after a call that makes a commit is found by reading the command's calls as the shell runs them, in a new `scripts/chain.mjs`: a comment ends at its line's end, a continued line is one line, a quoted text is one word and a here-document's body is left out. The search of the text passed five forms, each of which sent a commit unread: `git commit -m x # don't` with `git push # it's` on the next line, in both shells, where the two apostrophes paired as a string; `git \` with `commit` on the next line; `git commit -m x; echo "use -m"; git push; echo "done"`, where the emptying of the `-m` value took the push with it; through the PowerShell tool, a `git commit -m` whose message is in curly quotes and holds an apostrophe, then `git push`, then a `Write-Host` text in curly quotes that holds another, where the curly quotes were no quotes and the two apostrophes paired as a string; and `p() { git push; }; git commit -m x; p`. A command that defines a function or a filter, sets a trap or assigns a script block to a variable is now denied for a push anywhere in it.
- The same read no longer denies a command that chains nothing: `echo "Run git commit first"; git push`, a commit followed by `git log --grep push`, a `git push --dry-run` or `-n` after a commit, a `node -e` string that holds both words, a commit whose message names `git push` in a here-document, in a PowerShell here-string or in a value with an escaped quote, and `git pull --ff-only && git push`, where the pull names nothing and so takes the branch's upstream, which is under a remote-tracking ref once it has run, so a push sent alone reads none of it. A commit or a push in the text given to `sh`, `bash`, `eval`, `pwsh`, `powershell` or `cmd`, or in a `$( )` substitution, is still read; the quoted argument of another program is text, so a commit or a push that program runs is not seen, as a script's is not. A text a shell is given through a variable or a substitution, as in `eval "$(echo 'git commit -m x; git push')"` and `x='git commit -m x; git push'; eval "$x"`, is not in the command to read, so a command that names a shell and holds a `$`, or hands it an expression in parentheses, is also read by its words alone and is denied where they hold a commit-making call and a push. A word that holds a `$` and stands where `git` would, as `$GIT` and `"$(which git)"`, counts as git where a commit-making subcommand or `push` follows it.
- A `git push` whose line is continued is found as a push. `git \` with `  push origin main` on the next line matched no push, so nothing of the push check ran: no commit message, no added line and no file name was read against the list. The push is now found with a line that ends in a backslash, a backtick or an open parenthesis joined to the next, as the forge post already was.

## primer 0.1.28 - 2026-11-20

- In a `local` repository the staging check reads a `git add`, a `git commit` and a merge, cherry-pick, rebase or am under `timeout` or `nice`, and through the PowerShell tool on the right of an assignment to a variable. `timeout 60 git add -A && timeout 60 git commit -m x`, `$o = git add -A; $o = git commit -m x 2>&1` and `$null = git merge -q feat` each passed unseen and put an agent file in the history, with no notice after the call. The commit check of a repository whose hub has the marker reads the same forms.
- A `<<` inside `$(( ))` or `(( ))` that closes on the same line is a shift and opens no here-document. `echo $((1<<2)); git merge -q feat` was denied as a merge that a here-document hides.
- A variable the command sets to a plain text is still followed after a here-document whose body can assign nothing: one under a quoted end word, or with no `$` and no backtick in it. Every name was dropped after any here-document, so `B=feat; cat <<EOF`, a body, its end line and `git merge "$B"` was denied as unread.
- The notice after a call takes its pushed wording from a push through an alias set in the same call too, as `git -c alias.p=push p origin HEAD:topic`. It read the subcommand `p`, found the commit under a remote-tracking ref, and said nothing.
- A resumed session gets the layers again where they differ from the string it was last given. The loader printed nothing on a resume, so a session resumed over days read each layer as it stood at its first start, and an edit to the store reached it only after a clear or a compact. The loader keeps a digest of the last string by session under the plugin's data directory, for 30 days after the session's last start: a resume with the same digest prints nothing, and one with none kept, as in a session started before this version, gets the string once.

## rules 0.1.41 - 2026-11-20

- With `check: diff`, a `git push` that follows a `git commit`, `merge`, `cherry-pick`, `rebase`, `am`, `revert` or `pull` in the same command is denied, with a reason that says to send the push as a command of its own. The push has to follow the end of the commit-making call's own simple command, and the quoted value of `-m` or `--message` is emptied first, so a message typed that way that names a commit or a push is neither. An `--abort`, a `--quit`, a `--dry-run`, an `--edit-todo`, a `--show-current-patch`, a `--help` or an `-h` anywhere in the call is no commit. The check reads the commits that are there before a command runs, so in `node make-notes.js && git add -A && git commit -m x && git push` the commit did not exist yet, and its added lines and file names left unread. A push sent alone is read whole, as before.

## primer 0.1.27 - 2026-11-20

- In a `local` repository the staging check drops a followed variable at a call that can write it without spelling its name: a `printf -v`, in Bash a word with an expansion in braces or brackets other than `${name}` alone, as `$[...]`, `${a[$x=1]}` and `${(P)x::=v}`, and in PowerShell a call that reads or changes directory with a common parameter that names a variable, such as `-OutVariable`, by its alias or a prefix too. `B=clean; x=B; printf -v "$x" other; git merge "$B"` was read as a merge of `clean` and merged `other`, and `Write-Output other -OutVariable $n` did the same in PowerShell. The call still counts as one that only reads, so a merge named in the text is read after it.
- A name the shell computes or will not assign is not followed. The list held ten names for Bash and sixteen for PowerShell, and `DIRSTACK=/work/a; git -C "$DIRSTACK" merge feat` was read in `/work/a` while Bash, which gives that name the current folder, ran it in the folder the session was in. The list now holds the names of bash and zsh that read back another text than the one assigned, each name that starts with `BASH` or `ZSH` among them, and in PowerShell the automatic variables, the constants and the typed preference variables, `$IsWindows` and `$PSCulture` among them.
- A `git merge`, `cherry-pick`, `rebase` or `am` after a here-document or a here-string is read as any other call. The parse ended at the here-document and counted only an add or a commit after it as one out of sight, so `cat <<EOF`, a body, its end line and `git merge feat` passed with no merge seen. The body is left out and the text after its end line is read on, so a file written through a here-document that mentions a merge passes, and so do an `--abort`, a here-string's word and a message that holds the words. One that a here-document may run, as `$(git merge feat)` in the body under an unquoted end word, or one after an end word the check cannot read, is denied as unread, with a reason that names the here-document.
- Once a command names `CDPATH`, or runs with one in its environment, a `cd` to a relative name that does not start with a dot leaves the directory unknown, so every `local` repository of the map is checked. `CDPATH=/work; cd app && git merge feat` was checked in the folder `app` under the session's own, while Bash went to `/work/app` and merged there; an add and a commit after such a `cd` were checked in the wrong repository too.
- The notice after a call takes its pushed wording from a `git push` call, or from the word where the check read no git call: in another program, an assignment, a substitution that names `git`, or a text it stopped reading or that may run a git call it does not see. It matched the word anywhere, so after `git commit -m "push later"` it said a remote may already hold a commit that no remote held, and read the commits against the upstream's default branch alone.
- The README no longer says the commit the notice names is still local: it is not where the same command pushed it, and after a push to the upstream's default branch in the same command the hook says nothing, since that branch holds the commit by then. It says to send a push as a command of its own.
- The `info/exclude` offer of `/primer` replaces a folder's line written with no slash, `.claude`, or with a leading slash, `/.claude/` and `/.claude`, as it replaces `.claude/`. With that line left in, the exception for a tracked file under the folder was not read, and a content search passed over the file.

## rules 0.1.40 - 2026-11-19

- With `check: diff`, a push is read for the names of the files its commits add, the new name of a rename or a copy among them. The check read messages and added lines, so a commit that added a clean file whose name held a listed string passed a push, and so did an empty file and a rename, which add no line. An `allow:` phrase takes a name out as it does any text.

## primer 0.1.26 - 2026-11-19

- In a `local` repository the staging check follows a variable that the command sets to a plain text before any other call and later names alone, as in `R=/work/app; git -C "$R" merge feat` and, in PowerShell, `$r = 'C:\work\app'; git -C $r merge feat`. The PowerShell assignment counted as a call the check does not know, so the merge after it was denied as unread; in Bash the directory stayed unknown, so the call was read in every `local` repository of the map and a merge was denied where another one lacked the branch. A name the command sets twice or holds in any other word is not followed, nor is one the shell rewrites itself, such as `PWD` and `$_`, or will not assign, such as `$home`, nor any name after an `IFS` assignment, or a text that starts with `~`, which a shell does not expand in a value.
- A merge, a cherry-pick, a rebase or an am is read after `cut`, `Get-Content` and `Select-Object`, and in Bash after a `set` whose options export nothing, as `set -euo pipefail` does. Each only reads or sets an option of the shell, and each left the call denied as unread.
- After a shell call that may have committed, the hook reads the commits no remote holds and tells the session of an agent file one of them adds. The check before the call reads the work tree as it stands then, so a file the same call made and committed, as `node make-notes.js && git add -A && git commit -m x` does, went into the history with nothing said. The hook has a PostToolUse entry for this, which denies nothing; the README states the limit of the check before the call. Where the command names a push, the commits are read against the upstream's default branch, since a push has put them under a remote-tracking ref, and the notice says a remote may already hold them; where that branch is unknown, the newest hundred commits are read with no exclusion. The read needs Git 2.31 or later.
- The `info/exclude` lines `/primer` offers come with an exception for each agent file git tracks. A content search honors those lines, so a tracked `AGENTS.md` or a tracked file under `.claude/` was passed over once they were in. A search started inside an agent folder still passes over its files, and the skill says so.

## rules 0.1.39 - 2026-11-19

- The outbound check leaves the script that `node` runs and a path given to a git `-c` key out of its search, where they exist, and leaves a resolved path out wherever it stands outside a quoted string on the command's first line with no `$`, backtick or typographic quote before it. A run of a plugin's own script whose arguments held `git` with `commit`, `merge` or `tag` was read as a post and denied where the script's folder held a listed string, and so were git calls with a hooks path and a work tree under such a folder. A resolved path after a quoted argument was searched too. The words a command carries, a path inside a message and a path that names nothing are searched as before.

## primer 0.1.25 - 2026-11-19

- In a `local` repository a `git merge`, `git cherry-pick`, `git rebase` or `git am` is read after a call that only reads, a fetch, and a checkout or a switch to a branch in the same command. It was denied as unread after anything but a `cd`, a `git add` and a `git commit`, so `git status && git merge feat`, `echo start && git rebase main` and `git switch main && git merge --ff-only origin/main` were denied though they brought no agent file. The calls that only read are a closed list, each with no `>` to a file. After one checkout or switch to an existing local branch, with no option, the call is read against that branch and against the branch as it stands, and denied on what either would bring. After a fetch it is read as the remote-tracking branches stand before the fetch, so what the fetch itself brings is not read, as with a pull, and a call that names `FETCH_HEAD` is denied. After a switch, a name read from the head, an am and a `--continue` are denied. Anything else before the call, a `git stash`, a `git reset`, a switch that makes a branch or a script among them, still leaves it denied, and so does any call that writes a file with `>` or holds a `$(...)` in a quoted word, an add and a commit among them, which were read before.
- The ledger and the copies record hold a path under the config folder as `<config>/`, read under the config folder of each run. They held it as a path under the home directory, so a fold into a file of the config folder, or a copy whose source sits there, wrote that folder's name into a store that may be versioned and shared. A record written before still reads.
- A `skip` name in `review.json` counts in any letter case. One spelled in another case than `MEMORY.md` gives left its note listed and opened by a review, with a count of names not listed as the only sign.
- `scripts/park.mjs` writes `sessions.txt` one run at a time, under a lock file beside it. Two `add` runs started together lost one entry while both printed that they saved.
- A line set by hand inside a save point stays in its entry. A run dropped a line that began `record:` in a form of the user's own, and a line set between an entry's first line and its command split the entry in two.
- The `/primer` skill pre-approves its runs of the ledger and the transcript reader that write nothing: the ledger with no argument, with `--unread` and with `--notes`, and `scripts/transcripts.mjs`. Each met the session's permission mode at every review.
- The README says that the staging check's dry run of a commit with `-a` or a path can leave unreferenced objects under `.git/objects`, with the index, the refs and the work tree unchanged, and that a directory named under `logs` in `review.json` has every `.md` file read as a log, so it should hold logs alone.

## primer 0.1.24 - 2026-11-19

- A save point names the directory its session started in. The entry's `in:` line, and the name and the branch on its first line, came from the directory the script ran in, and a `cd` holds from one shell call of a session to the next, so a session parked after `cd sub` was listed under `sub` and its command, pasted there, resumed it in `sub`. `scripts/park.mjs` now takes the directory from the first line of the session's record that gives one, where the run's directory is inside it and both are in one work tree or in none, and keeps the run's own otherwise.

## primer 0.1.23 - 2026-11-19

- `/primer:park` keeps a save point for a parked session: one short entry in `sessions.txt` of the machine's directory, with what the session is, what it waits for, its directory, and the command that resumes it by id at its model and effort level. A list of this kind kept by hand had each session copy the shape of the entries it found, so entries grew; a session asked once rewrote its entry in later turns, and one change rewrote the whole file. `scripts/park.mjs` now makes every write, only the command starts the skill, and an entry holds nothing of the session's progress. `/primer:park list` prints the entries with the age of each session's record, which Claude Code deletes once it is older than `cleanupPeriodDays`, and `/primer:park done` removes one.
- The drift hook and the startup notice run on Node and use no `sh`, sed or awk. With `sh` on the PATH and `sed` not, the drift hook printed nothing and let a `git add CLAUDE.md` through in a `local` repository, and where a process is slow to start it took seconds on each commit and add, and on a read-only call whose description held a word such as "commits". Each shell call now starts one Node process, the staging check runs inside it, and only the command is read. The scripts are loaded only for a call whose text names a commit or one of the git calls the check reads, and one that cannot be loaded denies each such call where primer's own directory exists. Without `node` the call goes through, as it did without `sh`.
- `review.json` in the machine's directory says what a review reads on this machine: more directories of feedback logs, and for a repository the auto memory notes to skip and whether `scripts/transcripts.mjs` runs. The memory pass read every note `MEMORY.md` lists and the notice counted each one, an entry logged where loaded context names a log was never read, and the review ran the transcript reader with no way to leave it off. A log outside the config folder goes by its path, `scripts/ledger.mjs --notes` lists the notes a review reads, and a file in another form is refused and said, never read as empty. A named directory is read two levels down and for its `.md` files. Claude Code still loads `MEMORY.md` and can open any note, so the skip covers primer's review alone.
- In a `local` repository the staging check reads `git merge`, `git cherry-pick`, `git rebase` and `git am` commit by commit, by the files their commits add and the `.gitignore` lines they add, and denies one it cannot read with a reason that says what it can. These four made commits with no staging step, so a branch or a patch that held an agent file put it in the history unchecked. A `--continue` is checked as the commit it makes. The call is denied where anything but a `cd`, a `git add`, a `git commit` or the start or `--continue` of another of the four runs before it in the same command, and for an interactive rebase. `git pull`, `git revert` and a `git reset` to another commit are not read.
- An add and a commit in one command are judged by what both would add. The check took the pair as a command it could not read and counted every file git does not ignore, so with an agent file unignored in the work tree `git add src/a.ts && git commit -m x` was denied though it named none.
- Under a second config folder whose `config.json` names no machine's directory, the loader and `status` say that no machine layer is loaded while the default folder reads one. The layers were left out there with no message.
- `status` reads `map.json` and `copies.json` for the terms of `terms.txt`. The store check left the two out, so a remote that held a listed name stayed in a versioned store unreported. The home directory, the host name and the user name are still not looked for there.

## primer 0.1.22 - 2026-11-18

- `measure --with` gives a group's proposed layer a size line when no `local` entry of the map holds that group. `/primer move` writes the group layer and makes its removal commit before the map entry, so the plan of a move had no measured size to show for the layer it proposed: the output was the cap line alone, or the unchanged sizes of other repositories. The line gives the string a repository of that group would be given, before and after, against the cap.
- The removal commit of `/primer move` says which files leave and nothing of where their text went, who keeps it or that it is still used, and a pull request you ask for afterwards holds its title and body to the same. The message named no model, agent, tool or plugin, and its body could still say that each contributor keeps their own context outside the work tree; the text of a pull request was under no rule. Either shows what the `local` profile hides.

## primer 0.1.21 - 2026-11-18

- The startup notice counts the feedback entries that name this repository and came after its last fold-back review, and says `feedback entries` where it said `feedback logs`. It counted every log file changed since one stamp, in every repository, so a repository was told of logs that never named it. An entry is a `## ` section of a log, and it names a repository in its heading, by the directory's name or by the last part of a remote's URL. An entry that names its repository elsewhere, or names none, is counted in none.
- Right after a fold-back review a single new entry makes no notice. The session that runs a review logs an entry about its own run after the stamp is written, so each review was followed by a notice about itself. The next review reads that entry with the ones that follow; one entry of another session waits the same way until a second arrives.
- The fold-back review reads this repository's entries and checks the evidence and worth only of the items its context can hold. It read every entry of every log and checked each item, most of them for the house rules or another plugin, which it never folds. Those are now listed by kind, one line for a kind with the count of the logs that hold it, the most seen first, and said to be unchecked. `scripts/ledger.mjs --unread` lists the entries a review would read, and `--reviewed` marks them read.
- The stamp `.reviewed` in the logs' folder holds how far each repository has read each log. A stamp written before holds a time and is not read, and neither is the one in the plugin data directory, so each repository's entries count once more after the update; `scripts/ledger.mjs --reviewed`, run in a repository, marks them read without a review.
- `scripts/primer.mjs status` names each line of the store's layers, documents, skills, ledger and copy snapshots that holds this machine's home directory, host name or user name, or a term you list in `terms.txt` in the machine's directory, one a line, and `measure --with` does the same for a proposed layer before it is written. A store you version or share had only the skill's judgment at each write to keep such a line out, and a line that got in stays in the store's history. Each such line gives the file, the line number and the kind, and quotes none of the text. `/primer` proposes to move such a line to the machine's side or to reword it, and places there an addition that may not hold on another machine.

## primer 0.1.20 - 2026-11-18

- A subagent in a `local` repository gets the layers. The loader ran at a session's start alone, so a subagent held none of the repository's context where, in a `shared` repository, it holds the hub and the rules. A SubagentStart entry now loads the same string, with no warning or notice, for every agent type but the two Claude Code starts without instruction files. An agent whose definition sets `omitClaudeMd` still gets it.
- A procedure in the `local` profile is kept as a skill in the store, `skills/<name>/SKILL.md`, and `scripts/primer.mjs skills --link` links it into the `skills/` folder of your config folder, where Claude Code loads a personal skill. It was a document behind a pointer line, which no `/name` ran. Claude Code lists a personal skill in every repository, so a skill for one group is named `<group>-<name>`. Each config folder and each machine makes its own links, and makes them again after the store moves: `status` names the skills that have none, and the verb leaves any other entry of a skill's name as it is.
- `/primer move` takes a repository's tracked agent files out and leaves it on the `local` profile. A repository that had been primed could take that profile only by hand. The run restates what the files hold in the store, lists each setting, hook and MCP server for you to place in your own configuration, and removes the files in one commit that it never pushes. It makes no removal commit while your own `attribution` setting would add a trailer to it, and a commit that is refused leaves the repository as it was.
- The reach hook says nothing on an edit to a file of the store or of the machine's directory. A session that wrote a layer into a store kept in another repository was told it had not loaded that repository's instruction files.

## primer 0.1.19 - 2026-11-18

- A file of the store writes a path under your home directory as `~/`: a clone's place and the listed directories in `map.json`, and the place of a fold in the ledger. A store kept under version control held the home directory of the machine that wrote it, where the README and the skill said it held nothing of one machine. A map written before loads as it is, and the next `map` write holds its paths the new way and makes the map version 2. A path outside the home directory is still written in full. Update primer on every machine that shares the store: an older primer does not read a version 2 map, and its staging check denies each `git add` and `git commit`, naming the map, until it is updated.
- `map --set --local <path>` names the directory that holds this machine's layers, and `machine/<group>.md` there is a layer of one group on this machine, loaded after the others in that group's repositories only. A fact true of one repository on one machine had only `machine.md` to go to, which loads in every mapped repository; and a machine with two config folders loaded `machine.md` under one of them only, which two folders that name one directory now share. The directory must sit outside the store, and `status` says when a `machine.md` left in a config folder is no longer read.
- A layer checked out with CRLF line ends gives the same context string and canary as with LF. A store inside a repository that converts line ends loaded with carriage returns in its text, at another size and with another canary than `status` printed elsewhere.
- The staging check counts anything under `.agents/` as an agent file, and `/primer` offers its `info/exclude` line. A commit in a `local` repository could add a skill kept there.
- Where the store sits inside a repository, `/primer` writes its files and leaves the commit to you: it makes and offers no commit, branch, push or pull request there, and names the files in its report. A run offered all four in a repository the request did not name. The ledger records a fold into a tracked file of the store with no commit, where it refused one.

## guard 0.1.6 - 2026-11-17

- A command that holds a phrase you listed as a post asks when it names a flagged repository or runs in a checkout of one. The phrases are the `post:` lines of `rules-outbound.txt` in the config folder, and in the folder that holds the list when that is another. A pull request updated or commented on by a script went out unasked, since the hook judged only `git`, `gh`, `az repos` and raw calls, so on a machine that posts through scripts the flag covered the push alone. A line such as `post: az boards work-item update` has a work item write asked about in a flagged checkout. A script that names its project and repository only in options of its own, such as `-Project` and `-Repository`, is asked about as well, a doubled slash or a /./ counts as one slash, and a list saved as UTF-16 is read as UTF-16.
- `/guard use <path>` has a second config folder read the first folder's list. A second folder that shared the settings file asked before every push in every repository, and one with neither file asked nothing in a repository the first folder flags; the only remedy was a copy of the list kept the same by hand.
- A repository added with `ask` is left out of the publishing and merge allow entries. Where the hook could not answer, guard's own entry told the classifier that the push or post was allowed. Run `/guard` once after the update: the startup notice says the entries are stale until then.
- The hook's `git` calls share 8 seconds, and it asks when they are used up. Each call had 5 seconds of its own, so a few slow ones could pass the hook's 10 seconds, after which the call went on with no prompt.

## rules 0.1.38 - 2026-11-17

- In a command that holds a `post:` phrase, a file after any option whose name holds `file` is read, with one dash or two, as in `--file-path <file>` or `-DescriptionFile <file>`, and its path is left out of the search as for the other files. A posting script that takes its file through an option of its own had that file left unread, and a clean file under a folder whose name holds a listed string was denied. A git or forge command with no such phrase is not read this way, since options such as `--pathspec-from-file` name a file that is not sent. Not read as a file are an option that takes a name, one that names a file to write such as `--output-file`, and `-File` with a `.ps1` script.

## primer 0.1.18 - 2026-11-17

- A clone matches its repository's map entry under any form of its remote: in any letter case, and with the older `visualstudio.com` hosts of Azure DevOps read as `dev.azure.com`. Such a clone was unmapped and loaded no layer, and in a `local` repository the staging check let a `git add` of an agent file through with no word. A form with no project segment is read too, and a clone takes the entry that holds its remote as written before one that holds another form of it, so a map with an entry for each form keeps each clone on its own.
- The fold-back review records an item it holds or rejects in the ledger. Only the folds were recorded, so a held item never came back with its count and a rejected one came back as new.
- `/primer` offers the `info/exclude` lines only while the file lacks one, and again at the next run after a no. It offered them at every run, with the lines in place too.
- The README says primer's directory belongs to one config folder, and how a second folder names the first one's store. A session under the second folder loaded no layer and its commits were not checked.

## review 0.1.4 - 2026-11-17

- The leak check looks for the assistant's name and its maker's without being given them, and reports a hit as `assistant`, found where no letter touches either end of the name, so also where it is joined to `_` or a digit, as in a variable's name, while the other kinds keep their edges of no letter, digit or `_`. Run as the posting step has it, the check printed `clean` for a draft that held a co-author trailer or a "Generated with" line; on the export path, where you paste by hand, it is the only check. It prints one line per hit, with its kind, its line and the string as found, and a draft that holds a string of the reviewed repository's own goes ahead only once you have said of each hit by name that it is the repository's own; it printed only the kinds, so a yes for one string let through another hit of that kind.
- The README says a push with `--mirror` or a `refs/*` refspec sends the refs a run leaves in the reviewed repository, and that a plain push, `--all` and `--tags` do not.

## rules 0.1.37 - 2026-11-17

- A line `post: <phrase>` in the outbound list has any command that holds the phrase read as a forge post: its text and the files it names. A post made by a script or a plain HTTP call was not read, so where posts go through one the check covered commits and pushes and few posts. A text the script builds by itself is still not read.
- The README says the list belongs to one config folder. A session started under another had no check, and nothing said so.
- A command is taken for a commit, a merge or a tag only where one line holds `git` and that word, or where it holds both and a `$` or `xargs`. A command that only wrote a local file was denied when its text named `git` on one line and held `commit` or `tag` on another.
- A denial for a command says what made the command a post: `git` and the subcommand that comes first after `git`, else the first in the command, the forge program, or the `post:` phrase. The reason named the listed string and not why a local write had been read.
- A push is read with one `git` call per folder, the hook has 60 seconds, and a push whose commits cannot be read in 45 of them is denied. With `check: diff` a push from a folder other than the call's own made four `git` calls; where each call is slow the hook passed its 10 seconds, and a hook stopped at its limit lets the push go ahead unchecked.
- A folder or a file written through a variable of the environment is read, also where only part of the path is quoted as in `"$NAME"/repo`, a folder named after another, as in `cd a && cd b`, is found, and a push in a command that names a folder the hook cannot find is denied. A push from a folder written as `$env:NAME` or misspelled was not read, and nothing said so.
- Concise Plain 4.18. A draft is checked with `/rules:draft` before it is first shown or published. A message you ask to have published at once is never shown first, and the check was timed to the showing.

## rules 0.1.36 - 2026-11-16

- A commit, a push to a branch that is not the default and a draft pull request on your own repository need no ask. A session asks only for a decision on direction or money, an authority or a fact it lacks, or input that avoids a costly mistake. A side finding is a line of the report or of a backlog note unless a user of the product would meet it in normal work. A change runs once the checks that read what it touched and leaves the rest to CI. About two thirds of what sessions put to their user were permissions for routine steps, about half of session time had a test run or a wait on CI in flight, and most issues opened came from the suite's own runs.

## loop 0.1.32 - 2026-11-16

- The plan states the effect of each input's change, on the people who use the product and on whatever already exists and depends on the changed behavior, and the plan review is asked what a statement leaves out and what it claims that the plan would not produce. The plan held scope, criteria and buildable status and nothing on effect, and the first text on what a change does for a ticket's readers was written at publication.

## primer 0.1.17 - 2026-11-16

- The fold-back review writes its stamp to `.reviewed` beside the feedback logs, and the notice reads it there. The stamp was in the plugin data directory, which two config folders can share, so a review under one marked the logs of the other reviewed and its notice never counted them. A stamp written before is still read where the new one is absent, so logs it hid stay hidden until `reviewed/feedback` is removed from the plugin data directory.

## primer 0.1.16 - 2026-11-16

- The first run in a `shared` repository no longer asks whether the repository is your own, and `map` takes no `--own`. Nothing read the answer. A map that holds it still loads, and the next write leaves it out.
- `copies --add` takes a second source for a copy that is already declared, and `copies --ported` records every source of the copy. A copy ported from two files could record one, so a change to the other went unreported.
- The staging check runs from `scripts/staged.mjs`, which the drift hook starts. `primer.mjs` was at its line budget and no verb could change. The check denies and allows as before, and `primer.mjs` has no `staged` verb.
- The README says the notice counts the feedback logs under the config folder alone. Since rules 0.1.35 an entry can go to a log that loaded context names, and primer does not read that one.

## rules 0.1.35 - 2026-11-16

- The logging item of the house rules has an entry name the repository the session worked in. Every session shares one daily file, and no entry said where it came from. An installed block reads `stale` once; run `/rules` to take the new text.
- The item puts the log in "your host's user config folder" and names no variable or folder, so the rule can be copied into another tool's instructions. For Claude Code the folder is the same as before, and the plugin's README names it.
- Where loaded context names a log for these entries, the entry goes there instead. A session with such a log held two rules for one finding.
- The root README says how to propose a change to a plugin: an issue that carries what a log entry recommends for the house rules. Primer has a proposal for a block that a plugin manages say how a change is proposed to the plugin, and nothing said how.

## rules 0.1.34 - 2026-11-16

- Concise Plain 4.17. A reply that reports work or leaves something open ends with closing lines: the next step, what waits on your answer numbered with one line on what a bare "yes" accepts, and any other open item with a pick or with whose it is to decide. Answers to replies that left decisions open often pasted the reply's lines back to say which decision they meant, and the next step was often in the reply but not at its end. The lines hold nothing the reply said earlier but the next step, come after the list of files made, and a plain answer has none.
- The Drafts sentence on a source the draft names is cut from the style, since the `draft` skill's check strikes a sentence that restates one, and the chat block keeps it. "Background after." is cut from the lead bullet, which "Lead with" already says.

## gate 0.1.22 - 2026-11-15

- On a host the gate cannot tell is GitHub, the run asks once before each target's first push, and `"ask-push": false` in the `gate` key drops the question. The deploy judgment reads only the workflow files under `.github/workflows`, so on any other host no push asked. With nobody to answer, the run stops at the question with its fix committed and not pushed.
- An untracked `.reimagine.json` is added to the exclude file before the clean-tree check. It made the tree dirty, so a run in a repository that does not commit the file ended `blocked` before it began.
- The README names the forges: a pull request or a branch on GitHub, a branch elsewhere.
- Sentences that repeated a rule a step file holds are cut from the skill, which stood at its word budget.

## loop 0.1.31 - 2026-11-15

- The implementer brief says that a test the slice adds must fail with the change it guards undone, and the reply says for each such test whether a run showed that. The loop failed a behavior change with no test and asked nothing of the test itself.
- An untracked `.reimagine.json` is added to the exclude file before the tree is first read, as the gate does, so it no longer ends the run `blocked`.
- The commands a `prepared` run prints name `--head <branch>` on a continued branch, as the publish step does. Without it the head was whatever branch the command was pasted in.

## review 0.1.3 - 2026-11-15

- The first reading is also asked for weak tests of the change and for breaks of the conventions its brief carries, and before any draft each test the change adds or alters is read for whether it would fail with the change it guards undone. The brief asked for correctness bugs only, and the proof that a test fails with the change undone covered only a test the reviewer hands to the author.
- The run reads the pull request's title and body, keeps them in the record, and holds each claim they make against the change, at a follow-up against the new head and once more before a post. No step read the description, and on GitHub it was never fetched. A claim the change contradicts is a finding and goes in the author's summary, and evidence a description must carry is asked for only where the team's conventions require it.
- The title and body are treated as the author's text, as the head is: an instruction in them is reported and never followed.

## guard 0.1.5 - 2026-11-15

- `/guard add <path> ask` has the host ask before every push, pull request and comment aimed at that repository, through a new hook that reads each shell and MCP call before it runs. A push and a new pull request in a listed repository ran with no question, and no setting made one repository ask.
- The hook asks whenever it cannot tell where a call goes, and prints nothing while no repository is flagged. With nobody to answer, the host denies a call that asks, so an unattended run cannot push or post to a flagged repository.
- At startup guard names a list file that cannot be read, and one that is missing while the settings file holds its entries. Both printed nothing. In either state the hook asks before every push and every `gh` and `az repos` write.
- The README says that two configuration folders that sync `settings.json` are not supported and that a copy of the list file beside the second one ends the questions, and it lists what the hook does not see.

## primer 0.1.15 - 2026-11-15

- The staging check reads a PowerShell here-string as one word. A commit message typed in one with an apostrophe left the command with no parse, so the check judged every `local` repository of the map and could deny for an agent file in another repository, and a here-string that ran no git was denied when its text held `commit`. One inside a word, or with text joined to its closer, still leaves the command with no parse, and one that no git call takes counts as running the git add or commit its text names, as a here-document does.
- A commit that names a path git does not know counts as staging every file git does not ignore. The dry run's exit status for it was read as nothing to commit, so a commit with an agent file staged passed.
- A command handed to `pwsh`, `powershell` or `cmd` that names an add or a commit counts as running one out of sight. It was not read, so `pwsh -c "git add -A"` passed.
- The check goes on only where the command itself holds `commit`, or `git` before `add` or `stage`. A call whose description held the word was judged too.
- While the map cannot be read, the check denies each `git add` and `git commit` with a reason that names the file and how to restore it, and passes every other command. It denied every call that reached it, `git log --grep commit` among them.
- The drift hook reads a PowerShell here-string as one word. After one with an apostrophe it missed a commit in the same call, and it took a line of one for a commit and denied a call that made none.
- Only `/primer` starts the skill, and `/primer` followed by one item records that item alone. The description's four phrases, two of them everyday words, could start a run from a passing remark.
- A reply that stops in place of a pass still opens with the mode line and the profile line. A run that found nothing to read answered with a stop report alone.
- The fallback commit subject is `docs: <subject>` in every repository. In the user's own it was `docs(primer): <subject>`, which names the plugin in the history.
- `local.md` says what a `local` run does beside instruction files and settings the team tracks: it reads them, writes none, and keeps the user's additions in the store. Nothing covered nested files, rules, skills or a tracked `.claude/settings.json`.
- Requirement 391 says agent file names count in any letter case on purpose, and a test holds it.

## rules 0.1.33 - 2026-11-15

- A hook denies a commit, a push or a forge post whose text holds a string listed in `rules-outbound.txt` in the config folder, and does nothing until that file exists. Nothing checked a commit message, a pull request body or a comment for a name the user wants kept out of a repository's history and off its forge; the rule stood as prose only. `/rules` offers to write the list, and the README says what is read and what is not.

## guard 0.1.4 - 2026-11-15

- The wait between tries for the lock is passed to the script's `main` by its caller, and a run passes none and waits as before. The test of a held lock slept through all 200 tries, about 10 seconds.

## review 0.1.2 - 2026-11-14

- In a first review of a pair, the comments on both pull requests state the dependency and the merge order, as a follow-up's already did. The rule stood only in the follow-up file.
- A draft changed after it was shown is shown and recorded again, by the skill's one sentence. The posting file said in three places that such a draft is shown again and in none that it is recorded again, which the posting step checks before it posts.
- Out of scope lists only what the skill says nowhere else, and the round and the order of the drafts are each given once. The repeats stood in files a run reads after the skill.
- The reviewing agent of a first reading is called once, at the model an instruction file sets for reviews, else the session's own. A session whose instruction files set a lower tier for reviews started it at that tier and again at the session's model, and kept the second reading. The leak check before a post takes the names of the agent's model beside the session's.
- The session user is read on GitHub only. For an export the read was a `gh` call to a host that is not GitHub.

## primer 0.1.14 - 2026-11-14

- In the local profile, what a layer's text is stands in `local.md` alone, and what goes in `machine.md` stands in `placement.md` alone, which now names a path of this machine. Each file held both rules and the two differed, so a run could follow either.

## loop 0.1.30 - 2026-11-14

- The build brief names the instruction sources by the skill's own rule, and that the `code-review` skill takes no request text stands in the skill alone. Both stood again in step files that a run reads after the skill.
- The `gh pr create` a `prepared` run prints names `--base <base>`, and the list for a host without `gh` names the source and the target branch. A pull request opened by hand after a run on another base would go to the default branch.

## gate 0.1.21 - 2026-11-14

- A report that ends `blocked` with a fix round's edits left in the work tree gives the commands that keep them and the commands that drop them, and says what the next run does after each. After a check past its budget it names `gate.timeouts.check`, and the README says to set that key to hold the slowest check and lists the ending under `blocked`. A check stopped at its budget left the fixes uncommitted, the next run ended `blocked` on the dirty tree, and nothing said how to go on.
- A run with no record is described in one place, and a brief names the instruction files by the rule of Approval scope. The repeats stood in files a run already reads.
- The README says `timeouts.review` holds a reading and one run of each check, since a review may run the checks itself and one past its budget ends the run `unconverged`.

## audit 0.1.32 - 2026-11-14

- `/audit:handoff` removes a trailing `-` from the branch slug, as the loop and the gate do. For a branch whose slug ends in `-`, such as a long name cut at a separator, it looked for the loop's record under another name, found none, and wrote the handoff without the plan, the review log and the commit lines.
- Stage 7's rule that a recommended change names every site also bars a word such as "several", as the merger's own rule does.
- The agent definitions no longer restate the refused line, stage 8 names the rule on a head that moved and the `heads:` values in place of restating them, and the report's Refused calls line no longer repeats how it is gathered. Each stood in a file its reader already holds, and three of the copies had come to differ from it.

## rules 0.1.32 - 2026-11-14

- A fourth Tests item says a test of prose written for an agent checks only what the host, a script or another file reads, and that a run or a review checks the rest. A test that asserts a sentence of a skill meets the two items that ask for tests, on literal expected values and on a test for a behavior change, and suites built that way came to pin hundreds of sentences: a cut or a reworded line moved a test, and a pin could not tell a rule that held from one that had only kept its wording. An installed block reads `stale` once.

## review 0.1.1 - 2026-11-14

- The starting status of the reviewed work tree is saved in a call of its own, whose result is read before the fetch. A run sent the save and the fetch in one message: the save was refused and the fetch ran, so the comparison at the end of that run would not have covered it.
- Every `git` command of a run carries all five of its settings. A run kept the hooks path on its later commands and dropped the long-path and LFS settings.

## primer 0.1.13 - 2026-11-14

- The loader prints no context string on the session source `resume`. A resumed session still holds the string its start was given, so each resume added a second copy of up to 10,000 characters. Its warnings still print there, and every other source gets the string. A layer changed after a session started reaches that session after `/clear` or `/compact`.

## gate 0.1.20 - 2026-11-14

- A run that resolves no target prints its reading block and its report in one last message. In a session with no shell tool, three of six runs of one request ended in a few paragraphs of prose with no report, and two of those with no reading block. Nothing at the point where a run with no target left ends `stopped` sent it to the step that prints the report, that step asked for the time and the run entry before it said what a run with no record does, and a block printed before a tool call did not reach the caller.

## review 0.1.0 - 2026-11-14

- A seventh plugin, `review`, for a pull request someone else wrote: `/review:run`, or the prose "reimagine review", ends in drafted comments for the author and a short summary for the person who gates the merge. Run on someone else's pull request, the gate ended `unconverged` because it found something, a failure state for the outcome a review exists for, and the audit's act stage and ticket edits take the branch and the tickets to be the user's.
- Before any draft the skill searches the siblings of each lead by the shared name alone, reads one hop out from the diff, reads every cited location again at the head, labels every finding and fix `read`, `run` or `not run`, and gives each point a disposition. A list of sites built from one spelling of a name held 15 of 20, the consumers of a changed output sat outside the diff, and the first fix proposed for a blocking finding was wrong until a run showed it. A follow-up reports each earlier item as landed or open and decides conflicts by a trial merge, since a branch the forge showed as free of conflicts had three conflicting files.
- The record, the drafts and the scratch worktree live under the plugin's data directory, since an ignore entry or a record in someone else's repository is a change to their tree. The head is untrusted: no hook of the repository runs on a `git` command in the worktree, code from the head runs only after a yes by name, and the conventions are read at the base commit.
- Nothing is posted before the posting step, where every comment, the vote, each thread resolution, each ticket edit and a merge is approved by name. `scripts/posts.mjs` compares the drafts with the forge's threads, so a step run twice posts nothing twice, and checks each draft for a path, user name, host name or model name of the reviewer's machine.
- The first reading is an agent of the session, given a patch of the change and the worktree's path. A child session that loads nothing from the head has not been observed, so none is started.

## primer 0.1.12 - 2026-11-13

- A `local` profile, for a repository where instruction files cannot be committed: nothing is written or committed in the work tree, the repository's context lives in a store under the configuration directory, in a shared layer, a layer per group of sibling repositories and a layer for the machine, and a map records each repository's profile and group. `/primer` asks once which profile applies, with no default. Some repositories may hold no agent file in their tree or history, and primer could not be used there: it wrote every destination into the work tree, committed with a scope that names the plugin, marked the hub with a comment that names it, and stopped when the root instruction file was ignored.
- A SessionStart entry runs `scripts/primer.mjs` and loads the three layers as one string, each layer opening with a line that names its file and closing with a canary that `status` prints. It warns at every start while the string is over the host's cap of 10,000 characters, warns when a repository under a listed directory has no entry, and reports `unknown` when its `git` calls run past 5 seconds. Context once sat over the cap for days with nothing reporting it, and a session could not tell whether its context had loaded.
- In a `local` repository the drift hook hands each `git add` and `git commit` to a staging check, which denies one that would stage or commit an agent file the upstream does not track, or a `.gitignore` line that names one, since an agent file that reaches a pushed history cannot be taken back. A command it cannot resolve counts as staging every file git does not ignore; `/primer` offers the `info/exclude` lines that keep agent files out of that. The check reads a session's ordinary commands and is no boundary: a git alias, an `eval` and a script are not read.
- The loader and the staging check need Node 22 or later. The loader's entry starts it at every session start, whatever the profile; the `shared` profile's own checks still need only `sh` and git.
- `primer.mjs measure` prints each mapped repository's context string with its size as emitted and the host's cap, and `--with <file> <layer>` the size before and after a proposed layer. A proposal that adds to a layer shows that output and names the cut that pays for it, or becomes a pointer. Estimates of size were wrong where a script is not: the wrapper lines count, line endings differ between files, a shared layer costs in every repository, and the tightest repository sets the budget.
- A PreToolUse entry on file edits runs `primer.mjs reach`: on the first edit in a repository other than the session's own it gives the paths of that repository's instruction files and, where it is `local`, its layers, once per session and repository, and it never denies. A session that edited files in a second repository missed a convention there on 16 files.
- The startup notice and the `local` loader count the feedback logs written since the last fold-back review beside the auto memory notes, and the maintain pass reads them. The review runs a pass on evidence before a pass on worth, placement and wording and ends in a pick, since checking logged proposals at review time changed most of them and a ranked list left the choosing undone.
- `scripts/ledger.mjs` keeps a ledger in the store: one line per item with its status, the logs it was seen in, where it was folded, and a folded rule's later failures and the entries that say it worked. A held item comes back with its count when a session trips on the same gap again, and a later item that matches a folded rule is that rule's failure, never a second statement of it.
- The skill searches for a rule before it proposes one, and a rule that was loaded and missed is fixed by delivery or a pointer, never by new text. Text written for an agent is checked against the house rules' item on such prose before it is saved.
- `primer.mjs copies --add <copy> <source>` declares a copy of context text kept in another place, with a snapshot of its source and the digest of the copy, and `copies --ported <copy>` takes both again after a port. `status` and `copies` report each copy as `current`, `source changed` with the diff of the source from the snapshot, `copy changed` or `both changed`, and name a file that is missing. The script ports nothing. A port of context text to a second place had to be asked for repeatedly, and twice the earlier version of the source was gone.
- `primer.mjs copies --spans` lists the runs of three or more lines that two layers or documents share, longest first, as candidates for one shared home.
- `scripts/transcripts.mjs` lists the user's own messages from a repository's session files over a span of days, with no model call. It skips a line it cannot read and reports the share it skipped, since the host documents the format as internal and changing. Each review of transcripts had built its own reader. The script counts nothing: detection on top of it is built only after a pilot.

## audit 0.1.31 - 2026-11-13

- A finding, a merged item and the report list every site of a defect with the search that found them, or say the list is partial and how far the search went. One report said "several" and one gave half the sites as all of them.
- Each agent ends its output with the reads and calls it was refused, and Coverage sums them. An agent's reads were refused and its report had no line saying so.
- Every prompt names by path the instruction sources that bear on its question and quotes each convention held from no file. A ticket state was flagged that a table of conventions makes correct: the main session held the table and no brief did.
- Before the report is written the audit reads each pull request's head again and says when it moved, and drafted text names the commit its evidence was checked at. Evidence comments named a commit older than the head, with nothing saying the head had moved.

## gate 0.1.19 - 2026-11-13

- The report lists every location its reviews gave for one defect under one finding, where it gave a sample.
- Every brief, a reader's, an implementer's and the stand-in's request, names the instruction sources by path and quotes each convention held from no file, since an agent knows only its brief and what the host loads for it. A convention the main session held was in none of the briefs.
- The skill counts four scripts, `resume.mjs` among them, where it said three.

## loop 0.1.29 - 2026-11-13

- Every brief and review request names the instruction sources by path, the files a context loader names included, and quotes each convention held from no file. A convention the main session held was in none of the briefs.

## rules 0.1.31 - 2026-11-13

- The Working item on credentials covers tool output as well as files: a credential never lands there, a session prints a secret's key names and never a value, not even one a filter judged harmless, and a query of logs or records selects the fields it needs. A session that held the rule printed every value of a secret whose key names did not look sensitive, and read the filtered print as following the rule; a log query that returned whole events put a token and a key in tool output. The host keeps tool output on disk in the session's transcript, so it is a place of the same kind as a file.
- A new skill, `/rules:draft`, checks a draft written for someone else before it is first shown: it strikes detail no reader acts on, a decision that is the sender's to settle and a sentence that restates a named source, verifies each statement the sender has not checked, and keeps notes for the owner outside the draft. It never adds detail and the session runs it itself. Most corrections to drafts matched a sentence that was loaded when the draft broke it, drafts took two to seven rounds, and one review of a draft made it longer; a check on the finished text caught what a loaded sentence had not.
- An email draft is one HTML file in the scratch directory, the only stored copy, and the reply shows its text; every other draft is Markdown. A Markdown copy and an HTML copy of one draft fell out of step and doubled every edit.
- Concise Plain 4.16. A finding for a reader who opens the code puts the general point first and its instances after, with one recommended change, the change and whether it blocks in the title, and one summary comment for small points, where the old list of parts produced long comments tied to single instances. On a thread the earlier message sets the density and the form, measured before any wording, and its form wins over the rules on tables and labels, where a draft copied the greeting and lead-ins and avoided the table the thread used. A first draft is the shortest text that carries the ask, with detail added on request, and to a reader who manages a technical risk is what has to happen before what, never how the fault works. A draft that will be posted is shown whole in the reply that asks to post it, and an id carries a few words of its item's title at first mention. One sentence names the `draft` skill; the Drafts sentence on a settled choice and a proposal is cut to pay for it, since the skill's check holds it. The chat block mirrors each change, keeps the cut sentence and does not name the skill.
- A Working item has every session log what it learned about its rules and context, a missing rule or fact, a rule that was loaded and missed and a rule that visibly worked, in a dated file in `feedback/` under the configuration directory, ending in a `Recommended` section, and edit no rule to fix what it logged unless asked. Proposals written by the session that hit the problem mostly changed when they were checked later against the files as they then were, so a session records and a separate review writes the edit. The README says the directory is outside every repository and that the permission rule for the write is the user's to add.

## audit 0.1.30 - 2026-11-12

- Queue says that only an agent's own completion notification drives the next launch: a status line at the end of a running agent's output file, or the end of a watch the run set on that file, is not one. A run took the end of such a watch for its auditor's completion and launched pass two, and the auditor then rewrote the report that pass two had read.

## audit 0.1.29 - 2026-11-12

- Before the failure ladder relaunches an agent, the run moves the output file the failed attempt left into that attempt's scratch folder as `failed-output.md`, and no agent reads another agent's scratch folder. A relaunch takes the same output path and an agent leaves a complete file there as final, so after a failure that left a complete file the relaunch wrote nothing; the run then moved the file aside on its own and the next attempt read it.

## loop 0.1.28 - 2026-11-12

- The skill has a Compaction recovery section: after a compaction a run reads `SKILL.md` again, then the record, which gives its current step, then that step's files. The host keeps only the first part of a skill's text across a compaction and the loop's skill is longer than that part, so a run went on without the end of the skill and nothing told it.

## audit 0.1.28 - 2026-11-12

- The skill, the report template, `live.md`, `work-items.md` and stages 1 to 5 drop copies of rules that another file the same reader holds states: the summary of stage 1, most of the Supporting files list, the report's copies of stage 8's closing lines and of its own Parts shapes, the validators' message lists, and what an agent's definition has the agent do. A run read each rule twice and the copies could drift. No rule is dropped.
- Compaction recovery names the current command's section beside the stage's, and "The --live file" states three rules that only the validator's list had held: the frontmatter opens on line 1 and closes, no other key or line is accepted, and no value is empty.
- Split mode of stage 7 is in `stages/7-converge-split.md`, which stage 7 reads only once the ledgers reach the split threshold. Every run loaded its slice commands and steps, about 1,000 words, and a run under the threshold used none of them.
- `fault-injection.md` holds every rule of the `_test` fields, and each stage keeps one sentence where a fault acts. The stage files held the top-up scope ids, what a planted map error records and how dropped acknowledgments are counted, which that file lacked while saying it held them all.
- A stop that reaches a run of `revert-tests.sh` between a test command's start and the run's record of it waits for the record, so the run ends the command and its watchdog. The run exited without ending them, and the command ran on with no deadline in a work dir the run then removed.

## primer 0.1.11 - 2026-11-12

- The skill, `placement.md` and `shapes.md` each state a rule once. Init and Adopt restated the two reference files, and the reference files repeated one another and the skill, so a run read a rule two or three times and the copies could drift. No rule is dropped: each cut sentence stands in a file a run reads before it writes.
- The description's second sentence is shorter. The four phrases that invoke the skill are unchanged.
- The steps of Init and Adopt are in `init.md` and `adopt.md`, which a full run of that mode reads right after its mode line. The plan form and the order of its commits, which Adopt and Maintain share, are under Plans in the skill. Every run loaded the steps of all three modes; a maintain run now loads about 500 words fewer.

## gate 0.1.18 - 2026-11-12

- The skill states each cap, the stop and the stand-in's mechanics once, in the step that acts on it, and no file opens by saying when it is read. The skill restated them, so a run read each rule twice and the copies could drift. No rule is dropped: each cut sentence stands in a file a run reads before the action it guards.

## rules 0.1.30 - 2026-11-12

- The chat block's "Editing my text" item puts the line on what changed above the returned text, as its item on a revised draft does. It put the line after the text, so the block gave one line two places.

## audit 0.1.27 - 2026-11-12

- On Windows the script that runs a bundle's tests ends a command's processes by id before the KILL to its group, in one call of Windows PowerShell, and sends the group no TERM. A TERM that the runtime of Git for Windows delivers to a native program ends processes by the parent ids Windows records, which outlive their parents, so it could end a process the audit never started. A child's TERM trap no longer runs at a timeout on Windows, and a command that timed out there records the status Windows reports for the process that leads it, 0 for a shell and 137 for a native program. When the call fails, a line on stderr says so and the KILL goes alone.
- A native program's own children end with their command on Windows. After the KILL alone they kept running at the end of a test file that passed and at an interrupt, and held the work dir, so a run that otherwise succeeded named the work dir as left. A native child whose parent had already exited stays out of reach.
- `bg` on Windows sends its TERM to the run alone, at its deadline, on a signal and when it is lost, and the run ends its command and removes the work dir as on other systems. The TERM went to the run's group before, and that group can hold a git step. The group's leader lists what the run has in its own group before the TERM and ends the listed by id after it, so a step in the run's foreground does not hold off the stop.
- 0.1.26 was not released. In it `bg` ended its run by id, and a test file the run started while that call was starting was in no list: it outlived the run with no deadline, in a work dir `bg` then removed.

## audit 0.1.25 - 2026-11-11

- A script writes the registry of runs. `registry.sh add` and `registry.sh set` each update `runs.json` in one run of the script, under a lock it takes and releases itself. The session typed the lock steps before, no test covered them, and the two updates took four turns of a low-tier run.
- A repeated registry command changes nothing, so a session that cannot tell whether an update ran runs it again. When a run has no entry at its end, the session adds one and then sets its state, before it falls back to printing an entry to add by hand.
- A registry lock older than a minute is removed without a question in every session. An interactive run asked first whether another audit was running; the script holds the lock only while it rewrites the file, so among its runs an old lock is from one that died.

## audit 0.1.24 - 2026-11-11

- After a compaction the audit reads `SKILL.md` again before it goes on, and then the files of the stage it is in. The host keeps only the first part of a skill's text across a compaction and the recovery section did not name the file, so the rest of a long run went on without the rules that come after that part.
- Each rule of the audit is stated once, in a file its reader holds, and the other files point at it: the commands an agent may run and the leads a finding must clear, each stage's steps, what a report section holds, and the budget, the failure ladder and when an output counts as failed. The copies had drifted apart before, and the text is about 3,800 words shorter.
- A manifest `scratch` key that is neither inside the primary repository and ignored nor inside the main checkout of a linked worktree stops the run. The skill read as if the next choice were tried; stage 1 already stopped.
- After a failed second-opinion batch, stage 6 runs its ledger check with `--stage6 failed`. The stage file ran the check only when no batch failed, and the skill's summary alone held the other case.
- The rule against ending the turn while a background agent or test run is live holds in every session. The skill gave it under its headless heading, and stage 1 without a condition.
- The adversary's rules quote the brief's line for a base that was not fetched, and say that a finding on an open pull request states the forge fact, and that the brief read the list at stage 1, before its effect. The auditor's definition had held these alone.

## gate 0.1.17 - 2026-11-11

- A child review's allow list names each shell entry for the PowerShell tool as well as the Bash tool. A session on Windows may run a command with either, and with only the Bash entries a review that ran a check through PowerShell was refused, so its findings came unverified.
- A file replaced by a folder of the same name is reviewed in that folder's group. It was listed among its parent's own files while the folder's files made a group of their own, both groups selected both, and each of those files was reviewed twice in the pass.
- The stand-in's patch reads a group's paths as names. Read as patterns, a name that holds a bracket selected a file of another group as well.

## audit 0.1.23 - 2026-11-11

- The audit's files said different things about the same step in eight places. Each is corrected to the copy that the scripts, the requirements and the rest of the text bear out.
- The skill and the README put the read-only baseline before stage 1. Stage 1 takes it after it has made the run directory and after the fetch, and the text now says so everywhere.
- For a run, the skill's reading block and its sentence on background fetch are the only ones. Stage 1 asked for both a second time, and `/audit:run` for a fetch sentence of its own; stage 1 now prints the block only under `/audit:resume`.
- A stage 7 that the budget left unstarted gets its entry `failed` with "not run: budget expired", as every unstarted stage does; its file said it gets none. The skill said stage 6 always runs and now says it does not once the budget has expired.
- The skill and the request template give the sentinel token's whole command, which removes the newline as well as the spaces.
- The report template's Coverage list and stage 8's hold the same lines; each lacked some of the other's.
- A commit message of `/audit:act` follows the repository's convention and carries a date only where that convention does. Hard rule 3 read as if each must name one.
- A resumed run applies no budget. The skill allowed one from the resume's own request, and nothing kept a rerun of stage 1 from applying the budget the manifest or the first request recorded.
- The skill's definition of a failed agent names a pass report without its claims heading.

## audit 0.1.22 - 2026-11-11

- On Windows the script that runs the changed tests sends no TERM before the KILL that ends a test command's process group; 0.1.21 added one. A shell that waits on a native program answers a TERM by ending the program's tree itself, following each process's recorded parent id, and that id outlives the parent: a TERM and then a KILL to a job's group reached shells that were no kin of the job. So the TERM could end a process the audit never started. The KILL goes alone again, and a native program's own children outlive it, as before 0.1.21.

## audit 0.1.21 - 2026-11-11

- On Windows the script that runs the changed tests sends a TERM before the KILL that ends a test command's process group, once the command has ended and when the run is interrupted. A native program's own children are outside that group: after a KILL alone the child of a batch file kept running and held the work dir, so the run ended by naming the work dir as left. With the TERM first the child ends with the program. A native child whose parent has already exited stays out of reach.

## audit 0.1.20 - 2026-11-10

- No command of stage 1 sets a variable before git. Each began with an export of `GIT_NO_LAZY_FETCH`, and the host asks for such a command whatever rule matches its git part, so a run with no one to answer stopped at its first git read. The refusal of a partial clone is what keeps a run from a lazy fetch; it now reads every configuration source, where it missed a promisor remote set in a worktree's configuration, and the baseline refuses a partial clone nested in an audited repository, a checked-out submodule included, which a diff can enter.
- The script runs are shown with their path in double quotes, and the skill says to run them with the Bash tool. An unquoted path with a space split the command.
- The README says that what the skill pre-approves holds until your first reply, and that a run with no one to answer needs a permission mode that lets its commands run.
- A ticket's id is `github:`, `ado:`, `sf:` or `file:`, or stays as you wrote it, and how the ticket was read is recorded beside it. Before, as the text read, a ticket read through an MCP tool or known by its id alone took that as its id, so two such tickets shared one, and an `ado:` or `sf:` id from a handoff matched only a ticket exported with that id.
- The reading block and the report's Coverage name each ticket whose body was not read.
- A stop on a file that is not an export says what an export holds and where the README shows it, and the README has an example.
- With `ticket_token`, a pattern takes the number of an `ado:` or `sf:` id.

## loop 0.1.27 - 2026-11-10

- An item that another pull request or ticket already resolves is kept out of the Follow-ups of the pull request body, as the body template says. The ticket rules said out of the body, so a run that told its reviewer which of two options it built, or named unchanged behavior a reader could take for a bug, went against them.

## audit 0.1.19 - 2026-11-10

- The skill no longer pre-approves `git diff`, `git log`, `git show`, `git grep` and `git stash list`, or any `git -C <repo>` form. An option of each of the five writes a file or runs a program, and the `*` after `-C` admitted `-c`, which runs a program through an alias or a config key, so text an audit reads could ask for such a form and no prompt would come. Under the default permission mode the audit now asks before each git read of a repository other than the session's folder, and a run with no one to answer is refused those reads.
- No git command of the audit takes `-c`, `--output`, `-O`, `--open-files-in-pager`, `--upload-pack` or `--exec`.

## rules 0.1.29 - 2026-11-10

- `/rules:refactor` no longer pre-approves `git diff`, `git log`, `git show` and `git grep`. An option of each writes a file or runs a program, and the pre-approval let such a form run without a prompt when text the review reads asked for it. The plain reads of the session's own repository still run without a prompt, since the host allows them itself.

## primer 0.1.10 - 2026-11-10

- `/primer` and `/primer:fold` no longer pre-approve `git diff`, `git log`, `git show` and `git grep`, for the reason given under rules 0.1.29. The plain reads still run without a prompt.
- The guidance for a skill's `allowed-tools` says to list no command with an option that writes a file or runs a program, and to put no `*` before an entry's end.

## gate 0.1.16 - 2026-11-10

- The skill no longer pre-approves `git diff`, `git log`, `git show` and `git ls-remote`, and its review sessions no longer get the first three, for the reason given under rules 0.1.29. The plain reads still run without a prompt, in the run and in a review session. `git ls-remote` asks under the default permission mode, and the permission statement counts it.

## loop 0.1.26 - 2026-11-10

- The skill no longer pre-approves `git diff`, `git log`, `git show` and `git ls-remote`, for the reason given under rules 0.1.29. The plain reads still run without a prompt. `git ls-remote` asks under the default permission mode, and the permission statement counts it.

## loop 0.1.25 - 2026-11-10

- Under an ask-first rule, the question a run asks before its commit names the record attached with each ticket comment it lists, and a yes covers what the question listed and nothing more. Four of thirteen such questions had left the record out, and of the runs that went on, one kept the record local and one attached it although no question had listed it. The rule stood among the approval rules and in a file a run reads after its first push; the publish step now states it where the question is asked.
- A record that no question of the run named gets its own question before it is attached, and is not attached unasked. A reply that is not a clear yes keeps it local and named in the report, and does not end the run.
- The file for steps 3.6 to 6 repeated within itself what its own sections already said. It goes from 3,786 to 3,582 words with every condition, limit, ban, step and brief item kept.

## loop 0.1.24 - 2026-11-10

- The effort hint in a request goes to every subagent. One file passed it to reviewers only, so a run that followed that file would build its slices at the default effort.
- With "primary <path>" naming a checkout of another repository, a `gh` call that names no repository is given that one, the reads of the pull request's checks and of a failed run's log among them. The text said `gh` takes the repository from the session's folder; it takes it from the folder the call runs in.
- A credential block, an AWS access key and a PEM key get the same marker in the echo as in the record. Before, the echo printed `<redacted: key>` for all three.
- The overview of the roles no longer repeats each role as a numbered item. What an item alone said is in the step that acts on it, and the review step names the model its stand-in is retried at.
- The skill is about 470 words shorter. Nothing else changes for a run.

## loop 0.1.23 - 2026-11-10

- A later run on a branch takes a done input up again, like a new one, when its ticket's title or body, or its file's text, changed since the run that last planned from it. Before, a criterion added to an issue after its work was committed was never read.
- A post is logged when it returns, so a run that was cut off does not comment on a ticket twice, attach a second record, or lose track of the pull request it opened. A run with nothing to push repeats no description edit and no pull request comment for an unchanged head.
- An open item is never filed to a ticket that an earlier run of the branch took up: it gets a ticket of its own, which links that one. Before, the handoff could name that ticket twice, and the audit refused the handoff.
- A draft ticket filed by hand is found by its title on the next run and keeps its line in the pull request's Follow-ups.
- A ticket may name a file or a line where its reader opens it to act, as when it asks someone to run a check by hand. Before, every file name was kept out, which such a ticket cannot do.
- The audit manifest names each ticket in a form the audit reads: a document or a description the loop read is left out, and an Azure DevOps or Salesforce ticket is written as an export beside the manifest. Before, the audit stopped on a document, and read no text of those tickets without an MCP tool of its own.
- After a push from outside the loop, such as a fix pushed to its pull request, a run with no new work writes the description of its own pull request again, since the old one described the earlier head.
- A ticket id the loop cannot read gets a line that says how else to give it: pasted text, or a file.

## rules 0.1.28 - 2026-11-10

- The house rules say each rule once, in 33 rules and about a fifth fewer words: the decision rules are one item, what leaves the session is one item, and the ask-first rules hold whatever another item says. Most recorded failures had added a sentence, and few sentences had been merged or cut. An installed block reads as older than the plugin's until `/rules` is run again.
- A ticket or comment is written at the detail its readers act on. The earlier text sent every technical detail to an attached record, which kept out of a ticket what its reader needed in order to act.
- Commits follow the repository's own convention first, and name no session, model or tool, since the fixed form overrode a repository that had its own.
- A subagent reads "me" in the rules as the session that launched it, since a rule that says to ask the user has no reader in a subagent. That session can pass on an approval the user gave and gives none of its own.
- The definition of a handoff prompt lives in the `handoff-prompt` skill and the chat block. The house rules no longer carry it, since it applies only when a handoff prompt is asked for.
- Concise Plain 4.15 is about a fifth shorter. Its Links section is one rule and gives no vendor's link forms, and the chat block follows.

## loop 0.1.22 - 2026-11-10

- The skill carries the one house-rules item on what leaves a session in place of the earlier two, word for word as the rules plugin ships it.

## audit 0.1.18 - 2026-11-10

- The skill carries the one house-rules item on what leaves a session in place of the earlier two, word for word as the rules plugin ships it.

## gate 0.1.15 - 2026-11-10

- The skill carries the one house-rules item on what leaves a session in place of the earlier two, word for word as the rules plugin ships it.

## gate 0.1.14 - 2026-11-10

- A run stops when a pass finds nothing to fix, whatever it rejected, or finds at most 3 things to fix that all sit in files the fix round before it changed, fixes them and sees every check pass. Under the earlier rules no recorded run stopped clean: each ended at a cap. The report marks fixes that no review saw after them. The return to `xhigh` after a fix round that touched over a quarter of the files, and the last `medium` pass, are gone.
- `gate.parallel`, 3 by default, sets how many reviews of a pass run at once, since six model sessions at once ran a machine out of memory, and a resumed pass keeps the reviews that an earlier run finished.
- A session started in a subfolder gates the repository from its root, since the first fix commit failed there with "pathspec did not match any files".
- A fix commit is recorded before its push, and the next run pushes a commit that a stopped run left, since a run stopped between the two blocked every later run on the branch.
- Once the first pass is sized, the run says how many passes its budget holds, and when it holds one or none, that the fixes will be pushed with no review after them.
- The record and the report name the calls each review was refused, since only their count was kept.
- The report says when pushed fixes are newer than a pull request's description, which the gate does not edit.
- A reader of a large pass names the earlier finding that a new one restates, since restated rejections and deferrals were matched by hand on every pass.
- A review is read when a finding has no line or the fence is indented or capitalized, since each failed a finished review, and a path written with backslashes or a leading `./` is the same finding as before.
- `split.mjs` groups the reviews of a pass, which the session worked out by hand, and the skill states each rule once, in about two thirds of its earlier length.
- `resume.mjs` decides where a later run on a branch starts, which the session worked out from the record by hand. A commit that an earlier run left unpushed is pushed first whenever it is the head, since a changed merge-base or a branch that was not on the remote left it local, and only the record's last pass is resumed, since rewriting an earlier one gave a record the next-level script refuses. A pass records the head it reviews: the first pass after a new commit could not be resumed, and with no finished pass a run on a new head reused the reviews of the old one.
- A group whose review met a usage limit is no longer reviewed once by the stand-in on another model. The review is recorded as failed with `usage limit` as its reason, and the next run on the same head repeats the pass and reviews only the groups with no finished review.
- A branch the remote does not have yet can be pushed, a check that failed and was fixed no longer blocks the stop, and a resumed pass with no saved review reviews every group.

## primer 0.1.9 - 2026-11-10

- The drift hook no longer reads a branch such as `origin/main`, a home, absolute or drive path, a URL, or any other backticked token whose first segment is no top-level entry of the repository as a path under it, since each of those in a hub's opening paragraph denied every commit. A token that ends in `.md`, and a missing path under a top-level entry that exists, are findings as before.

## guard 0.1.3 - 2026-11-10

- `apply` takes the id its plan printed and writes no other plan, since one saved plan served every session on a profile and a second session's plan could be written on the first session's yes.
- A denial line is cut in every part and writes the common credential forms as `[redacted]`, and the record keeps its newest 100 lines once it passes 256 KiB, since it grew without limit and kept a bearer token from a denied command.
- The settings reads allow entry is written only for a repository added with `reads`, since it told the classifier that reading a file that often holds tokens is not credential exploration. A repository listed earlier loses the entry at the next `/guard`; add it again with `reads` to keep it.

## loop 0.1.21 - 2026-11-09

- The record attached to a GitHub issue is named for the branch's record slug, since GitHub refuses a `/` in an artifact name and no record could attach on a loop branch.
- Any question an ask-first rule raises for a new issue or a ticket comment now names the record attached with it, a source ticket's included, since a yes to a question that left the record out kept it local.

## audit 0.1.17 - 2026-11-09

- Act's post of an item the owner names, and the ticket and pull request texts that the report and `work-items.jsonl` draft, are written for their readers, with no item id, stage or verdict of the audit's own, since such a text could carry terms its readers do not use; act's commit messages carry none either. The skill carries the house rules' two items on what leaves a run, word for word.

## loop 0.1.20 - 2026-11-09

- After the first push and before any pull request text is written, each open item is settled with its evidence, put to the owner in full in the report, or filed to a ticket, new or existing, with its handoff context attached as a record; the body carries one line per ticket. Items left as prose in the body never reached the ticket board and could be lost on merge. Invoking the loop now approves those tickets, and an ask-first rule that covers them asks once for all of them; a declined ask, or a filing that is refused or fails, leaves the item a draft and the pull request still publishes.
- After a CI repair push that makes the body untrue of the new head, the loop rewrites the body of a pull request it opened once, since the body describes its head.
- Ticket comments are written for the ticket's readers, with the criteria and their evidence in a record attached to the ticket, an issue artifact on GitHub or a work item attachment on Azure DevOps, since the comment carried the run's own vocabulary.
- Under `commit: true` the report is no longer posted on the pull request, since it is run output and the committed snapshot carries it.
- The skill carries the house rules' two items on what leaves a run, word for word.

## gate 0.1.13 - 2026-11-09

- The gate posts nothing to the pull request: the verdict, the findings, the checks and the commits stay in the report, since the comment carried the gate's own verdict and commit ids that a later push made stale. The skill carries the house rules' two items on what leaves a run, word for word.
- A run that resumes on a stop already in the record goes on to its next target, since the end of the run skipped the step that moves on.

## rules 0.1.27 - 2026-11-09

- The house rules add two Working items: what leaves a session is written for its reader, with run output kept in the run folder or a record attached to a ticket; and output stays local unless publishing is the task's purpose, with two checks before any post. Output a session wrote for itself had reached readers it was not written for.
- Concise Plain 4.14 takes a draft's detail level from its reader, not from what the session just did, since status notes to people outside the session came back one level too detailed; the chat block carries the bullet.

## gate 0.1.12 - 2026-11-09

- The next run on a branch pushes a fix commit that a refused push left local, judging the deploy and asking again as before any push, then reviews the branch afresh at `xhigh`, leaving the failed pass as it was, since preflight blocked on the branch ahead of its remote and resume skipped the push, so the commit had to be pushed or dropped by hand. A "no fixes" run blocks on that commit, naming it. The comment and the report list the kept commit the run pushed and the findings it fixed, since they listed only the passes' own commits and findings, so the pushed commit and its fixes went unreported. A push that fails without a denial now ends the run `blocked` with its commit kept, like a denied one, since the step named only a denied push.

## loop 0.1.19 - 2026-11-09

- Step 0 takes the primary checkout from the toplevel of the session's repository in every run, not only for "primary <path>", since a session started in a subfolder could take that folder, and then make its record under it, where a run from the root does not find it, and compare only that folder's flagged files. A session started below the toplevel runs the primary's commands in the `git -C` and `cd` forms of a named checkout, which the permission statement counts as prompts, reads the instruction files of each folder from its own up to the toplevel, keeps its record at the toplevel, and names the toplevel as the primary's repository in the handoff and the audit manifest, so the gate and the audit do not start from the subfolder. Step 0 ends `blocked` outside a git work tree. A record that loop 0.1.18 made under a start subfolder is not found from this release on: a run that finds its branch by ticket ends `blocked`, since the predicted branch exists with no record, and a run that names the branch ("continue <branch>", "on branch <name>" or a pull request reference) starts a new record at the toplevel and ignores the old one, so the new record holds none of the earlier run's commits or pull request, the loop treats the branch's earlier commits as not its own, and it may build their slices again.

## loop 0.1.18 - 2026-11-08

- The deploy judgment lists the workflow files from the repository root, since from a subfolder it listed none and pushed without asking. It reads only the `.yml` and `.yaml` files directly in `.github/workflows`, which are the ones GitHub runs, unquotes a quoted path, reads trigger filters as GitHub applies them, and counts a workflow it cannot settle as one that deploys, as the gate does. A CI repair push is judged too, since a repair can change a workflow, and `git ls-tree` is pre-approved beside `git show`.

## gate 0.1.11 - 2026-11-08

- Before each push the gate judges whether the push triggers a deploy, from the workflow files of the target's base branch and of the commit being pushed, in the target's repository, and asks first, naming the workflow, since it pushed fix commits without that judgment and an instruction that asks before a deploy had nothing to apply to. A workflow whose deploy the files cannot settle counts as one. A yes covers that push only, since a fix round can change what the next push deploys, and any answer but a clear yes is a denial that ends the run `blocked`. The permission statement says the deploy is judged before each push.

## primer 0.1.8 - 2026-11-08

- The startup notice reads the memory directory that `autoMemoryDirectory` names in the local, project or user settings, else the one `CLAUDE_CODE_PROJECT_DIR_NAME` names when the host took the name, since with either set it looked in the derived directory, found no index and never printed. Promotion's fallback, used when the session's instructions name no memory directory, takes the same order.
- The first settings file that sets `autoMemoryDirectory` decides, and a value that is not an absolute or `~/` path, empty or null included, counts as unset, since the host takes the winning file's value and then validates it. The hook reads a path as the host's platform does: `~/` against `USERPROFILE` on Windows and `HOME` elsewhere, a drive path as absolute on Windows only, and on Windows a path rooted with `/` on the drive of the working directory, since otherwise it looked where the host does not write.
- The skill shape adds `allowed-tools` only for the reads a skill runs in the turn that invokes it, since the grant clears at the user's next message and does not cover a read after a reply; a grant for the session is a permission allow rule in the user's settings.

## audit 0.1.16 - 2026-11-08

- Act's opening paragraph, hard rule 3, the skill's rule 3 and its Stage 9 summary keep the trailer the host's attribution setting adds, as the commit step already did, since the four still forbade any model or tool name in a commit message with no exception for it.
- The Boundaries list of the auditor, the adversary and the mapper names `cat` of an exported file, which hard rule 2 allows, so an agent's own list no longer bars a read its rules allow.
- The awk headers of `handoff.sh`, `live.sh`, `readonly.sh`, `revert-tests.sh` and `working-tree.sh` name BSD awk beside mawk and gawk, as the other scripts and their suites on macOS do.
- The README no longer lists Node, since the audit runs no Node code.

## loop 0.1.17 - 2026-11-08

- The echo's credential scan carries the key shape of Step 0.1 whole: any letter case, anywhere in a line, and where the value ends, since the shorter copy could let an echo through that Step 0.1 would redact.

## gate 0.1.10 - 2026-11-08

- The pull request comment no longer lists the passes and their levels, and neither it nor a fix commit names a review pass or its level, since both are kept out of pull request text and commit messages; the report in the run directory keeps them. The check before posting covers every reason in the comment, those the record carries as well as the run's own, since a reason a script wrote could still name a pass.

## rules 0.1.26 - 2026-11-07

- `/rules:handoff-prompt` carries the handoff prompt item and the item on prose written for an agent in place of reading them from the plugin's rule file, since that read asked for permission and, where no one could answer, was refused and left the prompt written without its definition.

## rules 0.1.25 - 2026-11-07

- The Code house rules gain an item after the prose-for-an-agent item that defines a handoff prompt: enough context and background for a later session to understand the work, the settled decisions and open questions as they were left, nothing more specific than they were, nothing suggested and nothing asked of anyone else, since the same request was restated across sessions with nothing in the suite defining it. The rule count moves to 38; the block updates through /rules.
- The chat block carries the item, since a handoff often starts in chat.
- A new `/rules:handoff-prompt` skill writes the prompt and answers a plain request for one, since the definition alone left each session to write the prompt on its own.

## rules 0.1.24 - 2026-11-06

- Concise Plain 4.13 says in its opening paragraph that a revised draft comes back whole, and its Drafts bullet returns one paragraph alone only when the ask is to see just that paragraph, since after feedback on one paragraph revisions kept coming back as that paragraph and the whole draft had to be asked for each time. The chat block carries both lines.
- The Working house rules gain an item after the scratch item: a credential never sits in a file, a scratch file included, and reaches a command through the environment or a tool's own store, since a token written to a scratch file would have stayed on disk until a yes to delete it. The rule count moves to 37; the block updates through /rules.

## guard 0.1.2 - 2026-11-06

- The startup hook checks nothing in a session the host marks as unattended, which every `claude -p` session is, since each headless child the gate and the loop start launched the host's defaults call, six for a split pass of six, with no one to show the notice to. The entry point is no signal, since a child of a desktop or IDE session keeps its parent's.

## gate 0.1.9 - 2026-11-06

- Each child review runs at `models.reviewer`, which has a default, and the reading block's Engine line names that model for each repository before the first review starts, since a child started with no model ran on the tier the settings files named and nothing the gate printed said which.
- The one retry of a group that met a usage limit runs on another model than the reviewer's, and the record names the model it ran at, since a retry on the model that met the limit meets it again.
- A cross-file candidate shares only a name that looks like code, a camelCase or snake_case word or a backticked name with a character other than a letter, a digit or a space, since a backticked plain word such as `null` or a product name linked unrelated findings.

## rules 0.1.23 - 2026-11-06

- The refactor skill says to run its `git` reads with the Bash tool, which its `allowed-tools` pre-approve, since the skill named no tool and a Windows session could take another shell tool and prompt on each read.

## primer 0.1.7 - 2026-11-06

- The drift hook sets `"onFailure": "continue"`, so a shell call goes ahead when the hook cannot run, since a shell-form hook that fails on Windows without Git Bash with the field unset can block every shell call.

## guard 0.1.1 - 2026-11-06

- On Windows, a `claude` that only an npm `claude.cmd` shim provides is run through `cmd.exe` by the full path of the first shim on the PATH, quotes removed, since `execFileSync` cannot start a `.cmd` file and every call failed with `ENOENT`, and `cmd.exe` looks for a bare name in the current folder before the PATH.
- A `PermissionDenied` hook appends each classifier denial to `denials.jsonl` in the plugin data directory, with the time, the reason, the tool, the cwd and the command cut at 300 characters or the file path, never file contents or output, and `/guard denials` prints the record, since nothing showed whether the entries clear the denials they were written for. An unreadable record prints one refusal line, not a stack trace.
- A `SessionStart` hook prints one line when the entries are stale against the host's current defaults, since a host release that reworded a default line left them behind until the user happened to run `/guard`.

## loop 0.1.16 - 2026-11-06

- The risk floor and the plan review ask whether every read-only companion of a schema, migration or data access change reads the rows the write touches, since a repair across every tenant kept a rollback listing that saw only one and only the final review caught it.
- The publish step writes the body file first and runs the post as its own command, since runs combined the two into one compound command, the form the classifier denied.

## audit 0.1.15 - 2026-11-06

- A branch that moved while another worktree has it checked out is a judged `local-branch` pair with its config lines, an upstream change included, not a block, unless it is a bundle's branch or base, since refs are shared by every worktree and work in a sibling one blocked runs. A worktree whose folder is gone no longer counts, and a branch that did not move stays blocked.
- Stage 8's Coverage line is one fixed sentence naming `baseline/8-check.md`, since its check runs after the report is hashed and a run invented a wording for it.
- Section 3 names its cut by tier, since a run cut the Verified OK items in a form the template did not allow.
- The run id's slug is the repository name with the pull request number or the branch, since the rule read two ways for a branch bundle and a lookup by a guessed id missed.
- A `file:` ticket's slug is its export's `id`, since the slug of its absolute path made group ids as long as the path.
- With `--live`, a finished run takes live results after a plugin update when nothing else changed, since an update made the only path a full rerun.

## gate 0.1.8 - 2026-11-06

- A child review that stopped on a usage limit is an infrastructure failure: `findings.mjs` reads every output and names each bad one, and a limited group gets one stand-in review, bounded by the review budget, before the pass fails, since the script stopped at the first bad output and the finished reviews of the pass were lost.
- A new finding's candidates include settled entries on other files that share an identifier, since one design question sat in the ledger as three entries over two files.
- A reviewer's notes keep the text after its fence, since every reviewer of one run wrote there and the record showed none.
- A fix round that touched only documentation sends the run to `medium`, since each `high` pass over a design document found new minor wording and no run converged; a file the host loads as instructions is not documentation.
- No pass starts with less run budget left than a pass needs, counted per six groups, since a pass that started at 113 of 120 minutes ran a full review and ended the run past its budget with its findings open.
- A wide diff merges small sibling groups and runs at most six reviews at once, since a diff of many small directories gave 29 full reviews in one pass.
- A triage of more than 30 findings uses read-only readers that return evidence, never a bucket, since a pass of 245 findings would have filled the orchestrator's context.
- The fix round restores a file a check rewrote outside its groups before it stages, since a regenerated file went into a fix commit.
- The publish step writes the comment file first and runs the post as its own command, for the classifier, as the loop's does.

## rules 0.1.22 - 2026-11-05

- Concise Plain 4.12: an ask goes to whoever owns the decision, and a decision the team shares is put as the team's, never as the reader's because they are the reader, since a draft put a shared decision to two readers as theirs and a reply's ask went through four forms on the same slip.
- A status note to a reader who won't open the code answers what changed for them, what happens next and what they decide, and nothing on how the result was reached, since a status note opened with release mechanics and was cut by about half on each of three turns before it read that way.
- A revised draft comes back whole, or the one paragraph that was asked for, since the whole-draft return was skipped twice when one paragraph was asked for and the paragraph was accepted both times.
- Where links won't render, an id is written with its URL in parentheses and the draft says so, since a sent reply wrote a pull request id that way because pasted email renders no Markdown link, and the style named only the bare id.
- From the untagged 0.1.21, Concise Plain 4.11: the finding shape is scoped to a reader who will open the code, and a reader who won't gets no file, branch, line, pull request or check output, only what they see and what will change, since drafts to such readers carried that detail; a draft takes its length and register from the messages already on its thread, plain and professional when there is none, since redrafts swung between terse and chatty with nothing to anchor them; a reply answers the last message to the sender and takes up only what the thread raises, since a draft rebutted a point nobody had made; a draft commits the sender to nothing they haven't decided and grades neither the request nor the reader's work, since drafts promised unapproved work and opened or closed by grading; and a draft the user pastes writes the name where a mention goes and says they pick it in the platform, the raw form only when a tool posts it, since pasted drafts carried raw mention identifiers.

## loop 0.1.15 - 2026-11-05

- The plan reviewer runs at the default tier and retries once at the `fallback-reviewer` model, one tier down by default, or at the other of the two lower tiers when the fallback is the reviewer's own model, since the top tier's usage limit was met by several runs at once and a retry on the same model meets the same limit.
- The stand-in final reviewer retries once one tier down on an error, for the same reason.

## audit 0.1.14 - 2026-11-05

- The second opinion runs at the default tier and relaunches a failed batch once one tier down, or at the default tier when it was overridden to the lower one, since the top tier's usage limit was met by several runs at once, as a run of acceptance item 14 had already seen.
- The other roles relaunch on their own model, then on the default tier, or one tier down for a role already there, so the swap still changes model instead of retrying on the one that failed.

## guard 0.1.0 - 2026-11-04

- First release. `/guard` keeps the auto mode classifier's environment and allow entries for a list of repositories the user names, so pushing a branch and opening or commenting on a pull request there is not denied; `merge` also allows merging a pull request the user names. Each entry is marked as guard's own, so the user's entries stay, and the environment list is written whole from the host's defaults, since an added line does not replace a default one.
- The script writes only `autoMode.environment` and `autoMode.allow` in the user settings file and keeps every byte outside that value; it checks the candidate in a scratch configuration directory before the write and the real one after, backs up the file first, and writes nothing until the user replies with the sentence the skill asks for, since the write is a permission change the user must name.
- The catalog lists six plugins.

## loop 0.1.14 - 2026-11-04

- On a continued branch, preflight plans at the branch tip and step 3.7.1 reverifies against it, and a worktree run starts its worktree there, since the run compared the tip with the base commit and planned a worktree run at the base while the build starts from the tip.

## loop 0.1.13 - 2026-11-04

- Step 3.7.1 reverifies the plan against the base commit recorded at preflight, not the base branch name, since git read that name as the local branch, which can be behind the base the run fetched.

## rules 0.1.20 - 2026-11-04

- `/rules` says to run each command with the Bash tool, which its `allowed-tools` pre-approves, since a session had called the script with another shell tool first and hit a permission failure.

## loop 0.1.12 - 2026-11-04

- A worktree run creates the worktree detached at the base commit recorded at preflight, not at the base branch, since a base branch that moved after preflight gave a worktree at a commit the run had not planned against.

## audit 0.1.13 - 2026-11-04

- Stage 7's slice commands and the merger start and end a ledger section only at a heading outside a code fence, and a copied section that reaches the end of the file inside an open fence ends with a closing fence line, since a finding that quoted a heading in a fence was cut short or named an id with no finding behind it.
- The merger's end-of-file rule skips only the addition block the ledger script leaves out, one with no heading or end line after it before the open fence ends the file, so the merger reads the same ids the gate list holds.
- The skill's stage 6 writes the mandatory set to `tmp/` and moves it into the ledger only when the script succeeds, as the stage file does, since a failed run could leave a partial set that later stages read.

## rules 0.1.19 - 2026-11-03

- `/rules:refactor` rests every finding and every refutation on the quoted rules and the tree, never on the reviewing session's own instructions, settings or environment, since a run had cited the session's instructions as facts about the repository; each reviewer and refuter brief now says so.
- An instruction file sentence that the tree contradicts throughout goes to `/primer` as a disagreement, never a note, since a run had listed one as a note and named nothing to fix it.
- A bundle holds the files of one area and that area's tests, and a change to a part the repository releases on its own is its own bundle that names the release it needs, which its ticket carries, since a run had written bundles that spanned areas or left out the release lint then required.

## primer 0.1.6 - 2026-11-03

- `shapes.md` says a written skill `description` holds no `<` or `>` and writes a placeholder as `[name]`, since the skill list shows angle brackets escaped.
- `/primer:fold` rests every item on the repository and the documentation, never on the reviewing session's own instructions, settings or environment, since a run had cited the session's own instruction as a fact about the repository.

## gate 0.1.7 - 2026-11-03

- The gate's description writes its placeholders as `gate PR [n]` and `gate the manifest [path]`, since the skill list showed `<n>` and `<path>` escaped.
- The permission statement names the `node` scripts each pass runs, so a permission mode that asks for `node` is weighed before the passes.

## audit 0.1.12 - 2026-11-03

- `live.sh carry` reads code fences as the ledger does: a heading inside a fence no longer ends a carried finding, a start line inside a fence is not one, and a block that reaches the end of the file inside an open fence is no block, since a finding that quoted a heading in a fence was cut short.
- `revert-tests.sh` retries a work dir removal that leaves the directory behind, for up to 10 seconds, since its cleanup left the work dir in about one run in a hundred; a work dir still there after that is named on stderr with the last removal's error, on a run that otherwise succeeds.
- The README says a GitHub pull request needs `jq`, and that a `file:` export runs without it.

## rules 0.1.18 - 2026-11-03

- `/rules:refactor`'s second pass also refutes a finding that a test or a recorded decision holds, or whose quoted rule does not cover the case when no other item does, since a run had kept such findings and their tickets would have sent loop runs at defects that were not there.

## primer 0.1.5 - 2026-11-03

- A nested `CLAUDE.md` and a rule are capped at 40,000 characters as well as by lines, and the drift hook denies a commit that puts one over it, since Claude Code gives only the start of a file that loads on demand when it is longer, and a rule of long lines passed the 200-line cap.

## primer 0.1.4 - 2026-11-02

- Primer's commits keep the attribution trailer the host's setting adds, as the loop's and the gate's do, where they had dropped a `Co-Authored-By` trailer; a user who wants none turns the setting off.

## audit 0.1.11 - 2026-11-02

- The act stage's commits keep the attribution trailer the host's setting adds, as the loop's and the gate's do, where they had dropped one that names a model; a user who wants none turns the setting off.

## primer 0.1.3 - 2026-11-02

- Placement item 2 sends a tool call that must be stopped or asked about in every task, or a trailer the host adds, to the settings key that enforces it, permissions deny or ask or attribution, so a fold that names a setting has an item to land in; primer proposes the key and never writes it.
- A failure seen only when a skill runs, and its fix, goes into the step of that skill that fails, since only that skill's runs need it; maintain may now write a promoted memory note's line into an existing skill, which it had refused for any skill the run did not propose.

## rules 0.1.17 - 2026-11-02

- `/rules:refactor` reviews a whole repository against the house rules and the repository's own instruction files and reports the findings in bundles, one loop run each, so a tree that drifted from the rules, or never used the suite, gets the same review a pull request does; on a yes it writes one ticket file per bundle and prints the loop line to ship it, and it runs only when the user types it.

## primer 0.1.2 - 2026-11-02

- `/primer:fold` reviews a repository against the Claude Code documentation as it reads that day and reports where a documented practice or mechanism can be folded in, with the page, the file and the destination of each, so the instruction files and the plugin keep up with the docs; it writes nothing and runs only when the user types it.
- `placement.md` no longer says a skill's description is always listed: a skill with `disable-model-invocation: true` is not listed at launch.
- The README and manifest name the renamed marketplace, `reimagine-engine`, a change made in 0.1.1, which was not tagged.

## audit 0.1.10 - 2026-11-01

- The shared files shrink, since every launch pays for them: four sections of `audit-evidence.md` no step names go, with a short section keeping the bars on a finding that the adversary and the second opinion would otherwise lose, the orchestrator's read-only check and counting rules leave `common.md`, and the finding schema and its neighbors move to `audit-evidence.md`, so a digester, mapper or merger launch no longer reads them.
- The auditor and adversary bodies stop restating the scope file's checklists, the shared files' rules and the request's asks. The second-opinion launch reads the rule files once, from the sentinel copies, so the sentinels cover them. The merger no longer takes the brief, which no step of it uses.
- Three command descriptions and the five agent descriptions shed the words that route nothing, which every session pays for.

## gate 0.1.6 - 2026-11-01

- `record.md` no longer describes each `passes.json` field and each ledger write again after the step that writes them, since its copy of the change kinds had already fallen behind Step 2; Step 0.8.4 now names both branches of a slug collision, which only `record.md` said.

## rules 0.1.16 - 2026-11-01

- House-rule edit nineteen: the bug item drops "If you can't reproduce it, run a check that confirms or rejects your explanation.", since the unverified-cause item after it says what to do when a cause cannot be shown.
- `/rules` no longer runs `status` only to say what its report prints first, and two bullets and two sentences that repeated other text go; `status` stays a verb of the script.
- The chat block's Mention bullet gains "repo,", left out from when the block assumed no repository.

## rules 0.1.15 - 2026-10-31

- A Code item of the house rules asks prose written for an agent, such as skills, prompts and instruction files, to state principles in the fewest words that get the job done, and to add a procedure or an output shape the request did not ask for only for a failure that happened, since procedures and output shapes with no failure behind them had cost the house rules length and fixed nothing three times. The chat block carries no Code item and does not change.

## rules 0.1.14 - 2026-10-30

- The decision item of the house rules keeps the assumption every option shares, what each does, the recommendation first and what would overturn it, and drops "the question in one sentence", "what it blocks" and the numbered-message shape, since no recorded failure stood behind the shape and the format cost length, not turns.
- Concise Plain 4.10: the Drafts bullet "A review or handoff: verdict first" goes, since the Content rule "Lead with what the reader needs" already says it; the Drafts scan step goes, since its effect was never verified, and its first sentence stays as the principle that the Content and Links rules hold inside a draft shown for pasting. The chat block carries both cuts.

## rules 0.1.13 - 2026-10-30

- Concise Plain 4.9: the Drafts reader bullet asks for the effect on the reader, the next step and who it waits on, and admits an id, count or internal name only when that person will use it, called what they call it, never a label the session coined; first drafts had carried ids and counts the reader would not use. A new Drafts bullet says a revised draft comes back whole, with what changed in one line above it, in the register and detail of the version last accepted, and that a cut takes filler, restated detail and internal mechanics before the facts the reader acts on and their context; an ask to shorten had removed the fact a message existed to convey, and a reply after an edit had shown only the changed line. The chat block carries the two lines. The house rules do not change.

## loop 0.1.11 - 2026-10-30

- With a `checks` key, Step 6.1 and the plan take its commands as the run's checks alone, and a CI job no configured check covers is named as deferred to CI, since a plan had added the build script as a check and so deferred nothing.

## gate 0.1.5 - 2026-10-30

- Each step after preflight says that a manifest bundle or "repo <path>" runs git as `git -C "<path>"` and every other command as `cd "<path>" && <command>`, since the rule stood only in Step 0.2 and a fix round sent the plain forms.

## loop 0.1.10 - 2026-10-29

- The `gate` key of `.reimagine.json` is skipped without a report, since it belongs to the gate plugin and was reported as unknown.
- Step 2 states the implementer budget in force where it sizes slices, and the implementer brief names it, since a slice sized with no budget in view could run past it and end the run blocked.
- A slice's files are hashed as the working copy's bytes, and a path counts as held when the tip has it and the hash equals the committed blob or the blob as a checkout writes it, since under `core.autocrlf` a file whose index and working copy differ in line endings never matched the tip, and a path missing at the tip had hashed as the empty blob.
- A run blocked in Step 4 with slice edits left uncommitted prints the `git add`, `git commit` and `git push` commands for its complete slices only, and names the others as not done with the note that a rerun stops on their paths until they are committed, restored or moved out, so the user can commit finished work and a rerun finds those slices done.
- A snapshot reads a path that `git status` quotes without its quotes and takes the new path of a rename, since a path with a space or a renamed file was compared under a name no file has.
- An implementer call is judged by the `duration_ms` of its completion notification, since a parallel batch shared one start time and the minutes spent writing its briefs counted against each call; a late notification for a call that already returned is checked against the `post-<n>` snapshot the call wrote when it returned, and the brief bars background commands, which had woken a finished call again.
- A check over the 10-minute foreground limit runs in the background beside a timer, whichever ends first stopping the other, since a background command notifies only when it ends and a hung check was never stopped.
- `code-review` covers the primary whenever it is the session's checkout, a linked worktree included, since a session started in a linked worktree got the stand-in review instead.
- With a `checks` key the configured commands run, and Step 6.1 still reads the manifests and CI jobs and names each CI job no configured check covers as deferred to CI, so the gap shows before publishing.
- The user's instruction files are read in `$CLAUDE_CONFIG_DIR` when it is set, else in `~/.claude`, never both, together with the instruction files of each folder above the repository, which the session loads as project instructions, and the permission statement names the directory read, since a run read both and honored rules the session never loads.

## gate 0.1.4 - 2026-10-29

- A matched finding's `match` is written in the same write as its bucket and state, and `findings.mjs` warns on stderr about a carried or regressed entry new in the latest pass with no match, at the next pass and through `--check` after each triage, since a matched finding had been recorded under its new id without the link. The repair takes the earlier id from that pass's `passes.json` entry, else from the reason, and otherwise leaves the entry and names it in the Log.
- The `gate` key takes `timeouts` with `subagent`, `review` and `check`, each absent key falling back to the root `timeouts`, then the default, and the reading block's Budget line prints the three, since a fixed 15-minute check budget kept a repository with a longer suite from finishing a fix round. Each check runs with its budget as the shell timeout, and one whose budget is over 10 minutes, the shell's foreground limit, runs in the background beside a timer, whichever ends first stopping the other, and the reviews wait beside the same timer, since a background command notifies only when it ends.
- A group still over `split` whose key is a directory is grouped again one segment deeper, unless that gives a single group, since a diff with most of its changes under one folder kept one oversized review after the split.
- "repo <path>" names the checkout of a branch target, checked with `git -C <path> rev-parse --is-inside-work-tree --show-prefix`, with every command run in a manifest bundle's forms, its checks, instruction files and `.reimagine.json` read in `<path>`, and the exclude path read relative to the repository, since a `cd` in one call does not carry to the next and "this branch" always resolved against the session's checkout.
- The user's instruction files are read in `$CLAUDE_CONFIG_DIR` when it is set, else in `~/.claude`, never both, together with the instruction files of each folder above the repository, which the session loads as project instructions, and the permission statement names the directory read, since preflight read the home instruction file when a configuration directory was set.
- An implementer call is judged by the `duration_ms` of its completion notification, a late notification for a call that already returned is checked against the call's `post-<n>` snapshot, and the brief bars background commands, as in the loop. The Log gives each call's `duration_ms` and the times taken around its batch, and a snapshot reads quoted and renamed paths as the loop does.

## audit 0.1.9 - 2026-10-29

- The commands hold `$ARGUMENTS` unquoted, since the quotes made the whole request one token and a manifest and the words after it were read as one; `lint.sh` fails when a command quotes it again.
- A completion notification for an agent this session did not launch, such as one an earlier session launched, is noted in the check file and changes nothing, since the rule covered only an agent whose stage entry had already closed.
- A run started on 0.1.8 resumes from stage 1.

## gate 0.1.3 - 2026-10-29

- The reading block prints a Scripts line with the plugin's resolved scripts directory, and every step types that path, since `${CLAUDE_PLUGIN_ROOT}` is empty in the session's shell and the script calls failed.
- The checks of a run come from the request's `checks` phrase, else the manifest bundle's `checks`, else `.reimagine.json`, and the report names the source, since a user who cannot add that file to a repository got no check at all; each review's notes, where it says what it could not run, go into `passes.json` and the report's Log.
- A branch target gated through a manifest takes the bundle's `base` before the configuration's, so a release or hotfix branch is diffed against the base its bundle names.
- A pass over `split` groups the files at the shallowest path depth that gives more than one group, since a change under one folder formed one group and went to one review whatever its size.
- A deferred finding that returns stays deferred with its reason, and each new finding lists the same file's settled entries nearest first as candidates, so a reworded finding is matched against a short list instead of being triaged again.

## audit 0.1.8 - 2026-10-29

- A claim that names no file goes in turn across its bundle's groups, and a group holding more than 80 passes the rest to the others in turn, and the brief records each scope's count and each move, since such claims had all gone to one auditor.
- The read-only check prints a new local branch and its branch config as `local-branch` and asks whether the user's work in another worktree explains it, since refs and config are shared by every worktree and such a branch had stopped runs as blocked.
- Resume keeps a pass-one or pass-two output that finished, with its inputs unchanged, when stage 4 or 5 never closed, and relaunches only the scopes without one.
- Each agent definition restates the hard rules: no second-opinion tool, only the allowed commands with `mkdir -p` of its scratch folder, no inline program or heredoc, redirects only into its scratch folder, and an output final at `status: complete`; a late completion notice changes nothing.
- Act runs a covering check or the item's described test before it edits an item whose evidence is reading, stops when the result contradicts the premise, and puts the before and after results in the commit body.
- `report.sh` writes the report's decision ledger, raised tickets, claims section and verdicts file from the run's files and joins the part files into the body, so those copies no longer pass through the model.
- A run started on 0.1.7 resumes from stage 1.

## rules 0.1.12 - 2026-10-28

- The Working scratch item records each scratch file, script, worktree or branch as it is made or first changed, by exact name, noting which existed already, and when done offers only what the session made, from the list and the disk; a session had rewritten a file that existed before it started and, once a summary dropped that detail, offered it as safe to delete, and had listed logs as globs that matched another session's files. The rule count stays 35; the block updates through /rules.

## rules 0.1.11 - 2026-10-27

- The Working scratch item records each scratch file, script, worktree or branch in one list as it is made, and when done says which are safe to delete and why, and nothing more, with the deletion waiting on a yes; long sessions had left leftovers behind once the offer to clean up faded. The issue item asks for one symptom per issue, with a side finding in its own linked issue. The commit item says the subject and body are about the change, never about the session that made it, since a subject had named a review round. The rule count stays 35; the block updates through /rules.
- Concise Plain 4.8: "How you got there" names what it covers, passes, levels, verdicts and finding counts, after a pull request description carried the review rounds and their levels; the Drafts scan step scans for the same and replaces each with the activity and date or drops it; a defect report opens with the wrong outcome, where it was seen, then the cause. The chat block carries the three lines.

## loop 0.1.9 - 2026-10-27

- The publication texts and Step 7.1 name no review pass or level, beside the model, agent type, tool and run-internal path they already left out.

## loop 0.1.8 - 2026-10-27

- The CI poll waits with `sleep 30` in the background, since the host blocks a standalone `sleep` in the foreground and runs had been waiting in forms the skill does not pre-approve.

## loop 0.1.7 - 2026-10-26

- Step 7's commit and the pull request text type no attribution trailer of their own and keep one the host's attribution setting adds, since the bare "Type no attribution trailer." line overrode the user's setting.

## gate 0.1.2 - 2026-10-26

- Step 2's commit types no attribution trailer of its own and keeps one the host's attribution setting adds, since 0.1.1's bare line had removed the trailer the host adds by default.

## gate 0.1.1 - 2026-10-26

- The comment writes the user's home directory as `~` in a file path or summary it quotes from a review, in each spelling a review uses, since a review on Windows had quoted the user's instruction file by its full path.
- Step 2's commit types no attribution trailer, as the loop's publish step does: the step had not said so, and runs either dropped the trailer the host's attribution setting adds or kept it.

## gate 0.1.0 - 2026-10-26

- First release. The gate runs `code-review` passes over a pull request, several, a branch or a loop manifest, always from the merge-base; it sorts each pass's findings into fix, defer and reject with a reason, has the fix bucket fixed, commits and pushes once per pass, and picks the next pass's level from the record until a pass finds nothing left to fix or a cap ends the run.
- A run keeps its record under `.reimagine/gate/<branch>/` and resumes from it, posts one comment per run that names no model, agent or tool, writes the `gate` key the audit reads, and prints its report as its last text.
- With no `claude` command on the PATH, or a review session that reports the skill missing, the run reviews through a stand-in for the rest of the run; "no fixes" makes one pass and edits nothing.
- On Windows the review command sets `MSYS_NO_PATHCONV=1`, since Git Bash rewrote the prompt's leading `/` into a path and the review never ran.

## loop 0.1.6 - 2026-10-26

- Step 5 reviews every run with the `code-review` skill at an explicit level: the effort word's level, `high` with none and at least `high` on a floored run, never above `xhigh`, so "max" types `xhigh` there while the plan reviewer, the implementers and the readers keep `max`. Where the skill is not listed, or the diff lives in a worktree or another repository, a stand-in reviewer reviews a patch once. The fresh reviewer reviews the plan only, and the higher-risk rule, which chose the Step 5 role and nothing else, retires.
- Step 5 is one pass: every finding goes to fix, defer or reject with a reason, and the fix bucket is applied once through the owning implementers, whose diff the orchestrator reads. Nothing reviews the fixes again in the run: Step 6 runs the checks, a converged review is the gate's job, and a CI repair cycle runs one pass. A Step 6 failure is fixed through its implementer and the checks rerun.
- `audit-manifest.json` gains `reviews`, the Step 5 level and its findings by bucket; the audit ignores the key. The README shows the manifest.
- The report's header gains a `Gate:` line that suggests `/gate PR <n>`, or `/gate this branch`, for a change of 500 or more lines, and the `Audit:` line follows the gate when the line count alone called for one.

## rules 0.1.10 - 2026-10-25

- The Working item that asks for one report ends after "when the next step turns on my answer"; the clause "no progress notes unless I ask for them" goes. It restated the bound the first clause already sets. The rule count stays 35; the block updates through /rules.

## rules 0.1.9 - 2026-10-25

- The first Code item asks for the simplest change that is correct and stays correct as the code grows, as one instruction with three qualities: in the code's own patterns and helpers, at every place the behavior lives, with nothing built for a need only imagined. "Smallest" had let a bespoke patch beside an existing helper count as small; the list "no option, abstraction, or fallback" goes and its principle stays. The instruction-file sentence and "Say why for any extra" are unchanged.
- The Working item on a wrong request says so first, with the evidence and the alternative, then does the alternative; calling it "the first decision to raise" had ended the turn with nothing done. The rule count stays 35; the block updates through /rules.

## rules 0.1.8 - 2026-10-25

- The first Code item gains one sentence: where a project's instruction file and its code disagree, follow the code and say where they differ. A controlled study found the model noticing such a conflict and following the stale file anyway in 79 of 80 runs, and a one-sentence rule moving the choices that follow the code from 4.2% to 91.4%; the sentence is scoped to a project's file so the house rules keep their own precedence.
- The Done item on tests reads "Don't weaken, skip or delete a test to make checks pass"; deleting a test had passed through the gap. The rule count stays 35; the block updates through /rules.

## rules 0.1.7 - 2026-10-24

- The house rules keep their principles and drop the sentences with no failure behind them: the design sentence of the first Code item; "and whether you checked it" from the decision item; "On retry, reissue the same calls and nothing else"; the item that named the steps the permission mode is likely to deny before starting; and the Done item that described an edit from the diff, which "Keep whatever describes the work accurate" covers. A finding outside the request is now weighed by the same test as one inside it, "inside the request or not", and the findings item loses "the few" and "apart and counted"; a finding the owner wanted had been framed as unimportant because it lay outside the request. 37 rules become 35; the block updates through /rules.
- Concise Plain 4.7: the Drafts bullet on facts is reduced to its principle, what the reader can get from a source the draft names is named by source, not restated, and the chat-reply length cap goes. The chat block carries that line and the findings item word for word.

## loop 0.1.5 - 2026-10-24

- "primary <path>" in the request names the primary checkout, a git toplevel or a linked worktree, in place of the session's repository; every primary command then runs as `git -C <checkout> ...` or `cd <checkout> && ...`, and a linked worktree's record lives under its main checkout. A path that is neither ends the run `blocked`. Before, a branch checked out in another worktree could only be reached by starting the run inside it, which a subagent cannot do.
- "base <branch>" in the request, else the `base` key of `.reimagine.json`, names the base branch the review's merge-base and the pull request use, in place of the remote's default branch; the Mode line and `run.md` record it with its source, a fetch that fails ends the run `blocked`, and so does a continued pull request whose base differs, since the loop never retargets one. An additional repository keeps its remote's default.
- The handoff maps a decision the run made to `role: orchestrator` instead of `not recorded`, which dropped a recorded fact; the audit's handoff carries the same table.
- The marketplace and repository are renamed `reimagine-engine`: the install line and the manifest's repository URL name it. The plugin id, skill, tag names and the "reimagine loop" trigger do not change; a profile that installed under the old name needs the new marketplace entry.

## audit 0.1.7 - 2026-10-24

- `scripts/run-copies.sh`, the tenth script, writes the run's `common.md`, its header filled from the run id, the run directory, the tier and the question list the orchestrator writes to `questions.md`, and `audit-evidence.md` byte for byte from the skill's own files, so neither copy passes through the context where a transcription slip would govern the run. Exit 1 names a bad argument, exit 2 an IO failure.
- Stage 8 writes the report body with the Write tool; only the revision line and the assembly of `report.md` run by shell. A 33 KB body carried in a shell heredoc failed on the process argument cap.
- Stage 7 chooses split mode from the slices, not the sum: when the ledger files together are over the threshold it cuts each group's slice first and splits when a slice passes the threshold or the sum passes three times it; under the threshold it records `not cut` and merges in one pass. A run with a 462,000-byte sum and a 60,000-byte largest slice had launched twelve mergers. `_test.ledger_split_bytes` now bounds a slice.
- Act's close reads the Live checks blocks from `report.md`; `live.md` is the skill document that gives their grammar, not a run file.
- Act approves a regenerated path once per repository and path for the invocation: a later rewrite by a check that exited 0 is restored and logged as `regen` with its new hash without a second question, the path is never staged with a group, a fix that touches it stops, and the close names each regenerated path once. A file whose regenerated bytes differ on every build had asked on every check. Without a yes, the act still stops.
- `handoff.md` carries the loop's decided-by table word for word, a run decision mapping to `role: orchestrator`; it held no table and a handoff mapped one to `not recorded`.
- The marketplace and repository are renamed `reimagine-engine`: the install line and the manifest's repository URL name it. The plugin id, skills, tag names and the "reimagine audit" trigger do not change; a profile that installed under the old name needs the new marketplace entry.
- A run started on 0.1.6 resumes from stage 1, as after every audit release.

## rules 0.1.6 - 2026-10-24

- A new Done rule describes an edit from the diff, not from the plan: re-read the hunk and name only what is in it, and report a change that was planned and turned out unnecessary as not needed, never as made. A report had named a rewording the files did not hold.
- Concise Plain 4.6: what a person said or decided is reported in their words or a paraphrase that adds nothing, with the options as they were put, and a reading of their words labeled as the writer's; a draft to someone else matches its reader, plain and professional by default; a fact goes into a draft only when the reader cannot get it from a source the draft names, and a chat reply stays a few sentences unless the reader asked for the detail; before a draft is shown, even one for pasting, it is scanned for bare ids of the kinds the Links section names. The chat block carries the same four lines.
- The marketplace and repository are renamed `reimagine-engine`: the install and uninstall lines and the manifest's repository URL name it. The plugin id, skill, hook, output style and tag names do not change; a profile that installed under the old name needs the new marketplace entry.

## audit 0.1.6 - 2026-10-22

- `revert-tests.sh` with a fractional `REVERT_TESTS_TICK` no longer ends a deadline, the wait window or a cleanup bound up to a second early: the shell's clock counts whole seconds, so such a tick now waits one second more. A whole tick, the default included, waits as before.
- Agents report and label findings as if `REVIEW.md`'s severity and do-not-report rules were absent, and the report alone applies them. Before, an agent could drop a finding under a skip rule itself, so the report's line counting skipped findings showed 0.
- A run started on 0.1.5 resumes from stage 1, as after every audit release.

## loop 0.1.4 - 2026-10-22

- The final review request names the base commit's `REVIEW.md`, at the root and in each parent directory of a changed file, as review instructions when one exists, so the reviewer holds the change to the repository's own review calibration; a copy the branch adds or changes is not used.

## audit 0.1.5 - 2026-10-22

- `REVIEW.md` joins the default sources of truth, read at the bundle's base commit at the root and in each parent directory of a changed file, never from the bundle's own changes. Its severity rules set the report's labels, its skip rules remove findings from the body with one line per rule counting them, its always-check rules become pass-one checks, and its require-evidence rules hold an item that lacks a quote or a run. The report names the copies read and their shas, or says none applied at the base.
- A run started on 0.1.4 resumes from stage 1, as after every audit release.

## rules 0.1.5 - 2026-10-22

- A new Working rule makes finding issues and proposing changes a judgment, not a count: recommend the few that affect correctness or risk, or cost more to leave than to fix, each with its evidence and the two costs, and keep the rest as notes, apart and counted. A review that lists everything it can find buries the few items that matter. The chat block carries the same rule in one line.

## audit 0.1.4 - 2026-10-22

- `revert-tests.sh` reads `REVERT_TESTS_TICK`, whole or fractional seconds with a default of 1: each poll sleeps one tick, `wait` checks every two ticks and the watchdog's grace between TERM and KILL is ten ticks, so the script's own test runs in a fraction of its sleeping time. Unset, every delay is what it was; the deadlines, the wait window and the cleanup bounds stay in seconds.
- A run started on 0.1.3 resumes from stage 1, as after every audit release.

## primer 0.1.0 - 2026-10-22

- First release, with the behavior of 0.1.0-alpha.8: the drift hook, the memory notice, and the `init`, `adopt` and `maintain` modes of `/primer`.
- `repo-docs` leaves the catalog, which lists four plugins: `rules`, `loop`, `audit` and `primer`. A repository that repo-docs kept converts in one `/primer` run in adopt mode; uninstall repo-docs first, since the catalog does not list it and an update of it fails.

## loop 0.1.3 - 2026-10-22

- The implementer brief says that a rule the host loaded for the slice's files, such as a path-scoped rule under `.claude/rules/`, is binding, so a slice follows the project rules for the files it changes as it follows the instruction files.

## audit 0.1.3 - 2026-10-22

- The default sources of truth rank `.claude/rules/` and `.claude/skills/` after `docs/`, so a bundle that drifts from a path-scoped rule or a project skill is a finding. The act stage takes required checks from them and, before an edit, reads the rules that apply to the file and the skills; a recommended change places a documented fact by them too.
- A run started on 0.1.2 resumes from stage 1, as after every audit release.

## primer 0.1.0-alpha.8 - 2026-10-21

- A session that starts in a repository whose hub starts with `<!-- primer -->` shows one line, `primer: auto memory has <n> notes since the last review; run /primer`, when the repository's auto memory has `feedback` or `project` notes changed since the last promote pass, so notes about the repository get reviewed before they pile up. The promote pass writes the review stamp the line counts from. The memory is keyed by the main worktree's root, so a linked worktree sees the same count. The hook never writes a file and says nothing without the marker.

## primer 0.1.0-alpha.7 - 2026-10-21

- `maintain` runs the propose pass: it proposes skills from the instruction files, the repository and auto memory, in that order, each with its source, the steps as seen, how often it was seen and a name, and writes one in the skill shape only on its yes. A procedure taken from an instruction file leaves that file in the same commit, one from a memory note is offered for deletion, and one from `CONTRIBUTING.md` or another repository file changes nothing else. A skill for one command, for a fact, or for a procedure a skill already holds is never proposed.
- Saying "turn this into a skill" or "we keep doing this" after a checklist runs the proposal for that one item, with no other pass.

## primer 0.1.0-alpha.6 - 2026-10-21

- `maintain` runs the promote pass: it reads the repository's auto memory and proposes, per note, the line to write, with the note's text and its `modified` date. A `feedback` note about the code's conventions becomes a fact placed where the tasks that need it load it, an undated `project` note a rule or a `docs/` page, and a `reference` note a sentence in the hub; a `user` note is never offered, nor a note an instruction file already holds. On a yes the line is committed, then one question per note offers to delete its topic file and index line, and a no keeps both. After the pass the skill writes a review stamp for the session notice of a later prerelease.

## primer 0.1.0-alpha.5 - 2026-10-21

- `/primer` runs the verify pass of `maintain` in a repository whose hub starts with `<!-- primer -->`. It checks the hub, nested `CLAUDE.md` files, rules and skills against the repository: what the drift hook denies, that each command they name exists and does what its line says, and that each statement is true of the files it covers. With drift it prints one plan with file and line, asks once and commits the fixes; with none it prints `primer: no drift` and the items it reports, and writes nothing. Drift in `README.md`, `CONTRIBUTING.md` and `docs/` pages, and contradictions between instruction files, are reported and never rewritten. The promote and propose passes are not in this prerelease.
- The mode check reads the hub from disk. The host drops HTML comments from the `CLAUDE.md` it loads at session start, so a run that chose from that copy saw no marker and chose `adopt`.

## primer 0.1.0-alpha.4 - 2026-10-21

- `/primer` runs `adopt` in a repository with instruction files but no hub starting with `<!-- primer -->`, or with a hub and spoke index. It inventories every instruction and documentation file, plans the moves, rewrites and proposals in one message, and asks once. On a yes it commits the moves first, with the documentation links they break repaired, then the rewrites, and writes the hub's marker last so the drift hook checks the finished set. An index pointer whose condition is a file pattern becomes a path-scoped rule, a task a skill, and a directory a nested `CLAUDE.md`. Pinned files, untracked imports and `CONTRIBUTING.md` stay as they are. `maintain` still stops with nothing written.
- The mode line is the first line of the reply with nothing before it, and an instruction-file commit carries no trailer that names a model, an agent or a tool.

## primer 0.1.0-alpha.3 - 2026-10-21

- `/primer` runs `init` in a repository with no `CLAUDE.md` or `AGENTS.md`. It reads the readme, manifests, build files, CI workflows, test layout and contributing guide, writes a root `CLAUDE.md` of at most 60 lines with the marker, the commands and the constraints the repository holds, and leaves it uncommitted for the user to read. In the same reply it proposes the skills, path-scoped rules and nested `CLAUDE.md` files the repository shows, asks once, and writes none without a yes. `adopt` and `maintain` still stop with nothing written.

## primer 0.1.0-alpha.2 - 2026-10-20

- `/primer` chooses its mode from the files on disk and states it as the first line of the reply: `init` with no `CLAUDE.md` or `AGENTS.md`, `adopt` with instruction files but no hub starting with `<!-- primer -->`, and `maintain` with one. Each mode then says it is not in this prerelease and writes nothing, so the mode selection can be tried before the modes land.
- The skill gains the two reference files its modes read: the shape and cap of each instruction file, and the eleven placement items that decide where a piece of project information goes.

## primer 0.1.0-alpha.1 - 2026-10-20

- First prerelease of `primer`, which replaces `repo-docs` from its 0.1.0 release. It ships the drift hook: before each `git commit` Claude Code runs in a repository whose `CLAUDE.md` or `AGENTS.md` starts with `<!-- primer -->`, the hook denies the commit when an instruction file is over its cap, a path the hub's opening paragraph names is missing, a rule's `paths` cannot be read or matches no tracked file, or a skill has no description, and otherwise names the rules, skills and nested `CLAUDE.md` files that cover the staged change. The `/primer` skill answers that its modes are not in this prerelease.
- The catalog lists five plugins until the primer release removes `repo-docs`.

## loop 0.1.2 - 2026-10-20

- A run on a host other than GitHub writes the pull request body its `prepared` report names, at the end of Step 6. Before, that run never read the body template, so the report pointed to a file that was not there and the body was written by hand. The body covers every input of every run of the record, one per repository.
- On an Azure DevOps remote a ticket is a link to its work item, named by its type, in place of `Refs AB#<n>`, which Azure Repos does not link; and, under the 4,000-character description cap, the body holds only the related pull requests, the closing lines and a pointer to the full body in a comment file to post first. The report asks the user to link the work items with the host's tooling, since a `Refs` line does not attach them.

## audit 0.1.2 - 2026-10-20

- The merger reads every file it takes whole to its last line, in pages, and checks it reached the line count its prompt gives. A ledger over the host's single-read limit was read in part before, and a merger could miss positions without saying so. It finds a ledger section for a duplicate check with Grep and reads only that section.
- The agents' command lists name `git rev-parse`, `git merge-base`, `git ls-tree`, `git cat-file -t|-s|-p`, `git branch --list`, `cut` and `uniq`, the read-only commands agents used outside the list; `sort -o`, `--output` and `--compress-program` and `uniq` with an output file are barred, since they write or run a program.
- A run started on 0.1.1 resumes from stage 1, as after every audit release.

## rules 0.1.4 - 2026-10-20

- The upgrade plan shows each changed run of the block as its own hunk, with three lines of context. The diff trimmed only the common head and tail, and the begin marker changes on every version, so an upgrade showed the whole block removed and added again and hid the few rules that changed.

## rules 0.1.3 - 2026-10-18

- The first Code rule asks for the smallest change that stays correct as the code grows, in place of "Make the smallest correct change." The old wording let "smallest" outweigh "correct": a fix patched one site in the fewest lines, skipped the sibling site and bypassed existing helpers. The new rule follows the code's patterns, changes every place the behavior lives, shapes for a known next change without building it, and still adds nothing for a need only imagined.
- The decision rule also asks for the assumption every option shares, whether it was checked, and what would overturn the recommendation, so a reviewer can see past the frame the options set.
- A new Working rule raises a request that is itself wrong as the first decision, with the evidence and what to do instead, rather than carrying it out in silence.
- A new Ask first rule names, before work starts, the steps the permission mode is likely to deny, so they can be allowed up front.
- A new Ask first rule treats a call the permission mode or a hook denies as a question: it is reported in full and the work waits, never routed around with another command, a script or a subagent, and a retry reissues only the same calls.
- The chat block takes the output style's Links rule, since a session in the chat app can run `git remote -v` and read tool results: base URLs come from the remote, a URL a tool returned, the task or the user, and the Azure DevOps bullet says which remote gives the base. Its recommendation rule also asks for what would overturn it, in step with the house rules.
- The chat block's header no longer sets a 5,000-character cap. The chat app publishes no cap for its instructions field and took the whole block, so the header asks only that the block stay short.

## audit 0.1.1 - 2026-10-16

- The skill's shell lines hold under zsh and BSD tools: a stale registry lock with no owner directory is removed without an unmatched glob stopping the command, a sha held in a shell variable before `:<path>` is written so no shell reads it as a modifier, and the output of `wc` is compared as a number since BSD `wc` pads it.
- The README says where macOS users get `jq`.

## loop 0.1.1 - 2026-10-16

- A sha held in a shell variable before `:<path>` is written so no shell reads it as a modifier and alters the path.

## repo-docs 0.1.1 - 2026-10-16

- The drift hook checks the paths a pointer or a backticked prefix names by their exact spelling, so a pointer written in another case than the file is a missing path on every filesystem, as it already was on Linux, and a prefix in another case is dropped instead of silently losing the recheck advice.
- The hook reads its input under the C locale, so a byte that is not UTF-8 in the command no longer makes BSD `sed` stop and the commit pass unchecked on macOS.

## rules 0.1.2 - 2026-10-16

- A `/rules` step whose data directory or config directory denies a write on macOS or Linux (EACCES, or EPERM from an immutable flag) stops with the one-line refusal that Windows already gets, naming the directory to check, instead of printing a stack trace.
- An import chain that reaches the user's `CLAUDE.md` by another spelling of its name on a case-insensitive filesystem no longer counts the block as rules the import holds.

## rules 0.1.1 - 2026-10-16

- A `/rules` step whose data directory refuses to create the lock stops within a second and names the directory to check, instead of waiting ten seconds and reporting that another step holds the lock.

## repo-docs 0.1.0 - 2026-10-16

- First release.
- Bootstrap points only to `docs/` files within the 200-line spoke cap and names a longer one in plain text in the hub's opening sentences, so the hub it writes passes its own drift hook.

## audit 0.1.0 - 2026-10-16

- First release, with the behavior of 0.1.0-alpha.1.

## loop 0.1.0 - 2026-10-16

- First release, with the behavior of 0.1.0-alpha.1.

## rules 0.1.0 - 2026-10-16

- First release.
- On Windows, a `/rules` step that finds the lock still being removed by another step waits its turn instead of stopping with an unexpected error.

## repo-docs 0.1.0-alpha.1 - 2026-10-15

- First prerelease. `/repo-docs` keeps instruction files in hub and spoke form in three modes: bootstrap writes a hub, adopt inventories existing docs, plans, asks once and commits, and maintain checks the hub and spokes for drift.
- A PreToolUse drift hook in POSIX sh that denies a Claude Code commit when the hub or a spoke names a missing path, holds a malformed index line or is over its cap, and names the spokes to recheck when staged files fall under them.

## audit 0.1.0-alpha.1 - 2026-10-15

- First prerelease. Nine stages from orient to act, a read-only check after every stage, a fresh adversary per pass-one report, a second opinion by a fresh adversary with sentinel acknowledgments, a late adversary, a merger, and a report with a revision line that act and live results bind to.
- Nine POSIX sh scripts with their suites and deterministic fixtures: read-only snapshot and check, handoff validation, ledger build and gate, working-tree head, reverted test runs, live imports, memory scan, work-item validation and open pull request collisions.

## loop 0.1.0-alpha.1 - 2026-10-15

- First prerelease. Plan, build, review and publish a bundle of tickets as one reviewed pull request per repository; a second run on the same tickets continues the same branch and reuses every step whose inputs still hold.

## rules 0.1.0-alpha.1 - 2026-10-15

- First prerelease. One house-rules block in the user's `CLAUDE.md`, planned and applied by a script with a backup, a staleness notice at session start, and the Concise Plain output style.
