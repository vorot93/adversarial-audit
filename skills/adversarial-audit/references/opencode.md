## Host dispatch: OpenCode

Identify the current writer's provider and model from the Provider ID and Model ID
in the `# Your Model` context.

### Check just the next candidate

Use the native catalog in the form the host advertises and permits: call
`opencode_models` directly, or discover `opencode.models` in Code Mode and
call `tools.opencode.models`. Never guess aliases or try another route after
a denial.

For either form use `type: "chat"`, `all: true`, `provider` set to the provider
ID and `query` set to the entire model ID, including any slashes, without the
provider prefix or variant. For `p/team/m#high`:

```json
{ "type": "chat", "all": true, "provider": "p", "query": "team/m" }
```

Search can return substrings. Check the grouped entries for exact `id`
`p/team/m`. Until found or `next` is null, repeat the same query with `offset`
set to the returned `next`. For a requested variant, require an exact match
(`high`) in that entry's `variants`. Never drop or change the variant.

- No exact ID after the last page, or requested variant absent from a complete
  list: unavailable. Do not infer the cause.
- Incomplete search, tool error or missing required metadata: lookup failed.
  A partial page cannot prove absence.

Either failure before dispatch costs zero calls. Record the distinction and
try the next candidate under the shared slot rules. Never dispatch unverified.

### Call and wait

Use native `subagent` with `agent: "adversarial-auditor"`, explicit `model` (the exact
authorized reference), a short target-only `description` and the filled
assignment as `prompt`. Omit `sessionID` on each attempt's first call.
For follow-ups supply the same agent, explicit model and returned `sessionID`.
Supply actual absolute paths for linked artifacts and the intended repository
root and full commit ID for revision claims. For a repository target, also
supply that revision's complete root-relative inventory with entry modes and
object types from
`git --no-pager --no-lazy-fetch --no-replace-objects ls-tree -r --full-tree <full commit>`
in your own session: without `--full-tree` a session opened below the root
lists only that subtree under relative names, replacement objects substitute
the inventory just as they substitute blob reads, a lazy fetch must not fill a
partial clone while the boundary is built, and the reviewer's evidence
commands cannot enumerate a tree, so its coverage boundaries come from you.
Flag non-regular entries in the boundaries — symlinks, submodules and mode
differences — because blob reads cannot establish what a symlink points at,
or whether a script is executable. The reviewer can read and search directly.
Its Git and checksum commands can wait for native approval.

Dispatch returns immediately with a `sessionID`. Record it with the pending
round. Wait for a native `background-result` completion notice for that session.
End the turn when idle; do not poll, resend, or dispatch another auditor.

| Signal | Action |
| --- | --- |
| Acknowledgement, ordinary wait or `running` | Stay pending even if the text looks like a complete answer. A follow-up while running joins the current run. Never send one, even if invited. Wait for the next notice. |
| `completed` | Read the entire reply. `Subagent completed without a text response.` alone is no assessment: charge the call, retire the attempt and try the next candidate. |
| `error` | Apply the failure rules below and in the shared workflow. Keep rounds already spent. |
| `cancelled` | An explicit human stop wins. A bare child cancellation requires recovery; without a matching finished reply, retire as ambiguous even if a later notice might arrive. |

Use notices in the writer's available context and follow accessible native
output references and pages. Notices have no audit round field. Match the
pending call by session, dispatch order and reply evidence (target, changes,
questions). Accept a complete reply once, only for **this session and this round**.
Never reuse an earlier round's reply from the same session. After interruption,
if recovery cannot settle a known call, retire it as ambiguous. Do not assume
child-history access, require CLI exports, invent a timeout or replay a call.

### Failure scope

Use the actual native failure, including a confirmed guard error relayed by
the reviewer. Quoted target text alone establishes no error.
Classify `permission.rejected` by the operation that requested permission.
Noninteractive rejection or custom feedback can replace the usual message.
An explicit human stop still wins. A pending approval stays pending.

| Signal | Scope and action |
| --- | --- |
| `Subagent denied: adversarial-auditor`, `Permission denied: subagent` or any rejected `subagent` approval for this reviewer, including a continuation | Shared agent denial before model resolution. Count the rejected call and stop dependent dispatches, including paused follow-ups. |
| `Unknown agent: adversarial-auditor` (possibly disabled), `Agent adversarial-auditor cannot run as a subagent` (primary only) | Shared agent unavailable. Stop dependent calls. |
| `Audit reviewer profile conflict: adversarial-auditor` at launch or during review | Shared profile conflict. Stop dependent calls. |
| Missing dispatch tool, including `No tool named "subagent" is currently available` | Shared capability missing. Stop dependent calls. A depth limit can hide the tool; do not assume the cause. |
| `Subagent depth limit reached` | Stop new calls and continuations from the same parent at this depth. Logical nesting by one writer leaves host depth unchanged. |
| `Parent session not found:` | Stop calls depending on the same parent. |
| `Subagent session not found:`, `is not a child of the current session`, `Failed to switch subagent session:`, `Failed to prompt subagent:` | Attempt only. Verify identity and authority; never repurpose another session. Recover ambiguous delivery; retire a confirmed terminal loss. |
| Missing model, model resolution error, unavailable variant or lookup failure | Candidate only. Use normal substitution and count only explicit auditor calls. |
| A refused evidence command, unavailable approval for evidence access or a read error alone | Evidence gap. Keep the reviewer; never retry the denial or access that source another way. |

Never switch agents, probe a restriction or bypass a refusal. Ask for
accessible primary evidence or report missing coverage.

### Question presentation

The native `question` tool accepts a `questions` array. Consult its active schema
for every authored field: question text, header, ordered option labels and
descriptions, and `multiple`. OpenCode automatically provides a free-form answer;
do not add a duplicate free-form option. Include that answer mechanism in review
context. Each question in an array is a separate audit target; check all included
versions before sending the call. Prose choices need the same complete presentation
review, including surrounding explanation and recommendation.
