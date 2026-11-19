import { CART_TTL, INVENTORY_SERVICE_URL } from "@/config";
import redis from "@/redis";
import { CartItemSchema } from "@/schemas";
import axios from "axios";
import { Request, Response, NextFunction } from "express";
import { v4 as uuid } from "uuid";
import { StoredCartItemSchema } from "@/schemas";
const addToCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parseBody = CartItemSchema.safeParse(req.body);
    if (!parseBody.success) {
      res.status(400).json({ errors: parseBody.error.issues });
      return;
    }

    let cartSesstionId = (req.headers["x-cart-session-id"] as string) || null;

    if (!cartSesstionId) {
      cartSesstionId = req.cookies?.["x-cart-session-id"] || null;
    }

    if (cartSesstionId) {
      const exist = await redis.exists(`sessions:${cartSesstionId}`);
      console.log("session exist", exist);
      if (!exist) {
        cartSesstionId = null;
      }
    }

    if (!cartSesstionId) {
      cartSesstionId = uuid();

      console.log("Creating new cart session id", cartSesstionId);

      await redis.setex(`sessions:${cartSesstionId}`, CART_TTL, cartSesstionId);
      res.setHeader("x-cart-session-id", cartSesstionId);

      console.log("Setting cart session id in cookie", cartSesstionId);
    }

    //Check the Inventory is available

    const { data } = await axios.get(
      `${INVENTORY_SERVICE_URL}/inventorys/${parseBody.data?.inventoryId}`
    );

    const existingValue = await redis.hget(
      `carts:${cartSesstionId}`,
      parseBody.data.productId
    );
    let existingItem: { quantity: number; inventoryId: string } | undefined;
    if (existingValue) {
      let storedValue: unknown;
      try {
        storedValue = JSON.parse(existingValue);
      } catch {
        res.status(409).json({ message: "Stored cart item is invalid" });
        return;
      }
      const parsedStoredValue = StoredCartItemSchema.safeParse(storedValue);
      if (!parsedStoredValue.success) {
        res.status(409).json({ message: "Stored cart item is invalid" });
        return;
      }
      existingItem = parsedStoredValue.data;
    }
    const requestedTotal = (existingItem?.quantity ?? 0) + parseBody.data.quantity;

    if (existingItem && existingItem.inventoryId !== parseBody.data.inventoryId) {
      res.status(400).json({ message: "Product inventory cannot be changed in an existing cart" });
      return;
    }

    if (Number(data.quantity) < requestedTotal) {
      res.status(400).json({
        message: "Inventory is not available",
      });
      return;
    }

    await redis.hset(
      `carts:${cartSesstionId}`,
      parseBody.data?.productId,
      JSON.stringify({
        quantity: requestedTotal,
        inventoryId: parseBody.data?.inventoryId,
      })
    );

    res.status(200).json({
      message: "Item added to cart",
      cartSesstionId,
    });
  } catch (error) {
    next(error);
  }
};

export default addToCart;
