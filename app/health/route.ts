import { errorResponse, jsonResponse } from "@/src/http";
import {
  liveRequestGate,
  RequestLimitError,
  type RequestGate,
} from "@/src/request-gate";
import { getEgressIp, getRuntime, requireIp } from "@/src/runtime";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type EgressCheck = () => Promise<string>;

export function createHealthHandler(checkEgress: EgressCheck, gate: RequestGate) {
  return async function handler(): Promise<Response> {
    try {
      const egressIp = requireIp(await gate.run(checkEgress));
      return jsonResponse({ status: "ok", egress_ip: egressIp });
    } catch (error) {
      if (error instanceof RequestLimitError) {
        return errorResponse(429, "rate_limited", "Too many live requests", {
          "Retry-After": String(error.retryAfterSeconds),
        });
      }
      return errorResponse(
        503,
        "proxy_unavailable",
        "Proxy egress check failed",
      );
    }
  };
}

export const GET = createHealthHandler(
  () => getEgressIp(getRuntime()),
  liveRequestGate,
);
