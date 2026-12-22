# Adversarial Audit

Find blind spots in work, claims, and reasoning through independent cross-model
review in OpenCode. `adversarial-audit` provides `/audit` and the
shared workflow. The optional `superpowers-adversarial-audit` plugin adds automatic
stages to Superpowers **7.1.0** brainstorming and writing-plans. Auditors run as
OpenCode's `explore` agent on the models you choose, one after another.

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

Use `adversarial-audit` **2.0.0** with the optional
`superpowers-adversarial-audit` **3.0.0**. These versions support OpenCode only.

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
Update the Superpowers pin and both audit plugins together: the first-reply
workflow uses the provisional review instructions in the base plugin.

For a local checkout, run `bun install --production` at the repository root.
Configure its absolute directory for the base and its
`plugins/superpowers-adversarial-audit` directory for the add-on.

If a previously failed installation cannot be updated, rerun
`opencode plugin add <same-target>` with the exact package string from your config.
Re-adding the same target preserves its existing position in the configuration.

If upgrading from the original combined OpenCode plugin, replace the old repository
target with `github:vorot93/adversarial-audit` and carry over its `options`. Add
the integration entry above to retain automatic stages. Update explicit skill
permissions or instructions to use `adversarial-audit`. `/audit` keeps its name.

### Breaking change for Claude Code users

Claude Code support has ended. **Save your reviewer, round-limit and artifact-directory
settings first.** Uninstalling a plugin or removing its marketplace can clear saved
options. To keep the last dual-host source, use Git with `--revision` support:

```sh
git clone --revision=c06f7a7e62c05df44157e6d11ac833e2dc972e9c --depth=1 https://github.com/vorot93/adversarial-audit.git audit-dual-host
```

Keep the checkout detached and consult its README for prerequisites. Follow the
[local marketplace documentation](https://code.claude.com/docs/en/plugin-marketplaces#create-a-marketplace)
to use that frozen directory instead of tracking GitHub. An existing marketplace
named `adversarial-audit` can conflict with the local copy. With Git 2.56.1,
`git rev-parse HEAD` in the clone matched the revision above, the marketplace and
plugin manifests agreed on base **1.1.2** and add-on **2.0.0**, and both hook
programs had mode 755. A new Claude Code installation was not tested.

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

The native subagent call starts a background round. Its acknowledgement
identifies the auditor session. The writer resumes from OpenCode's completion notice
before reviewing findings or starting the next round.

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
It checks availability with OpenCode's native `opencode.models` tool. A model
named only in a document does not authorize its use.

## Configuration

Use the object form in `opencode.json(c)` to set options. These model references are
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
| `reviewers` | `{}` | User-selected reviewer chains keyed by `provider/model`, without its variant. Each value is a reviewer string or a non-empty array of them, in chain order; the same reviewer string twice in one chain is rejected. Reviewers accept an optional `#variant`. Candidates must still satisfy independence and availability checks. |
| `maxRounds` | `5` | Integer from 1 to 9007199254740991 (JavaScript's maximum safe integer) per reviewer per target counting the initial auditor call and every explicit follow-up, including clarifications. Native retries and reading existing replies do not add rounds. |
| `artifactDirectory` | Project convention | Nonempty path for audit artifacts. Relative paths resolve from the writer's project root; reports go in `audits/` beneath it. When omitted, the writer uses the project's `.superpowers` link or stated convention, asking when unclear. |

Invalid or unknown options produce a visible correction request before dispatch
rather than silently activating defaults.

Provider, model and variant names can contain commas and `=`. Model IDs may
contain `/`. Each component must be nonempty and free of whitespace; `#` separates
the optional reviewer variant. Unicode whitespace is trimmed from the ends of
`artifactDirectory` and preserved inside it.

## Integration and limits

The add-on checks each skill independently against the
exact supported Superpowers 7.1.0 body, normalizing CRLF line endings. Package
version is not checked: an identical skill body from another release also matches,
even when that release's other skill does not. Changed or customized definitions
retain their content with an **Audit integration unavailable** notice; missing
skills stay absent. Check plugin order and the add-on's status section in the shared
audit skill when integration is unavailable. If Adversarial Audit is missing or
loads later, the add-on leaves the upstream skills untouched and logs a diagnostic.
Installed Superpowers files are never modified.

Manual `/audit` works without Superpowers when its command and shared skill are
loaded and permitted. The automatic stages require Superpowers. Registry
integration status is separate from native permission denials.

The writer runs the audit using ordinary native tools and permissions. Model
independence, round limits, read-only auditing, and human gates are instructions,
not programmatic enforcement or an additional sandbox. The complete workflow and
report templates live in the [shared skill](skills/adversarial-audit/SKILL.md).

Auditors are ordinary OpenCode sessions. They receive context added to all sessions
by the host, project instructions or other plugins such as Ponytail. This plugin
does not filter that context. Auditor searches have surfaced earlier report or
transcript excerpts despite scope instructions.

**Verification limits:** The native checker compares complete skill bodies,
configuration, paths and `/audit` registration across three reloads. It uses no
model. Earlier live audits used the original combined plugin. Neither those runs
nor tests of how models interpret instructions establish end-to-end behavior for
the current packages. This includes general as-is audits, interactive questions,
batches, nested audits, exemptions, overrides, failure and recovery paths, round
exhaustion, and saving reports. Both Superpowers 7.1.0 first-reply routes, full
spec and plan handoffs, and renewed audits after human edits or requested changes
also need live verification.

## Development

```sh
bun install
bun run test
bun run typecheck
bun run test:package
```

The fast suite includes `tests/authoring.test.ts` for stage order, first-reply
routes and approval gates. `tests/superpowers.test.ts` checks complete transforms
against the pinned upstream bodies and reviewed goldens.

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
