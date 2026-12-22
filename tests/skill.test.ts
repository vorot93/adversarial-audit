import { readFile } from 'node:fs/promises';
import { expect, test } from 'bun:test';
import { parseOptions } from '../src/options.js';
import { parseSkillFile, renderAuditSkill, renderConfiguration } from '../src/skill.js';
import { sharedBody, sharedSkill } from './support/fixtures.js';

const dispatch = '## Host dispatch: Test\nDispatch rules.\n';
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
  for (const term of ['# Your Model', 'opencode.models', 'Code Mode', 'subagent` call', 'sessionID', 'agent: "general"']) {
    expect(body).not.toContain(term);
  }
});

test('OpenCode dispatch uses explore with an explicit model', async () => {
  const text = await openCodeDispatch();
  for (const term of ['agent: "explore"', 'explicit `model`', 'opencode.models', '# Your Model']) {
    expect(text).toContain(term);
  }
  expect(text).not.toContain('"general"');
});

test('OpenCode dispatch keeps one round pending until native background completion', async () => {
  const text = await openCodeDispatch();
  expect(text).not.toContain('foreground');
  expect(text).toContain('returns immediately with a `sessionID`');
  expect(text).toContain('completion notice for that session');
  expect(text).toContain('do not poll, resend, or dispatch another auditor');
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

// These assertions check the shipped instruction contract, not model obedience
// or a programmatic classification of the illustrative model references.
for (const [name, reviewers] of [
  ['same provider', { 'gateway/writer-family': 'gateway/other-family' }],
  ['same family through another gateway', { 'vendor/writer-family': 'gateway/writer-family#high' }],
] as const) {
  test(`renders both independence gates despite a user mapping with ${name}`, async () => {
    const body = await sharedBody();
    const text = renderAuditSkill(body, dispatch, parseOptions({ reviewers }));
    expect(text).toContain('The auditor must use both a different provider and a different model family/class\nfrom every known drafting contributor and the current discussing writer.');
    expect(text).toContain('Routing the same underlying vendor/family through another gateway does not establish\nindependence.');
    expect(text).toContain('If provider or family lineage is uncertain, ask the human to clarify before\ndispatch; do not infer independence from different catalog IDs.');
    expect(text).toContain('A user-requested candidate still has to satisfy both independence checks.');
    for (const [author, candidate] of Object.entries(reviewers)) {
      expect(text).toContain(`"${author}": [\n          "${candidate}"\n        ]`);
    }
  });
}

test('shared intake accepts confirmed conversational inputs and discloses actual drafting work', async () => {
  const body = await sharedBody();
  const text = renderAuditSkill(body, dispatch, parseOptions({}));
  expect(text).toContain('confirmed conversational intent, decisions, and human answers');
  expect(text).toContain('a separate brief file is not required.');
  expect(text).toContain('Identify substantive drafting contributions regardless of the agent\'s role label');
  expect(flat(text)).toContain('If material written by another model is already part of the target, count that model as a contributor.');
  expect(text).toContain('from every known drafting contributor and the current discussing writer.');
});

const flat = (text: string) => text.replace(/\s+/g, ' ');
test('shared skill defines the sequential reviewer chain', async () => {
  const text = flat(await sharedBody());
  for (const anchor of [
    'The `reviewers` value for that key is an ordered reviewer chain; a chain of one is an ordinary single-auditor audit.',
    'Check availability and both independence conditions for every chain member before dispatching the first member.',
    'Chain members may share a provider or model family with each other.',
    'Each member reviews blind in a fresh auditor session with the standard initial assignment and its own round count.',
    "A member's turn ends at approval or when it exhausts `maxRounds`; either way the chain proceeds to the next member.",
    "Never send a later member an earlier member's findings, dispositions, round files, or reports, and do not mention that earlier members ran.",
    'A Failed member pauses the chain for human direction; it never advances automatically.',
    'A chain is cleanly approved when the last effective-chain member approved, and every earlier effective-chain member that did not approve ended Changes Required with only accepted fixes that were applied before the next member reviewed the target.',
    'The handoff baseline is the version last reviewed by the latest effective-chain member that reviewed any version.',
    "Do not search the artifact directory's `audits/` tree. Only read a file there if it is explicitly named as the target.",
    'Round: current / maxRounds for this reviewer on this target.',
    "Recovery must establish the original driving model, the resolved chain, the current member with its session, model, round count, and unresolved findings, and completed members' outcomes with the versions they reviewed; ask when any of these are missing.",
    "A paused parent retains its resolved chain, its current member's session, model, round count, and unresolved findings, and completed members' outcomes with versions.",
    'If an outside edit or a previously unknown drafting contribution compromises a current or remaining member\'s independence, explain the collision and follow the Failed rule for that member.',
    'Reviewers: in order, each with model, session, rounds used/limit, outcome, and last reviewed version',
  ]) expect(text).toContain(anchor);
  expect(text).not.toContain('earlier audit reports out of the review');
  expect(text).not.toContain('Auditor: session and model');
  expect(text).not.toContain('ask before starting a replacement audit');
});

test('shared skill keeps the writer responsible for findings', async () => {
  const text = flat(await sharedBody());
  for (const anchor of [
    "Verify claims against the current documents, cited sources, and the human's actual answers in the writer's conversation, not only against the review context written for the auditor.",
    'Accept or dispute each with evidence.',
    'Accept a finding only when the evidence supports it.',
    "Never concede a finding the writer still disputes, or change a question's choices contrary to confirmed constraints.",
    'When revising, apply accepted fixes from an exhausting round before starting the next member,',
    'When revising, evaluate each recommendation independently; agreeing that a problem exists does not mean agreeing with the proposed remedy.',
    'The same driving model formulates, applies, and self-checks each justified in-scope correction.',
    'Do not delegate writing or copy replacement text or patches from an auditor.',
    'Leave authorship to the writer: do not draft replacement wording, patches, ready-to-present choices, or revised deliverables, and do not edit the target.',
    'Keep the review read-only and leave the drafting of any further changes to the writer.',
    'If the session switches to a different writer model, pause the active audit and ask to restore the original driving model.',
    'Preserve the chain and round counts; do not continue it or write revisions under a different model.',
    '| Approved | The member accepted the version at its last round and the writer has no remaining blocking objection. |',
  ]) expect(text).toContain(anchor);
});

// These full-text snapshots review the rendered artifact, not model obedience.
// Native pressure scenarios require separate controller-owned verification.
for (const [name, input] of [
  ['default', {}],
  ['custom', {
    reviewers: { 'gateway/team/writer': 'other/reviewer#high' },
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
  const text = flat(body);
  for (const anchor of [
    'The target can be anything the writer and auditors can inspect, including work in the current conversation.',
    'If the task is clear, proceed; do not ask permission to adapt the workflow or require a file, an approved spec, or a target category just to start.',
    'when auditing a code-review report, verify its factual claims against the reviewed code and relevant tests or logs',
    'Keep the target as-is unless the user authorizes revisions or an active authoring workflow calls for them.',
    'Do not spend rounds seeking approval of an unchanged target with confirmed defects.',
    'Synthesize verified findings and their consequences across all members',
    'Deliver these findings even if changes are required.',
  ]) expect(text).toContain(anchor);
});

test('renders a configuration error block for invalid options', () => {
  expect(renderConfiguration(parseOptions({ maxRounds: 0 }))).toStartWith(
    '## Configuration error\n\nRequest correction from the human before auditor dispatch. Do not use fallback defaults.',
  );
});

test('keeps version labels writer-side', async () => {
  expect(flat(await sharedBody())).toContain("Labels stay in the writer's conversation and report; a member's prompts identify the target by its actual identity and contents without its chain label or any sign that earlier versions were reviewed.");
});

test('OpenCode dispatch starts a fresh session for each reviewer', async () => {
  expect(flat(await openCodeDispatch())).toContain("Omit `sessionID` on each chain member's first call.");
});
