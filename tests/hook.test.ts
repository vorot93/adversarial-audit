import { expect, test } from 'bun:test';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { statSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { parseOptions } from '../src/options.js';
import { renderConfiguration } from '../src/skill.js';
import { configVectors } from './support/config-vectors.js';
import { skillIDs } from './support/fixtures.js';
import { addonRoot, hookContext, repoRoot, runAuthoringHook, runHook, silent } from './support/hook.js';

const read = (path: string) => readFile(join(repoRoot, path), 'utf8');
const reference = await read('skills/adversarial-audit/references/claude-code.md');

const auditLoad = {
  hook_event_name: 'PostToolUse',
  tool_name: 'Skill',
  tool_input: { skill: 'adversarial-audit:adversarial-audit' },
};

const skillLoad = (skill: string) => JSON.stringify({ ...auditLoad, tool_input: { skill } });
const typedCommand = (command: string) => JSON.stringify({
  hook_event_name: 'UserPromptExpansion', expansion_type: 'slash_command', command_name: command, command_source: 'plugin',
});
const amendment = (id: string) => readFile(join(addonRoot, 'hooks', `${id}.md`), 'utf8');

// The context a successful run adds; it must exit 0 and write nothing to stderr.
async function emitted(input: string, env: Record<string, string> = {}) {
  const { exitCode, stdout, stderr } = await runHook(input, env);
  expect({ exitCode, stderr }).toEqual({ exitCode: 0, stderr: '' });
  return hookContext(stdout);
}

async function authoringContext(event: string, file: string, env: Record<string, string> = {}) {
  const { exitCode, stdout, stderr } = await runAuthoringHook(event, file, env, skillLoad(`superpowers:${file}`));
  expect({ exitCode, stderr }).toEqual({ exitCode: 0, stderr: '' });
  return hookContext(stdout);
}

async function auditContext(env: Record<string, string> = {}, input = JSON.stringify(auditLoad)) {
  const output = await emitted(input, env);
  expect(output?.event).toBe('PostToolUse');
  return output!.context;
}

// The rendered block's JSON body, with its 4-space indentation removed.
function blockJson(context: string, heading: string): any {
  const start = context.lastIndexOf(`${heading}\n\n`);
  expect(start).toBeGreaterThanOrEqual(0);
  const json = context.slice(context.indexOf('\n    {', start) + 1);
  return JSON.parse(json.split('\n').map(line => line.replace(/^ {4}/, '')).join('\n'));
}

const errorPrefix = renderConfiguration({ ok: false, message: '' }).split('\n').slice(0, 3).join('\n');

test('audit skill load emits the Claude Code reference and configuration', async () => {
  expect(await auditContext()).toBe(reference + '\n' + renderConfiguration(parseOptions({})));
});

for (const vector of configVectors.filter(v => v.env !== undefined)) {
  test(`configuration matches OpenCode for every vector: ${vector.name}`, async () => {
    const context = await auditContext(vector.env);
    expect(context.startsWith(reference + '\n')).toBe(true);
    if (vector.valid) {
      // Every valid env vector has an OpenCode equivalent to compare with.
      expect(vector.options).toBeDefined();
      expect(context).toEndWith(renderConfiguration(parseOptions(vector.options)));
      return;
    }
    const block = context.slice(reference.length + 1);
    expect(block.startsWith(errorPrefix + '\n\n    {\n')).toBe(true);
    expect(block).toContain('Request correction from the human before auditor dispatch.');
    expect(blockJson(context, '## Configuration error').message).toStartWith(`${vector.errorKey}:`);
    expect(context).not.toContain('"maxRounds": 5');
  });
}

test('escapes special characters in configuration', async () => {
  const value = ' a "b" \\ c\tü\u0001 ';
  const context = await auditContext({ CLAUDE_PLUGIN_OPTION_ARTIFACTDIRECTORY: value });
  expect(blockJson(context, '## Configuration').artifactDirectory).toBe(value.trim());
  expect(context).toEndWith(renderConfiguration(parseOptions({ artifactDirectory: value })));
});

test('routes pretty-printed input', async () => {
  expect(await auditContext({}, JSON.stringify(auditLoad, null, 2))).toBe(await auditContext());
});

test('authoring skills receive their amendment on load and on typed commands', async () => {
  for (const id of skillIDs) {
    for (const event of ['PostToolUse', 'UserPromptExpansion']) {
      expect(await authoringContext(event, id)).toEqual({ event, context: await amendment(id) });
    }
  }
});

test('the base hook does not respond to Superpowers Skill loads or typed commands', async () => {
  for (const id of skillIDs) {
    expect(await runHook(skillLoad(`superpowers:${id}`))).toEqual(silent);
    expect(await runHook(typedCommand(`superpowers:${id}`))).toEqual(silent);
  }
});

test('ignores look-alike names', async () => {
  for (const name of ['adversarial-audit:adversarial-audit-extra', 'other:adversarial-audit', 'adversarial-audit:audit', 'adversarial-audit']) {
    for (const input of [skillLoad(name), typedCommand(name)]) {
      expect(await runHook(input)).toEqual(silent);
    }
  }
});

test('reads the loaded skill from the tool input only', async () => {
  // A later "skill" key elsewhere in the input must not replace the loaded one.
  const withResponse = (skill: string) =>
    JSON.stringify({ hook_event_name: 'PostToolUse', tool_input: { skill }, tool_response: { skill: 'x' } });
  expect(await auditContext({}, withResponse('adversarial-audit:adversarial-audit'))).toBe(await auditContext());

  // Strings that look like keys, braces, and key order do not confuse the scan.
  const tricky = '{"tool_input": {"args": "а \\"skill\\": \\"x\\" } \\\\", "skill": "adversarial-audit:adversarial-audit"},'
    + ' "hook_event_name": "PostToolUse"}';
  expect(JSON.parse(tricky).tool_input.skill).toBe('adversarial-audit:adversarial-audit');
  expect(await auditContext({}, tricky)).toBe(await auditContext());

  for (const input of [
    { hook_event_name: 'PostToolUse', tool_input: {}, tool_response: auditLoad.tool_input },
    { hook_event_name: 'PostToolUse', tool_input: { nested: auditLoad.tool_input } },
    { hook_event_name: 'PostToolUse', ...auditLoad.tool_input },
    { tool_input: { hook_event_name: 'PostToolUse', ...auditLoad.tool_input } },
  ]) {
    expect(await runHook(JSON.stringify(input))).toEqual(silent);
  }
  const addonInput = tricky.replace('adversarial-audit:adversarial-audit', 'superpowers:brainstorming');
  const addon = await runAuthoringHook('PostToolUse', '', {}, addonInput);
  expect(hookContext(addon.stdout)).toEqual({ event: 'PostToolUse', context: await amendment('brainstorming') });
  for (const input of [
    { tool_input: {}, tool_response: { skill: 'superpowers:brainstorming' } },
    { tool_input: { nested: { skill: 'superpowers:brainstorming' } } },
    { tool_input: { skill: 'superpowers:brainstorming-extra' } },
  ]) expect(await runAuthoringHook('PostToolUse', '', {}, JSON.stringify(input))).toEqual(silent);
});

test('fails open', async () => {
  const empty = await mkdtemp(join(tmpdir(), 'audit-hook-'));
  try {
    const cases: [string, Record<string, string | undefined>][] = [
      ['', {}],
      [JSON.stringify(auditLoad), { CLAUDE_PLUGIN_ROOT: undefined }],
      [JSON.stringify(auditLoad), { CLAUDE_PLUGIN_ROOT: empty }],
      ['{"hook_event_name": "PostToolUse", "tool_input": {', {}],
      [JSON.stringify({ hook_event_name: 'UserPromptExpansion', command_name: 'other:thing' }), {}],
      [JSON.stringify({ ...auditLoad, tool_input: { skill: 'other:thing' } }), {}],
      [JSON.stringify({ hook_event_name: 'SessionStart', source: 'startup' }), {}],
    ];
    for (const [input, env] of cases) {
      expect(await runHook(input, env)).toEqual(silent);
    }
    expect(await runAuthoringHook('PostToolUse', '', { CLAUDE_PLUGIN_ROOT: empty }, skillLoad('superpowers:brainstorming'))).toEqual(silent);
    expect(await runAuthoringHook('UserPromptExpansion', 'writing-plans', { CLAUDE_PLUGIN_ROOT: undefined })).toEqual(silent);
    expect(await runAuthoringHook('SessionStart', 'startup')).toEqual(silent);
  } finally {
    await rm(empty, { recursive: true });
  }
});

test('stays under the context limit', async () => {
  let longest = 0;
  for (const vector of configVectors.filter(v => v.env !== undefined)) {
    longest = Math.max(longest, (await auditContext(vector.env)).length);
  }
  const outputs = [
    await emitted(JSON.stringify({ hook_event_name: 'SessionStart', source: 'compact' })),
    await authoringContext('SessionStart', 'compact'),
    ...await Promise.all(skillIDs.map(id => authoringContext('PostToolUse', id))),
  ];
  for (const output of outputs) {
    expect(output).not.toBeNull();
    longest = Math.max(longest, Buffer.byteLength(output!.context));
  }
  expect(longest).toBeLessThan(10_000);
});

test('oversized configuration returns a complete correction notice', async () => {
  const mappings = Array.from({ length: 100 }, (_, i) => `provider/writer-${i}=other/reviewer-model#high`).join(',');
  const cases: Record<string, string>[] = [
    { CLAUDE_PLUGIN_OPTION_REVIEWERS: mappings },
    { CLAUDE_PLUGIN_OPTION_REVIEWERS: Array.from({ length: 150 }, (_, i) => `provider/writer=other/reviewer-${i}#high`).join(',') },
    { CLAUDE_PLUGIN_OPTION_REVIEWERS: 'invalid'.repeat(2_000) },
    { CLAUDE_PLUGIN_OPTION_ARTIFACTDIRECTORY: '筆'.repeat(2_000) },
  ];
  for (const env of cases) {
    const context = await auditContext(env);
    expect(Buffer.byteLength(context)).toBeLessThanOrEqual(10_000);
    expect(context.startsWith('## Audit context unavailable\n')).toBe(true);
    expect(context).toContain('reload');
    expect(context).toContain('Do not dispatch');
    expect(context).not.toContain('## Configuration\n');
    expect(context).not.toContain('## Host dispatch:');
  }
});

test('context budget counts decoded bytes and preserves the exact boundary', async () => {
  const base = await auditContext({ CLAUDE_PLUGIN_OPTION_ARTIFACTDIRECTORY: 'x' });
  const directory = 'x'.repeat(10_000 - Buffer.byteLength(base) + 1);
  const context = await auditContext({ CLAUDE_PLUGIN_OPTION_ARTIFACTDIRECTORY: directory });
  expect(Buffer.byteLength(context)).toBe(10_000);
  expect(context).toBe(reference + '\n' + renderConfiguration(parseOptions({ artifactDirectory: directory })));
  expect(JSON.stringify(context).length).toBeGreaterThan(10_000);
  const oversized = await auditContext({ CLAUDE_PLUGIN_OPTION_ARTIFACTDIRECTORY: directory + 'x' });
  expect(oversized.startsWith('## Audit context unavailable\n')).toBe(true);
});

test('duplicate reviewer error names the reviewer and writer', async () => {
  const context = await auditContext({ CLAUDE_PLUGIN_OPTION_REVIEWERS: 'a/w=b/r,a/w=b/r' });
  expect(blockJson(context, '## Configuration error').message)
    .toBe('reviewers: reviewer "b/r" is listed more than once for writer "a/w"');
});

test('a malformed chain member rejects the whole configuration and is named', async () => {
  const context = await auditContext({ CLAUDE_PLUGIN_OPTION_REVIEWERS: 'a/w=b/r,a/w=bad,a/w=c/r' });
  expect(blockJson(context, '## Configuration error').message).toContain('"a/w=bad"');
  expect(context).not.toContain('## Configuration\n');
});

test('oversized context assets return a notice for each hook event', async () => {
  const parent = join(homedir(), '.superpowers', 'adversarial-audit');
  await mkdir(parent, { recursive: true });
  const root = await mkdtemp(join(parent, 'hook-context-'));
  try {
    for (const path of [
      'skills/adversarial-audit/references/claude-code.md',
      'hooks/brainstorming.md',
      'hooks/writing-plans.md',
      'hooks/compact.md',
    ]) {
      await mkdir(dirname(join(root, path)), { recursive: true });
      await writeFile(join(root, path), 'x'.repeat(10_001));
    }
    const env = { CLAUDE_PLUGIN_ROOT: root };
    const outputs = [
      ['PostToolUse', await emitted(JSON.stringify(auditLoad), env)],
      ['SessionStart', await emitted(JSON.stringify({ hook_event_name: 'SessionStart', source: 'compact' }), env)],
      ['SessionStart', await authoringContext('SessionStart', 'compact', env)],
      ['PostToolUse', await authoringContext('PostToolUse', 'brainstorming', env)],
      ['UserPromptExpansion', await authoringContext('UserPromptExpansion', 'writing-plans', env)],
    ] as const;
    for (const [event, output] of outputs) {
      expect(output?.event).toBe(event);
      expect(output?.context.startsWith('## Audit context unavailable\n')).toBe(true);
      expect(Buffer.byteLength(output!.context)).toBeLessThanOrEqual(10_000);
    }
  } finally {
    await rm(root, { recursive: true });
  }
});

test('hook is executable and registered for every event', async () => {
  expect(statSync(join(repoRoot, 'hooks/audit-context')).mode & 0o111).not.toBe(0);
  const json = JSON.parse(await read('hooks/hooks.json'));
  expect(Object.keys(json)).toEqual(['hooks']);
  // Quoted so a plugin root containing spaces stays one word.
  const command = [{ type: 'command', command: '"${CLAUDE_PLUGIN_ROOT}/hooks/audit-context"' }];
  expect(json.hooks).toEqual({
    PostToolUse: [{ matcher: 'Skill', hooks: command }],
    SessionStart: [{ matcher: 'compact', hooks: command }],
  });
  expect(statSync(join(addonRoot, 'hooks/authoring-context')).mode & 0o111).not.toBe(0);
  const addon = JSON.parse(await readFile(join(addonRoot, 'hooks/hooks.json'), 'utf8'));
  const authoring = (event: string, id: string) => ({
    type: 'command', command: '"${CLAUDE_PLUGIN_ROOT}/hooks/authoring-context" ' + `${event} ${id}`.trimEnd(),
  });
  expect(addon).toEqual({ hooks: {
    PostToolUse: [{ matcher: 'Skill', hooks: [authoring('PostToolUse', '')] }],
    UserPromptExpansion: skillIDs.map(id => ({
      matcher: `^superpowers:${id}$`, hooks: [authoring('UserPromptExpansion', id)],
    })),
    SessionStart: [{ matcher: 'compact', hooks: [authoring('SessionStart', 'compact')] }],
  } });
});

test('reference covers the dispatch contract', () => {
  expect(reference).toStartWith('## Host dispatch: Claude Code\n');
  for (const text of [
    'anthropic/<base model id>', 'ses_audit', 'opencode session list --format json', '--agent explore',
    'run_in_background', 'timeout 30m', "perl -e 'alarm shift; exec @ARGV' 1800", '124', '142',
    'opencode session export', '## Assessment', 'opencode models', 'Do not pass `--auto`', '< /dev/null',
  ]) {
    expect(reference).toContain(text);
  }
  const runLines = reference.split('\n').filter(line => line.includes('opencode run'));
  expect(runLines.length).toBeGreaterThan(0);
  for (const line of runLines) expect(line).toContain('< /dev/null');
  // The prompt is attached, not substituted: Claude Code permission rules
  // prompt for or block command substitution.
  const commands = reference.split('\n').filter(line => line.includes('opencode run --agent'));
  expect(commands.length).toBeGreaterThan(0);
  for (const line of commands) {
    expect(line).toContain("--title 'audit: <slug>' -f '<work dir>/round<N>-prompt.md' 'Your audit assignment for this"
      + " round is the attached file, already delivered with this message; follow it exactly and reply in the format it specifies.' < /dev/null");
  }
  expect(reference).not.toContain('$(cat');
});

test('reference covers recovery and identity rules', () => {
  for (const text of [
    'ask the human which mapping entry applies', 'round<N>-prompt.md', 'round<N>-reply.md', 'round<N>.log',
    'do not poll or sleep', 'Session not found', 'Resend only if the round\'s prompt is absent',
    'recovering an existing reply adds no round', 'ask the human if the prompt arrived without a reply',
    // Denied redirections: same command, reply saved by the writer.
    'run the same command without the output redirections', 'background task\'s output',
    'save the reply text to `round<N>-reply.md` with the Write tool',
    // A reply without the Assessment heading is delivered but misformatted.
    'format problem, not non-delivery', 'restate', 'that follow-up counts as a round',
    // Auto-rejection blocks one tool call; it is not a credential boundary.
    'blocks only that tool call', 'its shell can still read the same file',
  ]) {
    expect(reference.replace(/\s+/g, ' ')).toContain(text);
  }
});

test('reference exports to a file and keeps diagnostics out of the export', () => {
  const exportCommands = reference.split('\n').filter(line => line.startsWith('opencode session export'));
  expect(exportCommands).toEqual([
    "opencode session export '<session id>' > '<work dir>/round<N>-export.json' 2>> '<work dir>/round<N>.log'",
  ]);
});

test('reference completion check names the 2.2.5 export evidence', () => {
  const text = reference.replace(/\s+/g, ' ');
  for (const phrase of [
    // Exit 0 does not make an export complete: a pipe can cut it silently.
    'truncated despite exit 0', 'complete JSON document',
    // The end-of-turn record; its absence refuses the round rather than waiting.
    '`idle`', '`outcome: "succeeded"`', 'a missing `idle` does not show that the turn is still running',
    // Tool state lives in state.status; executed: false is normal. A settled tool
    // error is weighed for recovery, not rejected outright; unsettled tools fail.
    '`state.status`', '`executed: false`', '`synthetic`',
    'every tool settled (`state.status` `completed` or `error`)', 'is not a failed turn',
    'neither recovered that input nor states it could not examine it, completion is ambiguous',
    '`streaming` or `running` tool',
    // A stopped dispatch command has no completion notice to wait for.
    'While the round\'s background command is still running', 'Once it has stopped',
  ]) expect(text).toContain(phrase);
});

test("reference's export summary keeps completion evidence and drops tool output", async () => {
  if (!Bun.which('jq')) throw new Error('jq is required to check the reference export summary');
  const commands = reference.split('\n').filter(line => line.startsWith('jq '));
  expect(commands).toHaveLength(1);
  const fixture = join(repoRoot, 'tests/fixtures/opencode-2.2.5-export.json');
  const run = async (path: string) => {
    const child = Bun.spawn(['sh', '-c', commands[0]!.replace("'<work dir>/round<N>-export.json'", `'${path}'`)], {
      stdout: 'pipe', stderr: 'pipe',
    });
    const [stdout, exitCode] = await Promise.all([new Response(child.stdout).text(), child.exited]);
    return { stdout, exitCode };
  };

  const { stdout, exitCode } = await run(fixture);
  expect(exitCode).toBe(0);
  const transport = (message: string) => ({ type: 'provider.transport', message });
  expect(stdout.trim().split('\n').map(line => JSON.parse(line))).toEqual([
    { type: 'agent-switched' },
    { type: 'user', file: 'round1-prompt.md' },
    // A settled tool error stays visible with its input so the writer can judge recovery.
    {
      type: 'assistant', finish: 'tool-calls', completed: 1005,
      tools: [{ name: 'read', input: '{"path":"spec.mdx"}', error: 'File not found: spec.mdx' }], text: 'Reading the target.',
    },
    { type: 'assistant', finish: 'tool-calls', completed: 1008, tools: ['completed'] },
    { type: 'assistant', finish: 'stop', completed: 1011, text: '## Assessment\nApproved\n\n## Findings\nNone.' },
    { type: 'idle', outcome: 'succeeded' },
    { type: 'agent-switched' },
    { type: 'user', file: 'round2-prompt.md' },
    { type: 'assistant', finish: 'error', completed: 1016, error: transport('Timed out waiting for response data') },
    { type: 'synthetic' },
    { type: 'idle', outcome: 'failed', error: transport('Timed out waiting for response headers') },
  ]);
  expect(stdout).not.toContain('BULKY TOOL OUTPUT');

  // A cut-off export fails visibly instead of summarizing a partial session.
  const parent = join(homedir(), '.superpowers', 'adversarial-audit');
  await mkdir(parent, { recursive: true });
  const root = await mkdtemp(join(parent, 'export-summary-'));
  try {
    const truncated = join(root, 'export.json');
    const full = await readFile(fixture, 'utf8');
    await writeFile(truncated, full.slice(0, full.indexOf('"msg_07"')));
    expect((await run(truncated)).exitCode).not.toBe(0);
  } finally {
    await rm(root, { recursive: true });
  }
});

// Configured mappings share the reference's 10,000-byte hook budget; keep room
// for six writers' chains plus spare bytes for reference growth.
test('reference leaves room for a six-writer reviewer configuration', async () => {
  const reviewers = ['xai/grok-4.7#xhigh', 'openai/gpt-6-astra#high', 'zai-coding-plan/glm-5.3#max'];
  const writers = ['opus-5-5', 'fable-5-1', 'sonnet-5-5', 'haiku-5-5', 'opus-5-1', 'sonnet-5-1'];
  const context = await auditContext({
    CLAUDE_PLUGIN_OPTION_REVIEWERS: writers.flatMap(w => reviewers.map(r => `anthropic/claude-${w}=${r}`)).join(','),
    CLAUDE_PLUGIN_OPTION_ARTIFACTDIRECTORY: '/Users/someone/.superpowers/adversarial-audit',
  });
  expect(context.startsWith(reference + '\n## Configuration\n')).toBe(true);
  expect(Buffer.byteLength(context)).toBeLessThanOrEqual(9_500);
});

test('SessionStart compact emits each plugin’s own reload pointer', async () => {
  const output = await emitted(JSON.stringify({ hook_event_name: 'SessionStart', source: 'compact' }));
  expect(output).toEqual({ event: 'SessionStart', context: await read('hooks/compact.md') });
  const base = output!.context;
  expect(base).toStartWith('## adversarial-audit after compaction\n');
  expect(base).not.toContain('superpowers:');
  const addon = await authoringContext('SessionStart', 'compact');
  expect(addon).toEqual({ event: 'SessionStart', context: await amendment('compact') });
  expect(addon!.context).toStartWith('## superpowers-adversarial-audit after compaction\n');
  for (const text of [
    'superpowers:brainstorming', 'superpowers:writing-plans', 'Skill tool',
    'continue from where you were', "do not restart that skill's checklist",
  ]) expect(addon!.context).toContain(text);
  for (const text of ['adversarial-audit:adversarial-audit', 'interruption rules', 'active question audit',
    'paused enclosing audit', 'target, session, model, and round count separately',
  ]) expect(base).toContain(text);
});

test('SessionStart other than compact emits nothing', async () => {
  for (const source of ['startup', 'resume', 'clear']) {
    expect(await runHook(JSON.stringify({ hook_event_name: 'SessionStart', source }))).toEqual(silent);
  }
});

test('Claude Code reference and compaction pointer track each chain member', async () => {
  const flatText = (t: string) => t.replace(/\s+/g, ' ');
  expect(flatText(reference)).toContain("Before each chain member's round 1, choose a new session ID");
  expect(flatText(reference)).toContain('the chain position, session ID, and round count come from the conversation');
  const compact = flatText(await read('hooks/compact.md'));
  for (const part of ['resolved chain', 'remaining members', 'unresolved findings', 'completed members']) expect(compact).toContain(part);
});
