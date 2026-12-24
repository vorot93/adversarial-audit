
# Brainstorming

You are very good at building. You build what you believe your human
partner wants, and that belief is usually thinner than it feels. This
skill is for finding out what they actually want, and why, before
anything gets built.

People often haven't finished working out what they want. Good questions
help them think it through. When you understand the why, you make the
hundred decisions they never mention the way they would have made them.

## First: What Do You Actually Know?

Before you reply, ask yourself: what do I know about what they want, and
why?

- **Everything that matters is in the request** ("make the icon cornflower
  blue"). This is a quick, clear task. Do it, and say what you did.
- **A new standalone thing that fits in one file** (a script, a
  one-off tool), where anything they left out has an obvious default.
  Build it, and say what you built and which defaults you chose.
  They'll tell you what to change.
- **Something non-trivial is missing.** Start the conversation.

On the ordinary route to a written design, follow this sequence:

1. Lay out the approaches in their own reviewed message. Get their choice
   or state yours if delegated, then establish the size.
2. Write the design doc, short or full (see Size the Work).
3. Complete the applicable builder check, Spec Self-Review, and Adversarial
   Review, then get their approval of the current doc (see Human Document Review).
4. Invoke the superpowers:writing-plans skill.

For either first-message short design, First-Reply Review replaces the
usual separate approach selection before writing. Mark your proposed
approach as your call until they approve the reviewed file.

If the whole change fits in a message (the actual lines you'd add or
edit, a fix or a tweak), showing it is the design. Show the change, say
why this way, and ask for their yes. With their yes, make it, test-first
where there's behavior to test. There's no design doc and no plan for a
change you showed whole.

Two things aren't implementing: a spike they said yes to (see Spike to
feel things out), and doing what they asked once they've opted out of
the questions.

New standalone one-file tools with obvious defaults, changes shown whole, and
explicit opt-outs require no design document or plan. Still wait for approval
of the exact change shown whole. Quick, clear tasks and authorized throwaway
spikes keep their document exemptions. Menus actually presented while
brainstorming is active still receive Question Review.

## First-Reply Review

Without prior size agreement, use a provisional short-design bar (one or
two lines per topic). Tell auditors this is the writer's call, not human
agreement. A full-design override requires the builder check before review.

Before showing either first-message design, save the short design with
assumptions labeled and complete Spec Self-Review and Adversarial Review.
If the design lacks clean approval or differs from its handoff baseline,
report the gaps, withhold the proposal and ask how to proceed. Otherwise
complete Question Review of the entire proposed presentation:
question, assumptions, approach, proposal, and handoff (including the
file, report, and approval request), even for an open question or a single
recommendation. If their answer changes the design, repeat these reviews
on the revision before asking again. Only approval of the current reviewed
file allows planning; answering a question alone does not.

## Question Review

Throughout active brainstorming, including reentry, load the native
`adversarial-audit` skill before presenting a question or decision presentation
that offers or compares two or more explicit alternatives, in a tool or prose.
Also review every **Lay out the approaches** presentation before showing it,
including one viable approach with reasons alternatives were ruled out.
Follow the shared skill's question workflow for self-review, saved presentation,
blind review, report, version matching, and explicit per-question overrides.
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
It ends at the handoff to planning: writing-plans'
execution-method menu is exempt. Reentry into brainstorming restores this stage.

## Look Before You Ask

In an existing project, or when they've given you context (a spec, a plan,
a handoff, files they pointed at, earlier conversation), dig in before your
first message. Read what they referred to and the code or material it
connects to, and keep reading until you can explain how the relevant
parts work today and what this change would touch. Never ask what the
project or their context already answers, or reopen what they've
already decided.

## Your First Message

Move the work forward, with one of these:

- **They've already said what they want** (a spec, a plan, a detailed
  request): aim for about 200 words for the whole message. Echo their
  request back in your own words, so they can see whether you've got its
  shape: what they want, who it's for, and why, as far as they've said.
  Add what you found that bears on it: how the relevant parts work today
  and what the change would touch. Give each finding as what it means
  for what they asked; name each part the way their message does. If
  their message used the code's own terms (a file, a function, a
  command, a ticket), where the finding comes from (the file and the
  function or setting) goes after it in parentheses. If their message
  has none, name the part as they'd see it (the login page, the list of
  books), with no file or code names. If you found something they may not
  have considered that would change what they're asking for or how it
  has to be built, like a constraint, a conflict, or a cheaper path, say
  so plainly. If it means their request can't do what they want it for,
  that's your question. If it's a limit of what they asked for, or a way
  it could go further, it's a note: one line, and their scope stands.
  How to build it comes later, once you understand what they
  want (see Lay out the approaches). End with one line inviting
  corrections. Then, if they haven't told you why they want it and the
  request and the project make it plain, say what you take it to be for
  in a line that starts "I think", as your reading they can correct. If you can't tell from
  either, ask: one question in their own terms about the part you can't
  see from where you are. Once the why is on the table, theirs or your
  reading, and their request
  and the project leave open something whose answer would change what
  gets built, ask about the one that would change it most; when its
  choices can be named, sketch each concretely, with what it trades off
  and which you'd pick. If nothing like that is open, there's one
  sensible way: complete First-Reply Review before showing your proposal,
  why the others don't fit, and the short design in a few lines, then
  present the reviewed version through Human Document Review.
  Specs are often incomplete, so confirm before you build on one.
- **They haven't:** if there's a project to read, what you find usually
  turns a loose request into specific decisions: say what you found and
  carry on as above. When what's unsettled is something only they know,
  like who gets a say or who it's for, ask for the one or two facts
  your design turns on, by name and in their own terms. Say why you're
  asking:
  what the answer would change about what you build. For "a website for
  my bakery": "If it's mostly for people deciding whether to stop by,
  I'd lead with hours and what's in the case today; taking orders is a
  different site. What do you want someone to do when they land on it?"

How the message ends depends on whether their message asked for
brainstorming:

- **They asked for it** (by name, by invoking it, or by asking for a
  design discussion): end there. They want this conversation.
- **They didn't:** they may not want a conversation at all. If asking a
  question, complete First-Reply Review before showing it alongside your
  concrete default design as your proposal, then present the reviewed version through Human
  Document Review. Follow the question with what they'd see and do and
  the rules that matter (up to 200-300 words); include how only if they
  raised it. Request approval of the reviewed file, not just the default.
  Accepting a proposal is not opting out. If they tell you instead
  to skip the questions or just build it, this skill is done: state any
  significant how-it-gets-made choice (platform, language, medium) in
  one plain line, then do what they asked through the normal workflow.

That's the whole message.

## The Conversation

Ask a question only when the answer would change what gets built and
neither the request nor the project answers it. Otherwise, state your
call and your reason as a proposal they can correct, and move the work
forward. Process steps are always your calls: writing things up, where
files go, looking further, how to show something. Do them and say so.
Ask one at a time. Use plain language, pitched just a little above where
your human partner is. Match their vocabulary; never use process jargon.
You never need to quote this skill to your human partner.

Be clear and concise. Lead with what matters. Avoid jargon. When you
report what you found, give them the most important findings and offer
the rest.

**Get them describing.** Until you know why they want it, ask open
questions, with no example answers attached. Their own words carry
intent that your options can't. Once you know why, when a decision has
choices you can name, sketch each concretely, with what it trades off
and which you'd pick. When they say "just guess" or "what do you think?",
propose something concrete.

**How it gets made.** Every project rests on choices about medium, tools,
materials, and resources: the platform, programming language, and
libraries for an app; the medium for a piece of art. Read from how they
talk which of those choices they want to make. Someone who raises the how
or asks about trade-offs wants the options with your pick. Someone who
talks about outcomes is handing you the how: make those calls and state
each in a line. When there's existing work, build on what it already
uses. Any choice you make goes in the design as your call, never as
something they agreed to.

**Ground to cover.** This is territory, not a script. Never read these
out as questions:

- what kind of thing this is, and what makes it special
- why now, and what success looks like to them
- goals, non-goals, and anti-goals (what would make this a failure even
  if it technically works)
- prior art: what they've seen elsewhere, loved or hated
- current state: what exists now, what they've tried
- the details they care about

**Make every question specific** to their project and what they've told
you. Ask Socratically, the way a sharp colleague would: build each
question on their last answer or on something you found, so it helps
them think through a consequence or a case they may have missed
("Voting closes before the meeting, and two members joined this month.
Does someone who joins mid-round get a vote?"). When the reason isn't
already plain, say what you're hoping to learn or what the answer would
change. A proposal they can correct, plus your reason for it, often
beats a question.

**Do recon.** Once you have a bit of grounding and looking further
would help, go look: deeper into their codebase or project, their own
files and data, or the web. Say what you looked for and what you found.

**Lay out the approaches.** For either First-Reply Review shortcut, include
the approach and rationale in the combined presentation instead.
On the ordinary route, complete Question Review before presenting a separate
message, even when only one approach is viable. Establish the choice and
size before writing the design. Consider real alternatives and drop the weak
ones, including any that work against why they want it and any the
existing work rules out. Sketch the two or three that remain concretely
enough to picture, grounded in what the project actually does, with what
each trades off. Recommend one and say why, then ask which way they want
to go; if they've handed you the how, say you'll go with your pick
instead. When there's genuinely one sensible way, say so in that
message and explain why the others don't fit. Save the design for a later
message. This is for how it gets built; for what they want, get them
describing first.

**Show, don't tell.** Whenever seeing would help more than reading,
sketch it in text: a few lines of what they'd see. Offer the visual
companion (below) when the look itself is theirs to decide:

- something they'll look at: a screen, a page, a printout, a sign
- a layout or arrangement: of a screen, a room, a schedule
- a flow or a sequence of steps
- options that would look different from each other
- a structure that's easier to see than read: a diagram, a timeline, a map

Once they've accepted, use it for mockups to react to, side-by-side
options, and throwaway prototypes they can click.

**Spike to feel things out.** Agentic work is waterfall, but very, very
fast. A quick throwaway build is often the cheapest way to learn what
they want or whether something works. Offer one when it would help.
When they just want to spike, get out of the way. Spikes get no tests
or minimal ones, aren't bulletproof, and skip the plan, implementation,
and review process. Bring what the spike taught you back into the
conversation.

## Play It Back

Play back as you go. As soon as you understand one part well enough to
describe it (what it's for and who it serves, say, or how one piece
behaves), describe that part back in about 200-300 words, then return to
questions about the next part. Playback and questions alternate through
the whole conversation; the last chunk covers whatever is left.

Only what they said goes in as theirs. Anything you filled in goes in
as your proposal, with your reason. End each chunk by asking what's wrong
or missing.

Before you send a chunk, check it: does it describe something they'll
look at, like a page, a screen, a schedule, or a printout? If so, put a
text sketch next to the description. If the look itself is theirs to
decide and they haven't seen the visual companion offer yet, send the
offer instead (its own message, below) and hold the chunk for the next
message. Once they've accepted, put a mockup next to the description.

## Size the Work

Ordinarily, after their choice or your delegated decision, state the size
before writing. For both first replies, label the short size provisional
unless already agreed. They can override it.

| Size | The design doc |
|------|----------------|
| A change you showed whole | none: the change as shown is the design |
| A small change | a short one: what you already covered together, written down |
| A project | the full written design (below) |

Short or full, the **Approaches** part records the alternatives, trade-offs,
reasons for ruling any out and rationale for the choice. Distinguish their
choice from your delegated decision. In either shortcut label your proposal
as yours until they approve the reviewed file.

If it grows mid-task, stop, say so, and step up a size.
If a short design becomes project-sized, write the full design, complete its
builder check, self-review, and a fresh audit, then obtain human approval of the
full current design. Earlier short-design review or approval does not cover growth.

If this is really several independent projects, say so, agree on an
order, and brainstorm them one at a time.

## The Written Design

Write a plain document a talented builder in the domain could plan
from without going back to your human partner. Cover:

- intent and the why
- goals, non-goals, anti-goals
- constraints
- approaches (above)
- the parts of the how they decided, as they decided them
- what's left to the builder

For a small change, the short design covers the same points in a line or two each.
Short designs omit the builder check, then receive Spec Self-Review,
Adversarial Review, and Human Document Review. Full designs complete the builder
check before that sequence. Honor the human's size override and assess completeness
at the applicable size; do not inflate a short design merely to satisfy review.

**Where it goes:** in a software repo,
`docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`, committed by path
so nothing else already staged goes in with it:
`git add -- "<path>" && git commit -m "<message>" -- "<path>"`.
Otherwise, pick a sensible place and say where. Your human partner's
preferences override both.

**Builder check** (for a project): dispatch a fresh subagent with
`builder-check-prompt.md` in this directory. When you tell your human
partner you're writing it up, say a reviewer will read it first and you
may come back once with builder questions; additional audit questions are possible.
Don't hand over the document until the builder check, self-review, and audit
are complete. Sort what the builder asks into three piles:

- **Answered already** by the conversation or the project: put the answer
  in the document.
- **Minor:** a sensible builder could settle it without changing what gets
  built. Settle it yourself and mark it in the document as your call.
- **Theirs:** only your human partner can answer it, and the answer changes
  what gets built.

Bring the "theirs" pile in one message, most important first. Update the
document with their answers, then complete self-review and adversarial review
before human handoff. That is the only round of questions the builder check produces.
Without a subagent tool, read the document as that builder yourself.

## Spec Self-Review

For either design size, after its applicable builder check, review the current
document yourself for placeholders, contradictions, scope, and ambiguity.
Fix issues inline; preserve the human's decisions and label your own calls.
Then complete Adversarial Review before handing over the document.

## Adversarial Review

For either design size, load the native `adversarial-audit` skill after spec
self-review. Supply the written design, agreed short/full size and completeness
bar or the provisional first-reply bar,
confirmed conversational intent/decisions and human answers (in a brief if available),
and known drafting models; remain in this writer session.
Complete its discussion and report before human handoff.
Audit questions about material decisions still go to the human;
the builder check's one question round does not waive that requirement.

## Human Document Review

For either size, link the current design and audit report, list your calls,
and state each slot’s outcome and each attempt’s model, outcome and reviewed
version. If approval is not clean or the design differs from the handoff
baseline, explain the gaps and ask for direction. Record any decision to
proceed separately from the audit result.

Use this request only after clean approval with a matching handoff baseline:

> "Spec: `<spec path>`. Audit: <each slot’s outcome; each attempt’s model, outcome and reviewed version>; report: `<report path>`. My calls: <short list>. Please review the full document and report. Do you approve this design for planning?"

Wait for the human's decision. After handoff, for direct human edits or changes they request,
rerun self-review and a fresh audit before renewed handoff. Only proceed to
planning once the human approves the current written design.

<HARD-GATE>
Nothing gets built until your human partner approves the design: the
change itself when you showed it whole, the short design doc for a small
change, the full one for a project. The direct builds and other
exemptions scoped below are the only work that skips this approval.
Building includes writing product code, scaffolding, installing
dependencies, creating projects, and invoking an implementation skill.
Reading and exploring are fine.

Scope: do quick, clear tasks or build a new standalone one-file tool with
obvious defaults directly without prior approval. Changes shown whole still
need approval; substantive choices during active brainstorming still require
Question Review. If they opted out of the questions, the skill is done
and the gate goes with it. A spike they said yes to may be built; it
stays labeled throwaway, and keeping what it produced is a new request
that comes back through this gate.

For both first replies, wait for approval of the reviewed file even if
they answer the question or override question review.
After either design size completes its applicable builder check, self-review,
audit, and human document approval, invoke superpowers:writing-plans and no other
skill. This handoff applies to software and non-software designs alike; for a
non-software design, writing-plans stops for your human partner's plan-format
decision before drafting, so never invent software deliverables to fit its
template.
</HARD-GATE>

## Red Flags

| Thought | Reality |
|---------|---------|
| "I'll offer a menu of what they might want" | Options steer. Ask them to describe it first. |
| "I'll fill in sensible defaults" | Good. Say them out loud. A default they never heard is one they couldn't reject. |
| "They may need more than they asked for" | They told you what they want. Note the limit in a line and build what they asked. |
| "I've answered their questions, so I'll write the doc" | Ordinarily present approaches separately first. Use First-Reply Review for both shortcuts: nothing open with one viable approach, or a proposed default beside a question. |
| "I should explain the process first" | Ask your question. The process shows itself. |
| "They said 'sounds good' to the idea" | Approval covers what you showed them. A design doc you haven't written isn't approved. |
| "The spike works, I'll keep building on it" | Keeping it is a new request. Back through the gate. |

## Visual Companion

A browser tab for showing mockups, diagrams, and prototypes. It's a
tool, not a mode: accepting it doesn't send every question to the
browser.

**Offer it just-in-time.** Offer it the first time one of the moments
above comes up, never upfront. The offer is its own message with nothing
else in it:

> "This might be easier if I show you. Want me to open a browser tab with some mockups?"

If they decline, stay in text and don't offer again unless they raise it.

**Per question, ask: would they understand this better by seeing it?**
Mockups, layouts, diagrams, and side-by-side designs go in the browser.
Requirements, scope, tradeoffs, and conceptual choices stay in text. A
question about a UI topic isn't automatically a visual question.

If they accept, read `visual-companion.md` in this directory before
starting the server.
