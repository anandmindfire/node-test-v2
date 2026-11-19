import http from "k6/http";
import { check } from "k6";

const baseUrl = __ENV.BASE_URL || "http://localhost:8081";
const targetRps = Number(__ENV.TARGET_RPS || 3000);
const duration = __ENV.DURATION || "5m";
const endpoint = __ENV.ENDPOINT || "/health";
const preAllocatedVUs = Number(__ENV.PREALLOCATED_VUS || 4000);
const maxVUs = Number(__ENV.MAX_VUS || 10000);
const failureRate = __ENV.FAILURE_RATE || "0.01";
const p95Latency = __ENV.P95_LATENCY || "500";
const p99Latency = __ENV.P99_LATENCY || "1000";
const successRate = __ENV.SUCCESS_RATE || "0.99";

export const options = {
  scenarios: {
    api_load: {
      executor: "constant-arrival-rate",
      rate: targetRps,
      timeUnit: "1s",
      duration,
      preAllocatedVUs,
      maxVUs,
    },
  },
  thresholds: {
    http_req_failed: [`rate<${failureRate}`],
    http_req_duration: [`p(95)<${p95Latency}`, `p(99)<${p99Latency}`],
    checks: [`rate>${successRate}`],
    dropped_iterations: ["count==0"],
  },
};

export default function () {
  const response = http.get(`${baseUrl}${endpoint}`, {
    tags: { endpoint },
  });
  check(response, {
    "response is successful": (res) => res.status >= 200 && res.status < 300,
  });
}
