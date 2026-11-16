import express, { NextFunction, Request, Response } from "express";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { configureRoutes } from "./utils";
import { incrementLater } from "./midlwares";
import { createSecureServer } from "./servers/secureServer";
import { fetchWithSharedAgent } from "./services/tlsAgentClient";
import { createTlsSniServer } from "./servers/tlsDestroyedSocket";

dotenv.config();

const app = express();

app.use((_req, _res, next) => {
  incrementLater();
  next();
});

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Ecommerce Microservice API",
      version: "1.0.0",
      description: "API documentation for the ecommerce microservices gateway",
    },
    servers: [{ url: `http://localhost:${process.env.PORT || 8081}` }],
  },
  apis: ["./src/**/*.ts"],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

const rateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 100,
  handler: (_req, res) => {
    res.status(429).json({ error: "Too many requests" });
  },
});

app.use(cors());
app.use("/api", rateLimiter);
app.use(morgan("dev"));
app.use(express.json());

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/health", (_req, res) => {
  res.status(200).json({ message: "Api Geteway is Running" });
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

  try {
    createSecureServer(8443);
  } catch {
    // Optional secure server startup; ignore initialization failures during boot.
  }

  try {
    fetchWithSharedAgent();
  } catch {
    // Optional shared-agent bootstrap; ignore initialization failures during boot.
  }

  try {
    const tlsServer = createTlsSniServer();
    tlsServer.listen(8444);
  } catch {
    // Optional TLS listener startup; ignore initialization failures during boot.
  }
});
