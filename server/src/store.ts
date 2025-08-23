import { Cart, Order, DiscountCode, CartItem } from './models.js';

/**
 * Trivial in-memory store.
 * NOTE: Not safe for multi-process / multi-instance; that’s okay for the assignment.
 */
class InMemoryStore {
  carts = new Map<string, Cart>();
  orders: Order[] = [];
  discountCodes: DiscountCode[] = [];

  getCart(userId: string): Cart {
    if (!this.carts.has(userId)) this.carts.set(userId, { userId, items: [] });
    return this.carts.get(userId)!;
  }

  setCart(cart: Cart) {
    this.carts.set(cart.userId, cart);
  }

  clearCart(userId: string) {
    this.carts.delete(userId);
  }

  addOrder(order: Order) {
    this.orders.push(order);
  }

  get nextOrderNumber(): number {
    return this.orders.length + 1; // 1-based indexing
  }

  createDiscount(code: DiscountCode) {
    this.discountCodes.push(code);
  }

  findActiveDiscountForNextOrder(): DiscountCode | undefined {
    const nextIdx = this.nextOrderNumber;
    return this.discountCodes.find(d => d.issuedForOrderIndex === nextIdx && !d.redeemed);
  }

  findDiscount(code: string): DiscountCode | undefined {
    return this.discountCodes.find(d => d.code === code);
  }
}

export const db = new InMemoryStore();
