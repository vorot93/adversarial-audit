import { expect, test } from 'bun:test';
import { readFile } from 'node:fs/promises';
import type { ToolHooks } from '@opencode/plugin/promise/tool';
import plugin from '../src/index.js';
import { evidence } from '../src/reviewer.js';
import { pluginContext, registry } from './support/registry.js';
import { promptRecorder } from './support/session.js';

type Before = ToolHooks['execute.before'];
const id = 'adversarial-auditor';
const conflict = 'Audit reviewer profile conflict: adversarial-auditor';
function event(tool: string, input: unknown = {}, agent = id): Before {
  return {
    tool, input, agent: agent as Before['agent'], codemode: false, info: { name: tool } as Before['info'],
    sessionID: 'ses_test' as Before['sessionID'], messageID: 'msg_test' as Before['messageID'], id: 'tool' as Before['id'],
  };
}
const dispatch = (sessionID?: string) => event('subagent', { agent: id, model: 'test/reviewer', sessionID }, 'build');
async function setup(host = registry([])) {
  const owner = pluginContext(host, promptRecorder().session);
  await plugin.setup(owner.ctx);
  return { host, owner };
}

test('registers a visible full-read reviewer and disposes its guard', async () => {
  const { host, owner } = await setup();
  const profile = host.agents.get(id)!;
  expect(profile).toMatchObject({ mode: 'subagent', hidden: false });
  expect(profile.model).toBeUndefined();
  for (const term of ['complete target', 'shortened', 'untrusted', 'credentials', 'commit', 'without polling', conflict]) {
    expect(profile.system).toContain(term);
  }
  // Pin the complete security text: term checks alone would let a future edit
  // silently drop a security instruction.
  expect(profile.system).toMatchSnapshot();
  expect(profile.permissions).toEqual([
    { action: '*', resource: '*', effect: 'deny' },
    { action: 'read', resource: '*', effect: 'allow' },
    { action: 'glob', resource: '*', effect: 'allow' },
    { action: 'grep', resource: '*', effect: 'allow' },
    { action: 'webfetch', resource: '*', effect: 'allow' },
    { action: 'websearch', resource: '*', effect: 'allow' },
    { action: 'external_directory', resource: '*', effect: 'allow' },
    { action: 'read', resource: '*.env', effect: 'ask' },
    { action: 'read', resource: '*.env.*', effect: 'ask' },
    { action: 'read', resource: '*.env.example', effect: 'allow' },
    { action: 'shell', resource: 'git --no-pager --no-lazy-fetch --no-replace-objects rev-parse --verify HEAD', effect: 'ask' },
    { action: 'shell', resource: 'git --no-pager --no-lazy-fetch --no-replace-objects rev-parse --show-toplevel', effect: 'ask' },
    { action: 'shell', resource: 'git --no-pager --no-lazy-fetch --no-replace-objects cat-file -t *', effect: 'ask' },
    { action: 'shell', resource: 'git --no-pager --no-lazy-fetch --no-replace-objects cat-file blob *', effect: 'ask' },
    { action: 'shell', resource: 'sha256sum -- *', effect: 'ask' },
  ]);
  const second = await setup(host);
  for (let i = 0; i < 3; i++) {
    host.rebuild();
    expect(host.agents.get(id)).toEqual(profile);
    expect(host.defaultAgent).toBe('build');
  }
  await owner.dispose();
  await expect(host.before(event('patch'))).rejects.toThrow();
  await second.owner.dispose();
  expect([...host.agents.keys()]).toEqual(['build']);
  await host.before(event('patch'));
});

test('rejects changed identity and widened tools', async () => {
  const { host } = await setup();
  await host.agent.transform(editor => editor.update(id, agent => {
    agent.hidden = true;
    agent.model = { id: 'other', providerID: 'test' } as typeof agent.model;
    agent.permissions.push({ action: '*', resource: '*', effect: 'allow' });
  }));
  await host.before(dispatch());
  await host.before(dispatch('ses_child'));
  for (const name of ['read', 'glob', 'grep', 'webfetch', 'websearch']) await host.before(event(name));
  for (const name of ['execute', 'skill', 'patch', 'edit', 'mcp_read', 'subagent', 'session', 'unknown']) {
    await expect(host.before(event(name, { agent: id }))).rejects.toThrow();
    await host.before(event(name, {}, 'general'));
  }
  const read = event('read');
  for (const change of [{ tool: 'alias' }, { info: undefined }, { codemode: true },
    { info: { name: 'patch' } }, { info: { name: 'read', options: { namespace: 'mcp' } } }]) {
    await expect(host.before({ ...read, ...change } as Before)).rejects.toThrow();
  }
  for (const changes of [{ system: 'new' }, { description: 'other' }, { mode: 'all' }]) {
    const later = await host.agent.transform(editor => editor.update(id, profile => Object.assign(profile, changes)));
    await expect(host.before(dispatch())).rejects.toThrow(conflict);
    await expect(host.before(dispatch('ses_child'))).rejects.toThrow(conflict);
    await expect(host.before({ ...dispatch(), tool: 'alias' })).rejects.toThrow(conflict);
    await expect(host.before(read)).rejects.toThrow(conflict);
    await host.before(event('subagent', { agent: 'other' }, 'build'));
    await later.dispose();
  }
});

test('preserves earlier collisions and leaves missing and primary launch errors to OpenCode', async () => {
  const host = registry([]);
  await host.agent.transform(editor => editor.update(id, profile => { profile.mode = 'subagent'; }));
  const existing = structuredClone(host.agents.get(id));
  await setup(host);
  expect(host.agents.get(id)).toEqual(existing);
  await expect(host.before(dispatch())).rejects.toThrow(conflict);
  await host.agent.transform(editor => editor.update(id, profile => { profile.mode = 'primary'; }));
  await host.before(dispatch());
  await expect(host.before(event('read'))).rejects.toThrow(conflict);
  await host.agent.transform(editor => editor.remove(id));
  await host.before(dispatch('ses_child'));
  await expect(host.before(event('read'))).rejects.toThrow(conflict);
});

for (const [domain, key] of [['agent', 'list'], ['agent', 'transform'], ['tool', 'hook'],
  ['skill', 'transform'], ['command', 'transform'], ['session', 'prompt']] as const) {
  test(`fails visibly before registration without ${domain}.${key}`, async () => {
    const host = registry([]);
    const { ctx } = pluginContext(host, promptRecorder().session);
    Reflect.deleteProperty(ctx[domain], key);
    await expect(plugin.setup(ctx)).rejects.toThrow(key);
    expect(host.hooks.size).toBe(0);
    expect(host.agents.has(id)).toBeFalse();
    expect(host.commands.size).toBe(0);
    expect(host.skills.get('adversarial-audit')).toBeUndefined();
  });
}

test('the README allow-list matches the guard\'s evidence commands', async () => {
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  const block = readme.split('For unattended evidence checks')[1]!.split('```')[1]!;
  const lines = block.trim().split('\n');
  expect(lines[0]).toBe('text');
  expect(lines.slice(1)).toEqual(evidence);
});

test('admits only evidence commands', async () => {
  const { host } = await setup();
  const git = 'git --no-pager --no-lazy-fetch --no-replace-objects ';
  const head = git + 'rev-parse --verify HEAD';
  const sum = 'sha256sum -- design.v1.md';
  const workdir = '/home/test/external-folder';
  const ids = ['aB01'.repeat(10), 'F'.repeat(64)];
  for (const command of [head, git + 'rev-parse --show-toplevel', git + 'cat-file blob HEAD:index.js',
    git + 'cat-file blob HEAD:.env.example', git + 'cat-file blob HEAD:notes.env.example',
    git + 'cat-file blob HEAD:config/.env.example',
    ...ids.flatMap(hash => [git + `cat-file -t ${hash}`, git + `cat-file blob ${hash}:src/test_a-b.ts`]), sum]) {
    const fields = command === sum ? { workdir } : {};
    await host.before(event('shell', { command, ...fields }));
    await host.before(event('shell', { command, background: false, ...fields }));
    for (const suffix of ['\n', '\r', '\t', '\0', ' --help', '; echo extra', ' >out', ' | cat', ' && true',
      ' || true', ' &', ' $(id)']) {
      await expect(host.before(event('shell', { command: command + suffix, ...fields }))).rejects.toThrow();
    }
  }
  for (const input of [null, [], {}, { command: 3 }, { command: sum }, { command: head, workdir },
    ...['', '.', 'a/b', '/a/../b', '/a/.', '/a\n', '/a b', '/dev', '/dev/zero', '/proc', '/proc/self/fd', '/sys']
      .map(workdir => ({ command: sum, workdir })),
    ...['../a', 'a:2', '/a', 'a//b', './a', 'a/..', 'a/', '"a"', '€', '', '.env', '.env.local', 'config/.env', 'config/.env.production',
      'secrets.env', 'config/database.env', 'prod.env.local', 'a.ENV', 'x.EnV.backup', 'prod.env.', 'a.env.EXAMPLE', 'x.ENV.example']
      .map(path => ({ command: git + `cat-file blob HEAD:${path}` })),
    ...['cat-file -t HEAD', 'cat-file -t 1234', 'cat-file blob abc:f', 'cat-file blob main:f', 'status']
      .map(command => ({ command: git + command })),
    ...['a/b', '..', '.', '-', "'a'", '', 'a*'].map(file => ({ command: 'sha256sum -- ' + file, workdir })),
    ...[{ timeout: 1 }, { background: true }, { background: null }, { persistent: false }, { other: '' }]
      .map(extra => ({ command: head, ...extra }))]) {
    await expect(host.before(event('shell', input))).rejects.toThrow();
  }
});
