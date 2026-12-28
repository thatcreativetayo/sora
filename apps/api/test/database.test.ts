import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, test } from 'node:test';
import {
  connectDatabase,
  disconnectDatabase,
  getMongoUri,
  isDatabaseConnected,
} from '../src/plugins/database.js';
import { WorkspaceModel } from '../src/models/index.js';

const mongoUri = process.env.MONGODB_TEST_URI;

after(async () => {
  await disconnectDatabase();
});

test('database configuration fails with a clear message when the URI is missing', () => {
  assert.throws(() => getMongoUri(''), /Missing required environment variable: MONGODB_URI/);
});

test('database reports disconnected before a connection is established', () => {
  assert.equal(isDatabaseConnected(), false);
});

test(
  'MongoDB connects, creates indexes, and persists a workspace document',
  { skip: !mongoUri },
  async () => {
    await connectDatabase(mongoUri);
    assert.equal(isDatabaseConnected(), true);

    const slug = `day-one-${randomUUID()}`;

    try {
      const created = await WorkspaceModel.create({
        name: 'Day One Integration Test',
        slug,\n        businessType: 'store',\n        industry: 'retail',
      });

      const stored = await WorkspaceModel.findById(created._id).lean();

      assert.ok(stored);
      assert.equal(stored.name, 'Day One Integration Test');
      assert.equal(stored.slug, slug);
      assert.equal(stored.status, 'active');
    } finally {
      await WorkspaceModel.deleteOne({ slug });
    }
  },
);
