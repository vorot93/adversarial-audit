import { afterAll, beforeAll, expect, test } from 'bun:test';
import { access, cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expected, fixture, sharedSkill, skillIDs } from './support/fixtures.js';
import { pluginContext, registry } from './support/registry.js';

const root = new URL('../', import.meta.url);
const addonRoot = new URL('plugins/superpowers-adversarial-audit/', root);
const roots = [root, addonRoot];
let workspace: string;
let packed: URL[];

async function run(command: string[], cwd: string) {
  const child = Bun.spawn(command, {
    cwd, stdout: 'pipe', stderr: 'pipe', timeout: 30_000, killSignal: 'SIGKILL',
  });
  const [exitCode, stdout, stderr] = await Promise.all([
    child.exited, new Response(child.stdout).text(), new Response(child.stderr).text(),
  ]);
  if (exitCode !== 0) {
    throw new Error(`${command.join(' ')} (exit ${exitCode})\n${stdout}\n${stderr}`);
  }
}

beforeAll(async () => {
  const parent = join(homedir(), '.superpowers/adversarial-audit/verification');
  await mkdir(parent, { recursive: true });
  workspace = await mkdtemp(join(parent, 'package-test-'));
  // A source-only checkout must package successfully without an existing dist tree.
  packed = await Promise.all(roots.map(async (source, index) => {
    const destination = join(workspace, String(index));
    const checkout = join(destination, 'checkout');
    await mkdir(checkout, { recursive: true });
    const common = ['package.json', 'index.js', 'src', 'LICENSE', 'NOTICE'];
    // Include a test and the sibling manifest so their exclusion is observable.
    const files = index === 0
      ? [...common, 'skills', 'README.md', 'DESIGN.md', 'tests/package.test.ts', 'plugins/superpowers-adversarial-audit/package.json']
      : common;
    for (const file of files) await cp(new URL(file, source), join(checkout, file), { recursive: true });
    // Stage representative content for every excluded path category, so the
    // archive assertions test the manifest filter against a realistic checkout
    // instead of a tree that already lacks the excluded files.
    for (const file of ['tests/fixtures/superpowers-7.1.0/README.md', 'tests/expected/brainstorming.md']) {
      await cp(new URL(file, root), join(checkout, file), { recursive: true });
    }
    await mkdir(join(checkout, 'dist'), { recursive: true });
    await writeFile(join(checkout, 'dist', 'placeholder.js'), 'generated output\n');
    await writeFile(join(checkout, '.superpowers'), 'artifact directory link\n');
    if (index === 1) await cp(new URL('skills', root), join(checkout, 'skills'), { recursive: true });
    await run([process.execPath, 'pm', 'pack', '--ignore-scripts', '--destination', destination], checkout);
    const archive = (await readdir(destination)).find(file => file.endsWith('.tgz'))!;
    await run(['tar', '-xzf', join(destination, archive), '-C', destination], destination);
    const directory = join(destination, 'package');
    await run([process.execPath, 'install', '--production', '--ignore-scripts'], directory);
    return pathToFileURL(`${directory}/`);
  }));
}, 120_000);

afterAll(async () => {
  if (workspace) await rm(workspace, { recursive: true, force: true });
});

test('both manifests use native directory entrypoints and avoid npm Git preparation hooks', async () => {
  // Pacote spawns npm for these hooks even if the hook itself only runs Bun.
  for (const source of roots) {
    const manifest = JSON.parse(await readFile(new URL('package.json', source), 'utf8'));
    for (const hook of ['preinstall', 'install', 'postinstall', 'prepare', 'prepack']) {
      expect(manifest.scripts?.[hook]).toBeUndefined();
    }
    expect(manifest.main).toBe('./index.js');
    expect(manifest.exports).toBe('./index.js');
  }
});

test('the two source-only tarballs register independently and compose with Superpowers', async () => {
  const { default: plugin } = await import(new URL('index.js', packed[0]!).href);
  const { default: addon } = await import(new URL('index.js', packed[1]!).href);
  expect(plugin.id).toBe('adversarial-audit');
  expect(addon.id).toBe('superpowers-adversarial-audit');
  const host = registry();
  const session = { prompt: async () => { throw new Error('Unexpected prompt'); } };
  await plugin.setup(pluginContext(host, session, {
    reviewers: { 'writer/model': [
      'first/only', ['second/primary#high', 'backup/model'], ['third/primary', 'backup/model'],
    ] },
    maxRounds: 2,
  }).ctx);
  expect(host.commands.has('audit')).toBe(true);
  expect(host.agents.get('adversarial-auditor')).toMatchObject({
    mode: 'subagent', hidden: false, system: expect.stringContaining('complete target'),
  });
  expect(host.hooks.size).toBe(1);
  const base = host.skills.get('adversarial-audit')!;
  expect(base.description).toBe((await sharedSkill()).description);
  expect(base.content).toContain('## Configuration\n\n');
  const json = base.content.split('## Configuration\n\n')[1]!.split('\n\n<!-- adversarial-audit:opencode -->')[0]!;
  expect(JSON.parse(json)).toEqual({ reviewers: { 'writer/model': [
    ['first/only'], ['second/primary#high', 'backup/model'], ['third/primary', 'backup/model'],
  ] }, maxRounds: 2 });
  for (const id of skillIDs) expect(host.skills.get(id)?.content).toBe(fixture(id));
  await addon.setup(pluginContext(host, session).ctx);
  const combined = host.skills.get('adversarial-audit')!.content;
  expect(combined).toStartWith(base.content);
  expect(combined).toContain('brainstorming: integrated');
  for (const id of skillIDs) expect(host.skills.get(id)?.content).toBe(expected(id));
  for (const file of ['SKILL.md', 'references/opencode.md']) {
    const path = `skills/adversarial-audit/${file}`;
    expect(await readFile(new URL(path, packed[0]!), 'utf8')).toBe(await readFile(new URL(path, root), 'utf8'));
  }
});

test('the packages exclude each other, tests, and runtime host imports', async () => {
  expect(await readdir(new URL('skills/', packed[0]!))).toEqual(['adversarial-audit']);
  expect(await readdir(new URL('skills/adversarial-audit/references/', packed[0]!))).toEqual(['opencode.md']);
  expect((await readdir(new URL('src/', packed[0]!))).sort()).toEqual([
    'command.ts', 'evidence.ts', 'index.ts', 'options.ts', 'reviewer.ts', 'skill.ts',
  ]);
  expect(await readdir(packed[1]!)).not.toContain('skills');
  expect(await readFile(new URL('NOTICE', packed[1]!), 'utf8')).toContain('Copyright (c) 2025 Jesse Vincent');
  const transpiler = new Bun.Transpiler({ loader: 'ts' });
  for (const directory of packed) {
    const files = await readdir(directory);
    for (const excluded of ['tests', 'dist', '.superpowers', 'plugins']) expect(files).not.toContain(excluded);
    expect(files).toContain('LICENSE');
    const source = new URL('src/', directory);
    for (const file of await readdir(source)) {
      const javascript = transpiler.transformSync(await readFile(new URL(file, source), 'utf8'));
      expect(javascript).not.toContain('@opencode/plugin');
      expect(javascript).not.toMatch(/tests[\\/](?:fixtures|expected)|\.superpowers[\\/]/);
    }
  }
});

test('the shipped README and DESIGN resolve every relative link inside the package', async () => {
  for (const document of ['README.md', 'DESIGN.md']) {
    const text = await readFile(new URL(document, packed[0]!), 'utf8');
    const targets = [...text.matchAll(/\]\(([^)]+)\)/g)]
      .map(match => match[1]!.trim().split('#')[0]!)
      .filter(target => target !== '' && !/^[a-z][a-z0-9+.-]*:\/\//i.test(target));
    expect(targets.length).toBeGreaterThan(1);
    for (const target of targets) {
      let missing = false;
      await access(new URL(target, packed[0]!)).catch(() => { missing = true; });
      expect(missing, `${document} link "${target}" must resolve inside the package or be absolute`).toBe(false);
    }
  }
});
