# Refactor

A refactor run reads everything a session in this repository receives, as one thing, and says whether it is off. It is for a context that feels wrong after `/primer` has run. Most runs end in `no action`.

The pass is read-only. Before a yes the run writes no file, no stamp and no ledger line, marks no feedback entry read and changes no map. It never writes auto memory or the review stamp, before a yes or after it, and it deletes no memory note. It makes none of the offers `local.md` lists beside the plan.

Text typed after `refactor` says what feels off, in the user's words. Start the pass from it, and say in the report what the pass found on it.

The run asks no profile question. Where no hub has the marker and `status` names no profile, primer has set up nothing to read. The same holds where the profile is `local` and `status` gives no layer with a canary. Then the reply is the mode line, the profile line where a profile exists, and one sentence that says so and names `/primer`.

In a `shared` repository the context is the hub, the nested files, the rules and the skills. The checks read those where they say layers. The files primer writes are those instruction files there, and the layers, documents and skills of the store in a `local` repository.

## The pass

Run the six checks in this order. Report a check that could not run as not checked, with its reason. Run each pre-approved script call as a command of its own. The host can refuse calls chained in one command.

1. Delivered. Compare the canary of each layer `status` lists with the canary lines this session received at its start. Give each delivery check `status` prints. A layer `status` gives as missing or empty has no file, and that is no finding. A canary that differs can mean the layer changed after the session started, so say that a new session settles it. A `shared` repository has no canary, and delivery there is not checked.
2. True. Run the checks of Maintain step 2, as `local.md` applies them to the layers and the store's skills. Run no other step of Maintain and no fold-back review.
3. Consistent. Find each fact with two homes that disagree. The homes are the layers and the documents they point to. They are also the user's own `CLAUDE.md` and `rules/`, the house rules where a file holds them, and auto memory. Open a note of auto memory only as `SKILL.md` allows. This check takes the contradictions that Maintain step 2 only reports. The finding sits in the home the files show to be wrong. Where no file shows it, the choice is a proposal that quotes both homes, with its own yes.
4. Placed. Read `placement.md` for where each piece belongs. Find a line every session loads that few tasks need, and a procedure in a layer. Find a fact the code already shows, and a dated fact past its day.
5. Measured. Take each size from a run, never from an estimate. `measure` gives each repository's string against the hook's cap of 10,000 characters. `shapes.md` gives the caps of a hub, a nested file, a rule and a skill. The `index:` line of the notes listing of Maintain step 3 gives the lines and bytes of `MEMORY.md`. The host loads its first 200 lines or 25KB.
6. Missed. The ledger script, run with nothing after it, lists each item with its status, its counts and its logs. A folded item is a failure only where its line counts one as `failed`. That line must also name a log dated after its fold's day. A `failed earlier` count is from before its last fold and is none here. Where only a log with no day could be the failure, give it as a note. Count the open, held and rejected items, and make none a finding. The unread listing of the Fold-back review gives the feedback entries no review has read. Count those, name `/primer` and open no log, since they are the review's to fold.

## Findings

A finding gives the file and line, the text quoted, the check that shows it and a confidence.

- High: a layer did not arrive, the files contradict the text, or two homes of one fact disagree. Also high: a cap is passed, the code already shows the fact, or its stated day has passed.
- Medium: the ledger records a failure, as check 6 defines one.
- Low: a judgment. It is a note, and it never enters a plan.

A line few tasks need, and a procedure in a layer, are notes unless a cap or a recorded failure backs them. Length alone, duplicates that agree, wording, order and emphasis are never findings.

A finding rests on a file and its line, never on the session's memory of its instructions. Only the Delivered check reads what the session received. Look at each finding a second time before the report. Drop one where a test or a recorded decision keeps the text as it is.

## The verdict

The report opens with one line, exactly `primer: verdict <no action|fix|refactor|elsewhere> (<one-line reason>)`.

- `no action` is the default. It stands whenever no finding is high or medium.
- `fix` covers the named items and nothing else.
- `refactor` is a reorganization, and it needs one of three causes, each in files primer writes. A cap is passed, and the cuts Proposals lists do not bring the file under it. One fact has three or more homes that disagree. A rule failed again after a fix: its line counts two or more failures, `failed earlier` ones included. One of them passes the test of check 6.
- `elsewhere` means the cause is not the context. It names the place: the loader, a hook to propose, the house rules, or another owner. A finding on auto memory ends here, since primer never writes it.

The line names `refactor` where a cause for it exists. Else it names `fix` where a high or medium finding sits in a file primer writes. Else it names `elsewhere` where every such finding is another owner's. Under any verdict the report lists another owner's findings with their place.

After that line the report gives one line for each check, then the findings by confidence, then the notes. A `fix` verdict carries its plan in the same reply and asks once. A `refactor` verdict gives its cause and the files it would change, and asks whether to plan it.

## Next steps

Every report ends with these, whatever the verdict:

1. The sentence of Maintain step 7 on the host's audit. In a `local` repository, add that the session to type it in starts in the store's folder.
2. `/context all`, which shows the user what a session loaded.
3. What to watch for, and what would make a second run worth its time.

## After a yes

A yes to a `fix` plan allows its writes. A yes to a `refactor` verdict allows the plan alone: print it, ask once, and write only on the yes to the plan. In a `shared` repository the yes to a plan covers the commits it lists.

1. A plan takes the form of Plans, with the first line `primer: refactor plan`. It names each file it writes and each ledger record it makes. A move is a whole file. A sentence that changes file is a rewrite, cut from one file and added to the other in one commit.
2. In a `local` repository a plan has no moves and no commits, as `local.md` says. It writes files and deletes none.
3. A false statement of fact is corrected, as Maintain corrects it. Every other sentence of the user's is cut or moved whole, never written again in new words. A change to what a rule asks is a proposal with its own yes. A procedure that becomes a skill takes the skill shape of `shapes.md`, and the plan shows its full text.
4. A plan gives each size as measured now. It counts an addition to a hub, a nested file, a rule or a skill against its cap, as Proposals says. Only a layer's measure waits for the yes, since `measure --with` reads a file. After the yes and before the first write, run it as `local.md` says, with every layer the plan changes. Where a string would end over the cap and larger than it is now, write nothing and say so.
5. After the writes, run `status` and `measure` again. The report gives each size before and after, and each canary `status` now prints.
6. Record a fix that answers a ledger item as step 6 of the Fold-back review records a fold. Never run the ledger script with `--reviewed`: this run marks no entry read.
