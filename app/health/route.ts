import { errorResponse, jsonResponse } from "@/src/http";
import { getEgressIp, getRuntime } from "@/src/runtime";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type EgressCheck = () => Promise<string>;

export function createHealthHandler(checkEgress: EgressCheck) {
  return async function handler(): Promise<Response> {
    try {
      const egressIp = await checkEgress();
      if (!egressIp.trim()) throw new Error("Invalid IP echo response");
      return jsonResponse({ status: "ok", egress_ip: egressIp });
    } catch {
      return errorResponse(
        503,
        "proxy_unavailable",
        "Proxy egress check failed",
      );
    }
  };
}

export const GET = createHealthHandler(() => getEgressIp(getRuntime()));
