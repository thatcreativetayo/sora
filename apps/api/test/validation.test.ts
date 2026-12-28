import assert from 'node:assert/strict';
import { test } from 'node:test';
import { z } from 'zod';
import { AppError } from '../src/lib/errors.js';
import { parseWithSchema } from '../src/lib/validation.js';

const signupSchema = z.object({
  email: z.email(),
  displayName: z.string().trim().min(1),
});

const invalidSignup = {
  email: 'not-an-email',
  displayName: '',
};

function isValidationError(error: unknown): boolean {
  return (
    error instanceof AppError &&
    error.statusCode === 400 &&
    error.code === 'VALIDATION_ERROR'
  );
}

test('parseWithSchema returns validated and transformed input', () => {
  const result = parseWithSchema(signupSchema, {
    email: 'tayo@example.com',
    displayName: '  Tayo  ',
  });

  assert.deepEqual(result, {
    email: 'tayo@example.com',
    displayName: 'Tayo',
  });
});

test('parseWithSchema throws a structured validation error', () => {
  assert.throws(
    () => parseWithSchema(signupSchema, invalidSignup),
    isValidationError,
  );
});
