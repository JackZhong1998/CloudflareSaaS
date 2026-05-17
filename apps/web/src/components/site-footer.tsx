import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function SiteFooter() {
  const t = await getTranslations("common");
  const tf = await getTranslations("footer");

  return (
    <footer className="border-t border-[var(--color-border)] py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-[var(--color-muted)]">
          {tf("copyright", { year: new Date().getFullYear() })}
        </p>
        <nav className="flex flex-wrap gap-4 text-sm text-[var(--color-muted)]">
          <Link href="/blog" className="hover:text-[var(--color-foreground)]">
            {t("blog")}
          </Link>
          <Link href="/privacy" className="hover:text-[var(--color-foreground)]">
            {t("privacy")}
          </Link>
          <Link href="/terms" className="hover:text-[var(--color-foreground)]">
            {t("terms")}
          </Link>
          <a
            href="https://github.com"
            className="hover:text-[var(--color-foreground)]"
            target="_blank"
            rel="noreferrer"
          >
            {t("github")}
          </a>
        </nav>
      </div>
    </footer>
  );
}
