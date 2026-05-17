import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function DemoAuthButtons() {
  const t = await getTranslations("common");

  return (
    <>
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
    </>
  );
}
