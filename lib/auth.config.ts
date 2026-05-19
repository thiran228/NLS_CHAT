// Clerk auth configuration — populated once Clerk keys are added to .env.local
export const authConfig = {
  publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  secretKey:      process.env.CLERK_SECRET_KEY,
} as const;
