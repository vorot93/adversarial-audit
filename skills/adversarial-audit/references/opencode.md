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

Use native `subagent` with `agent: "explore"`, explicit `model` (the exact
authorized reference), a short target-only `description` and the filled
assignment as `prompt`. Omit `sessionID` on each attempt's first call.
For follow-ups supply the same agent, explicit model and returned `sessionID`.
`explore` cannot load skills, edit files or launch subagents; its shell remains
available, so keep the read-only instruction.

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

Identify permission scope by meaning. `Subagent denied: explore` denies the
agent before model resolution. Apply the shared agent-denial rule across all
active and paused targets; no further `explore` calls there. A missing model,
model resolution error or unavailable variant fails only that candidate.
Never retry a known denied action or bypass a host restriction.

### Question presentation

The native `question` tool accepts a `questions` array. Consult its active schema
for every authored field: question text, header, ordered option labels and
descriptions, and `multiple`. OpenCode automatically provides a free-form answer;
do not add a duplicate free-form option. Include that answer mechanism in review
context. Each question in an array is a separate audit target; check all included
versions before sending the call. Prose choices need the same complete presentation
review, including surrounding explanation and recommendation.
