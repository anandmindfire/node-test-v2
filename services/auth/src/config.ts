import "dotenv/config";

export const USER_SERVICE_URL =
  process.env.USER_SERVICE_URL || "http://localhost:4004";
export const EMAIL_SERVICE_URL =
  process.env.EMAIL_SERVICE_URL || "http://localhost:4005";

const DEFAULT_VERIFICATION_CODE_TTL_MS = 24 * 60 * 60 * 1000;
const configuredVerificationCodeTtl = process.env.VERIFICATION_CODE_TTL_MS;

export const VERIFICATION_CODE_TTL_MS =
  configuredVerificationCodeTtl === undefined
    ? DEFAULT_VERIFICATION_CODE_TTL_MS
    : Number(configuredVerificationCodeTtl);

if (
  !Number.isSafeInteger(VERIFICATION_CODE_TTL_MS) ||
  VERIFICATION_CODE_TTL_MS <= 0
) {
  throw new Error("VERIFICATION_CODE_TTL_MS must be a positive integer");
}
