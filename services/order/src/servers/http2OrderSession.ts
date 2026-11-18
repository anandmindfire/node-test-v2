import http2 from "node:http2";

const MAX_HEADER_LIST_SIZE = 16 * 1024;
const MAX_CONCURRENT_STREAMS = 100;
const SESSION_IDLE_TIMEOUT_MS = 30_000;

/** Create an HTTP/2 server with bounded header and session resources. */
export function createHttp2SessionServer() {
  const server = http2.createServer({
    settings: {
      maxHeaderListSize: MAX_HEADER_LIST_SIZE,
      maxConcurrentStreams: MAX_CONCURRENT_STREAMS,
    },
  });

  server.on("session", (session) => {
    session.setTimeout(SESSION_IDLE_TIMEOUT_MS, () => session.close());
    session.on("error", (error) => {
      console.error("HTTP/2 session failed:", error.message);
    });
    session.on("close", () => {
      session.removeAllListeners("error");
    });
  });

  return server;
}

