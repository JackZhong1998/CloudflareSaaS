"use client";

import { useTranslations } from "next-intl";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { Link } from "@/i18n/navigation";

export function ClerkAuthButtons() {
  const t = useTranslations("common");

  return (
    <>
      <SignedOut>
        <Link
          href="/sign-in"
          className="text-sm text-[var(--color-muted)] hover:text-[var(--color-foreground)]"
        >
          {t("signIn")}
        </Link>
        <Link
          href="/sign-up"
          className="rounded-lg bg-[var(--color-primary)] px-3 py-1.5 text-sm font-medium text-[var(--color-primary-foreground)]"
        >
          {t("signUp")}
        </Link>
      </SignedOut>
      <SignedIn>
        <Link
          href="/dashboard"
          className="text-sm text-[var(--color-muted)] hover:text-[var(--color-foreground)]"
        >
          {t("dashboard")}
        </Link>
        <UserButton afterSignOutUrl="/" />
      </SignedIn>
    </>
  );
}
