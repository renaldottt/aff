export type IdleRedirectConfig = {
  urls: string[];
  rotateMinutes: number;
};

const DEFAULT_ROTATE_MINUTES = 60;

export function parseIdleRedirectConfig(raw: string | null | undefined): IdleRedirectConfig {
  if (!raw) return { urls: [], rotateMinutes: DEFAULT_ROTATE_MINUTES };

  try {
    const parsed = JSON.parse(raw) as { urls?: unknown; rotateMinutes?: unknown };
    if (Array.isArray(parsed?.urls)) {
      const urls = parsed.urls.filter(
        (u): u is string => typeof u === "string" && u.trim().length > 0
      );
      const rotateMinutes = Number(parsed.rotateMinutes);
      return {
        urls,
        rotateMinutes: Number.isFinite(rotateMinutes) && rotateMinutes > 0 ? rotateMinutes : DEFAULT_ROTATE_MINUTES,
      };
    }
  } catch {
    // Format lama: satu URL polos (bukan JSON). Perlakukan sebagai 1 link.
  }

  const trimmed = raw.trim();
  return trimmed ? { urls: [trimmed], rotateMinutes: DEFAULT_ROTATE_MINUTES } : { urls: [], rotateMinutes: DEFAULT_ROTATE_MINUTES };
}

export function stringifyIdleRedirectConfig(config: IdleRedirectConfig): string {
  return JSON.stringify(config);
}

export function parseUrlLines(raw: string): string[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

const SHOPEE_HOSTS = [/^shopee\.co\.id$/i, /\.shopee\.co\.id$/i, /^shp\.ee$/i, /\.shp\.ee$/i];

export function isValidShopeeUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return false;
    return SHOPEE_HOSTS.some((pattern) => pattern.test(url.hostname));
  } catch {
    return false;
  }
}

export function activeIdleUrlIndex(config: IdleRedirectConfig, now: number = Date.now()): number {
  if (config.urls.length === 0) return -1;
  const intervalMs = config.rotateMinutes * 60 * 1000;
  return Math.floor(now / intervalMs) % config.urls.length;
}

export function pickActiveIdleUrl(config: IdleRedirectConfig, now: number = Date.now()): string | null {
  const index = activeIdleUrlIndex(config, now);
  return index >= 0 ? config.urls[index] : null;
}

export function msUntilNextRotation(config: IdleRedirectConfig, now: number = Date.now()): number {
  const intervalMs = config.rotateMinutes * 60 * 1000;
  return intervalMs - (now % intervalMs);
}
