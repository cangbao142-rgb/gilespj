import { getTodayArticles } from "@/lib/articles";
import type { Metadata } from "next";
import { DailyTabs } from "@/components/DailyTabs";

export const metadata: Metadata = {
  title: "今日盘解",
  description: "今日市场分析",
};

export const revalidate = 60;

export default async function DailyPage() {
  const dailyArticles = await getTodayArticles("daily");

  const dateStr = new Date().toLocaleDateString("zh-CN", {
    timeZone: "Asia/Shanghai",
  });

  return (
    <div className="container">
      <section className="page-hero">
        <p className="kicker">Daily · 每日盘解</p>
        <h1 className="page-hero-title">今日盘解</h1>
        <p className="page-hero-sub">
          <span className="page-hero-date">{dateStr}</span> · 今日市场分析
        </p>
      </section>

      <DailyTabs articles={dailyArticles} dateStr={dateStr} />
    </div>
  );
}
