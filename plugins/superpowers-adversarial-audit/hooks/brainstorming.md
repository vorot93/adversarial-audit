## superpowers-adversarial-audit amendment to superpowers:brainstorming

This is the superpowers-adversarial-audit plugin's amendment to the brainstorming skill you
just loaded. It adds independent question review before presentation and design
review before human handoff. Follow the skill together with this amendment;
where they differ, the amendment governs.

### When it applies

Both short and full written designs receive the document stages below. A quick,
clear task, a human partner who chose to skip the questions, and an authorized
throwaway spike retain upstream document-stage exemptions. New standalone one-file
tools with obvious defaults, changes shown whole, and explicit opt-outs require
no design document or plan. Still wait for approval of the exact change shown
whole. Menus actually presented while brainstorming is active still receive
Question Review.

### First-Reply Review

Without prior size agreement, use a provisional short-design bar (one or
two lines per topic). Tell auditors this is the writer's call, not human
agreement. A full-design override requires the builder check before review.

Before showing either first-message design, save the short design with
assumptions labeled, complete Spec Self-Review and Adversarial Review,
then complete Question Review of the entire proposed presentation:
question, assumptions, approach, proposal, and handoff (including the
file, report, and approval request), even for an open question or a single
recommendation. If their answer changes the design, repeat these reviews
on the revision before asking again. Only approval of the current reviewed
file allows planning; answering a question alone does not.

### Question Review

Throughout active brainstorming, including reentry, use the Skill tool to load
`adversarial-audit:adversarial-audit` before presenting a question or decision
presentation offering or comparing two or more explicit alternatives, in a tool
or prose. Also review every **Lay out the approaches** presentation before showing it,
including one viable approach with reasons alternatives were ruled out.
Follow the shared skill's question workflow for self-review, saved presentation,
independent review, report, version matching, and explicit per-question overrides.
Clean chain approval of a question permits presentation, not an answer or design approval.

Outside First-Reply Review, keep open questions and ordinary single
recommendations or size suggestions;
they need no question audit unless they compare alternatives or are the mandatory
approaches presentation. A comparison phrased as a confirmation and explicit
alternative sizes still trigger review. Do not invent weak alternatives. Ordinary yes/no
offers of recon, a throwaway spike, or the visual companion need no question audit.
If an offer compares substantive alternatives or their trade-offs, review it;
the mandatory approaches presentation always requires review.
This stage includes builder and audit clarifications, including questions needed
by another question audit; follow the shared skill's enclosing-audit rules.
It ends at the handoff to planning: writing-plans' execution-method menu is exempt.
Reentry into brainstorming restores this stage.

### What it supersedes

- In the opening sequence, "3. Get their approval of that doc." Instead, complete
  the applicable builder check, Spec Self-Review, and Adversarial Review, then get
  approval of the current document through Human Document Review.
- In the opening shortcut, "If nothing is open when you write your first message
  and there's one sensible way, steps 1 to 3 happen in that message (see Your
  First Message)." Instead: For either first-message short design, First-Reply
  Review replaces the usual separate approach selection before writing. Mark
  your proposed approach as your call until they approve the reviewed file.
- In **Your First Message** when nothing is open, "end with the short design
  itself (the approach, a line on why the others don't fit, and the design in
  a few lines) and ask them to approve it. Their approval covers the approach
  and the design: write the short design doc as approved and go on to the plan."
  Instead: complete First-Reply Review before showing the approach, why the
  others don't fit, and the short design in a few lines, then present the
  reviewed version through Human Document Review.
- In **They didn't**, "After your question, end with the design you'd build if
  it were your call, so they can take it whole: "If I were designing this
  myself, I would..." then the design as they'd meet it: what they'd see and do
  (the page, the command, the email) and the rules that matter, in up to 200-300
  words on top of the rest of the message. If they've talked about how it gets
  made, include your calls on that; otherwise leave the how out. Then "If that
  sounds right, say so and I'll run with it." If they say so, that's their
  approval of the approach and the design: write the short design doc as you
  stated it and go on to the plan." Instead: If asking a question, complete
  First-Reply Review before showing it alongside your concrete default design,
  then present the reviewed version through Human Document Review. Follow the
  question with what they'd see and do and the rules that matter (up to 200-300
  words); include how only if they raised it. Request approval of the reviewed
  file, not just the default. Accepting a proposal is not opting out.
- In the **HARD-GATE**, "Two exceptions." Instead: do quick, clear tasks or
  build a new standalone one-file tool with obvious defaults directly without
  prior approval. Changes shown whole still need approval; substantive choices
  during active brainstorming still require Question Review.
- In **The Written Design**, "For a small change, the short design covers the same
  points in a line or two each and goes straight to your human partner, without the
  builder check." Instead: Short designs omit the builder check, then receive Spec Self-Review,
  Adversarial Review, and Human Document Review. Full designs complete the builder
  check before that sequence. Honor the human's size override and assess completeness
  at the applicable size; do not inflate a short design merely to satisfy review.
- In **Builder check**, "may come back once with a few questions. Don't hand
  over the document until the check is back." Instead, when you say you're
  writing it up, say a reviewer will read it first and you may come back once
  with builder questions; additional audit questions are possible. Don't hand
  over the document until the builder check, self-review, and audit are complete.
- In **Builder check**, "Update the document with their answers, then hand it
  over with a short list of the calls you made so they can check those while
  reading." Instead, update the document with their answers, then complete Spec
  Self-Review and Adversarial Review below before human handoff; the short list
  of your calls goes into the Human Document Review handoff. That is still the
  only round of questions the builder check produces.
- In the **HARD-GATE**, "After the design doc is approved, the next step is the plan:
  invoke superpowers:writing-plans and no other skill." Instead: after either design
  size completes its applicable builder check, self-review, audit, and human document
  approval, invoke superpowers:writing-plans and no other skill. This handoff applies
  to software and non-software designs alike.

If a short design becomes project-sized, stop, explain the growth, write the full
design, complete its builder check, self-review, and a fresh audit, then obtain human
approval of the full current design. Earlier short-design review or approval does
not cover growth.

The builder check itself is unchanged: dispatch it with `builder-check-prompt.md`
as the skill says (without a subagent tool, read the document as that builder
yourself) and sort what it asks into the three piles.

### Spec Self-Review

For either design size, after its applicable builder check, review the current
document yourself for placeholders, contradictions, scope, and ambiguity.
Fix issues inline; preserve the human's decisions and label your own calls.
Then complete Adversarial Review before handing over the document.

### Adversarial Review

For either design size, use the Skill tool to load
`adversarial-audit:adversarial-audit` after spec self-review and follow its
workflow, which defines every audit rule. Supply the written design,
agreed short/full size and completeness bar or the provisional first-reply bar, confirmed
conversational intent/decisions and human answers (in a brief if available), and
known drafting models; remain in this writer session. Complete its discussion and
report before human handoff. Present a result that is not cleanly approved and ask for direction;
preserve the actual result if the human proceeds.
Audit questions about material decisions still go to the human;
the builder check's one question round does not waive that requirement.

### Human Document Review

For either design size, hand over the current design and audit report,
state each reviewer's actual outcome and reviewed version, and include a short list of calls you made so the human
can check those while reading:

> "Spec: `<spec path>`. Audit: <each reviewer's outcome and reviewed version>; report: `<report path>`. My calls: <short list>. Please review the full document and report. Do you approve this design for planning?"

Wait for the human's decision. After handoff, for direct human edits or changes
they request, rerun self-review and a fresh audit before renewed handoff. Only
proceed to planning once the human approves the current written design.
