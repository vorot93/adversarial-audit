import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import type { Agent, Plugin } from '@opencode/plugin';

// External, independently authored expectations keep this checker usable against
// installed tarballs without importing product code or shipping upstream fixtures.
interface Expectations {
  reviewer: Pick<Agent.Info, 'id' | 'mode' | 'hidden' | 'permissions'> & { description: string; system: string };
  bodies: Record<string, string | null>;
  paths: Record<string, string | null>;
  statuses: string[];
}

async function checkReviewer(ctx: Plugin.Context, expected: Expectations['reviewer']) {
  assert.equal(expected?.id, 'adversarial-auditor', 'reviewer expectations are required');
  const matches = (await ctx.agent.list()).data.filter(agent => agent.id === expected.id);
  assert.equal(matches.length, 1, 'exactly one reviewer');
  const { id, description, system, mode, hidden, model, permissions } = matches[0]!;
  assert.equal(model, undefined, 'reviewer must have no preferred model');
  const profile = { id, description, system, mode, hidden, permissions };
  assert.deepEqual(profile, expected, 'exact native reviewer');
  return profile;
}

export default {
  id: 'audit-native-check',
  async setup(ctx) {
    const output = process.env.AUDIT_CHECK_OUTPUT;
    if (!output) throw new Error('AUDIT_CHECK_OUTPUT is required');
    try {
      const input = process.env.AUDIT_CHECK_EXPECTATIONS;
      assert(input, 'AUDIT_CHECK_EXPECTATIONS is required');
      const expected: Expectations = JSON.parse(await readFile(input, 'utf8'));
      assert(expected.paths && typeof expected.paths === 'object' && !Array.isArray(expected.paths),
        'path expectations are required');
      assert.deepEqual(Object.keys(expected.paths).sort(), Object.keys(expected.bodies).sort(),
        'path expectations must cover exactly the body IDs');
      const sharedBody = expected.bodies['adversarial-audit'];
      const sharedPath = expected.paths['adversarial-audit'];
      assert(typeof sharedBody === 'string' && sharedBody.trim().length > 0,
        'complete shared audit skill body expectations are required');
      assert(typeof sharedPath === 'string' && sharedPath.trim().length > 0,
        'shared audit skill path expectations are required');
      const skills = await ctx.skill.list();
      const commands = await ctx.command.list();
      // The add-on's registration is part of what an integrated run verifies:
      // expectations must speak to both adapted skills, null for verified
      // absence, or the checker cannot catch a missing add-on.
      for (const id of ['brainstorming', 'writing-plans'] as const) {
        assert(expected.bodies[id] !== undefined, `${id}: adapted skill expectations are required (null for verified absence)`);
      }
      const shared = skills.data.filter(skill => skill.id === 'adversarial-audit');
      assert.equal(shared.length, 1, 'exactly one shared audit skill');
      assert(shared[0]!.content.includes('# Adversarial Audit'), 'shared instructions loaded');
      // Structural minimums hold even when the external expectation is lazy:
      // a correctly registered skill always renders its configuration block
      // and registry marker, so their absence proves a broken registration.
      // The newline rejects the configuration-error render, which cannot be
      // the verified end state of a working plugin.
      assert(shared[0]!.content.includes('## Configuration\n'), 'shared audit skill configuration block');
      assert(shared[0]!.content.includes('<!-- adversarial-audit:opencode -->'), 'shared audit skill registry marker');
      assert.equal(commands.data.filter(command => command.name === 'audit').length, 1);
      for (const [id, body] of Object.entries(expected.bodies)) {
        const path = expected.paths[id];
        assert.equal(path === null, body === null, `${id}: path expectations must match body absence`);
        const skill = skills.data.find(skill => skill.id === id);
        if (body === null) assert.equal(skill, undefined, `${id} must remain absent`);
        else {
          assert(typeof path === 'string' && path.length > 0, `${id}: nonempty path expectations required`);
          assert.equal(skill?.content, body, `${id}: full native body`);
          assert.equal(skill?.path, path, `${id}: exact native path`);
        }
      }
      for (const status of expected.statuses) assert(shared[0]!.content.includes(status), status);
      const reviewer = await checkReviewer(ctx, expected.reviewer);
      for (let n = 0; n < 3; n++) {
        await ctx.agent.reload();
        await checkReviewer(ctx, expected.reviewer);
        await ctx.skill.reload();
        await ctx.command.reload();
        assert.deepEqual(await ctx.skill.list(), skills, `skill replay ${n + 1}`);
        assert.deepEqual(await ctx.command.list(), commands, `command replay ${n + 1}`);
      }
      // Persist only the listings the assertions cover: unrelated skills and
      // commands stay in memory, keeping the verification artifact no more
      // sensitive than its checks.
      const coveredSkills = skills.data.filter(skill => Object.prototype.hasOwnProperty.call(expected.bodies, skill.id));
      const coveredCommands = commands.data.filter(command => command.name === 'audit');
      await writeFile(output, JSON.stringify({ ok: true, version: ctx.app.version, reloads: 3, reviewer, skills: { ...skills, data: coveredSkills }, commands: { ...commands, data: coveredCommands } }, null, 2));
    } catch (error) {
      await writeFile(output, JSON.stringify({ ok: false, error: String(error) }, null, 2));
      throw error;
    }
  },
} satisfies Plugin.Plugin;
