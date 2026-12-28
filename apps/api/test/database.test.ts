import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, test } from 'node:test';
import mongoose from 'mongoose';
import { getMongoUri, isDatabaseConnected } from '../src/plugins/database.js';
import { createModelIndexes, WorkspaceModel } from '../src/models/index.js';

const mongoUri = process.env.MONGODB_TEST_URI;

after(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});

test('database configuration fails with a clear message when the URI is missing', () => {
  assert.throws(
    () => getMongoUri(''),
    /Missing required environment variable: MONGODB_URI/,
  );
});

test('database reports disconnected before a connection is established', () => {
  assert.equal(isDatabaseConnected(), false);
});

test(
  'MongoDB can create indexes and persist a workspace document',
  {
    skip: !mongoUri
      ? 'Set MONGODB_TEST_URI to run the MongoDB integration test.'
      : false,
  },
  async () => {
    await mongoose.connect(mongoUri!, { autoIndex: false });
    await createModelIndexes();

    const slug = `day-one-${randomUUID()}`;

    try {
      const created = await WorkspaceModel.create({
        name: 'Day One Integration Test',
        slug,
      });

      const stored = await WorkspaceModel.findById(created._id).lean();

      assert.ok(stored);
      assert.equal(stored.name, 'Day One Integration Test');
      assert.equal(stored.slug, slug);
      assert.equal(stored.status, 'active');

      await WorkspaceModel.deleteOne({ _id: created._id });
    } finally {
      await WorkspaceModel.deleteOne({ slug });
    }
  },
);
