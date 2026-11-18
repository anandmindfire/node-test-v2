import { z } from "zod";

export const CartItemSchema = z.object({
  productId: z.string(),
  inventoryId: z.string(),
  quantity: z.number().min(1),
});

export const StoredCartItemSchema = z.object({
  inventoryId: z.string().min(1),
  quantity: z.number().int().positive(),
});
