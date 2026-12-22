export type DeviceType = "mobile" | "desktop" | "tablet" | "unknown";

export function detectDevice(userAgent: string | null | undefined): DeviceType {
  const s = (userAgent || "").toLowerCase();
  if (!s) return "unknown";
  if (/tablet|ipad/.test(s)) return "tablet";
  if (/mobile|android|iphone|ipod/.test(s)) return "mobile";
  return "desktop";
}
