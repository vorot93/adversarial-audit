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
disagreements that remain. The hosts provide the execution and delivery:

- In OpenCode, OpenCode owns subagent execution, permissions, session continuation,
  interruption, and completion notices. The writer retains the pending round and
  matches the notice to it before continuing. Dispatch acknowledgement gives the
  session identity; it does not establish a completed assessment.
- In Claude Code, Claude Code owns background execution, completion notices, and its
  permission prompts; OpenCode owns the auditor session and its history (`-s`,
  `session export`). The writer composes those native commands from the dispatch
  reference. Round work files are report evidence, not state: delivery checks read
  OpenCode's own session rather than a plugin-maintained record.

The Claude Code reference separates prompt delivery from completed assessment.
Every result, including an exit-0 reply, is checked against its native session
export, limited to the auditor-session messages that follow the matching prompt. A
completed message can be an intermediate tool step, so the writer checks final
termination, the end-of-turn record, errors, tool state, and the complete assessment
together. Only a still-running dispatch command is awaited: once the client stops,
no completion notice comes, so incomplete or uncertain completion uses the shared
Failed-member pause, not a format-repair follow-up. Export reading adds no auditor
round. These are writer instructions, not a new transcript parser or execution state
machine: the reference's `jq` command only projects export fields (dropping bulky
tool output so every-round checks fit the writer's context), and the writer still
matches the round and judges completion.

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

The shared body is host-neutral: it names no OpenCode tool, agent, or context
block. Each host appends its own dispatch reference
([`references/opencode.md`](skills/adversarial-audit/references/opencode.md) for
OpenCode,
[`references/claude-code.md`](skills/adversarial-audit/references/claude-code.md)
for Claude Code), which owns writer identification, the model catalog, and the
auditor call mechanics, including the `explore` auditor agent. Because compaction
can keep the body but drop appended context, the body tells the writer to reload
the skill once and otherwise stop before dispatch.

OpenCode's renderer preserves the supplied body byte-for-byte and appends the
dispatch reference and validated configuration. The add-on appends registry
status only when installed. Claude Code cannot change a skill body, so
[`hooks/audit-context`](hooks/audit-context) adds the
reference and configuration as hook context when the Skill tool loads the shared
skill. Configuration JSON is readable data, not a prompt-security boundary. Invalid
settings remain visible as a correction request so the writer can explain the
problem instead of losing the skill or using defaults. Artifact paths are resolved
by the writer, which has the relevant project context.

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

## Two validators, one vector set

The configuration contract is validated twice: zod in [`src/options.ts`](src/options.ts)
for OpenCode, and the hook's POSIX shell and awk for Claude Code, where no JavaScript
runtime is guaranteed. Both render the same `## Configuration` block, or an error
block that requests correction instead of falling back to defaults. One vector file,
[`tests/support/config-vectors.ts`](tests/support/config-vectors.ts), drives both
test suites, and valid vectors must render byte-identical blocks. Claude Code joins
list options with commas and writes each reviewer entry as `writer=reviewer`, so
writers and reviewers exclude commas and `=` in both hosts. Repeated Claude Code
entries with the same writer form a chain in entry order, and both hosts render every
value as a JSON array, including a chain of one. Error wording is
host-specific; the shared contract is the block shape and the named key.
Round limits share JavaScript's positive safe-integer range; the shell validator
compares decimal lengths and digits rather than rounding through awk's numbers.

Whitespace follows ECMAScript's `\s`/`trim` set in both hosts. The C-locale hook
matches complete UTF-8 sequences explicitly: locale-dependent character classes
would silently accept invisible separators or resolve a different artifact path.
Before JSON escaping for transport, every hook context is bounded to 10,000 UTF-8
bytes, conservatively within Claude Code's character cap. Overflow replaces the
whole context with a correction notice; partially delivered dispatch instructions
or settings must not be mistaken for usable context. This is a delivery guard,
not enforcement of the writer's response to the notice.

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

Claude Code loads the add-on with native plugin dependencies for the same-marketplace
base and `superpowers@claude-plugins-official`. The add-on deliberately skips the body
check. Claude Code cannot rewrite another plugin's skill, so the add-on's
[`hooks`](plugins/superpowers-adversarial-audit/hooks/) add an amendment beside the
untouched upstream body when either skill loads or is typed. Typed commands use
native command matchers; Skill-tool loads use the qualified name from the hook
input. Nothing is spliced, so an upstream change cannot be silently corrupted;
at worst the amendment's "supersedes" statements no longer match the steps they
name. The hook sees only the qualified skill name, never
the body or its path, so a check would cost an extra writer step on every load. The
risk is accepted: the amendments are written against Superpowers 7.1.0 and must be
reviewed on each Superpowers release. Each amendment is framed as this plugin's
workflow amendment to the just-loaded skill, because Claude Code ignores added
context that reads like an injection, and it points to the shared skill for every
audit rule. A stage-parity test holds the amendments and the OpenCode goldens to
the same stage strings, so the hosts cannot drift silently.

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
