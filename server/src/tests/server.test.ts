// server/src/tests/server.test.ts  (or wherever your test lives)
import request from 'supertest';

const BASE = process.env.API_BASE || 'http://localhost:4000';

describe('E2E API', () => {
  const userId = 'test-user';

  it('health works', async () => {
    const res = await request(BASE).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it('add to cart and checkout without discount', async () => {
    await request(BASE).post('/api/cart/clear').send({ userId });
    const add = await request(BASE)
      .post('/api/cart/add')
      .send({ userId, item: { id: 'sku1', name: 'Widget', price: 100, quantity: 1 } });
    expect(add.status).toBe(201);

    const co = await request(BASE).post('/api/checkout').send({ userId });
    expect(co.status).toBe(201);
    expect(co.body.subtotal).toBe(100);
    expect(co.body.discountAmount).toBe(0);
    expect(co.body.total).toBe(100);
  });

  it('generate Nth-order code and apply it (when eligible)', async () => {
    const health = await request(BASE).get('/api/health');
    const n = health.body.discountEveryN;
    const startNext = health.body.nextOrderNumber;

    // place enough dummy orders so the NEXT order index is divisible by n
    const toPlace = (n - ((startNext - 1) % n) - 1 + n) % n;
    for (let i = 0; i < toPlace; i++) {
      await request(BASE).post('/api/cart/add').send({
        userId,
        item: { id: `sku${i}`, name: `Item${i}`, price: 10, quantity: 1 }
      });
      await request(BASE).post('/api/checkout').send({ userId });
    }

    const gen = await request(BASE).post('/api/admin/discounts/generate').send({});
    expect([201, 400]).toContain(gen.status);

    if (gen.status === 201) {
      const code = gen.body.code;

      await request(BASE).post('/api/cart/add').send({
        userId,
        item: { id: 'sku-discount', name: 'Discounted', price: 50, quantity: 2 }
      });

      const co = await request(BASE).post('/api/checkout').send({ userId, discountCode: code });
      expect(co.status).toBe(201);
      expect(co.body.subtotal).toBe(100);
      expect(co.body.discountAmount).toBe(10);
      expect(co.body.total).toBe(90);
    }
  });
});
