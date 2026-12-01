import { expect, test } from 'bun:test';
import { readFile } from 'node:fs/promises';
import { parse } from 'yaml';

const root = new URL('../', import.meta.url);
const json = async (path: string) => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const pkg = await json('package.json');

async function skill(path: string) {
  const text = (await readFile(new URL(path, root), 'utf8')).replace(/\r\n/g, '\n');
  const [, frontmatter, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text)!;
  return { frontmatter: parse(frontmatter) as Record<string, unknown>, body };
}

test('option descriptions explain chains and per-reviewer rounds', async () => {
  const plugin = await json('.claude-plugin/plugin.json');
  expect(plugin.userConfig.reviewers.description).toContain('Repeat a writer');
  expect(plugin.userConfig.maxRounds.description).toContain('per reviewer');
});

test('manifest matches the package', async () => {
  const plugin = await json('.claude-plugin/plugin.json');
  expect(plugin.name).toBe('adversarial-audit');
  expect(plugin.dependencies).toBeUndefined();
  expect(plugin.version).toBe(pkg.version);
  expect(plugin.license).toBe('Apache-2.0');
  expect(Object.keys(plugin.userConfig)).toEqual(['reviewers', 'maxRounds', 'artifactDirectory']);
  for (const option of Object.values<any>(plugin.userConfig)) {
    expect(typeof option.title).toBe('string');
    expect(typeof option.description).toBe('string');
  }
  expect(plugin.userConfig.reviewers).toMatchObject({ type: 'string', multiple: true });
  expect(plugin.userConfig.maxRounds).toMatchObject({ type: 'number', min: 1, max: 9007199254740991, default: 5 });
  expect(plugin.userConfig.artifactDirectory.type).toBe('string');
});

test('marketplace lists both plugins and the adapter depends on both prerequisites', async () => {
  const marketplace = await json('.claude-plugin/marketplace.json');
  expect(marketplace.name).toBe('adversarial-audit');
  expect(marketplace.owner.name).toBe('Artem Vorotnikov');
  expect(marketplace.allowCrossMarketplaceDependenciesOn).toEqual(['claude-plugins-official']);
  const addonDir = 'plugins/superpowers-adversarial-audit';
  const addon = await json(`${addonDir}/.claude-plugin/plugin.json`);
  const addonPackage = await json(`${addonDir}/package.json`);
  expect(addon).toMatchObject({
    name: addonPackage.name, version: addonPackage.version,
    dependencies: ['adversarial-audit', 'superpowers@claude-plugins-official'],
  });
  expect(addon.userConfig).toBeUndefined();
  expect(marketplace.plugins).toHaveLength(2);
  expect(marketplace.plugins[0]).toMatchObject({ name: 'adversarial-audit', source: './', version: pkg.version });
  expect(marketplace.plugins[1]).toMatchObject({ name: addon.name, source: `./${addonDir}`, version: addon.version });
});

test('/audit names the qualified shared skill', async () => {
  const { frontmatter, body } = await skill('skills/audit/SKILL.md');
  expect(frontmatter.name).toBe('audit');
  expect(frontmatter['disable-model-invocation']).toBe(true);
  expect(frontmatter['argument-hint']).toBe('<target>');
  for (const text of ['adversarial-audit:adversarial-audit', 'Skill tool', '$ARGUMENTS']) {
    expect(body).toContain(text);
  }
});

test('no skill pre-authorizes tools', async () => {
  for (const path of ['skills/audit/SKILL.md', 'skills/adversarial-audit/SKILL.md']) {
    expect((await skill(path)).frontmatter).not.toHaveProperty('allowed-tools');
  }
});

test('the npm package excludes Claude Code files', () => {
  const claudeOnly = ['.claude-plugin', 'hooks', 'plugins', 'skills/audit', 'skills/adversarial-audit/references/claude-code.md'];
  for (const entry of pkg.files as string[]) {
    expect(claudeOnly.some(path => entry === path || entry.startsWith(`${path}/`) || path.startsWith(`${entry}/`))).toBe(false);
  }
  expect(pkg.files).toContain('skills/adversarial-audit/SKILL.md');
  expect(pkg.files).toContain('skills/adversarial-audit/references/opencode.md');
});
