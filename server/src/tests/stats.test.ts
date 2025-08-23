// tests/stats.test.ts
import request from 'supertest';
const BASE = process.env.API_BASE || 'http://localhost:4000';

describe('Admin stats', () => {
  it('reflects deltas after an order (with/without discount)', async () => {
    const user = `stats-${Date.now()}`;

    const before = (await request(BASE).get('/api/admin/stats')).body;

    // place simple order: 2 * $25 = $50
    await request(BASE).post('/api/cart/add').send({
      userId: user, item: { id: 't1', name: 'T', price: 25, quantity: 2 }
    });
    const co1 = await request(BASE).post('/api/checkout').send({ userId: user });
    expect(co1.status).toBe(201);

    const mid = (await request(BASE).get('/api/admin/stats')).body;
    expect(mid.ordersCount).toBe(before.ordersCount + 1);
    expect(mid.itemsPurchased).toBe(before.itemsPurchased + 2);
    expect(mid.totalPurchaseGross).toBeCloseTo(before.totalPurchaseGross + 50, 2);
    expect(mid.totalDiscountAmount).toBeCloseTo(before.totalDiscountAmount + 0, 2);
    expect(mid.totalPurchaseNet).toBeCloseTo(before.totalPurchaseNet + 50, 2);

    // Optional: place a discounted order and assert discount delta increases
    // (align to Nth and apply code)
    const health = (await request(BASE).get('/api/health')).body;
    const N = health.discountEveryN;
    const next = health.nextOrderNumber;
    const toPlace = (N - ((next - 1) % N) - 1 + N) % N;
    for (let i = 0; i < toPlace; i++) {
      await request(BASE).post('/api/cart/add').send({ userId: user, item: { id: `u${i}`, name: 'U', price: 1, quantity: 1 } });
      await request(BASE).post('/api/checkout').send({ userId: user });
    }
    const gen = await request(BASE).post('/api/admin/discounts/generate').send({});
    if (gen.status === 201) {
      const code = gen.body.code;
      await request(BASE).post('/api/cart/add').send({ userId: user, item: { id: 't2', name: 'T2', price: 100, quantity: 1 } });
      const co2 = await request(BASE).post('/api/checkout').send({ userId: user, discountCode: code });
      expect(co2.status).toBe(201);
      const after = (await request(BASE).get('/api/admin/stats')).body;
      expect(after.totalDiscountAmount).toBeCloseTo(mid.totalDiscountAmount + 10, 2); // 10% of 100
      // Ledger should include the code (already redeemed)
      expect(after.discountCodes.some((d: any) => d.code === code && d.redeemed)).toBe(true);
    }
  });
});
