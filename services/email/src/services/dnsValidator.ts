import dns from "node:dns/promises";

export const hostname = "trusted.example";

const DOMAIN_LABEL = /^(?!-)[a-z0-9-]{1,63}(?<!-)$/i;

export async function validateAndResolve(input: string): Promise<string[]> {
  if (typeof input !== "string" || input.length === 0 || input.includes("\0")) {
    throw new TypeError("Domain must be a non-empty hostname without null bytes");
  }

  const normalized = input.toLowerCase().replace(/\.$/, "");
  if (normalized.length > 253) {
    throw new TypeError("Domain name is too long");
  }

  const labels = normalized.split(".");
  if (labels.some((label) => !DOMAIN_LABEL.test(label))) {
    throw new TypeError("Domain contains an invalid hostname label");
  }

  if (normalized !== hostname && !normalized.endsWith(`.${hostname}`)) {
    throw new TypeError(`Domain must be ${hostname} or a subdomain of it`);
  }

  return dns.resolve4(normalized);
}
