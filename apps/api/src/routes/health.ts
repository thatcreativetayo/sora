import type { FastifyInstance } from 'fastify';
import { isDatabaseConnected } from '../plugins/database.js';

export async function healthRoutes(app: FastifyInstance): Promise<void> {
  app.get('/health/live', async () => ({ status: 'ok', service: 'sora-api' }));

  app.get('/health/ready', async (_request, reply) => {
    if (!isDatabaseConnected()) {
      return reply.code(503).send({ status: 'not_ready', checks: { database: 'disconnected' } });
    }
    return { status: 'ok', checks: { database: 'connected' } };
  });
}
