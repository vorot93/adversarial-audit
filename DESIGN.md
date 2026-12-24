# Design

## Keep the writer in control

Adversarial Audit supplies the shared skill, `/audit`, and host dispatch.
Superpowers Adversarial Audit supplies the optional Superpowers adaptations.
The original driving model retains authoring context and owns the final assessment
and all audit-driven revisions. Reviewers surface potential defects and recommend
remedies. The writer checks those against primary evidence, including the human's
actual answers, because the context it supplied can carry its own mistakes.
Accepting a defect does not require accepting the reviewer's recommendation. The
writer formulates justified changes itself; the outcome table records blocking
disagreements that remain.

OpenCode owns subagent execution, permissions, session continuation,
interruption and completion notices. The writer owns transitions between rounds,
attempts and slots. It can act only when the host wakes it with sufficient
context or that context can be recovered.

This boundary deliberately excludes a custom audit runner, reconstructed history,
response-delivery protocol, audit-state store, or extra filesystem/permission
layer. Those mechanisms would duplicate the host and move review decisions away
from the writer.

## Reviewer identity and access

The base installs an execution guard before adding a visible, subagent-only
`adversarial-auditor`. It leaves existing IDs and default selection alone.
Configuration runs after plugin transforms and session grants can reach
children. Consequently a deny-first permission list alone cannot constrain
the effective tools. On launch, continuation and each reviewer tool use, the
guard looks up the current system, description and mode. Visibility and model
preferences are operator choices. A missing or primary-only launch retains
its native diagnostic. The caller check takes precedence so a reviewer cannot
delegate even to itself.

Only direct, matching, unnamespaced read/search tools and narrowly parsed
foreground evidence commands proceed to native checks. Evidence Git commands
disable replacement objects so pinned-revision reads return original content.
Explicit checksum workdirs expose the directory to native policy because the
scanner need not recognize the operand. The plugin neither executes commands
nor resolves links.
It relies on actual paths, trusted binaries and plugins, including any later
hook that can rewrite a call. Full reading and staying within the assignment
remain reviewer responsibilities.

The user owns reviewer independence. The writer looks up the latest drafting
model's mapping, using its own when there is no model drafter. Authorship
records establish provenance; they do not disqualify candidates. Only that user
mapping or a human's explicit selection authorizes exact model references.
The writer checks availability on demand and never infers authorization or
lineage from a catalog match. Blindness concerns the review history the writer
withholds. The host, project or other plugins can still supply context.

## One workflow source

[`skills/adversarial-audit/SKILL.md`](skills/adversarial-audit/SKILL.md) owns the
workflow, outcome rules, and auditor/report templates. Both `/audit` and the
adapted authoring skills load it. Keeping the conversation rules in one place
prevents manual and automatic audits from diverging.

The general workflow takes any inspectable target, including work in the
conversation. Selection, independent investigation, evidence-based disagreement
and round budgets do not depend on the target's format. An as-is audit can finish
with verified defects: follow-ups clarify evidence and resolve disagreements, and
the writer synthesizes findings across the chain without requiring target edits
or approval. Spec, plan and question handoffs add their own inputs and gates to
that workflow. Clean chain approval permits presenting a decision, not answering
it or approving its design. Question audit reports retain the exact presentation
snapshot and review coverage, because a mutable working target alone cannot
establish which version was reviewed.

Every question owns its own chain and per-attempt budgets, even in a native
batch. The writer explicitly pauses an enclosing audit when a decision requires
another question audit. It retains each target and revision, authority, slot
and candidate positions, attempt sessions and budgets, pending and retired
calls, findings, decisions, edits and outcomes. Actual human answers resume
the immediate parent before proceeding outward. Revising a parent question
continues that audit. Only one call can be current across all targets. An agent
denial also applies to paused targets, including their follow-ups. Logical
nesting in the writer leaves native session depth unchanged.

Question publication requires clean chain approval, a saved report and an outgoing
presentation matching the handoff baseline. Explicit human per-question overrides are separate records with actual
review coverage and any publication failure; they do not manufacture auditor
approval or authorize later questions. An unchanged report-save retry adds no round
and changes no outcome. The add-on owns automatic trigger scope: active brainstorming,
including reentry. Manual requests can identify questions outside it, while
planning's execution menu stays outside the automatic trigger. Ordinary yes/no
recon, spike and visual-companion offers are permission requests, not substantive
alternative comparisons. Actual comparisons still require review; mandatory
approaches presentations always do.

The [OpenCode dispatch reference](skills/adversarial-audit/references/opencode.md)
owns writer identification, model catalog lookup, and the mechanics of calling
the `adversarial-auditor` agent. If the reference or configuration is missing, the shared
workflow tells the writer to reload the skill once and stop before dispatch if
either is still missing.

OpenCode's renderer preserves the supplied body byte-for-byte and appends the
dispatch reference and validated configuration. The add-on appends registry
status only when installed. Configuration JSON is readable data, not a
prompt-security boundary. Invalid settings remain visible as a correction
request so the writer can explain the problem instead of losing the skill or
using defaults. The writer resolves artifact paths using the project context.

OpenCode's `/audit` command appends its loading instruction to the native prompt
rather than prepending or rebuilding it: attachment mention offsets must remain
valid. Native prompt admission errors propagate without retries because admission
may be ambiguous.

## Required slots and failure boundaries

The outer sequence specifies required coverage. Candidates inside a slot are
ordered substitutes. A completed review turn closes the slot with its actual
outcome, even after a negative assessment or ordinary round exhaustion. This
prevents using backups to seek a favorable verdict. A candidate failure instead
advances to the next authorized choice, even on a failed final follow-up.
Exhausting the candidates marks the slot Failed; later slots can still find
defects. Only an explicit human stop establishes cancellation.

Each dispatched attempt gets a fresh session, current target and full budget.
Follow-ups reuse its session and exact model. Index attempts by slot and
candidate position, since a shared backup can appear again as a primary and
both sessions can produce `F1`. Each explicit call spends a round. Catalog
failures before dispatch, host retries and recovery of replies spend none.
Shared failures take precedence over substitution: an unavailable reviewer
or dispatch capability rules out dependent calls across active and paused
targets. Depth and parent failures apply to that parent. A lost child can be
local to one attempt. Evidence refusals alone leave gaps without retiring
the reviewer. Blocked candidates
have failed coverage with zero calls; unused backups belong to completed slots.

Acknowledgements and `running` notices keep a call pending regardless of text.
Notices identify the session but carry no audit round. Only the complete reply
attributable to the pending round can settle it. After interruption the writer
uses available notices and accessible output pages. If the position or authority
is unknown, it must recover or ask. If a known call remains ambiguous, it retires
that attempt without replay. A bare child cancellation gets the same recovery.
Retired work may overlap and incur charges; late replies have no effect even
after a target switch. There is no elapsed-time trigger.

## Findings and handoff

The writer retains evidence and dispositions from every attempt. A blocker
survives failure of a later round. To close an accepted defect the writer
verifies its fix and a subsequent reviewer approves a revision containing it.
The reviewer need not rediscover it. A disputed or unverified issue stays open;
false positives need primary evidence and obsolete findings need an explanation.
Fresh audits account for known applicable issues without automatically searching
old reports, sending prior findings to reviewers or inheriting earlier verdicts.

The baseline is the version last reviewed by the last **completed** slot, or
none. For example, edits after an exhausted slot may be waiting for a later
slot that fails. The pre-edit version remains the baseline even if a failed
attempt assessed an edit before losing a follow-up.

The writer checks reported source, revision and ranges against the target
boundaries and available evidence. It may have only reviewer testimony and
must say so. Clarifications use the same budget. Clean approval requires
complete target coverage for each finished slot, matching content, every slot completed, all carried
blockers resolved and the last slot Approved. Earlier slots must have approved
or ended Changes Required solely for accepted fixes applied before the next
review. An Unresolved or Failed slot blocks clean approval. A successful
substitute can cover a failed attempt. Human direction to proceed with gaps
is recorded separately. Restoring missing coverage takes a new full audit
with fresh sessions, budgets and report; reopening a single slot would mix
different audits' evidence and approvals.

## Configuration

OpenCode supplies structured options. [`src/options.ts`](src/options.ts) validates
them with Zod and normalizes each writer's value to `string[][]`. Wrapping
strings at both levels keeps a flat array sequential; wrapping the whole array
would turn required slots into backups. Only exact repeats within one slot are
invalid. Commas and `=` are literal characters in model references: the object
keys and array boundaries already separate writers, slots and candidates.
Whitespace follows ECMAScript's `\s`/`trim` set. It invalidates model references
and is removed only at the boundaries of artifact paths.

## Adapt only known skill bodies

Superpowers adaptations are in-memory registry transforms. They insert question
review before brainstorming choice/approach presentations and document audit
loading after self-review and before human handoff, including scripted handoffs
and renewed review after human edits. Scripts and prose both expose slot and
attempt outcomes and reserve approval requests for clean matching baselines.
OpenCode loads explicitly configured plugins;
npm dependencies would install modules without activating their plugin entrypoints.
The add-on runs after both prerequisites. Each replay checks for the base's
`adversarial-audit:opencode` registry marker before attempting adaptations. The
marker distinguishes the configured base skill from an unrelated same-ID skill
and lets replay restore upstream skills when the base registration is disposed.
The source skills must also be visible at that point; a later plugin can replace them.
The add-on imports neither prerequisite and uses the registry as its only runtime
interface. The base exclusively owns reviewer options and `/audit`.

The supported baseline is Superpowers 7.1.0. The plugin supplies brainstorming's
writer self-review; writing-plans retains upstream self-review. Brainstorming's
builder check remains a separate stage for full designs. Short designs omit it,
then receive self-review, audit and human approval at their agreed completeness bar.
Growth to full scope requires the builder check and fresh review/approval of the
expanded design; prior short-design approval cannot carry over. Both sizes then
hand off to writing-plans, including non-software work. The upstream plan
format assumes software deliverables (tech stack, code files, typed
interfaces, failing tests as code); the adapted writing-plans stops for the
human's explicit plan-format decision before drafting non-software work, so a
writer never invents software artifacts to fit the template. The builder check's one
question round does not limit material decisions from an audit. Quick tasks and
new standalone one-file tools with obvious defaults can proceed directly. Showing
the entire change replaces a written design and plan, but still requires approval
of those edits. Explicit opt-outs and authorized spikes keep their document
exemptions, while comparisons during active brainstorming still trigger question review. After
handoff, direct human edits or requested changes require renewed self-review and a
fresh audit.

First-Reply Review groups existing stages for two shortcuts: a single viable
approach with nothing open, and an unsolicited default proposal alongside a
question. The latter is a design offer, not an opt-out. Before the human has
specified a size, the authoring instructions and shared audit intake allow
a provisional short review bar. The auditor assignment distinguishes that
writer proposal from human agreement. The writer labels
assumptions, saves the short design, self-reviews and audits it, then submits
the complete presentation (including the approval request) for question review
even if the question or recommendation alone would be exempt. The human must
approve the reviewed file before planning. An answer changing the design
invalidates both reviews. These two shortcuts replace the ordinary separate
approaches message and prior size decision. Elsewhere the reviewed approaches
message precedes writing even for one viable approach. The design distinguishes
human choices, delegated decisions and proposals.

Whole-body input and output hashes are deliberate compatibility boundaries.
Matching isolated headings or fragments could silently drop upstream requirements.
Only CRLF normalization is allowed when matching; unknown definitions retain
their original bytes beneath an unavailable notice. Missing skills are not created.
Independently authored golden bodies catch textual drift in both edit selection
and the resulting workflow. That independence is procedural rather than
enforced: the goldens, hashes and edits travel together, so requirement
coverage also needs tests derived from README and DESIGN, and golden diffs must
be reviewed as instructions. Full upstream bodies stay in attributed test
fixtures; runtime code carries only hashes and edit excerpts.

Each registry replay computes status from its current sources. An optional
adaptation failure is isolated to that skill, while shared-asset and core
registration failures remain visible to OpenCode. This keeps manual auditing
available when only automatic adaptation fails, without claiming it works after
a core failure. Registry content status never implies per-agent permission to load
or execute a skill.

## Native source distribution

OpenCode's Bun runtime loads TypeScript directly, so both packages ship the same
source exercised by unit tests. Each package has an `index.js` for package exports
and native directory loading.
Host imports are type-only, avoiding a second runtime schema/client stack.

Installation has no compiler or lifecycle-hook dependency. Besides simplifying
distribution, this avoids the compiled host's npm Git-preparation failure. Keep
host-version diagnostics and recovery instructions in [AGENTS.md](https://github.com/vorot93/adversarial-audit/blob/main/AGENTS.md).

## What verification establishes

Unit and package tests establish rendering, registration, asset resolution, and
complete transformed-body contracts. The native checker verifies those contracts
against the real registry, including exact skill paths and reloads. Neither
snapshots nor scenario answers prove that models follow the instructions; that
requires live native conversations and actual human decisions. The current
acceptance limit is recorded in [README.md](README.md#integration-and-limits).
