import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { buildApp } from '../src/app.js';
import { AgentModel } from '../src/models/agent.js';
import { MembershipModel } from '../src/models/membership.js';
import { SessionModel } from '../src/models/session.js';
import { UserModel } from '../src/models/user.js';
import { WorkspaceModel } from '../src/models/workspace.js';
import { connectDatabase, disconnectDatabase } from '../src/plugins/database.js';

const mongoUri = process.env.MONGODB_TEST_URI;
const app = buildApp();

before(async () => { if (mongoUri) await connectDatabase(mongoUri); });
after(async () => { await app.close(); await disconnectDatabase(); });

test('agents persist, publish immutable versions, and remain workspace-scoped', { skip: !mongoUri }, async () => {
  let userId: string | undefined;
  let workspaceId: string | undefined;
  let agentId: string | undefined;
  const email = `agent-${randomUUID()}@sora.test`;
  try {
    const registered = await app.inject({
      method: 'POST', url: '/v1/auth/register',
      payload: { displayName: 'Agent Owner', email, password: 'a-long-test-password-123' },
    });
    assert.equal(registered.statusCode, 201);
    userId = registered.json().user.id;
    const cookie = String(registered.headers['set-cookie']).split(';')[0]!;
    const workspace = await app.inject({
      method: 'POST', url: '/v1/workspaces', headers: { cookie },
      payload: { name: 'Test Workspace', businessType: 'store', industry: 'retail' },
    });
    workspaceId = workspace.json().workspace.id;
    const config = {
      name: 'Front desk', purpose: 'Answer customer enquiries',
      instructions: 'Answer using approved workspace information and hand off uncertain requests.',
      greeting: 'Thanks for calling. How can I help?',
      tone: 'friendly', fallbackMessage: 'I will ask a team member to follow up.',
      voice: 'default', language: 'en-US', timezone: 'Africa/Lagos',
      businessHours: [{ day: 1, start: '09:00', end: '17:00' }],
      afterHoursBehavior: 'handoff', afterHoursMessage: 'Our team will follow up.',
    };
    const created = await app.inject({
      method: 'POST', url: `/v1/workspaces/${workspaceId}/agents`, headers: { cookie }, payload: config,
    });
    assert.equal(created.statusCode, 201);
    agentId = created.json().agent.id;
    assert.equal(created.json().agent.status, 'draft');

    const published = await app.inject({
      method: 'POST', url: `/v1/workspaces/${workspaceId}/agents/${agentId}/publish`, headers: { cookie },
    });
    assert.equal(published.statusCode, 200);
    assert.equal(published.json().agent.version, 1);
    assert.equal(published.json().agent.status, 'published');

    const updatedConfig = { ...config, greeting: 'Welcome. What can I do for you?' };
    const updated = await app.inject({
      method: 'PATCH', url: `/v1/workspaces/${workspaceId}/agents/${agentId}`,
      headers: { cookie }, payload: updatedConfig,
    });
    assert.equal(updated.statusCode, 200);
    assert.equal(updated.json().agent.status, 'draft');
    assert.equal(updated.json().agent.publishedVersion.config.greeting, config.greeting);

    const publishedSnapshot = await app.inject({
      method: 'GET', url: `/v1/workspaces/${workspaceId}/agents/${agentId}/published`, headers: { cookie },
    });
    assert.equal(publishedSnapshot.statusCode, 409);

    const list = await app.inject({
      method: 'GET', url: `/v1/workspaces/${workspaceId}/agents`, headers: { cookie },
    });
    assert.equal(list.statusCode, 200);
    assert.equal(list.json().agents.length, 1);
  } finally {
    if (workspaceId) {
      await AgentModel.deleteMany({ workspaceId });
      await MembershipModel.deleteMany({ workspaceId });
      await WorkspaceModel.deleteOne({ _id: workspaceId });
    }
    if (userId) {
      await SessionModel.deleteMany({ userId });
      await MembershipModel.deleteMany({ userId });
      await UserModel.deleteOne({ _id: userId });
    }
  }
});
