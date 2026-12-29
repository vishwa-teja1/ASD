import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { closeDb, initDb } from '../src/db.js';

let server;
let baseUrl;
let token;

test.before(async () => {
  process.env.SQLITE_PATH = ':memory:';
  process.env.JWT_SECRET = 'test-secret-key';
  await initDb();
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await closeDb();
});

test('health endpoint returns ok', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.status, 'ok');
});

test('register and login flow works', async () => {
  const reg = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test@example.com', password: 'password123', fullName: 'Test User' }),
  });
  assert.equal(reg.status, 201);
  const regData = await reg.json();
  assert.ok(regData.token);
  token = regData.token;

  const login = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test@example.com', password: 'password123' }),
  });
  assert.equal(login.status, 200);
});

test('protected routes reject unauthenticated requests', async () => {
  const res = await fetch(`${baseUrl}/api/routines`);
  assert.equal(res.status, 401);
});

test('routines and tasks CRUD', async () => {
  const createRoutine = await fetch(`${baseUrl}/api/routines`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ title: 'Morning Walk', scheduledTime: '08:00' }),
  });
  assert.equal(createRoutine.status, 201);
  const routine = await createRoutine.json();
  assert.equal(routine.title, 'Morning Walk');

  const createTask = await fetch(`${baseUrl}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ routineId: routine.id, taskName: 'Put on shoes' }),
  });
  assert.equal(createTask.status, 201);
});

test('screening history requires explicit consentStatus: true', async () => {
  const noConsent = await fetch(`${baseUrl}/api/screening/history`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      consentStatus: false,
      modelVersion: '1.0.0',
      resultReference: { probabilityScore: 0.4, aq10TotalScore: 4, screeningBand: 'lower_traits' },
    }),
  });
  assert.equal(noConsent.status, 400);

  const withConsent = await fetch(`${baseUrl}/api/screening/history`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      consentStatus: true,
      modelVersion: '1.0.0',
      resultReference: { probabilityScore: 0.4, aq10TotalScore: 4, screeningBand: 'lower_traits' },
    }),
  });
  assert.equal(withConsent.status, 201);
});
