import https, { type ServerOptions } from "node:https";
import type { Server } from "node:https";

/** Create an HTTPS server using Node's built-in request stream handling. */
export function createSecureServer(
  options: ServerOptions,
  requestListener: Parameters<typeof https.createServer>[1]
): Server {
  if (!options.key || !options.cert) {
    throw new Error("HTTPS server requires TLS key and certificate options");
  }

  const server = https.createServer(options, requestListener);
  return server;
}

