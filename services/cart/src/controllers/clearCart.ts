import { Request, Response, NextFunction } from "express";
import redis from "@/redis";
import { releaseCartInventory } from "@/services";

const clearCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const cartSessionId = (req.headers["x-cart-session-id"] as string) || null;

    if (!cartSessionId) {
      console.log("No cart session id found");
      res.status(400).json({ data: [] });
      return;
    }

    const sessionKey = `sessions:${cartSessionId}`;
    const cartKey = `carts:${cartSessionId}`;
    const sessionExists = await redis.exists(sessionKey);
    if (!sessionExists) {
      console.log("Cart session id not found");
      res.status(400).json({ data: [] });
      return;
    }

    const released = await releaseCartInventory(cartSessionId);
    if (!released) {
      res.status(503).json({ error: "Unable to release cart inventory; cart was preserved" });
      return;
    }

    await redis.del(sessionKey, cartKey);
    console.log("Cart cleared successfully");

    res.status(200).json({
      message: "Cart cleared successfully",
    });
  } catch (error) {
    next(error);
  }
};

export default clearCart;
