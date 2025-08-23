import { z } from 'zod';

// Validates add-to-cart input
export const AddToCartSchema = z.object({
  userId: z.string().min(1),
  item: z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    price: z.number().nonnegative(),
    quantity: z.number().int().positive(),
  }),
});

// Validates checkout input
export const CheckoutSchema = z.object({
  userId: z.string().min(1),
  discountCode: z.string().optional(),
});
