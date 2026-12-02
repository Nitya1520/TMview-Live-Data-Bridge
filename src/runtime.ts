import { loadConfig, type AppConfig } from "@/src/config";
import {
  createProxyPool,
  proxiedJson,
  type ProxyPool,
} from "@/src/proxy-client";

interface Runtime {
  readonly config: AppConfig;
  readonly proxyPool: ProxyPool;
}

let runtime: Runtime | undefined;

export function getRuntime(): Runtime {
  if (runtime) return runtime;

  const config = loadConfig();
  runtime = { config, proxyPool: createProxyPool(config.proxyUrls) };
  return runtime;
}

export async function getEgressIp(current: Runtime): Promise<string> {
  const response = await proxiedJson<unknown>(
    current.config.ipEchoUrl,
    { method: "GET" },
    current.proxyPool,
    current.config.outboundTimeoutMs,
  );
  if (!response || typeof response !== "object") {
    throw new Error("IP echo returned an invalid response");
  }

  const ip = (response as Record<string, unknown>).ip;
  if (typeof ip !== "string" || ip.trim() === "") {
    throw new Error("IP echo returned an invalid response");
  }
  return ip;
}
