// tests/validation.test.ts
import request from 'supertest';
const BASE = process.env.API_BASE || 'http://localhost:4000';

describe('Validation & Errors', () => {
  const userId = `val-${Date.now()}`;

  it('rejects add-to-cart with zero quantity', async () => {
    const r = await request(BASE).post('/api/cart/add').send({
      userId,
      item: { id: 'x1', name: 'X', price: 10, quantity: 0 }
    });
    expect(r.status).toBe(400);
  });

  it('rejects add-to-cart with negative price', async () => {
    const r = await request(BASE).post('/api/cart/add').send({
      userId,
      item: { id: 'x2', name: 'X2', price: -5, quantity: 1 }
    });
    expect(r.status).toBe(400);
  });

  it('rejects checkout on empty cart', async () => {
    const r = await request(BASE).post('/api/checkout').send({ userId: `empty-${Date.now()}` });
    expect(r.status).toBe(400);
    expect(r.body.error).toMatch(/Cart is empty/i);
  });

  it('rejects invalid discount code', async () => {
    // add legit item
    await request(BASE).post('/api/cart/add').send({
      userId, item: { id: 'x3', name: 'Valid', price: 10, quantity: 1 }
    });
    const r = await request(BASE).post('/api/checkout').send({ userId, discountCode: 'NOPE' });
    expect(r.status).toBe(400);
    expect(r.body.error).toMatch(/Invalid discount code/i);
  });
});
