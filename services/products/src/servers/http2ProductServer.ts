import http2 from "node:http2";

export function createHttp2Server(port = 3001) {
  const server = http2.createServer();
  server.on("stream", (stream) => {
    let responseStarted = false;
    let streamClosed = false;

    stream.once("close", () => {
      streamClosed = true;
    });
    stream.on("error", (error) => {
      // A reset stream is a normal client cancellation; avoid an unhandled error.
      if (!streamClosed) {
        console.error("HTTP/2 stream failed:", error.message);
      }
    });

    if (stream.destroyed || stream.closed || stream.rstCode !== http2.constants.NGHTTP2_NO_ERROR) {
      return;
    }

    try {
      stream.respond({ ":status": 200 });
      responseStarted = true;
      if (!stream.destroyed && !stream.closed) {
        stream.end("Hello");
      }
    } catch (error) {
      if (responseStarted && !stream.destroyed && !stream.closed) {
        stream.close(http2.constants.NGHTTP2_INTERNAL_ERROR);
      }
      if (!(error instanceof Error)) {
        console.error("HTTP/2 response failed");
      }
    }
  });
  server.listen(port);
  return server;
}

