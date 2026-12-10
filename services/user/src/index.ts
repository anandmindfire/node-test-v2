import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import { createUser, getUserById } from "./controller";
import { loadUser } from "./services/userProfile";
import { processUsers } from "./services/batchUsers";
import { parseAndFormatExternalUser } from "./services/externalUser";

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
app.post("/users", createUser);
app.get("/users/sync-external", (_req, res) => {
  try {
    const user = parseAndFormatExternalUser();
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Request failed" });
  }
});
app.get("/users/batch-process", async (_req, res) => {
  try {
    const results = await processUsers();
    res.json({ results });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Request failed" });
  }
});
app.get("/users/profile/:id", async (req, res) => {
  try {
    const loaded = await loadUser(req.params.id);
    res.json({ user: loaded });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : "Request failed" });
  }
});
app.get("/users/:id", getUserById);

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

const port = process.env.PORT || 4004;
const SERVICE_NAME = process.env.SERVICE_NAME || "USER SERVICE";

app.listen(port, () => {
  console.log(`${SERVICE_NAME} listening on port ${port}`);
});
