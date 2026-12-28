import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { buildApp } from '../src/app.js';
import { MembershipModel } from '../src/models/membership.js';
import { OfferingModel } from '../src/models/offering.js';
import { SessionModel } from '../src/models/session.js';
import { UserModel } from '../src/models/user.js';
import { WorkspaceModel } from '../src/models/workspace.js';
import { connectDatabase, disconnectDatabase } from '../src/plugins/database.js';

const mongoUri = process.env.MONGODB_TEST_URI;
const app = buildApp();

before(async () => {
  if (mongoUri) await connectDatabase(mongoUri);
});

after(async () => {
  await app.close();
  await disconnectDatabase();
});

test(
  'offering tiers are configurable and all reads are workspace-scoped',
  { skip: !mongoUri },
  async () => {
    const email = `offering-${randomUUID()}@sora.test`;
    let userId: string | undefined;
    let otherUserId: string | undefined;
    let workspaceId: string | undefined;

    try {
      const registration = await app.inject({
        method: 'POST',
        url: '/v1/auth/register',
        payload: {
          displayName: 'Offering Owner',
          email,
          password: 'a-long-test-password-123',
        },
      });
      assert.equal(registration.statusCode, 201);
      userId = registration.json().user.id;
      const cookie = String(registration.headers['set-cookie']).split(';')[0]!;

      const workspaceResponse = await app.inject({
        method: 'POST',
        url: '/v1/workspaces',
        headers: { cookie },
        payload: {
          name: 'Airport Lounge',
          businessType: 'hospitality',
          industry: 'airport',
        },
      });
      assert.equal(workspaceResponse.statusCode, 201);
      workspaceId = workspaceResponse.json().workspace.id;

      const created = await app.inject({
        method: 'POST',
        url: `/v1/workspaces/${workspaceId}/offerings`,
        headers: { cookie },
        payload: {
          kind: 'resource',
          name: 'Lounge access',
          tiers: [
            {
              name: 'Standard',
              capacity: 1,
              price: { amount: 35, currency: 'USD' },
              features: ['Quiet area'],
            },
            {
              name: 'Premium',
              capacity: 2,
              price: { amount: 80, currency: 'USD' },
              features: ['Private suite', 'Shower'],
            },
          ],
        },
      });
      assert.equal(created.statusCode, 201);
      assert.equal(created.json().offering.tiers.length, 2);

      const list = await app.inject({
        method: 'GET',
        url: `/v1/workspaces/${workspaceId}/offerings`,
        headers: { cookie },
      });
      assert.equal(list.statusCode, 200);
      assert.equal(list.json().offerings.length, 1);

      const otherRegistration = await app.inject({
        method: 'POST',
        url: '/v1/auth/register',
        payload: {
          displayName: 'Other Owner',
          email: `other-${randomUUID()}@sora.test`,
          password: 'a-long-test-password-123',
        },
      });
      otherUserId = otherRegistration.json().user.id;
      const otherCookie = String(otherRegistration.headers['set-cookie']).split(';')[0]!;
      const blocked = await app.inject({
        method: 'GET',
        url: `/v1/workspaces/${workspaceId}/offerings`,
        headers: { cookie: otherCookie },
      });
      assert.equal(blocked.statusCode, 404);
    } finally {
      if (workspaceId) {
        await OfferingModel.deleteMany({ workspaceId });
        await MembershipModel.deleteMany({ workspaceId });
        await WorkspaceModel.deleteOne({ _id: workspaceId });
      }
      for (const id of [userId, otherUserId]) {
        if (!id) continue;
        await SessionModel.deleteMany({ userId: id });
        await MembershipModel.deleteMany({ userId: id });
        await UserModel.deleteOne({ _id: id });
      }
    }
  },
);
