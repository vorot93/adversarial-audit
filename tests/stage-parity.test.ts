import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { adaptSkill, type SupportedSkill } from '../plugins/superpowers-adversarial-audit/src/superpowers.js';
import { expected, fixture, sharedBody, skillIDs } from './support/fixtures.js';

// Claude Code adds each stage beside the unchanged upstream skill; OpenCode
// splices it into the body. These expectations keep the two hosts' stages aligned.
const amendment = (id: SupportedSkill) =>
  readFileSync(new URL(`../plugins/superpowers-adversarial-audit/hooks/${id}.md`, import.meta.url), 'utf8');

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
    'Spec: `<spec path>`. Audit: <each reviewer\'s outcome and reviewed version>; report: `<report path>`. My calls: <short list>.',
    "each reviewer's actual outcome",
    'Clean chain approval of a question permits presentation, not an answer or design approval.',
    "builder check's one question round does not waive",
  ],
  'writing-plans': [
    'adversarial-audit',
    'fresh audit',
    'execution method',
    'Plan: `<plan path>`. Audit: <each reviewer\'s outcome and reviewed version>; report: `<report path>`. Please review both.',
    "each reviewer's actual outcome",
    "state each reviewer's actual outcome for your human partner",
    'Which execution approach would you prefer?',
    'Does the plan capture what you want?',
  ],
};

// Upstream 7.1.0 steps each amendment quotes as superseded.
const superseded: Record<SupportedSkill, readonly string[]> = {
  brainstorming: [
    "Don't hand over the document until the check is back.",
    'then hand it over with a short list of the calls you made',
    '3. Get their approval of that doc.',
    'For a small change, the short design covers the same points in a line or two each and goes straight to your human partner, without the builder check.',
    'After the design doc is approved, the next step is the plan: invoke superpowers:writing-plans and no other skill.',
  ],
  'writing-plans': [
    'No need to re-review — just fix and move on.',
    'After saving and self-reviewing the plan, link it for your human partner to read.',
    'Plan complete and saved to `docs/superpowers/plans/<filename>.md`. Please review the plan.',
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

test('shared stage strings appear in both hosts', () => {
  for (const id of skillIDs) {
    for (const text of sharedStages[id]) {
      expect(expected(id)).toContain(text);
      expect(amendment(id)).toContain(text);
    }
  }
});

function between(text: string, start: string, end: string) {
  const from = text.indexOf(start);
  expect(from, start).toBeGreaterThanOrEqual(0);
  const to = text.indexOf(end, from + start.length);
  expect(to, end).toBeGreaterThan(from);
  return text.slice(from, to).trim();
}

const upstream = flat(fixture('brainstorming'));
const shortcuts = {
  opening: between(upstream, 'If nothing is open when', 'If the whole change fits'),
  oneWay: between(upstream, 'end with the short design itself', 'Specs are often incomplete'),
  proposal: between(upstream, 'After your question, end with the design', 'If they tell you instead'),
  scope: 'Two exceptions.',
};

// Only discount a bypass when the amendment quotes the entire instruction
// and pairs it with a replacement in the same supersession bullet.
const notes = amendment('brainstorming');
const bullets = between(notes, '### What it supersedes', '\n\nIf a short design')
  .split('\n- ').slice(1).map(flat);
function replacement(original: string) {
  const marker = `"${original}" Instead: `;
  const matches = bullets.filter(bullet => bullet.includes(marker));
  expect(matches, original).toHaveLength(1);
  return matches[0]!.split(marker)[1]!;
}

for (const [name, original] of Object.entries(shortcuts)) {
  test(`Claude Code supersedes the complete ${name} instruction`, () => {
    expect(upstream).toContain(original);
    expect(replacement(original).length).toBeGreaterThan(0);
  });
}

function claudeWorkflow() {
  let body = upstream;
  let remaining = flat(notes);
  for (const original of Object.values(shortcuts)) {
    body = body.replace(original, replacement(original));
    remaining = remaining.replace(`"${original}" Instead: `, '');
  }
  return body + ' ' + remaining;
}

test('shared spec intake and auditor assignment distinguish provisional from agreed scope', async () => {
  const audit = flat(await sharedBody());
  expect(between(audit, '| Spec |', '| Plan |')).toContain('or the provisional first-reply bar');
  expect(between(audit, 'For a spec:', 'Round: 1')).toContain('identify the bar as agreed or provisional');
});

for (const [host, workflow] of [
  ['OpenCode', () => flat(adaptSkill('brainstorming', fixture('brainstorming')).content)],
  ['Claude Code', claudeWorkflow],
] as const) {
  test(`${host}: first-reply audits can start without inventing size agreement`, () => {
    const text = workflow();
    const gate = between(text, '## First-Reply Review', '## Question Review');
    expect(gate).toContain('Without prior size agreement, use a provisional short-design bar');
    expect(gate).toContain("the writer's call, not human agreement");
    expect(gate).toContain('A full-design override requires the builder check');
    expect(gate).toContain('If their answer changes the design, repeat these reviews');
    expect(gate).toContain('Only approval of the current reviewed file allows planning; answering a question alone does not.');
    expect(text).toContain('agreed short/full size and completeness bar or the provisional first-reply bar');
  });

  test(`${host}: both shortcuts review the saved file and the whole presentation before approval`, () => {
    const text = workflow();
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

  test(`${host}: exemptions distinguish direct builds from approval of exact edits`, () => {
    const text = workflow();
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
}

test('Claude Code amendments are complete on their own', () => {
  const brainstorming = amendment('brainstorming');
  expectInOrder(brainstorming, [
    '### Spec Self-Review', '### Adversarial Review', '### Human Document Review', 'Do you approve this design for planning?',
  ]);
  const applicability = flat(brainstorming.split('### When it applies\n')[1]!.split('\n### ')[0]!);
  for (const route of [
    'Both short and full written designs receive the document stages below.',
    'quick, clear task', 'skip the questions', 'authorized throwaway spike retain upstream document-stage exemptions',
  ]) {
    expect(applicability).toContain(route);
  }
  // Inspect the replacement, not the quoted upstream route it supersedes.
  expect(flat(brainstorming)).toContain('Instead: Short designs omit the builder check, then receive Spec Self-Review, Adversarial Review, and Human Document Review.');
  expectInOrder(amendment('writing-plans'), ['adversarial-audit:adversarial-audit', 'Execution Handoff']);

  for (const id of skillIDs) {
    expect(amendment(id)).toStartWith(`## superpowers-adversarial-audit amendment to superpowers:${id}\n`);
    expect(amendment(id)).toContain('supersede');
    for (const step of superseded[id]) {
      expect(flat(fixture(id))).toContain(step);
      expect(flat(amendment(id))).toContain(step);
    }
  }
});

test('both authoring hosts explicitly gate short/full designs and every mandatory approaches presentation', () => {
  for (const body of [expected('brainstorming'), amendment('brainstorming')]) {
    const text = flat(body);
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
  }
});
