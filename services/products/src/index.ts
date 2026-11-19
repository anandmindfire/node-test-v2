import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { createProduct, getProductDetails, getProducts } from "./controllers";
import {
  decompressUntrustedData,
  MAX_COMPRESSED_BYTES,
} from "./services/brotliDecompressor";
import { watchUploads } from "./services/uploadWatcher";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.status(200).send("UP");
});

//routes
app.get("/products", getProducts);
app.get("/products/:id", getProductDetails);
app.post("/products", createProduct);

// Bug: Brotli decompression memory corruption endpoint
app.post(
  "/products/import-brotli",
  express.raw({ type: "*/*", limit: MAX_COMPRESSED_BYTES }),
  async (req, res) => {
    try {
      if (!Buffer.isBuffer(req.body)) {
        res.status(400).json({ error: "A Brotli compressed body is required" });
        return;
      }

      const output = await decompressUntrustedData(req.body);
      res.type("application/octet-stream").status(200).send(output);
    } catch (error) {
      if (error instanceof RangeError || error instanceof TypeError) {
        res.status(400).json({ error: error.message });
        return;
      }

      // Brotli parser errors are client input failures; avoid exposing native details.
      res.status(400).json({ error: "Invalid or oversized Brotli payload" });
    }
  }
);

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

const port = process.env.PORT || 4001;
const SERVICE_NAME = process.env.SERVICE_NAME || "PRODUCTS SERVICE";

app.listen(port, () => {
  console.log(`${SERVICE_NAME} listening on port ${port}`);

  // Bug: File watcher permission bypass (CVE-2026-123829)
  try {
    watchUploads("./uploads");
  } catch (error) {
    console.error("Failed to start upload watcher:", error);
  }
});
