# Working on this project

## Scope and durable documentation

Read [README.md](README.md) for user behavior and [DESIGN.md](DESIGN.md) for
architectural boundaries. The shared audit skill is the workflow source of truth.
Preserve writer-led review, ordinary host-native auditor calls (a native subagent
call in OpenCode, `opencode run` from the Bash tool in Claude Code), self-review,
and human approval. Historical process plans are not requirements for a custom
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
  dependencies, and need a populated dependency cache or registry access.
- Refresh dependency resolution once at task start, then keep it stable through
  verification. To refresh direct versions, use `bun add zod@latest yaml@latest` and
  `bun add -d @opencode/plugin@latest typescript@latest @types/bun@latest @types/json-schema@latest`.
  `bun.lock`, `node_modules/`, and tarballs remain untracked.
- `bun run test:claude` validates both manifests and needs the `claude` CLI; it may
  warn about missing icons. The npm `files` lists keep the sibling plugin and
  Claude Code-only assets (`skills/audit`, `references/claude-code.md`, `hooks/`)
  out of the OpenCode packages.
- Use strict NodeNext TypeScript and type-only host imports. Bun resolves the
  `.js` imports in source/tests to TypeScript; package checks must also exercise
  that resolution outside the checkout, with only production dependencies.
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
- Claude Code's `plugin update` compares only the version string: a new commit
  under an unchanged version is reported current and keeps the old cached copy.
  For a changed plugin, bump its `package.json`, `.claude-plugin/plugin.json`,
  and marketplace entry together. Uninstalling to force a refresh clears the
  plugin's saved `pluginConfigs` options.

## Changing instructions or adaptations

- Use native tools and public OpenCode v2 documentation at
  `https://opencode.ai/v2/docs/` for host contracts.
- The shared skill's YAML frontmatter is the single metadata source: Claude Code
  reads it natively, and OpenCode registration strips it and takes `description`
  from it. Rendered bodies must never include frontmatter. Do not duplicate the
  skill's templates in the command or adapters, or trim supplied body bytes while
  adjusting renderer separators.
- Author expected transformed bodies independently of the adapter. Review complete
  golden and snapshot diffs as instructions before changing output hashes.
  Fixture reads strip leading frontmatter and normalize CRLF; native transforms
  receive bodies, not filesystem skill files. Preserve upstream MIT attribution.
- Update diagrams and scripted handoffs alongside surrounding prose. After handoff,
  direct human edits or changes they request require renewed self-review and a
  fresh audit in both authoring skills.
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
- Change a stage in both hosts together: in `plugins/superpowers-adversarial-audit/`,
  the OpenCode edit pairs are in `src/superpowers.ts` and the Claude Code amendments
  in `hooks/`.
  `tests/stage-parity.test.ts` holds both to the same stage strings. Review each
  amendment as instructions beside the upstream skill: its "supersedes" quotes must
  name real upstream steps, so recheck them on every Superpowers release.
  Route assertions must match operative amendment text, not superseded quotations;
  check the active-brainstorming menu safeguard in both hosts even on routes exempt
  from document review.

## Claude Code host traps

- Claude Code exposes no skill body or path to hooks and cannot rewrite another
  plugin's skill, so the add-on adds context beside loads. A Skill-tool load
  fires PostToolUse with a fully qualified `tool_input.skill`
  (`superpowers:writing-plans`, `adversarial-audit:adversarial-audit`). `Skill(...)`
  and `Skill(skill:...)` filters did not match in Claude Code 2.1.332; route on the
  hook input. A typed slash command fires UserPromptExpansion instead, never
  PostToolUse, with `command_name`
  qualified even when typed bare. SessionStart input carries `source`.
  The hook reads fields by key path (`tool_input.skill`), never by bare key name: other
  objects in the input, such as `tool_response`, can carry a key of the same name.
- Bare `/audit` resolves only for the skill form (`skills/audit/SKILL.md` with
  `disable-model-invocation: true`), not a legacy `commands/audit.md`. Its body must
  name `adversarial-audit:adversarial-audit`; referring to the plugin without the
  qualified name led models to reload the `audit` command instead.
- `userConfig` values reach hooks as `CLAUDE_PLUGIN_OPTION_<KEY uppercased>`: a
  `multiple` list comma-joined in entry order (repeated `reviewers` writers form a chain), a number as its decimal string. Unset options are not
  exported at all, even with a manifest `default`, so `hooks/audit-context` applies
  defaults. For a `--plugin-dir` probe, pass options with
  `--settings '{"pluginConfigs":{"adversarial-audit@inline":{"options":{…}}}}'`.
- Claude Code reads only `hookSpecificOutput.additionalContext` with the firing
  `hookEventName`, capped at 10,000 characters, and only from a `hooks.json` with a
  top-level `hooks` wrapper. Keep the hook's 10,000-byte guard on decoded context,
  before JSON transport escaping; oversized settings or assets produce a complete
  correction notice. Frame added context as this plugin's workflow material:
  text that reads like an injection is ignored. Quote `${CLAUDE_PLUGIN_ROOT}` in hook
  commands; `${CLAUDE_PLUGIN_ROOT}` is not set in the writer's Bash tool calls.
- Both hooks must exit 0 on every path: a failing UserPromptExpansion hook can
  block the authoring command. Keep them to POSIX `sh` and stock utilities, committed
  with mode 755. `/bin/sh` may be bash locally, so run `AUDIT_HOOK_SHELL=dash
  bun test tests/hook.test.ts` after changing them. Keep the hook input, content, and
  option values in pipes and awk: dash 0.5.13 in the C locale corrupts non-ASCII
  bytes on assignment (it inserts `0x81` escape bytes), and typed prompts carry the
  user's own text. C-locale `[[:space:]]` is ASCII-only; keep complete UTF-8
  whitespace matches aligned with ECMAScript's `\s`/`trim` through the shared
  configuration vectors.
- `opencode run` waits for end of input on a non-terminal stdin, and Claude Code's
  Bash stdin may never close, so a run without `< /dev/null` can stall before creating
  its session. Redirect it in every shipped, test, and probe command.
- `opencode run -s` creates a session for a new `ses`-prefixed ID and continues an
  existing one; the default output format prints only the reply, not the session ID.
  Dispatch in the background with an explicit Bash `timeout: 1860000`, allowing
  the 30-minute shell limit to expire first. Unattended text-prompt `claude -p`
  runs otherwise stop background commands after 10 minutes; backgrounding alone
  does not remove that limit. A host stop need not return shell exit 124 or 142:
  inspect delivery through session export before considering a resend.
- CLI exit 0 and nonempty output do not establish a completed assessment. Check the
  session export even on the ordinary reply path. OpenCode 2.2.5 CLI exports are
  top-level `info`/`messages`, not the HTTP route's `data` wrapper; tool-call messages
  have `time.completed` too. Require the final assistant message's normal `stop`
  finish, a following `idle` record with `outcome: "succeeded"`, settled tool
  `state.status` (`completed` or `error`; both still say `executed: false`), no
  message errors, and a complete answer. A settled tool `error` (such as a missing
  path) is routine, and auditors recover from it: weigh recovery and stated coverage
  rather than rejecting the round, so the summary keeps each errored call's name,
  input, and message. A missing `idle` refuses the round; it does not prove the
  auditor is still running. Unknown metadata requires clarification. Keep
  export reads and waiting distinct from counted format repair; a killed client does
  not prove the host-owned auditor stopped, and it sends no completion notice.
- `opencode session export` (2.2.5) to a pipe silently truncates large exports at
  a varying 64 KiB multiple with exit 0; a file redirection is complete. Export to a
  file, and treat a `jq` parse error as an incomplete export. The every-round
  export summary uses `jq` so bulky tool output stays out of the writer's context;
  the hook tests run the reference's `jq` command against
  `tests/fixtures/opencode-2.2.5-export.json` and need `jq` installed. Keep the
  fixture's shape in step with real exports when OpenCode changes it.
- The reference shares the hook's 10,000-byte budget with rendered `reviewers`
  mappings (about 160 bytes per writer with three reviewers). A hook test requires
  six writers' chains plus an artifact directory to fit within 9,500 bytes; shorten
  the reference rather than relaxing it.
- A non-interactive `opencode run` auto-rejects an OpenCode `ask` permission (stderr
  "auto-rejecting"); the tool call fails and the model continues, so `ask` needs no
  user configuration. An apparent hang on one is the stdin stall above. Rejection
  blocks only that tool call: a live probe's auditor read the rejected file through
  its shell, so keeping credentials out of review stays an instruction.
- Claude Code permission rules prompt for or block command substitution and output
  redirections, especially into an artifact directory outside the project. The
  dispatch therefore attaches the round prompt with `opencode run -f` (which reads
  files outside the project) instead of substituting it, and the reference gives a
  fallback for denied redirections: the writer saves the reply or session export
  with its Write tool. Read complete output before checking delivery; a failed
  evidence save is not evidence that the auditor never received the prompt.

## Native verification

OpenCode 2.4.2's native `subagent` tool returns a `sessionID` immediately and
delivers the result as a synthetic `background-result` that wakes the writer.
Allow for an idle writer turn between dispatch and that notice. The dispatch
tool completing is not an auditor completion check; confirm the matching notice
and report, and check continuation uses the same child session.

The controller owns live child sessions and human-interaction exercises. Delegated
workers must not duplicate those runs or infer model obedience from snapshots.
Read complete native results, following pagination and truncated-output references.
Command text displayed by a UI is not evidence that command expansion or dispatch
occurred. Keep the current live acceptance limit in README rather than copying
scenario histories into these instructions.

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
exact native skill paths, or null for absence), and `statuses` (expected lines in
the shared skill). Include the complete shared audit skill in `bodies` and `paths`,
including its expected configuration block; status lines alone cannot verify
configuration. The checker rejects omitted, null, or blank shared-skill body/path
expectations. Cover a string-form plugin entry with default options as well as
configured options. Pin upstream paths, not just relative helper availability:
the builder prompt resolves relative to the preserved brainstorming skill path.
Remove any old result before launching so a skipped checker cannot pass on stale
evidence. Require fresh `ok: true` output; the checker compares complete bodies,
paths, and three skill/command reloads. A missing shared asset instead requires a
visible load error and no successful checker result.

A bounded `opencode run --standalone --model fixture/unavailable 'Load the configured plugins'`
initializes plugins before failing with `Model unavailable` on OpenCode 2.4.2.
For no-model checks, deny `provider.use` for `*`, use an empty environment, and
disable external networking. On macOS, the standalone host needs loopback bind
and traffic for its local server; denying all `network*` without that exception
fails before plugins initialize. Keep external networking denied. Set the process
working directory rather than passing `run --dir`, which OpenCode 2.2.1 rejects.
The expected CLI failure alone proves nothing: inspect the
checker result. Retain credential-free evidence for live verification, then remove
disposable databases, caches, and unpacked installs. Never ship test fixtures in
the npm package (`files` lists only runtime paths). A Claude Code install is a copy
of the whole repository, so it contains `tests/fixtures`; that is accepted.
