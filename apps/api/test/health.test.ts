import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { buildApp } from '../src/app.js';

const app = buildApp();

after(async () => {
  await app.close();
});

test('GET /health/live reports that the API process is alive', async () => {
  const response = await app.inject({ method: 'GET', url: '/health/live' });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.json(), { status: 'ok', service: 'sora-api' });
});

test('GET /health/ready is unavailable until MongoDB is connected', async () => {
  const response = await app.inject({ method: 'GET', url: '/health/ready' });

  assert.equal(response.statusCode, 503);
  assert.deepEqual(response.json(), {
    status: 'not_ready',
    checks: { database: 'disconnected' },
  });
});

test('unknown routes use the shared API error envelope', async () => {
  const response = await app.inject({ method: 'GET', url: '/does-not-exist' });

  assert.equal(response.statusCode, 404);
  assert.deepEqual(response.json(), {
    error: {
      code: 'NOT_FOUND',
      message: 'The requested resource was not found.',
    },
  });
});
