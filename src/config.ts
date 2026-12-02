export interface AppConfig {
  readonly proxyUrls: readonly URL[];
  readonly scraperApiKey?: string;
  readonly outboundTimeoutMs: number;
  readonly politeDelayMs: number;
  readonly ipEchoUrl: string;
}

type ConfigEnvironment = Readonly<Record<string, string | undefined>>;

const DEFAULT_IP_ECHO_URL = "https://httpbin.org/ip";

function integerSetting(
  env: ConfigEnvironment,
  name: string,
  fallback: number,
  minimum: number,
): number {
  const raw = env[name];
  if (raw === undefined || raw.trim() === "") return fallback;

  const value = Number(raw);
  if (!Number.isInteger(value) || value < minimum) {
    const qualifier = minimum === 0 ? "a non-negative" : "a positive";
    throw new Error(`${name} must be ${qualifier} integer`);
  }
  return value;
}

function httpUrl(raw: string, errorMessage: string): URL {
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error();
    return url;
  } catch {
    throw new Error(errorMessage);
  }
}

export function loadConfig(env: ConfigEnvironment = process.env): AppConfig {
  const scraperApiKey = env.SCRAPER_API_KEY?.trim() || undefined;
  const entries = (env.PROXY_URLS ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

  if (!scraperApiKey && entries.length === 0) {
    throw new Error("SCRAPER_API_KEY or PROXY_URLS must be configured");
  }

  const proxyUrls = scraperApiKey
    ? []
    : entries.map((entry) =>
        httpUrl(entry, "PROXY_URLS contains an invalid proxy URL"),
      );
  const ipEchoUrl = httpUrl(
    env.IP_ECHO_URL?.trim() || DEFAULT_IP_ECHO_URL,
    "IP_ECHO_URL must be a valid HTTP(S) URL",
  ).toString();

  return Object.freeze({
    proxyUrls: Object.freeze(proxyUrls),
    scraperApiKey,
    outboundTimeoutMs: integerSetting(env, "OUTBOUND_TIMEOUT_MS", 12_000, 1),
    politeDelayMs: integerSetting(env, "POLITE_DELAY_MS", 250, 0),
    ipEchoUrl,
  });
}
