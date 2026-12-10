"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminServerClient } from "@/lib/supabase";
import type { CategoryType } from "@/lib/types";

type ActionResult = { error: string | null };

export async function login(
  email: string,
  password: string
): Promise<ActionResult> {
  const supabase = await createAdminServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };
  return { error: null };
}

export async function logout() {
  const supabase = await createAdminServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function saveArticle(input: {
  id?: string;
  title: string;
  category: CategoryType;
  content: string;
  cover_url: string | null;
  is_pinned: boolean;
}): Promise<ActionResult> {
  const supabase = await createAdminServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "未登录或登录已过期" };

  const title = input.title.trim();
  const content = input.content.trim();
  if (!title || !content) return { error: "标题和内容不能为空" };

  const payload = {
    title,
    category: input.category,
    content,
    cover_url: input.cover_url || null,
    is_pinned: input.is_pinned,
  };

  if (input.id) {
    const { error } = await supabase
      .from("articles")
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq("id", input.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("articles").insert(payload);
    if (error) return { error: error.message };
  }

  revalidatePath("/", "layout");
  return { error: null };
}

export async function deleteArticle(id: string): Promise<ActionResult> {
  const supabase = await createAdminServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "未登录或登录已过期" };

  const { error } = await supabase.from("articles").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/", "layout");
  return { error: null };
}
