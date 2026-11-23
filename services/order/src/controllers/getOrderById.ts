import { Request, Response, NextFunction } from "express";
import prisma from "@/prisma";

const getOrderById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.headers["x-user-id"];
    if (typeof userId !== "string" || userId.length === 0) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const order = await prisma.order.findFirst({
      where: {
        id: req.params.id,
        userId,
      },
      include: {
        orderItems: true,
      },
    });
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }
    res.status(200).json(order);
  } catch (error) {
    next(error);
  }
};

export default getOrderById;
