import { getArticleById, getExcerpt } from "@/lib/articles";
import { sanitizeArticleHtml } from "@/lib/sanitize";
import { CATEGORY_LABELS } from "@/lib/types";
import type { Article } from "@/lib/types";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LikeButton } from "@/components/LikeButton";
import { CommentSection } from "@/components/CommentSection";

export const revalidate = 60; // ISR：60 秒内复用缓存，后台按需重新生成

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;

  let article: Article;
  try {
    article = await getArticleById(id);
  } catch {
    return { title: "文章不存在" };
  }

  const description = getExcerpt(article.content).replace(/\s+/g, " ").trim();

  return {
    title: article.title,
    description,
    openGraph: {
      type: "article",
      title: article.title,
      description,
      publishedTime: article.created_at,
      modifiedTime: article.updated_at,
      ...(article.cover_url && {
        images: [{ url: article.cover_url, alt: article.title }],
      }),
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { id } = await params;

  let article!: Article;
  try {
    article = await getArticleById(id);
  } catch {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: getExcerpt(article.content).replace(/\s+/g, " ").trim(),
    datePublished: article.created_at,
    dateModified: article.updated_at,
    ...(article.cover_url ? { image: [article.cover_url] } : {}),
    author: { "@type": "Person", name: "Giles" },
    publisher: { "@type": "Organization", name: "Giles博客" },
    mainEntityOfPage: `https://gilesbk.icu/article/${article.id}`,
  };

  return (
    <div className="container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <article className="article-detail">
        <h1>{article.title}</h1>
        <div className="meta">
          <span className="tag">
            {CATEGORY_LABELS[article.category] || article.category}
          </span>
          <span className="date">
            {new Date(article.created_at).toLocaleDateString("zh-CN")}
          </span>
        </div>
        {article.cover_url && (
          // eslint-disable-next-line @next/next/no-img-element -- 封面为路过图床外链；LCP 保持 eager，加 fetchPriority
          <img
            src={article.cover_url}
            className="cover-img"
            alt={article.title}
            decoding="async"
            fetchPriority="high"
          />
        )}
        <div
          className="content"
          dangerouslySetInnerHTML={{
            __html: sanitizeArticleHtml(article.content).replace(
              /<img /gi,
              '<img loading="lazy" decoding="async" '
            ),
          }}
        />
      </article>

      <div className="article-actions">
        <LikeButton articleId={article.id} />
      </div>

      <CommentSection articleId={article.id} />

      <div style={{ textAlign: "center", marginTop: 48 }}>
        <Link href="/" className="btn btn-outline">
          ← 返回首页
        </Link>
      </div>
    </div>
  );
}
