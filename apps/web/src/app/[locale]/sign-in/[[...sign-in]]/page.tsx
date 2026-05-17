import { getTranslations, setRequestLocale } from "next-intl/server";
import { SignIn } from "@clerk/nextjs";
import { Link } from "@/i18n/navigation";
import { isClerkConfigured } from "@/lib/clerk-config";
import { clerkAuthRedirects } from "@/lib/clerk-redirects";
import type { Locale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export default async function SignInPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("demo");

  if (!isClerkConfigured()) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
        <div className="max-w-md rounded-2xl border border-[var(--color-border)] p-8 text-center">
          <h1 className="text-xl font-semibold">{t("signInTitle")}</h1>
          <p className="mt-3 text-sm text-[var(--color-muted)]">{t("signInBody")}</p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm text-[var(--color-primary-foreground)]"
          >
            {t("backHome")}
          </Link>
        </div>
      </div>
    );
  }

  const redirects = clerkAuthRedirects(locale as Locale);

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
      <SignIn
        forceRedirectUrl={redirects.dashboard}
        fallbackRedirectUrl={redirects.dashboard}
      />
    </div>
  );
}
