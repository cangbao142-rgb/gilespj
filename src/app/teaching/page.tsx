import { getArticles } from "@/lib/articles";
import type { Metadata } from "next";
import { PostList } from "@/components/PostList";

export const metadata: Metadata = {
  title: "教学",
  description: "交易教学内容，从基础到进阶，从K线到宏观",
};

export const revalidate = 60;

export default async function TeachingPage() {
  const { data, total } = await getArticles({
    category: "teaching",
    page: 1,
    pageSize: 10,
  });

  return (
    <div className="container">
      <section className="page-hero">
        <p className="kicker">Teaching · 教学频道</p>
        <h1 className="page-hero-title">教学</h1>
        <p className="page-hero-sub">
          交易教学内容，从基础到进阶，从K线到宏观 · 共 {total} 篇
        </p>
      </section>

      <PostList initialData={data} initialTotal={total} category="teaching" />
    </div>
  );
}
