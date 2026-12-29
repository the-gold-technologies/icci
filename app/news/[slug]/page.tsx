import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import { container } from "@/components/ui";
import { getNews, getPage, getSite } from "@/lib/content";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { ArrowLeft, ExternalLink } from "lucide-react";

type Props = { params: Promise<{ slug: string }> };

const findArticle = async (slug: string) => (await getNews()).find((n) => n.slug === slug);

// Articles are prerendered at build; ones published later render on first visit and are then cached.
export async function generateStaticParams() {
  return (await getNews()).map((n) => ({ slug: n.slug }));
}

/** Article SEO (News › <article> › SEO). The article's title and excerpt are used when those are left empty. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await findArticle((await params).slug);
  if (!article) return {};
  return buildMetadata({
    title: article.metaTitle || article.title,
    description: article.metaDescription || article.excerpt,
    path: `/news/${article.slug}`,
    image: article.img,
    type: "article",
  });
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const [articles, page, site] = await Promise.all([
    getNews(),
    getPage("news-and-articles"),
    getSite(),
  ]);

  const article = articles.find((n) => n.slug === slug);
  if (!article) notFound();
  const more = articles.filter((n) => n.slug !== slug).slice(0, 3);
  const copy = page.sections.ArticlePageSection;

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: article.title,
          description: article.excerpt,
          image: [article.img],
          dateModified: article.updatedAt,
          mainEntityOfPage: absoluteUrl(`/news/${article.slug}`),
          articleSection: article.category,
          publisher: {
            "@type": "Organization",
            name: site.siteTitle,
            logo: site.logo || undefined,
          },
        }}
      />

      {/* ───────────── Article header ───────────── */}
      <section className="relative overflow-hidden text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={article.img}
          alt={article.imgAlt || ""}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a0f08]/90 via-[#1a0f08]/55 to-[#1a0f08]/35" />
        <div className={`${container} relative pt-40 pb-14 lg:pt-48 lg:pb-16`}>
          <Link
            href={copy.backLink}
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-saffron"
          >
            <ArrowLeft
              className="h-4 w-4 transition group-hover:-translate-x-1"
              strokeWidth={2}
              aria-hidden
            />{" "}
            {copy.backLabel}
          </Link>
          <div className="mt-6 flex items-center gap-2 text-xs">
            <span className="rounded-full bg-saffron px-2.5 py-1 font-semibold tracking-wide uppercase">
              {article.category}
            </span>
            <span className="text-white/75">{article.date}</span>
          </div>
          <h1 className="mt-4 max-w-3xl text-3xl leading-tight font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            {article.title}
          </h1>
        </div>
      </section>

      {/* ───────────── Body ───────────── */}
      <article className={`${container} py-14 lg:py-20`}>
        <div className="max-w-3xl space-y-5 text-lg leading-relaxed text-steel">
          <p className="text-xl leading-relaxed text-ink">{article.excerpt}</p>
          {article.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        {article.link && (
          <a
            href={article.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-10 inline-flex items-center gap-2 rounded-full bg-saffron px-6 py-3 text-sm font-semibold text-white transition hover:bg-ink"
          >
            View original post
            <ExternalLink
              className="h-4 w-4 transition group-hover:translate-x-0.5"
              strokeWidth={2.25}
              aria-hidden
            />
          </a>
        )}
      </article>

      {/* ───────────── More news ───────────── */}
      {more.length > 0 && (
        <section className="border-t border-zinc-200 bg-concrete py-14 lg:py-16">
          <div className={container}>
            <h2 className="text-2xl font-bold text-ink">{copy.moreTitle}</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {more.map((n) => (
                <Link
                  key={n.slug}
                  href={`/news/${n.slug}`}
                  className="group flex items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-3 transition hover:border-saffron hover:shadow-md"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={n.img}
                    alt={n.imgAlt || ""}
                    loading="lazy"
                    className="h-20 w-24 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-wide text-saffron uppercase">
                      {n.category}
                    </p>
                    <h3 className="mt-1 line-clamp-2 text-sm leading-snug font-semibold text-ink group-hover:text-saffron">
                      {n.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
