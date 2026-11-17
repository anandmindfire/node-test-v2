
import { INVENTORY_SERVICE_URL } from "@/config";
import prisma from "@/prisma";
import axios from "axios";
import { Request, Response, NextFunction } from "express";

export const getProductDetails = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: {
        id,
      },
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    let inventoryId = product.inventoryId;
    let inventory;

    // Create inventory if it does not exist
    if (!inventoryId) {
      const response = await axios.post(
        `${INVENTORY_SERVICE_URL}/inventorys`,
        {
          productId: product.id,
          sku: product.sku,
        }
      );

      inventory = response.data;
      inventoryId = inventory.id;

      // Update product with the newly created inventory ID
      await prisma.product.update({
        where: {
          id: product.id,
        },
        data: {
          inventoryId,
        },
      });
    } else {
      // Fetch existing inventory
      const response = await axios.get(
        `${INVENTORY_SERVICE_URL}/inventorys/${inventoryId}`
      );

      inventory = response.data;
    }

    const stock = inventory.quantity ?? 0;

    return res.status(200).json({
      data: {
        ...product,
        inventoryId,
        stock,
        stockStatus: stock > 0 ? "In Stock" : "Out of Stock",
      },
    });
  } catch (error) {
    next(error);
  }
};

export default getProductDetails;
