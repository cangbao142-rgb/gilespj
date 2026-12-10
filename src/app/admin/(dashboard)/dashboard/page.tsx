import Link from "next/link";
import { createAdminServerClient } from "@/lib/supabase";
import { CATEGORY_LABELS, type CategoryType } from "@/lib/types";
import { DeleteButton } from "../DeleteButton";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createAdminServerClient();

  const [listRes, statsRes] = await Promise.all([
    supabase
      .from("articles")
      .select("*", { count: "exact" })
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false })
      .range(0, 49),
    Promise.all([
      supabase
        .from("articles")
        .select("*", { count: "exact", head: true })
        .eq("category", "article"),
      supabase
        .from("articles")
        .select("*", { count: "exact", head: true })
        .eq("category", "daily"),
      supabase
        .from("articles")
        .select("*", { count: "exact", head: true })
        .eq("category", "teaching"),
    ]),
  ]);

  const articles = listRes.data ?? [];
  const stats = {
    articles: statsRes[0].count ?? 0,
    daily: statsRes[1].count ?? 0,
    teaching: statsRes[2].count ?? 0,
  };

  return (
    <>
      <div className="admin-header">
        <h2>仪表盘</h2>
      </div>

      <div className="admin-stats">
        <div className="admin-stat">
          <span>{stats.articles}</span>文章
        </div>
        <div className="admin-stat">
          <span>{stats.daily}</span>盘解
        </div>
        <div className="admin-stat">
          <span>{stats.teaching}</span>教学
        </div>
      </div>

      <h3 className="admin-section-title">最近发布</h3>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>标题</th>
              <th>分类</th>
              <th>发布时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {articles.length === 0 ? (
              <tr>
                <td colSpan={4} className="admin-empty">
                  暂无内容
                </td>
              </tr>
            ) : (
              articles.map((a) => (
                <tr key={a.id}>
                  <td>
                    <Link href={`/admin/post?id=${a.id}`}>{a.title}</Link>
                  </td>
                  <td>
                    {CATEGORY_LABELS[a.category as CategoryType] ?? a.category}
                  </td>
                  <td>{new Date(a.created_at).toLocaleDateString("zh-CN")}</td>
                  <td className="admin-row-actions">
                    <Link
                      href={`/admin/post?id=${a.id}`}
                      className="btn btn-outline btn-sm"
                    >
                      编辑
                    </Link>
                    <DeleteButton id={a.id} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
