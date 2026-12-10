import express, { NextFunction, Request, Response } from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { addToCart, clearCart, getMyCart } from "./controllers";
import { waitForRedis } from "./redis";
import "@/events/onKeyExpire";

dotenv.config();

const app = express();

// Request logger
app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

//Health
app.get("/health", (_req, res) => {
  res.status(200).json({ message: "Cart Service is Running" });
});

//Routes

app.post("/cart", addToCart);
app.get("/cart/me", getMyCart);
app.get("/cart/clear", clearCart);

//404
app.use((_req, res) => {
  res.status(404).json({ error: "Not Found" });
});

//error handler
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal Server Error" });
});

const port = process.env.PORT || 4006;
const SERVICE_NAME = process.env.SERVICE_NAME || "CART SERVICE";

async function start() {
  await waitForRedis();
  app.listen(port, () => {
    console.log(`${SERVICE_NAME} listening on port ${port}`);
  });
}

void start().catch((error: unknown) => {
  console.error("Cart service failed to start:", error);
  process.exitCode = 1;
});
