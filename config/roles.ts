export const ROLE = {
  USER:       "user",
  PROVIDER:   "provider",
  ADMIN:      "admin",
  FIRM_ADMIN: "firm_admin",
} as const;

export type Role = (typeof ROLE)[keyof typeof ROLE];

export const ROLE_HOME: Record<Role, string> = {
  user:       "/dashboard",
  provider:   "/provider/dashboard",
  admin:      "/admin/dashboard",
  firm_admin: "/firm/dashboard",
};

export const ROLE_PREFIX: Record<Role, string> = {
  user:       "/",
  provider:   "/provider",
  admin:      "/admin",
  firm_admin: "/firm",
};
