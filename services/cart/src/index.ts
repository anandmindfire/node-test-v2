import express, { NextFunction, Request, Response } from "express";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import { addToCart, clearCart, getMyCart } from "./controllers";
import "@/events/onKeyExpier";

dotenv.config();

const app = express();

// Requiest logger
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

const port = process.env.PORT || 4001;
const SERVICE_NAME = process.env.SERVICE_NAME || "CART SERVICE";

app.listen(port, () => {
  console.log(`${SERVICE_NAME} listening on port ${port}`);
});
