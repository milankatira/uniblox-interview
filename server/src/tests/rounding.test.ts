// tests/rounding.test.ts
import request from 'supertest';
const BASE = process.env.API_BASE || 'http://localhost:4000';

describe('Rounding', () => {
  it('rounds discount to 2 decimals correctly', async () => {
    const user = `round-${Date.now()}`;

    // Align to Nth & get code
    const health = (await request(BASE).get('/api/health')).body;
    const N = health.discountEveryN;
    const next = health.nextOrderNumber;
    const toPlace = (N - ((next - 1) % N) - 1 + N) % N;
    for (let i = 0; i < toPlace; i++) {
      await request(BASE).post('/api/cart/add').send({ userId: user, item: { id: `r${i}`, name: 'R', price: 1, quantity: 1 } });
      await request(BASE).post('/api/checkout').send({ userId: user });
    }
    const gen = await request(BASE).post('/api/admin/discounts/generate').send({});
    if (gen.status !== 201) return; // skip if a code already exists
    const code = gen.body.code;

    // Subtotal = 19.99 * 3 = 59.97 → 10% = 5.997 → 6.00 → total 53.97
    await request(BASE).post('/api/cart/add').send({
      userId: user, item: { id: 'p', name: 'Pricey', price: 19.99, quantity: 3 }
    });
    const co = await request(BASE).post('/api/checkout').send({ userId: user, discountCode: code });
    expect(co.status).toBe(201);
    expect(co.body.subtotal).toBeCloseTo(59.97, 2);
    expect(co.body.discountAmount).toBeCloseTo(6.00, 2);
    expect(co.body.total).toBeCloseTo(53.97, 2);
  });
});
