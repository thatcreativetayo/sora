import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { AppError } from '../lib/errors.js';
import { parseWithSchema } from '../lib/validation.js';
import { SessionModel } from '../models/session.js';
import { UserModel } from '../models/user.js';
import { getCurrentUser } from '../auth/current-user.js';
import { expiredSessionCookie, SESSION_TTL_MS, sessionCookie } from '../auth/cookies.js';
import { createSessionToken, hashPassword, hashSessionToken, verifyPassword } from '../auth/security.js';

const registerSchema = z.object({
  displayName: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(12).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(128),
});

function publicUser(user: { id: string; displayName: string; email: string }) {
  return { id: user.id, displayName: user.displayName, email: user.email };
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
    const existing = await UserModel.exists({ email: body.email });
    if (existing) throw new AppError(409, 'EMAIL_IN_USE', 'An account with this email already exists.');

    const user = await UserModel.create({
      displayName: body.displayName,
      email: body.email,
      passwordHash: await hashPassword(body.password),
    });
    const token = await startSession(user.id);

    reply.header('set-cookie', sessionCookie(token));
    return reply.code(201).send({ user: publicUser(user) });
  });

  app.post('/v1/auth/login', async (request, reply) => {
    const body = parseWithSchema(loginSchema, request.body);
    const user = await UserModel.findOne({ email: body.email }).select('+passwordHash');

    if (!user || user.status !== 'active' || !(await verifyPassword(body.password, user.passwordHash))) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
    }

    const token = await startSession(user.id);
    reply.header('set-cookie', sessionCookie(token));
    return { user: publicUser(user) };
  });

  app.post('/v1/auth/logout', async (request, reply) => {
    const token = request.headers.cookie
      ?.split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith('sora_session='))
      ?.slice('sora_session='.length);

    if (token) await SessionModel.deleteOne({ tokenHash: hashSessionToken(decodeURIComponent(token)) });
    reply.header('set-cookie', expiredSessionCookie());
    return { success: true };
  });

  app.get('/v1/auth/me', async (request) => {
    const user = await getCurrentUser(request);
    return { user };
  });
}
