import type { Plugin } from '@opencode/plugin';
import { integrateSuperpowers, renderIntegrationStatus, statusHeading } from './integration.js';

const auditSkillID = 'adversarial-audit';

export default {
  id: 'superpowers-adversarial-audit',
  async setup(ctx) {
    let warnedMissingAudit = false;
    await ctx.skill.transform(editor => {
      const audit = editor.get(auditSkillID);
      if (!audit?.content.includes('\n<!-- adversarial-audit:opencode -->\n')) {
        if (!warnedMissingAudit) {
          console.error('[superpowers-adversarial-audit] Adversarial Audit skill not visible; list this plugin after adversarial-audit and Superpowers.');
        }
        warnedMissingAudit = true;
        return;
      }
      warnedMissingAudit = false;
      if (audit.content.includes(`\n${statusHeading}\n`)) return;
      const status = renderIntegrationStatus(integrateSuperpowers(editor));
      editor.update(auditSkillID, skill => { skill.content += `\n${status}`; });
    });
  },
} satisfies Plugin.Plugin;
