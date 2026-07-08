const request = require('supertest');
const app = require('../src/app');
const store = require('../src/store');

beforeEach(() => {
  store.reset();
});

// US-6
describe('US-6: Health-check Endpoint', () => {
  test('GET /health returns ok status and uptime', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(typeof res.body.uptime).toBe('number');
  });
});

describe('API integration', () => {
  test('full flow: add enumerator, log progress, view dashboard', async () => {
    const createRes = await request(app)
      .post('/api/enumerators')
      .send({ name: 'Alice', target: 50 });
    expect(createRes.status).toBe(201);

    const id = createRes.body.id;

    const progressRes = await request(app)
      .post(`/api/enumerators/${id}/progress`)
      .send({ date: '2026-07-01', count: 20 });
    expect(progressRes.status).toBe(201);

    const dashRes = await request(app).get('/api/dashboard');
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.totalCompleted).toBe(20);
  });

  test('rejects invalid enumerator input with a clean 400 response', async () => {
    const res = await request(app).post('/api/enumerators').send({ name: '', target: 10 });
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });
});
