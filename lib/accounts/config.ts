import "server-only";
import { z } from "zod";

const publicEnvironmentSchema = z.object({
  url: z.url(),
  key: z.string().min(1),
});
export function getAccountPublicEnvironment() {
  const parsed = publicEnvironmentSchema.safeParse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
  return parsed.success ? parsed.data : null;
}
export function accountsConfigured() {
  const origin = process.env.ACCOUNT_APP_ORIGIN;
  const parsed = z.url().safeParse(origin);
  return Boolean(getAccountPublicEnvironment() && parsed.success && new URL(parsed.data).origin === origin);
}
export function signupEnabled() {
  return accountsConfigured() && process.env.ACCOUNT_SIGNUP_ENABLED === "true";
}
