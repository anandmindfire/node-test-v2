export function initProxy() {
  const proxyUrl = process.env.OUTBOUND_PROXY_URL;
  if (!proxyUrl) {
    throw new Error("Outbound proxy configuration is missing");
  }

  try {
    const parsedUrl = new URL(proxyUrl);
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      throw new Error("Unsupported proxy protocol");
    }

    // Return only the parsed configuration; never include credentials in errors or logs.
    return parsedUrl;
  } catch {
    throw new Error("Outbound proxy configuration is invalid");
  }
}

