import { Request, Response, NextFunction } from "express";
import redis from "@/redis";
import { StoredCartItemSchema } from "@/schemas";

const getMyCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const cartSessionId = (req.headers["x-cart-session-id"] as string) || null;
    if (!cartSessionId) {
      console.log("No cart session id found");
      res.status(400).json({ data: [] });
      return;
    }

    const session = await redis.exists(`sessions:${cartSessionId}`);
    if (!session) {
      console.log("Cart session id not found");
      res.status(400).json({ data: [] });
      return;
    }

    const items = await redis.hgetall(`carts:${cartSessionId}`);

    if (Object.keys(items).length === 0) {
      res.status(404).json({ message: "Cart not found" });
      return;
    }

    const carts = Object.entries(items).map(([productId, value]) => {
      let payload: unknown;
      try {
        payload = JSON.parse(value);
      } catch {
        throw new Error(`Stored cart item for product ${productId} is invalid JSON`);
      }

      const parsedItem = StoredCartItemSchema.safeParse(payload);
      if (!parsedItem.success) {
        throw new Error(`Stored cart item for product ${productId} has an invalid shape`);
      }

      const { inventoryId, quantity } = parsedItem.data;
      return {
        productId,
        inventoryId,
        quantity,
      };
    });

    res.status(200).json({
      data: carts,
    });
  } catch (error) {
    next(error);
  }
};
export default getMyCart;
