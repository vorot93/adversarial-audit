# Adversarial Audit

Find blind spots in work, claims, and reasoning through independent cross-model
review in OpenCode and Claude Code. `adversarial-audit` provides `/audit` and the
shared workflow. The optional `superpowers-adversarial-audit` plugin adds automatic
stages to Superpowers **7.1.0** brainstorming and writing-plans. In both hosts,
auditors run as OpenCode's `explore` agent on the models you choose, one after another.

For design and plan authoring: write → self-review → independent audit → human
document review.

With the add-on, short designs receive self-review, audit, and human approval
without a builder check; full designs complete Superpowers' builder check first.
If scope grows from short to full, the expanded design needs its builder check, renewed review and
approval. Both approved sizes hand off to writing-plans, including non-software work.
Quick, clear tasks and new standalone one-file tools with obvious defaults can
proceed directly. A fix shown in full needs your approval of those exact edits
but no separate design document or plan. Explicit question opt-outs and authorized
throwaway spikes keep their exemptions. Substantive choices presented during
active brainstorming still need review.

The writer can present a short design in the first reply when there's one
sensible approach and nothing open, or propose a default alongside a question
when you didn't request brainstorming. Both routes require a saved, self-reviewed
and audited design, then question review of the entire presentation. Planning
waits for your approval of that reviewed file. Answering the question alone
doesn't approve it; a change to the design triggers renewed review. If you
haven't set a size, the writer labels the short format as provisional for
review. You can override it.

The model driving the audit verifies each auditor's findings and recommendations
independently and writes the final report. Auditors flag issues and suggest
remedies. When revisions are authorized, that same model authors the corrections
it judges justified and brings material design changes to the human. Auditor
approval does not replace human document approval.

## Installation

### OpenCode

For manual `/audit`, add `"github:vorot93/adversarial-audit"` to `plugins` in
`opencode.json(c)`.
For automatic stages, configure all three plugins, with the add-on **after
both prerequisites**:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": [
    "github:obra/superpowers#v7.1.0",
    "github:vorot93/adversarial-audit",
    "github:vorot93/adversarial-audit#main::path:plugins/superpowers-adversarial-audit"
  ]
}
```

OpenCode does not activate plugin dependencies automatically. The `::path:` target
selects the second package from this same Git repository. The packages load TypeScript
directly through OpenCode's Bun runtime; installation requires no compilation.
Add-on **2.0.0** replaces support for 7.0.2. Update the Superpowers pin and
both audit plugins together: the first-reply workflow uses the provisional
review instructions in `adversarial-audit` **1.1.2**.

For a local checkout, run `bun install --production` at the repository root.
Configure its absolute directory for the base and its
`plugins/superpowers-adversarial-audit` directory for the add-on.

If a previously failed installation cannot be updated, rerun
`opencode plugin add <same-target>` with the exact package string from your config.
Re-adding the same target preserves its existing position in the configuration.

### Claude Code

Both plugins are in the `adversarial-audit` marketplace. For manual `/audit`:

```text
/plugin install adversarial-audit --marketplace vorot93/adversarial-audit
/plugin configure adversarial-audit@adversarial-audit
```

For automatic stages:

```text
/plugin install superpowers-adversarial-audit --marketplace vorot93/adversarial-audit
```

Claude Code also installs and enables the declared dependencies:
`adversarial-audit@adversarial-audit` and `superpowers@claude-plugins-official`. If
the official marketplace is missing, add `anthropics/claude-plugins-official` first.
The dependency uses that marketplace's Superpowers identity; a copy installed from
another marketplace does not satisfy it. Check that the installed Superpowers
version is **7.1.0**; Claude Code hooks cannot check the loaded body.

To update, run `claude plugin marketplace update adversarial-audit`,
then run `claude plugin update <plugin-name>@adversarial-audit` for each installed
audit plugin you want to update.

Configure reviewers, the round limit, and the artifact directory with
`/plugin configure` (list options are not `/config` rows). Each `reviewers` entry
is `writer-provider/model=reviewer-provider/model[#variant]`. Repeat a writer to
form an ordered reviewer chain: entries with the same writer run in entry order. The other options
match the [Configuration](#configuration) table. Run
`/audit <target>` as described under [Usage](#usage).

#### Claude Code prerequisites

- The OpenCode CLI (`opencode`) with an authorized non-Anthropic provider: the
  auditor runs as OpenCode's `explore` agent through `opencode run`.
- Linux or macOS: the plugin's hook is a POSIX `sh` script, and Windows is not
  supported.
- Unattended auditor runs auto-reject any OpenCode permission that would ask
  (including `explore`'s built-in ask before reading `*.env` files); the auditor
  reports what it could not read. Rejection blocks only that tool call: the
  auditor's shell can still read the same file, so keeping credentials out of
  review is an instruction to the auditor, not a guarantee.
- Each round uses a 30-minute shell limit and an explicit 31-minute background
  Bash timeout, avoiding Claude Code's shorter unattended default. On macOS, which
  ships `perl` but not `timeout`, the writer uses `perl` for the shell limit.
- The writer runs these commands with the Bash tool, under your Claude Code
  permission rules; approve them when asked or allow them in your settings, as
  the plugin pre-authorizes nothing: `opencode models`,
  `opencode session list --format json`,
  `timeout 30m opencode run …` (or `perl -e … opencode run …`) with its output
  redirected into that directory, and `opencode session export`. If you deny the
  redirection, the writer saves each reply or session export itself.
- The writer's `reviewers` key is `anthropic/<base model id>`, with gateway and
  context-window forms such as Bedrock `us.anthropic.…-v1:0`, Vertex `@<date>`, and
  `[1m]` stripped, to match OpenCode's `anthropic/<model>` keys. If your writer IDs
  normalize differently in the two hosts, repeat the chain's entries for each writer form.

### Upgrading from the original combined plugin

- **OpenCode:** replace the old repository target with `github:vorot93/adversarial-audit`
  and carry over its `options`. Use the Superpowers release and add the integration
  entry above to retain automatic stages.
  Update any explicit skill permissions or instructions to use `adversarial-audit`.
- **Claude Code:** save your reviewer, round-limit, and artifact-directory settings
  before uninstalling the original plugin and removing its marketplace. Install
  the new base or add-on as shown above, then restore the settings under
  `adversarial-audit@adversarial-audit`. Options do not carry over to the new ID.
- `/audit` keeps its command name. Claude Code's qualified form is now
  `/adversarial-audit:audit`; the shared skill is `adversarial-audit:adversarial-audit`.

## Usage

Run `/audit <target>` or ask for an adversarial audit in the current session.
Refer to a file, an artifact, or work already in the conversation. For example,
`/audit path/to/code-review.md` checks the report's claims against the relevant
code, tests, and logs, looks for omissions, and challenges unsupported priorities.
The writer uses the available context and asks only for missing essentials. An
ordinary audit does not require an approved spec or a separate target file.

An audit assesses the target as-is unless you authorize revisions or an active
authoring workflow calls for them. The writer returns verified findings,
disagreements, and limits of the evidence. For an authoring handoff, finish
applicable self-review first; a plan being handed off for approval also needs its
approved specification.

Each reviewer in the chain, in turn, starts a fresh blind `explore` auditor session
(OpenCode's built-in read-only exploration agent; it cannot edit files or launch
subagents, though read-only is still an instruction rather than a sandbox). It
receives the current target but not earlier reviewers' findings.
Follow-ups continue that reviewer's session and model, with its own `maxRounds`
limit (default five calls). For an as-is audit, the chain advances once the writer
has checked that reviewer's assessment, even if verified defects remain. When
revising, the chain advances at approval or exhausted rounds. The writer reports
each reviewer's outcome with the version it reviewed and links the saved report.
When handing off a spec or plan, the writer also asks for the human's decision;
subsequent human edits or changes they request receive self-review and a fresh audit.

In OpenCode, the native subagent call starts a background round. Its acknowledgement
identifies the auditor session. The writer resumes from OpenCode's completion notice
before reviewing findings or starting the next round.

In Claude Code, the writer checks the auditor's session export before accepting
each round, including a normal CLI exit. It exports to a file and reads a `jq`
summary that omits the auditor's tool output; without `jq` it reads the whole
export. A delivered prompt, tool-call message, or approval heading does not
establish a completed assessment. Acceptance requires the round's final-message
completion evidence, a succeeded end-of-turn record, and a complete answer, from a
complete export. The writer waits only while the dispatch command itself is still
running; incomplete or uncertain completion goes to the human under the
Failed-member rules. Recovering an existing final reply consumes no extra round;
only a completed answer with a genuine format defect can need a counted restatement.

### Question targets

A manual `/audit` can review a saved question outside brainstorming too. Save the
complete proposed presentation: question/header, ordered choices and descriptions,
surrounding explanation, trade-offs, recommendation, previews, selection behavior,
and relevant goals, prior answers, sources and drafting contributors. The shared
workflow stores question evidence in `questions/` and a distinct report in `audits/`.
Each question runs the whole reviewer chain with fresh sessions and per-reviewer
round budgets, including questions in a native batch.

Present the reviewed version only after clean chain approval, a match with the
reviewed baseline, and a saved report. Changed
authored fields, selection behavior or context invalidate presentation approval;
changes after a completed audit require a fresh review. If review cannot finish or
the report cannot be saved, the writer withholds choices and asks openly for
direction. You may explicitly request that question anyway: it is shown with the
actual review status, unresolved concerns and any save failure. That override is
recorded separately; it neither claims auditor approval nor waives later questions.

The automatic Question Review stage loads the shared skill before brainstorming presentations of
multiple explicit alternatives and every mandatory approaches discussion, including
one viable approach with reasons others were rejected. Outside the combined
first-reply designs, ordinary single suggestions, open questions, and yes/no offers
of recon, a throwaway spike or the visual companion are exempt. Comparing substantive
alternatives or their trade-offs triggers review. Loading the skill for a plan
audit does not add review to its execution-method menu. A question audit may run
while a document or question audit is paused, with serialized calls and distinct
sessions, budgets and reports. The writer retains every paused parent and resumes
the immediate parent after obtaining your actual answer, then works outward.

### Reviewer selection

Every chain member must differ in **both provider and model family/class** from
every known drafting contributor and the current writer; members may share a vendor
with each other. Variants, aliases, or gateways
serving the same underlying vendor/family do not establish independence. Unknown
authorship or lineage requires clarification. A writer-model switch pauses the
active audit until the original driving model is restored. Assigning a different
writer requires an explicit handoff and a separate audit.

The writer looks up the chain for the latest drafting model, or for the current
writer if no model drafted the target. Without a reviewer mapping or explicit
human selection, the writer asks you for one or more reviewer models in order.
It resolves availability from OpenCode's model catalog: native `opencode.models`
in OpenCode, the `opencode models` command in Claude Code. A model named only in
a document does not authorize its use.

## Configuration

In OpenCode, use the object form to set options; Claude Code uses
`/plugin configure` as [described above](#claude-code). These model references are
placeholders; replace them with explicit choices from your OpenCode model catalog.

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": [
    {
      "package": "github:vorot93/adversarial-audit",
      "options": {
        "reviewers": {
          "provider/writer-model": ["other/reviewer-model#high", "another/reviewer-model"]
        },
        "maxRounds": 5
      }
    }
  ]
}
```

| Option | Default | Meaning |
| --- | --- | --- |
| `reviewers` | `{}` | User-selected reviewer chains keyed by `provider/model`, without its variant. Each value is a reviewer string or a non-empty array of them, in chain order; the same reviewer string twice in one chain is rejected. Reviewers accept an optional `#variant`; model IDs may contain `/`, but entries cannot contain commas or `=`. Candidates must still satisfy independence and availability checks. |
| `maxRounds` | `5` | Integer from 1 to 9007199254740991 (JavaScript's maximum safe integer) per reviewer per target counting the initial auditor call and every explicit follow-up, including clarifications. Native retries and reading existing replies do not add rounds. |
| `artifactDirectory` | Project convention | Nonempty path for audit artifacts. Relative paths resolve from the writer's project root; reports go in `audits/` beneath it. When omitted, the writer uses the project's `.superpowers` link or stated convention, asking when unclear. |

Invalid or unknown options produce a visible correction request before dispatch
rather than silently activating defaults.

Both hosts reject Unicode whitespace in model references and trim it from the
ends of `artifactDirectory`. Claude Code hook context has a 10,000-byte budget
(conservatively within its character cap). Oversized context produces a complete
correction notice: shorten the configured mappings or directory, then reload the
skill. If defaults also exceed the budget, the plugin's reference or amendment
needs shortening.

## Integration and limits

In OpenCode, the add-on checks each skill independently against the
exact supported Superpowers 7.1.0 body, normalizing CRLF line endings. Package
version is not checked: an identical skill body from another release also matches,
even when that release's other skill does not. Changed or customized definitions
retain their content with an **Audit integration unavailable** notice; missing
skills stay absent. Check plugin order and the add-on's status section in the shared
audit skill when integration is unavailable. If Adversarial Audit is missing or
loads later, the add-on leaves the upstream skills untouched and logs a diagnostic.
Installed Superpowers files are never modified.

In Claude Code, the audit stages are added beside the upstream skill rather than
spliced into it: when `superpowers:brainstorming` or `superpowers:writing-plans`
loads through the Skill tool or is typed as a slash command, the plugin adds an
amendment that names the upstream steps it supersedes. There is no body check, so
the stages are added for any Superpowers version, but the amendments are written
against Superpowers 7.1.0 and may misdescribe the steps of other releases, earlier
or later.

Claude Code re-attaches invoked skill bodies after compaction but not hook output,
so on compaction the base and add-on remind the writer to reload their respective
shared audit and Superpowers authoring skills with the Skill tool, then
continue where it was rather than restart the authoring checklist. Recovery relies
on the writer obeying it and on the shared skill's interruption rules; it is not
enforced and has not been verified in a live session.

Manual `/audit` works without Superpowers when its command and shared skill are
loaded and permitted. The automatic stages require Superpowers. In OpenCode, registry
integration status is separate from native permission denials.

The writer runs the audit using ordinary native tools and permissions. Model
independence, round limits, read-only auditing, and human gates are instructions,
not programmatic enforcement or an additional sandbox. The complete workflow and
report templates live in the [shared skill](skills/adversarial-audit/SKILL.md).

Auditors are ordinary OpenCode sessions in both hosts (Claude Code starts them with
`opencode run`), so context that the host, other plugins such as ponytail, or
project instructions add to every OpenCode session reaches them too. This plugin
neither detects nor filters that context, and reviewer independence covers only
provider and model family.

**Verification scope:**

Earlier live auditor runs used the original combined plugin and predate the
routine-offer and nested-question clarifications.

- On OpenCode **2.5.1**, production-only audit tarballs integrated both Superpowers
  **7.1.0** authoring skills with default and configured reviewers, alone and with
  Ponytail **5.4.0** first or last. The native checker compared complete bodies,
  exact paths, `/audit`, and three reloads. All seven Ponytail command records
  and seven skill records matched a control without the add-on. Separately, real
  `context` and `compaction` callbacks on synthetic events preserved the original
  text and one full-mode Ponytail ruleset, with one Superpowers bootstrap for
  top-level sessions and none for children. These checks used no model.
- Claude Code **2.1.353** validated both manifests. Hook tests checked complete
  amendments under `sh` and `dash`. Fresh OpenCode sessions interpreted both
  hosts' first-reply instructions and exemption cases; this did not exercise
  live Claude delivery or an end-to-end approval conversation.
- The split packages were installed from one local Git repository on OpenCode
  **2.4.3**, using the root and `::path:` targets. Native checks compared full
  skill bodies and paths, `/audit`, and three reloads with Superpowers **7.0.2**,
  both with and without the add-on.
- Claude Code **2.1.332** installed the add-on and both declared dependencies.
  A local mock model endpoint received the then-current brainstorming and writing-plans
  amendments on typed commands and Skill-tool loads, and received the base
  dispatch reference on audit-skill load.
- OpenCode **2.4.2** was registry-verified from a production-only tarball both
  without Superpowers and with Superpowers **7.0.2**. The checker verified full
  skill bodies, exact paths, `/audit`, and three reloads without using a model.
- Live on OpenCode **2.4.2** without Superpowers, manual `/audit` ran a
  three-reviewer chain. The writer resumed from each background completion notice,
  revised the specification, verified the revision in the original `explore`
  session, and saved the report after the later reviewers approved. The test
  operator explicitly waived the independence check for its stealth-model reviewer.
- Older GitHub installation and native registration were verified on OpenCode
  **2.0.15**, before the Superpowers 7.0.0 adaptation. Earlier selected live audits
  do not establish acceptance of the current authoring bodies.
- The initial Superpowers 7.0.1 integration was registry-verified on OpenCode **2.2.1**
  using a production-only local tarball: complete adapted skill bodies and exact
  upstream paths, the shared skill with its OpenCode dispatch reference naming
  `explore`, and three skill/command reloads. This check uses no model.
- Live on OpenCode 2.2.1, manual question auditing saved an Approved report and
  presented the exact reviewed prose. Automatic brainstorming loaded the then-current
  stages, dispatched native `explore` with `xai/grok-4.7#xhigh`, corrected an
  auditor finding, and obtained verification in the same auditor session. A later
  controlled title change received a fresh auditor session and distinct report;
  the final prose matched the saved target and report snapshot exactly.
- Live on Claude Code **2.1.312**, both Skill-tool and typed-command brainstorming
  loads delivered the then-current amendment. After explicitly authorized scoped probe
  permissions, the writer used the shipped background `opencode run -f` dispatch
  with closed stdin for three rounds, corrected findings, saved an Approved report,
  and presented its exact reviewed prose without repeating the completed audit.
- Auditor searches in both automatic-authoring probes exposed earlier report or
  transcript excerpts despite scope instructions; native tools do not enforce that
  boundary. These runs establish dispatch, revision and presentation behavior,
  not strict isolation from earlier reviews.
- Earlier, in Claude Code with the plugin loaded by `--plugin-dir`, manual `/audit`
  ran two auditor rounds to Approved and saved its report. It used the shipped `-f`
  dispatch with stdin closed and saved round prompt and reply files; the fallback of
  saving a reply with the Write tool when output is not redirected was exercised.
  The automatic stages appeared after a typed `/superpowers:writing-plans` and after
  a Skill-tool load of `superpowers:brainstorming`. Both the bare and qualified
  `/audit` commands resolved and delivered the dispatch reference and configuration.
- Reviewer chains were registry-verified on OpenCode **2.2.5** with no model, for a
  string-form plugin entry with default options and for a configured two-member
  chain rendered as an array.
- Superpowers **7.0.2** was registry-verified on OpenCode **2.2.5** from a
  production-only local tarball, with default and configured options: complete
  adapted authoring bodies, the complete shared skill and configuration, exact
  upstream paths, `/audit` registration, and three reloads. No model was used.
- Live on Claude Code **2.1.316** with `--plugin-dir`, repeated `reviewers` entries
  arrived in entry order. A manual `/audit` of a spec with a seeded contradiction
  ran a two-member chain (`xai/grok-4.7#xhigh`, then `openai/gpt-6-astra#high`) with
  `maxRounds` 1. The first member's single round ended Changes Required. The writer
  applied the accepted fixes, and the second member reviewed the revision in a fresh
  session. Its prompt carried no earlier findings, and its only tool call read the
  target. It approved. The report listed both members in order with versions, and
  the handoff stated clean chain approval.
- With ponytail (package 5.3.3) on OpenCode **2.3.0**, its ruleset was present in
  `explore` sessions, the agent auditors use, started both by `opencode run` and
  by a native subagent call. These were probe sessions; this plugin was not loaded.

**Live verification limit:** not exercised end to end are general as-is audits,
interactive native question UI, question batches and question chains, explicit
question overrides, the Failed-member pause, the last member exhausting its budget,
question status lines, report-save failure,
routine-offer exemptions, paused enclosing document or question audits,
compaction recovery, and oversized-context recovery; a round expiring (exit 124 or
142) under the shipped reference, though expiry, session export, and resend
were exercised manually during development; either Superpowers 7.1.0 first-reply
short-design shortcut; complete automatic Superpowers 7.1.0
spec and plan authoring, audit, and handoff in either host; and renewed document
audits after actual human edits or requested changes. The question-revision probe
used a controller-authored instruction. Unit/package tests, registry checks, and
interpretation scenarios do not close these gaps.

The completion gate's CLI fields were checked on existing OpenCode 2.2.5 session
exports, one with a provider transport failure: tool-call steps and final replies
both carry `time.completed` with different `finish` values, each round ends with an
`idle` record (`succeeded` or `failed`), and completed tool parts report
`executed: false`. OpenCode 2.2.1 auditor exports also show settled `error` tool
parts (missing paths) in rounds that still ended `succeeded`, so a recovered tool
error does not refuse a round. The reference's `jq` summary was checked on those
shapes. This verifies the CLI export shape, not live recovery from interruption,
token-limit truncation, or a client disconnect with a still-running auditor; nor
whether Claude Code's Bash tool truncates an export captured without redirection.

## Development

```sh
bun install
bun run test
bun run typecheck
bun run test:package
bun run test:claude
```

`test:claude` validates both plugins and needs the `claude` CLI. The unit
suite needs `jq` to check the Claude Code reference's export summary.

Package tests exercise both source-only tarballs with production dependencies.
To distribute one after these checks, run
`bun pm pack --destination <artifact-directory>` from its package directory.
A consumer can install it with `bun add /absolute/path/to/the.tgz` and configure
the installed package directory.

See [AGENTS.md](AGENTS.md) for maintenance and verification conventions and
[DESIGN.md](DESIGN.md) for architectural decisions.

## Licensing

This project is licensed under [Apache-2.0](LICENSE). Superpowers instruction
excerpts and fixtures are derived from Jesse Vincent's MIT-licensed Superpowers.
See [NOTICE](NOTICE) and the [fixture attribution](tests/fixtures/superpowers-7.1.0/README.md).
