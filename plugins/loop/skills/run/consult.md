# The consult

A consult is a second view on one decision, from a model other than the session's. Its verdict is model output (SKILL.md, Approval scope, rule 4). You decide. It never stands in for `NO BLOCKING OBJECTIONS`, for a check or for the user's answer.

## When

Each consult starts from the step that names this file.

1. On the final plan of a floored run, at the end of 3.7.1, or at 3.6 where a described change raised the floor (`steps/4-build.md`). The question is whether to build the plan as it stands or revise it first. A revision you make after it gets one Step 3 round inside the cap, as a revision of 3.7.1 does.
2. At Step 4.4, 5.1, 6.5 or 7.3, on a fault that earlier attempts left. The question is the fix you intend against the other fixes you see.
3. At Step 3.4, on a reply that upholds a blocking objection you rejected. The question is whether the objection holds.

## Cap and skips

A run takes at most two consults. Where the run would otherwise end `stopped` or `blocked` on the objection of case 3, it may take one more, once. The report then gives that verdict beside both positions, as a view.

Read the record's earlier consult lines first. A question they already hold, on the same plan or the same fault, is not asked again, in a later run either.

Skip the consult, and log the reason in `run.md`, in each of these cases:

- The request or a loaded instruction file says to run no consult.
- The session's own model is `fable`.
- The cap is used.
- The call fails, is refused or runs past its budget.
- The host finished the call on another model. Set that reply aside.

A skip is never retried and never moved to another model. It is no denial under SKILL.md, Approval scope, rule 3, and changes no step. A call refused inside a consult is logged and ends no run `blocked` either.

## The call

Log your own choice in `run.md` first. `<k>` is one more than the highest consult number in the record, so no run overwrites an earlier file. Save the material as files in the record, each redacted as `record.md`, Redaction, says. A diff is `consult-<k>.patch`. Failing output is `consult-<k>.txt`.

The brief holds the question and the options, in an order that shows no preference. It names by absolute path that material, `plan.md`, `inputs.md` and the instruction sources (SKILL.md, Roles and models). It never names `run.md` and never holds your view.

Launch one Agent with `subagent_type` `loop:consult`, `model` `fable` and `effort` `high`, never a fork. It has the review budget.

## After the verdict

Log `- consult <k>: <question>; verdict <verdict>; changed` in `run.md`. Write `confirmed` in place of `changed` where your choice stood. A question that is the user's still goes to the user, with the verdict beside it. A verdict can add a question and never removes one.

Return to the step that sent you here.
