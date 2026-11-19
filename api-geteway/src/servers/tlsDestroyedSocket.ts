import tls from "node:tls";

export function createTlsSniServer(secureContext: tls.SecureContext) {
  const server = tls.createServer({
    SNICallback(_servername, callback) {
      // Resolve synchronously so there is no deferred callback after handshake teardown.
      callback(null, secureContext);
    },
  });
  return server;
}

