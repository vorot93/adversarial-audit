import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Plugin, Skill } from '@opencode/plugin';
import { createAuditCommand } from './command.js';
import { parseOptions } from './options.js';
import { registerReviewer } from './reviewer.js';
import { AUDIT_SKILL_ID, parseSkillFile, renderAuditSkill } from './skill.js';

const skillURL = new URL('../skills/adversarial-audit/SKILL.md', import.meta.url);
const dispatchURL = new URL('../skills/adversarial-audit/references/opencode.md', import.meta.url);

export default {
  id: 'adversarial-audit',
  async setup(ctx) {
    // Preflight every required capability so a missing host API fails before
    // any registration: a mid-setup failure would otherwise leave a partial,
    // callable reviewer and guard behind, or a visible command that fails on
    // first use.
    if (typeof ctx.skill?.transform !== 'function' || typeof ctx.command?.transform !== 'function'
      || typeof ctx.agent?.transform !== 'function' || typeof ctx.agent?.list !== 'function'
      || typeof ctx.tool?.hook !== 'function' || typeof ctx.session?.prompt !== 'function') {
      throw new Error('Adversarial Audit requires skill.transform, command.transform, agent.transform, agent.list, tool.hook and session.prompt');
    }
    const options = parseOptions(ctx.options);
    const { name, description, body } = parseSkillFile(readFileSync(skillURL, 'utf8'));
    if (name !== AUDIT_SKILL_ID) throw new Error(`Shared skill name must be ${AUDIT_SKILL_ID}, found ${name}`);
    const dispatch = readFileSync(dispatchURL, 'utf8');
    const metadata = {
      id: AUDIT_SKILL_ID as Skill.Info['id'],
      name: 'Adversarial Audit' as Skill.Info['name'],
      description,
      path: fileURLToPath(skillURL) as Skill.Info['path'],
    };
    await registerReviewer(ctx);
    await ctx.skill.transform(editor => {
      editor.add({ ...metadata, content: renderAuditSkill(body, dispatch, options) });
    });
    await ctx.command.transform(editor => { editor.add(createAuditCommand(ctx.session)); });
  },
} satisfies Plugin.Plugin;
