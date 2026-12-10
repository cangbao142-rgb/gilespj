import Link from "next/link";
import { createAdminServerClient } from "@/lib/supabase";
import { PostForm } from "../PostForm";

export const dynamic = "force-dynamic";

export interface PostFormInitial {
  id?: string;
  title: string;
  category: string;
  content: string;
  cover_url: string;
  is_pinned: boolean;
}

export default async function PostPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; category?: string }>;
}) {
  const { id, category } = await searchParams;

  let initial: PostFormInitial = {
    title: "",
    category: category || "article",
    content: "",
    cover_url: "",
    is_pinned: false,
  };

  if (id) {
    const supabase = await createAdminServerClient();
    const { data } = await supabase
      .from("articles")
      .select("*")
      .eq("id", id)
      .single();
    if (data) {
      initial = {
        id: data.id,
        title: data.title,
        category: data.category,
        content: data.content,
        cover_url: data.cover_url ?? "",
        is_pinned: data.is_pinned,
      };
    }
  }

  return (
    <>
      <div className="admin-header">
        <h2>{initial.id ? "编辑内容" : "发布内容"}</h2>
        <Link href="/admin/dashboard" className="btn btn-outline btn-sm">
          ← 返回
        </Link>
      </div>
      <div className="admin-card">
        <PostForm initial={initial} />
      </div>
    </>
  );
}
