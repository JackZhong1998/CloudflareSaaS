import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getBlogPosts } from "@/lib/blog";
import type { Locale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "blog" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function BlogPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("blog");
  const posts = getBlogPosts(locale as Locale);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      <p className="mt-2 text-[var(--color-muted)]">{t("subtitle")}</p>
      <ul className="mt-10 space-y-8">
        {posts.map((post) => (
          <li key={post.slug}>
            <article className="group">
              <time className="text-xs text-[var(--color-muted)]">{post.date}</time>
              <h2 className="mt-1 text-xl font-semibold group-hover:text-[var(--color-primary)]">
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="mt-2 text-sm text-[var(--color-muted)]">{post.excerpt}</p>
              <Link
                href={`/blog/${post.slug}`}
                className="mt-2 inline-block text-sm text-[var(--color-primary)]"
              >
                {t("readMore")}
              </Link>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
