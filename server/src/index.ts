import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { CONFIG } from './config.js';
import { db } from './store.js';
import { AddToCartSchema, CheckoutSchema } from './validators.js';
import { CartItem, Order, DiscountCode } from './models.js';
import { customAlphabet } from 'nanoid';
import { typeToFlattenedError } from 'zod';

const app = express();
app.use(cors({ origin: CONFIG.CORS_ORIGIN }));
app.use(express.json());

const nanoid = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 8);

// Helper: compute order subtotal
function computeSubtotal(items: CartItem[]) {
  return items.reduce((sum, it) => sum + it.price * it.quantity, 0);
}

// Async error wrapper
function asyncHandler(fn: any) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/** Health + info: next order number and N */
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, nextOrderNumber: db.nextOrderNumber, discountEveryN: CONFIG.DISCOUNT_EVERY_N });
});

/** Fetch cart for a user */
app.get('/api/cart/:userId', (req, res) => {
  const cart = db.getCart(req.params.userId);
  res.json(cart);
});

/** Add item to cart (idempotent by item id) */
app.post('/api/cart/add', asyncHandler(async (req: { body: unknown; }, res: { status: (arg0: number) => { (): any; new(): any; json: { (arg0: { error?: typeToFlattenedError<{ userId: string; item: { id: string; name: string; price: number; quantity: number; }; }, string>; userId?: string; items?: CartItem[]; }): void; new(): any; }; }; }) => {
  const parsed = AddToCartSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { userId, item } = parsed.data;
  const cart = db.getCart(userId);
  const idx = cart.items.findIndex(i => i.id === item.id);
  if (idx >= 0) {
    cart.items[idx].quantity += item.quantity;
    cart.items[idx].price = item.price; // update latest price/name
    cart.items[idx].name = item.name;
  } else {
    cart.items.push(item);
  }
  db.setCart(cart);
  res.status(201).json(cart);
}));

/** Helper: clear cart */
app.post('/api/cart/clear', (req, res) => {
  const userId = req.body?.userId;
  if (!userId) return res.status(400).json({ error: 'userId required' });
  db.clearCart(userId);
  res.json({ ok: true });
});

/** Checkout: validate discount if provided, create order, clear cart */
app.post('/api/checkout', asyncHandler(async (req: { body: unknown; }, res: { status: (arg0: number) => { (): any; new(): any; json: { (arg0: { error?: string | typeToFlattenedError<{ userId: string; discountCode?: string | undefined; }, string>; id?: string; userId?: string; items?: CartItem[]; subtotal?: number; discountCodeApplied?: string | undefined; discountAmount?: number; total?: number; createdAt?: string; }): void; new(): any; }; }; }) => {
  const parsed = CheckoutSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { userId, discountCode } = parsed.data;
  const cart = db.getCart(userId);
  if (cart.items.length === 0) return res.status(400).json({ error: 'Cart is empty' });

  const subtotal = computeSubtotal(cart.items);
  const nextOrderNumber = db.nextOrderNumber;

  let discountAmount = 0;
  let discountCodeApplied: string | undefined;

  if (discountCode) {
    const code = db.findDiscount(discountCode);
    if (!code) return res.status(400).json({ error: 'Invalid discount code' });
    if (code.redeemed) return res.status(400).json({ error: 'Discount code already used' });
    if (code.issuedForOrderIndex !== nextOrderNumber) {
      return res.status(400).json({ error: `This code is only valid for order #${code.issuedForOrderIndex}` });
    }
    discountAmount = Math.round((subtotal * 0.10) * 100) / 100; // 10% off
    discountCodeApplied = code.code;
  } else {
    // If an active code exists for this upcoming Nth order and user didn't provide it,
    // we simply proceed with no discount (as per FAQ rules).
    // (You could also choose to auto-apply, but spec says validate code first.)
  }

  const total = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);
  const orderId = 'ord_' + nanoid();

  const order: Order = {
    id: orderId,
    userId,
    items: cart.items,
    subtotal,
    discountCodeApplied,
    discountAmount,
    total,
    createdAt: new Date().toISOString(),
  };
  db.addOrder(order);

  // If we used a code, mark it redeemed + record the discount amount
  if (discountCodeApplied) {
    const code = db.findDiscount(discountCodeApplied)!;
    code.redeemed = true;
    code.redeemedOrderId = orderId;
    code.discountAmount = discountAmount;
  }

  // Clear cart after successful checkout
  db.clearCart(userId);
  res.status(201).json(order);
}));

/** Admin: Generate discount code if the next order is eligible (every Nth) */
app.post('/api/admin/discounts/generate', (_req, res) => {
  const nextOrderNumber = db.nextOrderNumber;
  const n = CONFIG.DISCOUNT_EVERY_N;

  if (nextOrderNumber % n !== 0) {
    return res.status(400).json({ error: `Next order #${nextOrderNumber} is not an eligible Nth order (N=${n}).` });
  }
  const existing = db.findActiveDiscountForNextOrder();
  if (existing) {
    return res.status(400).json({ error: 'An active code already exists for the upcoming Nth order.', code: existing });
  }

  const code: DiscountCode = {
    code: `NTH${n}-${nanoid()}`,
    issuedForOrderIndex: nextOrderNumber,
    redeemed: false,
    createdAt: new Date().toISOString(),
  };
  db.createDiscount(code);
  res.status(201).json(code);
});

/** Admin: Stats and discount ledger */
app.get('/api/admin/stats', (_req, res) => {
  const itemsPurchased = db.orders.reduce((sum, o) => sum + o.items.reduce((s,i) => s + i.quantity, 0), 0);
  const totalGross = db.orders.reduce((sum, o) => sum + o.subtotal, 0);
  const totalDiscount = db.orders.reduce((sum, o) => sum + o.discountAmount, 0);
  const totalNet = db.orders.reduce((sum, o) => sum + o.total, 0);

  res.json({
    discountEveryN: CONFIG.DISCOUNT_EVERY_N,
    ordersCount: db.orders.length,
    itemsPurchased,
    totalPurchaseGross: Number(totalGross.toFixed(2)),
    totalDiscountAmount: Number(totalDiscount.toFixed(2)),
    totalPurchaseNet: Number(totalNet.toFixed(2)),
    discountCodes: db.discountCodes,
  });
});

// Global error handler
app.use((err: any, _req: any, res: any, _next: any) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(CONFIG.PORT, () => {
  console.log(`API listening on http://localhost:${CONFIG.PORT}`);
});
