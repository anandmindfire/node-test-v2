import http from "k6/http";
import { check } from "k6";

const baseUrl = __ENV.BASE_URL || "http://localhost:8081";
const targetRps = Number(__ENV.TARGET_RPS || 3000);
const duration = __ENV.DURATION || "5m";
const endpoint = __ENV.ENDPOINT || "/health";

export const options = {
  scenarios: {
    api_load: {
      executor: "constant-arrival-rate",
      rate: targetRps,
      timeUnit: "1s",
      duration,
      preAllocatedVUs: Number(__ENV.PREALLOCATED_VUS || 4000),
      maxVUs: Number(__ENV.MAX_VUS || 10000),
    },
  },
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<500", "p(99)<1000"],
    checks: ["rate>0.99"],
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
