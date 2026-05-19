export const ROUTES = {
  HOME: "/",
  // Auth
  LOGIN: "/auth/login",
  EMAIL_VERIFY: "/auth/email-verify",
  PARTNER: "/auth/partner",
  USER_LOGIN: "/user/login",
  ADMIN_LOGIN: "/admin/login",
  FIRM_LOGIN: "/firm/login",
  FIRM_SIGNUP: "/firm/signup",
  PROVIDER_LOGIN: "/provider/login",
  PROVIDER_SIGNUP: "/provider/signup",
  // User portal
  DASHBOARD: "/dashboard",
  CASES: "/cases",
  CHAT: "/chat",
  WORKSPACE: "/workspace",
  ACCOUNT: "/account",
  INTAKE: "/intake",
  AI_SETTINGS: "/ai-settings",
  // Admin portal
  ADMIN_DASHBOARD: "/admin/dashboard",
  ADMIN_USERS: "/admin/users",
  ADMIN_CASES: "/admin/cases",
  ADMIN_PROVIDERS: "/admin/providers",
  ADMIN_BILLING: "/admin/billing",
  ADMIN_SETTINGS: "/admin/settings",
  ADMIN_ACCOUNT: "/admin/account",
  // Firm portal
  FIRM_DASHBOARD: "/firm/dashboard",
  FIRM_CASES: "/firm/cases",
  FIRM_MEMBERS: "/firm/members",
  FIRM_PROVIDERS: "/firm/providers",
  FIRM_BILLING: "/firm/billing",
  FIRM_SETTINGS: "/firm/settings",
  FIRM_ACCOUNT: "/firm/account",
  // Provider portal
  PROVIDER_DASHBOARD: "/provider/dashboard",
  PROVIDER_CASES: "/provider/cases",
  PROVIDER_AGENT: "/provider/agent",
  PROVIDER_CALENDAR: "/provider/calendar",
  PROVIDER_EARNINGS: "/provider/earnings",
  PROVIDER_ACCOUNT: "/provider/account",
} as const;

export type Route = (typeof ROUTES)[keyof typeof ROUTES];
