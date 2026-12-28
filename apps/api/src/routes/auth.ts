import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { getCurrentUser } from '../auth/current-user.js';
import {
  expiredSessionCookie,
  readSessionCookie,
  sessionCookie,
  SESSION_TTL_MS,
} from '../auth/cookies.js';
import {
  createSessionToken,
  hashPassword,
  hashSessionToken,
  verifyPassword,
} from '../auth/security.js';
import { AppError } from '../lib/errors.js';
import { parseWithSchema } from '../lib/validation.js';
import { SessionModel } from '../models/session.js';
import { UserModel } from '../models/user.js';

const EMAIL_IN_USE_MESSAGE = 'An account with this email already exists.';
const INVALID_CREDENTIALS_MESSAGE = 'Email or password is incorrect.';

const registerSchema = z.object({
  displayName: z.string().trim().min(2).max(80),
  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((value) => value.toLowerCase()),
  password: z.string().min(12).max(128),
});

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(128),
});

type PublicUserSource = {
  _id: { toString(): string };
  displayName: string;
  email: string;
};

function publicUser(user: PublicUserSource) {
  return {
    id: user._id.toString(),
    displayName: user.displayName,
    email: user.email,
  };
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 11000
  );
}

async function startSession(userId: string): Promise<string> {
  const token = createSessionToken();
  await SessionModel.create({
    userId,
    tokenHash: hashSessionToken(token),
    expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    lastSeenAt: new Date(),
  });
  return token;
}

export async function authRoutes(app: FastifyInstance): Promise<void> {
  app.post('/v1/auth/register', async (request, reply) => {
    const body = parseWithSchema(registerSchema, request.body);
    if (await UserModel.exists({ email: body.email })) {
      throw new AppError(409, 'EMAIL_IN_USE', EMAIL_IN_USE_MESSAGE);
    }

    let user;
    try {
      user = await UserModel.create({
        displayName: body.displayName,
        email: body.email,
        passwordHash: await hashPassword(body.password),
      });
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new AppError(409, 'EMAIL_IN_USE', EMAIL_IN_USE_MESSAGE);
      }
      throw error;
    }

    const token = await startSession(user._id.toString());
    reply.header('set-cookie', sessionCookie(token));
    return reply.code(201).send({ user: publicUser(user) });
  });

  app.post('/v1/auth/login', async (request, reply) => {
    const body = parseWithSchema(loginSchema, request.body);
    const user = await UserModel.findOne({ email: body.email }).select(
      '+passwordHash',
    );

    if (
      !user ||
      user.status !== 'active' ||
      !(await verifyPassword(body.password, user.passwordHash))
    ) {
      throw new AppError(
        401,
        'INVALID_CREDENTIALS',
        INVALID_CREDENTIALS_MESSAGE,
      );
    }

    const token = await startSession(user.id);
    reply.header('set-cookie', sessionCookie(token));
    return { user: publicUser(user) };
  });

  app.post('/v1/auth/logout', async (request, reply) => {
    const token = readSessionCookie(request.headers.cookie);
    if (token) {
      await SessionModel.deleteOne({ tokenHash: hashSessionToken(token) });
    }
    reply.header('set-cookie', expiredSessionCookie());
    return { success: true };
  });

  app.get('/v1/auth/me', async (request) => {
    const user = await getCurrentUser(request);
    return { user };
  });
}
