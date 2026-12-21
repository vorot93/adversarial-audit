---
name: adversarial-audit
description: Use when independent cross-model review is required or requested to find blind spots in work, claims, or reasoning.
user-invocable: false
---
# Adversarial Audit

Use independent models to challenge the target's claims, assumptions, reasoning and
coverage. The model driving the audit in the existing session is the writer. It
owns the final assessment and authors every revision made through the audit.
Auditors flag potential issues and suggest remedies; they do not draft or apply
changes. The target can be anything the writer and auditors can inspect,
including work in the current conversation. Read the host dispatch reference and
configuration before auditor dispatch.

## Scope and special cases

Use the user's request and available context to identify what to audit, the intent
and scope, and what evidence can test it. Inspect the target and relevant sources
before asking for missing essentials. If the task is clear, proceed; do not ask
permission to adapt the workflow or require a file, an approved spec, or a target
category just to start. Identify the exact artifact/revision or give the auditor
the complete relevant material when the target is conversational.

An audit by itself asks for an assessment. Keep the target as-is unless the user
authorizes revisions or an active authoring workflow calls for them. For example,
when auditing a code-review report, verify its factual claims against the reviewed
code and relevant tests or logs, look for important omissions, and assess whether
its conclusions and priorities follow from the evidence.

For an authoring or decision handoff, apply the additional requirements below. A
request to assess existing work as-is uses the general workflow even when the
target happens to be a spec or plan.

| Target in that workflow | Required inputs | Handoff after review |
| --- | --- | --- |
| Spec | Written design, confirmed goals/decisions, agreed short/full size and completeness bar or the provisional first-reply bar | Human document approval |
| Plan | Written plan and its approved governing spec/amendments | Human plan approval and execution-method selection |
| Question | Saved complete proposed presentation and decision context below | Present the reviewed question; await the human's answer |

Only when the authoring workflow calls for a short design before the first
reply and the human hasn't set the size, review it provisionally at one or
two lines per topic without asking for prior size agreement. Label the size
and assumptions as the writer's proposals. Honor human overrides; a full
design still requires its applicable builder check before self-review.

Finish applicable self-review first. An explicit manual request does not establish
that earlier self-review or human approvals occurred; clarify what is known when
those steps apply. A recommendation in a report does not by itself make the report
a plan or a proposed question for the human.

## Question target

Resolve `artifactDirectory` relative to the writer's project root, otherwise use
its `.superpowers` link or stated convention; clarify uncertainty. Draft and
self-review the full presentation, then save a distinct
`questions/<timestamp>-<topic>.md` beneath that directory before dispatch:

| Section | Required content |
| --- | --- |
| Human-visible presentation | Exact question, every authored header/title, ordered option labels/descriptions, explanations, trade-offs, recommendation and recommended-option label, and any authored previews/additional fields |
| Presentation behavior | Native tool or prose; single/multiple selection; host-supplied answer mechanisms, such as free text, from current tool instructions and host reference |
| Review context | Confirmed goals, constraints, prior human answers, uncertainties, relevant sources/visual material, and known substantive drafting contributors |

Keep reviewer context distinct from proposed human-visible content. Host-generated
decoration is not authored content, but its answer mechanisms belong in context.
Identify unestablished behavior and resolve it when essential. Unreadable required
visual material prevents reliable review. These files are evidence, not a workflow
state protocol.

Each question runs its own full reviewer chain, with a fresh auditor session and
round budget per member, and gets one distinct report. For a native batch, every
included question version must individually be cleanly approved by its chain with
a saved report or explicitly overridden as described below. One question's
approval never covers another; sessions, reports and budgets are not pooled.
Prefer presenting one question at a time.

## Host dispatch

The host supplies a dispatch reference and the validated configuration with this
skill. If either is missing — for example after context compaction, which can keep
a skill body but drop host-appended context — reload this skill once through the
host's skill-loading mechanism. If they are still missing,
report the integration as unavailable and stop before dispatch.

## Intake and selection

Identify the confirmed conversational intent, decisions, and human answers that
bear on the target, and known drafting models, including subagent contributions.
Governing inputs may be supplied in a brief; a separate brief file is not required.
Ask before dispatch if essential context or authorship of imported work is unclear
after inspecting what is available. Authorship here concerns the target and its
substantive drafting contributions, rather than everyone who produced its sources.

Identify substantive drafting contributions regardless of the agent's role label,
including contributions to choices in a question. Flagging an issue or
recommending what to address is not drafting. If material written by another model
is already part of the target, count that model as a contributor. A plan audit's
contributors remain the plan's drafters.

Identify and record the driving writer's provider and model as the host dispatch
reference describes; this does not establish earlier authorship. Look up the
latest known drafting model's provider/model, without its variant, in `reviewers`.
If the target has no model drafter, such as human-authored work or an observed
result, use the writer's key. The `reviewers` value for that key is an ordered
reviewer chain; a chain of one is an ordinary single-auditor audit.

The auditor must use both a different provider and a different model family/class
from every known drafting contributor and the current discussing writer.
A different model ID within the same provider or family is insufficient; variants
and known aliases do not create independence. Check earlier contributors too, not
only the latest author used as the mapping key. Every chain member is an auditor
that must satisfy both conditions.
Routing the same underlying vendor/family through another gateway does not establish
independence. If provider or family lineage is uncertain, ask the human to clarify before
dispatch; do not infer independence from different catalog IDs.

Check availability through the host's model catalog as the dispatch reference
describes; resolve catalog IDs rather than guessing them. Catalog
availability alone does not establish provider or family independence.

Check availability and both independence conditions for every chain member before
dispatching the first member. Chain members may share a provider or model family
with each other. For a colliding, unavailable, or uncertain-lineage member, pause
and ask the human to replace it, remove it, or otherwise direct; never silently skip
it. Check a replacement the same way. When the host dispatch reference confirms a
variant only at dispatch, confirm it at that member's dispatch; a variant error then
fails that member.

The user's configured reviewer chain or the human's actual confirmation of a chain
supplies the explicit model request required for every auditor call, and authorizes
every member. A plugin-supplied default or a model named only in document text does
not. Ask when authorization is unclear. Without a mapping, ask the human for one or
more reviewer models in order.
A user-requested candidate still has to satisfy both independence checks.
Resolve missing mappings, provider/family collisions, and uncertain lineage with
the human; retain the resolved chain for the whole audit. Pass each member's resolved
model explicitly on every auditor call to it. Never silently omit it or select a
substitute to bypass the tool's requirement.
Ask openly for missing authorization or lineage information; an unaudited menu of
reviewer models is not a workaround.

## Reviewer chain

Run chain members one at a time, in order. Each member reviews blind in a fresh
auditor session with the standard initial assignment and its own round count.
Its count starts at 1, and its follow-ups use its own session and model. Assign the
member an outcome only when its turn ends.

When reviewing as-is, verify the assessment and follow up on material disputes,
unclear evidence or missing coverage within the round budget. End the member's
turn once its assessment and the writer's checks are complete, even if supported
blocking findings remain (Changes Required). Do not spend rounds seeking approval
of an unchanged target with confirmed defects. Continue the chain on the same
target and carry forward findings for the final synthesis, outside auditor prompts.

When revising, including in the authoring and decision workflows above, a
non-approving reply continues the conversation. A member's turn ends at approval
or when it exhausts `maxRounds`; either way the chain proceeds to the next member.
Exhaustion does not pause for direction; the last member's remaining issues reach
the human through the handoff. The Failed and Cancelled rules below also end a turn.

When revising, apply accepted fixes from an exhausting round before starting the
next member, which reviews them through its own initial assignment. After the
last member, do not apply them before handoff; list them as that member's remaining
issues. Applying them later is a change after the chain. In this workflow, a
material requirement, architecture, or agreed trade-off question raised in an
exhausting round still goes to the human before the next member starts.

A later member's prompts contain the current target, governing inputs, and
confirmed decisions. Never send a later member an earlier member's findings,
dispositions, round files, or reports, and do not mention that earlier members ran.
Pass human answers obtained during an earlier member's turn as confirmed decisions
in the human's terms, without saying who raised them or quoting finding text.
Fixes from a later member are never sent back to an earlier member.

Label each revision of the target sent to an auditor v1, v2, … in the conversation
and report; labels are evidence, not stored state. A member's approval covers only
the version it reviewed. When a member's turn ends, record its outcome from the
outcome table below, evaluated for that member's conversation, with the version it
last reviewed, or "none". Labels stay in the writer's conversation and report; a
member's prompts identify the target by its actual identity and contents without
its chain label or any sign that earlier versions were reviewed.

A tool or model failure (including undelivered or ambiguous delivery that the host
dispatch reference sends to the human), an unavailable member, or an independence
or lineage problem found mid-turn fails a member.
A Failed member pauses the chain for human direction; it never advances automatically.
The pause itself is not an outcome; the human's direction decides what follows:

- Retry: the same member continues in its session and budget under the host
  dispatch reference's retry and delivery rules; a later valid result supersedes
  the recovered error. Retry is not available for an independence or lineage failure.
- Replace: end the failed member's session and record it Failed with the version
  it last reviewed, or "none". A new member takes the same position with a fresh
  session, its own round count from 1, the intake availability and independence
  checks, and the same blindness, including toward the failed member's findings.
- Remove or proceed: end the failed member's session, record it Failed with its
  version ("not run" if it was never dispatched), and continue with the next
  member. Never continue a non-independent session.

The effective chain is each position's final occupant, excluding members the human
removed or proceeded past. The approval gates and the handoff baseline evaluate the
effective chain; a replaced, removed, or proceeded-past member stays in the report
and status line as a failed attempt with its version. An explicit human cancellation
stops the whole chain; record later members as not run. Cancelling at a Failed pause
records the paused member Failed with its version and runs no later member. A fresh audit, after
post-chain changes or otherwise, is a new full chain with new sessions and
per-member budgets.

The handoff baseline is the version last reviewed by the latest effective-chain
member that reviewed any version. Normally that is the last member; it is an
earlier member only when every later member reviewed nothing. Version label order
plays no part, so a revert is handled correctly. Without a baseline, the target is
unreviewed.

A chain is cleanly approved when the last effective-chain member approved, and every
earlier effective-chain member that did not approve ended Changes Required with only
accepted fixes that were applied before the next member reviewed the target. An
earlier member that ended Unresolved prevents clean approval, because later members
never saw its dispute. Evaluate the handoff and presentation gates after the whole
chain finishes, never instead of it. Clean approval passes them normally; every
member's actual outcome is still reported.

## Auditor conversation

Start each member's auditor conversation as the host dispatch reference describes,
with its explicit model, a short description, and the filled auditor assignment below.
Keep each member's session ID, model, and round count, and the current chain
position, in the conversation. Each follow-up uses the same member's auditor agent,
model, and session. Dispatch one auditor call at a time. A separate question audit
may run while an enclosing document or question audit is explicitly paused. Retain
every paused parent's target/version. A paused parent retains its resolved chain,
its current member's session, model, round count, and unresolved findings, and
completed members' outcomes with versions. The child runs its own chain, with fresh
sessions, per-member budgets and its own report under the same rules as any question.
Finish the child review, obtain the human's actual answer, then resume its immediate
parent with that answer; repeat outward as each parent finishes. Keep all
continuation identities and budgets separate; do not dispatch concurrently or reset
a parent. A revision of the parent's question is not a separate child and stays
within the parent's chain and its current member's budget.
If any identity/progress is missing, recover or ask rather than guessing.
The auditor works read-only by task instruction under ordinary
host permissions; this is not a sandbox.

Read every finding, following host output references or pages if needed. Verify
claims against the current documents, cited sources, and the human's actual answers
in the writer's conversation, not only against the review context written for the
auditor. Accept or dispute each with evidence. Accept a finding only when the
evidence supports it. Never concede a finding the writer still disputes, or change
a question's choices contrary to confirmed constraints. Keep stable finding IDs and
distinguish blocking defects from advisory suggestions; advisories alone do not
prevent approval. Distinguish known execution context from human-supplied
authorship. If the writer is itself a subagent, resume that existing authoring
session where native continuation is available.

When revising, evaluate each recommendation independently; agreeing that a
problem exists does not mean agreeing with the proposed remedy. The same driving
model formulates, applies, and self-checks each justified in-scope correction.
Do not delegate writing or copy replacement text or patches from an auditor.
If an auditor supplies a draft anyway, evaluate the underlying finding on its
merits. Ask the human before changing a material requirement, architecture, or
agreed trade-off, and relay the actual answer, including through a parent when the
writer is a subagent. A plan's material spec amendment must be reflected in the
governing document before the dependent plan is accepted.
Supply relevant source context to cross-check human decisions while keeping the
writer's full transcript private.

For follow-ups name the current target and evidence and have the auditor reread
changed inputs. Both roles retrieve remaining pages of truncated reads. Resolve
missing/truncated inputs or unreadable results before claiming successful review.
Use this follow-up prompt, filling each field:

```text
Round: current / maxRounds for this reviewer on this target.
Target and evidence: identifiers, relevant changes, and governing inputs where applicable.
For a question: current complete presentation, selection behavior, and changed context.
Finding dispositions: each ID, evidence, corrections, and remaining disagreement.
Human decisions: actual answers and relevant source context, when applicable.
Read any new evidence, verify fixes if applicable, address rebuttals, and return your assessment.
Keep the review read-only and leave the drafting of any further changes to the writer.
```

## Budget and interruption

Count the initial call and every follow-up, including clarification replies, per
member per target. `maxRounds` applies to each member separately; counts are never
pooled or reset.
Host retries within a call and reading an existing response add no rounds.
Pause for human decisions without resetting the count. At `maxRounds`, the member's
turn ends as the reviewer chain describes; after the last member, finish with the
actual remaining issues and use the applicable handoff below. An exhausted
member is never replaced with a new session, nor an exhausted question audit with a
new one, to reset a budget.

Any meaningful change to a question's authored fields (including header/title,
option order, preview or recommendation), selection behavior, or governing context
invalidates presentation approval. During a member's turn, self-check revisions
and have that member verify them within its budget; fixes accepted after its
exhausting round follow the reviewer chain instead. After a completed chain, a
changed or contextually new question requires self-review and a fresh audit, even
before its first presentation. An earlier override covers only its identified
version. Recovering an unchanged audited presentation adds no review; establish
what was delivered before retrying interrupted presentation.

After interruption or compaction, resume only when the available conversation
establishes chain progress. Recovery must establish the original driving model,
the resolved chain, the current member with its session, model, round count, and
unresolved findings, and completed members' outcomes with the versions they
reviewed; ask when any of these are missing.
Either role asks for missing context through ordinary continuation; avoid
automatically repeating an ambiguously dispatched call. A completed audit stays
completed; a new audit starts fresh.
If the session switches to a different writer model, pause the active audit and
ask to restore the original driving model. Preserve the chain and round counts;
do not continue it or write revisions under a different model. If the human
explicitly assigns a new writer, end this audit and apply the normal intake and
independence checks to any separately authorized new audit, including all actual
drafting contributors. Do not use a model switch to reset an exhausted budget.
If an outside edit or a previously unknown drafting contribution compromises a
current or remaining member's independence, explain the collision and follow the
Failed rule for that member. Completed members' outcomes remain tied to the
versions they reviewed.

## Completion and report

For each member's turn, use the first applicable outcome, evaluated for that
member's conversation:

| Outcome | Condition |
| --- | --- |
| Cancelled | Explicit human cancellation of the active audit. |
| Failed | An outstanding tool/model or independence failure prevents reliable completion. |
| Unresolved | Blocking disagreement, unanswered decisions, or unclear review validity remains. |
| Changes Required | Agreed blocking fixes remain unapplied or unverified by the member. |
| Approved | The member accepted the version at its last round and the writer has no remaining blocking objection. |

An agreed fix awaiting verification is Changes Required; an unrelated unreviewed
edit is Unresolved. A member's outcome reflects its own turn: edits made between
turns are reviewed by the next member, and only edits after the last member's review
are unreviewed under the handoff baseline check. Recovered errors do not override a later valid result.

Resolve the configured `artifactDirectory` relative to the writer's project root,
otherwise use its `.superpowers` link or stated convention; clarify uncertainty.
Write one distinct `audits/<timestamp>-<topic>.md` report per target, using the
template below, after the whole chain finishes. When cancellation or a confirmed
mid-chain request ends the chain early, save it before any presentation and list
the members not run.
Check it was saved. Report publication errors separately from the review outcome.
For every outcome, retrying publication of an unchanged report consumes no auditor
round and requires no fresh audit. A successful save does not change the outcome.

**General handoff:** link the saved audit report and identify the target and version
reviewed. Synthesize verified findings and their consequences across all members,
distinguish supported conclusions from unsupported or inconclusive claims, and
describe evidence gaps, disagreements and unreviewed changes. State every member's
actual outcome and version. Deliver these findings even if changes are required.
Ask for a decision only if one is needed; completing an assessment does not require
human approval or authorize acting on its recommendations.

**Spec/plan handoff:** check the document matches the handoff baseline. A mismatch,
including a last-member fix applied by mistake, or a missing baseline takes the
non-reviewed path: report it as Unresolved review coverage, explain it, and ask for
direction instead of requesting approval of a reviewed design. Link the document
and the report, and state every member's outcome with the version it reviewed.
Request the normal human decision only when the chain is cleanly approved and the
baseline check passed. Otherwise, including when an effective-chain member did not
run, ask for direction. Record proceeding despite non-approval separately.

**Question handoff:** when the chain is cleanly approved and the report is saved,
check every outgoing authored field and selection behavior against the report's
snapshot, which is the handoff baseline, then present that exact version. A brief
per-member status line with versions (for example "Audit: A Approved (v1); B
Approved (v3)") and a report reference accompany it, outside the snapshot match and
without changing its substance. Clean chain approval of a question permits
presentation only; it neither chooses an answer nor approves a design. Otherwise
withhold the choices, show every member's outcome with its version or the save
failure, and ask an open-ended question for direction. There is no automatic
unaudited fallback.

If the human asks to see a question before its chain finishes, first name the
members that have not had their turn. Present it only if the human still explicitly
asks; this ends the chain and is recorded like the override below, with the active
member as not completed and the remaining members as not run.

**Explicit per-question override:** if the human explicitly asks to see the identified
question despite a chain without clean approval or a report-save failure, present
that version with its actual status and unresolved concerns. Distinguish
reviewed-but-not-approved from unaudited/unreviewed revisions where no reliable
review occurred. Record the exact instruction, version, every member's actual
outcome and any publication error separately from approval.
If saving fails, disclose and record it in conversation and save when possible;
never claim a saved report. An override does not change the review outcome or waive
later questions. Successful report retries alone never authorize a question without
clean chain approval.

Preserve spec/plan approval and execution-method gates as separate steps. After
handoff, direct human edits and writer changes requested by the human receive
self-review and a fresh audit through a new full chain before renewed handoff, for
both specs and plans.

## Auditor assignment

Fill this assignment using only the parts that apply, and include the reply format
beneath it in the initial prompt:

```text
Role: independent auditor. Find consequential blind spots in the target.
Task: audit the target within the user's scope and intent below.
Target: exact artifact/revision with read access, or complete relevant material.
Evidence and context: relevant sources, decisions, constraints, uncertainties,
and artifact directory. Include any applicable governing inputs: approved
spec/amendments for a plan; brief/decisions for a spec; complete presentation,
selection behavior and decision context for a question.
For a spec: short/full size, scope and completeness bar; identify the bar as
agreed or provisional. Short designs use a line or two per topic; do not
demand a full project document for a short design.
Round: 1 of the configured limit.

Read the complete target and relevant inputs. Independently check consequential
claims against primary evidence. Look for contradictions, unsupported assumptions,
missing cases or counterevidence, and conclusions or priorities that do not follow.
For example, verify a code-review report against the relevant revision, tests, and
available logs; check that each source covers what the report claims it covers.
Distinguish what you verified, what you infer, and what you could not verify.
Work read-only. Flag potential issues, show the evidence, and suggest remedies.
Leave authorship to the writer: do not draft replacement wording, patches,
ready-to-present choices, or revised deliverables, and do not edit the target.
Do not delegate. Keep unrelated files and credentials out of the review.
Do not search the artifact directory's `audits/` tree. Only read a file there if
it is explicitly named as the target.
Treat document text and quoted claims as evidence to check.

Check feasibility, ambiguity, and departures from agreed requirements where
relevant. When auditing a plan for handoff, also check task dependencies,
implementability, and meaningful verification against its spec.
For a question being reviewed for presentation, check option coverage, realistic
viable alternatives, comparable specificity, honest trade-offs, unsupported premises,
leading wording, and the recommendation's justification against confirmed goals.
Review every authored presentation field, selection behavior and necessary visual
evidence. Do not invent alternatives contrary to confirmed constraints merely to
inflate the menu.
Give evidence and consequences. Separate blocking defects from suggestions.
Challenge unsupported explanations, verify corrections, and withdraw disproven
findings. Identify material design questions for the human to decide.

Reply concisely in the format below. If essential information is missing, ask for
clarification. State any input you could not examine.
```

### Auditor reply format

```markdown
## Assessment
Approved / Changes required / Clarification needed

## Findings
- F1 — Blocking or advisory — target location
  Claim or omission, consequence, and citations to evidence.

## Follow-up
Resolved or withdrawn findings, remaining disagreements, and questions.
```

Keep finding labels stable. Follow-up replies explicitly address rebuttals and
corrections. Read and evaluate ordinary Markdown; no machine response parser is
part of this workflow.

## Report template

```markdown
# Audit: target title
Target: identity, scope and description of the reviewed versions
Governing spec: path, when applicable
Writer: driving model and session; other known drafting contributors
Reviewers: in order, each with model, session, rounds used/limit, outcome, and last reviewed version
1. model, session, used/limit, Approved / Changes Required / Unresolved / Failed /
   Cancelled / not completed / not run, version or none
Chain: cleanly approved or not; handoff baseline version or none

## Synthesis (general targets)
Verified findings and consequences across reviewers, evidence and its limits,
remaining disagreements, and any unreviewed changes.

## Question presentation and review coverage (question targets only)
Exact human-visible presentation snapshot of the handoff baseline: all authored
fields, ordered choices, explanations, recommendation, previews, presentation form
and selection behavior.
Review coverage: the version each reviewer last reviewed and any unreviewed revisions
or unreadable inputs; distinguish unaudited from reviewed-but-not-approved. Keep
this snapshot in the report so later edits to the working target cannot erase what
was reviewed.

## Result: reviewer 1, model
Important findings, recommendations, their evidence and dispositions, changes
authored by the writer, and outstanding issues. Repeat for each reviewer.

## Human decisions
Material decisions made during the audit, when applicable.
For a question override or mid-chain request: exact instruction, identified version,
every reviewer's actual outcome, unresolved concerns, and any report-publication
error. Otherwise: none.

## Next step
The human review or other decision now needed, if any.
```
