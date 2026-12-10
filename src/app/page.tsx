import { getArticles } from "@/lib/articles";
import { Showcase } from "@/components/Showcase";
import { CategoryTabs } from "@/components/CategoryTabs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Giles博客 - 首页",
  description: "分享经济解读、市场分析和教学内容",
};

export const revalidate = 60; // ISR：60 秒内复用缓存，之后后台重新生成

export default async function HomePage() {
  const { data, total } = await getArticles({ page: 1, pageSize: 10 });

  return (
    <div className="container">
      {/* Hero */}
      <section className="hero">
        <p className="kicker">Giles Blog · 经济解读 / 市场分析 / 教学</p>
        <h1 className="hero-title">HELLO</h1>
        <p className="hero-sub">分享经济解读、市场分析和教学内容</p>
      </section>

      {/* Showcase 精选 */}
      <Showcase articles={data} />

      {/* 文章列表 */}
      <div className="headerRow">
        <div className="headerTitle">
          <h2>最新内容</h2>
        </div>
        <div className="headerDesc">
          <p>分享经济解读、市场分析和教学内容</p>
        </div>
      </div>

      <CategoryTabs initialData={data} initialTotal={total} />
    </div>
  );
}
