import { NextResponse } from "next/server";
import type { NextRequest, NextFetchEvent } from "next/server";
import type { NextMiddleware } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { isClerkConfigured } from "@/lib/clerk-config";
import { isProtectedPath, isPublicPath, localeFromPathname } from "@/lib/locale-path";

const intlMiddleware = createIntlMiddleware(routing);

let clerkHandlerPromise: Promise<NextMiddleware> | null = null;

function getClerkHandler(): Promise<NextMiddleware> {
  if (!clerkHandlerPromise) {
    clerkHandlerPromise = (async () => {
      const { clerkMiddleware } = await import("@clerk/nextjs/server");

      return clerkMiddleware(async (auth, request) => {
        if (!isPublicPath(request.nextUrl.pathname)) {
          await auth.protect();
        }
        return intlMiddleware(request);
      });
    })();
  }
  return clerkHandlerPromise;
}

export default async function middleware(
  request: NextRequest,
  event: NextFetchEvent,
) {
  if (!isClerkConfigured()) {
    if (isProtectedPath(request.nextUrl.pathname)) {
      const locale = localeFromPathname(request.nextUrl.pathname);
      const url = request.nextUrl.clone();
      url.pathname = locale === "zh" ? "/zh/sign-in" : "/sign-in";
      url.searchParams.set("demo", "1");
      return NextResponse.redirect(url);
    }
    return intlMiddleware(request);
  }

  const handler = await getClerkHandler();
  return handler(request, event);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
