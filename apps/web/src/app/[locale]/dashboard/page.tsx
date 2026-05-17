import { getTranslations, setRequestLocale } from "next-intl/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "@/i18n/navigation";
import { Link } from "@/i18n/navigation";
import { AiChat } from "@/components/ai-chat";
import { SubscriptionStatus } from "@/components/subscription-status";
import { LayoutDashboard, MessageSquare, CreditCard } from "lucide-react";
import { isClerkConfigured } from "@/lib/clerk-config";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "dashboard" });
  return { title: t("ai") };
}

export default async function DashboardPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("dashboard");

  if (!isClerkConfigured()) {
    redirect({ href: "/sign-in", locale });
  }

  const { userId } = await auth();
  if (!userId) redirect({ href: "/sign-in", locale });

  const user = await currentUser();
  const name = user?.firstName ?? user?.username ?? "User";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold">{t("greeting", { name })}</h1>
          <SubscriptionStatus />
        </div>
        <p className="mt-1 text-sm text-[var(--color-muted)]">{t("subtitle")}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <aside className="space-y-4 lg:col-span-1">
          <NavCard
            icon={LayoutDashboard}
            title={t("overview")}
            description={t("overviewDesc")}
            active
          />
          <NavCard
            icon={MessageSquare}
            title={t("ai")}
            description={t("aiDesc")}
          />
          <Link
            href="/pricing"
            className="flex items-start gap-3 rounded-xl border border-[var(--color-border)] p-4 transition-colors hover:border-[var(--color-primary)]"
          >
            <CreditCard className="mt-0.5 h-5 w-5 text-[var(--color-primary)]" />
            <div>
              <p className="font-medium">{t("billing")}</p>
              <p className="text-sm text-[var(--color-muted)]">{t("billingDesc")}</p>
            </div>
          </Link>
        </aside>

        <section className="lg:col-span-2">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
            <MessageSquare className="h-5 w-5" />
            {t("aiTitle")}
          </h2>
          <AiChat />
        </section>
      </div>
    </div>
  );
}

function NavCard({
  icon: Icon,
  title,
  description,
  active,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  active?: boolean;
}) {
  return (
    <div
      className={`flex items-start gap-3 rounded-xl border p-4 ${
        active
          ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5"
          : "border-[var(--color-border)]"
      }`}
    >
      <Icon className="mt-0.5 h-5 w-5 text-[var(--color-primary)]" />
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-sm text-[var(--color-muted)]">{description}</p>
      </div>
    </div>
  );
}
