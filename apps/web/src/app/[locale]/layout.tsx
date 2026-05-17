import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import NextDynamic from "next/dynamic";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { isClerkConfigured } from "@/lib/clerk-config";
import "../globals.css";

const ClerkProvider = NextDynamic(
  () => import("@clerk/nextjs").then((m) => m.ClerkProvider),
  { ssr: true },
);

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    title: {
      default: t("title"),
      template: `%s | ${t("title")}`,
    },
    description: t("description"),
  };
}

async function DemoBanner() {
  if (isClerkConfigured()) return null;
  const t = await getTranslations("demo");
  return (
    <div className="bg-amber-500/15 px-4 py-2 text-center text-sm text-amber-800 dark:text-amber-200">
      {t("banner")}
    </div>
  );
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  const inner = (
    <>
      <DemoBanner />
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </>
  );

  return (
    <html lang={locale === "zh" ? "zh-CN" : "en"}>
      <body className="min-h-screen antialiased">
        <NextIntlClientProvider messages={messages}>
          {isClerkConfigured() ? (
            <ClerkProvider>{inner}</ClerkProvider>
          ) : (
            inner
          )}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
