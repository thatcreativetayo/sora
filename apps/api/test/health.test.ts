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
  assert.equal(response.json().status, 'not_ready');
});
