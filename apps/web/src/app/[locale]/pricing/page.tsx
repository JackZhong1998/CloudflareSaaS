import { getTranslations, setRequestLocale } from "next-intl/server";
import { auth } from "@clerk/nextjs/server";
import { Link } from "@/i18n/navigation";
import { CheckoutButton } from "@/components/checkout-button";
import { SubscriptionStatus } from "@/components/subscription-status";
import { Check } from "lucide-react";
import { isClerkConfigured } from "@/lib/clerk-config";
import { isStripeConfigured } from "@/lib/stripe-config";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pricing" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function PricingPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pricing");
  const tn = await getTranslations("pricingNotice");

  const userId = isClerkConfigured() ? (await auth()).userId : null;
  const stripeReady = isStripeConfigured();
  const clerkReady = isClerkConfigured();

  const plans = [
    { key: "free" as const, featured: false, cta: "link" as const },
    { key: "pro" as const, featured: true, cta: "checkout" as const },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="text-center">
        <h1 className="text-3xl font-bold">{t("title")}</h1>
        <p className="mt-2 text-[var(--color-muted)]">{t("subtitle")}</p>
        {userId && (
          <div className="mt-4 flex justify-center">
            <SubscriptionStatus />
          </div>
        )}
      </div>
      {(!stripeReady || !clerkReady) && (
        <div className="mt-6 space-y-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-100">
          {!clerkReady && <p>{tn("clerkMissing")}</p>}
          {!stripeReady && <p>{tn("stripeMissing")}</p>}
        </div>
      )}
      <div className="mt-12 grid gap-8 md:grid-cols-2">
        {plans.map((plan) => (
          <div
            key={plan.key}
            className={`rounded-2xl border p-8 ${
              plan.featured
                ? "border-[var(--color-primary)] shadow-lg shadow-[var(--color-primary)]/10"
                : "border-[var(--color-border)]"
            }`}
          >
            {plan.featured && (
              <span className="mb-4 inline-block rounded-full bg-[var(--color-primary)]/10 px-3 py-1 text-xs font-medium text-[var(--color-primary)]">
                {t("recommended")}
              </span>
            )}
            <h2 className="text-xl font-semibold">{t(`${plan.key}.name`)}</h2>
            <p className="mt-4">
              <span className="text-4xl font-bold">{t(`${plan.key}.price`)}</span>
              <span className="text-[var(--color-muted)]">{t(`${plan.key}.period`)}</span>
            </p>
            <ul className="mt-6 space-y-3">
              {(t.raw(`${plan.key}.features`) as string[]).map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-[var(--color-muted)]">
                  <Check className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              {plan.cta === "checkout" ? (
                userId && stripeReady && clerkReady ? (
                  <CheckoutButton />
                ) : userId ? (
                  <p className="text-center text-sm text-[var(--color-muted)]">
                    {tn("stripeMissing")}
                  </p>
                ) : (
                  <Link
                    href="/sign-up"
                    className="block w-full rounded-lg border border-[var(--color-border)] py-2.5 text-center text-sm font-medium"
                  >
                    {t("pro.ctaSignUp")}
                  </Link>
                )
              ) : (
                <Link
                  href="/sign-up"
                  className="block w-full rounded-lg border border-[var(--color-border)] py-2.5 text-center text-sm font-medium"
                >
                  {t("free.cta")}
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
