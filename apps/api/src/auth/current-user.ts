import type { FastifyRequest } from 'fastify';
import { AppError } from '../lib/errors.js';
import { SessionModel } from '../models/session.js';
import { UserModel } from '../models/user.js';
import { readSessionCookie } from './cookies.js';
import { hashSessionToken } from './security.js';

export type CurrentUser = {
  id: string;
  displayName: string;
  email: string;
};

export async function getCurrentUser(request: FastifyRequest): Promise<CurrentUser> {
  const token = readSessionCookie(request.headers.cookie);
  if (!token) throw new AppError(401, 'UNAUTHENTICATED', 'Sign in to continue.');

  const session = await SessionModel.findOne({
    tokenHash: hashSessionToken(token),
    expiresAt: { $gt: new Date() },
  }).select('+tokenHash');

  if (!session) {
    throw new AppError(401, 'UNAUTHENTICATED', 'Your session has expired. Sign in again.');
  }

  const user = await UserModel.findById(session.userId);
  if (!user || user.status !== 'active') {
    await SessionModel.deleteOne({ _id: session._id });
    throw new AppError(401, 'UNAUTHENTICATED', 'This account is unavailable.');
  }

  session.lastSeenAt = new Date();
  await session.save();

  return {
    id: user.id,
    displayName: user.displayName,
    email: user.email,
  };
}
