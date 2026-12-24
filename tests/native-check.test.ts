import { expect, test } from 'bun:test';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import type { Plugin, Skill } from '@opencode/plugin';
import checker from './native/check-plugin.js';
import { skillInfo } from './support/registry.js';

// A correctly registered shared skill always carries its configuration block
// and registry marker; the synthetic body models that structure.
const sharedSkill = '# Adversarial Audit\nbrainstorming: integrated\n## Configuration\n\n{}\n\n<!-- adversarial-audit:opencode -->\n';

const expectations = {
  reviewer: {
    id: 'adversarial-auditor', mode: 'subagent', hidden: false,
    description: 'Read only', system: 'Review every page',
    permissions: [{ action: '*', resource: '*', effect: 'deny' }, { action: 'read', resource: '*', effect: 'allow' }],
  },
  bodies: {
    brainstorming: '# Design fixture\n',
    'writing-plans': null,
    'adversarial-audit': sharedSkill,
  },
  paths: {
    brainstorming: '/skills/brainstorming/SKILL.md',
    'writing-plans': null,
    'adversarial-audit': '/skills/adversarial-audit/SKILL.md',
  },
  statuses: ['brainstorming: integrated'],
};

const sources = () => [
  skillInfo('brainstorming', '# Design fixture\n'),
  skillInfo('adversarial-audit', sharedSkill),
];

async function check(input: unknown, skills = sources(), replay?: (skills: Skill.Info[]) => void,
  profiles: (reloads: number) => object[] = () => [expectations.reviewer]) {
  const parent = join(homedir(), '.superpowers/adversarial-audit/verification');
  await mkdir(parent, { recursive: true });
  const directory = await mkdtemp(join(parent, 'checker-test-'));
  const previous = { output: process.env.AUDIT_CHECK_OUTPUT, input: process.env.AUDIT_CHECK_EXPECTATIONS };
  const output = join(directory, 'result.json');
  let skillReloads = 0;
  let commandReloads = 0;
  let agentReloads = 0;
  const agent = {
    list: async () => ({ location: { directory: '/fixture' }, data: structuredClone(profiles(agentReloads)) }),
    reload: async () => { agentReloads++; },
  };
  const skill = {
    list: async () => ({ location: { directory: '/fixture' }, data: structuredClone(skills) }),
    reload: async () => { skillReloads++; replay?.(skills); },
  } satisfies Pick<Plugin.Context['skill'], 'list' | 'reload'>;
  const command = {
    list: async () => ({ location: { directory: '/fixture' }, data: [{ name: 'audit' }] }),
    reload: async () => { commandReloads++; },
  } satisfies Pick<Plugin.Context['command'], 'list' | 'reload'>;
  try {
    process.env.AUDIT_CHECK_OUTPUT = output;
    process.env.AUDIT_CHECK_EXPECTATIONS = join(directory, 'expectations.json');
    await writeFile(process.env.AUDIT_CHECK_EXPECTATIONS, JSON.stringify(input));
    // The checker needs only these native read/reload capabilities; real I/O stays real.
    const ctx = { app: { version: 'fixture' }, skill, command, agent } as unknown as Plugin.Context;
    let error: unknown;
    try { await checker.setup(ctx); } catch (caught) { error = caught; }
    const result = JSON.parse(await readFile(output, 'utf8'));
    return { error, result, skillReloads, commandReloads, agentReloads };
  } finally {
    for (const [key, value] of [
      ['AUDIT_CHECK_OUTPUT', previous.output], ['AUDIT_CHECK_EXPECTATIONS', previous.input],
    ] as const) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    await rm(directory, { recursive: true, force: true });
  }
}

test('checker requires the exact reviewer across three reloads', async () => {
  const result = await check(expectations);
  expect(result.agentReloads).toBe(3);
  expect(result.result.reviewer).toEqual(expectations.reviewer);
  expect((await check({ ...expectations, reviewer: undefined })).result.ok).toBe(false);
  const profile = expectations.reviewer;
  for (const n of [0, 1, 2, 3]) {
    for (const changed of [[], [profile, profile], ...[
      { description: 'changed' }, { system: 'other' }, { hidden: true }, { mode: 'all' },
      { model: { id: 'other', providerID: 'test' } }, { permissions: [...profile.permissions].reverse() },
    ].map(fields => [{ ...profile, ...fields }])]) {
      const failure = await check(expectations, sources(), undefined, i => i === n ? changed : [profile]);
      expect(failure.result.ok).toBe(false);
      expect(failure.agentReloads).toBe(n);
    }
  }
});

test('native checker accepts independent body/path expectations, absent skills, and three reloads', async () => {
  const result = await check(expectations);
  expect(result.error).toBeUndefined();
  expect(result.result).toMatchObject({ ok: true, version: 'fixture', reloads: 3 });
  expect(result.result.skills.data.find((skill: Skill.Info) => skill.id === 'brainstorming')).toMatchObject({
    path: '/skills/brainstorming/SKILL.md', content: '# Design fixture\n',
  });
  expect(result.skillReloads).toBe(3);
  expect(result.commandReloads).toBe(3);
});

test('native checker rejects correct bodies at the wrong stable path', async () => {
  const skills = sources();
  skills[0] = { ...skills[0]!, path: '/normalized/SKILL.md' as Skill.Info['path'] };
  const result = await check(expectations, skills);
  expect(result.error).toBeDefined();
  expect(result.result).toMatchObject({ ok: false });
  expect(result.result.error).toContain('brainstorming: exact native path');
});

for (const [name, body, path] of [
  ['missing', undefined, undefined],
  ['absent', null, null],
  ['empty body', '', '/skills/adversarial-audit/SKILL.md'],
  ['blank body', ' \n', '/skills/adversarial-audit/SKILL.md'],
  ['empty path', '# Adversarial Audit\n', ''],
  ['blank path', '# Adversarial Audit\n', ' \t'],
] as const) {
  test(`native checker rejects ${name} shared skill expectations`, async () => {
    const bodies: Record<string, string | null> = { ...expectations.bodies };
    const paths: Record<string, string | null> = { ...expectations.paths };
    if (body === undefined) delete bodies['adversarial-audit'];
    else bodies['adversarial-audit'] = body;
    if (path === undefined) delete paths['adversarial-audit'];
    else paths['adversarial-audit'] = path;
    const result = await check({ ...expectations, bodies, paths });
    expect(result.error).toBeDefined();
    expect(result.result.ok).toBe(false);
    expect(result.result.error).toContain('shared audit skill');
  });
}

test('native checker rejects an incomplete shared body even with its heading and status', async () => {
  const result = await check({
    ...expectations,
    bodies: { ...expectations.bodies, 'adversarial-audit': '# Adversarial Audit\nbrainstorming: integrated\n## Configuration\n' },
  });
  expect(result.error).toBeDefined();
  expect(result.result.error).toContain('adversarial-audit: full native body');
});

for (const [name, marker] of [
  ['configuration', 'shared audit skill configuration block'],
  ['registry marker', 'shared audit skill registry marker'],
] as const) {
  test(`native checker rejects a shared skill without its ${name} even when expectations match`, async () => {
    const body = name === 'configuration'
      ? '# Adversarial Audit\nbrainstorming: integrated\n'
      : '# Adversarial Audit\nbrainstorming: integrated\n## Configuration\n\n{}\n';
    const skills = [skillInfo('brainstorming', '# Design fixture\n'), skillInfo('adversarial-audit', body)];
    const result = await check({ ...expectations, bodies: { ...expectations.bodies, 'adversarial-audit': body } }, skills);
    expect(result.error).toBeDefined();
    expect(result.result.ok).toBe(false);
    expect(result.result.error).toContain(marker);
  });
}

test('native checker rejects a configuration-error render and omitted adapted-skill expectations', async () => {
  const errorBody = '# Adversarial Audit\nbrainstorming: integrated\n## Configuration error\n\nRequest correction from the human.\n\n<!-- adversarial-audit:opencode -->\n';
  const rendered = [skillInfo('brainstorming', '# Design fixture\n'), skillInfo('adversarial-audit', errorBody)];
  const errorResult = await check({ ...expectations, bodies: { ...expectations.bodies, 'adversarial-audit': errorBody } }, rendered);
  expect(errorResult.error).toBeDefined();
  expect(errorResult.result.ok).toBe(false);
  expect(errorResult.result.error).toContain('configuration block');

  const bodies: Record<string, string | null> = { ...expectations.bodies };
  delete bodies['writing-plans'];
  const paths: Record<string, string | null> = { ...expectations.paths };
  delete paths['writing-plans'];
  const omitted = await check({ ...expectations, bodies, paths });
  expect(omitted.error).toBeDefined();
  expect(omitted.result.ok).toBe(false);
  expect(omitted.result.error).toContain('writing-plans: adapted skill expectations are required');
});

for (const [name, paths] of [
  ['missing paths', undefined],
  ['missing ID', { 'writing-plans': null }],
  ['extra ID', { ...expectations.paths, extra: '/extra/SKILL.md' }],
  ['absent body with present path', { ...expectations.paths, 'writing-plans': '/skills/writing-plans/SKILL.md' }],
  ['present body with null path', { ...expectations.paths, brainstorming: null }],
] as const) {
  test(`native checker rejects ${name} expectations`, async () => {
    const result = await check({ ...expectations, paths });
    expect(result.error).toBeDefined();
    expect(result.result).toMatchObject({ ok: false });
    expect(result.result.error).toContain('path expectations');
  });
}

test('the checker result carries only in-scope skills and commands', async () => {
  const secret = 'UNRELATED-FIXTURE-CONTENT';
  const skills = [...sources(), skillInfo('unrelated', `${secret}\n`)];
  const result = await check(expectations, skills);
  expect(result.error).toBeUndefined();
  expect(result.result.ok).toBe(true);
  expect(result.result.skills.data.some((skill: Skill.Info) => skill.id === 'unrelated')).toBe(false);
  expect(JSON.stringify(result.result)).not.toContain(secret);
  expect(result.result.commands.data).toEqual([{ name: 'audit' }]);
});

test('native checker rejects a path changed only during replay', async () => {
  const result = await check(expectations, sources(), skills => {
    skills[0] = { ...skills[0]!, path: '/changed/SKILL.md' as Skill.Info['path'] };
  });
  expect(result.error).toBeDefined();
  expect(result.result).toMatchObject({ ok: false });
  expect(result.result.error).toContain('skill replay 1');
});

test('native checker still rejects incomplete bodies even at the correct path', async () => {
  const skills = sources();
  skills[0] = { ...skills[0]!, content: '# Design' };
  const result = await check(expectations, skills);
  expect(result.error).toBeDefined();
  expect(result.result.error).toContain('brainstorming: full native body');
});
