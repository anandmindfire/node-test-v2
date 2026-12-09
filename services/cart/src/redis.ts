import { Redis } from "ioredis";
import { REDIS_HOST, REDIS_PORT } from "./config";

const redis = new Redis({
  host: REDIS_HOST,
  port: REDIS_PORT,
  retryStrategy: (attempt) => Math.min(attempt * 250, 5000),
});

redis.on("error", (error) => {
  console.error("Redis connection error:", error.message);
});

export async function waitForRedis(): Promise<void> {
  while (true) {
    try {
      await redis.ping();
      return;
    } catch {
      console.log(`Waiting for Redis at ${REDIS_HOST}:${REDIS_PORT}...`);
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
}

export default redis;
