import type { Plugin } from '@opencode/plugin';
import type { CommandDefinition } from '@opencode/plugin/promise/command';
import { AUDIT_SKILL_ID } from './skill.js';

export const COMMAND_SUFFIX = `\n\nLoad the native ${AUDIT_SKILL_ID} skill and follow its workflow in this session. `
  + 'Use the command arguments and conversation to identify the audit target; clarify only if it remains unclear.';

export function createAuditCommand(session: Pick<Plugin.Context['session'], 'prompt'>): CommandDefinition {
  return {
    name: 'audit',
    description: 'Find blind spots in work, claims, or reasoning with your chosen reviewers',
    async execute({ sessionID, prompt, delivery }) {
      // Appending keeps the native attachment mention offsets in the original text.
      await session.prompt({ ...prompt, sessionID, delivery, text: prompt.text + COMMAND_SUFFIX });
    },
  };
}
