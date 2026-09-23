## Host dispatch: OpenCode

Identify the current writer's provider and model from the Provider ID and Model ID
in the `# Your Model` context.

Check model availability using `opencode.models`, discovering that native tool
through Code Mode if needed.

Start a native `subagent` call with `agent: "explore"`, explicit `model`, a short
`description`, and the filled auditor assignment as `prompt`. Omit `sessionID` on
each chain member's first call. Pass the same agent, model, and `sessionID` on
that member's follow-ups.

Dispatch runs in the background and returns immediately with a `sessionID`.
Record it with the pending round; the tool acknowledgement is not an assessment.
While the round is pending, do not poll, resend, or dispatch another auditor.
End the turn if there is no other audit work to do. OpenCode wakes the writer
session with a native `background-result` completion notice for that session.
Match it to the pending round before continuing. Read the complete assessment,
following native output references and pages. Receiving or recovering that
assessment does not spend another round.

Use the shared Failed-member rules if dispatch fails, the notice reports failure
or cancellation, or delivery or completion cannot be established after an
interruption. Do not replay an ambiguous dispatch.

`explore` cannot load skills, edit files, or launch subagents; its shell remains
available, so read-only is still an instruction.

### Question presentation

The native `question` tool accepts a `questions` array. Consult its active schema
for every authored field: question text, header, ordered option labels and
descriptions, and `multiple`. OpenCode automatically provides a free-form answer;
do not add a duplicate free-form option. Include that answer mechanism in review
context. Each question in an array is a separate audit target; check all included
versions before sending the call. Prose choices need the same complete presentation
review, including surrounding explanation and recommendation.
