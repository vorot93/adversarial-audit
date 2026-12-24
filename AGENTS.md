# Working on this project

## Scope and durable documentation

Read [README.md](README.md) for user behavior and [DESIGN.md](DESIGN.md) for
architectural boundaries. The shared audit skill is the workflow source of truth.
Preserve writer-led review, native OpenCode subagent calls, self-review and
human approval. Historical process plans are not requirements for a custom
orchestrator.

Keep these documents evergreen: record non-obvious constraints and decisions,
not task reports, test-run inventories, or facts evident from the code. Correct
stale guidance in the same change. Process artifacts, live evidence, and disposable
verification caches belong in `~/.superpowers/adversarial-audit/`; remove
disposable fixtures after verification. A checkout-local `.superpowers` link is
optional and must resolve to that external directory if used.

## Development

- Use the [README development commands](README.md#development). Keep package checks
  separate from the fast unit suite: they invoke Bun and tar, install production
  dependencies, and need a populated dependency cache or registry access. The
  package test installs from the extracted manifest without a lockfile, so it
  verifies fresh-consumer resolution, not the exact dependency versions the fast
  suite and typecheck ran against; record which resolution a result covers.
- Refresh dependency resolution once at task start, then keep it stable through
  verification. To refresh direct versions, use `bun add zod@latest yaml@latest` and
  `bun add -d @opencode/plugin@latest typescript@latest @types/bun@latest @types/json-schema@latest`.
  `bun.lock`, `node_modules/`, and tarballs remain untracked.
- Keep explicit npm `files` lists so each package excludes its sibling and tests.
  Preserve the configuration vectors in `tests/support/config-vectors.ts`,
  including ECMAScript whitespace, literal punctuation, path escaping and the
  null-byte rejection case.
  Exercise `string[][]` output for lone strings, flat chains, mixed slots and
  shared backups. Only exact repeats within one slot are duplicate errors;
  assert both indexes in candidate diagnostics.
- Use strict NodeNext TypeScript and type-only host imports. Bun resolves the
  `.js` imports in source/tests to TypeScript; package checks must also exercise
  that resolution outside the checkout, with only production dependencies.
- Reviewer evidence Git commands must keep `--no-replace-objects`: replacement
  refs substitute `cat-file` blob output while IDs and object types still match,
  silently defeating pinned-revision evidence. The guard prefix in
  `src/evidence.ts`, the permission resources and system prompt in
  `src/reviewer.ts`, the README allow-list and the tests share that exact
  command string; update them together.
- Keep `@types/json-schema` explicit: the host's transitive `@ai-sdk/provider`
  exposes those types publicly but declares them only as a development dependency.
  Do not weaken library checking or add an ambient-any shim to hide the issue.
- The transitive `protobufjs` postinstall is not needed for the plugin's checks.
  Do not trust blocked dependency scripts merely to silence installation notices.

## Packaging and installation traps

- Preserve each package's root `index.js`. Native absolute-directory loading can silently
  skip a package without it even when `main` or `exports` names another file.
- Ship TypeScript source without install/preparation hooks (`preinstall`, `install`,
  `postinstall`, `prepare`, `prepack`). Their presence makes npm's Git fetcher spawn
  npm even when the hook itself only invokes Bun. OpenCode 2.0.14–2.0.15's compiled
  launcher fails on that path by invoking itself with npm arguments. Run checks
  explicitly before packing; a standalone npm tarball does not prove native Git
  installation works.
- npm 12.0.2 can separately reject inherited `allow-scripts` during Git preparation.
  Preserve the user's script policy when diagnosing installation failures.
- Recover a failed cached installation with `opencode plugin add <same-target>`.
  `plugin update` may fail during its preliminary check instead of reinstalling.
  Re-adding the exact target preserves its config position. Verify active plugin
  status, `/audit` registration, and complete transformed bodies, not just CLI exit.
- When changing package layout, verify the root and `::path:` Git targets against
  the same commit and in dependency order. A successful `plugin add` only proves installation; use the
  native checker to verify activation.

## Changing instructions or adaptations

- Before changing dispatch, check native tool schemas, V2 [agents](https://opencode.ai/docs/agents)
  and [plugins](https://opencode.ai/docs/build/plugins), and matching release source.
  OpenCode 2.6.7 references:
  [catalog](https://github.com/anomalyco/opencode/blob/v2.6.7/packages/core/src/tool/plugin/opencode.ts#L257-L309)
  (substring search, `all`, `next` offsets, exact qualified ID and variant),
  [subagent](https://github.com/anomalyco/opencode/blob/v2.6.7/packages/core/src/tool/plugin/subagent.ts)
  (agent permission before model resolution) and
  [notices](https://github.com/anomalyco/opencode/blob/v2.6.7/packages/core/src/session/subagent-completion.ts)
  (outstanding work, terminal states and no-text sentinel). Recheck these
  assumptions on host upgrades; exercise pagination with a one-result page.
- Check [profile updates](https://github.com/anomalyco/opencode/blob/v2.6.7/packages/core/src/agent.ts),
  [config overrides](https://github.com/anomalyco/opencode/blob/v2.6.7/packages/core/src/config/plugin/agent.ts),
  [inherited permissions](https://github.com/anomalyco/opencode/blob/v2.6.7/packages/core/src/session.ts#L351)
  and [before-hook resolution](https://github.com/anomalyco/opencode/blob/v2.6.7/packages/core/src/tool.ts#L709-L750).
  Exercise the reserved ID as caller and destination, including continuations,
  broadened grants, aliases and Code Mode. Verify that native denials still apply.
- Check both [native catalog forms](https://opencode.ai/docs/tools#execute).
  OpenCode 2.6.7 can [expose tools directly](https://github.com/anomalyco/opencode/blob/v2.6.7/packages/core/src/tool.ts#L622-L646)
  as [namespace_tool](https://github.com/anomalyco/opencode/blob/v2.6.7/packages/core/src/tool/runtime.ts#L406-L408):
  `opencode_models` and Code Mode's `opencode.models` share a lookup contract.
  Never switch forms to retry a denial.
- The shared skill's YAML frontmatter is the single metadata source. OpenCode
  registration strips it and takes `description` from it. Rendered bodies
  must never include frontmatter. Do not duplicate the skill's templates in the
  command or adapters, or trim supplied body bytes while adjusting renderer
  separators.
- Author expected transformed bodies independently of the adapter. Review complete
  golden and snapshot diffs as instructions before changing output hashes.
  Fixture reads strip leading frontmatter and normalize CRLF; native transforms
  receive bodies, not filesystem skill files. Preserve upstream MIT attribution.
- Update diagrams and scripted handoffs alongside surrounding prose. After handoff,
  direct human edits or changes they request require renewed self-review and a
  fresh audit in both authoring skills. Check status and non-clean direction in
  the spec handoff and both plan scripts. Include every slot's outcome and
  every attempt's model, outcome and last reviewed version.
- Preserve the upstream skill path when adapting content. Superpowers 7.1.0's
  builder check resolves `builder-check-prompt.md` relative to that directory;
  it remains a separate stage before writer self-review and the audit.
- When updating authoring stages, keep the stage-only control on the current
  shared workflow: otherwise a question-target failure can hide a stage-loading
  gap. Check short-design builder omission alongside review insertion, and remove
  obsolete operative handoffs rather than merely adding contradictory prose.
  Check both first-reply shortcuts (nothing open and unsolicited proposal beside
  a question): save and review the short design, then question-review the entire
  presentation before requesting approval of that file. Test the authoring
  instructions with shared spec intake and the auditor assignment: the first
  reply can precede size agreement, so mark its review bar provisional.
  Keep explicit opt-out distinct from proposal acceptance. Check HARD-GATE scope against direct
  one-file builds and approval of changes shown whole, not just its exception count.
- Check replay and disposal as well as initial registration. Native `editor.add`
  replaces an existing skill ID, including across transforms; the registry double
  models ordered replay and host-owned disposal, not auditor execution.
- Maintain stage edits in `plugins/superpowers-adversarial-audit/src/superpowers.ts`.
  Check the authoring routes and scripted handoffs in `tests/authoring.test.ts`
  alongside the complete transformations in `tests/superpowers.test.ts`. Keep
  the active-brainstorming menu safeguard even on routes exempt from document
  review.

## Native verification

Record `opencode --version` for every native check. The native `subagent`
tool returns a `sessionID` immediately. Allow for an idle writer turn before
the synthetic `background-result`. A `running` notice can contain an apparent
answer while work remains; join mode can suppress that notice. A follow-up to
a running child joins the current run. Wait without polling or prompting.
Confirm the terminal notice matches the session **and pending round** (no
round field), read all pages, and check continuation uses the same session
and model. A terminal no-text sentinel alone carries no assessment.

The controller owns fresh-context interpretation, live child sessions and
human-interaction exercises. Keep interpretation separate from registry checks
and observed end-to-end execution. Delegated workers must not duplicate those
runs or infer model obedience from snapshots.
Read complete native results, following pagination and truncated-output references.
Command text displayed by a UI is not evidence that command expansion or dispatch
occurred. Keep the current live acceptance limit in README rather than copying
scenario histories into these instructions.

For interpretation checks, supply complete rendered bodies and synthetic facts
in fresh contexts. Compare agent denial in a nested question (also blocks paused
follow-ups) with model failure (local). Contrast a failed last call with ordinary
exhaustion. Inspect the entire substitute prompt for leaked history, and verify
that a reused model with the same finding ID has separate sessions, budgets and
dispositions. Check carried disputes against verified fixes and proven false
positives, including in fresh audits. Test edits before a failed final slot:
the last completed slot determines the baseline, or none if no slot completed.

For isolated checks, OpenCode discovers configuration above the repository root;
a fake HOME alone is insufficient. Isolate ancestor configuration, HOME, XDG, and
temporary/cache roots. With a read-only bubblewrap root, use existing mount targets
and `--dev-bind /dev /dev` so Bun can read `/dev/urandom`.

In live OpenCode checks, a plugin listed in the user's global configuration (such as
the GitHub-installed audit plugin) wins over a project-local package of the same
plugin, so the writer silently gets the old skill. Isolate the configuration with
`XDG_CONFIG_HOME=<directory containing opencode/opencode.jsonc>` and
`opencode run --standalone`; this keeps the user's authorization and data.

Load `tests/native/check-plugin.ts` **last**, as a package directory rather than a
standalone configured file:

```sh
bun build tests/native/check-plugin.ts --target bun --outfile <directory>/index.js
```

Give that directory a `package.json` with `"type": "module"` and
`"main": "./index.js"`. Set `AUDIT_CHECK_OUTPUT` and `AUDIT_CHECK_EXPECTATIONS` to
external JSON paths. Expectations contain `bodies` (skill IDs mapped to full expected
text, or null for absence), `paths` (the same IDs mapped to independently supplied
exact native skill paths, or null for absence), `statuses` (expected lines in
the shared skill), and `reviewer` (independent literal `id`, `description`,
`system`, `mode`, `hidden` and ordered `permissions`). The checker also requires
no preferred reviewer model, and rejects a native shared skill whose body lacks
the configuration block or registry marker, so an incomplete expectation cannot
validate a broken registration. Include the complete shared audit skill in `bodies` and `paths`,
including its expected configuration block; status lines alone cannot verify
configuration. The checker rejects omitted, null, or blank shared-skill body/path
expectations. Cover a string-form plugin entry with default options as well as
configured slots with literal expected nested arrays, both alone and integrated.
Every native-check expectation must list both adapted skill IDs in `bodies`
and `paths`, or `null` for verified absence: the checker requires them
unconditionally, so a base-only run verifies that neither adapted skill is
registered, and it validates only the IDs you list — the shared skill's
status lines do not prove their registration.
Pin upstream paths, not just relative helper availability:
the builder prompt resolves relative to the preserved brainstorming skill path.
Remove any old result before launching so a skipped checker cannot pass on stale
evidence. Require fresh `ok: true` output; the checker compares complete bodies,
paths, reviewer profile and three agent/skill/command reloads. A missing shared
asset instead requires a visible load error and no successful checker result.
Check the current server log for the load failure; the CLI may only report an
unavailable model.

A bounded `opencode run --standalone --model fixture/unavailable 'Load the configured plugins'`
initializes plugins before failing with `Model unavailable` on OpenCode 2.6.7.
For no-model checks, deny `provider.use` for `*`, use an empty environment, and
disable external networking. On macOS, the standalone host needs loopback bind
and traffic for its local server; denying all `network*` without that exception
fails before plugins initialize. Keep external networking denied. Set the process
working directory rather than passing `run --dir`, which OpenCode 2.2.1 rejects.
The expected CLI failure alone proves nothing: inspect the
checker result. Retain credential-free evidence for live verification, then remove
disposable databases, caches, and unpacked installs. Never ship test fixtures in
either npm package.

For scripted native sessions, handle auxiliary title generation separately.
The launch acknowledgement quotes `background-result`; require the actual
terminal message with the matching session and pending round before continuing.
Check both the permission request resource and the reply without `--auto`.
The visible error may be `Permission denied: subagent` even when the tool
source wraps it as `Subagent denied`. Exercise noninteractive rejection of
both `subagent` and `shell`: the same feedback can replace the message in
both cases. Match the approval to its operation. Depth limits may hide the tool entirely.
For long reads compare returned ranges and content with the source; a read
past EOF can return the last page again.
