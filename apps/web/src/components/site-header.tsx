import { getTranslations } from "next-intl/server";
import NextDynamic from "next/dynamic";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { isClerkConfigured } from "@/lib/clerk-config";
import { DemoAuthButtons } from "@/components/demo-auth-buttons";
import { LanguageSwitcher } from "@/components/language-switcher";

const ClerkAuthButtons = NextDynamic(
  () =>
    import("@/components/clerk-auth-buttons").then((m) => ({
      default: m.ClerkAuthButtons,
    })),
  { ssr: true },
);

export async function SiteHeader({ className }: { className?: string }) {
  const t = await getTranslations("common");

  const nav = [
    { href: "/blog" as const, label: t("blog") },
    { href: "/pricing" as const, label: t("pricing") },
    { href: "/privacy" as const, label: t("privacy") },
    { href: "/terms" as const, label: t("terms") },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-card)]/80 backdrop-blur-md",
        className,
      )}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Cloudflare<span className="text-[var(--color-primary)]">SaaS</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-[var(--color-muted)] md:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-[var(--color-foreground)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          {isClerkConfigured() ? <ClerkAuthButtons /> : <DemoAuthButtons />}
        </div>
      </div>
    </header>
  );
}
