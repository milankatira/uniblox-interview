// Domain models used by the API. Kept simple for the in-memory demo.
export type CartItem = {
  id: string;
  name: string;
  price: number;     // price per unit
  quantity: number;  // integer > 0
};

export type Cart = {
  userId: string;
  items: CartItem[];
};

export type Order = {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  discountCodeApplied?: string;
  discountAmount: number;
  total: number;
  createdAt: string;
};

export type DiscountCode = {
  code: string;
  issuedForOrderIndex: number; // which order number it’s valid for
  redeemed: boolean;
  redeemedOrderId?: string;
  discountAmount?: number;
  createdAt: string;
};
