import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { MarkdownContent } from "@/components/markdown-content";
import { getPostBySlug, getBlogPosts } from "@/lib/blog";
import { routing, type Locale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    getBlogPosts(locale).map((post) => ({ locale, slug: post.slug })),
  );
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const post = getPostBySlug(locale as Locale, slug);
  if (!post) return { title: "Not found" };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("blog");

  const post = getPostBySlug(locale as Locale, slug);
  if (!post) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/blog" className="text-sm text-[var(--color-primary)]">
        {t("back")}
      </Link>
      <header className="mt-6">
        <time className="text-sm text-[var(--color-muted)]">{post.date}</time>
        <h1 className="mt-2 text-3xl font-bold">{post.title}</h1>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          {t("author")}: {post.author}
        </p>
      </header>
      <div className="mt-10">
        <MarkdownContent content={post.content} />
      </div>
    </div>
  );
}
