import { z } from 'zod';

export interface AuditOptions {
  reviewers: Record<string, string[][]>;
  maxRounds: number;
  artifactDirectory?: string;
}

export type OptionsResult =
  | { ok: true; value: AuditOptions }
  | { ok: false; message: string };

const author = z.string().regex(/^[^\s/#]+\/[^\s#]+$/);
const reviewer = z.string().regex(/^[^\s/#]+\/[^\s#]+(?:#[^\s#]+)?$/);
const wrapString = (value: unknown) => typeof value === 'string' ? [value] : value;

// Each slot gets its own priority list, even when slots share a backup.
const slot = z.preprocess(wrapString, z.array(reviewer).min(1)).superRefine((candidates, ctx) => {
  const seen = new Map<string, number>();
  const reported = new Set<string>();
  candidates.forEach((candidate, index) => {
    const first = seen.get(candidate);
    if (first === undefined) {
      seen.set(candidate, index);
      return;
    }
    // Point at the first listing and at every repeat so diagnostics carry
    // both positions.
    if (!reported.has(candidate)) {
      reported.add(candidate);
      ctx.addIssue({ code: 'custom', path: [first], message: `reviewer "${candidate}" is listed more than once` });
    }
    ctx.addIssue({ code: 'custom', path: [index], message: `reviewer "${candidate}" is listed more than once` });
  });
});
const chain = z.preprocess(wrapString, z.array(slot).min(1));
const schema = z.object({
  reviewers: z.record(author, chain).default({}),
  maxRounds: z.number().int().positive().default(5),
  // Null bytes pass trim/min but no filesystem API can open the path; reject
  // them here so an unusable artifact directory surfaces as a correction
  // request before dispatch instead of a report-save failure.
  artifactDirectory: z.string().trim().min(1)
    .refine(value => !value.includes('\0'), { message: 'artifactDirectory cannot contain null bytes' })
    .optional(),
}).strict();

export function parseOptions(input: unknown): OptionsResult {
  const parsed = schema.safeParse(input);
  return parsed.success
    ? { ok: true, value: parsed.data }
    : { ok: false, message: parsed.error.issues.map(i => `${i.path.join('.') || 'options'}: ${i.message}`).join('\n') };
}
