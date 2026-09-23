import type { SkillEditor } from '@opencode/plugin/promise/skill';
import { adaptSkill, withIntegrationNotice, type SupportedSkill } from './superpowers.js';

// Registry content seen by the transform, not a session permission verdict.
interface IntegrationStatus {
  id: SupportedSkill;
  status: 'integrated' | 'unavailable' | 'incompatible';
  reason?: string;
}

export const statusHeading = '## Superpowers integration';

export function renderIntegrationStatus(integrations: readonly IntegrationStatus[]): string {
  const statuses = integrations.map(({ id, status, reason }) =>
    `- ${id}: ${status}${reason === undefined ? '' : ` — ${JSON.stringify(reason)}`}`,
  ).join('\n');
  return `${statusHeading}\n\n${statuses}\n\nThis is not a per-agent permission verdict. Report known native load denials without enumerating unknown permissions or enabling skills. For unavailable integrations, check that superpowers-adversarial-audit is listed after Superpowers and Adversarial Audit and that the source skill is present. Manual auditing requires its command and shared skill to be registered and permitted.\n`;
}

export function integrateSuperpowers(
  editor: SkillEditor, adapt: typeof adaptSkill = adaptSkill,
): IntegrationStatus[] {
  return (['brainstorming', 'writing-plans'] as const).map((id): IntegrationStatus => {
    let original: string | undefined;
    try {
      const current = editor.get(id);
      if (!current) return {
        id, status: 'unavailable',
        reason: 'Source skill not visible; check plugin order after Superpowers and source availability.',
      };
      original = current.content;
      const result = adapt(id, original);
      editor.update(id, skill => { skill.content = result.content; });
      return { id, status: result.status, ...(result.reason ? { reason: result.reason } : {}) };
    } catch (error) {
      console.error(`[superpowers-adversarial-audit] ${id} adaptation failed`, error);
      const reason = 'Automatic adaptation failed; see native plugin diagnostics.';
      if (original !== undefined) {
        try {
          const content = withIntegrationNotice(id, original, reason);
          editor.update(id, skill => { skill.content = content; });
        } catch (noticeError) {
          console.error(`[superpowers-adversarial-audit] ${id} notice could not be written`, noticeError);
        }
      }
      return { id, status: 'unavailable', reason };
    }
  });
}
