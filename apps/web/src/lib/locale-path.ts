import type { Locale } from "@/i18n/routing";

/** Strip locale prefix from pathname for route matching */
export function stripLocalePrefix(pathname: string): string {
  if (pathname.startsWith("/zh/")) return pathname.slice(3) || "/";
  if (pathname === "/zh") return "/";
  return pathname;
}

export function localeFromPathname(pathname: string): Locale {
  return pathname === "/zh" || pathname.startsWith("/zh/") ? "zh" : "en";
}

export function isProtectedPath(pathname: string): boolean {
  const path = stripLocalePrefix(pathname);
  return path.startsWith("/dashboard") || path.startsWith("/api/ai");
}

export function isPublicPath(pathname: string): boolean {
  const path = stripLocalePrefix(pathname);
  const publicPaths = ["/", "/blog", "/privacy", "/terms", "/pricing", "/sign-in", "/sign-up"];
  return publicPaths.some(
    (p) => path === p || path.startsWith(`${p}/`),
  );
}
