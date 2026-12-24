import { describe, expect, test } from 'bun:test';
import { adaptSkill, type SupportedSkill } from '../plugins/superpowers-adversarial-audit/src/superpowers.js';
import { expected, fixture, sharedBody, skillIDs } from './support/fixtures.js';

const flat = (text: string) => text.replace(/\s+/g, ' ');

const sharedStages: Record<SupportedSkill, readonly string[]> = {
  brainstorming: [
    'Question Review',
    'Spec Self-Review',
    'Adversarial Review',
    'Human Document Review',
    'builder check',
    'self-review',
    'adversarial-audit',
    'fresh audit',
    'Do you approve this design for planning?',
    'Spec: `<spec path>`. Audit: <each slot’s outcome; each attempt’s model, outcome and reviewed version>; report: `<report path>`. My calls: <short list>.',
    'blind review',
    'Clean chain approval of a question permits presentation, not an answer or design approval.',
    "builder check's one question round does not waive",
  ],
  'writing-plans': [
    'adversarial-audit',
    'fresh audit',
    'execution method',
    'Non-Software Plans',
    'stop before drafting and ask your human partner',
    'Plan: `<plan path>`. Audit: <each slot’s outcome; each attempt’s model, outcome and reviewed version>; report: `<report path>`. Please review both.',
    'Which execution approach would you prefer?',
    'Does the plan capture what you want?',
  ],
};

function expectInOrder(text: string, parts: readonly string[]) {
  let previous = -1;
  for (const part of parts) {
    const at = text.indexOf(part);
    expect(at).toBeGreaterThan(previous);
    previous = at;
  }
}

test('authoring goldens include the review stages and scripted handoffs', () => {
  for (const id of skillIDs) {
    const golden = expected(id);
    for (const text of sharedStages[id]) expect(golden).toContain(text);
    expectInOrder(flat(golden), [
      'state each slot’s outcome and each attempt’s model, outcome and reviewed version',
      'ask for direction',
      'only after clean approval with a matching handoff baseline',
      'Audit: <each slot’s outcome; each attempt’s model, outcome and reviewed version>',
    ]);
  }
});

function between(text: string, start: string, end: string) {
  const from = text.indexOf(start);
  expect(from, start).toBeGreaterThanOrEqual(0);
  const to = text.indexOf(end, from + start.length);
  expect(to, end).toBeGreaterThan(from);
  return text.slice(from, to).trim();
}

test('shared spec intake and auditor assignment distinguish provisional from agreed scope', async () => {
  const audit = flat(await sharedBody());
  expect(between(audit, '| Spec |', '| Plan |')).toContain('or the provisional first-reply bar');
  expect(between(audit, 'For a spec:', 'Round: 1')).toContain('identify the bar as agreed or provisional');
});

for (const [source, body] of [
  ['golden', expected('brainstorming')],
  ['adapted', adaptSkill('brainstorming', fixture('brainstorming')).content],
]) describe(source, () => {
  const text = flat(body);
  const approaches = between(text, '**Lay out the approaches.**', '**Show,');
  test('both first replies defer ordinary sequencing', () => {
    const sizing = between(text, '## Size the Work', '## The Written Design');
    expect(sizing).toContain('provisional');
    expect(sizing).toContain('both first replies');
    expect(sizing).toContain('your proposal');
    expect(sizing).not.toContain('They pick in the conversation');
    for (const route of [between(text, 'sensible way:', 'Specs are often incomplete'),
      between(text, "**They didn't:**", 'If they tell you instead')]) {
      expect(route).toContain('your proposal');
    }
    const gate = between(text, '## First-Reply Review', '## Question Review');
    expectInOrder(gate, ['save the short design', 'Spec Self-Review', 'Adversarial Review',
      'handoff baseline', 'Question Review of the entire', 'Only approval of the current reviewed file']);
    expect(between(text, '<HARD-GATE>', '</HARD-GATE>')).toContain('both first replies');
    expect(text).toContain('Accepting a proposal is not opting out.');
  });
  test('ordinary single approach stays separate', () => {
    expect(approaches).toContain('First-Reply Review');
    expectInOrder(approaches, ['ordinary route', 'Question Review', 'separate message',
      'only one approach', 'before writing']);
    expect(approaches).not.toContain('the design comes in the next one');
    expectInOrder(text, ['On the ordinary route', '1. Lay out', 'delegated', 'size', '2. Write']);
  });
  test('reminder preserves both shortcuts', () => {
    const reminder = between(text, "I've answered their questions", 'I should explain');
    expect(reminder).toContain('both');
    expect(reminder).not.toContain('when nothing was open from the start');
  });
});

describe('adapted brainstorming', () => {
  const text = flat(adaptSkill('brainstorming', fixture('brainstorming')).content);

  test('first-reply audits can start without inventing size agreement', () => {
    const gate = between(text, '## First-Reply Review', '## Question Review');
    expect(gate).toContain('Without prior size agreement, use a provisional short-design bar');
    expect(gate).toContain("the writer's call, not human agreement");
    expect(gate).toContain('A full-design override requires the builder check');
    expect(gate).toContain('If their answer changes the design, repeat these reviews');
    expect(gate).toContain('Only approval of the current reviewed file allows planning; answering a question alone does not.');
    expect(text).toContain('agreed short/full size and completeness bar or the provisional first-reply bar');
  });

  test('both shortcuts review the saved file and the whole presentation before approval', () => {
    const gate = between(text, '## First-Reply Review', '## Question Review');
    expectInOrder(gate, ['save the short design', 'Spec Self-Review', 'Adversarial Review', 'Question Review']);
    expect(gate).not.toContain('Human Document Review');
    expect(gate).toContain('even for an open question or a single recommendation');
    expect(gate).toContain('question, assumptions, approach, proposal, and handoff');
    expect(between(text, '4. Invoke', 'If the whole change fits')).toContain('First-Reply Review');
    const oneWay = between(text, 'sensible way:', 'Specs are often incomplete');
    const proposal = between(text, "**They didn't:**", 'If they tell you instead');
    for (const route of [oneWay, proposal]) {
      expectInOrder(route, ['complete First-Reply Review before showing',
        'then present the reviewed version through Human Document Review']);
    }
    expect(oneWay).toContain("why the others don't fit");
    expect(proposal).toContain("what they'd see and do");
    for (const bypass of [
      'steps 1 to 3 happen in that message', 'end with the short design itself',
      "end with the design you'd build", "say so and I'll run with it",
      'write the short design doc as approved and go on to the plan',
      'write the short design doc as you stated it and go on to the plan',
      'one-line opt-out offer',
    ]) expect(text).not.toContain(bypass);
  });

  test('exemptions distinguish direct builds from approval of exact edits', () => {
    const scope = between(text, 'New standalone one-file tools', '## First-Reply Review');
    expect(scope).toContain('New standalone one-file tools with obvious defaults, changes shown whole, and explicit opt-outs require no design document or plan');
    expect(scope).toContain('wait for approval of the exact change shown whole');
    const hardGate = between(text, '<HARD-GATE>', '</HARD-GATE>');
    expect(hardGate).not.toContain('Two exceptions.');
    expect(hardGate).toContain('build a new standalone one-file tool with obvious defaults directly without prior approval');
    expect(hardGate).toContain('substantive choices during active brainstorming still require Question Review');
    const shown = between(text, 'If the whole change fits', "Two things aren't implementing");
    expect(shown).toContain('ask for their yes');
    expect(shown).toContain('no design doc and no plan');
  });
});

test('brainstorming golden gates short/full designs and every mandatory approaches presentation', () => {
  const text = flat(expected('brainstorming'));
  expect(text).toContain('Short designs omit the builder check, then receive Spec Self-Review, Adversarial Review, and Human Document Review.');
  expect(text).toContain('Full designs complete the builder check before that sequence.');
  expect(text).toContain('agreed short/full size and completeness bar');
  expect(text).toContain('including one viable approach with reasons alternatives were ruled out');
  expect(text).toContain('before showing it');
  expect(text).toContain('including reentry');
  expect(text).toContain("writing-plans' execution-method menu is exempt");
  expect(text.toLowerCase()).toContain('menus actually presented while brainstorming is active still receive question review');
  expect(text).not.toContain('Only a project with a written design');
  expect(text).not.toContain('small change described in chat');
  expect(text).not.toContain('For software, invoke');
});
