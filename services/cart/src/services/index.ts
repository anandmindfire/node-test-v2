import { INVENTORY_SERVICE_URL } from "@/config";
import redis from "@/redis";
import axios from "axios";
import { StoredCartItemSchema } from "@/schemas";

export const releaseCartInventory = async (sessionId: string): Promise<boolean> => {
  try {
    const data = await redis.hgetall(`carts:${sessionId}`);
    if (Object.keys(data).length === 0) {
      console.log("Cart is empty");
      return true;
    }

    const items = Object.keys(data).map((key) => {
      let payload: unknown;
      try {
        payload = JSON.parse(data[key]);
      } catch {
        throw new Error(`Stored cart item for product ${key} is invalid JSON`);
      }

      const parsedItem = StoredCartItemSchema.safeParse(payload);
      if (!parsedItem.success) {
        throw new Error(`Stored cart item for product ${key} has an invalid shape`);
      }

      const { inventoryId, quantity } = parsedItem.data;
      return {
        inventoryId,
        quantity,
        productId: key,
      };
    });

    const results = await Promise.allSettled(items.map(async (item) => {
      return axios.put(
        `${INVENTORY_SERVICE_URL}/inventorys/${item.inventoryId}`,
        {
          quantity: item.quantity,
          actionType: "IN",
        }
      );
    }));
    const failedUpdates = results.flatMap((result, index) =>
      result.status === "rejected"
        ? [{ inventoryId: items[index].inventoryId, reason: result.reason }]
        : []
    );

    if (failedUpdates.length > 0) {
      console.error("Some inventory updates failed; cart data was preserved", {
        sessionId,
        failedInventoryIds: failedUpdates.map(({ inventoryId }) => inventoryId),
      });
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error clearing cart:", error);
    return false;
  }
};
