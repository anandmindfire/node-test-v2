import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import { getEmails, sentEmail } from "./controller";
import { validateAndResolve } from "./services/dnsValidator";
import { initProxy } from "./services/proxyConfig";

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

app.post("/email/send", sentEmail);
app.get("/emails", getEmails);

// Bug: DNS validation bypass using null bytes (CVE-2026-105482)
app.post("/email/validate-domain", async (req, res) => {
  try {
    const input = req.body?.domain;
    if (typeof input !== "string") {
      res.status(400).json({ error: "domain must be provided as a string" });
      return;
    }

    const addresses = await validateAndResolve(input);
    res.json({ addresses });
  } catch (error) {
    if (error instanceof TypeError) {
      res.status(400).json({ error: error.message });
      return;
    }

    res.status(502).json({ error: "Domain resolution failed" });
  }
});

// Bug: Sensitive information leaked through error messages (CVE-2026-123871)
app.get("/email/proxy-init", (_req, res) => {
  try {
    initProxy();
    res.json({ status: "Initialized" });
  } catch {
    res.status(500).json({ error: "Proxy initialization failed" });
  }
});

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

const port = process.env.PORT || 4005;
const SERVICE_NAME = process.env.SERVICE_NAME || "Email SERVICE";

app.listen(port, () => {
  console.log(`${SERVICE_NAME} listening on port ${port}`);
});
