import Fastify, { type FastifyError } from 'fastify';
import cors from '@fastify/cors';
import { env } from './config/env.js';
import { authRoutes } from './routes/auth.js';
import { healthRoutes } from './routes/health.js';
import { offeringRoutes } from './routes/offerings.js';
import { workspaceRoutes } from './routes/workspaces.js';
import { voiceRoutes } from './voice/routes.js';

export function buildApp() {
  const app = Fastify({
    logger: {
      level: env.NODE_ENV === 'production' ? 'info' : 'debug',
      redact: ['req.headers.authorization', 'req.headers.cookie'],
    },
    trustProxy: env.NODE_ENV === 'production',
  });

  app.register(cors, {
    origin: env.WEB_ORIGIN,
    credentials: true,
  });
  app.register(healthRoutes);
  app.register(authRoutes);
  app.register(workspaceRoutes);
  app.register(offeringRoutes);
  app.register(voiceRoutes);

  app.setNotFoundHandler(async (_request, reply) =>
    reply.code(404).send({
      error: {
        code: 'NOT_FOUND',
        message: 'The requested resource was not found.',
      },
    }),
  );

  app.setErrorHandler((error: FastifyError, request, reply) => {
    request.log.error({ err: error }, 'Request failed');

    const status = error.statusCode ?? 500;
    const code = error.code ?? 'INTERNAL_SERVER_ERROR';
    const message =
      env.NODE_ENV === 'production' && status >= 500
        ? 'An unexpected error occurred.'
        : error.message;

    return reply.code(status).send({ error: { code, message } });
  });

  return app;
}
