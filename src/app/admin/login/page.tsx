import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createAdminServerClient } from "@/lib/supabase";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "管理登录" };

export default async function LoginPage() {
  const supabase = await createAdminServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/admin/dashboard");

  return (
    <div className="admin-login">
      <div className="admin-login-card">
        <h1>管理后台</h1>
        <p className="admin-login-sub">Giles博客 · 内容管理</p>
        <LoginForm />
        <div className="admin-login-back">
          <Link href="/">← 返回首页</Link>
        </div>
      </div>
    </div>
  );
}
