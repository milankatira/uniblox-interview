// Small fetch wrapper for our API.
const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

export type CartItem = { id: string; name: string; price: number; quantity: number; };
export type Cart = { userId: string; items: CartItem[]; };
export type Order = {
  id: string; userId: string; items: CartItem[];
  subtotal: number; discountAmount: number; discountCodeApplied?: string;
  total: number; createdAt: string;
};

export async function getCart(userId: string): Promise<Cart> {
  const r = await fetch(`${BASE}/api/cart/${userId}`);
  return r.json();
}
export async function addToCart(userId: string, item: CartItem) {
  const r = await fetch(`${BASE}/api/cart/add`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, item })
  });
  if (!r.ok) throw new Error((await r.json()).error || 'Failed to add');
  return r.json();
}
export async function checkout(userId: string, discountCode?: string): Promise<Order> {
  const r = await fetch(`${BASE}/api/checkout`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, discountCode })
  });
  const body = await r.json();
  if (!r.ok) throw new Error(body.error || 'Checkout failed');
  return body;
}
export async function generateCode() {
  const r = await fetch(`${BASE}/api/admin/discounts/generate`, { method: 'POST' });
  const body = await r.json(); // Always parse JSON to get potential error message
  if (!r.ok) throw new Error(body.error || 'Failed to generate code');
  return body;
}
export async function getStats() {
  const r = await fetch(`${BASE}/api/admin/stats`);
  return r.json();
}
export async function health() {
  const r = await fetch(`${BASE}/api/health`);
  return r.json();
}
