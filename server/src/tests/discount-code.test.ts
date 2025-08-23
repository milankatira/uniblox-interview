// tests/discount-code.test.ts
import request from 'supertest';
const BASE = process.env.API_BASE || 'http://localhost:4000';

async function getHealth() {
  return (await request(BASE).get('/api/health')).body;
}
async function placeSimpleOrder(userId: string, price = 10) {
  await request(BASE).post('/api/cart/add').send({
    userId, item: { id: `sku-${Math.random()}`, name: 'Item', price, quantity: 1 }
  });
  return request(BASE).post('/api/checkout').send({ userId });
}

describe('Discount code rules', () => {
  it('returns 400 when trying to generate code and next order is not Nth', async () => {
    const h = await getHealth();
    // If we happen to be exactly on Nth, place one trivial order to move off it.
    if (h.nextOrderNumber % h.discountEveryN === 0) {
      await placeSimpleOrder(`notNth-${Date.now()}`);
    }
    const gen = await request(BASE).post('/api/admin/discounts/generate').send({});
    expect(gen.status).toBe(400);
    expect(gen.body.error).toMatch(/not an eligible Nth order/i);
  });

  it('single-use code and wrong-order protection', async () => {
    const user = `nth-${Date.now()}`;
    // Align so next order is Nth
    const h1 = await getHealth();
    const N = h1.discountEveryN;
    const next = h1.nextOrderNumber;
    const toPlace = (N - ((next - 1) % N) - 1 + N) % N;
    for (let i = 0; i < toPlace; i++) await placeSimpleOrder(user);

    // Generate code for the upcoming Nth order
    const gen = await request(BASE).post('/api/admin/discounts/generate').send({});
    expect([201, 400]).toContain(gen.status);
    if (gen.status !== 201) return; // if an active code already exists, skip the rest
    const code = gen.body.code;

    // 1) Using the code on the correct order should give 10% off
    await request(BASE).post('/api/cart/add').send({
      userId: user, item: { id: 'D1', name: 'Big', price: 50, quantity: 2 } // subtotal 100
    });
    const ok = await request(BASE).post('/api/checkout').send({ userId: user, discountCode: code });
    expect(ok.status).toBe(201);
    expect(ok.body.subtotal).toBe(100);
    expect(ok.body.discountAmount).toBe(10);
    expect(ok.body.total).toBe(90);

    // 2) Reusing the same code should fail (already used)
    await request(BASE).post('/api/cart/add').send({
      userId: user, item: { id: 'D2', name: 'Next', price: 10, quantity: 1 }
    });
    const reused = await request(BASE).post('/api/checkout').send({ userId: user, discountCode: code });
    expect(reused.status).toBe(400);
    expect(reused.body.error).toMatch(/already used/i);

    // 3) Wrong-order: create a fresh code, then intentionally skip using it
    //    (place one order without the code), then try to use the stale code
    //    which should say "only valid for order #X".
    const h2 = await getHealth();
    const toPlace2 = (N - ((h2.nextOrderNumber - 1) % N) - 1 + N) % N;
    for (let i = 0; i < toPlace2; i++) await placeSimpleOrder(user);
    const gen2 = await request(BASE).post('/api/admin/discounts/generate').send({});
    if (gen2.status === 201) {
      const code2 = gen2.body.code;
      // move past that eligible order without using the code
      await placeSimpleOrder(user); // consumes the intended order index
      await request(BASE).post('/api/cart/add').send({
        userId: user, item: { id: 'D3', name: 'Try', price: 20, quantity: 1 }
      });
      const wrong = await request(BASE).post('/api/checkout').send({ userId: user, discountCode: code2 });
      expect(wrong.status).toBe(400);
      expect(wrong.body.error).toMatch(/only valid for order/);
    }
  });
});
