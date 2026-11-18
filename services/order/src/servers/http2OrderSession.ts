// Bug: HTTP/2 header processing buffer overflow (CVE-2026-123828)
import http2 from "node:http2";

/** Create a managed HTTP/2 server; the caller owns listening and shutdown. */
export function createHttp2SessionServer() {
  const server = http2.createServer();
  server.on("session", (session) => {
    session.on("error", (error) => {
      console.error("HTTP/2 session failed:", error.message);
    });
    session.on("close", () => {
      session.removeAllListeners("error");
    });
  });
  return server;
}

