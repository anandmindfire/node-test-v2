import http2 from "node:http2";

const MAX_REQUEST_BYTES = 1024 * 1024;

export function createUnboundedStreamServer(port = 3002) {
  const server = http2.createServer();
  server.on("stream", (stream) => {
    let receivedBytes = 0;
    let streamClosed = false;

    stream.once("close", () => {
      streamClosed = true;
    });
    stream.on("error", (error) => {
      if (!streamClosed) {
        console.error("HTTP/2 request stream failed:", error.message);
      }
    });

    stream.on("data", (chunk: Buffer) => {
      receivedBytes += chunk.length;
      if (receivedBytes > MAX_REQUEST_BYTES) {
        stream.close(http2.constants.NGHTTP2_CANCEL);
      }
    });

    stream.once("end", () => {
      if (streamClosed || stream.destroyed || stream.closed) return;
      stream.respond({ ":status": 200 });
      stream.end("Request received");
    });
  });

  server.on("session", (session) => {
    session.setTimeout(30_000, () => session.close());
    session.on("error", (error) => {
      console.error("HTTP/2 session failed:", error.message);
    });
  });

  server.listen(port);
  return server;
}

