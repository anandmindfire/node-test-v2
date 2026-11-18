import prisma from "@/prisma";
import { User } from "../generated/prisma";
import { Request, Response, NextFunction } from "express";
import { parseAndFormatExternalUser } from "../services/externalUser";

const getUserById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const field = req.query.field as string;

    if (req.query.externalData) {
      const externalData = req.query.externalData;
      if (typeof externalData !== "string") {
        res.status(400).json({ error: "externalData must be a single JSON string" });
        return;
      }

      try {
        parseAndFormatExternalUser(externalData);
      } catch (error) {
        res.status(400).json({
          error: error instanceof Error ? error.message : "Invalid external user payload",
        });
        return;
      }
    }

    let user: User | null;

    if (field === "authUserId") {
      user = await prisma.user.findUnique({
        where: {
          authUserId: id,
        },
      });
    } else {
      user = await prisma.user.findUnique({
        where: {
          id: id,
        },
      });
    }

    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
};

export default getUserById;
