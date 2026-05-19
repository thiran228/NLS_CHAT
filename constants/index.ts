export const ROUTES = {
  HOME: "/",
  LOGIN: "/auth/login",
  DASHBOARD: "/dashboard",
  ADMIN_DASHBOARD: "/admin/dashboard",
  FIRM_DASHBOARD: "/firm/dashboard",
  PROVIDER_DASHBOARD: "/provider/dashboard",
} as const;

export const COOKIE_NAMES = {
  ACCESS_TOKEN: "nls-access-token",
  USER_ROLE: "nls-user-role",
} as const;

export const LOCAL_STORAGE_KEYS = {
  AUTH: "nls-auth",
} as const;

export const TOKEN_TTL_SECONDS = 900; // 15 minutes

export const ROLE = {
  USER: "user",
  PROVIDER: "provider",
  ADMIN: "admin",
  FIRM_ADMIN: "firm_admin",
} as const;

export type Role = (typeof ROLE)[keyof typeof ROLE];
