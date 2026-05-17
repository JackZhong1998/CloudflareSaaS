import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowRight, Cloud, CreditCard, Shield, Sparkles } from "lucide-react";

type Props = { params: Promise<{ locale: string }> };

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("home");

  const features = [
    { icon: Shield, key: "clerk" as const },
    { icon: Sparkles, key: "openrouter" as const },
    { icon: CreditCard, key: "stripe" as const },
    { icon: Cloud, key: "cloudflare" as const },
  ];

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 py-20 text-center md:py-28">
        <p className="mb-4 inline-block rounded-full border border-[var(--color-border)] px-3 py-1 text-xs text-[var(--color-muted)]">
          {t("badge")}
        </p>
        <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
          {t("titleBefore")}
          <span className="text-[var(--color-primary)]">{t("titleHighlight")}</span>
          {t("titleAfter")}
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-[var(--color-muted)]">
          {t("subtitle")}
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/sign-up"
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 py-3 text-sm font-medium text-[var(--color-primary-foreground)]"
          >
            {t("ctaPrimary")}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/blog"
            className="rounded-xl border border-[var(--color-border)] px-6 py-3 text-sm font-medium"
          >
            {t("ctaSecondary")}
          </Link>
        </div>
      </section>

      <section className="border-y border-[var(--color-border)] bg-[var(--color-card)] py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, key }) => (
            <div
              key={key}
              className="rounded-xl border border-[var(--color-border)] p-6"
            >
              <Icon className="mb-3 h-8 w-8 text-[var(--color-primary)]" />
              <h3 className="font-semibold">{t(`features.${key}.title`)}</h3>
              <p className="mt-2 text-sm text-[var(--color-muted)]">
                {t(`features.${key}.description`)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 text-center">
        <h2 className="text-2xl font-bold">{t("ctaSectionTitle")}</h2>
        <p className="mt-2 text-[var(--color-muted)]">{t("ctaSectionBody")}</p>
        <Link
          href="/pricing"
          className="mt-6 inline-block text-sm font-medium text-[var(--color-primary)] hover:underline"
        >
          {t("ctaSectionLink")}
        </Link>
      </section>
    </>
  );
}
