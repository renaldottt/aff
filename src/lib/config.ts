export function getAuthSecret(): string {
  return process.env.AUTH_SECRET || "dev-secret-change-me";
}

export function getAdminCredentials() {
  return {
    username: process.env.ADMIN_USERNAME || "admin",
    password: process.env.ADMIN_PASSWORD || "admin123",
  };
}

export function isCookieSecure(): boolean {
  return process.env.AUTH_COOKIE_SECURE === "true";
}
