import { createHash } from 'node:crypto';

export type SupportedSkill = 'brainstorming' | 'writing-plans';

export interface SkillAdaptation {
  status: 'integrated' | 'incompatible';
  content: string;
  reason?: string;
}

// Superpowers 7.1.0 bodies live only in attributed tests. Normalize only CRLF.
export const supportedHashes: Record<SupportedSkill, { baseline: string; transformed: string }> = {
  brainstorming: {
    baseline: '1ac507da18e21e32f77f54956ff67c698efa9a309b3475d2b9635d4ea3084758',
    transformed: '6e63f15066f26c41b7fba4174096318f27b84e019c78768a770224e6a8d69e5b',
  },
  'writing-plans': {
    baseline: '288d019457dac86663279fc2f6f7b1213b639b23d7476ef30184b1fe0f89b0b4',
    transformed: 'aa7f783387eca8a041ce609a8d942af655fec3a51782d214342b71d5c815ba5c',
  },
};

const auditStatus = 'Audit: <each slot’s outcome; each attempt’s model, outcome and reviewed version>; report: `<report path>`.';

const edits: Record<SupportedSkill, readonly (readonly [string, string])[]> = {
  brainstorming: [
    [
      'Before you start implementing, you must, in order:\n\n'
        + '1. Lay out the approaches in a message of their own, and have your\n'
        + '   human partner pick one (see Lay out the approaches).',
      'On the ordinary route to a written design, follow this sequence:\n\n'
        + '1. Lay out the approaches in their own reviewed message. Get their choice\n'
        + '   or state yours if delegated, then establish the size.',
    ],
    [
      "If nothing is open when you write your first message and there's one\n"
        + 'sensible way, steps 1 to 3 happen in that message (see Your First\nMessage).',
      'For either first-message short design, First-Reply Review replaces the\n'
        + 'usual separate approach selection before writing. Mark your proposed\n'
        + 'approach as your call until they approve the reviewed file.',
    ],
    [
      'end with the short design itself (the approach, a line on\n'
        + "  why the others don't fit, and the design in a few lines) and ask them\n"
        + '  to approve it. Their approval covers the approach and the design: write\n'
        + '  the short design doc as approved and go on to the plan.',
      'complete First-Reply Review before showing your proposal,\n'
        + "  why the others don't fit, and the short design in a few lines, then\n"
        + '  present the reviewed version through Human Document Review.',
    ],
    [
      'After your\n'
        + "  question, end with the design you'd build if it were your call, so\n"
        + '  they can take it whole: "If I were designing this myself, I would..."\n'
        + "  then the design as they'd meet it: what they'd see and do (the page,\n"
        + '  the command, the email) and the rules that matter, in up to 200-300\n'
        + "  words on top of the rest of the message. If they've talked about how\n"
        + '  it gets made, include your calls on that; otherwise leave the how\n'
        + '  out. Then "If that\n'
        + '  sounds right, say so and I\'ll run with it." If they say so, that\'s\n'
        + '  their approval of the approach and the design: write the short design\n'
        + '  doc as you stated it and go on to the plan.',
      'If asking a\n'
        + '  question, complete First-Reply Review before showing it alongside your\n'
        + '  concrete default design as your proposal, then present the reviewed version through Human\n'
        + "  Document Review. Follow the question with what they'd see and do and\n"
        + '  the rules that matter (up to 200-300 words); include how only if they\n'
        + '  raised it. Request approval of the reviewed file, not just the default.\n'
        + '  Accepting a proposal is not opting out.',
    ],
    [
      '3. Get their approval of that doc.',
      '3. Complete the applicable builder check, Spec Self-Review, and Adversarial\n'
        + '   Review, then get their approval of the current doc (see Human Document Review).',
    ],
    [
      '## Look Before You Ask',
      'New standalone one-file tools with obvious defaults, changes shown whole, and\n'
        + 'explicit opt-outs require no design document or plan. Still wait for approval\n'
        + 'of the exact change shown whole. Quick, clear tasks and authorized throwaway\n'
        + 'spikes keep their document exemptions. Menus actually presented while\n'
        + 'brainstorming is active still receive Question Review.\n\n'
        + '## First-Reply Review\n\n'
        + 'Without prior size agreement, use a provisional short-design bar (one or\n'
        + "two lines per topic). Tell auditors this is the writer's call, not human\n"
        + 'agreement. A full-design override requires the builder check before review.\n\n'
        + 'Before showing either first-message design, save the short design with\n'
        + 'assumptions labeled and complete Spec Self-Review and Adversarial Review.\n'
        + 'If the design lacks clean approval or differs from its handoff baseline,\n'
        + 'report the gaps, withhold the proposal and ask how to proceed. Otherwise\n'
        + 'complete Question Review of the entire proposed presentation:\n'
        + 'question, assumptions, approach, proposal, and handoff (including the\n'
        + 'file, report, and approval request), even for an open question or a single\n'
        + 'recommendation. If their answer changes the design, repeat these reviews\n'
        + 'on the revision before asking again. Only approval of the current reviewed\n'
        + 'file allows planning; answering a question alone does not.\n\n'
        + '## Question Review\n\n'
        + 'Throughout active brainstorming, including reentry, load the native\n'
        + '`adversarial-audit` skill before presenting a question or decision presentation\n'
        + 'that offers or compares two or more explicit alternatives, in a tool or prose.\n'
        + 'Also review every **Lay out the approaches** presentation before showing it,\n'
        + 'including one viable approach with reasons alternatives were ruled out.\n'
        + "Follow the shared skill's question workflow for self-review, saved presentation,\n"
        + 'blind review, report, version matching, and explicit per-question overrides.\n'
        + 'Clean chain approval of a question permits presentation, not an answer or design approval.\n\n'
        + 'Outside First-Reply Review, keep open questions and ordinary single\n'
        + 'recommendations or size suggestions;\n'
        + 'they need no question audit unless they compare alternatives or are the mandatory\n'
        + 'approaches presentation. A comparison phrased as a confirmation and explicit\n'
        + 'alternative sizes still trigger review. Do not invent weak alternatives. Ordinary yes/no\n'
        + 'offers of recon, a throwaway spike, or the visual companion need no question audit.\n'
        + 'If an offer compares substantive alternatives or their trade-offs, review it;\n'
        + 'the mandatory approaches presentation always requires review.\n'
        + 'This stage includes builder and audit clarifications, including questions needed\n'
        + "by another question audit; follow the shared skill's enclosing-audit rules.\n"
        + "It ends at the handoff to planning: writing-plans'\n"
        + 'execution-method menu is exempt. Reentry into brainstorming restores this stage.\n\n'
        + '## Look Before You Ask',
    ],
    [
      '**Lay out the approaches.** Once you understand what they want, and\n'
        + 'before you write anything up, put the ways of building it in a message\n'
        + 'of its own. Come up with several real alternatives and drop the weak',
      '**Lay out the approaches.** For either First-Reply Review shortcut, include\n'
        + 'the approach and rationale in the combined presentation instead.\n'
        + 'On the ordinary route, complete Question Review before presenting a separate\n'
        + 'message, even when only one approach is viable. Establish the choice and\n'
        + 'size before writing the design. Consider real alternatives and drop the weak',
    ],
    [
      "message and explain why the others don't fit; the design comes in the\nnext one.",
      "message and explain why the others don't fit. Save the design for a later\nmessage.",
    ],
    [
      "Once you understand what they want and they've picked an approach, say\n"
        + 'how big the work is in plain words. They can override it.',
      'Ordinarily, after their choice or your delegated decision, state the size\n'
        + 'before writing. For both first replies, label the short size provisional\n'
        + 'unless already agreed. They can override it.',
    ],
    [
      'Short or full, the design doc has an **Approaches** part: the two or\n'
        + 'three ways you considered building it, what each trades off, which one\n'
        + 'they picked, and why. They pick in the conversation, before you write\nthe doc.',
      'Short or full, the **Approaches** part records the alternatives, trade-offs,\n'
        + 'reasons for ruling any out and rationale for the choice. Distinguish their\n'
        + 'choice from your delegated decision. In either shortcut label your proposal\n'
        + 'as yours until they approve the reviewed file.',
    ],
    [
      "Lay out the approaches first, in a message of their own (or, when nothing was open from the start, in your first message's short design).",
      'Ordinarily present approaches separately first. Use First-Reply Review for both shortcuts: nothing open with one viable approach, or a proposed default beside a question.',
    ],
    [
      'Nothing gets built until your human partner approves the design: the\n'
        + 'change itself when you showed it whole, the short design doc for a small\n'
        + 'change, the full one for a project.',
      'Nothing gets built until your human partner approves the design: the\n'
        + 'change itself when you showed it whole, the short design doc for a small\n'
        + 'change, the full one for a project. The direct builds and other\n'
        + 'exemptions scoped below are the only work that skips this approval.',
    ],
    [
      'If it grows mid-task, stop, say so, and step up a size.',
      'If it grows mid-task, stop, say so, and step up a size.\n'
        + 'If a short design becomes project-sized, write the full design, complete its\n'
        + 'builder check, self-review, and a fresh audit, then obtain human approval of the\n'
        + 'full current design. Earlier short-design review or approval does not cover growth.',
    ],
    [
      'For a small change, the short design covers the same points in a line\n'
        + 'or two each and goes straight to your human partner, without the\nbuilder check.',
      'For a small change, the short design covers the same points in a line or two each.\n'
        + 'Short designs omit the builder check, then receive Spec Self-Review,\n'
        + 'Adversarial Review, and Human Document Review. Full designs complete the builder\n'
        + "check before that sequence. Honor the human's size override and assess completeness\n"
        + 'at the applicable size; do not inflate a short design merely to satisfy review.',
    ],
    [
      "may come back once with a few questions. Don't hand over the document\n"
        + 'until the check is back. Sort what the builder asks into three piles:',
      'may come back once with builder questions; additional audit questions are possible.\n'
        + "Don't hand over the document until the builder check, self-review, and audit\n"
        + 'are complete. Sort what the builder asks into three piles:',
    ],
    [
      'document with their answers, then hand it over with a short list of the\n'
        + "calls you made so they can check those while reading. That's the only\n"
        + 'round of questions the check produces. Without a subagent tool, read the\n'
        + 'document as that builder yourself.',
      'document with their answers, then complete self-review and adversarial review\n'
        + 'before human handoff. That is the only round of questions the builder check produces.\n'
        + 'Without a subagent tool, read the document as that builder yourself.',
    ],
    [
      '<HARD-GATE>',
      '## Spec Self-Review\n\n'
        + 'For either design size, after its applicable builder check, review the current\n'
        + 'document yourself for placeholders, contradictions, scope, and ambiguity.\n'
        + "Fix issues inline; preserve the human's decisions and label your own calls.\n"
        + 'Then complete Adversarial Review before handing over the document.\n\n'
        + '## Adversarial Review\n\n'
        + 'For either design size, load the native `adversarial-audit` skill after spec\n'
        + 'self-review. Supply the written design, agreed short/full size and completeness\n'
        + 'bar or the provisional first-reply bar,\n'
        + 'confirmed conversational intent/decisions and human answers (in a brief if available),\n'
        + 'and known drafting models; remain in this writer session.\n'
        + 'Complete its discussion and report before human handoff.\n'
        + 'Audit questions about material decisions still go to the human;\n'
        + "the builder check's one question round does not waive that requirement.\n\n"
        + '## Human Document Review\n\n'
        + 'For either size, link the current design and audit report, list your calls,\n'
        + 'and state each slot’s outcome and each attempt’s model, outcome and reviewed\n'
        + 'version. If approval is not clean or the design differs from the handoff\n'
        + 'baseline, explain the gaps and ask for direction. Record any decision to\n'
        + 'proceed separately from the audit result.\n\n'
        + 'Use this request only after clean approval with a matching handoff baseline:\n\n'
        + '> "Spec: `<spec path>`. ' + auditStatus + ' My calls: <short list>. Please review the full document and report. Do you approve this design for planning?"\n\n'
        + "Wait for the human's decision. After handoff, for direct human edits or changes they request,\n"
        + 'rerun self-review and a fresh audit before renewed handoff. Only proceed to\n'
        + 'planning once the human approves the current written design.\n\n'
        + '<HARD-GATE>',
    ],
    [
      'Two exceptions.',
      'Scope: do quick, clear tasks or build a new standalone one-file tool with\n'
        + 'obvious defaults directly without prior approval. Changes shown whole still\n'
        + 'need approval; substantive choices during active brainstorming still require\n'
        + 'Question Review.',
    ],
    [
      'After the design doc is approved, the next step is the plan: invoke\n'
        + 'superpowers:writing-plans and no other skill.',
      'For both first replies, wait for approval of the reviewed file even if\n'
        + 'they answer the question or override question review.\n'
        + 'After either design size completes its applicable builder check, self-review,\n'
        + 'audit, and human document approval, invoke superpowers:writing-plans and no other\n'
        + 'skill. This handoff applies to software and non-software designs alike; for a\n'
        + "non-software design, writing-plans stops for your human partner's plan-format\n"
        + 'decision before drafting, so never invent software deliverables to fit its\n'
        + 'template.',
    ],
  ],
  'writing-plans': [
    [
      'If the spec covers multiple independent subsystems, it should have been broken into sub-project specs during brainstorming. If it wasn\'t, suggest breaking this into separate plans \u2014 one per subsystem. Each plan should produce working, testable software on its own.',
      'If the spec covers multiple independent subsystems, it should have been broken into sub-project specs during brainstorming. If it wasn\'t, suggest breaking this into separate plans \u2014 one per subsystem. Each plan should produce working, testable software on its own.\n\n'
        + '## Non-Software Plans\n\n'
        + 'The required plan format below assumes software deliverables: a Tech Stack, code files, typed interfaces and failing tests as code. If the design is not software \u2014 a talk, a business, a renovation \u2014 stop before drafting and ask your human partner how to structure the plan instead: which sections of the required format apply, and what a task and its verification look like for this work. Use their answer in place of the software template, keep the header\'s Goal, Architecture and Spec fields, and run self-review, the Adversarial Review stage and the Execution Handoff with their approval and review gates unchanged, checking against the agreed format instead of the software template.',
    ],
    [
      '**Every plan MUST start with this header:**',
      '**Every software plan MUST start with this header; a non-software plan follows the human\'s plan-format decision from Non-Software Plans instead:**',
    ],
    [
      'If you find issues, fix them inline. No need to re-review — just fix and move on. If you find a spec requirement with no task, add the task.',
      'If you find issues, fix them inline. If you find a spec requirement with no task, add the task. Whether or not you found issues, complete the Adversarial Review stage below.',
    ],
    [
      '## Execution Handoff',
      '## Adversarial Review\n\n'
        + 'After completing self-review, load the native `adversarial-audit` skill. Supply\n'
        + 'the plan, approved governing spec/amendments, relevant decisions, and known drafting models.\n'
        + 'Run its conversation in this writer session and write its report before handoff.\n\n'
        + '## Execution Handoff\n\n'
        + 'After handoff, direct human edits or changes they request receive self-review and\n'
        + 'a fresh audit before renewed handoff. Preserve an already selected execution\n'
        + 'method and wait for approval of the revised plan.',
    ],
    [
      'After saving and self-reviewing the plan, link it for your human partner\n'
        + 'to read. If they have already explicitly supplied an execution method, ask\n'
        + 'them to review the plan and confirm it captures what they want; wait for that\n'
        + 'review before implementation, then use the preserved method. Otherwise, ask\n'
        + 'them to review the plan and choose an execution method before implementation.',
      'After saving, self-reviewing and auditing the plan, link the current plan and\n'
        + 'audit report. Always state each slot’s outcome and each attempt’s model,\n'
        + 'outcome and reviewed version. If approval is not clean or the plan differs\n'
        + 'from the handoff baseline, explain the gaps and ask for direction. Record\n'
        + 'any decision to proceed separately from the audit result.\n\n'
        + 'Use the scripts below only after clean approval with a matching handoff baseline.\n'
        + 'Wait for human approval of the current plan and an execution method before\n'
        + 'implementation. Keep any method the human has already chosen.',
    ],
    [
      '**"Plan complete and saved to `docs/superpowers/plans/<filename>.md`. Please review the plan. Which execution approach would you prefer?**',
      '**"Plan: `<plan path>`. ' + auditStatus + ' Please review both. Which execution approach would you prefer?**',
    ],
    [
      '**"Plan complete and saved to `docs/superpowers/plans/<filename>.md`. Please review the plan. Does it capture what you want?"**',
      '**"Plan: `<plan path>`. ' + auditStatus + ' Please review both. Does the plan capture what you want?"**',
    ],
  ],
};

function replaceOnce(text: string, from: string, to: string): string {
  const first = text.indexOf(from);
  if (first < 0 || text.indexOf(from, first + from.length) >= 0) {
    throw new Error('Invalid supported Superpowers edit anchor');
  }
  return text.slice(0, first) + to + text.slice(first + from.length);
}

const hash = (text: string) => createHash('sha256').update(text).digest('hex');

export function adaptSkill(id: SupportedSkill, content: string): SkillAdaptation {
  const normalized = content.replaceAll('\r\n', '\n');
  const digest = hash(normalized);
  const known = supportedHashes[id];
  if (digest === known.transformed) return { status: 'integrated', content: normalized };
  if (digest !== known.baseline) {
    return {
      status: 'incompatible',
      content: withIntegrationNotice(id, content, 'Unsupported Superpowers definition.'),
      reason: 'Unsupported Superpowers definition.',
    };
  }
  const transformed = edits[id].reduce((text, [from, to]) => replaceOnce(text, from, to), normalized);
  if (hash(transformed) !== known.transformed) throw new Error(`Unexpected transformed body: ${id}`);
  return { status: 'integrated', content: transformed };
}

export function withIntegrationNotice(id: SupportedSkill, content: string, reason: string): string {
  const marker = `<!-- superpowers-adversarial-audit:unavailable:${id} -->`;
  const notice = (message: string) => `${marker}\n## Audit integration unavailable\n`
    + `Tell the human that automatic audit integration for ${id} is unavailable\n`
    + `for this definition. Reason: ${message}\n`
    + 'Its original workflow follows unchanged. Manual `/audit` remains available after\n'
    + 'self-review when the command and shared audit skill are loaded and permitted.\n'
    + 'Automatic integration requires a supported Superpowers definition.\n\n';
  const reasons = [reason, 'Unsupported Superpowers definition.',
    'Automatic adaptation failed; see native plugin diagnostics.'];
  if (reasons.some(message => content.replaceAll('\r\n', '\n').startsWith(notice(message)))) return content;
  return notice(reason) + content;
}
