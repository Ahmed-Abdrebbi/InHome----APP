const assert = require('assert');
const env = require('../config/env');
const { pool } = require('../config/db');

const BASE_URL = `http://127.0.0.1:${env.PORT}/api`;
const results = [];


async function api(path, { method = 'GET', token = null, body = null } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

async function step(name, fn) {
  try {
    await fn();
    results.push({ name, status: 'PASS' });
  } catch (err) {
    results.push({ name, status: 'FAIL', error: err.message });
    throw err;
  }
}

async function run() {
  const suffix = String(Date.now()).slice(-6);
  const clientPhone = `0601${suffix}`;
  const workerPhone = `0602${suffix}`;

  let clientToken;
  let workerToken;
  let bookingId;
  let offerId;

  try {
    await step('GET /health', async () => {
      const r = await api('/health');
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.data.status, 'ok');
      assert.strictEqual(r.data.db, 'ok');
    });

    await step('POST /auth/register (client & worker)', async () => {
      const c = await api('/auth/register', {
        method: 'POST',
        body: { fullName: 'Smoke Client', phone: clientPhone, password: 'password123', role: 'CLIENT' },
      });
      assert.strictEqual(c.status, 201);
      assert.ok(c.data.token);
      clientToken = c.data.token;

      const badPass = await api('/auth/register', {
        method: 'POST', 
        body: { fullName: 'Short Pass',
        phone: '0600000001',
        password: '123456',
        role: 'CLIENT'
  },
}); assert.strictEqual(badPass.status,400)

      const w = await api('/auth/register', {
        method: 'POST',
        body: {
          fullName: 'Smoke Worker',
          phone: workerPhone,
          password: 'password123',
          role: 'WORKER',
          category: 'plomberie',
        },
      });
      assert.strictEqual(w.status, 201);
      assert.ok(w.data.token);
      workerToken = w.data.token;
    });

    await step('PATCH /workers/me/availability', async () => {
      const r = await api('/workers/me/availability', {
        method: 'PATCH',
        token: workerToken,
        body: { isOnline: true },
      });
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.data.isOnline, true);
    });

    await step('GET /providers/nearby', async () => {
      const r = await api('/providers/nearby?lat=33.5731&lng=-7.5898&category=plomberie&radiusKm=15', {
        token: clientToken,
      });
      assert.strictEqual(r.status, 200);
      assert.ok(Array.isArray(r.data));
    });

    await step('POST /bookings', async () => {
      const r = await api('/bookings', {
        method: 'POST',
        token: clientToken,
        body: {
          categoryId: 'plomberie',
          address: '14 Avenue Marrakech, Quartier Racine, Casablanca',
          latitude: 33.5881,
          longitude: -7.6324,
          proposedPrice: 100,
          description: 'Fuite sous evier',
          tier: 'STANDARD',
        },
      });
      assert.strictEqual(r.status, 201);
      assert.strictEqual(r.data.status, 'PENDING');
      bookingId = r.data.id;
    });

    await step('GET /bookings/nearby (redacted)', async () => {
      const r = await api('/bookings/nearby?category=plomberie', { token: workerToken });
      assert.strictEqual(r.status, 200);
      const found = r.data.find((b) => b.id === bookingId);
      assert.ok(found, 'Booking should appear in nearby feed');
      assert.strictEqual(found.clientPhone, null);
    });

    await step('POST /bookings/:id/offers', async () => {
      const r = await api(`/bookings/${bookingId}/offers`, {
        method: 'POST',
        token: workerToken,
        body: { price: 110, etaMinutes: 15, message: 'Disponible maintenant' },
      });
      assert.strictEqual(r.status, 201);
      assert.strictEqual(r.data.status, 'PENDING');
      offerId = r.data.id;
    });

    await step('GET /bookings/:id/offers & POST /offers/:id/accept', async () => {
      const list = await api(`/bookings/${bookingId}/offers`, { token: clientToken });
      assert.strictEqual(list.status, 200);
      assert.strictEqual(list.data.length, 1);

      const acc = await api(`/offers/${offerId}/accept`, {
        method: 'POST',
        token: clientToken,
      });
      assert.strictEqual(acc.status, 200);
      assert.strictEqual(acc.data.booking.status, 'MATCHED');
      assert.strictEqual(acc.data.booking.finalPrice, 110);
      assert.ok(acc.data.booking.assignedWorker);
    });

    await step('Lifecycle EN_ROUTE -> location -> ARRIVED -> IN_PROGRESS', async () => {
      let r = await api(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        token: workerToken,
        body: { status: 'EN_ROUTE' },
      });
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.data.status, 'EN_ROUTE');

      const locPost = await api(`/bookings/${bookingId}/location`, {
        method: 'POST',
        token: workerToken,
        body: { latitude: 33.585, longitude: -7.628 },
      });
      assert.strictEqual(locPost.status, 200);

      const locGet = await api(`/bookings/${bookingId}/location`, { token: clientToken });
      assert.strictEqual(locGet.status, 200);
      assert.strictEqual(locGet.data.latitude, 33.585);

      r = await api(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        token: workerToken,
        body: { status: 'ARRIVED' },
      });
      assert.strictEqual(r.data.status, 'ARRIVED');

      r = await api(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        token: workerToken,
        body: { status: 'IN_PROGRESS' },
      });
      assert.strictEqual(r.data.status, 'IN_PROGRESS');
    });

    await step('Messages both ways', async () => {
      const m1 = await api(`/bookings/${bookingId}/messages`, {
        method: 'POST',
        token: clientToken,
        body: { text: 'Marhba, imm 14' },
      });
      assert.strictEqual(m1.status, 201);

      const m2 = await api(`/bookings/${bookingId}/messages`, {
        method: 'POST',
        token: workerToken,
        body: { text: 'Ana f triq' },
      });
      assert.strictEqual(m2.status, 201);

      const list = await api(`/bookings/${bookingId}/messages`, { token: clientToken });
      assert.strictEqual(list.status, 200);
      assert.ok(list.data.length >= 3);
    });

    await step('COMPLETED + both ratings + earnings', async () => {
      const comp = await api(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        token: workerToken,
        body: { status: 'COMPLETED' },
      });
      assert.strictEqual(comp.status, 200);
      assert.strictEqual(comp.data.status, 'COMPLETED');

      const r1 = await api('/ratings', {
        method: 'POST',
        token: clientToken,
        body: { bookingId, rating: 5, comment: 'Top!' },
      });
      assert.strictEqual(r1.status, 201);

      const r2 = await api('/ratings', {
        method: 'POST',
        token: workerToken,
        body: { bookingId, rating: 5, comment: 'Client sympa' },
      });
      assert.strictEqual(r2.status, 201);

      const earn = await api('/workers/me/earnings', { token: workerToken });
      assert.strictEqual(earn.status, 200);
      assert.strictEqual(earn.data.todayMAD, 110);
      assert.strictEqual(earn.data.completedJobsCount, 1);
    });

    await step('AI stubs & device registration', async () => {
      const m = await api('/ai/match', {
        method: 'POST',
        token: clientToken,
        body: { query: 'robini kayti7 ma' },
      });
      assert.strictEqual(m.status, 200);
      assert.strictEqual(m.data.category.id, 'plomberie');

      const mClim = await api('/ai/match', {
        method: 'POST',
        token: clientToken,
        body: { query: 'climatisation maison' },
      });
      assert.strictEqual(mClim.status, 200);
      assert.strictEqual(mClim.data.category.id, 'climatisation');

      const d = await api('/devices', {
        method: 'POST',
        token: clientToken,
        body: { token: `expo_smoke_${suffix}`, platform: 'android' },
      });
      assert.strictEqual(d.status, 201);
    });
  } finally {
    // Cleanup smoke test users (cascades to bookings, offers, messages, ratings, devices)
    await pool.query('DELETE FROM users WHERE phone IN ($1, $2)', [
      `+212${clientPhone.slice(1)}`,
      `+212${workerPhone.slice(1)}`,
    ]);
    await pool.end();
  }
}

run()
  .then(() => {
    console.table(results);
    process.exit(0);
  })
  .catch((err) => {
    console.table(results);
    console.error('[smoke] FAILED:', err.message);
    process.exit(1);
  });
