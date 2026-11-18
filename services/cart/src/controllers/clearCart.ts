import { Request, Response, NextFunction } from "express";
import redis from "@/redis";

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
    const result = await redis
      .multi()
      .exists(sessionKey)
      .del(sessionKey, cartKey)
      .exec();

    const sessionExists = result?.[0]?.[1] === 1;
    if (!sessionExists) {
      console.log("Cart session id not found");
      res.status(400).json({ data: [] });
      return;
    }

    console.log("Cart cleared successfully");

    res.status(200).json({
      message: "Cart cleared successfully",
    });
  } catch (error) {
    next(error);
  }
};

export default clearCart;
