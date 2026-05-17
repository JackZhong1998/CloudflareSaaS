import type { Locale } from "@/i18n/routing";
import { localizedPath } from "@/lib/localized-url";

/** Clerk <SignIn /> / <SignUp /> redirect props for the current locale. */
export function clerkAuthRedirects(locale: Locale | string) {
  return {
    signIn: localizedPath(locale, "/sign-in"),
    signUp: localizedPath(locale, "/sign-up"),
    dashboard: localizedPath(locale, "/dashboard"),
    pricing: localizedPath(locale, "/pricing"),
  };
}
