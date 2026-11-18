import prisma from "@/prisma";
import { Request, Response, NextFunction } from "express";
import { z } from "zod";

const listEmailsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

const getEmails = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsedQuery = listEmailsQuerySchema.safeParse(req.query);
    if (!parsedQuery.success) {
      res.status(400).json({ error: parsedQuery.error.issues });
      return;
    }

    const { limit, offset } = parsedQuery.data;
    const emails = await prisma.email.findMany({
      skip: offset,
      take: limit,
      orderBy: [{ sentAt: "desc" }, { id: "desc" }],
    });

    res.status(200).json(emails);
  } catch (error) {
    next(error);
  }
};

export default getEmails;
