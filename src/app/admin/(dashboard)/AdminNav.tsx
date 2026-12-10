import Link from "next/link";
import { logout } from "../actions";

export function AdminNav({ email }: { email: string }) {
  return (
    <aside className="admin-sidebar">
      <div className="admin-brand">Giles博客</div>

      <Link href="/admin/dashboard">📊 仪表盘</Link>
      <Link href="/admin/post">✏️ 发布文章</Link>
      <Link href="/admin/post?category=daily">📈 发布盘解</Link>
      <Link href="/admin/post?category=teaching">📚 发布教学</Link>
      <Link href="/" target="_blank">🌐 查看网站</Link>

      <form action={logout} className="admin-logout-form">
        <button type="submit">🚪 退出登录</button>
      </form>

      <div className="admin-user">{email}</div>
    </aside>
  );
}
