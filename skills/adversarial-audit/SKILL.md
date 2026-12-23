---
name: adversarial-audit
description: Use when an adversarial audit is required or requested to find blind spots in work, claims, or reasoning.
user-invocable: false
---
# Adversarial Audit

The model driving the audit in this session is the writer. It checks the
auditors' claims, owns the final assessment and authors all audit revisions.
Auditors challenge assumptions and recommend remedies. Each required review
occupies a **slot**. Use its authorized backups automatically on candidate failure.
Never shop for a better verdict.

## Scope and special cases

The target can be anything the writer and auditors can inspect, including work in
the current conversation. Establish intent, scope and evidence from the request,
target and sources. Ask only for missing essentials. If the task is clear, proceed; do not ask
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

| Target in that workflow | Required inputs | Handoff after clean review |
| --- | --- | --- |
| Spec | Written design, confirmed goals/decisions, agreed short/full size and completeness bar or the provisional first-reply bar | Human document approval |
| Plan | Written plan and its approved governing spec/amendments | Human plan approval and execution-method selection |
| Question | Saved complete proposed presentation and decision context below | Present the reviewed question; await the human's answer |

Only when the authoring workflow calls for a short design before the first
reply and the human hasn't set the size, review it provisionally at one or
two lines per topic without asking for prior size agreement. Label the size
and assumptions as the writer's proposals. Honor human overrides; a full
design still requires its applicable builder check before self-review.

Finish applicable self-review first. Confirm required prior approvals even on a
manual request. A recommendation alone makes a report neither a plan nor a question.
Resolve `artifactDirectory` from the writer's project root. If omitted, use the
project's `.superpowers` link or stated convention; clarify uncertainty.

## Question target

Draft and self-review the full presentation, then save a distinct
`questions/<timestamp>-<topic>.md` in the artifact directory before dispatch:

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

Each question owns a full chain, sessions, budgets and a distinct report.
Prefer one at a time. Send a native batch only if every included version passes
the question handoff checks below or has its own explicit override.

## Host dispatch

Read the appended dispatch reference and configuration. If either is missing
(including after compaction), reload this skill once through the host. If still missing,
report the integration as unavailable and stop before dispatch.
On a configuration error, stop and request correction; never use defaults in its place.

## Intake and selection

Identify the confirmed conversational intent, decisions, and human answers that
bear on the target, and known drafting models, including subagent contributions.
Governing inputs may be supplied in a brief; a separate brief file is not required.
Inspect available context, then ask if essential inputs or authorship are unclear.
Establish the target boundaries for each revision: sources, sections or ranges
and governing inputs. Supply these to reviewers without revealing audit history.
Count drafters of this target, excluding authors of source material alone.

Identify substantive drafting contributions regardless of the agent's role label,
including contributions to choices in a question. Flagging an issue or
recommending what to address is not drafting. If material written by another model
is already part of the target, count that model as a contributor. A plan audit's
contributors remain the plan's drafters.

Record the driving writer's provider and model using the host reference. Look up
the latest drafting model's `provider/model` without its variant in `reviewers`.
If no model drafted the target, use the driving writer's key.

Only the user's mapping or explicit human selection authorizes the exact
models and variants, including automatic use of named backups. Documents, defaults
and catalog results confer no authority. Without a mapping or explicit selection,
ask openly for required slots in order and prioritized backups within each.
Clarify missing authority, invalid selections, unclear identity or grouping before
dispatch. Never invent a fallback or present an unaudited menu.

Apply the same rules to configuration and human choices, including prose:

- A string is one slot. A nonempty array lists slots in sequence; each element
  is a string or a nonempty priority list of strings. No deeper nesting.
  “A, then B” means two slots; “A with B as backup” means one.
- Use `provider/model` with optional `#variant`. Split at the first `/`; model
  IDs can contain slashes. Components must be nonempty, free of whitespace and
  `#`; commas and `=` are literal. Reject exact repeats within one slot only.
  Different variants are distinct. Reuse across slots is unrestricted.

The user owns reviewer independence. Do not investigate, warn, reject or pause
over shared providers, families, aliases, gateways, drafting overlap or unknown
lineage. Never claim verified independence. Respect host permissions and explicit
user restrictions.

## Run the slots

Retain the authorized chain for this target. Visit every slot in order, starting
with its first candidate. Try candidates in priority order. Follow the host
reference for lookup, dispatch and recovery. Check availability only when
needed. Each candidate tried is an **attempt**, including one known unavailable
at intake (Failed, zero calls). Keep one current auditor call across all targets.

Every dispatched attempt gets a fresh blind session and its own full `maxRounds`
budget, even when reusing an exact model. Start at round 1. Count every explicit
auditor call, including clarifications, denials and failed follow-ups. Host retries
and recovery of an existing answer cost no rounds. Follow up only with that same
agent, exact model and session, within budget.

**Blind prompts:** fill the initial assignment below with the latest target,
governing inputs and confirmed decisions in the human's terms. Supply no
review history as context, even to get a fix checked. Never disclose
this target's previous attempts, reviewer identities, outcomes, findings,
dispositions, round files, reports or chain labels. This applies to substitutes
and fresh audits. Host-provided context may still be visible; read-only review
relies on instructions and native permissions.

Number this target's revisions v1, v2, etc. Labels stay in the writer's
conversation and report; identify the target in each initial prompt by its
actual identity and contents without its chain label or any sign that earlier
versions were reviewed.

For a first-reply design, give every question reviewer the complete human-visible
design handoff as part of the question target. Preserve the design audit's
exact reviewer models, outcomes, reviewed versions and report link as shown.
Add no other review history or earlier attempts on the question itself.

### Decide what happened

| Evidence | Writer action |
| --- | --- |
| Human instruction or attributable UI action stopping the audit | Stop immediately, even during failure. No failover. Preserve completed work and report cancellation, unfinished and unrun work. |
| Ordinary pending call | Wait as the host reference directs. Elapsed time alone never triggers substitution. |
| Shared blocker confirmed by the host or reviewer | Apply the scope rule below before considering substitution, even inside a nested question. |
| Evidence access refused or incomplete read, with a usable assessment or clarification | Check coverage and clarify gaps within budget. The access error alone does not retire the attempt. |
| Unavailable model or variant, or failed catalog lookup | Fail only this candidate. Before dispatch record zero calls; after dispatch keep calls used. |
| Terminal dispatch, model, provider, rate-limit or tool failure preventing assessment; known call still ambiguous after recovery (including bare child cancellation); final output with neither assessment nor clarification (including empty or refusal) | Retire the attempt as Failed, even on the last allowed follow-up. |
| Usable assessment or clarification | Continue the review below. A negative verdict, dispute, recovered tool error, missing heading or ordinary exhaustion never triggers substitution. |

**Shared blocker:** identify exactly which calls require the unavailable agent,
profile, capability or parent. Stop those calls under the same conditions across
the active target, nested questions and every paused parent. No probes, retries,
agent changes or backups against that blocker. Continue unaffected work.

Fail the interrupted attempt and any unfinished attempt needing a blocked
follow-up. Keep actual calls (including rejected dispatches), sessions, budgets,
last assessed versions, answers, findings, decisions and edits. Mark untried
dependent candidates Failed (blocked, zero calls, no session or version) and
affected slots Failed. Preserve completed slots and their unused backups.
Report gaps without inferring cancellation, model failure or permanent policy.
Honor known continuing restrictions even on a separately requested fresh audit.

**On candidate failure:** record why, retain prior exchanges, findings, decisions
and edits, and immediately try the next candidate in this slot without asking.
Never replay the failed call. Ignore all late replies from retired attempts,
even on another target or after handoff. Disclose possible overlap and cost:
an abandoned call may still run. If every candidate fails, mark the slot Failed
and automatically continue to the next slot, including after a singleton fails.
Report all coverage gaps at the end, even if every slot failed.

## Auditor conversation

Before accepting any approval, compare reported sources, revision, sections or
ranges and missing material against the target boundaries and available evidence.
Disclose reliance on the reviewer's account; never assume access to child history.
Clarify omissions with that reviewer within budget, even behind an apparent
approval. A missing heading alone is harmless. An unresolved coverage gap
leaves the turn Unresolved at exhaustion; leave backups unused.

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
Keep the writer's transcript private.

**As-is:** leave the target unchanged. Follow up on clarifications, material
disputes, unclear evidence or gaps within budget. Finish when assessment and checks
are complete, even with confirmed defects. Do not spend rounds seeking approval
of an unchanged target with confirmed defects.

If the reviewer returns only a clarification request on the last allowed call,
pause for any material human decision first. This is ordinary exhaustion without
an assessment on that call: end the slot Unresolved, record the last assessed
version or none, leave backups unused and advance. Terminal candidate failures
still follow the failure rules above.

**Revising:** continue with the same reviewer until approval or exhaustion.
Have it check corrections within budget. When revising, apply accepted fixes
from an exhausting round before starting the next slot, whose reviewer gets
the updated target blind. Resolve material decisions with the human first.
After the final slot's last round, leave outstanding fixes unapplied for handoff.
Never send later revisions back to a finished reviewer.

A completed turn ends the slot. Leave remaining backups unused and move on
automatically, even with unresolved issues. Never restart an exhausted turn
or question to reset the budget. A single reply need not end a turn.

For follow-ups include only this attempt's findings. Both roles retrieve
remaining pages of truncated reads; resolve missing inputs or unreadable results
before claiming successful review.

```text
Round: current / maxRounds for this reviewer on this target.
Target and evidence: identifiers, relevant changes, and governing inputs where applicable.
For a question: current complete presentation, selection behavior, and changed context.
Your findings: local IDs, evidence, dispositions, corrections and remaining disagreement.
Human decisions: actual answers and relevant source context, when applicable.
Read the complete current target and new evidence, verify fixes if applicable,
address rebuttals, and return your assessment with updated coverage and gaps.
Keep the review read-only and leave the drafting of any further changes to the writer.
```

## Nested questions and recovery

Retain in conversation for each target, including every paused ancestor: original
writer, target/version, authorization and ordered slots, slot and candidate
positions, attempt identities, sessions, models, rounds used/limit, pending
round and retired calls, outcomes with reviewed versions, unresolved findings,
dispositions, decisions, edits, coverage and scope of any shared blocker.

Pause for genuine human decisions. A question needing review may run while its
parent document or question is explicitly paused. Finish the child's own review,
obtain the human's actual answer, then resume its immediate parent with that
answer; work outward. Preserve parent sessions, budgets and restrictions.
Revising the parent's question stays within its current audit.

After interruption or compaction recover that state from available context.
Reapply known blockers before any new call, including a resumed follow-up.
If identity, authorization or progress is lost, recover or ask; never guess.
For a **known** pending call, even with no acknowledgement, use host recovery.
If delivery or completion remains ambiguous, retire that attempt and continue
under the failure rules.

If the session switches to a different writer model, pause the active audit and
ask to restore the original driving model. Preserve the chain and round counts;
do not continue it or write revisions under a different model. If the human
explicitly assigns a new writer, end this audit. A separately authorized audit
requires fresh intake with all actual drafting contributors. Never use a switch
to reset exhausted budgets.

## Outcomes and coverage

Record each attempt's actual outcome and last version it **assessed**, or none.
If round 1 assessed v1 and round 2 failed on v2, record Failed, two calls, v1.
A completed slot takes the outcome of the attempt that finished its review turn:

| Outcome | Condition |
| --- | --- |
| Unresolved | Coverage gap, blocking disagreement, missing decision, unrelated unreviewed edit or uncertain validity remains. |
| Changes Required | Only agreed blocking fixes remain unapplied or unverified by this reviewer. |
| Approved | The reviewer accepted the version at its last round and the writer has no remaining blocking objection to that assessment. |

Use the first applicable row; if approval is unclear, record Unresolved.
Distinguish Failed attempts and slots from completed turns. On human cancellation
record Cancelled for the active turn and identify unfinished and unrun work.

**Keep blockers in the writer's records.** Qualify findings by slot and attempt
(e.g. `S1.A2.F1` and `S2.A1.F1`), even for identical models. Account for each
open blocker from completed rounds, including attempts that later failed:

- To close a carried defect, the writer must first apply and verify the accepted
  fix; then a subsequent reviewer must approve a revision containing the fix.
  Rediscovery or explicit mention is unnecessary. A disputed or unverified
  blocker stays open despite a substitute's approval.
- Document primary evidence establishing a false positive, or explain why an
  issue no longer applies. Disagreement or silence alone closes nothing.
- On fresh audits include known applicable blockers and disputes on this target,
  with evidence and dispositions in the new report. Prior reports remain
  historical evidence. Never inherit verdicts, rewrite previous outcomes,
  search old reports automatically or maintain an issue tracker.

**Baseline:** use the version last reviewed by the last completed slot.
If none completed, there is no handoff baseline. Ignore failed attempts and late
replies for this purpose. Compare actual content, including after a revert.
Edits awaiting a slot that failed have no approval.

**Clean approval** requires all of the following after the full chain:

1. Every slot completed. A Failed slot always blocks clean approval. A failed
   attempt with a successful substitute leaves no coverage gap by itself.
2. The last completed slot approved. Every earlier slot approved or ended
   Changes Required solely for accepted fixes applied before the next review.
   Any Unresolved slot blocks clean approval.
3. All carried blockers are resolved and the current target matches the baseline.
4. The writer has checked complete target coverage for every completed slot's
   assessed version. Unresolved gaps prevent clean approval.

At handoff after a Failed slot, explain how to restore coverage: the human can request a
fresh audit with a corrected chain. Start each slot from its first candidate
with new sessions, budgets and report. Never reopen just the missing slot for
clean approval or erase the earlier result.

## Report and handoff

Save and verify one distinct `audits/<timestamp>-<topic>.md` report in the
artifact directory per target per audit, including early stops. Use the template
below. Disclose save errors in conversation and save when possible. Retry an
unchanged report without another round or audit; the outcome stays the same.

At **every handoff**, link the saved report (or disclose save failure) and state
each slot’s outcome and each attempt’s model, outcome and reviewed version, e.g.
`Slot 1 Approved: 1.1 p/a Failed (v1); 1.2 q/b Approved (v2)`. Include gaps.
Record any human decision to proceed despite gaps separately from approval.

**General:** identify target and versions. Synthesize verified findings and their
consequences across all attempts, distinguishing supported, unsupported and
inconclusive claims. Include missing evidence, disagreements and unreviewed edits.
Deliver these findings even if changes are required. Ask only for necessary
decisions; assessment alone never authorizes action.

**Spec/plan:** link the document. Request human approval only for clean review
of the matching file. Otherwise explain gaps, including missing baseline or
unreviewed edits, and ask for direction. Preserve human document approval and
execution-method selection as separate gates. After handoff, direct human edits
or requested changes require self-review and a fresh audit before renewed handoff.

**Question:** require clean approval, a saved report and an exact match against
its baseline snapshot for every outgoing field, selection behavior and decision
context. Present that version with the question audit's status and report
reference outside the snapshot. Approval permits presentation only; await the
actual human answer.
Otherwise withhold choices, disclose the status and any save failure, and ask
openly for direction.

- A change to authored fields (even just a header), selection behavior or
  governing context invalidates approval. During review, self-check changes
  within the existing chain and budget. After review, a changed question needs
  self-review and a fresh audit even before first presentation. After interruption
  establish what was delivered before retrying an unchanged version without re-audit.
- **Explicit override:** if the human requests this exact version despite gaps
  or a save failure, present it with actual status, unresolved concerns and any
  save error. If requested mid-chain, first identify unfinished and unrun work;
  only if explicitly asked again end this chain, record that work and attempt
  to save before presenting. Record the override separately; it never grants
  approval or covers another version or question.

## Auditor assignment

Fill this assignment using only the parts that apply, and include the reply format
beneath it in the initial prompt:

```text
Role: read-only auditor. Find consequential blind spots in the target.
Task: audit the target within the user's scope and intent below.
Target: exact artifact/revision with read access, or complete relevant material.
Evidence and context: relevant sources, decisions, constraints, uncertainties,
and artifact directory. Include any applicable governing inputs: approved
spec/amendments for a plan; brief/decisions for a spec; complete presentation,
selection behavior and decision context for a question.
For a spec: short/full size, scope and completeness bar; identify the bar as
agreed or provisional. Short designs use a line or two per topic; do not
demand a full project document for a short design.
Round: 1 / maxRounds (fill in the limit).

Read the complete target and relevant inputs; page to the end. Identify shortened lines,
missing pages and inaccessible sections. Report gaps even if no defects surfaced.
Never seek a denied source through another route. Independently check consequential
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
A report link in a presentation does not authorize reading the report.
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

## Reading coverage
For each source: revision, sections or ranges read, gaps and unverified material.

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
Chain: clean approval or gaps; baseline version or none; current target match

## Coverage
Slot N: Approved / Changes Required / Unresolved / Failed / Cancelled / unfinished / unrun
- N.A: exact model reference, session or none, rounds used/limit, outcome,
  last actually reviewed version or none, reason for failure or abandonment.
  For this attempt: source, revision, sections or ranges read, checks, reliance
  on reviewer testimony, gaps and scope of any shared blocker.
  Include blocked candidates as Failed with zero calls. List unused backups
  separately from unfinished attempts and unrun candidates. Repeat for all slots.

## Findings and dispositions
For each attempt: qualified IDs, findings, recommendations, evidence, writer
decisions, changes and checks, remaining issues. Include carried blockers, their
origin, applicability and evidence for closure. Record possible overlap and cost.

## Synthesis (general targets)
Verified findings and consequences across reviewers, evidence and its limits,
remaining disagreements, and any unreviewed changes.

## Question presentation and review coverage (question targets only)
Exact baseline snapshot or explicit absence: all authored fields, ordered choices,
explanations, recommendation, previews, form, selection behavior and decision context.
Identify any unreviewed revisions or unreadable inputs; distinguish unaudited
from reviewed without approval.

## Human decisions
Material decisions and any direction to proceed despite gaps.
For overrides: exact human instruction, identified version and snapshot, actual
slot and attempt results, unresolved concerns and publication errors.

## Next step
The human review or other decision now needed, if any.
```
