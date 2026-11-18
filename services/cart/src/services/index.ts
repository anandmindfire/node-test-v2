import { INVENTORY_SERVICE_URL } from "@/config";
import redis from "@/redis";
import axios from "axios";

const ClearCart = async (sessionId: string) => {
  try {
    const data = await redis.hgetall(`carts:${sessionId}`);
    if (Object.keys(data).length === 0) {
      console.log("Cart is empty");
      return;
    }

    const items = Object.keys(data).map((key) => {
      const { inventoryId, quantity } = JSON.parse(data[key]) as {
        inventoryId: string;
        quantity: number;
      };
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
          actionType: "OUT",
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
      return;
    }

    console.log("Inventory updated successfully");

    console.log("Cart cleared successfully");
  } catch (error) {
    console.error("Error clearing cart:", error);
  }
};

export default ClearCart;
