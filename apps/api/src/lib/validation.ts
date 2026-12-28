import type { ZodType } from 'zod';
import { AppError } from './errors.js';

export function parseWithSchema<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'request'}: ${issue.message}`)
      .join('; ');

    throw new AppError(400, 'VALIDATION_ERROR', details);
  }

  return result.data;
}
