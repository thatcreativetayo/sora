import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { buildApp } from '../src/app.js';
import { SessionModel } from '../src/models/session.js';
import { UserModel } from '../src/models/user.js';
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
  'protected account endpoint rejects unauthenticated requests',
  { skip: !mongoUri },
  async () => {
    const response = await app.inject({ method: 'GET', url: '/v1/auth/me' });
    assert.equal(response.statusCode, 401);
    assert.equal(response.json().error.code, 'UNAUTHENTICATED');
  },
);

test(
  'register, login, session lookup, and logout work with an HttpOnly session cookie',
  { skip: !mongoUri },
  async () => {
    const email = `auth-${randomUUID()}@sora.test`;
    let userId: string | undefined;

    try {
      const registration = await app.inject({
        method: 'POST',
        url: '/v1/auth/register',
        payload: {
          displayName: 'Sora Test Owner',
          email,
          password: 'a-long-test-password-123',
        },
      });

      assert.equal(registration.statusCode, 201);
      assert.equal(registration.json().user.email, email);
      assert.equal('passwordHash' in registration.json().user, false);

      const registrationCookie = registration.headers['set-cookie'];
      assert.ok(registrationCookie);
      const cookie = String(registrationCookie).split(';')[0]!;
      assert.match(String(registrationCookie), /HttpOnly/);
      assert.match(String(registrationCookie), /SameSite=Lax/);

      const me = await app.inject({
        method: 'GET',
        url: '/v1/auth/me',
        headers: { cookie },
      });
      assert.equal(me.statusCode, 200);
      assert.equal(me.json().user.email, email);
      userId = me.json().user.id;

      const logout = await app.inject({
        method: 'POST',
        url: '/v1/auth/logout',
        headers: { cookie },
      });
      assert.equal(logout.statusCode, 200);
      assert.equal(logout.json().success, true);

      const afterLogout = await app.inject({
        method: 'GET',
        url: '/v1/auth/me',
        headers: { cookie },
      });
      assert.equal(afterLogout.statusCode, 401);

      const login = await app.inject({
        method: 'POST',
        url: '/v1/auth/login',
        payload: { email, password: 'a-long-test-password-123' },
      });
      assert.equal(login.statusCode, 200);
      assert.equal(login.json().user.email, email);

      const invalidLogin = await app.inject({
        method: 'POST',
        url: '/v1/auth/login',
        payload: { email, password: 'wrong-password' },
      });
      assert.equal(invalidLogin.statusCode, 401);
    } finally {
      if (userId) {
        await SessionModel.deleteMany({ userId });
        await UserModel.deleteOne({ _id: userId });
      } else {
        const user = await UserModel.findOne({ email });
        if (user) {
          await SessionModel.deleteMany({ userId: user._id });
          await UserModel.deleteOne({ _id: user._id });
        }
      }
    }
  },
);
