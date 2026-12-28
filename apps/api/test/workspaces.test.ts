import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { buildApp } from '../src/app.js';
import { MembershipModel } from '../src/models/membership.js';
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
  'workspace creation assigns an owner and blocks access from other tenants',
  { skip: !mongoUri },
  async () => {
    const ownerEmail = `owner-${randomUUID()}@sora.test`;
    const otherEmail = `other-${randomUUID()}@sora.test`;
    let ownerId: string | undefined;
    let otherId: string | undefined;
    let workspaceId: string | undefined;

    try {
      const ownerRegistration = await app.inject({
        method: 'POST',
        url: '/v1/auth/register',
        payload: {
          displayName: 'Workspace Owner',
          email: ownerEmail,
          password: 'a-long-test-password-123',
        },
      });
      assert.equal(ownerRegistration.statusCode, 201);
      ownerId = ownerRegistration.json().user.id;
      const ownerCookie = String(ownerRegistration.headers['set-cookie']).split(';')[0]!;

      const created = await app.inject({
        method: 'POST',
        url: '/v1/workspaces',
        headers: { cookie: ownerCookie },
        payload: {
          name: 'Northstar Hotel',
          businessType: 'hospitality',
          industry: 'hotel',
          timezone: 'Africa/Lagos',
          contactEmail: 'hello@northstar.test',
        },
      });

      assert.equal(created.statusCode, 201);
      assert.equal(created.json().workspace.businessType, 'hospitality');
      assert.equal(created.json().workspace.role, 'owner');
      workspaceId = created.json().workspace.id;

      const ownerWorkspaces = await app.inject({
        method: 'GET',
        url: '/v1/workspaces',
        headers: { cookie: ownerCookie },
      });
      assert.equal(ownerWorkspaces.statusCode, 200);
      assert.equal(ownerWorkspaces.json().workspaces.length, 1);

      const otherRegistration = await app.inject({
        method: 'POST',
        url: '/v1/auth/register',
        payload: {
          displayName: 'Other Owner',
          email: otherEmail,
          password: 'a-long-test-password-123',
        },
      });
      assert.equal(otherRegistration.statusCode, 201);
      otherId = otherRegistration.json().user.id;
      const otherCookie = String(otherRegistration.headers['set-cookie']).split(';')[0]!;

      const blocked = await app.inject({
        method: 'GET',
        url: `/v1/workspaces/${workspaceId}`,
        headers: { cookie: otherCookie },
      });
      assert.equal(blocked.statusCode, 404);
      assert.equal(blocked.json().error.code, 'WORKSPACE_NOT_FOUND');

      const unauthenticated = await app.inject({
        method: 'GET',
        url: '/v1/workspaces',
      });
      assert.equal(unauthenticated.statusCode, 401);
    } finally {
      if (workspaceId) {
        await MembershipModel.deleteMany({ workspaceId });
        await WorkspaceModel.deleteOne({ _id: workspaceId });
      }
      for (const userId of [ownerId, otherId]) {
        if (userId) {
          await SessionModel.deleteMany({ userId });
          await MembershipModel.deleteMany({ userId });
          await UserModel.deleteOne({ _id: userId });
        }
      }
    }
  },
);
