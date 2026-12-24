# Adversarial Audit

Find blind spots in work, claims, and reasoning with reviewers you choose in
OpenCode. `adversarial-audit` provides `/audit` and the
shared workflow. The optional `superpowers-adversarial-audit` plugin adds automatic
stages to Superpowers **7.1.0** brainstorming and writing-plans. Auditors run as
OpenCode's `adversarial-auditor` agent. Each required review is a **slot**. You can give
each slot an ordered list of backups in case its first choice fails.

For design and plan authoring: write → self-review → blind audit → human
document review.

With the add-on, short designs receive self-review, audit, and human approval
without a builder check; full designs complete Superpowers' builder check first.
If scope grows from short to full, the expanded design needs its builder check, renewed review and
approval. Both approved sizes hand off to writing-plans, including non-software work.
Its mandatory plan format (tech stack, code files, typed interfaces, failing
tests as code) is written for software, so the adapted skill stops for your
explicit plan-format decision before drafting a non-software plan.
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
review. You can override it. Both shortcuts label the proposed approach as
the writer's choice. Otherwise, even a single viable approach gets its own
reviewed message before drafting. You choose or delegate that decision,
and the writer establishes the design size before writing.

The model driving the audit verifies each auditor's findings and recommendations
independently and writes the final report. Auditors flag issues and suggest
remedies. When revisions are authorized, that same model authors the corrections
it judges justified and brings material design changes to the human. Auditor
approval does not replace human document approval.

## Installation

Use `adversarial-audit` **3.0.0** with the optional
`superpowers-adversarial-audit` **4.0.0**. These versions support OpenCode only.
**Upgrade both audit plugins together** if using automatic stages. The base now
renders each writer's reviewers as an array of slots, each an array of candidates.
The add-on uses the new coverage rules and reports every attempt. Existing string
and flat-array settings still work. You now decide reviewer independence.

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
Keep Superpowers pinned to **7.1.0** for the supported authoring workflows.
Both entries above track the default branch and resolve independently: a new
commit landing between installs can pair a newer base with an older add-on.
For a version-matched pair, pin both entries to the same revision, keeping the
add-on's `::path:` suffix.

### Native reviewer access

The base plugin automatically registers a visible, subagent-only
`adversarial-auditor` with no preferred model. Build and Plan can normally call
it outside an audit too. The plugin grants callers no new permissions. Review
any restrictions you placed on `explore`: they don't cover this ID. For example,
to deny launches from Plan, add this rule to that agent's `permissions`:

```json
{ "action": "subagent", "resource": "adversarial-auditor", "effect": "deny" }
```

Set `agents.adversarial-auditor.disabled` to `true` to remove it. Hiding it
still permits exact-ID calls. A preferred model override yields to the explicit
audit model. The ID is reserved: the plugin leaves earlier definitions intact
but guards the ID even on collision. If you see `Audit reviewer profile conflict:
adversarial-auditor`, rename a competing agent or remove overrides of the
description, system prompt or mode. The marker compares only those three
fields: permissions, model routing, request headers or body, and steps are not
compared, so a same-looking profile with broader permissions or a rewritten
outbound request passes the guard. Treat the reviewer's agent configuration
like any other agent's. Missing host APIs fail plugin setup.

The reviewer can read and search files (including external paths by default),
fetch pages and search the web. Use the actual absolute path for linked files
and directories: directory checks are lexical. Restrict `external_directory`
on the reviewer as needed. Native reads ask about `*.env` and `*.env.*` except
`*.env.example`; search and shell have their own permissions and do not enforce
those read prompts. The evidence guard is the exception on its own path:
`cat-file blob` rejects env-style basenames — anything matching `*.env` or
`*.env.*`, case-insensitively, except `*.env.example` — mirroring the read
asks. Keep secrets out of scope. Read-only is not confidential:
`webfetch` and `websearch` are outbound channels, so file contents, search
results and glob output can leave through URLs and queries even when `*.env`
reads ask first. For confidential targets, also deny `webfetch` and
`websearch` on the reviewer. Those agent denies follow last-match-wins with
session rules: a parent session that grants those tools to its children
reopens the channels, and the guard checks tool identity, not resources. For
strong confidentiality, restrict the parent session's grants as well.

Shell asks for approval by default. For unattended evidence checks, allow only
the required `shell` resources on this agent:

```text
git --no-pager --no-lazy-fetch --no-replace-objects rev-parse --verify HEAD
git --no-pager --no-lazy-fetch --no-replace-objects rev-parse --show-toplevel
git --no-pager --no-lazy-fetch --no-replace-objects cat-file -t *
git --no-pager --no-lazy-fetch --no-replace-objects cat-file blob *
sha256sum -- *
```

The guard limits `*` to one full object ID, `REV:PATH` or checksum basename,
respectively. Evidence paths accept only ASCII letters, digits, dot,
underscore, hyphen and slash; names using other characters (such as `C++`)
fail closed and surface as evidence gaps. Git runs in the session directory. Checksums require the absolute
containing directory, and workdirs under `/dev`, `/proc` and `/sys` are
rejected: those paths can block forever or read unintended streams, and
evidence commands have no timeout. That rejection is lexical — the plugin does
not resolve links, so a workdir that is a symlink into those trees still
passes, and OpenCode backgrounds a stalled foreground command rather than
killing it. A special file in an ordinary directory can also stall an evidence
command: interrupt stalled runs and keep untrusted symlinks out of evidence
paths. Unsupported paths, refusals and unavailable approvals
can leave evidence gaps. The guard blocks writes, delegation, indirect tools
and other commands even with broader grants. It trusts OpenCode, installed
plugins, the operator and executable environment; it provides no OS sandbox.
It checks the shell tool's input at dispatch; OpenCode runs the command after
its own `shell.create` hooks, so a later plugin can still rewrite an approved
command before execution.

Approval breadth: "Allow always" persists a command prefix, not the shown
command. The evidence Git commands save as `git --no-pager *` — git is a
two-word prefix program — and checksums save as `sha256sum *`, at project
scope. Every other agent in that project whose shell rules ask, including the
writer, then runs those prefixes without another prompt; the reviewer's own
deny rules still apply to it. Prefer the exact allow strings above for
unattended checks: explicit allow rules create no saved rule.

The Git commands disable replacement objects (`--no-replace-objects`), so
pinned-revision reads return original content even when `refs/replace/*`
exists in the clone.

For a local checkout, run `bun install --production` at the repository root.
Configure its absolute directory for the base and its
`plugins/superpowers-adversarial-audit` directory for the add-on. A plugin
resolved from your global configuration wins over a project-local package of
the same plugin, so the active reviewer guard and its evidence commands come
from the installed copy, not your checkout. Run the native checker — its
reviewer expectation carries the exact command strings — or reinstall the
target before relying on the documented evidence contract.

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

### Reviewer selection

The writer uses the latest drafting model's `provider/model` key without the
variant. For work with no model drafter, it uses its own key. Only your mapping
or explicit selection authorizes those exact reviewers and backups. Without one,
the writer asks for slots in order and any prioritized backups. “A, then B”
requests two reviews; “A with B as backup” requests one. A document or catalog
entry alone cannot authorize a model.

Choose any combination allowed by your instructions and host permissions. The
writer does not screen for shared providers, model families, aliases, drafting
overlap or unknown lineage. It still records drafting contributors. Switching
writer models pauses the audit until the original writer returns. Reassigning
authorship requires an explicit handoff and a separate audit.

### Reviews and outages

The writer visits slots in order and checks each candidate's exact catalog ID
and requested variant only when needed. Each dispatched candidate starts a
fresh blind `adversarial-auditor` session with the current target, evidence and decisions.
The writer withholds review history. Follow-ups continue the same session and model.
For as-is work the reviewer finishes once the writer has checked the assessment,
even with verified defects. When revising, review continues to approval or the
round limit. An unfavorable assessment, dispute or exhausted budget never
triggers a backup.

- If lookup fails or the candidate is unavailable, the writer records why
  and tries the next candidate without spending an auditor call.
- A candidate-specific terminal failure, refusal or empty response also triggers automatic
  substitution, even on a final follow-up. Every substitute gets a full
  `maxRounds` budget. Each explicit call counts, including failed calls.
- The writer waits through acknowledgements and `running` notices. There is
  no automatic timeout. After interruption or a bare child cancellation,
  the writer tries to recover the matching round. If it cannot settle a known
  call, it abandons the attempt and ignores late replies. The child may still
  run and incur costs alongside its replacement. Explicitly stopping the audit
  ends it without failover.
- If all candidates fail, the slot is **Failed** and review continues to
  the next slot. A missing, conflicting, primary-only or denied reviewer, missing
  dispatch tool, depth limit or missing parent stops all calls that depend on
  it, including paused follow-ups and nested questions. The writer records
  affected slots as Failed and untried affected candidates as blocked with
  zero calls. A rejected launch or follow-up counts as a call and blocks
  dependent dispatches, including when approval is unavailable. Refusing
  a reviewer's evidence command alone leaves an evidence gap.

### Reports and approval

The writer links the report and gives each slot's outcome and each attempt's
model, outcome and last reviewed version (or none). General audits still
deliver verified findings and gaps. One failed attempt can be covered by a
substitute; a Failed slot always prevents clean approval.

The reviewer reads the entire target and reports sources, versions, sections
or ranges and any gaps. The writer checks those against the target, clarifies
omissions within budget and discloses reliance on the reviewer's account.
Clean approval requires complete coverage in every finished review,
every slot to finish, the final slot to approve, and
the current target to match the version reviewed by the last completed slot.
Earlier slots must have approved or required only accepted fixes applied before
the next review. Unresolved slots and outstanding blockers prevent approval.
When a reviewer fails after finding a defect, the writer keeps the finding.
A verified fix needs later approval of a revision containing it, even if the
new reviewer doesn't mention the issue.

Without clean approval, the writer explains the gaps and asks how to proceed
with the spec or plan. Proceeding despite gaps is recorded separately. You can
request a fresh audit with a corrected chain to restore missing coverage.
It restarts **all** slots with new sessions, budgets and a separate report;
known applicable blockers still need resolution. After handoff, your edits
or changes you request receive self-review and a fresh audit.

### Question targets

A manual `/audit` can review a saved question outside brainstorming too. Save the
complete proposed presentation: question/header, ordered choices and descriptions,
surrounding explanation, trade-offs, recommendation, previews, selection behavior,
and relevant goals, prior answers, sources and drafting contributors. The shared
workflow stores question evidence in `questions/` and a distinct report in `audits/`.
Each question runs the whole reviewer chain with fresh sessions and per-attempt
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
alternatives or their trade-offs triggers review. The adaptation preserves upstream
passages verbatim that also describe sketching choices, offering options with your
pick, or side-by-side visual material; the inserted Question Review section is the
operative gate for those presentations, so compliance depends on the writer applying
it over that local upstream wording. Loading the skill for a plan
audit does not add review to its execution-method menu. A question audit may run
while a document or question audit is paused, with serialized calls and distinct
sessions, budgets and reports. The writer retains every paused parent and resumes
the immediate parent after obtaining your actual answer, then works outward.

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
          "writer/model": [
            "first/only",
            ["second/primary#high", "backup/model"],
            ["third/primary", "backup/model"]
          ]
        },
        "maxRounds": 5
      }
    }
  ]
}
```

This requests three slots. The first has no backup. The second and third
can both use `backup/model`, each in its own session with a new budget.
A lone string requests one slot. A flat array requests one slot per string,
sequentially. To request just one slot with a backup, use a nested list such
as `[["second/primary#high", "backup/model"]]`.

| Option | Default | Meaning |
| --- | --- | --- |
| `reviewers` | `{}` | Chains keyed by `provider/model` without a variant. Each value is a reviewer string or a nonempty array of slots. Each slot is a string or a nonempty array of candidate strings in priority order. Exact duplicates (including variant) are rejected only within a slot. Repeated slots are allowed. |
| `maxRounds` | `5` | Integer from 1 to 9007199254740991 (JavaScript's maximum safe integer) per attempt per target counting the initial auditor call and every explicit follow-up, including clarifications. Native retries and reading existing replies do not add rounds. |
| `artifactDirectory` | Project convention | Nonempty path for audit artifacts. Relative paths resolve from the writer's project root; reports go in `audits/` beneath it. When omitted, the writer uses the project's `.superpowers` link or stated convention, asking when unclear. Null bytes are rejected before dispatch rather than failing at report-save time. |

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

The writer runs the audit using ordinary native tools and permissions. Failover,
round limits, complete reading and human gates depend on instruction following.
There is no watchdog to resume an idle writer or recover lost context.
The complete workflow and report templates live in the
[shared skill](skills/adversarial-audit/SKILL.md).

Auditors are ordinary OpenCode sessions. They receive context added to all sessions
by the host, project instructions or other plugins such as Ponytail. This plugin
does not filter that context. Reading target files can also promote nested
project instruction files (such as subdirectory `AGENTS.md` or `CLAUDE.md`)
into the reviewer's session through OpenCode's read-time instruction
discovery, mid-review; root instructions are already present at session start.
Auditor searches have surfaced earlier report or
transcript excerpts despite scope instructions.

**Verification limits (OpenCode 2.6.7):** the native and live checks below
are historical runs: their run-specific harnesses, expectation files and logs
are not part of this repository — the generic checker in `tests/native/` is
reusable tooling, not a record of those runs — and the committed tests
establish rendering, registration and
complete text contracts only. Production tarballs passed native
registry checks alone and with the add-on, each with default and configured
options. The checker verified the reviewer profile, complete skill bodies,
paths and `/audit` across three reloads without calling a model.

Scripted native sessions exercised external reads and directory denial, shell
approval requests and rejection, scoped Git and checksum grants, explicit
denial, and the guard under wider permissions. They also exercised profile,
depth and model errors, continuation, a failed last follow-up and denial
of a nested question. These runs used scripted decisions. Two separate
writer exercises checked interpretation of failure accounting, missed pages
and authoring routes without executing them.

In one blind live trial a scripted parent launched `adversarial-auditor`
on `xai/grok-4.7#xhigh`. The child read an external synthetic policy through
EOF (lines 1–2,000 and 2,001–2,100) and identified conflicting requirements
on lines 2 and 2,053. The fixture allowed only reads of that file and blocked
an additional search. This demonstrates one reviewer's behavior on one target.

Historically, one live manual `/audit` on 2.6.7 with the earlier `explore`
workflow assessed a test memo as-is. The primary was
unavailable at catalog lookup. The writer dispatched a blind `explore` backup,
matched its completion notice, saved and read back a **Changes Required** report,
and accurately reported both attempts. The memo stayed unchanged.

Live coverage with the dedicated reviewer excludes end-to-end writer dispatch
and handoff, failures, follow-ups, recovery, budget exhaustion, interactive
questions, Superpowers authoring stages, human approvals and renewed audits.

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

See [AGENTS.md](https://github.com/vorot93/adversarial-audit/blob/main/AGENTS.md) for
maintenance and verification conventions and [DESIGN.md](DESIGN.md) for
architectural decisions.

## Licensing

This project is licensed under [Apache-2.0](LICENSE). Superpowers instruction
excerpts and fixtures are derived from Jesse Vincent's MIT-licensed Superpowers.
See [NOTICE](NOTICE) and the
[fixture attribution](https://github.com/vorot93/adversarial-audit/blob/main/tests/fixtures/superpowers-7.1.0/README.md).
