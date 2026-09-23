## adversarial-audit after compaction

Compaction drops hook-added context. Before dispatching or continuing an audit,
reload `adversarial-audit:adversarial-audit` with the Skill tool
for its dispatch and configuration context. Follow the shared skill's interruption rules:
recover the active question audit and any paused enclosing audit, retaining each
target, session, model, and round count separately, together with unresolved findings.
For each audit also recover its resolved chain, including remaining members; the current
member's session, model, round count, and unresolved findings; and completed members'
outcomes and versions.
Continue the current member's own session; never substitute the parent's or reset a budget.
If identity or progress is missing, recover or ask before dispatch; do not resend a delivered round.
