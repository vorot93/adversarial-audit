import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

export const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
export const addonRoot = join(repoRoot, 'plugins/superpowers-adversarial-audit');

// AUDIT_HOOK_SHELL runs the suite under another POSIX shell (dash, busybox sh).
const shell = process.env.AUDIT_HOOK_SHELL ?? 'sh';

// Runs the hook as Claude Code does: hook input on stdin, plugin root and
// options in the environment. Only PATH is inherited, so the developer's own
// CLAUDE_PLUGIN_OPTION_* never leak in; an `undefined` entry removes a variable.
export function runHook(
  input: string,
  env: Record<string, string | undefined> = {},
) {
  return invokeHook(repoRoot, ['hooks/audit-context'], input, env);
}

export function runAuthoringHook(
  event: string, asset: string, env: Record<string, string | undefined> = {}, input = '',
) {
  const args = event === 'PostToolUse' ? [event] : [event, asset];
  return invokeHook(addonRoot, ['hooks/authoring-context', ...args], input, env);
}

async function invokeHook(root: string, [script, ...args]: string[], input: string, env: Record<string, string | undefined>) {
  const merged: Record<string, string | undefined> = { PATH: process.env.PATH, CLAUDE_PLUGIN_ROOT: root, ...env };
  const child = Bun.spawn([shell, join(root, script!), ...args], {
    env: Object.fromEntries(Object.entries(merged).filter((entry): entry is [string, string] => entry[1] !== undefined)),
    stdin: new TextEncoder().encode(input),
    stdout: 'pipe',
    stderr: 'pipe',
  });
  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited,
  ]);
  return { exitCode, stdout, stderr };
}

// The result of a hook run that adds no context: Claude Code proceeds unchanged.
export const silent = { exitCode: 0, stdout: '', stderr: '' } as const;

// Parses hook output, requiring exactly the shape Claude Code reads.
export function hookContext(stdout: string): { event: string; context: string } | null {
  if (stdout === '') return null;
  const output = JSON.parse(stdout);
  if (Object.keys(output).join() !== 'hookSpecificOutput'
    || Object.keys(output.hookSpecificOutput).join() !== 'hookEventName,additionalContext'
    || typeof output.hookSpecificOutput.hookEventName !== 'string'
    || typeof output.hookSpecificOutput.additionalContext !== 'string') {
    throw new Error(`Unexpected hook output shape: ${stdout}`);
  }
  return { event: output.hookSpecificOutput.hookEventName, context: output.hookSpecificOutput.additionalContext };
}
