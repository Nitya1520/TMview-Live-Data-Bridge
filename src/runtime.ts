import { isIP } from "node:net";

import { loadConfig, type AppConfig } from "@/src/config";
import {
  createProxyPool,
  createScraperApiPool,
  proxiedJson,
  type ProxyPool,
  type ProxySource,
} from "@/src/proxy-client";

export interface Runtime {
  readonly config: AppConfig;
  readonly proxyPool: ProxyPool;
}

let runtime: Runtime | undefined;

export function getRuntime(): Runtime {
  if (runtime) return runtime;

  const config = loadConfig();
  runtime = {
    config,
    proxyPool: config.scraperApiKey
      ? createScraperApiPool(config.scraperApiKey)
      : createProxyPool(config.proxyUrls),
  };
  return runtime;
}

export function requireIp(value: unknown): string {
  if (typeof value !== "string") {
    throw new Error("IP echo returned an invalid response");
  }
  const ip = value.trim();
  if (isIP(ip) === 0) throw new Error("IP echo returned an invalid response");
  return ip;
}

export function requireEgressIp(response: unknown): string {
  if (!response || typeof response !== "object") {
    throw new Error("IP echo returned an invalid response");
  }
  const evidence = response as Record<string, unknown>;
  return requireIp(evidence.ip ?? evidence.origin);
}

export async function getEgressIp(
  current: Runtime,
  proxy: ProxySource = current.proxyPool,
): Promise<string> {
  const response = await proxiedJson<unknown>(
    current.config.ipEchoUrl,
    { method: "GET" },
    proxy,
    current.config.outboundTimeoutMs,
  );
  return requireEgressIp(response);
}
