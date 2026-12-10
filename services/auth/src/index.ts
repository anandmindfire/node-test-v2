import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import {
  userLogin,
  userRegistration,
  userVerify,
  verifyEmail,
} from "./controller";

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.status(200).send("UP");
});

//routes
app.post("/auth/register", userRegistration);
app.post("/auth/login", userLogin);
app.post("/auth/verify-token", userVerify);
app.post("/auth/verify-email", verifyEmail);

//404
app.use((_req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

//error handler
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const status =
    typeof err === "object" && err !== null && "status" in err &&
    typeof err.status === "number"
      ? err.status
      : 500;
  const message = err instanceof Error ? err.message : "Internal Server Error";
  res.status(status).json({ error: message });
});

const port = process.env.PORT || 4003;
const SERVICE_NAME = process.env.SERVICE_NAME || "AUTH SERVICE";

app.listen(port, () => {
  console.log(`${SERVICE_NAME} listening on port ${port}`);
});
