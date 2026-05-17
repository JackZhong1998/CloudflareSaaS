import type { Locale } from "@/i18n/routing";

/** Path with locale prefix (en has no prefix). */
export function localizedPath(locale: Locale | string, path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (locale === "zh") {
    return normalized === "/" ? "/zh" : `/zh${normalized}`;
  }
  return normalized;
}

export function absoluteLocalizedUrl(
  locale: Locale | string,
  path: string,
  baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
): string {
  const base = baseUrl.replace(/\/$/, "");
  return `${base}${localizedPath(locale, path)}`;
}
