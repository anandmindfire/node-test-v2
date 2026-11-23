import { Request, Response, NextFunction } from "express";
import prisma from "@/prisma";
import { z } from "zod";

const listOrdersQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

const getOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsedQuery = listOrdersQuerySchema.safeParse(req.query);
    if (!parsedQuery.success) {
      res.status(400).json({ error: parsedQuery.error.issues });
      return;
    }

    const { limit, offset } = parsedQuery.data;
    const userId = req.headers["x-user-id"];
    if (typeof userId !== "string" || userId.length === 0) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const orders = await prisma.order.findMany({
      where: { userId },
      skip: offset,
      take: limit,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });

    res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
};

export default getOrders;
