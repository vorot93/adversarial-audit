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
interruption, and completion notices. The writer retains the pending round and
matches the notice to it before continuing. Dispatch acknowledgement gives the
session identity; it does not establish a completed assessment.

This boundary deliberately excludes a custom audit runner, reconstructed history,
response-delivery protocol, audit-state store, or extra filesystem/permission
layer. Those mechanisms would duplicate the host and move review decisions away
from the writer. Read-only auditing and model independence are instructions under
native permissions, not security guarantees supplied by the plugin.

Reviewer authorization and independence are separate checks. User mappings or
human confirmation authorize a model request; catalog availability does not prove
independence. Lineage judgments stay with the writer and human rather than a
model-family registry that would require its own evolving source of truth.
Independence concerns model lineage only: context that the host or other plugins
inject into every session, auditor sessions included, is outside it and is not
filtered by this plugin.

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

Every question owns its own chain with per-member budgets, even within a native batch. A question
needed by a document or question audit may be reviewed while that audit is explicitly
paused. Calls are serialized; every paused ancestor retains its identity, resolved
chain, the current member's session, model, round count and unresolved findings,
and completed members' outcomes with versions. Actual human answers resume the immediate parent before proceeding
outward. Revising a parent question does not create a new target or reset its budget.
This is writer-owned conversation context, not persistent plugin workflow state.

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
the `explore` agent. If the reference or configuration is missing, the shared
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

## Sequential blind chains

One reviewer leaves defects that another model catches, so an audit runs an ordered
chain of reviewers. The chain is forward-only and blind: each member gets a fresh
session and the current target, never earlier members' findings or
reports, so agreement cannot be inherited and a dispute one member lost cannot
silently bias the next. Fixes from a later member are not sent back; a fresh audit
after changes is a new full chain. `maxRounds` bounds each member separately, and an
exhausted member is never replaced to reset its budget.

Gates evaluate the effective chain: each position's final occupant, excluding
members the human removed or proceeded past. A chain is cleanly approved when the
last effective member approved and every earlier non-approving member ended with
only accepted, applied fixes; an earlier Unresolved dispute prevents it, because
later members never saw that dispute. Each approval covers the version that member
reviewed, and handoff compares against the baseline: the version last reviewed by
the latest member that reviewed anything. Review advice is distinct from
authorship. Actual drafting contributions that predate or occur outside the
audit count when checking reviewer independence. The chain, like other audit
state, is writer-owned conversation context, not plugin state.

## Configuration

OpenCode supplies structured options. [`src/options.ts`](src/options.ts) validates
them with Zod and normalizes every reviewer chain to an ordered array, including
a chain of one. Commas and `=` are literal characters in model references: the
object keys and array boundaries already separate writers and reviewers.
Whitespace follows ECMAScript's `\s`/`trim` set. It invalidates model references
and is removed only at the boundaries of artifact paths.

## Adapt only known skill bodies

Superpowers adaptations are in-memory registry transforms. They insert question
review before brainstorming choice/approach presentations and document audit
loading after self-review and before human handoff, including scripted handoffs
and renewed review after human edits. OpenCode loads explicitly configured plugins;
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
hand off to writing-plans, including non-software work. The builder check's one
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
invalidates both reviews.

Whole-body input and output hashes are deliberate compatibility boundaries.
Matching isolated headings or fragments could silently drop upstream requirements.
Only CRLF normalization is allowed when matching; unknown definitions retain
their original bytes beneath an unavailable notice. Missing skills are not created.
Independently authored golden bodies catch errors in both edit selection and the
resulting workflow. Full upstream bodies stay in attributed test fixtures; runtime
code carries only hashes and edit excerpts.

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
host-version diagnostics and recovery instructions in [AGENTS.md](AGENTS.md).

## What verification establishes

Unit and package tests establish rendering, registration, asset resolution, and
complete transformed-body contracts. The native checker verifies those contracts
against the real registry, including exact skill paths and reloads. Neither
snapshots nor scenario answers prove that models follow the instructions; that
requires live native conversations and actual human decisions. The current
acceptance limit is recorded in [README.md](README.md#integration-and-limits).
