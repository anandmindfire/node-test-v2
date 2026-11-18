import https from "node:https";
import type { IncomingMessage } from "node:http";

/** Make one HTTPS request with a session cache isolated to this request. */
export function fetchWithSharedAgent(url: string): Promise<IncomingMessage> {
  let target: URL;
  try {
    target = new URL(url);
  } catch {
    return Promise.reject(new TypeError("A valid HTTPS URL is required"));
  }

  if (target.protocol !== "https:") {
    return Promise.reject(new TypeError("Only HTTPS URLs are allowed"));
  }

  const agent = new https.Agent({
    keepAlive: false,
    maxCachedSessions: 0,
    rejectUnauthorized: true,
  });

  return new Promise<IncomingMessage>((resolve, reject) => {
    const request = https.get(target, { agent }, (response) => {
      response.resume();
      response.once("end", () => {
        agent.destroy();
        resolve(response);
      });
      response.once("error", (error) => {
        agent.destroy();
        reject(error);
      });
    });

    request.once("error", (error) => {
      agent.destroy();
      reject(error);
    });
  });
}

