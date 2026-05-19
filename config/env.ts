export const env = {
  BACKEND_URL:      process.env.BACKEND_URL      ?? "http://18.117.109.58:8000",
  NEXT_PUBLIC_API:  process.env.NEXT_PUBLIC_API_URL ?? "/api",
} as const;
