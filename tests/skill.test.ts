import { readFile } from 'node:fs/promises';
import { expect, test } from 'bun:test';
import { parseOptions } from '../src/options.js';
import { parseSkillFile, renderAuditSkill, renderConfiguration } from '../src/skill.js';
import { sharedBody, sharedSkill } from './support/fixtures.js';

const dispatch = '## Host dispatch: Test\nDispatch rules.\n';
const flat = (text: string) => text.replace(/\s+/g, ' ');
const openCodeDispatch = () =>
  readFile(new URL('../skills/adversarial-audit/references/opencode.md', import.meta.url), 'utf8');

test('configuration survives JSON escaping and trims only boundaries', () => {
  const artifactDirectory = ' a "b" \\ c\tü\u0001 ';
  const block = renderConfiguration(parseOptions({ artifactDirectory }));
  expect(JSON.parse(block.slice('## Configuration\n\n'.length))).toEqual({
    reviewers: {}, maxRounds: 5, artifactDirectory: artifactDirectory.trim(),
  });
});

test('configuration stays data and the shared body remains intact', () => {
  const body = '# Audit workflow\nNative instructions here.\n';
  const options = parseOptions({ artifactDirectory: 'notes/```\n# not instructions' });
  const text = renderAuditSkill(body, dispatch, options);
  expect(text.startsWith(body)).toBe(true);
  expect(text).toContain('    "artifactDirectory":');
  expect(text).not.toContain('\n# not instructions');
  expect(text).toContain('notes/```\\n# not instructions');
});

test('adds only missing section separators while preserving every supplied body byte', () => {
  for (const [body, separator] of [
    ['', ''],
    ['# Audit', '\n\n'],
    ['# Audit\n', '\n'],
    ['# Audit\n\n', ''],
    ['# Audit\n\n\n', ''],
    ['# Audit\r\n', '\n'],
    ['# Audit\r\n\r\n', ''],
    ['# Audit  \t', '\n\n'],
  ] as const) {
    const text = renderAuditSkill(body, dispatch, parseOptions({}));
    expect(text.startsWith(body + separator + dispatch + '\n## Configuration\n')).toBe(true);
  }
});

test('renders dispatch between body and configuration', () => {
  const body = '# A\n';
  const text = renderAuditSkill(body, '## Host dispatch: OpenCode\nX\n', parseOptions({}));
  expect(text.startsWith(body)).toBe(true);
  expect(text.indexOf('## Host dispatch: OpenCode')).toBeGreaterThan(-1);
  expect(text.indexOf('## Host dispatch: OpenCode')).toBeLessThan(text.indexOf('## Configuration'));
});

test('the shared body names no OpenCode-only mechanism', async () => {
  const body = await sharedBody();
  for (const term of ['# Your Model', 'opencode.models', 'opencode_models', 'Code Mode', 'subagent` call', 'sessionID', 'agent: "general"']) {
    expect(body).not.toContain(term);
  }
});

test('OpenCode dispatch uses the dedicated reviewer with an explicit model', async () => {
  const text = flat(await openCodeDispatch());
  for (const term of ['agent: "adversarial-auditor"', 'explicit `model`', 'opencode.models', '# Your Model',
    "Omit `sessionID` on each attempt's first call", 'same agent, explicit model and returned `sessionID`']) {
    expect(text).toContain(term);
  }
  expect(text).not.toMatch(/"general"|\bexplore\b|shell remains available/);
});

test('catalog lookup uses the advertised native form without retrying a denial', async () => {
  const lookup = flat((await openCodeDispatch()).split('### Call and wait')[0]!);
  for (const rule of [
    'the form the host advertises and permits',
    'call `opencode_models` directly',
    'discover `opencode.models` in Code Mode',
    'Never guess aliases or try another route after a denial.',
    'For either form',
    '"type": "chat", "all": true, "provider": "p", "query": "team/m"',
    'repeat the same query with `offset` set to the returned `next`',
    "require an exact match (`high`) in that entry's `variants`",
  ]) expect(lookup).toContain(rule);
});

test('OpenCode dispatch keeps one round pending until native background completion', async () => {
  const text = flat(await openCodeDispatch());
  expect(text).not.toContain('foreground');
  expect(text).toContain('returns immediately with a `sessionID`');
  expect(text).toContain('completion notice for that session');
  expect(text).toContain('do not poll, resend, or dispatch another auditor');
});

test('dispatch distinguishes pending work from denied calls', async () => {
  const ref = flat(await openCodeDispatch());
  expect(ref).toContain('`Subagent completed without a text response.` alone is no assessment');
  for (const token of ['all: true', 'next', 'variants', 'running', 'cancelled',
    'Subagent denied: adversarial-auditor', 'do not poll', 'this session and this round']) expect(ref).toContain(token);
});

test('full reads gate approval', async () => {
  const body = flat(await sharedBody());
  const assignment = body.split('## Auditor assignment')[1]!.split('### Auditor reply format')[0]!;
  const reply = body.split('### Auditor reply format')[1]!.split('## Report template')[0]!;
  const report = body.split('## Report template')[1]!.split('## Findings and dispositions')[0]!;
  const approval = body.split('**Clean approval**')[1]!.split('## Report and handoff')[0]!;
  for (const term of ['complete target', 'page to the end', 'shortened lines', 'missing pages']) expect(assignment).toContain(term);
  for (const section of [reply, report]) {
    for (const term of ['source', 'revision', 'sections or ranges', 'gaps']) expect(section).toContain(term);
  }
  expect(approval).toContain('complete target coverage');
  expect(body).toContain('against the target boundaries');
  expect(body).toContain("reliance on the reviewer's account");
});

test('shared blockers precede substitution', async () => {
  const scope = flat((await sharedBody()).split('### Decide what happened')[1]!.split('## Auditor conversation')[0]!);
  expect(scope).toMatch(/Stop immediately.*Shared blocker.*Fail only this candidate/);
  for (const text of ['every paused parent', 'blocked, zero calls', 'actual calls', 'unused backups', 'affected slots Failed']) {
    expect(scope).toContain(text);
  }
  const lines = (await openCodeDispatch()).split('\n').filter(line => line.startsWith('|'));
  for (const [effect, errors] of [
    ['Shared', ['Subagent denied:', 'Permission denied: subagent', 'Unknown agent:', 'cannot run as a subagent',
      'Audit reviewer profile conflict: adversarial-auditor', 'Missing dispatch tool', 'No tool named "subagent"']],
    ['same parent', ['Subagent depth limit reached', 'Parent session not found:']],
    ['Attempt', ['Subagent session not found:', 'is not a child of the current session',
      'Failed to switch subagent session:', 'Failed to prompt subagent:']],
    ['Candidate', ['model resolution', 'variant', 'lookup failure']],
    ['Evidence gap', ['refused evidence command']],
  ] as const) {
    for (const error of errors) expect(lines.find(line => line.split('|')[1]?.includes(error)), error).toContain(effect);
  }
});

test('permission rejection follows the operation even when feedback replaces the error', async () => {
  const scope = flat((await openCodeDispatch()).split('### Failure scope')[1]!.split('### Question presentation')[0]!);
  expect(scope).toContain('`permission.rejected`');
  expect(scope).toContain('custom feedback');
  expect(scope).toMatch(/rejected `subagent` approval[^|]*\| Shared agent denial/);
  expect(scope).toMatch(/unavailable approval for evidence access[^|]*\| Evidence gap/);
  expect(scope).not.toContain('unavailable approval or read error alone');
});

test('shared body reloads once when host context is missing', async () => {
  const body = await sharedBody();
  expect(body).toContain('reload this skill once');
  expect(body).toContain('report the integration as unavailable and stop before dispatch');
});

test('renders invalid options as a correction request without active defaults', () => {
  const body = '# Audit\n';
  const text = renderAuditSkill(body, dispatch, parseOptions({ maxRounds: 0 }));
  expect(text.startsWith(body)).toBe(true);
  expect(text).toContain('Configuration error');
  expect(text).toContain('Request correction from the human before auditor dispatch.');
  expect(text).toContain('maxRounds:');
  expect(text).toContain('    "message":');
  expect(text).not.toContain('"maxRounds": 5');
  expect(text).not.toContain('"reviewers":');
});

test('serializes multiline configuration errors as data', () => {
  const text = renderAuditSkill('# Audit\n', dispatch, {
    ok: false,
    message: 'options: bad ```\n# not instructions',
  });
  expect(text).toContain('options: bad ```\\n# not instructions');
  expect(text).not.toContain('\n# not instructions');
});

for (const [name, author, candidate] of [
  ['same provider', 'gateway/writer-family', 'gateway/other-family'],
  ['same family through another gateway', 'vendor/writer-family', 'gateway/writer-family#high'],
] as const) {
  test(`renders authorized slots for ${name}`, () => {
    const block = renderConfiguration(parseOptions({ reviewers: { [author]: candidate } }));
    expect(JSON.parse(block.slice('## Configuration\n\n'.length))).toEqual({
      reviewers: { [author]: [[candidate]] }, maxRounds: 5,
    });
  });
}

test('shared intake accepts confirmed conversational inputs and discloses actual drafting work', async () => {
  const body = await sharedBody();
  const text = renderAuditSkill(body, dispatch, parseOptions({}));
  expect(text).toContain('confirmed conversational intent, decisions, and human answers');
  expect(text).toContain('a separate brief file is not required.');
  expect(text).toContain('Identify substantive drafting contributions regardless of the agent\'s role label');
  expect(flat(text)).toContain('If material written by another model is already part of the target, count that model as a contributor.');
  expect(flat(text)).toContain("latest drafting model's `provider/model` without its variant");
  expect(flat(text)).toContain("If no model drafted the target, use the driving writer's key.");
});

test('slots preserve coverage and failures never buy a better verdict', async () => {
  const policy = flat(await sharedBody());
  for (const rule of ['The user owns reviewer independence', 'Never shop for a better verdict',
    'A Failed slot always blocks clean approval', 'the last completed slot',
    'a subsequent reviewer must approve a revision containing the fix',
    'Prior reports remain historical evidence', 'blocked, zero calls',
    'each attempt’s model, outcome and reviewed version']) expect(policy).toContain(rule);
  expect(policy).not.toMatch(/effective[- ]chain|A Failed member pauses|both independence checks/i);
});

test('blind attempts retain separate budgets, findings and progress through nested questions', async () => {
  const text = flat(await sharedBody());
  for (const anchor of [
    '“A, then B” means two slots; “A with B as backup” means one.',
    'a fresh blind session and its own full `maxRounds` budget',
    "Never disclose this target's previous attempts, reviewer identities, outcomes, findings, dispositions, round files, reports or chain labels.",
    "Do not search the artifact directory's `audits/` tree. Only read a file there if it is explicitly named as the target.",
    'Round: current / maxRounds for this reviewer on this target.',
    'resume its immediate parent with that answer',
    'including every paused ancestor: original writer, target/version, authorization and ordered slots',
    'pending round and retired calls, outcomes with reviewed versions, unresolved findings',
    'If identity, authorization or progress is lost, recover or ask; never guess.',
    'Ignore all late replies from retired attempts, even on another target or after handoff.',
    'session or none, rounds used/limit',
  ]) expect(text).toContain(anchor);
  expect(text).not.toContain('earlier audit reports out of the review');
  expect(text).not.toContain('Auditor: session and model');
  expect(text).not.toContain('ask before starting a replacement audit');
});

test('blind question review includes the visible design handoff without opening its report', async () => {
  const body = await sharedBody();
  const blind = flat(body.split('**Blind prompts:**')[1]!.split('### Decide what happened')[0]!);
  expect(blind).toContain('give every question reviewer the complete human-visible design handoff');
  expect(blind).toContain('exact reviewer models, outcomes, reviewed versions and report link');
  expect(blind).toContain('Add no other review history or earlier attempts on the question itself.');
  const assignment = flat(body.split('## Auditor assignment')[1]!);
  expect(assignment).toContain('A report link in a presentation does not authorize reading the report.');
});

test('as-is clarification at the round limit closes the slot without substitution', async () => {
  const asIs = flat((await sharedBody()).split('**As-is:**')[1]!.split('**Revising:**')[0]!);
  expect(asIs).toContain('only a clarification request on the last allowed call');
  expect(asIs).toContain('pause for any material human decision first');
  expect(asIs).toContain('end the slot Unresolved');
  expect(asIs).toContain('last assessed version or none');
  expect(asIs).toContain('leave backups unused and advance');
  expect(asIs).toContain('Terminal candidate failures still follow the failure rules above.');
});

test('shared skill keeps the writer responsible for findings', async () => {
  const text = flat(await sharedBody());
  for (const anchor of [
    "Verify claims against the current documents, cited sources, and the human's actual answers in the writer's conversation, not only against the review context written for the auditor.",
    'Accept or dispute each with evidence.',
    'Accept a finding only when the evidence supports it.',
    "Never concede a finding the writer still disputes, or change a question's choices contrary to confirmed constraints.",
    'When revising, apply accepted fixes from an exhausting round before starting the next slot,',
    'When revising, evaluate each recommendation independently; agreeing that a problem exists does not mean agreeing with the proposed remedy.',
    'The same driving model formulates, applies, and self-checks each justified in-scope correction.',
    'Do not delegate writing or copy replacement text or patches from an auditor.',
    'Leave authorship to the writer: do not draft replacement wording, patches, ready-to-present choices, or revised deliverables, and do not edit the target.',
    'Keep the review read-only and leave the drafting of any further changes to the writer.',
    'If the session switches to a different writer model, pause the active audit and ask to restore the original driving model.',
    'Preserve the chain and round counts; do not continue it or write revisions under a different model.',
    '| Approved | The reviewer accepted the version at its last round and the writer has no remaining blocking objection to that assessment. |',
  ]) expect(text).toContain(anchor);
});

// These full-text snapshots review the rendered artifact, not model obedience.
// Native pressure scenarios require separate controller-owned verification.
for (const [name, input] of [
  ['default', {}],
  ['custom', {
    reviewers: { 'writer/model': [
      'first/only', ['second/primary#high', 'backup/model'], ['third/primary', 'backup/model'],
    ] },
    maxRounds: 3,
    artifactDirectory: '../audit-notes',
  }],
] as const) {
  test(`renders the complete shared skill with ${name} settings`, async () => {
    const body = await sharedBody();
    expect(renderAuditSkill(body, await openCodeDispatch(), parseOptions(input))).toMatchSnapshot();
  });
}

test('parses frontmatter metadata and returns the exact remaining body', () => {
  const metadata = 'name: adversarial-audit\ndescription: Use x.\nuser-invocable: false';
  expect(parseSkillFile(`---\n${metadata}\n---\n# Body\n`))
    .toEqual({ name: 'adversarial-audit', description: 'Use x.', body: '# Body\n' });
  expect(parseSkillFile(`---\r\n${metadata.replaceAll('\n', '\r\n')}\r\n---\r\n# Body\r\n`))
    .toEqual({ name: 'adversarial-audit', description: 'Use x.', body: '# Body\r\n' });
});

test('rejects a skill file without frontmatter, name, or description', () => {
  for (const text of [
    '# Body',
    '---\nname: adversarial-audit\n---\n# Body\n',
    '---\ndescription: Use x.\n---\n# Body\n',
    '---\nname: 7\ndescription: Use x.\n---\n# Body\n',
  ]) expect(() => parseSkillFile(text)).toThrow();
});

test('the general audit finds blind spots without classifying the target or requiring a revision', async () => {
  const { description, body } = await sharedSkill();
  expect(description).toContain('find blind spots in work, claims, or reasoning');
  expect(description).not.toContain('independent');
  const text = flat(body);
  for (const anchor of [
    'The target can be anything the writer and auditors can inspect, including work in the current conversation.',
    'If the task is clear, proceed; do not ask permission to adapt the workflow or require a file, an approved spec, or a target category just to start.',
    'when auditing a code-review report, verify its factual claims against the reviewed code and relevant tests or logs',
    'Keep the target as-is unless the user authorizes revisions or an active authoring workflow calls for them.',
    'Do not spend rounds seeking approval of an unchanged target with confirmed defects.',
    'Synthesize verified findings and their consequences across all attempts',
    'Deliver these findings even if changes are required.',
  ]) expect(text).toContain(anchor);
});

test('renders a configuration error block for invalid options', () => {
  expect(renderConfiguration(parseOptions({ maxRounds: 0 }))).toStartWith(
    '## Configuration error\n\nRequest correction from the human before auditor dispatch. Do not use fallback defaults.',
  );
});

test('keeps version labels writer-side', async () => {
  expect(flat(await sharedBody())).toContain("Labels stay in the writer's conversation and report; identify the target in each initial prompt by its actual identity and contents without its chain label or any sign that earlier versions were reviewed.");
});

test('OpenCode dispatch starts a fresh session for each attempt', async () => {
  expect(flat(await openCodeDispatch())).toContain("Omit `sessionID` on each attempt's first call.");
});
