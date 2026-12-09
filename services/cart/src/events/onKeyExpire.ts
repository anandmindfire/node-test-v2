import { REDIS_HOST, REDIS_PORT } from "@/config";
import { releaseCartInventory } from "@/services";
import { Redis } from "ioredis";

const redis = new Redis({
  host: REDIS_HOST,
  port: REDIS_PORT,
});

const CHANNEL_KEY = "__keyevent@0__:expired";

redis.on("error", (error) => {
  console.error("Redis expiry listener error:", error.message);
});

void redis
  .config("SET", "notify-keyspace-events", "Ex")
  .catch((error: unknown) => {
    console.error("Failed to configure Redis key expiry events:", error);
  });
void redis.subscribe(CHANNEL_KEY).catch((error: unknown) => {
  console.error("Failed to subscribe to Redis key expiry events:", error);
});

redis.on("message", async (channel, message) => {
  if (channel === CHANNEL_KEY) {
    if (!message.startsWith("sessions:")) return;

    const sessionId = message.slice("sessions:".length);
    if (!sessionId) return;
    const released = await releaseCartInventory(sessionId);
    if (released) await redis.del(`carts:${sessionId}`);

    console.log("Key expired", message);
  }
});
