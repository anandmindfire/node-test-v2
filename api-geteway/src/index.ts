import express, { NextFunction, Request, Response } from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import swaggerUi from "swagger-ui-express";
import openApiSpec from "./openapi";
import { configureRoutes } from "./utils";

dotenv.config();

const app = express();

const apiRateLimit = Number(process.env.API_RATE_LIMIT || 5000);
const apiRateLimitWindowMs = Number(
  process.env.API_RATE_LIMIT_WINDOW_MS || 60_000
);

const rateLimiter = rateLimit({
  windowMs: apiRateLimitWindowMs,
  max: apiRateLimit,
  handler: (_req, res) => {
    res.status(429).json({ error: "Too many requests" });
  },
});

app.use(helmet());
app.use(cors());
app.use("/api", rateLimiter);
app.use(morgan(process.env.NODE_ENV === "production" ? "tiny" : "dev", {
  skip: (_req, res) => process.env.NODE_ENV === "production" && res.statusCode < 400,
}));
app.use(express.json());

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));
app.get("/api-docs.json", (_req, res) => {
  res.json(openApiSpec);
});

app.get("/health", (_req, res) => {
  res.status(200).json({ message: "API Gateway is Running" });
});

configureRoutes(app);

app.use((_req, res) => {
  res.status(404).json({ error: "Not Found" });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal Server Error" });
});

app.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);

});
