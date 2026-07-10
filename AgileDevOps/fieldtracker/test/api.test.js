const request = require('supertest');
const app = require('../src/app');
const store = require('../src/store');

beforeEach(() => {
  store.reset();
});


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

  test('accepts an enumerator contact number and returns it in the response', async () => {
    const res = await request(app)
      .post('/api/enumerators')
      .send({ name: 'Alice', target: 50, phoneNumber: '0241234567' });

    expect(res.status).toBe(201);
    expect(res.body.phoneNumber).toBe('0241234567');
  });

  test('accepts a daily stipend and preserves it on creation', async () => {
    const res = await request(app)
      .post('/api/enumerators')
      .send({ name: 'Bob', target: 50, dailyStipend: 12.5 });

    expect(res.status).toBe(201);
    expect(res.body.dailyStipend).toBe(12.5);
  });

  test('rejects invalid enumerator input with a clean 400 response', async () => {
    const res = await request(app).post('/api/enumerators').send({ name: '', target: 10 });
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });
});


describe('US-5: Export Report', () => {
  test('GET /api/report/export returns a downloadable CSV', async () => {
    const createRes = await request(app)
      .post('/api/enumerators')
      .send({ name: 'Alice', target: 50, dailyTarget: 10 });
    const id = createRes.body.id;
    await request(app).post(`/api/enumerators/${id}/progress`).send({ date: '2026-07-01', count: 4 });

    const res = await request(app).get('/api/report/export');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.headers['content-disposition']).toMatch(/attachment/);
    expect(res.text).toContain('Alice');
    expect(res.text).toContain('# Project summary');
  });
});
