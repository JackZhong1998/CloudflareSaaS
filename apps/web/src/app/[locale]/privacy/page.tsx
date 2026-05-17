import { getTranslations, setRequestLocale } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "privacy" });
  return { title: t("title") };
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacy");

  const sectionKeys = ["1", "2", "3", "4", "5"] as const;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      <p className="mt-2 text-sm text-[var(--color-muted)]">{t("updated")}</p>
      <div className="mt-10 space-y-8 text-[var(--color-muted)]">
        {sectionKeys.map((key) => (
          <section key={key}>
            <h2 className="text-lg font-semibold text-[var(--color-foreground)]">
              {t(`sections.${key}.title`)}
            </h2>
            <p className="mt-2 leading-relaxed">{t(`sections.${key}.body`)}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
